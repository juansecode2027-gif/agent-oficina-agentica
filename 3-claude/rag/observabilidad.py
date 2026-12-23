"""RAG Observability: la evidencia de que el buscador se usa, se opina sobre él y se corrige.

Lo usa `servidor.py`. Guarda, en `3-claude/arnes/estado-local/rag-observabilidad/` (Git lo ignora):

  - `uso.jsonl`        una línea por búsqueda: fecha, si dijo «no sé», milisegundos y los de cada paso. SIN el texto
                       de la pregunta.
  - `redacciones.jsonl` una línea por respuesta redactada: fecha, modelo, milisegundos y tokens. SIN textos.
  - `opiniones.jsonl`  cada 👍 / 👎 con las citas que se mostraron. SIN el texto de la pregunta.
  - `revisiones.jsonl` cada revisión por muestreo: correcta o incorrecta. SIN el texto de la pregunta.
  - `fallos.json`      los fallos (un 👎 o una revisión incorrecta). Guarda el texto de la pregunta, porque sin él no
                       se puede arreglar. Nada pasa al examen (golden set) sin aprobación de Juanse.
  - `no_se.json`       bandeja «No sé por revisar» (A109): cada «no sé» de una búsqueda de Juanse (sin oficina), con su
                       texto, hasta que se clasifica. Al clasificar sale de aquí:
                         · «bien dicho»          → solo queda la categoría en `no_se_clasificados.jsonl`; el texto se borra.
                         · «falta un documento»  → pasa a `documentos_faltantes.json`, con el texto (es una tarea).
                         · «debió encontrarla»   → abre un fallo, como un 👎.

Las preguntas de las búsquedas normales solo viven en la memoria del proceso (las últimas 50), para poder opinar o
revisarlas y para mostrar sus trazas (el camino de cada respuesta, paso a paso); se pierden al cerrar el buscador.

Ciclo de un fallo: abierto → arreglado → comprobado. «Comprobado» solo se acepta si hay una medición del examen
posterior al arreglo: no basta con decir que se arregló.
"""
from __future__ import annotations

import json
import os
import random
import sqlite3
import statistics
import threading
from collections import OrderedDict
from datetime import datetime, timedelta
from pathlib import Path

import en_vivo

AQUI = Path(__file__).resolve().parent
CARPETA = AQUI.parent / "arnes" / "estado-local" / "rag-observabilidad"
RESULTADOS = AQUI / "evals" / "resultados"
RECIENTES = 50
TRAZAS_VISIBLES = 20
LENTA_MS = 5000   # una traza más lenta que esto (buscar + redactar) se marca «lenta»
MUESTRA = 3
ESTADOS = ("abierto", "arreglado", "comprobado")
CATEGORIAS_NO_SE = ("bien", "falta", "debio")


def _ahora() -> str:
    return datetime.now().isoformat(timespec="seconds")


