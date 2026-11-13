r"""Datos reales del dashboard (contrato A51: `2-contrato/dashboard.md`).

Genera un JSON por alcance y sección en `3-claude/memoria/feed/dashboard/` (Git lo ignora), con el formato del contrato.
Hoy están construidas: `alcances.json` y, para la Oficina Artificial Intelligence, **Agentes** y **Loops**.
Falta (se suma cuando existan sus datos): Inicio, Arnés, LLM/LLMOps, Evals y Costos, y el alcance Proyectos.

Reglas:
  - Todo sale de archivos de Claude (fichas, grafos, rúbricas, registro de versiones aprobadas, reglas del router, historial de corridas).
  - Lo que no existe sale con `valor: null` («sin datos todavía»): nunca un cero ni un número inventado.
  - Nada de texto de los agentes ni de nombres de repositorios: solo lo que el historial ya guarda.

    python -I 3-claude/memoria/dashboard.py                       # escribe en 3-claude/memoria/feed/dashboard/
    python -I 3-claude/memoria/dashboard.py --salida <carpeta>
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))
sys.path.insert(0, str(RAIZ_CLAUDE / "memoria" / "procedimental"))

import registro  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from router import Router, cargar_router  # noqa: E402

VERSION = 1
HISTORIAL = RAIZ_CLAUDE / "evals" / "historial"
SALIDA = RAIZ_CLAUDE / "memoria" / "feed" / "dashboard"
RUTAS = [
    {"id": "inicio", "etiqueta": "Inicio", "numero": None, "pregunta": "¿Cómo va todo y qué espera mi decisión?"},
    {"id": "agentes", "etiqueta": "Agentes", "numero": 1, "pregunta": "¿Quién hace qué, con qué modelo y qué versión?"},
    {"id": "loops", "etiqueta": "Loops", "numero": 2, "pregunta": "¿Cómo corre el trabajo y cómo fueron las corridas?"},
    {"id": "arnes", "etiqueta": "Arnés", "numero": 3, "pregunta": "¿Qué hace funcionar a los agentes y qué los protege?"},
    {"id": "llmops", "etiqueta": "LLM / LLMOps", "numero": 4, "pregunta": "¿Qué modelos se usan, cómo se enrutan y cómo se observan?"},
    {"id": "evals", "etiqueta": "Evals", "numero": 5, "pregunta": "¿Los agentes mejoran?"},
    {"id": "costos", "etiqueta": "Costos", "numero": 6, "pregunta": "¿Cuánto se gasta y dónde?"},
]
PISO = "ai-engineering"
NOMBRES_PISO = {"ai-engineering": "AI Engineering"}
# Los departamentos de la torre, en el orden del contrato (A59). Los dos últimos todavía no tienen agentes escritos.
DEPARTAMENTOS = [("ai-engineering", "AI Engineering"), ("frontend-ux", "Frontend y UX"), ("backend-apis", "Backend y APIs"), ("datos-sql", "Datos y SQL"),
                 ("marketing-digital", "Marketing digital"), ("recepcion-triaje", "Recepción y triaje"), ("costos-eficiencia", "Costos y eficiencia"), ("devops-cloud", "DevOps y nube")]


def _ahora() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def kpi(id_: str, etiqueta: str, valor, unidad: str, formato: str, estado: str = "neutro", detalle: str | None = None) -> dict:
    return {"id": id_, "etiqueta": etiqueta, "valor": valor, "unidad": unidad, "formato": formato, "estado": estado, "detalle": detalle}


def _alcance_oficina() -> dict:
    return {"id": "oficina-ai", "tipo": "oficina", "nombre": "Oficina Artificial Intelligence", "departamento": PISO, "repo": None}


def _sobre(ruta: str, estado_datos: str, kpis: list[dict], bloques: dict) -> dict:
    r = next(x for x in RUTAS if x["id"] == ruta)
    return {"version": VERSION, "ejemplo": False, "generado": _ahora(), "ruta": ruta, "alcance": _alcance_oficina(), "titulo": r["etiqueta"],
            "pregunta": r["pregunta"], "estado_datos": estado_datos, "kpis": kpis, "bloques": bloques}


# ---------- lectura de las corridas ----------
def leer_historial(carpeta: Path | None = None, piso: str = PISO) -> list[dict]:
    """Los resúmenes de corridas de `evals/historial/`, de la más vieja a la más nueva."""
    carpeta = Path(carpeta or HISTORIAL)
    if not carpeta.is_dir():
        return []
    out = []
    for f in sorted(carpeta.glob("*.json")):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except ValueError:
            continue   # un archivo dañado no tumba el dashboard
        if d.get("version") == 1 and d.get("piso") == piso:
            out.append(d)
    return sorted(out, key=lambda d: d.get("inicio") or "")


def _suma(valores: list) -> float | None:
    """Suma solo si todos los pasos traen dato: un total incompleto se presentaría como si fuera completo."""
    return round(sum(valores), 4) if valores and all(v is not None for v in valores) else None


def _calidad(corrida: dict) -> float | None:
    cal = [p["calificacion"]["calidad"] for p in corrida.get("pasos", []) if p.get("calificacion") and p["calificacion"].get("calidad") is not None]
    return round(sum(cal) / len(cal), 1) if cal else None


def _fila_corrida(c: dict) -> dict:
    return {"corrida": c["corrida"], "fecha": c.get("inicio"), "estado": c.get("estado"), "vueltas": c.get("vueltas"), "tokens": c.get("tokens"),
            "costo_usd": _suma([p.get("costo_estimado_usd") for p in c.get("pasos", [])]), "calidad": _calidad(c),
            "tamano": (c.get("router") or {}).get("tamano")}


# ---------- Agentes ----------
def _grafo(raiz_claude: Path) -> dict:
    for f in sorted((raiz_claude / "arnes" / "grafo").glob("*.json")):
        g = json.loads(f.read_text(encoding="utf-8"))
        if g.get("piso") == PISO and g.get("id") == PISO:
            return g
    raise FileNotFoundError(f"no hay grafo para {PISO}")


def _pasos_del_piso(rc: Path, piso: str) -> list[dict]:
    """Los pasos de todas las orquestaciones de un piso, en el orden de sus grafos (Marketing digital tiene dos)."""
    out: list[dict] = []
    for f in sorted((rc / "arnes" / "grafo").glob("*.json")):
        g = json.loads(f.read_text(encoding="utf-8"))
        if g.get("piso") == piso:
            out += g["pasos"]
    return out


def agentes(raiz_claude: Path | None = None, historial: Path | None = None, vigente: Path | None = None) -> dict:
    """Los agentes de todos los departamentos, numerados dentro de cada uno (contrato A59, §11)."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    est = registro.estado(registro.inventario(rc), registro.cargar_vigente(vigente))
    departamentos, lista, hay_datos = [], [], False
    for did, dnombre in DEPARTAMENTOS:
        carpeta = rc / "departamentos" / did / "agentes"
        perfiles = cargar_perfiles(carpeta) if carpeta.is_dir() else {}
        pasos_dict = _pasos_del_piso(rc, did)
        pasos_de: dict[str, list[dict]] = {}
        for p in pasos_dict:
            if p.get("agente"):
                pasos_de.setdefault(p["agente"], []).append(p)
        orden = {a: k for k, a in enumerate(pasos_de)}
        corridas = leer_historial(historial, did)
        ultima = corridas[-1] if corridas else None
        hay_datos = hay_datos or bool(corridas)
        router = cargar_router(did, set(perfiles), rc / "arnes" / "topes" / "reglas-router.json") if perfiles else None
        if router and ultima:
            router.registrar_tamano((ultima.get("router") or {}).get("tamano"))
        propios_dep = []
        for n, pid in enumerate(sorted(perfiles, key=lambda a: (orden.get(a, 999), a)), start=1):
            pf = perfiles[pid]
            propios = pasos_de.get(pid, [])
            modelo_router = router.decidir_modelo(propios[0], pid, pf.modelo).modelo_router if router and propios else pf.modelo
            mios = [p for p in (ultima or {}).get("pasos", []) if p.get("agente") == pid]
            propios_dep.append({"id": pid, "numero": n, "nombre": pf.nombre, "rol": pf.rol, "departamento": {"id": did, "nombre": dnombre}, "modelo": pf.modelo,
                                "modelo_router": modelo_router,
                                "ficha": {"version": pf.version, "estado": pf.estado or "sin estado", "aprobacion": est.get(f"ficha:{did}/{pid}", "sin aprobar")},
                                "pasos": list(dict.fromkeys(p["id"] for p in propios)),
                                "tokens_ultima_corrida": sum(p.get("tokens", 0) for p in mios) if mios else None,
                                "costo_ultima_corrida_usd": _suma([p.get("costo_estimado_usd") for p in mios]) if mios else None,
                                "ruta": {"route": "agentes", "departamento": did, "agente": pid}})
        lista += propios_dep
        cuenta = lambda m: sum(1 for a in propios_dep if a["modelo"] == m)
        departamentos.append({"id": did, "nombre": dnombre, "activo": bool(corridas), "agentes_total": len(propios_dep), "opus": cuenta("opus"), "sonnet": cuenta("sonnet"),
                              "haiku": cuenta("haiku"), "fichas_aprobadas": sum(1 for a in propios_dep if a["ficha"]["aprobacion"] == "vigente"),
                              "estado": "con-agentes" if propios_dep else "sin-agentes", "ruta": {"route": "agentes", "departamento": did}})
    n = lambda m: sum(1 for a in lista if a["modelo"] == m)
    aprobadas = sum(1 for a in lista if a["ficha"]["aprobacion"] == "vigente")
    con = sum(1 for d in departamentos if d["agentes_total"])
    kpis = [kpi("agentes", "Agentes", len(lista), "n", "entero", "neutro", f"En {con} departamentos"), kpi("opus", "Con Opus", n("opus"), "n", "entero"),
            kpi("sonnet", "Con Sonnet", n("sonnet"), "n", "entero"),
            kpi("fichas-aprobadas", "Fichas aprobadas", aprobadas, "n", "entero", "ok" if aprobadas == len(lista) else "alerta",
                "Todas las fichas están aprobadas" if aprobadas == len(lista) else f"{len(lista) - aprobadas} fichas sin aprobar o cambiadas")]
    return _sobre("agentes", "real" if hay_datos else "parcial", kpis, {"departamentos": departamentos, "agentes": lista})


