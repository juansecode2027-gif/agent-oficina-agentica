"""Grupo «D · En vivo» de «Observar y decidir»: latencia por paso, alertas y evals en línea.

Lo usa `observabilidad.py` al armar la salud. No gasta tokens: solo lee las medidas que ya están en disco
(`uso.jsonl`, `redacciones.jsonl`), el informe del modo análisis y la última corrida del juez.

  - **Latencia (p50 / p95)**: el tiempo típico y el de los peores casos de cada paso (buscar, reordenar, redactar)
    y del total, en los últimos 30 días.
  - **Alertas**: cada regla de `en-vivo.json` compara una cifra de hoy con su umbral. Una regla sin dato queda
    «sin datos», nunca disparada.
  - **Evals en línea**: el juez calificaría una muestra de las respuestas reales. Está APAGADO: aquí solo se dice qué
    falta para que corra (calibrar el juez, tu permiso para gastar tokens y construir el muestreo) y cuánto costaría.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

AQUI = Path(__file__).resolve().parent
CONFIG = AQUI / "en-vivo.json"
FEED = AQUI.parent / "memoria" / "feed" / "dashboard" / "oficina-ai"
DIAS_LATENCIA = 30

INDICADORES = {
    "calidad_pct": ("Calidad de búsqueda", "%"),
    "no_se_pct": ("«No sé» de la semana", "%"),
    "latencia_p95_ms": ("Latencia p95", "ms"),
    "fidelidad_real": ("Fidelidad real (evals en línea)", ""),
    "gasto_mes_usd": ("Gasto del mes al redactar", "USD"),
}


def leer_config(ruta: Path = CONFIG) -> dict:
    try:
        return json.loads(Path(ruta).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {"alertas": [], "evals_en_linea": {"permiso": False, "muestra_pct": 10}}


def percentil(valores: list[float], p: float) -> float | None:
    """Percentil por rango más cercano: p95 = el valor bajo el que queda el 95 % de los casos."""
    v = sorted(x for x in valores if isinstance(x, (int, float)))
    if not v:
        return None
    return round(v[max(0, math.ceil(p / 100 * len(v)) - 1)], 1)


def _resumen(valores: list) -> dict:
    v = [x for x in valores if isinstance(x, (int, float))]
    return {"p50": percentil(v, 50), "p95": percentil(v, 95), "n": len(v)}


def latencia(uso: list[dict], redacciones: list[dict]) -> dict:
    """`uso` y `redacciones` ya filtrados a la ventana. El total con redacción suma la búsqueda que la precedió."""
    con_redaccion = [r["ms"] + (r.get("ms_busqueda") or 0) for r in redacciones if isinstance(r.get("ms"), (int, float))]
    pasos = [
        {"paso": "buscar", **_resumen([u.get("ms_buscar") for u in uso])},
        {"paso": "reordenar", **_resumen([u.get("ms_reordenar") for u in uso])},
        {"paso": "redactar", **_resumen([r.get("ms") for r in redacciones])},
    ]
    total_busqueda = _resumen([u.get("ms") for u in uso])
    total = _resumen(con_redaccion) if con_redaccion else total_busqueda
    medidos = [p for p in pasos if p["p95"] is not None]
    lento = max(medidos, key=lambda p: p["p95"])["paso"] if medidos else None
    return {"dias": DIAS_LATENCIA, "pasos": pasos, "total": total, "total_busqueda": total_busqueda,
            "con_redaccion": bool(con_redaccion), "paso_mas_lento": lento}


def _hoy(salud: dict, lat: dict, gasto_mes: float | None) -> dict:
    p = (salud.get("calidad") or {}).get("principal")
    uso = salud.get("uso") or {}
    return {
        "calidad_pct": round(100 * p["aciertos"] / p["total"], 1) if p and p.get("total") else None,
        "no_se_pct": round(100 * uso["no_se"] / uso["busquedas"], 1) if uso.get("busquedas") else None,
        "latencia_p95_ms": lat["total"]["p95"],
        "fidelidad_real": None,   # la daría «evals en línea», que está apagado
        "gasto_mes_usd": gasto_mes,
    }


def alertas(salud: dict, lat: dict, gasto_mes: float | None, reglas: list[dict]) -> dict:
    hoy = _hoy(salud, lat, gasto_mes)
    salida = []
    for r in reglas:
        ind = r.get("indicador")
        if ind not in INDICADORES or r.get("op") not in ("<", ">") or not isinstance(r.get("umbral"), (int, float)):
            continue
        nombre, unidad = INDICADORES[ind]
        v = hoy[ind]
        if v is None:
            estado = "sin-datos"
        else:
            estado = "disparada" if (v < r["umbral"] if r["op"] == "<" else v > r["umbral"]) else "en-orden"
        salida.append({"id": r.get("id", ind), "indicador": ind, "nombre": nombre, "op": r["op"], "umbral": r["umbral"],
                       "unidad": unidad, "hoy": v, "estado": estado})
    return {"reglas": salida, "disparadas": sum(x["estado"] == "disparada" for x in salida)}


def _json(ruta: Path) -> dict | None:
    try:
        return json.loads(Path(ruta).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def costo_por_juicio(resultados: Path) -> float | None:
    """USD de juzgar UNA respuesta, sacado de la última corrida del juez (solo su costo, nunca sus notas)."""
    try:
        import calibracion_juez as cal
        corrida = cal.ultima_corrida(cal.CORPUS, resultados)
    except Exception:  # noqa: BLE001 — sin corrida no hay estimado, y no se inventa
        return None
    res = (corrida or {}).get("resumen") or {}
    if not res.get("juzgadas") or not isinstance(res.get("costo_usd"), (int, float)):
        return None
    return round(res["costo_usd"] / res["juzgadas"], 4)


def evals_en_linea(config: dict, redactadas_semana: int, por_juicio: float | None, feed: Path = FEED) -> dict:
    """Apagado. Lista lo que falta para que corra; `activo` solo sería verdadero con todo cumplido."""
    cfg = config.get("evals_en_linea") or {}
    muestra = cfg.get("muestra_pct", 10)
    juez = next((c for c in ((_json(Path(feed) / "rag-analisis.json") or {}).get("combinaciones") or []) if c.get("id") == "juez"), None)
    detalle = (juez or {}).get("detalle") or {}
    faltan = detalle.get("faltan")
    calibrada = bool(detalle.get("disponible"))
    supera = None
    if calibrada:
        supera = bool(((_json(Path(feed) / "rag-juez-detalle.json") or {}).get("resumen") or {}).get("supera"))
    semana = round(redactadas_semana * muestra / 100 * por_juicio, 2) if por_juicio is not None else None
    requisitos = [
        {"id": "hoja", "texto": "Calificar las 30 respuestas de la hoja a ciegas", "cumple": calibrada,
         "detalle": "hecho" if calibrada else (f"te faltan {faltan}" if faltan else "falta terminar la hoja"),
         "donde": "21 · Tabla de calificación, fase 8"},
        {"id": "concordancia", "texto": "Que el juez coincida contigo al menos el 85 %", "cumple": supera,
         "detalle": "se sabe al terminar la hoja" if supera is None else ("coincide" if supera else "no llega: ajustar el juez"),
         "donde": "Observar y decidir · tema 5"},
        {"id": "permiso", "texto": "Tu permiso para gastar tokens del plan", "cumple": bool(cfg.get("permiso")),
         "detalle": (f"≈ {por_juicio:.3f} USD por respuesta calificada; ≈ {semana:.2f} USD por semana con el {muestra} % "
                     f"de tus respuestas" if por_juicio is not None else "el costo se estima con la primera corrida del juez")
                    .replace(".", ","),
         "donde": "se da en el chat con Claude"},
        {"id": "muestreo", "texto": f"Construir el muestreo: el juez califica 1 de cada {round(100 / muestra) if muestra else '—'} respuestas redactadas y guarda solo la nota",
         "cumple": False, "detalle": "lo construye Claude cuando se cumplan los tres anteriores",
         "donde": "3-claude/rag"},
    ]
    return {"activo": False, "muestra_pct": muestra, "costo_por_juicio_usd": por_juicio, "costo_semana_usd": semana,
            "requisitos": requisitos, "faltan": sum(r["cumple"] is not True for r in requisitos)}
