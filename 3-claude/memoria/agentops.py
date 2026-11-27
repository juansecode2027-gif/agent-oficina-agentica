r"""Dashboard 20 · AgentOps: de la fuente única a los dos archivos del dashboard (decisión A92).

Fuente: `3-claude/memoria/panel/practicas-agentops.json` (las 16 prácticas en 5 familias, su indicador y su vínculo con LLMOps).
Salidas (contrato `2-contrato/prompts-gemini/gemini-dashboard-20-agentops.md`):
  - `ai-engineering/agentops.json`: el 20 del Atlas de AI Engineering, donde se construye.
  - `oficina-ai/agentops.json`: el general de todo el proyecto (los 8 departamentos); el que no tiene datos sale «sin datos todavía».

Vínculo con LLMOps (dashboard 19):
  - «igual»: la práctica NO se evalúa aquí. Su estado, detalle y evidencia salen de la evaluación de LLMOps del departamento
    (`practicas-llmops.json`), así que lo que cambia en un lado cambia en el otro. Lleva la seña «También en LLMOps · N° X».
  - «relacionada»: se parece a una de LLMOps pero pide algo distinto; tiene su propio estado (en `evaluaciones`).
  - «solo-agentops»: no existe en LLMOps.
  El 19 muestra la seña inversa («También en AgentOps · N° X»), calculada desde esta misma fuente.

Dos estados distintos por práctica, que nunca se mezclan:
  - `practica.estado`: si la práctica está construida (cumple, parcial, falla, no-aplica o sin-evaluar).
  - `indicador.estado`: si su número ya se midió y cómo salió (sin-medir, cumple, advertencia, falla o vencido).
  Una práctica construida con su indicador sin medir NO es verde: es «construida · sin medir».

    python -I 3-claude/memoria/agentops.py               # escribe en 3-claude/memoria/feed/dashboard/
"""
from __future__ import annotations

import json
import sys
from datetime import date, datetime
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import nombres  # noqa: E402
import buenas_practicas  # noqa: E402

VERSION = 1
FUENTE = RAIZ_CLAUDE / "memoria" / "panel" / "practicas-agentops.json"
SALIDA = RAIZ_CLAUDE / "memoria" / "feed" / "dashboard"
TITULO = "20 · AgentOps"
PREGUNTA = "¿Qué hace cada agente, con qué permiso, cuánto cuesta y si se puede investigar cuando falla?"
SENA = {"igual": "También en LLMOps", "relacionada": "Relacionada con LLMOps", "solo-agentops": "Solo AgentOps"}
SENA_INVERSA = {"igual": "También en AgentOps", "relacionada": "Relacionada con AgentOps"}


def _ahora() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def cargar(ruta: Path | None = None) -> dict:
    return json.loads(Path(ruta or FUENTE).read_text(encoding="utf-8"))


def vinculos_inversos(fuente: dict) -> dict[int, dict]:
    """Para el 19: por número de LLMOps, las prácticas de AgentOps que lo comparten (igual) o se le parecen (relacionada)."""
    inv: dict[int, dict] = {}
    for p in fuente["practicas"]:
        v = p["vinculo_llmops"]
        for n in v["llmops"]:
            x = inv.setdefault(n, {"igual": [], "relacionada": []})
            x[v["tipo"]].append(p["n"])
    out = {}
    for n, x in inv.items():
        tipo = "igual" if x["igual"] else "relacionada"
        out[n] = {"tipo": tipo, "agentops": x[tipo], "relacionadas": x["relacionada"] if tipo == "igual" else [],
                  "etiqueta": f"{SENA_INVERSA[tipo]} · N° {', '.join(map(str, x[tipo]))}"}
    return out


