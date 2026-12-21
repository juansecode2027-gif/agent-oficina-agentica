r"""Datos reales del dashboard (contrato A51: `2-contrato/dashboard.md`).

Genera un JSON por alcance y sección en `3-claude/memoria/feed/dashboard/` (Git lo ignora), con el formato del contrato.
Hoy están construidas: `alcances.json` y, para la Oficina Artificial Intelligence, **Agentes**, **Loops**, **Claude Enterprise**
y el **19 · Buenas prácticas LLMOps** (general y su réplica `ai-engineering/practicas.json`, ver `buenas_practicas.py`)
y el **20 · AgentOps** (general y AI Engineering, conectado al 19; ver `agentops.py`).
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
from datetime import date, datetime, timedelta
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))
sys.path.insert(0, str(RAIZ_CLAUDE / "memoria" / "procedimental"))
sys.path.insert(0, str(RAIZ_CLAUDE / "memoria"))   # con `python -I` la carpeta del script no entra sola
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "topes"))

import registro  # noqa: E402
import nombres  # noqa: E402
import buenas_practicas  # noqa: E402  (dashboard 19, misma carpeta)
import agentops  # noqa: E402  (dashboard 20, misma carpeta)
import estimador_proyecto  # noqa: E402  (A112: lo que podría gastar un trabajo antes de correrlo)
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
    {"id": "enterprise", "etiqueta": "Claude Enterprise", "numero": 7, "pregunta": "¿Cuánto costaría la oficina si cada agente fuera una persona con su asiento de Claude Enterprise?"},
]
PISO = "ai-engineering"
NOMBRES_PISO = {"ai-engineering": nombres.nombre_de("ai-engineering")}   # los nombres salen de `departamentos/nombres.json` (A78)
# Límites del arnés contra los que se compara cada agente (fuentes: correr_fabrica.py y ejecutor_claude_code.py; una prueba los vigila)
TOPE_PASO = 120_000
MAX_TURNOS = 30
MAX_SISTEMA = 24_000
E01_MIN_CASOS = 10
# Los departamentos de la torre, en el orden del contrato (A59). Los dos últimos todavía no tienen agentes escritos.
DEPARTAMENTOS = [(p, nombres.nombre_de(p)) for p in nombres.orden_torre()]


def _ahora() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def kpi(id_: str, etiqueta: str, valor, unidad: str, formato: str, estado: str = "neutro", detalle: str | None = None) -> dict:
    return {"id": id_, "etiqueta": etiqueta, "valor": valor, "unidad": unidad, "formato": formato, "estado": estado, "detalle": detalle}


def _alcance_oficina(piso: str = PISO) -> dict:
    return {"id": "oficina-ai", "tipo": "oficina", "nombre": "Oficina Artificial Intelligence", "departamento": piso, "repo": None}


def _sobre(ruta: str, estado_datos: str, kpis: list[dict], bloques: dict, piso: str = PISO) -> dict:
    r = next(x for x in RUTAS if x["id"] == ruta)
    return {"version": VERSION, "ejemplo": False, "generado": _ahora(), "ruta": ruta, "alcance": _alcance_oficina(piso), "titulo": r["etiqueta"],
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
def _grafo(raiz_claude: Path, piso: str = PISO) -> dict:
    """El grafo del piso: el que se llama como el piso o, si el piso tiene varios (Marketing digital), el primero por nombre de archivo."""
    del_piso = []
    for f in sorted((raiz_claude / "arnes" / "grafo").glob("*.json")):
        g = json.loads(f.read_text(encoding="utf-8"))
        if g.get("piso") == piso:
            if g.get("id") == piso:
                return g
            del_piso.append(g)
    if del_piso:
        return del_piso[0]
    raise FileNotFoundError(f"no hay grafo para {piso}")


def _pasos_del_piso(rc: Path, piso: str) -> list[dict]:
    """Los pasos de todas las orquestaciones de un piso, en el orden de sus grafos (Marketing digital tiene dos)."""
    out: list[dict] = []
    for f in sorted((rc / "arnes" / "grafo").glob("*.json")):
        g = json.loads(f.read_text(encoding="utf-8"))
        if g.get("piso") == piso:
            out += g["pasos"]
    return out


def _mediana(valores: list) -> float | None:
    v = sorted(x for x in valores if x is not None)
    if not v:
        return None
    m = len(v) // 2
    return v[m] if len(v) % 2 else round((v[m - 1] + v[m]) / 2, 4)


def _permisos(rc: Path, piso: str) -> dict:
    f = rc / "arnes" / "permisos-por-rol" / f"{piso}.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}


def _evidencia(rc: Path) -> dict:
    f = rc / "arnes" / "topes" / "evidencia-modelos.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}


def _medidas(pid: str, corridas: list[dict]) -> dict:
    """Lo que hizo un agente en las corridas del historial: gasto, devoluciones, fuentes y topes. Sin corridas, todo nulo (nunca cero)."""
    pasos = [(c, p) for c in corridas for p in c.get("pasos", []) if p.get("agente") == pid]
    por_corrida: dict[str, dict] = {}
    for c, p in pasos:
        d = por_corrida.setdefault(c["corrida"], {"t": 0, "u": []})
        d["t"] += p.get("tokens", 0)
        d["u"].append(p.get("costo_estimado_usd"))
    n = len(por_corrida)
    if not n:
        return {"gasto": {"corridas": 0, "tokens": None, "tokens_mediana_corrida": None, "usd_mediana_corrida": None, "porcentaje": None},
                "calidad": {"devoluciones": None, "tasa_devolucion": None, "fuentes_citadas": None, "fuentes_falsas": None},
                "topes": {"tokens_max_paso": None, "uso_tope_paso": None, "turnos_max": None, "uso_turnos": None}}
    devol = sum(1 for c in corridas for k in c.get("correcciones", []) if pid in (k.get("responsables") or []))
    citadas = sum((p.get("fuentes") or {}).get("total", 0) for _, p in pasos)
    falsas = sum((p.get("fuentes") or {}).get("falsas", 0) for _, p in pasos)
    tmax = max(p.get("tokens", 0) for _, p in pasos)
    turnos = [p.get("turnos") for _, p in pasos if p.get("turnos") is not None]
    return {"gasto": {"corridas": n, "tokens": sum(d["t"] for d in por_corrida.values()), "tokens_mediana_corrida": _mediana([d["t"] for d in por_corrida.values()]),
                      "usd_mediana_corrida": _mediana([_suma(d["u"]) for d in por_corrida.values()]), "porcentaje": None},
            "calidad": {"devoluciones": devol, "tasa_devolucion": round(devol / n, 3), "fuentes_citadas": citadas, "fuentes_falsas": falsas},
            "topes": {"tokens_max_paso": tmax, "uso_tope_paso": round(tmax / TOPE_PASO, 3),
                      "turnos_max": max(turnos) if turnos else None, "uso_turnos": round(max(turnos) / MAX_TURNOS, 3) if turnos else None}}


# Filtros de decisión de la sección Agentes (contrato §15, decisión A66): cada uno responde una pregunta y lleva a una acción.
LENTES = [
    ("caros", "Más caros", "¿Dónde optimizo primero?", "Revisa la ficha, el contexto o el modelo de estos agentes: es donde más tokens se van.", True),
    ("errores", "Con errores", "¿A quién le devuelven el trabajo o le fallan las fuentes?", "Mejora su ficha o la rúbrica que lo revisa.", True),
    ("tope", "Cerca del tope", "¿Quién se va a cortar a mitad de trabajo?", "Divide su tarea o sube su tope por paso.", True),
    ("opus-sin-probar", "Opus sin probar", "¿Dónde está el ahorro grande?", "Candidatos al experimento E01: el mismo trabajo con Sonnet, y comparar.", False),
    ("sin-corridas", "Sin corridas", "¿Quién no trabajó en el periodo?", "¿Sobra, se fusiona o falta darle trabajo? Es una decisión de arquitectura.", False),
    ("ficha-pesada", "Ficha pesada", "¿Quién gasta tokens fijos en cada llamada?", "Recorta sus instrucciones: se pagan en cada llamada.", False),
]
MAS_CAROS = 5          # «Más caros» son los 5 que más gastan en toda la oficina
UMBRAL_TOPE = 0.8      # cerca del tope: 80 % o más del tope por paso o de los turnos
UMBRAL_FICHA = 0.5     # ficha pesada: la mitad del límite del prompt de sistema o más
VISTAS = [
    {"id": "optimizar-gasto", "titulo": "Optimizar el gasto", "descripcion": "Más caros + Ficha pesada", "lentes": ["caros", "ficha-pesada"], "modelos": []},
    {"id": "corregir-calidad", "titulo": "Corregir la calidad", "descripcion": "Con errores + Cerca del tope", "lentes": ["errores", "tope"], "modelos": []},
    {"id": "costo-modelo", "titulo": "Reducir el costo del modelo", "descripcion": "Opus sin probar", "lentes": ["opus-sin-probar"], "modelos": ["opus"]},
    {"id": "arquitectura", "titulo": "Revisar la arquitectura", "descripcion": "Sin corridas", "lentes": ["sin-corridas"], "modelos": []},
]


def _cumple(lente: str, a: dict, caros: set[str]) -> bool:
    g, c, t, f = a["gasto"], a["calidad"], a["topes"], a["ficha"]
    if lente == "caros":
        return a["id"] in caros
    if lente == "errores":
        return (c["devoluciones"] or 0) > 0 or (c["fuentes_falsas"] or 0) > 0
    if lente == "tope":
        return (t["uso_tope_paso"] or 0) >= UMBRAL_TOPE or (t["uso_turnos"] or 0) >= UMBRAL_TOPE
    if lente == "opus-sin-probar":
        return a["modelo"] == "opus" and a["modelo_evidencia"]["estado"] == "por-regla"
    if lente == "sin-corridas":
        return not g["corridas"]
    if lente == "ficha-pesada":
        return (f["uso_limite_sistema"] or 0) >= UMBRAL_FICHA
    return False


def _lentes(lista: list[dict], hay_datos: bool) -> list[dict]:
    """Qué agentes cumple cada filtro. Lo calcula Claude: la pantalla solo lo muestra y lo cruza con departamento, rol y modelo.
    Un filtro que necesita corridas, sin corridas, sale `disponible: false` y `conteo: null` (nunca un cero que engañe)."""
    con_gasto = sorted((a for a in lista if a["gasto"]["porcentaje"] is not None), key=lambda a: -a["gasto"]["porcentaje"])
    caros = {a["id"] for a in con_gasto[:MAS_CAROS]}
    out = []
    for id_, titulo, pregunta, accion, necesita in LENTES:
        disponible = hay_datos or not necesita
        ids = [a["id"] for a in lista if _cumple(id_, a, caros)] if disponible else []
        out.append({"id": id_, "titulo": titulo, "pregunta": pregunta, "accion": accion, "necesita_corridas": necesita,
                    "disponible": disponible, "conteo": len(ids) if disponible else None, "agentes": ids})
    return out


def agentes(raiz_claude: Path | None = None, historial: Path | None = None, vigente: Path | None = None) -> dict:
    """Los agentes de todos los departamentos, numerados dentro de cada uno, con lo que gastan y cuánto se equivocan (contrato A59 y A60, §11)."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    est = registro.estado(registro.inventario(rc), registro.cargar_vigente(vigente))
    evidencia = _evidencia(rc)
    departamentos, lista, hay_datos, tok_modelo = [], [], False, {}
    for did, dnombre in DEPARTAMENTOS:
        carpeta = rc / "departamentos" / did / "agentes"
        perfiles = cargar_perfiles(carpeta) if carpeta.is_dir() else {}
        permisos = _permisos(rc, did).get("agentes", {})
        pasos_de: dict[str, list[dict]] = {}
        for p in _pasos_del_piso(rc, did):
            if p.get("agente"):
                pasos_de.setdefault(p["agente"], []).append(p)
        orden = {a: k for k, a in enumerate(pasos_de)}
        corridas = leer_historial(historial, did)
        ultima = corridas[-1] if corridas else None
        hay_datos = hay_datos or bool(corridas)
        for c in corridas:
            for p in c.get("pasos", []):
                tok_modelo[p.get("modelo")] = tok_modelo.get(p.get("modelo"), 0) + p.get("tokens", 0)
        router = cargar_router(did, set(perfiles), rc / "arnes" / "topes" / "reglas-router.json") if perfiles else None
        if router and ultima:
            router.registrar_tamano((ultima.get("router") or {}).get("tamano"))
        propios_dep = []
        for n, pid in enumerate(sorted(perfiles, key=lambda a: (orden.get(a, 999), a)), start=1):
            pf = perfiles[pid]
            propios = pasos_de.get(pid, [])
            modelo_router = router.decidir_modelo(propios[0], pid, pf.modelo).modelo_router if router and propios else pf.modelo
            caracteres = len(pf.ruta.read_text(encoding="utf-8")) if pf.ruta and Path(pf.ruta).is_file() else None
            ev = evidencia.get(pid) or {}
            probado = ev.get("calidad_delta") is not None and (ev.get("n_casos") or 0) >= E01_MIN_CASOS
            herr = (permisos.get(pid) or {}).get("herramientas")
            tipo_rol = "lider" if pf.rol == "lider" else ("revisor" if propios and all(p.get("corrige") for p in propios) else "constructor")
            propios_dep.append({"id": pid, "numero": n, "nombre": pf.nombre, "rol": pf.rol, "tipo_rol": tipo_rol, "departamento": {"id": did, "nombre": dnombre}, "modelo": pf.modelo,
                                "modelo_router": modelo_router,
                                "modelo_evidencia": {"estado": "probado" if probado else "por-regla", "calidad_delta": ev.get("calidad_delta"), "n_casos": ev.get("n_casos")},
                                "puede_editar": ("editar-codigo" in herr) if herr is not None else None,
                                "ficha": {"version": pf.version, "estado": pf.estado or "sin estado", "aprobacion": est.get(f"ficha:{did}/{pid}", "sin aprobar"),
                                          "caracteres": caracteres, "uso_limite_sistema": round(caracteres / MAX_SISTEMA, 3) if caracteres else None},
                                "pasos": list(dict.fromkeys(p["id"] for p in propios)),
                                **_medidas(pid, corridas),
                                "ruta": {"route": "agentes", "departamento": did, "agente": pid}})
        lista += propios_dep
        cuenta = lambda m: sum(1 for a in propios_dep if a["modelo"] == m)
        departamentos.append({"id": did, "nombre": dnombre, "activo": bool(corridas), "agentes_total": len(propios_dep), "opus": cuenta("opus"), "sonnet": cuenta("sonnet"),
                              "haiku": cuenta("haiku"), "fichas_aprobadas": sum(1 for a in propios_dep if a["ficha"]["aprobacion"] == "vigente"),
                              "gasto_porcentaje": None, "estado": "con-agentes" if propios_dep else "sin-agentes", "ruta": {"route": "agentes", "departamento": did}})
    # el porcentaje del gasto se calcula sobre todos los agentes de todos los departamentos
    total = sum(a["gasto"]["tokens"] or 0 for a in lista)
    if total:
        for a in lista:
            if a["gasto"]["tokens"] is not None:
                a["gasto"]["porcentaje"] = round(100 * a["gasto"]["tokens"] / total, 1)
        for d in departamentos:
            t = sum(a["gasto"]["tokens"] or 0 for a in lista if a["departamento"]["id"] == d["id"])
            d["gasto_porcentaje"] = round(100 * t / total, 1) if d["activo"] else None
    aprobadas = sum(1 for a in lista if a["ficha"]["aprobacion"] == "vigente")
    tok_total = sum(tok_modelo.values())
    bajaria = [a for a in lista if a["modelo_router"] != a["modelo"]]
    con_devol = [a for a in lista if a["calidad"]["devoluciones"]]
    peor = max(con_devol, key=lambda a: a["calidad"]["devoluciones"]) if con_devol else None
    n_deps = sum(1 for d in departamentos if d["agentes_total"])
    opus, sonnet = (sum(1 for x in lista if x["modelo"] == m) for m in ("opus", "sonnet"))
    kpis = [kpi("agentes", "Agentes", len(lista), "n", "entero", "neutro", f"En {n_deps} departamentos · {opus} Opus / {sonnet} Sonnet"),
            kpi("gasto-opus", "Gasto en Opus", round(100 * tok_modelo.get("opus", 0) / tok_total, 1) if tok_total else None, "%", "porcentaje", "neutro",
                "De los tokens de todas las corridas" if tok_total else "Aparece con la primera corrida real"),
            kpi("router-bajaria", "El router bajaría de modelo", len(bajaria) if hay_datos else None, "n", "entero", "neutro",
                (", ".join(a["nombre"] for a in bajaria[:3]) if bajaria else "Ningún agente: con lo medido, todos quedan en su modelo") if hay_datos
                else "Aparece con la primera corrida real: el router necesita el tamaño de un encargo"),
            kpi("mas-devuelto", "El que más devuelve", peor["calidad"]["devoluciones"] if peor else (0 if hay_datos else None), "n", "entero", "alerta" if peor else "neutro",
                f"{peor['nombre']} ({peor['departamento']['nombre']})" if peor else ("Ningún agente fue devuelto" if hay_datos else "Aparece con la primera corrida real")),
            kpi("fichas-aprobadas", "Fichas aprobadas", aprobadas, "n", "entero", "ok" if aprobadas == len(lista) else "alerta",
                "Todas las fichas están aprobadas" if aprobadas == len(lista) else f"{len(lista) - aprobadas} de {len(lista)} sin aprobar o cambiadas")]
    return _sobre("agentes", "real" if hay_datos else "parcial", kpis,
                  {"departamentos": departamentos, "agentes": lista, "lentes": _lentes(lista, hay_datos), "vistas": VISTAS})