# ---------- Loops ----------
def _nodos_y_aristas(grafo: dict) -> tuple[list[dict], list[dict]]:
    nodos = []
    for p in grafo["pasos"]:
        n = {"id": p["id"], "agente": p.get("agente"), "opcional": bool(p.get("opcional")), "revisa": bool(p.get("corrige")), "grupo": p.get("grupo_paralelo")}
        if p.get("mide_tamano"):
            n["mide_tamano"] = True
        if p.get("agente") is None:
            n["aprobacion"] = True
        nodos.append(n)
    por_id = {p["id"]: p for p in grafo["pasos"]}
    grupos: list[list[str]] = []
    for p in grafo["pasos"]:
        g = p.get("grupo_paralelo")
        if g and grupos and por_id[grupos[-1][0]].get("grupo_paralelo") == g:
            grupos[-1].append(p["id"])
        else:
            grupos.append([p["id"]])
    aristas = [{"de": de, "a": a, "tipo": "sigue"} for ant, sig in zip(grupos, grupos[1:]) for de in ant for a in sig]
    for p in grafo["pasos"]:
        c = p.get("corrige")
        if c:
            destinos = set(c.get("vuelve", {}).values()) | ({c["por_defecto"]} if c.get("por_defecto") else set())
            aristas += [{"de": p["id"], "a": d, "tipo": "corrige"} for d in sorted(destinos)]
        r = p.get("si_rechaza")
        if r:
            aristas.append({"de": p["id"], "a": r["vuelve"], "tipo": "corrige"})   # un rechazo tuyo también devuelve el trabajo
    return nodos, aristas