def _estado_indicador(ind: dict, med: dict | None, hoy: date, u: dict) -> dict:
    if not med or med.get("valor") is None:
        return {"estado": "sin-medir", "etiqueta": "Sin medir todavía", "valor": None, "fecha": None, "historial": [], "frescura": None}
    dias = (hoy - date.fromisoformat(med["fecha"][:10])).days
    fr = "al-dia" if dias <= u["frescura_dias"]["al_dia"] else "atrasado" if dias <= u["frescura_dias"]["atrasado"] else "vencido"
    v, meta, margen = med["valor"], ind["meta"], ind["margen"]
    if fr == "vencido":
        e = "vencido"
    elif meta is None:
        e = "sin-meta"
    elif (v >= meta) if ind["direccion"] == "subir" else (v <= meta):
        e = "cumple"
    elif margen is not None and ((v >= margen) if ind["direccion"] == "subir" else (v <= margen)):
        e = "advertencia"
    else:
        e = "falla"
    et = {"cumple": "Cumple", "advertencia": "Advertencia", "falla": "Falla", "vencido": "Dato vencido", "sin-meta": "Medido · sin meta"}[e]
    return {"estado": e, "etiqueta": et, "valor": v, "fecha": med["fecha"], "historial": med.get("historial", []), "frescura": {"id": fr, "dias": dias}}


def _estado_practica(p: dict, llm: dict | None, propia: dict | None) -> dict:
    v = p["vinculo_llmops"]
    if v["tipo"] == "igual":
        if not llm:
            return {"estado": "sin-evaluar", "fuente": "llmops", "llmops_n": v["llmops"][0], "detalle": None, "evidencia": None,
                    "fecha_revision": None, "ultimo_cambio": None}
        r = next(x for x in llm["practicas"] if x["n"] == v["llmops"][0])
        return {"estado": r["estado"], "fuente": "llmops", "llmops_n": r["n"], "detalle": r["detalle"], "evidencia": r.get("evidencia"),
                "fecha_revision": r.get("fecha_revision"), "ultimo_cambio": r.get("ultimo_cambio")}
    if propia:
        return {"estado": propia["estado"], "fuente": "agentops", "llmops_n": None, "detalle": propia.get("detalle"),
                "evidencia": propia.get("evidencia"), "fecha_revision": propia.get("fecha"), "ultimo_cambio": propia.get("ultimo_cambio")}
    return {"estado": "sin-evaluar", "fuente": "agentops", "llmops_n": None, "detalle": None, "evidencia": None,
            "fecha_revision": None, "ultimo_cambio": None}


CONSTRUIDA = {"cumple": "Construida", "parcial": "Construida en parte", "falla": "Sin construir", "no-aplica": "No aplica",
              "sin-evaluar": "Sin evaluar todavía"}


def evaluar(fuente: dict, llm_fuente: dict, dep: str, hoy: date) -> dict:
    """Las 16 prácticas de un departamento: estado de la práctica (heredado o propio) y estado del indicador, por separado."""
    u = fuente["umbrales"]
    llm = buenas_practicas.evaluar(llm_fuente, dep, hoy)
    propias = fuente.get("evaluaciones", {}).get(dep, {})
    meds = fuente.get("mediciones", {}).get(dep, {})
    filas = []
    for p in fuente["practicas"]:
        n = str(p["n"])
        pr = _estado_practica(p, llm, propias.get(n))
        pr["etiqueta"] = CONSTRUIDA[pr["estado"]]
        ind = {**p["indicador"], **_estado_indicador(p["indicador"], meds.get(n), hoy, u)}
        fila = {"n": p["n"], "practica": pr, "indicador": ind,
                "vinculo_llmops": {**p["vinculo_llmops"], "etiqueta": SENA[p["vinculo_llmops"]["tipo"]] +
                                   (f" · N° {', '.join(map(str, p['vinculo_llmops']['llmops']))}" if p["vinculo_llmops"]["llmops"] else "")},
                "lectura": f"{pr['etiqueta']} · {ind['etiqueta']}"}
        if "indicador_secundario" in p:
            sec = p["indicador_secundario"]
            fila["indicador_secundario"] = {**sec, **_estado_indicador(sec, meds.get(n + "b"), hoy, u)}
        filas.append(fila)
    resumen = {k: sum(1 for f in filas if f["practica"]["estado"] == k) for k in CONSTRUIDA}
    medidos = [f for f in filas if f["indicador"]["estado"] not in ("sin-medir",)]
    pesos, val = u["pesos"], u["valor_estado"]
    cuentan = [f for f in filas if f["indicador"]["estado"] in ("cumple", "advertencia", "falla", "vencido")]
    den = sum(pesos[next(p for p in fuente["practicas"] if p["n"] == f["n"])["prioridad"]] for f in cuentan)
    num = sum(pesos[next(p for p in fuente["practicas"] if p["n"] == f["n"])["prioridad"]] * val.get(f["indicador"]["estado"], 0) for f in cuentan)
    prio = {p["n"]: p["prioridad"] for p in fuente["practicas"]}
    return {"con_datos": llm is not None or bool(propias) or bool(meds), "fecha_llmops": llm["fecha"] if llm else None,
            "practicas": filas, "resumen_practicas": resumen,
            "evaluadas": sum(1 for f in filas if f["practica"]["estado"] != "sin-evaluar"),
            "heredadas_de_llmops": sum(1 for f in filas if f["practica"]["fuente"] == "llmops" and f["practica"]["estado"] != "sin-evaluar"),
            "indicadores_medidos": len(medidos), "puntaje_indicadores": round(num / den, 3) if den else None,
            "obligatorias_sin_construir": [f["n"] for f in filas if prio[f["n"]] == "obligatoria" and f["practica"]["estado"] in ("falla", "parcial", "sin-evaluar")]}


