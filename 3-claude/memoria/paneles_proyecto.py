"""Datos del TABLERO DEL PROYECTO («Dos puertas»): la fábrica (objetivo 1) y los repositorios (objetivo 2).

Gemini dibuja los dos paneles; este módulo publica lo que los alimenta, con la forma de
`2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json` (contrato v1, decisión A46).

De dónde sale cada cosa (nada se inventa; lo que no existe sale vacío o `null`):
  - agentes, modelos y topes: las fichas de `departamentos/ai-engineering/agentes/`
  - loops y pasos: el panel de agentes (`panel_agentes.py`), que lee fichas y grafos
  - rúbricas: `departamentos/ai-engineering/rubricas/*.md` (versión, estado y criterios)
  - RAG: el último resultado de `3-claude/rag/evals/resultados/`
  - checklist: la tabla de totales de `Documentación/AI Engineer/agente-listado-*.md`
  - mediciones de las pruebas: `memoria/panel/mediciones-fabrica.json` (con fuente y fecha)
  - tokens de corridas reales: el índice de trazas (SQLite), solo del piso ai-engineering
  - repositorios: la cola (SQLite). Sus indicadores por repositorio los publicará cada corrida real
    en el propio repositorio (regla 11); mientras no existan salen `null` y el panel muestra el estado vacío.

No llama a Claude. Solo biblioteca estándar.
"""
from __future__ import annotations

import json
import re
import sqlite3
from pathlib import Path

from perfil import cargar_perfiles
from topes import tope_por_trabajo

VERSION_PANELES = 1
PISO = "ai-engineering"
OBJETIVO_FABRICA = ("Construir la arquitectura de agentes y orquestaciones, y medir cuántos tokens gastan "
                    "y qué tan bien funcionan sus procesos.")
OBJETIVO_REPOS = ("Traer repositorios y mejorarlos o construirlos con los agentes de la fábrica, "
                  "midiendo también su gasto de tokens y sus procesos.")
ESTADOS_REPOSITORIO = {"cola": "En cola", "trabajando": "Trabajando", "decision": "Esperando tu decisión", "terminado": "Terminado"}
CAPAS = [{"nombre": "Herramientas y comandos", "detalle": "Solo los de la lista de cada rol"},
         {"nombre": "Guardia en cada uso", "detalle": "Revisa antes de ejecutar"},
         {"nombre": "Revisión de Git", "detalle": "Deshace lo que cae fuera de sus rutas"}]
PARA_MODELO = {"opus": "Liderar, diseñar y revisar", "sonnet": "Analizar, construir y evaluar"}
COLA_A_PANEL = {"espera": "cola", "activo": "trabajando", "terminado": "terminado"}


def _json(ruta: Path) -> dict:
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.is_file() else {}


def _rubricas(raiz_claude: Path, perfiles: dict) -> list[dict]:
    out = []
    for f in sorted((raiz_claude / "departamentos" / PISO / "rubricas").glob("*.md")):
        if f.name == "LEEME.md":
            continue
        texto = f.read_text(encoding="utf-8")
        m = re.match(r"\A---\r?\n(.*?)\r?\n---\r?\n", texto, re.S)
        if not m:
            continue
        meta = dict(l.split(": ", 1) for l in m.group(1).splitlines() if ": " in l)
        criterios = len(re.findall(r"^\| [A-Z]{1,2}\d+ \|", texto, re.M))
        out.append({"id": meta.get("id", f.stem), "criterios": criterios, "version": meta.get("version"),
                    "estado": meta.get("estado"),
                    "revisor": perfiles[meta["revisor"]].nombre if meta.get("revisor") in perfiles else meta.get("revisor")})
    return out


def _rag(raiz_claude: Path) -> dict | None:
    """El último resultado medido del RAG (hit rate, ahorro y preguntas de oro que fallan)."""
    carpeta = raiz_claude / "rag" / "evals" / "resultados"
    # El panel sigue el examen principal; el del chat (`-chat.json`) y las corridas del tablero del Dashboard 21 (`-tablero.json`,
    # con otro formato) se miden aparte y no deben tomar su lugar.
    archivos = sorted(f for f in carpeta.glob("*.json") if not f.stem.endswith(("-chat", "-tablero"))) if carpeta.is_dir() else []
    if not archivos:
        return None
    r = _json(archivos[-1])
    a, c = r.get("A_recuperacion", {}), r.get("C_operacion", {})
    regla = r.get("prueba_de_valor", {}).get("regla", "")
    meta = re.search(r"hit rate ≥ ([0-9.]+)", regla)
    return {"hit": a.get("hit_rate_at_k"), "meta": float(meta.group(1)) if meta else None,
            "ahorro_pct": round(c["ahorro_de_tokens"] * 100) if c.get("ahorro_de_tokens") is not None else None,
            "fallan": [d["id"] for d in r.get("detalle", []) if d.get("acierta") is False],
            "medido": r.get("fecha")}


def _trozos_rag(raiz_claude: Path) -> int | None:
    db = raiz_claude / "db" / "rag.sqlite"
    if not db.is_file():
        return None
    try:
        con = sqlite3.connect(f"file:{db.as_posix()}?mode=ro", uri=True)
        try:
            return con.execute("SELECT COUNT(*) FROM trozos").fetchone()[0]
        finally:
            con.close()
    except sqlite3.Error:
        return None