def _estado_loops(rc: Path) -> list[dict]:
    real = (rc / "agentes-sdk" / "ejecutor_claude_code.py").is_file()
    rubricas = any(registro._encabezado(f.read_text(encoding="utf-8")).get("id") for f in (rc / "departamentos" / PISO / "rubricas").glob("*.md")) \
        if (rc / "departamentos" / PISO / "rubricas").is_dir() else False
    return [
        {"id": "agente", "nombre": "Loop 1 · Agente", "estado": "construido" if real else "diseñado",
         "motivo": "Motor, ejecutor real y lanzador probados; falta la primera corrida real" if real else "Falta el ejecutor real"},
        {"id": "verificacion", "nombre": "Loop 2 · Verificación con rúbrica", "estado": "construido" if rubricas else "diseñado",
         "motivo": "Calificación criterio por criterio, máximo 3 vueltas" if rubricas else "Faltan las rúbricas"},
        {"id": "eventos", "nombre": "Loop 3 · Eventos", "estado": "pendiente", "motivo": "Aplazado: la fábrica arranca por encargo"},
        {"id": "hill-climbing", "nombre": "Loop 4 · Hill climbing", "estado": "pendiente", "motivo": "Necesita evals e historial real"},
    ]


def loops(raiz_claude: Path | None = None, historial: Path | None = None) -> dict:
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    grafo = _grafo(rc)
    nodos, aristas = _nodos_y_aristas(grafo)
    corridas = leer_historial(historial)
    filas = [_fila_corrida(c) for c in corridas]
    revisiones = [p for c in corridas for p in c.get("pasos", []) if p.get("calificacion") and p.get("intento") == 1]
    primer = round(100 * sum(1 for p in revisiones if p["calificacion"].get("bloquean") == 0) / len(revisiones), 1) if revisiones else None
    vueltas = [c["vueltas"] for c in corridas if c.get("vueltas") is not None]
    kpis = [kpi("corridas", "Corridas", len(corridas), "n", "entero", "neutro", None if corridas else "Todavía no hay corridas reales"),
            kpi("aprobadas", "Aprobadas", sum(1 for c in corridas if c.get("estado") == "aprobada") if corridas else None, "n", "entero",
                "ok" if corridas and any(c.get("estado") == "aprobada" for c in corridas) else "neutro"),
            kpi("vueltas-media", "Vueltas de corrección (media)", round(sum(vueltas) / len(vueltas), 1) if vueltas else None, "n", "decimal"),
            kpi("primer-intento", "Revisiones aprobadas al primer intento", primer, "%", "porcentaje", "neutro" if primer is None else ("ok" if primer >= 80 else "alerta"))]
    return _sobre("loops", "real" if corridas else "parcial", kpis,
                  {"loops": _estado_loops(rc),
                   "grafo": {"orquestacion": grafo["id"], "vueltas_maximas": grafo.get("vueltas_maximas", 3), "nodos": nodos, "aristas": aristas},
                   "corridas": filas})