# ---------- Loops ----------
def _nodos_y_aristas(grafo: dict, nombres: dict[str, str] | None = None) -> tuple[list[dict], list[dict]]:
    """`nombres`: el nombre real de cada agente (id → nombre), para que la pantalla no tenga que armarlo a partir del identificador."""
    nombres = nombres or {}
    nodos = []
    for p in grafo["pasos"]:
        n = {"id": p["id"], "agente": p.get("agente"), "agente_nombre": nombres.get(p.get("agente") or ""), "opcional": bool(p.get("opcional")),
             "revisa": bool(p.get("corrige")), "grupo": p.get("grupo_paralelo")}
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


def _estado_loops(rc: Path, piso: str = PISO) -> list[dict]:
    real = (rc / "agentes-sdk" / "ejecutor_claude_code.py").is_file()
    rubricas = any(registro._encabezado(f.read_text(encoding="utf-8")).get("id") for f in (rc / "departamentos" / piso / "rubricas").glob("*.md")) \
        if (rc / "departamentos" / piso / "rubricas").is_dir() else False
    return [
        {"id": "agente", "nombre": "Loop 1 · Agente", "estado": "construido" if real else "diseñado",
         "motivo": "Motor, ejecutor real y lanzador probados; falta la primera corrida real" if real else "Falta el ejecutor real"},
        {"id": "verificacion", "nombre": "Loop 2 · Verificación con rúbrica", "estado": "construido" if rubricas else "diseñado",
         "motivo": "Calificación criterio por criterio, máximo 3 vueltas" if rubricas else "Faltan las rúbricas"},
        {"id": "eventos", "nombre": "Loop 3 · Eventos", "estado": "pendiente", "motivo": "Aplazado: la fábrica arranca por encargo"},
        {"id": "hill-climbing", "nombre": "Loop 4 · Hill climbing", "estado": "pendiente", "motivo": "Necesita evals e historial real"},
    ]