class Observabilidad:
    def __init__(self, carpeta: Path = CARPETA, resultados: Path = RESULTADOS, db=None, reloj=_ahora, azar=None,
                 config_en_vivo: Path = en_vivo.CONFIG, feed: Path = en_vivo.FEED):
        self.carpeta, self.resultados, self.db, self.reloj = Path(carpeta), Path(resultados), db, reloj
        self.config_en_vivo, self.feed = Path(config_en_vivo), Path(feed)
        self.azar = azar or random.Random()
        self.recientes: OrderedDict[str, dict] = OrderedDict()   # solo en memoria
        self.opinadas: set[str] = set()
        self.muestra: list[str] = []
        self.lock = threading.Lock()
        self._n = 0

    # ---------- archivos ----------
    def _anexar(self, nombre: str, fila: dict) -> None:
        self.carpeta.mkdir(parents=True, exist_ok=True)
        with open(self.carpeta / nombre, "a", encoding="utf-8") as f:
            f.write(json.dumps(fila, ensure_ascii=False) + "\n")

    def _leer(self, nombre: str) -> list[dict]:
        try:
            lineas = (self.carpeta / nombre).read_text(encoding="utf-8").splitlines()
        except OSError:
            return []
        filas = []
        for ln in lineas:
            try:
                filas.append(json.loads(ln))
            except ValueError:
                continue
        return filas

    def _fallos(self) -> list[dict]:
        try:
            datos = json.loads((self.carpeta / "fallos.json").read_text(encoding="utf-8"))
            return datos if isinstance(datos, list) else []
        except (OSError, ValueError):
            return []

    def _guardar_fallos(self, fallos: list[dict]) -> None:
        self._guardar_lista("fallos.json", fallos)

    def _lista(self, nombre: str) -> list[dict]:
        try:
            datos = json.loads((self.carpeta / nombre).read_text(encoding="utf-8"))
            return datos if isinstance(datos, list) else []
        except (OSError, ValueError):
            return []

    def _guardar_lista(self, nombre: str, filas: list[dict]) -> None:
        self.carpeta.mkdir(parents=True, exist_ok=True)
        tmp = self.carpeta / (nombre + ".tmp")
        tmp.write_text(json.dumps(filas, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self.carpeta / nombre)

    @staticmethod
    def _tipo_no_se(r: dict) -> str:
        if r.get("modo") == "guardia":
            return "guardia"
        motivo = r.get("motivo") or ""
        return "nota" if "reordenador" in motivo else ("coseno" if "coseno" in motivo else "sin coincidencias")

    def _anotar_no_se(self, corpus: str, pregunta: str, r: dict) -> None:
        bandeja = self._lista("no_se.json")
        if any(x["pregunta"] == pregunta for x in bandeja):
            return  # ya está esperando revisión
        n = max((int(x["id"][1:]) for x in bandeja if str(x.get("id", ""))[1:].isdigit()), default=0) + 1
        usados = {x["id"] for x in bandeja}
        while f"n{n}" in usados:
            n += 1
        bandeja.append({"id": f"n{n}", "fecha": self.reloj(), "corpus": corpus, "pregunta": pregunta,
                        "tipo": self._tipo_no_se(r), "motivo": r.get("motivo") or "", "cercanos": (r.get("cercanos") or [])[:3]})
        self._guardar_lista("no_se.json", bandeja)

    def clasificar_no_se(self, nid: str, categoria: str) -> None:
        if categoria not in CATEGORIAS_NO_SE:
            raise ValueError("la categoría es «bien», «falta» o «debio»")
        with self.lock:
            bandeja = self._lista("no_se.json")
            x = next((b for b in bandeja if b.get("id") == nid), None)
            if x is None:
                raise KeyError("ese «no sé» ya no está por revisar")
            self._guardar_lista("no_se.json", [b for b in bandeja if b.get("id") != nid])
            self._anexar("no_se_clasificados.jsonl", {"fecha": self.reloj(), "corpus": x["corpus"], "categoria": categoria,
                                                       "tipo": x.get("tipo")})
            if categoria == "falta":
                faltan = self._lista("documentos_faltantes.json")
                faltan.append({"pregunta": x["pregunta"], "corpus": x["corpus"], "fecha": self.reloj(), "estado": "por escribir"})
                self._guardar_lista("documentos_faltantes.json", faltan)
            elif categoria == "debio":
                self._abrir_fallo({"pregunta": x["pregunta"], "corpus": x["corpus"],
                                   "citas": [c.get("cita") for c in x.get("cercanos") or []]}, "«no sé»")

    # ---------- eventos ----------
    def registrar_busqueda(self, corpus: str, pregunta: str, r: dict, oficina: str | None = None) -> str:
        """Anota el uso y devuelve el identificador con el que la página puede opinar sobre esta búsqueda. Un «no sé» de
        Juanse (búsqueda sin oficina) entra a la bandeja «No sé por revisar»; los de los agentes, no."""
        with self.lock:
            if r.get("no_se") and oficina is None:
                self._anotar_no_se(corpus, pregunta, r)
            self._n += 1
            bid = f"b{self._n}-{self.azar.randrange(16**6):06x}"
            citas = [x.get("cita") for x in r.get("resultados", [])]
            pasos = r.get("pasos") or {}
            self.recientes[bid] = {"corpus": corpus, "pregunta": pregunta, "citas": citas, "no_se": bool(r.get("no_se")),
                                   "fecha": self.reloj(), "modo": r.get("modo"), "ms": r.get("ms"),
                                   "pasos": {"buscar": pasos.get("buscar"), "reordenar": pasos.get("reordenar"), "redactar": None},
                                   "oficina": oficina, "redaccion": None}
            while len(self.recientes) > RECIENTES:
                viejo, _ = self.recientes.popitem(last=False)
                self.opinadas.discard(viejo)
                if viejo in self.muestra:
                    self.muestra.remove(viejo)
            self._anexar("uso.jsonl", {"fecha": self.reloj(), "corpus": corpus, "no_se": bool(r.get("no_se")),
                                       "ms": r.get("ms"), "reordenado": bool(r.get("reordenado")), "resultados": len(citas),
                                       "ms_buscar": pasos.get("buscar"), "ms_reordenar": pasos.get("reordenar")})
            return bid

    def registrar_redaccion(self, corpus: str, pregunta: str, d: dict) -> None:
        """Suma el paso «redactar» a la traza de la búsqueda más reciente con esa pregunta (la página redacta después de
        buscar). En disco queda solo la medida, sin textos."""
        ms_busqueda = None
        with self.lock:
            for b in reversed(self.recientes.values()):
                if b["corpus"] == corpus and b["pregunta"] == pregunta and b["redaccion"] is None:
                    ms_busqueda = b.get("ms")
                    b["pasos"]["redactar"] = d.get("ms")
                    b["redaccion"] = {"modelo": d.get("modelo"), "tokens_salida": d.get("tokens_salida"),
                                      "costo_usd": d.get("costo_usd"), "citas": len(d.get("citas") or [])}
                    break
            self._anexar("redacciones.jsonl", {"fecha": self.reloj(), "corpus": corpus, "modelo": d.get("modelo"),
                                               "ms": d.get("ms"), "ms_busqueda": ms_busqueda, "tokens_salida": d.get("tokens_salida"),
                                               "costo_usd": d.get("costo_usd")})

    def _trazas(self, desde: str, uso: list[dict]) -> dict:
        """Las últimas trazas (en memoria, con la pregunta) y el resumen de la semana (del disco, sin preguntas)."""
        def total(p: dict, ms) -> float | None:
            partes = [v for v in (p.get("buscar"), p.get("reordenar"), p.get("redactar")) if isinstance(v, (int, float))]
            base = ms if isinstance(ms, (int, float)) else None
            if base is None and not partes:
                return None
            return round((base if base is not None else sum(partes[:2])) + (p.get("redactar") or 0), 1)
        lista = []
        with self.lock:
            for bid, b in reversed(self.recientes.items()):
                if b.get("oficina"):
                    continue   # las de los agentes no se muestran aquí
                t = total(b["pasos"], b.get("ms"))
                lista.append({"id": bid, "fecha": b["fecha"], "pregunta": b["pregunta"], "modo": b.get("modo"),
                              "no_se": b["no_se"], "ms_total": t, "lenta": t is not None and t > LENTA_MS,
                              "pasos": dict(b["pasos"]), "citas": b["citas"][:3], "redaccion": b["redaccion"]})
                if len(lista) >= TRAZAS_VISIBLES:
                    break
        reds = [x for x in self._leer("redacciones.jsonl") if (x.get("fecha") or "") >= desde]
        # Lenta = buscar + redactar pasa el umbral; una búsqueda sola casi nunca llega, pero también cuenta.
        lentas = sum(1 for u in uso if isinstance(u.get("ms"), (int, float)) and u["ms"] > LENTA_MS)
        lentas += sum(1 for x in reds if isinstance(x.get("ms"), (int, float))
                      and x["ms"] + (x.get("ms_busqueda") or 0) > LENTA_MS)
        return {"lista": lista, "umbral_lenta_ms": LENTA_MS,
                "semana": {"busquedas": len(uso), "redactadas": len(reds), "lentas": lentas,
                           "no_se": sum(bool(u.get("no_se")) for u in uso)}}

    def _abrir_fallo(self, b: dict, origen: str) -> None:
        fallos = self._fallos()
        if any(f["pregunta"] == b["pregunta"] and f["estado"] != "comprobado" for f in fallos):
            return  # ya hay uno abierto con esa pregunta
        n = max((int(f["id"][1:]) for f in fallos if str(f.get("id", "")).startswith("f") and f["id"][1:].isdigit()), default=0) + 1
        fallos.append({"id": f"f{n}", "pregunta": b["pregunta"], "corpus": b["corpus"], "citas": b["citas"], "origen": origen,
                       "estado": "abierto", "abierto": self.reloj(), "arreglado": None, "comprobado": None})
        self._guardar_fallos(fallos)

    def opinar(self, bid: str, voto: str) -> None:
        if voto not in ("si", "no"):
            raise ValueError("el voto es «si» o «no»")
        with self.lock:
            b = self.recientes.get(bid)
            if b is None:
                raise KeyError("esa búsqueda ya no está en memoria; vuelve a buscar")
            if bid in self.opinadas:
                raise ValueError("ya opinaste sobre esta búsqueda")
            self.opinadas.add(bid)
            if bid in self.muestra:
                self.muestra.remove(bid)
            self._anexar("opiniones.jsonl", {"fecha": self.reloj(), "corpus": b["corpus"], "voto": voto, "citas": b["citas"]})
            if voto == "no":
                self._abrir_fallo(b, "👎")

    def _rellenar_muestra(self) -> None:
        libres = [k for k in self.recientes if k not in self.opinadas and k not in self.muestra]
        while len(self.muestra) < MUESTRA and libres:
            self.muestra.append(libres.pop(self.azar.randrange(len(libres))))

    def revisar(self, bid: str, correcta: bool) -> None:
        with self.lock:
            if bid not in self.muestra:
                raise KeyError("esa búsqueda no está por revisar")
            b = self.recientes[bid]
            self.muestra.remove(bid)
            self.opinadas.add(bid)
            self._anexar("revisiones.jsonl", {"fecha": self.reloj(), "corpus": b["corpus"], "correcta": bool(correcta), "citas": b["citas"]})
            if not correcta:
                self._abrir_fallo(b, "revisión")

    def ultima_medicion(self, chat: bool = False) -> dict | None:
        """El último resultado del examen principal (o del chat): fecha y aciertos."""
        try:
            archivos = sorted(f for f in self.resultados.glob("*.json") if f.stem.endswith("-chat") == chat)
        except OSError:
            return None
        for f in reversed(archivos):
            try:
                r = json.loads(f.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                continue
            det = r.get("detalle") if isinstance(r, dict) else None
            if not det:  # «…-tablero.json» de dashboard_rag.py u otro archivo que no es un examen
                continue
            return {"archivo": f.name, "fecha": r.get("fecha"), "aciertos": sum(1 for d in det if d.get("acierta")),
                    "total": len(det), "hit": (r.get("A_recuperacion") or {}).get("hit_rate_at_k")}
        return None

    def mover_fallo(self, fid: str, estado: str) -> dict:
        if estado not in ESTADOS[1:]:
            raise ValueError("el estado nuevo es «arreglado» o «comprobado»")
        with self.lock:
            fallos = self._fallos()
            f = next((x for x in fallos if x.get("id") == fid), None)
            if f is None:
                raise KeyError("ese fallo no existe")
            if ESTADOS.index(estado) != ESTADOS.index(f["estado"]) + 1:
                raise ValueError(f"un fallo «{f['estado']}» no puede pasar a «{estado}»")
            if estado == "comprobado":
                m = self.ultima_medicion()
                if not m or not m["fecha"] or m["fecha"] <= (f["arreglado"] or ""):
                    raise ValueError("para comprobarlo hace falta medir el examen después del arreglo")
                f["medicion"] = m["archivo"]
            f["estado"], f[estado] = estado, self.reloj()
            self._guardar_fallos(fallos)
            return f

    # ---------- resumen ----------
    def _vencidos(self) -> list[str] | None:
        db = Path(self.db) if self.db else AQUI.parent / "db" / "rag.sqlite"
        if not db.is_file():
            return None
        try:
            c = sqlite3.connect(f"file:{db.as_posix()}?mode=ro", uri=True)
            try:
                return [r for (r,) in c.execute(
                    "SELECT d.ruta FROM documentos d WHERE EXISTS (SELECT 1 FROM trozos t WHERE t.documento_id=d.id) "
                    "AND NOT EXISTS (SELECT 1 FROM trozos t WHERE t.documento_id=d.id AND t.vigente=1) ORDER BY d.ruta")]
            finally:
                c.close()
        except sqlite3.Error:
            return None

    def salud(self, dias: int = 7) -> dict:
        desde = (datetime.fromisoformat(self.reloj()) - timedelta(days=dias)).isoformat(timespec="seconds")
        uso = [u for u in self._leer("uso.jsonl") if (u.get("fecha") or "") >= desde]
        ms = [u["ms"] for u in uso if isinstance(u.get("ms"), (int, float))]
        ops = self._leer("opiniones.jsonl")
        si, no = sum(o.get("voto") == "si" for o in ops), sum(o.get("voto") == "no" for o in ops)
        revs = self._leer("revisiones.jsonl")
        with self.lock:
            self._rellenar_muestra()
            pendientes = [{"id": k, "pregunta": self.recientes[k]["pregunta"], "citas": self.recientes[k]["citas"][:3]}
                          for k in self.muestra]
        fallos = self._fallos()
        por_estado = {e: sum(f.get("estado") == e for f in fallos) for e in ESTADOS}
        bandeja = self._lista("no_se.json")
        clasif = self._leer("no_se_clasificados.jsonl")
        salida = {
            "calidad": {"principal": self.ultima_medicion(), "chat": self.ultima_medicion(chat=True)},
            "uso": {"dias": dias, "busquedas": len(uso), "no_se": sum(bool(u.get("no_se")) for u in uso),
                    "ms_mediana": round(statistics.median(ms)) if ms else None},
            "opinion": {"si": si, "no": no, "util_pct": round(100 * si / (si + no)) if si + no else None},
            "revision": {"revisadas": len(revs), "correctas": sum(bool(r.get("correcta")) for r in revs), "pendientes": pendientes},
            "fallos": {"por_estado": por_estado, "lista": list(reversed(fallos))},
            "vigencia": {"vencidos": self._vencidos()},
            "trazas": self._trazas(desde, uso),
            "no_se_revisar": {"lista": bandeja, "clasificados": {c: sum(x.get("categoria") == c for x in clasif) for c in CATEGORIAS_NO_SE},
                              "documentos_faltantes": [d for d in self._lista("documentos_faltantes.json") if d.get("estado") == "por escribir"]},
            "pendientes": len(pendientes) + por_estado["abierto"] + len(bandeja),
        }
        salida.update(self._en_vivo(salida))
        return salida

    def _en_vivo(self, salud: dict) -> dict:
        """Grupo «D · En vivo»: latencia de 30 días, alertas y lo que falta para los evals en línea. Sin tokens."""
        desde = (datetime.fromisoformat(self.reloj()) - timedelta(days=en_vivo.DIAS_LATENCIA)).isoformat(timespec="seconds")
        uso = [u for u in self._leer("uso.jsonl") if (u.get("fecha") or "") >= desde]
        reds = [r for r in self._leer("redacciones.jsonl") if (r.get("fecha") or "") >= desde]
        gasto = round(sum(r["costo_usd"] for r in reds if isinstance(r.get("costo_usd"), (int, float))), 4) if reds else None
        cfg = en_vivo.leer_config(self.config_en_vivo)
        lat = en_vivo.latencia(uso, reds)
        semana = (salud.get("trazas") or {}).get("semana") or {}
        return {"latencia": lat,
                "alertas": en_vivo.alertas(salud, lat, gasto, cfg.get("alertas") or []),
                "evals_en_linea": en_vivo.evals_en_linea(cfg, semana.get("redactadas", 0),
                                                         en_vivo.costo_por_juicio(self.resultados), self.feed)}