# ---------- alcances ----------
def alcances(raiz_claude: Path | None = None, historial: Path | None = None) -> dict:
    deps = [{"id": d, "nombre": n, "activo": bool(leer_historial(historial, d))} for d, n in DEPARTAMENTOS]
    return {"version": VERSION, "ejemplo": False, "generado": _ahora(), "rutas": RUTAS, "alcances": [
        {"id": "oficina-ai", "tipo": "oficina", "nombre": "Oficina Artificial Intelligence", "departamentos": deps},
        {"id": "proyectos", "tipo": "proyectos", "nombre": "Proyectos", "repos": [{"id": "todos", "nombre": "Todos los repositorios"}]}]}


def publicar(salida: Path | None = None, raiz_claude: Path | None = None, historial: Path | None = None, vigente: Path | None = None) -> list[Path]:
    salida = Path(salida or SALIDA)
    archivos = {"alcances.json": alcances(raiz_claude, historial),
                "oficina-ai/agentes.json": agentes(raiz_claude, historial, vigente),
                "oficina-ai/loops.json": loops(raiz_claude, historial)}
    rutas = []
    for rel, datos in archivos.items():
        f = salida / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        rutas.append(f)
    return rutas


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--salida", help="carpeta de salida (por defecto 3-claude/memoria/feed/dashboard/)")
    a = ap.parse_args(argv)
    for f in publicar(Path(a.salida) if a.salida else None):
        print("Escrito:", f)
    print("Faltan por construir: Inicio, Arnés, LLM/LLMOps, Evals, Costos y el alcance Proyectos. El dashboard usa los ejemplos del contrato en esas.")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
