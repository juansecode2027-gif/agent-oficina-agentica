"""RAG Observability: la evidencia de que el buscador se usa, se opina sobre él y se corrige.

Lo usa `servidor.py`. Guarda, en `3-claude/arnes/estado-local/rag-observabilidad/` (Git lo ignora):

  - `uso.jsonl`        una línea por búsqueda: fecha, si dijo «no sé», milisegundos. SIN el texto de la pregunta.
  - `opiniones.jsonl`  cada 👍 / 👎 con las citas que se mostraron. SIN el texto de la pregunta.
  - `revisiones.jsonl` cada revisión por muestreo: correcta o incorrecta. SIN el texto de la pregunta.
  - `fallos.json`      los fallos (un 👎 o una revisión incorrecta). Es lo ÚNICO que guarda el texto de la pregunta,
                       porque sin él no se puede arreglar. Nada pasa al examen (golden set) sin aprobación de Juanse.

Las preguntas de las búsquedas normales solo viven en la memoria del proceso (las últimas 50), para poder opinar o
revisarlas; se pierden al cerrar el buscador.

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

AQUI = Path(__file__).resolve().parent
CARPETA = AQUI.parent / "arnes" / "estado-local" / "rag-observabilidad"
RESULTADOS = AQUI / "evals" / "resultados"
RECIENTES = 50
MUESTRA = 3
ESTADOS = ("abierto", "arreglado", "comprobado")


def _ahora() -> str:
    return datetime.now().isoformat(timespec="seconds")


class Observabilidad:
    def __init__(self, carpeta: Path = CARPETA, resultados: Path = RESULTADOS, db=None, reloj=_ahora, azar=None):
        self.carpeta, self.resultados, self.db, self.reloj = Path(carpeta), Path(resultados), db, reloj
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
        self.carpeta.mkdir(parents=True, exist_ok=True)
        tmp = self.carpeta / "fallos.json.tmp"
        tmp.write_text(json.dumps(fallos, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(tmp, self.carpeta / "fallos.json")

    # ---------- eventos ----------
    def registrar_busqueda(self, corpus: str, pregunta: str, r: dict) -> str:
        """Anota el uso y devuelve el identificador con el que la página puede opinar sobre esta búsqueda."""
        with self.lock:
            self._n += 1
            bid = f"b{self._n}-{self.azar.randrange(16**6):06x}"
            citas = [x.get("cita") for x in r.get("resultados", [])]
            self.recientes[bid] = {"corpus": corpus, "pregunta": pregunta, "citas": citas, "no_se": bool(r.get("no_se")),
                                   "fecha": self.reloj()}
            while len(self.recientes) > RECIENTES:
                viejo, _ = self.recientes.popitem(last=False)
                self.opinadas.discard(viejo)
                if viejo in self.muestra:
                    self.muestra.remove(viejo)
            self._anexar("uso.jsonl", {"fecha": self.reloj(), "corpus": corpus, "no_se": bool(r.get("no_se")),
                                       "ms": r.get("ms"), "reordenado": bool(r.get("reordenado")), "resultados": len(citas)})
            return bid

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
            det = r.get("detalle", [])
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
        return {
            "calidad": {"principal": self.ultima_medicion(), "chat": self.ultima_medicion(chat=True)},
            "uso": {"dias": dias, "busquedas": len(uso), "no_se": sum(bool(u.get("no_se")) for u in uso),
                    "ms_mediana": round(statistics.median(ms)) if ms else None},
            "opinion": {"si": si, "no": no, "util_pct": round(100 * si / (si + no)) if si + no else None},
            "revision": {"revisadas": len(revs), "correctas": sum(bool(r.get("correcta")) for r in revs), "pendientes": pendientes},
            "fallos": {"por_estado": por_estado, "lista": list(reversed(fallos))},
            "vigencia": {"vencidos": self._vencidos()},
            "pendientes": len(pendientes) + por_estado["abierto"],
        }