def loops(raiz_claude: Path | None = None, historial: Path | None = None, piso: str = PISO) -> dict:
    """Los loops de un piso (por defecto AI Engineering). Otro piso lee su propio grafo, su propio historial y sus propias rúbricas."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    grafo = _grafo(rc, piso)
    carpeta = rc / "departamentos" / piso / "agentes"
    nombres = {a: p.nombre for a, p in cargar_perfiles(carpeta).items()} if carpeta.is_dir() else {}
    nodos, aristas = _nodos_y_aristas(grafo, nombres)
    corridas = leer_historial(historial, piso)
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
                  {"loops": _estado_loops(rc, piso),
                   "grafo": {"orquestacion": grafo["id"], "vueltas_maximas": grafo.get("vueltas_maximas", 3), "nodos": nodos, "aristas": aristas},
                   "corridas": filas}, piso)


# ---------- Simulación con Claude Enterprise (contrato §13, decisión A61) ----------
ENTERPRISE = RAIZ_CLAUDE / "arnes" / "topes" / "enterprise.json"
DIAS_SEMANA = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"]


def _config_enterprise(ruta: Path | None = None) -> dict:
    return json.loads(Path(ruta or ENTERPRISE).read_text(encoding="utf-8"))


def _leer_todas(carpeta: Path | None = None) -> list[dict]:
    """Las corridas de todos los pisos (la organización entera gasta)."""
    carpeta = Path(carpeta or HISTORIAL)
    if not carpeta.is_dir():
        return []
    out = []
    for f in sorted(carpeta.glob("*.json")):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except ValueError:
            continue
        if d.get("version") == 1:
            out.append(d)
    return sorted(out, key=lambda d: d.get("inicio") or "")


def _usd_paso(p: dict, precios: dict) -> float | None:
    """El costo de un paso a precio de API: el que midió Claude Code; si falta, se calcula con los tokens y los precios por modelo."""
    if p.get("costo_estimado_usd") is not None:
        return p["costo_estimado_usd"]
    pr = precios.get(p.get("modelo") or "")
    e, sal = p.get("tokens_entrada"), p.get("tokens_salida")
    if not pr or e is None or sal is None:
        return None
    cache = (p.get("tokens_cache_lectura") or 0) * (pr.get("cache_lectura") or 0)
    return round((e * pr["entrada"] + sal * pr["salida"] + cache) / 1_000_000, 6)


def _r(x: float | None, n: int = 2) -> float | None:
    return None if x is None else round(x, n)


def costo_enterprise(raiz_claude: Path | None = None, historial: Path | None = None, hoy: date | None = None, config: Path | dict | None = None) -> dict:
    """Cuánto costaría la oficina si cada agente fuera una persona con su asiento de Claude Enterprise: asientos fijos + uso a precio de API."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    cfg = config if isinstance(config, dict) else _config_enterprise(config)
    hoy = hoy or date.today()
    precio, minimo, precios = cfg["asiento_usd_mes"], cfg["minimo_asientos"], cfg["precios_api_usd_por_millon"]
    topes = cfg.get("topes_usd_mes") or {}
    propuesta = bool(topes.get("es_propuesta", True))

    lista, deps = [], []
    for did, dnombre in DEPARTAMENTOS:
        carpeta = rc / "departamentos" / did / "agentes"
        perf = cargar_perfiles(carpeta) if carpeta.is_dir() else {}
        for pid in sorted(perf):
            lista.append({"id": pid, "nombre": perf[pid].nombre, "modelo": perf[pid].modelo, "departamento": {"id": did, "nombre": dnombre}})
        deps.append((did, dnombre, len(perf)))
    depto_de = {a["id"]: a["departamento"]["id"] for a in lista}
    asientos = len(lista)
    cobrados = max(asientos, minimo) if asientos else 0
    asientos_mes = cobrados * precio
    asientos_dia = asientos_mes * 12 / 365          # facturación anual repartida entre los días del año

    corridas = _leer_todas(historial)
    hay = bool(corridas)
    pasos = []
    for c in corridas:
        ini = c.get("inicio") or ""
        try:
            f = datetime.fromisoformat(ini).date()
        except ValueError:
            continue
        for p in c.get("pasos", []):
            pasos.append({"fecha": f, "hora": ini[11:16], "corrida": c.get("corrida"), "agente": p.get("agente"),
                          "tokens": p.get("tokens", 0), "usd": _usd_paso(p, precios)})

    def uso(ps):
        if not hay:
            return None
        return 0.0 if not ps else _suma([x["usd"] for x in ps])

    def tokens(ps):
        return None if not hay else sum(x["tokens"] for x in ps)

    def periodo(etiqueta, subtitulo, desde, por_corrida, tope_valor):
        ps = [x for x in pasos if desde <= x["fecha"] <= hoy]
        dias = (hoy - desde).days + 1
        serie = []
        if por_corrida:
            grupos = {}
            for x in ps:
                grupos.setdefault(x["corrida"], []).append(x)
            for cid, g in grupos.items():
                serie.append({"etiqueta": g[0]["hora"], "corrida": cid, "tokens": tokens(g), "uso_usd": _r(uso(g), 4)})
        else:
            for k in range(dias):
                d = desde + timedelta(days=k)
                g = [x for x in ps if x["fecha"] == d]
                u = uso(g)
                serie.append({"etiqueta": DIAS_SEMANA[d.weekday()] if etiqueta == "Semana" else str(d.day), "fecha": d.isoformat(), "tokens": tokens(g),
                              "asientos_usd": _r(asientos_dia), "uso_usd": _r(u, 4), "total_usd": _r(None if u is None else asientos_dia + u)})
        a, u = asientos_dia * dias, uso(ps)
        total = None if u is None else a + u
        tope = None if tope_valor is None else tope_valor * (1 if desde == hoy.replace(day=1) and not por_corrida else dias * 12 / 365)
        return {"etiqueta": etiqueta, "subtitulo": subtitulo, "dias": dias, "serie": serie,
                "total": {"tokens": tokens(ps), "asientos_usd": _r(a), "uso_usd": _r(u), "total_usd": _r(total)},
                "solo_api": {"total_usd": _r(u)},
                "tope_usd": {"valor": _r(tope), "es_propuesta": propuesta},
                "uso_tope": None if total is None or not tope else round(total / tope, 3)}

    tope_org = topes.get("organizacion")
    ini_mes = hoy.replace(day=1)
    periodos = {"dia": periodo("Día", "Hoy, una barra por corrida; los asientos del día van en el total", hoy, True, tope_org),
                "semana": periodo("Semana", "Últimos 7 días, una barra por día: asientos + uso", hoy - timedelta(days=6), False, tope_org),
                "mes": periodo("Mes", "Del 1 a hoy, una barra por día: asientos + uso", ini_mes, False, tope_org)}

    del_mes = [x for x in pasos if ini_mes <= x["fecha"] <= hoy]
    por_agente = []
    for a in lista:
        ps = [x for x in del_mes if x["agente"] == a["id"]]
        u = uso(ps)
        por_agente.append({"agente": a["id"], "nombre": a["nombre"], "modelo": a["modelo"], "departamento": a["departamento"],
                           "asiento_usd_mes": precio, "uso_usd_mes": _r(u, 4), "total_usd_mes": _r(None if u is None else precio + u, 4),
                           "tokens_mes": tokens(ps), "corridas_mes": None if not hay else len({x["corrida"] for x in ps}),
                           "activo": None if not hay else bool(ps), "ruta": {"route": "agentes", "departamento": a["departamento"]["id"], "agente": a["id"]}})
    por_departamento = []
    for did, dnombre, n in deps:
        ps = [x for x in del_mes if depto_de.get(x["agente"]) == did]
        u = uso(ps)
        tv = (topes.get("por_departamento") or {}).get(did)
        total = None if u is None else n * precio + u
        activos = None if not hay else len({x["agente"] for x in ps})
        por_departamento.append({"departamento": {"id": did, "nombre": dnombre}, "asientos": n, "asientos_usd_mes": n * precio,
                                 "uso_usd_mes": _r(u), "total_usd_mes": _r(total), "tope_usd_mes": {"valor": tv, "es_propuesta": propuesta},
                                 "uso_tope": None if total is None or not tv else round(total / tv, 3),
                                 "agentes_activos": activos, "vacantes_ociosas": None if activos is None else n - activos,
                                 "estado": "con-agentes" if n else "sin-agentes", "ruta": {"route": "agentes", "departamento": did}})

    u_mes = periodos["mes"]["total"]["uso_usd"]
    costo_mes = None if u_mes is None else asientos_mes + u_mes
    activos = None if not hay else sum(1 for a in por_agente if a["activo"])
    ociosas = None if activos is None else asientos - activos
    import calendar
    dias_mes = calendar.monthrange(hoy.year, hoy.month)[1]
    proy = None if u_mes is None else asientos_mes + u_mes / hoy.day * dias_mes
    sin = "Aparece con la primera corrida real"
    kpis = [kpi("costo-mes", "Costo del mes con Enterprise", _r(costo_mes), "usd", "usd", "neutro",
                f"US${asientos_mes:,.0f} de asientos + uso a precio de API" if costo_mes is not None else f"Asientos: US${asientos_mes:,.0f} al mes. {sin}"),
            kpi("peso-asientos", "Parte que son asientos", None if not costo_mes else round(100 * asientos_mes / costo_mes, 1), "%", "porcentaje", "neutro",
                "Lo fijo frente a lo que cuesta la actividad" if costo_mes else sin),
            kpi("vacantes-ociosas", "Vacantes ociosas", ociosas, "n", "entero", "alerta" if ociosas else "neutro",
                f"De {asientos} agentes, no trabajaron este mes y pagan su asiento igual" if ociosas is not None else sin),
            kpi("costo-por-vacante-usada", "Costo por vacante usada", None if not activos or costo_mes is None else _r(costo_mes / activos), "usd", "usd", "neutro",
                "El costo del mes dividido entre los agentes que sí trabajaron" if activos and costo_mes is not None else sin),
            kpi("proyeccion-mes", "Proyección al cierre del mes", _r(proy), "usd", "usd",
                "alerta" if proy is not None and tope_org and proy >= 0.8 * tope_org else "neutro",
                f"Si el uso sigue al ritmo de este mes (tope {'propuesto ' if propuesta else ''}US${tope_org:,.0f})" if proy is not None and tope_org else sin)]

    supuestos = {k: cfg.get(k) for k in ("modelo_de_cobro", "asiento_usd_mes", "minimo_asientos", "facturacion", "uso", "limites",
                                         "precios_api_usd_por_millon", "fuentes", "consultado", "aviso")}
    supuestos["supuesto_principal"] = "Cada agente cuenta como una persona con su asiento de Claude Enterprise"
    supuestos["prorrateo"] = "Los asientos se pagan al año; un día cuesta asientos del mes × 12 ÷ 365"
    organizacion = {"asientos": asientos, "asientos_cobrados": cobrados, "asientos_por_minimo": cobrados - asientos,
                    "asientos_usd_mes": asientos_mes, "asientos_usd_ano": asientos_mes * 12, "asientos_usd_dia": _r(asientos_dia, 4),
                    "tope_usd_mes": {"valor": tope_org, "es_propuesta": propuesta}}
    r = next(x for x in RUTAS if x["id"] == "enterprise")
    return {"version": VERSION, "ejemplo": False, "generado": _ahora(), "ruta": "enterprise", "alcance": _alcance_oficina(None),
            "titulo": r["etiqueta"], "pregunta": r["pregunta"],
            "estado_datos": "real" if hay else "parcial", "simulado": True, "hoy": hoy.isoformat(), "kpis": kpis,
            "bloques": {"supuestos": supuestos, "organizacion": organizacion, "periodos": periodos,
                        "por_departamento": por_departamento, "por_agente": por_agente}}


