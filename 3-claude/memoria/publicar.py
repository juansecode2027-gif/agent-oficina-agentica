"""Publica los datos de los tres monitores del hangar de Memoria (hangar 11).

  semantica      los archivos .md DE ESTE PROYECTO (no los de los repositorios de clientes)
  episodica      las trazas, organizadas por oficina (piso) y, dentro, por orquestación
  procedimental  cómo trabajan los agentes: perfiles, reglas, orquestaciones, grafos y casos de prueba
  loop           el monitor del loop de cada oficina: el flujo paso a paso, sus partes, indicadores y sugerencias
  panel-agentes  el panel de agentes de la oficina de AI Engineering: agentes, loops, arnés, modelo, prompt y repositorios
  paneles-proyecto  el Tablero del proyecto («Dos puertas»): la fábrica (objetivo 1) y los repositorios (objetivo 2)
  archivador     el Archivador General: los documentos que producen los agentes, con su estado (solo lo ve el Centro, no una oficina)

Gemini dibuja los monitores; esto es lo que los alimenta. Cada monitor es un archivo JSON, más un
`indice.json` que los lista. Solo usa la biblioteca estándar.

Alcance por piso (decisión P15): sin `alcance` es lo que ve el hangar de Memoria y el Centro de
operaciones (todo). Con `alcance="<piso>"` es lo que ve la oficina de ese piso: solo sus trazas.

La memoria de Claude (la que vive fuera del repositorio) nunca se publica: Gemini no debe verla.

Uso (desde la raíz del repositorio):
    python -I 3-claude/memoria/publicar.py                       # a 3-claude/memoria/feed/ (Git lo ignora)
    python -I 3-claude/memoria/publicar.py --piso frontend-ux    # lo que vería esa oficina
    python -I 3-claude/memoria/publicar.py --ejemplo <carpeta>   # con trazas inventadas, para construir sin datos reales
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
RAIZ_REPO = RAIZ_CLAUDE.parent
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))
sys.path.insert(0, str(Path(__file__).resolve().parent))  # con `python -I` el script no ve a sus vecinos

from archivador import panel as panel_archivador  # noqa: E402
from estado import Estado  # noqa: E402
from panel_agentes import panel as panel_agentes  # noqa: E402
from paneles_proyecto import panel as paneles_proyecto  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from trazas import RAIZ_EPISODICA, buscar, tapar_secretos  # noqa: E402

VERSION_FEED = 1
CARPETA_FEED = RAIZ_CLAUDE / "memoria" / "feed"
EXCLUIR_DIRS = {".git", ".claude", "node_modules", "dist", "__pycache__"}
# Lo procedimental (cómo trabajan los agentes) tiene su propio monitor: no se repite en el semántico.
EXCLUIR_PREFIJOS = ("3-claude/departamentos/",)
MAX_RESUMEN = 160


def _ahora() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _rel(ruta: Path, base: Path = RAIZ_REPO) -> str:
    return ruta.relative_to(base).as_posix()


def _frontmatter(ruta: Path) -> dict[str, str]:
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n", ruta.read_text(encoding="utf-8"), flags=re.S)
    datos: dict[str, str] = {}
    if m:
        for linea in m.group(1).splitlines():
            if ":" in linea:
                k, v = linea.split(":", 1)
                datos[k.strip()] = v.strip().strip('"')
    return datos


# ---------------------------------------------------------------- semántica
def _titulo_resumen(texto: str) -> tuple[str | None, str | None, str | None]:
    lineas = texto.splitlines()
    derivado = None
    if lineas and lineas[0].startswith("> Versión en Markdown de"):
        m = re.search(r"`([^`]+)`", lineas[0])
        derivado = m.group(1) if m else None
    titulo = resumen = None
    for linea in lineas:
        l = linea.strip()
        if titulo is None and l.startswith("# "):
            titulo = l[2:].strip()
        elif titulo and l and not l.startswith(("#", ">", "|", "-", "```", "---", "*", "1.")):
            resumen = tapar_secretos(l)[:MAX_RESUMEN]
            break
    return titulo, resumen, derivado


def semantica(raiz_repo: Path = RAIZ_REPO) -> dict:
    """Los .md de este proyecto, agrupados por zona."""
    archivos = []
    for dirpath, dirnames, nombres in os.walk(raiz_repo):
        dirnames[:] = sorted(d for d in dirnames if d not in EXCLUIR_DIRS)
        for nombre in sorted(nombres):
            if not nombre.lower().endswith(".md") or nombre.startswith("_"):
                continue
            ruta = Path(dirpath) / nombre
            rel = _rel(ruta, raiz_repo)
            if rel.startswith(EXCLUIR_PREFIJOS):
                continue
            partes = rel.split("/")
            zona = partes[0] if len(partes) > 1 else "raiz"
            titulo, resumen, derivado = _titulo_resumen(ruta.read_text(encoding="utf-8"))
            archivos.append({
                "ruta": rel, "zona": zona, "carpeta": "/".join(partes[:-1]) or ".",
                "titulo": titulo or nombre, "resumen": resumen, "derivado_de_html": derivado,
                "bytes": ruta.stat().st_size,
                "modificado": datetime.fromtimestamp(ruta.stat().st_mtime, timezone.utc).isoformat(timespec="seconds"),
            })
    zonas: dict[str, int] = {}
    for a in archivos:
        zonas[a["zona"]] = zonas.get(a["zona"], 0) + 1
    return {"alcance": "este proyecto", "total": len(archivos), "por_zona": zonas, "archivos": archivos}


# ------------------------------------------------------------ procedimental
def procedimental(raiz_claude: Path = RAIZ_CLAUDE) -> dict:
    """Perfiles, orquestaciones, reglas y grafos de cada oficina, más los casos de prueba."""
    repo = raiz_claude.parent
    pisos = []
    for d in sorted((raiz_claude / "departamentos").iterdir()):
        if not d.is_dir() or d.name.startswith("_"):
            continue
        agentes = []
        carpeta = d / "agentes"
        for p in (cargar_perfiles(carpeta).values() if carpeta.is_dir() else []):
            fm = _frontmatter(p.ruta)
            agentes.append({"id": p.id, "nombre": p.nombre, "rol": p.rol, "modelo": p.modelo,
                            "version": fm.get("version"), "estado": fm.get("estado"),
                            "orquestaciones": list(p.orquestaciones), "perfil": _rel(p.ruta, repo)})
        orqs = []
        for f in sorted((d / "orquestaciones").glob("*.md")) if (d / "orquestaciones").is_dir() else []:
            fm = _frontmatter(f)
            orqs.append({"id": fm.get("id", f.stem), "nombre": fm.get("nombre", f.stem), "lider": fm.get("lider"),
                         "estado": fm.get("estado"), "version_arnes": fm.get("version_arnes"), "archivo": _rel(f, repo)})
        def doc(nombre):
            f = d / nombre
            return _rel(f, repo) if f.exists() else None
        grafo = raiz_claude / "arnes" / "grafo" / f"{d.name}.json"
        modelos: dict[str, int] = {}
        for a in agentes:
            modelos[a["modelo"]] = modelos.get(a["modelo"], 0) + 1
        pisos.append({"piso": d.name, "estado": "construido" if agentes else "sin construir",
                      "agentes_total": len(agentes), "por_modelo": modelos, "agentes": agentes, "orquestaciones": orqs,
                      "documentos": {"leeme": doc("LEEME.md"), "proceso": doc("proceso.md"), "reglas": doc("compartidos/reglas.md")},
                      "grafo": _rel(grafo, repo) if grafo.exists() else None})
    casos = raiz_claude / "memoria" / "episodica" / "casos"
    plantilla = raiz_claude / "departamentos" / "_plantilla"
    return {
        "alcance": "todas las oficinas",
        "agentes_total": sum(p["agentes_total"] for p in pisos),
        "pisos": pisos,
        "plantilla": [_rel(f, repo) for f in sorted(plantilla.glob("*.md")) if not f.name.startswith("_")] if plantilla.is_dir() else [],
        "casos_de_prueba": len(list(casos.glob("*.jsonl"))) if casos.is_dir() else 0,
    }


# ----------------------------------------------------------------- episódica
def _orquestaciones_conocidas(raiz_claude: Path) -> dict[str, list[str]]:
    conocidas: dict[str, list[str]] = {}
    for p in procedimental(raiz_claude)["pisos"]:
        conocidas[p["piso"]] = [o["id"] for o in p["orquestaciones"]]
    return conocidas


def _notas(corrida: str, raiz_ep: Path) -> list[dict]:
    carpeta = raiz_ep / "trabajo"
    f = next(carpeta.rglob(f"{corrida}.anotaciones.jsonl"), None) if carpeta.exists() else None
    if not f:
        return []
    return [json.loads(l) for l in f.read_text(encoding="utf-8").splitlines() if l.strip()]


def _anotaciones(corrida: str, raiz_ep: Path) -> dict[str, int]:
    cuenta = {"bien": 0, "mal": 0}
    for n in _notas(corrida, raiz_ep):
        cuenta[n["etiqueta"]] += 1
    return cuenta


def _agentes_conocidos(raiz_claude: Path) -> dict[tuple[str, str], list[dict]]:
    """Qué agentes tiene cada orquestación de cada oficina, según sus perfiles."""
    conocidos: dict[tuple[str, str], list[dict]] = {}
    for p in procedimental(raiz_claude)["pisos"]:
        for a in p["agentes"]:
            for orq in a["orquestaciones"]:
                conocidos.setdefault((p["piso"], orq), []).append(
                    {"agente": a["id"], "nombre": a["nombre"], "rol": a["rol"], "modelo": a["modelo"]})
    return conocidos


def _vista_por_agente(estado: Estado, piso: str, orq: str, conocidos: list[dict], corridas: list[str], raiz_ep: Path) -> list[dict]:
    """Las trazas de cada agente de una orquestación, separadas de las de los demás."""
    vacia = lambda: {"llamadas": 0, "tokens": 0, "corridas": 0, "correcciones": 0, "anotaciones": {"bien": 0, "mal": 0}}
    ficha = {a["agente"]: {**a, **vacia()} for a in conocidos}
    for f in estado._filas(
            "SELECT agente, modelo, COUNT(*) AS llamadas, SUM(COALESCE(tokens_entrada,0)+COALESCE(tokens_salida,0)) AS tokens, "
            "COUNT(DISTINCT corrida) AS corridas FROM eventos WHERE piso=? AND orquestacion=? AND tipo='paso_terminado' "
            "GROUP BY agente, modelo", (piso, orq)):
        e = ficha.setdefault(f["agente"], {"agente": f["agente"], "nombre": f["agente"], "rol": None, "modelo": f["modelo"], **vacia()})
        e.update(llamadas=f["llamadas"], tokens=f["tokens"] or 0, corridas=f["corridas"], modelo=f["modelo"])
    for f in estado._filas("SELECT responsables FROM eventos WHERE piso=? AND orquestacion=? AND tipo='correccion' AND responsables IS NOT NULL", (piso, orq)):
        for r in json.loads(f["responsables"]):
            if r in ficha:
                ficha[r]["correcciones"] += 1
    for c in corridas:
        for n in _notas(c, raiz_ep):
            fila = estado._filas("SELECT agente FROM eventos WHERE corrida=? AND seq=?", (c, n["seq"]))
            if fila and fila[0]["agente"] in ficha:
                ficha[fila[0]["agente"]]["anotaciones"][n["etiqueta"]] += 1
    return sorted(ficha.values(), key=lambda x: (-x["tokens"], x["agente"]))


def episodica(estado: Estado, raiz_claude: Path = RAIZ_CLAUDE, alcance: str | None = None,
              max_corridas: int = 50, raiz_episodica: Path | None = None) -> dict:
    """Trazas por oficina y, dentro, por orquestación. Con alcance, solo esa oficina."""
    raiz_ep = Path(raiz_episodica or RAIZ_EPISODICA)
    conocidos = _agentes_conocidos(raiz_claude)
    arbol: dict[str, dict[str, list[dict]]] = {p: {o: [] for o in orqs} for p, orqs in _orquestaciones_conocidas(raiz_claude).items()}
    inicios = estado._filas("SELECT corrida, ts, piso, orquestacion, datos FROM eventos WHERE tipo='corrida_iniciada' ORDER BY ts DESC, rowid DESC")
    for ini in inicios:
        piso, orq = ini["piso"], ini["orquestacion"]
        if alcance and piso != alcance:
            continue
        c = ini["corrida"]
        fin = estado._filas("SELECT ts, datos FROM eventos WHERE corrida=? AND tipo='corrida_terminada'", (c,))
        agentes = [f["agente"] for f in estado._filas(
            "SELECT DISTINCT agente FROM eventos WHERE corrida=? AND tipo='paso_terminado' ORDER BY agente", (c,))]
        n = estado._filas("SELECT COUNT(*) AS n FROM eventos WHERE corrida=?", (c,))[0]["n"]
        d_fin = json.loads(fin[0]["datos"]) if fin else {}
        repo = tapar_secretos(str(json.loads(ini["datos"]).get("repositorio", "")))[:120]
        arbol.setdefault(piso, {}).setdefault(orq, []).append({
            "corrida": c, "repositorio": repo, "estado": d_fin.get("estado", "en curso"),
            "archivo": (_rel(buscar(c, raiz_ep), raiz_ep) if buscar(c, raiz_ep) else None),
            "inicio": ini["ts"], "fin": fin[0]["ts"] if fin else None, "vueltas": d_fin.get("vueltas", 0),
            "tokens": d_fin.get("tokens", 0), "agentes": agentes, "eventos": n,
            "anotaciones": _anotaciones(c, raiz_ep)})
    pisos = []
    for piso in sorted(arbol):
        if alcance and piso != alcance:
            continue
        orqs = []
        for orq, corridas in arbol[piso].items():
            estados: dict[str, int] = {}
            for x in corridas:
                estados[x["estado"]] = estados.get(x["estado"], 0) + 1
            orqs.append({"orquestacion": orq, "corridas": corridas[:max_corridas],
                         "agentes": _vista_por_agente(estado, piso, orq, conocidos.get((piso, orq), []), [x["corrida"] for x in corridas], raiz_ep),
                         "totales": {"corridas": len(corridas), "tokens": sum(x["tokens"] for x in corridas), "estados": estados}})
        pisos.append({"piso": piso, "orquestaciones": orqs,
                      "totales": {"corridas": sum(o["totales"]["corridas"] for o in orqs),
                                  "tokens": sum(o["totales"]["tokens"] for o in orqs)}})
    return {"alcance": alcance or "todas las oficinas", "pisos": pisos}


def traza(estado: Estado, corrida: str, alcance: str | None = None) -> list[dict]:
    """Los eventos de una corrida, para abrirla en el monitor. Una oficina solo abre las de su piso."""
    filas = estado._filas("SELECT piso, datos FROM eventos WHERE corrida=? ORDER BY seq", (corrida,))
    if not filas:
        raise KeyError(f"no hay traza indexada de la corrida {corrida}")
    if alcance and any(f["piso"] != alcance for f in filas):
        raise PermissionError(f"la oficina {alcance} no puede abrir la traza {corrida}")
    return [json.loads(f["datos"]) for f in filas]


# ---------------------------------------------------------------------- loop
# Las partes de un loop, según la teoría que ya documenta el proyecto (arquitectura de un agente, evals).
PARTES_LOOP = [
    ("entrada", "Entrada", "Lo que llega a la oficina por el arnés del proyecto: repositorio, ficha de ruta, encargo o la entrega del piso anterior.", "si", None),
    ("pasos", "Pasos y agentes", "Los agentes que trabajan en orden; algunos en paralelo, solo cuando sus datos no se pueden mezclar.", "si", None),
    ("loop_del_agente", "Loop del agente (Loop 1)", "Pensar, pedir una herramienta, recibir el resultado y volver a pensar, hasta terminar. Es lo que se evalúa.", "despues", "Se verá cuando exista el ejecutor real: hoy los eventos llegan por paso, no por vuelta interna."),
    ("ejecucion_herramientas", "Ejecución de herramientas", "El agente solo pide la herramienta; la ejecuta el arnés contra el sistema real y devuelve el resultado.", "despues", "Se verá con el ejecutor real."),
    ("guardrails", "Guardrails", "Revisan la entrada, cada acción y la salida: permiten, bloquean, corrigen o escalan.", "despues", "Hoy solo está la aprobación humana; los guardrails del ejecutor llegan con él."),
    ("revision", "Revisión (Loop 2)", "Un revisor califica cada intento y decide si aprobar, reintentar o escalar. Es una eval en línea, una compuerta.", "si", None),
    ("correccion", "Corrección", "La vuelta hacia atrás cuando algo falla: solo al agente responsable y con un máximo de 3 vueltas.", "si", None),
    ("aprobacion", "Aprobación humana", "Se responde en la oficina o en el Centro de operaciones; gana la primera respuesta.", "si", None),
    ("limites", "Límites", "Máximo de pasos, tiempo y tokens. Cortan el loop si se pasa.", "si", "Hoy hay tope de tokens y de vueltas; el tiempo máximo no está definido."),
    ("trazas", "Registro y trazas", "Cada decisión queda guardada para auditar, depurar y alimentar los evals.", "si", None),
]


def _percentil(valores: list[float], p: int) -> float | None:
    if not valores:
        return None
    v = sorted(valores)
    import math
    return v[max(0, math.ceil(p / 100 * len(v)) - 1)]


def _grafo_visual(grafo: dict, perfiles: dict) -> dict:
    """El grafo del loop como nodos y aristas, listo para dibujarlo en 3D."""
    nodos = []
    for paso in grafo["pasos"]:
        ag = paso.get("agente")
        pf = perfiles.get(ag) if ag else None
        nodos.append({"id": paso["id"], "tipo": "agente" if ag else "aprobacion", "agente": ag,
                      "nombre": pf.nombre if pf else paso.get("aprobacion"), "modelo": pf.modelo if pf else None,
                      "rol": pf.rol if pf else None, "grupo_paralelo": paso.get("grupo_paralelo"),
                      "es_revision": bool(paso.get("corrige")), "aprobacion_antes": paso.get("aprobacion_antes"),
                      "opcional": bool(paso.get("opcional")), "solo_si_hay_preguntas": bool(paso.get("si_preguntas"))})
    grupos: list[list[str]] = []
    for paso in grafo["pasos"]:
        g = paso.get("grupo_paralelo")
        if g and grupos and grupos[-1] and next(x for x in grafo["pasos"] if x["id"] == grupos[-1][0]).get("grupo_paralelo") == g:
            grupos[-1].append(paso["id"])
        else:
            grupos.append([paso["id"]])
    aristas = []
    for a, b in zip(grupos, grupos[1:]):
        for de in a:
            for hacia in b:
                aristas.append({"de": de, "a": hacia, "tipo": "paralelo" if len(a) > 1 or len(b) > 1 else "secuencia"})
    for paso in grafo["pasos"]:
        c = paso.get("corrige")
        if c:
            destinos = set(c.get("vuelve", {}).values()) | ({c["por_defecto"]} if c.get("por_defecto") else set())
            for d in sorted(destinos):
                aristas.append({"de": paso["id"], "a": d, "tipo": "correccion", "vueltas_maximas": min(c.get("max", 3), grafo.get("vueltas_maximas", 3)),
                                "responsables": sorted(r for r, dest in c.get("vuelve", {}).items() if dest == d)})
    for paso in grafo["pasos"]:
        r = paso.get("si_rechaza")
        if r:  # si Juanse rechaza, el trabajo se reabre desde ese paso y cuenta como una vuelta
            aristas.append({"de": paso["id"], "a": r["vuelve"], "tipo": "rechazo", "vueltas_maximas": min(r.get("max", 3), grafo.get("vueltas_maximas", 3)), "responsables": []})
    return {"id": grafo["id"], "vueltas_maximas": grafo.get("vueltas_maximas", 3), "nodos": nodos, "aristas": aristas}


def _segundos(a: str, b: str) -> float:
    return (datetime.fromisoformat(b) - datetime.fromisoformat(a)).total_seconds()


def _indicadores(estado: Estado, piso: str, orq: str, pasos_minimos: int | None) -> tuple[list[dict], list[dict]]:
    """Indicadores de la teoría de evals aplicados a las corridas de una orquestación, y sugerencias para mejorar.

    El costo se mide en tokens: todavía no hay precios definidos por modelo.
    """
    inicios = estado._filas("SELECT corrida, ts FROM eventos WHERE piso=? AND orquestacion=? AND tipo='corrida_iniciada'", (piso, orq))
    corridas = []
    for ini in inicios:
        fin = estado._filas("SELECT ts, datos FROM eventos WHERE corrida=? AND tipo='corrida_terminada'", (ini["corrida"],))
        if not fin:
            continue  # en curso: todavía no cuenta
        d = json.loads(fin[0]["datos"])
        usados = estado._filas("SELECT COUNT(*) AS n FROM eventos WHERE corrida=? AND tipo='paso_terminado'", (ini["corrida"],))[0]["n"]
        corridas.append({"estado": d.get("estado"), "vueltas": d.get("vueltas", 0), "tokens": d.get("tokens", 0),
                         "segundos": _segundos(ini["ts"], fin[0]["ts"]), "pasos": usados})
    n = len(corridas)
    if n == 0:
        return [], []
    ok = [c for c in corridas if c["estado"] == "aprobada"]
    primera = [c for c in ok if c["vueltas"] == 0]
    first, final = len(primera) / n, len(ok) / n
    escaladas = sum(1 for c in corridas if c["estado"] == "escalada")
    ind = [
        {"id": "pass_rate_final", "nombre": "Aprobado tras reintentos (final pass rate)", "valor": round(final, 4), "unidad": "fracción", "formula": "corridas aprobadas / corridas totales", "categoria": "End-to-end task success"},
        {"id": "first_pass_rate", "nombre": "Aprobado al primer intento (first-pass rate)", "valor": round(first, 4), "unidad": "fracción", "formula": "corridas aprobadas sin ninguna corrección / corridas totales", "categoria": "End-to-end task success"},
        {"id": "lift", "nombre": "Mejora del reintento (lift)", "valor": round(final - first, 4), "unidad": "fracción", "formula": "final pass rate − first-pass rate", "categoria": "End-to-end task success"},
        {"id": "intentos_promedio", "nombre": "Intentos promedio por tarea", "valor": round(sum(1 + c["vueltas"] for c in corridas) / n, 3), "unidad": "intentos", "formula": "suma de (1 + vueltas de corrección) / corridas totales", "categoria": "Efficiency"},
        {"id": "escalation_rate", "nombre": "Tasa de escalamiento (escalation rate)", "valor": round(escaladas / n, 4), "unidad": "fracción", "formula": "corridas escaladas / corridas totales", "categoria": "End-to-end task success"},
    ]
    if pasos_minimos:
        efs = [min(1.0, pasos_minimos / c["pasos"]) for c in corridas if c["pasos"]]
        ind.append({"id": "eficiencia_pasos", "nombre": "Eficiencia de pasos", "valor": round(sum(efs) / len(efs), 4), "unidad": "fracción", "formula": f"mínimo de pasos ({pasos_minimos}) / pasos usados (tope 1), promedio", "categoria": "Efficiency"})
        ind.append({"id": "pasos_extra", "nombre": "Pasos extra", "valor": round(sum(max(0, c["pasos"] - pasos_minimos) for c in corridas) / n, 3), "unidad": "pasos", "formula": "pasos usados − mínimo de pasos, promedio", "categoria": "Efficiency"})
    tokens_total = sum(c["tokens"] for c in corridas)
    ind.append({"id": "tokens_por_tarea", "nombre": "Tokens por tarea", "valor": round(tokens_total / n, 1), "unidad": "tokens", "formula": "tokens totales / corridas totales", "categoria": "Efficiency"})
    if ok:
        ind.append({"id": "tokens_por_tarea_aprobada", "nombre": "Tokens por tarea aprobada", "valor": round(tokens_total / len(ok), 1), "unidad": "tokens", "formula": "tokens totales / corridas aprobadas", "categoria": "Efficiency"})
    segs = [c["segundos"] for c in corridas]
    ind.append({"id": "latencia_p50", "nombre": "Latencia p50", "valor": round(_percentil(segs, 50), 3), "unidad": "segundos", "formula": "tiempo que no supera la mitad de las corridas", "categoria": "Efficiency"})
    ind.append({"id": "latencia_p95", "nombre": "Latencia p95", "valor": round(_percentil(segs, 95), 3), "unidad": "segundos", "formula": "tiempo que no supera el 95% de las corridas", "categoria": "Efficiency"})
    # sugerencias: solo las que dice la teoría de evals (evals-teoria.md); sin umbrales inventados
    v = {i["id"]: i["valor"] for i in ind}
    sug = []
    def dar(indicador, texto, fuente):
        sug.append({"indicador": indicador, "texto": texto, "fuente": fuente})
    if v.get("eficiencia_pasos") is not None and v["eficiencia_pasos"] < 1:
        dar("eficiencia_pasos", "Hay pasos de más: cada vuelta reenvía todo el contexto y cuesta más que la anterior. Palancas: límite de iteraciones, nodos fijos e instrucciones más claras.", "evals-teoria.md, fórmula «Eficiencia de pasos»")
    if v["lift"] > 0:
        dar("lift", "El Loop 2 rescata tareas que fallan al principio. Conviene subir el first-pass rate para depender menos de él, porque cada reintento cuesta una ejecución completa más el revisor.", "evals-teoria.md, fórmulas «First-pass rate» y «Lift»")
    elif v["intentos_promedio"] > 1:
        dar("lift", "Hay reintentos pero no rescatan tareas: el feedback del revisor no está sirviendo. Mejora el feedback o quita el Loop 2.", "evals-teoria.md, fórmula «Lift»")
    if v["escalation_rate"] > 0:
        dar("escalation_rate", "Hay tareas que el agente no pudo resolver solo. Revisa qué tienen en común: suele faltar una tool o el alcance está mal definido.", "evals-teoria.md, fórmula «Escalation rate»")
    if v.get("tokens_por_tarea_aprobada") and v["tokens_por_tarea_aprobada"] > v["tokens_por_tarea"]:
        dar("tokens_por_tarea_aprobada", "Cada resultado bueno cuesta más que cada intento: mejorar la calidad baja este número aunque el costo por intento no cambie.", "evals-teoria.md, fórmula «Costo por tarea aprobada»")
    return ind, sug


def _corrida_en_vivo(estado: Estado, corrida: str) -> dict:
    filas = estado._filas("SELECT datos FROM eventos WHERE corrida=? ORDER BY seq", (corrida,))
    eventos = [json.loads(f["datos"]) for f in filas]
    campos = ("seq", "ts", "tipo", "paso", "agente", "modelo", "intento", "vuelta", "tokens_entrada", "tokens_salida", "estado", "aprobada", "desde", "responsables", "vuelve_a", "etiqueta")
    linea = [{k: e[k] for k in campos if k in e} for e in eventos]
    terminada = next((e for e in eventos if e["tipo"] == "corrida_terminada"), None)
    iniciada = next((e for e in eventos if e["tipo"] == "corrida_iniciada"), {})
    actual = None
    if not terminada:
        for e in reversed(eventos):
            if e["tipo"] == "paso_iniciado":
                hecho = any(x["tipo"] == "paso_terminado" and x.get("paso") == e["paso"] and x.get("intento") == e.get("intento") for x in eventos)
                actual = None if hecho else e["paso"]
                break
    return {"corrida": corrida, "estado": terminada.get("estado") if terminada else "en curso", "paso_actual": actual,
            "vueltas": terminada.get("vueltas", sum(1 for e in eventos if e["tipo"] == "correccion")) if terminada else sum(1 for e in eventos if e["tipo"] == "correccion"),
            "tokens": terminada.get("tokens") if terminada else sum((e.get("tokens_entrada") or 0) + (e.get("tokens_salida") or 0) for e in eventos),
            "tope_tokens": iniciada.get("tope_trabajo"), "vueltas_maximas": iniciada.get("vueltas_maximas"),
            "linea_de_tiempo": linea}


def loop(estado: Estado, raiz_claude: Path = RAIZ_CLAUDE, alcance: str | None = None) -> dict:
    """El monitor del loop de cada oficina: grafo, partes, la corrida más reciente paso a paso e indicadores."""
    from motor import cargar_grafo
    # un grafo por orquestación: <piso>.json o <piso>--<orquestación>.json, indexados por su id
    carpeta = raiz_claude / "arnes" / "grafo"
    grafos = {g["id"]: g for g in (cargar_grafo(f) for f in sorted(carpeta.glob("*.json")))} if carpeta.is_dir() else {}
    pisos = []
    for pi in procedimental(raiz_claude)["pisos"]:
        piso = pi["piso"]
        if alcance and piso != alcance:
            continue
        perfiles = cargar_perfiles(raiz_claude / "departamentos" / piso / "agentes") if (raiz_claude / "departamentos" / piso / "agentes").is_dir() else {}
        orqs = []
        for o in pi["orquestaciones"]:
            g = grafos.get(o["id"])
            minimo = len({x["id"] for x in g["pasos"] if x.get("agente")}) if g else None
            ind, sug = _indicadores(estado, piso, o["id"], minimo)
            ultima = estado._filas("SELECT corrida FROM eventos WHERE piso=? AND orquestacion=? AND tipo='corrida_iniciada' ORDER BY ts DESC, rowid DESC LIMIT 1", (piso, o["id"]))
            notas = []
            if g is None:
                notas.append("Esta orquestación todavía no tiene grafo del loop: el monitor no puede dibujar su flujo.")
            if not ultima:
                notas.append("Todavía no hay corridas.")
            orqs.append({"orquestacion": o["id"], "nombre": o["nombre"], "lider": o["lider"],
                         "grafo": _grafo_visual(g, perfiles) if g else None,
                         "corrida": _corrida_en_vivo(estado, ultima[0]["corrida"]) if ultima else None,
                         "indicadores": ind, "sugerencias": sug, "notas": notas})
        pisos.append({"piso": piso, "estado": pi["estado"], "orquestaciones": orqs})
    return {"alcance": alcance or "todas las oficinas",
            "partes": [{"id": i, "nombre": n, "que_es": q, "disponible": d, "nota": nota} for i, n, q, d, nota in PARTES_LOOP],
            "costo": "El costo se mide en tokens; todavía no hay precios por modelo definidos.",
            "pisos": pisos}


def trazas_de_agente(estado: Estado, piso: str, agente: str, alcance: str | None = None, limite: int = 200) -> list[dict]:
    """Todo lo que hizo un agente, de todas sus corridas, lo más reciente primero. Una oficina solo ve sus agentes."""
    if alcance and piso != alcance:
        raise PermissionError(f"la oficina {alcance} no puede ver agentes del piso {piso}")
    filas = estado._filas("SELECT datos FROM eventos WHERE piso=? AND agente=? ORDER BY ts DESC, seq DESC LIMIT ?", (piso, agente, limite))
    return [json.loads(f["datos"]) for f in filas]


# ------------------------------------------------------------------ publicar
def publicar(salida: Path, estado: Estado, alcance: str | None = None, raiz_claude: Path = RAIZ_CLAUDE,
             raiz_episodica: Path | None = None, raiz_corridas: Path | None = None) -> dict:
    raiz_repo = raiz_claude.parent
    salida = Path(salida)
    salida.mkdir(parents=True, exist_ok=True)
    datos = {
        "semantica": semantica(raiz_repo),
        "episodica": episodica(estado, raiz_claude, alcance, raiz_episodica=raiz_episodica),
        "procedimental": procedimental(raiz_claude),
        "loop": loop(estado, raiz_claude, alcance),
        "panel-agentes": panel_agentes(raiz_claude, alcance),
        "paneles-proyecto": paneles_proyecto(raiz_claude, estado),
        "archivador": panel_archivador(raiz_claude, raiz_corridas, raiz_episodica),
    }
    titulos = {"semantica": "Semantic Memory", "episodica": "Episodic Memory", "procedimental": "Procedural Memory", "loop": "Loop en vivo",
               "panel-agentes": "Panel de agentes del proyecto", "paneles-proyecto": "Tablero del proyecto", "archivador": "Archivador General"}
    if alcance:  # una oficina solo recibe sus trazas, su monitor del loop y su panel de agentes
        datos = {"episodica": datos["episodica"], "loop": datos["loop"], "panel-agentes": datos["panel-agentes"],
                 "paneles-proyecto": datos["paneles-proyecto"]}
    indice = {"version": VERSION_FEED, "generado": _ahora(), "alcance": alcance or "todas las oficinas",
              "monitores": [{"id": k, "titulo": titulos[k], "archivo": f"{k}.json"} for k in datos]}
    for k, v in datos.items():
        (salida / f"{k}.json").write_text(json.dumps({"version": VERSION_FEED, "generado": indice["generado"], **v}, ensure_ascii=False, indent=2), encoding="utf-8")
    (salida / "indice.json").write_text(json.dumps(indice, ensure_ascii=False, indent=2), encoding="utf-8")
    return indice


def _ejemplo(destino: Path) -> dict:
    """Corre trazas inventadas (agentes simulados) y publica con ellas. Sin datos reales."""
    from aprobacion import AprobadorFijo
    from ejecutor import EjecutorSimulado, Resultado
    from motor import Motor, cargar_grafo
    from trazas import Trazas, anotar

    grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "recepcion-triaje.json")
    perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "agentes")
    mala = lambda n: {("revision", i): Resultado(tokens_entrada=300, tokens_salida=200, hallazgos=[{"gravedad": "bloquea", "responsable": "lider-recepcion"}]) for i in range(1, n + 1)}
    with tempfile.TemporaryDirectory() as tmp:
        raiz_ep = Path(tmp) / "episodica"
        estado = Estado(Path(tmp) / "ejemplo.sqlite")
        for corrida, repo, guion, aprueba in [("ejemplo-001", "cliente-ficticio-tienda", {}, True),
                                              ("ejemplo-002", "cliente-ficticio-blog", mala(1), True),
                                              ("ejemplo-003", "cliente-ficticio-api", mala(4), True),
                                              ("ejemplo-004", "cliente-ficticio-app", {}, False)]:
            Motor(grafo, perfiles, EjecutorSimulado(guion, tokens_por_paso=1500), Trazas.de_grafo(grafo, corrida, raiz_ep), AprobadorFijo(aprueba)).correr(repo)
            estado.indexar(corrida, raiz_ep)
        md = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "marketing-digital" / "agentes")
        culpa = lambda paso, quien: {(paso, 1): Resultado(tokens_entrada=300, tokens_salida=200, hallazgos=[{"gravedad": "bloquea", "responsable": quien}])}
        for orq, corrida, guion, aprueba in [("libros", "ejemplo-libro-001", {}, True),
                                             ("libros", "ejemplo-libro-002", culpa("cumplimiento", "arquitecto-libros"), True),
                                             ("videos", "ejemplo-video-001", culpa("revision-guion", "guionista"), True),
                                             ("videos", "ejemplo-video-002", {}, False)]:
            g = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / f"marketing-digital--{orq}.json")
            Motor(g, md, EjecutorSimulado(guion, tokens_por_paso=2500), Trazas.de_grafo(g, corrida, raiz_ep), AprobadorFijo(aprueba)).correr("tema-ficticio-jardin")
            estado.indexar(corrida, raiz_ep)
        anotar("ejemplo-002", 18, "bien", "corrigió a la primera vuelta", raiz_ep)
        anotar("ejemplo-003", 18, "mal", "escaló: el líder repitió el mismo error", raiz_ep)
        indice = publicar(destino, estado, raiz_episodica=raiz_ep, raiz_corridas=Path(tmp) / "corridas-vacias")  # el ejemplo nunca lee corridas reales
        estado.close()
    return indice


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--piso", help="publicar lo que vería la oficina de ese piso")
    ap.add_argument("--salida", help="carpeta de salida (por defecto 3-claude/memoria/feed/)")
    ap.add_argument("--db", help="base SQLite (por defecto 3-claude/db/sistema.sqlite)")
    ap.add_argument("--ejemplo", metavar="CARPETA", help="publicar con trazas inventadas en esa carpeta")
    a = ap.parse_args(argv)
    if a.ejemplo:
        indice = _ejemplo(Path(a.ejemplo))
    else:
        estado = Estado(Path(a.db) if a.db else None)
        try:
            indice = publicar(Path(a.salida) if a.salida else CARPETA_FEED, estado, a.piso)
        finally:
            estado.close()
    print(f"Publicado ({indice['alcance']}):", ", ".join(m["archivo"] for m in indice["monitores"]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