def _kpi(id_, etiqueta, valor, unidad, formato, estado, detalle):
    return {"id": id_, "etiqueta": etiqueta, "valor": valor, "unidad": unidad, "formato": formato, "estado": estado, "detalle": detalle}


def _kpis(e: dict | None, total: int) -> list[dict]:
    if not e or not e["con_datos"]:
        return [_kpi(k, et, None, u, f, "neutro", "sin datos todavía") for k, et, u, f in (
            ("practicas-construidas", "Prácticas construidas", "n", "entero"), ("practicas-evaluadas", "Prácticas evaluadas", "n", "entero"),
            ("indicadores-medidos", "Indicadores medidos", "n", "entero"), ("obligatorias-sin-construir", "Obligatorias sin construir", "n", "entero"),
            ("compartidas-llmops", "Compartidas con LLMOps", "n", "entero"), ("puntaje-indicadores", "Puntaje de indicadores", "%", "porcentaje"))]
    igual = sum(1 for f in e["practicas"] if f["vinculo_llmops"]["tipo"] == "igual")
    rel = sum(1 for f in e["practicas"] if f["vinculo_llmops"]["tipo"] == "relacionada")
    obl = e["obligatorias_sin_construir"]
    return [
        _kpi("practicas-construidas", "Prácticas construidas", e["resumen_practicas"]["cumple"], "n", "entero", "neutro",
             f"de {total}; construida no significa medida"),
        _kpi("practicas-evaluadas", "Prácticas evaluadas", e["evaluadas"], "n", "entero", "alerta" if e["evaluadas"] < total else "ok",
             f"de {total}; {e['heredadas_de_llmops']} heredadas de LLMOps"),
        _kpi("indicadores-medidos", "Indicadores medidos", e["indicadores_medidos"], "n", "entero", "alerta" if not e["indicadores_medidos"] else "neutro",
             f"de {total}" + ("; sin corridas reales todavía" if not e["indicadores_medidos"] else "")),
        _kpi("obligatorias-sin-construir", "Obligatorias sin construir", len(obl), "n", "entero", "error" if obl else "ok",
             ", ".join(map(str, obl)) or None),
        _kpi("compartidas-llmops", "Compartidas con LLMOps", igual, "n", "entero", "neutro", f"iguales; {rel} relacionadas"),
        _kpi("puntaje-indicadores", "Puntaje de indicadores", e["puntaje_indicadores"], "%", "porcentaje", "neutro",
             "ponderado sobre lo medido" if e["puntaje_indicadores"] is not None else "sin datos todavía"),
    ]


def _bloques_comunes(fuente: dict) -> dict:
    return {"fuente": {**fuente["documento"], "nota": "Las prácticas «igual» toman su estado del dashboard 19 (LLMOps): se cambian allá y se ven aquí. "
                       "Los indicadores se miden cuando haya corridas reales; hasta entonces salen «sin medir todavía»."},
            "umbrales": fuente["umbrales"], "ciclo": fuente["ciclo"], "familias": fuente["familias"], "capas": fuente["capas"],
            "catalogo": fuente["practicas"],
            "senas": {"igual": SENA["igual"], "relacionada": SENA["relacionada"], "solo-agentops": SENA["solo-agentops"]}}