# ---------- alcances ----------
# ---------- Costos · «Antes de correr» (A113, contrato §17) ----------
# Las orquestaciones que se estiman, en el orden en que un proyecto pasa por la oficina (Recepción primero, producción al final;
# Marketing digital es un edificio aparte). Incidentes de DevOps no entra: se corre solo cuando hay un problema.
FUERA_DE_ANTES_DE_CORRER = {"devops-cloud/incidentes"}
ORDEN_ANTES_DE_CORRER = ["recepcion-triaje", "frontend-ux", "datos-sql", "backend-apis", "ai-engineering", "devops-cloud", "marketing-digital"]


def _nombre_orquestacion(grafo: dict) -> str:
    nombre = nombres.nombre_de(grafo["piso"])
    return nombre if grafo["id"] == grafo["piso"] else f"{nombre} · {grafo['id'].split('/', 1)[1]}"


def antes_de_correr(raiz_claude: Path | None = None, historial: Path | None = None) -> dict:
    """Mínimo, típico y máximo de cada recorrido, por tamaño de encargo, para el bloque «Antes de correr» de Costos.
    No llama a Claude: lo calcula el estimador de proyecto (A112) sobre los grafos y el historial."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    grafos = []
    pisos = ORDEN_ANTES_DE_CORRER + [d for d, _ in DEPARTAMENTOS if d not in ORDEN_ANTES_DE_CORRER]   # un piso nuevo entra al final
    for d in pisos:
        for f in sorted((rc / "arnes" / "grafo").glob(f"{d}*.json")):
            g = json.loads(f.read_text(encoding="utf-8"))
            if g["piso"] == d and g["id"] not in FUERA_DE_ANTES_DE_CORRER:
                grafos.append(g)
    por_tamano, base, medidas = {}, None, {}
    for tam in estimador_proyecto.TAMANOS:
        filas = []
        for g in grafos:
            perfiles = cargar_perfiles(rc / "departamentos" / g["piso"] / "agentes")
            e = estimador_proyecto.estimar_orquestacion(g, perfiles, tam, raiz=rc, historial=historial)
            base = base or e["base"]
            if tam == estimador_proyecto.TAMANO_POR_DEFECTO:   # las medidas no dependen del tamaño: cada corrida trae el suyo
                medidas[g["id"]] = e["medidas"]
            m = e["maximo"]
            filas.append({"id": g["id"], "departamento": g["piso"], "nombre": _nombre_orquestacion(g), "agentes": e["agentes"],
                          "pasos": {"minimo": e["minimo"]["pasos"], "tipico": e["tipico"]["pasos"], "maximo": m["pasos"]},
                          "tokens": {"minimo": e["minimo"]["tokens"], "tipico": e["tipico"]["tokens"], "maximo": m["tokens_con_freno"], "freno": e["freno"]},
                          "usd": {"minimo": e["minimo"]["usd"], "tipico": e["tipico"]["usd"]},
                          "lo_corta_el_freno": m["lo_corta_el_freno"], "base": e["base"], "real": e["real"],
                          "ajuste": {k: e["ajuste"][k] for k in ("factor", "activo", "corridas", "faltan", "limitado", "motivo")}})

        def suma(campo, esc):
            v = [f[campo][esc] for f in filas]
            return None if any(x is None for x in v) else (round(sum(v), 2) if campo == "usd" else sum(v))

        por_tamano[tam] = {"filas": filas,
                           "total": {"tokens": {k: suma("tokens", k) for k in ("minimo", "tipico", "maximo")},
                                     "usd": {k: suma("usd", k) for k in ("minimo", "tipico")}}}
    desp = despues(por_tamano[estimador_proyecto.TAMANO_POR_DEFECTO]["filas"], medidas)
    # A114: se compara con el pronóstico que se GUARDÓ al lanzar cada corrida, no con el de hoy (que ya aprendió de ellas)
    frente = [{"id": d["id"], "nombre": d["nombre"], "estimado_tipico": d["pronostico_tipico_mediana"], "real_mediana": d["real_mediana"],
               "corridas": d["corridas"], "desvio_pct": d["brecha_pct"]} for d in desp["por_departamento"] if d["corridas"]]
    hay_real = any(f["real"] for f in por_tamano["mediano"]["filas"])
    return {"version": VERSION, "ejemplo": False, "generado": _ahora(), "ruta": "antes-de-correr", "alcance": _alcance_oficina(None),
            "titulo": "Antes de correr", "pregunta": "¿Cuánto podría gastar un trabajo antes de mandarlo?",
            "estado_datos": "estimado", "unidad": "tokens", "tamanos": list(estimador_proyecto.TAMANOS), "tamano_por_defecto": "mediano",
            "base": {"fuente": "historial" if hay_real else "prueba-de-humo", "texto": base},
            "por_tamano": por_tamano, "frente_a_real": frente, "despues": desp,
            "avisos": ["El típico es una suposición: una corrección de un revisor. Con corridas reales usa lo que gastó cada agente.",
                       "El máximo nunca pasa el freno de cada departamento: (agentes + 6) × 40.000 tokens. No hay freno para el proyecto entero.",
                       "Los dólares son una referencia para comparar: con el plan no se paga por token."]}


def _tendencia(medidas: list[dict]) -> dict | None:
    """Brecha típica (sin signo) de las primeras corridas frente a las últimas: si baja, el pronóstico está aprendiendo."""
    k = min(5, len(medidas) // 2)
    if k < 2:
        return None
    primeras = _mediana([abs(m["desvio_pct"]) for m in medidas[:k]])
    ultimas = _mediana([abs(m["desvio_pct"]) for m in medidas[-k:]])
    return {"corridas_por_lado": k, "primeras_pct": _r(primeras, 1), "ultimas_pct": _r(ultimas, 1),
            "sentido": "mejora" if ultimas < primeras else ("empeora" if ultimas > primeras else "igual")}


def despues(filas: list[dict], medidas: dict[str, list[dict]]) -> dict:
    """«Después» (A114): cada corrida real contra el pronóstico que se mostró antes de lanzarla, por departamento y en el tiempo."""
    zona = estimador_proyecto.ZONA_BUENA_PCT
    por_dep, todas = [], []
    for f in filas:
        ms = medidas.get(f["id"], [])
        todas += [{**m, "id": f["id"], "nombre": f["nombre"]} for m in ms]
        base = {"id": f["id"], "departamento": f["departamento"], "nombre": f["nombre"], "corridas": len(ms),
                "pronostico_tipico_hoy": f["tokens"]["tipico"], "ajuste": f["ajuste"]}
        if not ms:
            por_dep.append({**base, "pronostico_tipico_mediana": None, "real_mediana": None, "brecha_pct": None,
                            "dentro_del_rango": None, "tendencia": None})
            continue
        dentro = sum(1 for m in ms if m["dentro_del_rango"])
        por_dep.append({**base, "pronostico_tipico_mediana": _mediana([m["tipico"] for m in ms]), "real_mediana": _mediana([m["real"] for m in ms]),
                        "brecha_pct": _r(_mediana([m["desvio_pct"] for m in ms]), 1),
                        "dentro_del_rango": {"n": dentro, "total": len(ms)}, "tendencia": _tendencia(ms)})
    todas.sort(key=lambda m: m["inicio"] or "")
    dentro = sum(1 for m in todas if m["dentro_del_rango"])
    serie = [{"orden": i + 1, "id": m["id"], "nombre": m["nombre"], "inicio": m["inicio"], "tamano": m["tamano"],
              "desvio_pct": m["desvio_pct"], "en_zona_buena": abs(m["desvio_pct"]) <= zona, "dentro_del_rango": m["dentro_del_rango"]}
             for i, m in enumerate(todas)]
    u = todas[-1] if todas else None
    return {"zona_buena_pct": zona, "minimo_corridas_ajuste": estimador_proyecto.MIN_CORRIDAS_AJUSTE,
            "limites_factor": [estimador_proyecto.FACTOR_MIN, estimador_proyecto.FACTOR_MAX],
            "resumen": {"corridas_medidas": len(todas), "departamentos_con_corridas": sum(1 for d in por_dep if d["corridas"]),
                        "departamentos": len(por_dep),
                        "dentro_del_rango": {"n": dentro, "total": len(todas), "pct": _r(100 * dentro / len(todas), 1) if todas else None},
                        "brecha_tipica_pct": _r(_mediana([abs(m["desvio_pct"]) for m in todas]), 1) if todas else None,
                        "tendencia": _tendencia(todas)},
            "serie": serie, "por_departamento": por_dep,
            "ultima": {k: u[k] for k in ("id", "nombre", "inicio", "tamano", "minimo", "tipico", "maximo", "real", "desvio_pct", "dentro_del_rango")} if u else None}


def _con_loops(rc: Path, piso: str) -> bool:
    """Si el departamento tiene un grafo de trabajo (y por eso su propio monitor de Loops, §14)."""
    try:
        _grafo(rc, piso)
        return True
    except FileNotFoundError:
        return False


def archivo_loops(piso: str) -> str:
    """El archivo de Loops de un departamento (contrato §14)."""
    return f"oficina-ai/loops--{piso}.json"


def alcances(raiz_claude: Path | None = None, historial: Path | None = None) -> dict:
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    deps = [{"id": d, "nombre": n, "activo": bool(leer_historial(historial, d)), "con_loops": _con_loops(rc, d)} for d, n in DEPARTAMENTOS]
    return {"version": VERSION, "ejemplo": False, "generado": _ahora(), "rutas": RUTAS, "alcances": [
        {"id": "oficina-ai", "tipo": "oficina", "nombre": "Oficina Artificial Intelligence", "departamentos": deps},
        {"id": "proyectos", "tipo": "proyectos", "nombre": "Proyectos", "repos": [{"id": "todos", "nombre": "Todos los repositorios"}]}]}


def publicar(salida: Path | None = None, raiz_claude: Path | None = None, historial: Path | None = None, vigente: Path | None = None) -> list[Path]:
    salida = Path(salida or SALIDA)
    archivos = {"alcances.json": alcances(raiz_claude, historial),
                "oficina-ai/agentes.json": agentes(raiz_claude, historial, vigente),
                "oficina-ai/loops.json": loops(raiz_claude, historial),
                "oficina-ai/enterprise.json": costo_enterprise(raiz_claude, historial),
                "oficina-ai/antes-de-correr.json": antes_de_correr(raiz_claude, historial)}
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    for d, _ in DEPARTAMENTOS:                                   # un monitor de Loops por departamento con grafo (§14)
        if _con_loops(rc, d):
            archivos[archivo_loops(d)] = loops(raiz_claude, historial, d)
    fuente_bp = rc / "memoria" / "panel" / "practicas-llmops.json"   # dashboard 19: general y su réplica en AI Engineering
    if fuente_bp.exists():
        archivos.update(buenas_practicas.archivos(buenas_practicas.cargar(fuente_bp)))
        fuente_ao = rc / "memoria" / "panel" / "practicas-agentops.json"   # dashboard 20: AgentOps, conectado al 19 (A92)
        if fuente_ao.exists():
            archivos.update(agentops.archivos(agentops.cargar(fuente_ao), buenas_practicas.cargar(fuente_bp)))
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