def _checklist(raiz_repo: Path) -> dict | None:
    for f in sorted((raiz_repo / "Documentación" / "AI Engineer").glob("agente-listado-*.md")):
        m = re.search(r"^\| \*\*Necesarios\*\* \| (\d+) \| (\d+) \|", f.read_text(encoding="utf-8"), re.M)
        if m:
            return {"necesarios": int(m.group(1)), "listos": int(m.group(2))}
    return None


def _tokens_reales(estado) -> dict:
    """Tokens de corridas reales del piso (no de simulaciones de prueba)."""
    if estado is None:
        return {"corridas": 0, "tokens": 0}
    for f in estado.tokens_por_piso():
        if f["piso"] == PISO:
            return {"corridas": f["corridas"], "tokens": f["tokens"] or 0}
    return {"corridas": 0, "tokens": 0}


def _repositorios(estado) -> list[dict]:
    """La cola de repositorios. El detalle de cada uno (indicadores, agentes, arnés…) llega con sus corridas reales."""
    if estado is None:
        return []
    filas = estado._filas("SELECT repo, estado FROM cola ORDER BY id")
    return [{"id": re.sub(r"[^a-z0-9]+", "-", f["repo"].lower()).strip("-"), "nombre": f["repo"], "enfoque": None,
             "estado": COLA_A_PANEL[f["estado"]], "meta": None, "indicador": None, "rama": None, "objetivo": None,
             "agentes_fabrica": [], "agentes": None, "arnes": None, "llm": None, "llmops": None, "evals": None, "cambios": None}
            for f in filas]


def panel(raiz_claude: Path, estado=None) -> dict:
    from panel_agentes import panel as panel_agentes  # evita un import circular al cargar
    raiz_repo = raiz_claude.parent
    perfiles = cargar_perfiles(raiz_claude / "departamentos" / PISO / "agentes")
    opus = sum(1 for p in perfiles.values() if p.modelo == "opus")
    sonnet = sum(1 for p in perfiles.values() if p.modelo == "sonnet")
    tope_llamada = max((p.tope_tokens_por_llamada for p in perfiles.values()), default=0)
    tope_trabajo = tope_por_trabajo(len(perfiles)) if perfiles else None
    med = _json(raiz_claude / "memoria" / "panel" / "mediciones-fabrica.json")
    rag, rubricas, checklist = _rag(raiz_claude), _rubricas(raiz_claude, perfiles), _checklist(raiz_repo)
    reales = _tokens_reales(estado)

    depto = next((d for d in panel_agentes(raiz_claude, PISO)["departamentos"] if d["id"] == PISO), None)
    lider = next((a for a in (depto or {}).get("agentes", []) if a["id"] == "lider-ai-engineering"), None)
    loops = [{"nombre": l["nombre"], "estado": l["estado"], "detalle": l["por_que_estado"]} for l in (lider or {}).get("loops", [])]
    orq = (depto or {}).get("orquestaciones", [{}])[0] if depto and depto.get("orquestaciones") else {}
    pasos = [p["nombre"] for p in orq.get("pasos", [])]
    grafo_vueltas = _json(raiz_claude / "arnes" / "grafo" / f"{PISO}.json").get("vueltas_maximas", 3)

    return {
        "ejemplo": False,
        "estados_repositorio": ESTADOS_REPOSITORIO,
        "fabrica": {
            "objetivo": OBJETIVO_FABRICA,
            "resumen": {
                "agentes_total": len(perfiles), "agentes_opus": opus, "agentes_sonnet": sonnet,
                "tokens_medidos": reales["tokens"] or med.get("tokens_pruebas"),
                "tokens_origen": "corridas reales" if reales["tokens"] else "pruebas de los 12 agentes",
                "tope_trabajo": tope_trabajo, "tope_llamada": tope_llamada,
                "checklist": checklist,
                "rag_hit": rag["hit"] if rag else None, "rag_meta": rag["meta"] if rag else None,
                "rubricas": len(rubricas),
            },
            "arnes": {
                "loops": loops, "pasos": pasos, "capas": CAPAS,
                "topes": {"por_llamada": tope_llamada, "por_trabajo": tope_trabajo, "vueltas_max": grafo_vueltas},
                "memoria": {"tipos": ["semántica", "episódica", "procedimental"], "trozos_rag": _trozos_rag(raiz_claude),
                            "embeddings": "en la máquina de Juanse"},
            },
            "llm": {
                "reparto": [{"modelo": m, "agentes": n, "para": PARA_MODELO[m]} for m, n in (("opus", opus), ("sonnet", sonnet)) if n],
                "costo_paso_minimo": med.get("costo_paso_minimo", []),
                "nota": med.get("nota_costo"),
            },
            "llmops": {
                "tokens_pruebas": med.get("tokens_pruebas"), "tope_trabajo": tope_trabajo,
                "segundos_por_paso": med.get("segundos_por_paso"), "cache_leida_por_paso": med.get("cache_leida_por_paso"),
                "trazas": "siempre encendidas", "corridas_reales": reales["corridas"], "tokens_corridas_reales": reales["tokens"],
                "medido": med.get("fecha"), "fuente": med.get("fuente"),
            },
            "evals": {"rubricas": rubricas, "rag": rag},
        },
        "objetivo_repositorios": OBJETIVO_REPOS,
        "repositorios": _repositorios(estado),
    }
