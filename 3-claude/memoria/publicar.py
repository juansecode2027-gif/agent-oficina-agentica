"""Publica los datos de los tres monitores del hangar de Memoria (hangar 11).

  semantica      los archivos .md DE ESTE PROYECTO (no los de los repositorios de clientes)
  episodica      las trazas, organizadas por oficina (piso) y, dentro, por orquestación
  procedimental  cómo trabajan los agentes: perfiles, reglas, orquestaciones, grafos y casos de prueba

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

from estado import Estado  # noqa: E402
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
    inicios = estado._filas("SELECT corrida, ts, piso, orquestacion, datos FROM eventos WHERE tipo='corrida_iniciada' ORDER BY ts DESC")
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


def trazas_de_agente(estado: Estado, piso: str, agente: str, alcance: str | None = None, limite: int = 200) -> list[dict]:
    """Todo lo que hizo un agente, de todas sus corridas, lo más reciente primero. Una oficina solo ve sus agentes."""
    if alcance and piso != alcance:
        raise PermissionError(f"la oficina {alcance} no puede ver agentes del piso {piso}")
    filas = estado._filas("SELECT datos FROM eventos WHERE piso=? AND agente=? ORDER BY ts DESC, seq DESC LIMIT ?", (piso, agente, limite))
    return [json.loads(f["datos"]) for f in filas]


# ------------------------------------------------------------------ publicar
def publicar(salida: Path, estado: Estado, alcance: str | None = None, raiz_claude: Path = RAIZ_CLAUDE,
             raiz_episodica: Path | None = None) -> dict:
    raiz_repo = raiz_claude.parent
    salida = Path(salida)
    salida.mkdir(parents=True, exist_ok=True)
    datos = {
        "semantica": semantica(raiz_repo),
        "episodica": episodica(estado, raiz_claude, alcance, raiz_episodica=raiz_episodica),
        "procedimental": procedimental(raiz_claude),
    }
    titulos = {"semantica": "Semantic Memory", "episodica": "Episodic Memory", "procedimental": "Procedural Memory"}
    if alcance:  # una oficina solo recibe su monitor de trazas
        datos = {"episodica": datos["episodica"]}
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
        anotar("ejemplo-002", 18, "bien", "corrigió a la primera vuelta", raiz_ep)
        anotar("ejemplo-003", 18, "mal", "escaló: el líder repitió el mismo error", raiz_ep)
        indice = publicar(destino, estado, raiz_episodica=raiz_ep)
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