def ai_engineering(fuente: dict | None = None, llm_fuente: dict | None = None, hoy: date | None = None, ejemplo: bool = False) -> dict:
    fuente, llm_fuente, hoy = fuente or cargar(), llm_fuente or buenas_practicas.cargar(), hoy or date.today()
    e = evaluar(fuente, llm_fuente, "ai-engineering", hoy)
    return {"version": VERSION, "ejemplo": ejemplo, "generado": _ahora(), "ruta": "agentops", "numero": 20,
            "alcance": {"id": "ai-engineering", "tipo": "departamento", "nombre": nombres.nombre_de("ai-engineering"), "departamento": "ai-engineering"},
            "titulo": "AgentOps", "pregunta": PREGUNTA, "fase": "monitor", "clase": "accionable",
            "estado_datos": "parcial" if e["con_datos"] else "sin-datos", "hoy": hoy.isoformat(), "kpis": _kpis(e, len(fuente["practicas"])),
            "bloques": {**_bloques_comunes(fuente), "evaluacion": e}}


def general(fuente: dict | None = None, llm_fuente: dict | None = None, hoy: date | None = None, ejemplo: bool = False) -> dict:
    fuente, llm_fuente, hoy = fuente or cargar(), llm_fuente or buenas_practicas.cargar(), hoy or date.today()
    total = len(fuente["practicas"])
    deps, evals = [], {}
    for d in nombres.orden_torre():
        e = evaluar(fuente, llm_fuente, d, hoy)
        fila = {"id": d, "nombre": nombres.nombre_de(d), "ruta": {"route": "agentops", "departamento": d}}
        if not e["con_datos"]:
            deps.append({**fila, "estado": "sin-datos", "construidas": None, "evaluadas": None, "indicadores_medidos": None,
                         "obligatorias_sin_construir": None, "puntaje_indicadores": None})
            continue
        evals[d] = e
        deps.append({**fila, "estado": "con-datos", "construidas": e["resumen_practicas"]["cumple"], "evaluadas": e["evaluadas"],
                     "heredadas_de_llmops": e["heredadas_de_llmops"], "indicadores_medidos": e["indicadores_medidos"],
                     "obligatorias_sin_construir": e["obligatorias_sin_construir"], "puntaje_indicadores": e["puntaje_indicadores"]})
    primero = next(iter(evals.values()), None)
    return {"version": VERSION, "ejemplo": ejemplo, "generado": _ahora(), "ruta": "agentops", "numero": 20,
            "alcance": {"id": "oficina-ai", "tipo": "oficina", "nombre": "Oficina Artificial Intelligence", "departamento": None, "repo": None},
            "titulo": TITULO, "pregunta": PREGUNTA, "fase": "monitor", "clase": "accionable",
            "estado_datos": "parcial" if evals else "sin-datos", "hoy": hoy.isoformat(),
            "kpis": _kpis(primero, total) if len(evals) == 1 else _kpis(None, total),
            "bloques": {**_bloques_comunes(fuente), "departamentos": deps, "evaluaciones": evals,
                        "nota_general": "Vista general: se ve pero se trabaja en el departamento. Hoy solo AI Engineering tiene datos, heredados de LLMOps."}}


def archivos(fuente: dict | None = None, llm_fuente: dict | None = None, hoy: date | None = None) -> dict[str, dict]:
    fuente, llm_fuente = fuente or cargar(), llm_fuente or buenas_practicas.cargar()
    return {"oficina-ai/agentops.json": general(fuente, llm_fuente, hoy), "ai-engineering/agentops.json": ai_engineering(fuente, llm_fuente, hoy)}


def publicar(salida: Path | None = None, fuente: dict | None = None, llm_fuente: dict | None = None, hoy: date | None = None) -> list[Path]:
    salida = Path(salida or SALIDA)
    rutas = []
    for rel, datos in archivos(fuente, llm_fuente, hoy).items():
        f = salida / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        rutas.append(f)
    return rutas


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for f in publicar():
        print("Escrito:", f)
