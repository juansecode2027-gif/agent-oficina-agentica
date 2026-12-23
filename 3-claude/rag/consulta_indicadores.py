"""Consulta directa de indicadores (A120): las preguntas de cifras se responden con el número, no con documentos.

Es el enrutador por reglas fijas del RAG: antes de buscar, mira si la pregunta pide una cifra que ya calcula el código
(gasto del mes, fidelidad, fallos abiertos…). Si la pide, la lee del archivo del dashboard y responde con el número,
su fecha y el dashboard donde verla. Si no, la pregunta sigue a la búsqueda de siempre (Híbrido con reordenador).

- Código determinístico: sin modelo, sin tokens. Las reglas viven en `catalogo-indicadores.json` y se leen y corrigen a mano.
- Una pregunta de definición («¿qué es la fidelidad?») nunca entra aquí: va a los documentos.
- Solo lee datos reales (`feed/dashboard/`). Si el indicador existe pero no tiene valor, lo dice con el motivo.
- Avisa si el dato tiene más de `dias_viejo` días.

Uso:
    python -I 3-claude/rag/consulta_indicadores.py "cuanto llevo gastado este mes"
    python -I 3-claude/rag/consulta_indicadores.py --medir      # precisión del enrutador con evals/golden-indicadores.json
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date, datetime
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from guardias import _plano  # noqa: E402
from observabilidad import CARPETA as CARPETA_OBS  # noqa: E402

CATALOGO = AQUI / "catalogo-indicadores.json"
FEED = AQUI.parent / "memoria" / "feed" / "dashboard"
GOLDEN = AQUI / "evals" / "golden-indicadores.json"


def cargar_catalogo(archivo: Path | str | None = None) -> dict:
    cat = json.loads(Path(archivo or CATALOGO).read_text(encoding="utf-8"))
    cat["_no_es_cifra"] = re.compile(cat["no_es_cifra"])
    for ind in cat["indicadores"]:
        ind["_todas"] = [re.compile(r) for r in ind["todas"]]
        ind["_excluir"] = [re.compile(r) for r in ind.get("excluir", [])]
    return cat


def enrutar(pregunta: str, catalogo: dict | None = None) -> dict | None:
    """El indicador que pide la pregunta, o None si no pide una cifra del catálogo. Gana el primero que coincide."""
    cat = catalogo or cargar_catalogo()
    p = _plano(pregunta)
    if cat["_no_es_cifra"].search(p):
        return None
    for ind in cat["indicadores"]:
        if all(r.search(p) for r in ind["_todas"]) and not any(r.search(p) for r in ind["_excluir"]):
            return ind
    return None


# ---------- lectura del dato ----------
def _leer_json(archivo: Path) -> dict | None:
    try:
        return json.loads(archivo.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def _seguir(d, ruta: list):
    for paso in ruta:
        if not isinstance(d, dict):
            return None
        d = d.get(paso)
    return d


def _fecha_de(datos: dict | None, archivo: Path) -> str | None:
    for clave in ("generado", "hoy"):
        v = (datos or {}).get(clave)
        if isinstance(v, str) and len(v) >= 10:
            return v[:10]
    try:
        return datetime.fromtimestamp(archivo.stat().st_mtime).date().isoformat()
    except OSError:
        return None


def _valor(fuente: dict, feed: Path, obs: Path) -> tuple[object, str | None, str | None, dict]:
    """(valor, fecha, archivo relativo, extra). valor None = el indicador existe pero no tiene dato."""
    tipo = fuente["tipo"]
    if tipo == "fallos-abiertos":
        archivo = obs / "fallos.json"
        datos = _leer_json(archivo)
        if datos is None:
            return None, None, "rag-observabilidad/fallos.json", {}
        fallos = datos if isinstance(datos, list) else datos.get("fallos", [])
        por = {e: sum(f.get("estado") == e for f in fallos) for e in ("abierto", "arreglado", "comprobado")}
        return por["abierto"], _fecha_de(None, archivo), "rag-observabilidad/fallos.json", {"por_estado": por}
    archivo = feed / fuente["archivo"]
    datos = _leer_json(archivo)
    if datos is None:
        return None, None, fuente["archivo"], {"sin_archivo": True}
    fecha = _fecha_de(datos, archivo)
    if tipo == "kpi":
        kpi = next((k for k in datos.get("kpis", []) if isinstance(k, dict) and k.get("id") == fuente["kpi"]), None)
        v = (kpi or {}).get("valor")
        if isinstance(v, (int, float)) and fuente.get("escala"):
            v = v * fuente["escala"]
        return v, fecha, fuente["archivo"], {}
    if tipo == "ruta":
        if fuente.get("hay_dato") and not _seguir(datos, fuente["hay_dato"]):
            return None, fecha, fuente["archivo"], {}
        return _seguir(datos, fuente["ruta"]), fecha, fuente["archivo"], {}
    if tipo == "suma":
        valores = [_seguir(x, fuente["campo"]) for x in (_seguir(datos, fuente["lista"]) or [])]
        valores = [v for v in valores if isinstance(v, (int, float))]
        return (sum(valores) if any(valores) else None), fecha, fuente["archivo"], {}
    if tipo == "mas-caro":
        lente = next((x for x in _seguir(datos, ["bloques", "lentes"]) or [] if x.get("id") == fuente["lente"]), None)
        if not lente or not lente.get("disponible") or not lente.get("agentes"):
            return None, fecha, fuente["archivo"], {}
        aid = lente["agentes"][0]
        ag = next((a for a in _seguir(datos, ["bloques", "agentes"]) or [] if a.get("id") == aid), {})
        gasto = ag.get("gasto") or {}
        return ag.get("nombre") or aid, fecha, fuente["archivo"], {"agente": aid, "porcentaje": gasto.get("porcentaje"),
                                                                   "tokens": gasto.get("tokens")}
    raise ValueError(f"tipo de fuente desconocido: {tipo}")


# ---------- forma de la respuesta ----------
def _miles(n: float) -> str:
    return f"{round(n):,}".replace(",", ".")


def _formato(v, formato: str, unidad: str | None) -> str:
    if formato == "usd":
        return f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".") + " USD"
    if formato == "porcentaje":
        return f"{v:.1f}".replace(".", ",") + " %"
    if formato == "entero":
        return _miles(v) + (f" {unidad}" if unidad else "")
    return str(v)


def responder(ind: dict, feed: Path | None = None, obs: Path | None = None, hoy: date | None = None, dias_viejo: int = 7) -> dict:
    """La tarjeta del indicador: valor y texto, fecha, si está viejo, y dónde verlo. Nunca inventa un número."""
    v, fecha, fuente, extra = _valor(ind["fuente"], Path(feed or FEED), Path(obs or CARPETA_OBS))
    dias = (hoy or date.today()) - date.fromisoformat(fecha) if fecha else None
    dias = dias.days if dias is not None else None
    viejo = dias is not None and dias > dias_viejo
    tarjeta = {"id": ind["id"], "etiqueta": ind["etiqueta"], "valor": v, "texto": None, "estado": "real" if v is not None else "sin-dato",
               "fecha": fecha, "dias": dias, "viejo": viejo, "fuente": fuente, "dashboard": ind["dashboard"], "nota": ind.get("nota"),
               "motivo": None}
    if v is None:
        tarjeta["motivo"] = ("el dashboard todavía no se ha generado en este computador (python -I 3-claude/memoria/dashboard.py)"
                             if extra.get("sin_archivo") else ind["sin_dato"])
        respuesta = f"{ind['etiqueta']}: el indicador existe, pero todavía no tiene dato porque {tarjeta['motivo']}."
    else:
        tarjeta["texto"] = _formato(v, ind["formato"], ind.get("unidad"))
        if ind["formato"] == "agente" and extra.get("porcentaje") is not None:
            tarjeta["texto"] += f" ({_formato(extra['porcentaje'], 'porcentaje', None)} del gasto)"
        if extra.get("por_estado"):
            pe = extra["por_estado"]
            tarjeta["texto"] += f" (además {pe['arreglado']} arreglados sin comprobar)"
        respuesta = f"{ind['etiqueta']}: {tarjeta['texto']}."
    if fecha:
        respuesta += f" Dato del {fecha}."
    if viejo:
        respuesta += f" ⚠️ Tiene {dias} días: puede estar viejo."
    respuesta += f" Míralo en el dashboard «{ind['dashboard']['nombre']}»."
    tarjeta["respuesta"] = respuesta
    return tarjeta


def consultar(pregunta: str, catalogo: dict | None = None, feed: Path | None = None, obs: Path | None = None,
              hoy: date | None = None) -> dict | None:
    """La tarjeta si la pregunta pide una cifra del catálogo; None si hay que seguir a la búsqueda."""
    cat = catalogo or cargar_catalogo()
    ind = enrutar(pregunta, cat)
    return responder(ind, feed, obs, hoy, cat.get("dias_viejo", 7)) if ind else None


def medir(golden: Path | str | None = None, catalogo: dict | None = None) -> dict:
    """Precisión del enrutador: cuántas preguntas manda al lugar correcto (indicador o búsqueda)."""
    cat = catalogo or cargar_catalogo()
    casos = json.loads(Path(golden or GOLDEN).read_text(encoding="utf-8"))["casos"]
    fallas = []
    for c in casos:
        ind = enrutar(c["pregunta"], cat)
        obtenido = ind["id"] if ind else None
        if obtenido != c["esperado"]:
            fallas.append({"pregunta": c["pregunta"], "esperado": c["esperado"], "obtenido": obtenido})
    n = len(casos)
    return {"casos": n, "aciertos": n - len(fallas), "precision": round((n - len(fallas)) / n, 3) if n else None, "fallas": fallas}


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pregunta", nargs="?")
    ap.add_argument("--medir", action="store_true", help="precisión del enrutador con el examen")
    a = ap.parse_args(argv)
    if a.medir:
        m = medir()
        print(f"Precisión del enrutador: {m['aciertos']}/{m['casos']} ({m['precision']:.1%})")
        for f in m["fallas"]:
            print(f"  ✗ «{f['pregunta']}»: esperaba {f['esperado']}, salió {f['obtenido']}")
        return 0 if not m["fallas"] else 1
    if not a.pregunta:
        ap.error("falta la pregunta")
    t = consultar(a.pregunta)
    print(t["respuesta"] if t else "No es una pregunta de cifras del catálogo: va a la búsqueda en documentos.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
