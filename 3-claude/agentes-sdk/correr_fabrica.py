"""Lanzador de la fábrica de agentes por terminal (el primer canal, decisión A43).

Corre un piso completo con Claude Code de verdad, con el plan de Juanse, todo en la máquina local:
  1. crea una copia de trabajo del repositorio (rama propia `corrida/<id>`): los agentes nunca tocan el original;
  2. corre el grafo del piso con el motor, mostrando cada paso en vivo;
  3. pide tus aprobaciones por la terminal (las preguntas del piso y la aprobación final);
  4. al terminar, califica la corrida contra los criterios de éxito y deja anotadas las solicitudes pendientes.

Gasta del plan, por eso `--real` es obligatorio: sin él solo muestra lo que haría.

**Versiones (A91):** una corrida real se detiene antes de empezar si algo del piso no está aprobado, y lista qué falta (también al reanudar).
Con `--prueba` corre igual (gasta del plan), queda marcada y no cuenta para la línea base ni para comparar.

    python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo-de-prueba          # muestra el plan
    python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo-de-prueba --real   # corre de verdad
    python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo "Mejora ..." --real

**Otra orquestación del piso y documentos de entrada (A101):** `--orquestacion` corre un grafo del piso que no se llama como él
(por ejemplo `devops-cloud/incidentes`), y `--documento` (se puede repetir) copia un archivo a `documentos/entrada/` de la corrida,
de solo lectura y solo para los agentes que reciben el encargo. Sirve para pasarle al Diagnosticador el texto del issue:

    python -I 3-claude/agentes-sdk/correr_fabrica.py devops-cloud --orquestacion devops-cloud/incidentes \\
        --encargo "Diagnostica el incidente del issue" --documento issue-12.md --repo D:/proyectos/crm --real
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from dataclasses import replace
from datetime import datetime
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
RAIZ_REPO = RAIZ_CLAUDE.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))
sys.path.insert(0, str(RAIZ_CLAUDE / "memoria" / "procedimental"))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "topes"))

from aprobacion import AprobadorEstado, AprobadorFijo, AprobadorTerminal  # noqa: E402
from copia import Copia, crear_copia, instantanea, restaurar  # noqa: E402
from puntos_control import REANUDABLES, PuntosDeControl, Reanudacion, cortar_antes_de, estado_previo, pasos_sin_terminar  # noqa: E402
from solicitudes import estado_de  # noqa: E402
from ejecutor_claude_code import EjecutorClaudeCode, descubrir_claude, enfoques_disponibles  # noqa: E402
from estado import Estado  # noqa: E402
from historial import CARPETA_HISTORIAL, exportar as exportar_historial  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
import registro as registro_versiones  # noqa: E402
from router import cargar_router  # noqa: E402
from permisos import ENTRADA, cargar_catalogo, cargar_permisos  # noqa: E402
from topes import tope_por_trabajo  # noqa: E402
from trazas import Trazas, leer  # noqa: E402
from parametros import rellenar_copias, revisar_archivo as revisar_parametros  # noqa: E402
from documentos_agentes import resumir as resumir_documentos, revisar_documentos  # noqa: E402
import estimador_proyecto  # noqa: E402

TOPE_PASO = 120_000      # tokens nuevos por paso (decisión A43); el tope por trabajo no cambia: (agentes + 6) × 40.000
MAX_TURNOS = 30          # vueltas de ReAct por paso; la prueba de humo, que no hace nada difícil, usó 5
PRUEBAS_DE_LA_COPIA = ("3-claude/arnes/motor/pruebas", "3-claude/agentes-sdk/pruebas", "3-claude/memoria/pruebas", "3-claude/rag/pruebas")
ENCARGO_DE_PRUEBA = (
    "Mejora el RAG de la oficina (`3-claude/rag/`) para que acierte las 6 preguntas que hoy falla de su golden set "
    "(q01, q11, q12, q18, q27 y q29) sin bajar el ahorro de tokens del 80 %. Cambia una sola perilla por ciclo y mide antes y después "
    "con la misma prueba (`indicadores.py`, corpus `biblioteca-oficina`). Meta: hit rate de 0,81 a 0,90 o más.")


def mostrar_estimado(grafo: dict, perfiles: dict, salida=print) -> bool:
    """Cuánto podría gastar la corrida, antes de empezar (estimador de proyecto). Nunca frena una corrida: si no puede estimar, lo dice y sigue."""
    try:
        est = estimador_proyecto.estimar_orquestacion(grafo, perfiles)
    except Exception as e:   # noqa: BLE001 - el estimado ayuda a decidir; un fallo suyo no debe impedir correr
        salida(f"No se pudo estimar el gasto: {e}")
        return False
    m = est["maximo"]
    salida(f"Gasto estimado (encargo mediano, en tokens): mínimo {miles(est['minimo']['tokens'])} · típico {miles(est['tipico']['tokens'])} · "
           f"máximo {miles(m['tokens_con_freno'])}" + (" (lo corta el freno)" if m["lo_corta_el_freno"] else "") + f". Base: {est['base']}.")
    return True


def guardar_pronostico(trazas, grafo: dict, perfiles: dict, salida=print) -> dict | None:
    """A114: el pronóstico de los tres tamaños queda en la traza ANTES de correr, para compararlo con lo real al cerrar.
    Si no se puede calcular, la corrida sigue igual: solo no se podrá comparar."""
    try:
        pronostico = estimador_proyecto.pronostico_para_corrida(grafo, perfiles)
    except Exception as e:  # noqa: BLE001
        salida(f"⚠ No se pudo guardar el pronóstico ({e}). La corrida sigue; esta no se podrá comparar en «Después».\n")
        return None
    trazas.emitir("pronostico", **pronostico)
    return pronostico


def confirmar_gasto(entrada=input) -> bool:
    respuesta = entrada("¿Seguir con la corrida real? Gasta del plan. [s/N]: ").strip().lower()
    return respuesta in ("s", "si", "sí", "y", "yes")


def miles(n: int) -> str:
    """El número con punto de miles. Se formatea cada número aparte: reemplazar comas en todo el texto dañaría las frases."""
    return f"{n:,}".replace(",", ".")


class ConProgreso:
    """Envuelve a un ejecutor y cuenta en vivo qué paso empieza y cuál termina."""

    def __init__(self, ejecutor, salida=print):
        self.ejecutor, self.salida = ejecutor, salida

    def ejecutar(self, perfil, paso, intento):
        self.salida(f"  → {paso['id']} · {perfil.nombre} ({perfil.modelo}) · intento {intento}…")
        t0 = time.time()
        try:
            r = self.ejecutor.ejecutar(perfil, paso, intento)
        except Exception as e:
            self.salida(f"  ✗ {paso['id']} · {e}")
            raise
        self.salida(f"  ✓ {paso['id']} · {round(time.time() - t0)} s · {miles(r.tokens)} tokens nuevos")
        return r

    def recuperar(self, perfil, paso, intento, res):
        """Un paso que ya estaba hecho antes del corte: no se llama a Claude (reanudar, A68)."""
        self.salida(f"  ↺ {paso['id']} · {perfil.nombre} · intento {intento} · recuperado (0 tokens nuevos)")
        if hasattr(self.ejecutor, "recuperar"):
            self.ejecutor.recuperar(perfil, paso, intento, res)


def correr_pruebas_de_la_copia(ruta: Path) -> dict:
    carpetas = [c for c in PRUEBAS_DE_LA_COPIA if (Path(ruta) / c).is_dir()]
    if not carpetas:
        return {"ok": None, "detalle": "la copia no tiene pruebas"}
    fallan = []
    for c in carpetas:
        r = subprocess.run([sys.executable, "-I", "-m", "unittest", "discover", "-s", c], cwd=str(ruta), capture_output=True, text=True,
                           encoding="utf-8", errors="replace")
        if r.returncode != 0:
            fallan.append(c)
    return {"ok": not fallan, "detalle": f"{len(carpetas) - len(fallan)} de {len(carpetas)} grupos de pruebas en verde" + (f"; fallan: {', '.join(fallan)}" if fallan else "")}


def tablero_de_exito(estado: str, vueltas: int, tokens: int, tope_trabajo: int, eventos: list[dict], grafo: dict, pruebas: dict | None) -> list[dict]:
    """La corrida contra los criterios de éxito COMUNES a todos los pisos (los de `departamentos/ai-engineering/criterios-de-exito.md` que salen del motor:
    aprobada, revisiones al primer intento, vueltas, tokens, cambios fuera de rutas y pruebas). Salen del grafo y de los eventos, así que sirven a cualquier piso.
    Los criterios PROPIOS de un piso (por ejemplo, que el código compile) todavía no se miden aquí. ok=None: no se pudo medir."""
    revisiones = [p["id"] for p in grafo["pasos"] if p.get("corrige")]
    bloqueadas = {pid for e in eventos if e["tipo"] == "correccion" for pid in str(e.get("paso", "")).split("+") if pid in revisiones}
    primera = None if not revisiones else 1 - len(bloqueadas) / len(revisiones)
    fuera = sum(1 for e in eventos if e["tipo"] == "cambio_fuera_de_rutas_deshecho")
    return [
        {"criterio": "Corrida aprobada por Juanse", "meta": "aprobada", "valor": estado, "ok": estado == "aprobada"},
        {"criterio": "Revisiones aprobadas al primer intento", "meta": "≥ 70 %", "valor": None if primera is None else f"{primera:.0%}",
         "ok": None if primera is None else primera >= 0.7},
        {"criterio": "Vueltas de corrección", "meta": "≤ 1 de 3", "valor": str(vueltas), "ok": vueltas <= 1},
        {"criterio": "Tokens por corrida", "meta": f"≤ {miles(tope_trabajo)}", "valor": miles(tokens), "ok": tokens <= tope_trabajo},
        {"criterio": "Cambios fuera de las rutas permitidas", "meta": "0", "valor": str(fuera), "ok": fuera == 0},
        {"criterio": "Pruebas del proyecto en la copia", "meta": "100 % en verde", "valor": (pruebas or {}).get("detalle", "no se corrieron"), "ok": (pruebas or {}).get("ok")},
    ]


def raiz_corridas_por_defecto() -> Path:
    """Dónde se guardan las copias y los documentos de cada corrida (OFICINA_RAIZ_CORRIDAS la mueve a un lugar estable)."""
    return Path(os.environ.get("OFICINA_RAIZ_CORRIDAS") or RAIZ_CLAUDE / "arnes" / "estado-local" / "corridas")


def trazas_por_defecto() -> Path:
    import trazas
    return Path(trazas.RAIZ_EPISODICA)


def en_temporal(ruta: Path) -> bool:
    """True si la ruta cuelga de la carpeta temporal del sistema: ahí el sistema borra sin avisar."""
    try:
        Path(ruta).resolve().relative_to(Path(tempfile.gettempdir()).resolve())
        return True
    except ValueError:
        return False


def orquestaciones_del_piso(piso: str) -> list[str]:
    return sorted(g["id"] for g in (cargar_grafo(f) for f in sorted((RAIZ_CLAUDE / "arnes" / "grafo").glob("*.json"))) if g["piso"] == piso)


def cargar_orquestacion(piso: str, orquestacion: str | None = None) -> dict:
    """El grafo de la orquestación pedida; sin ella, la que se llama como el piso. Solo del mismo piso: sus agentes y permisos son los del piso.
    StopIteration si no existe."""
    orquestacion = orquestacion or piso
    return next(g for g in (cargar_grafo(f) for f in sorted((RAIZ_CLAUDE / "arnes" / "grafo").glob("*.json")))
                if g["piso"] == piso and g["id"] == orquestacion)


def _piso(piso: str, tope_paso: int, orquestacion: str | None = None) -> tuple[dict, dict]:
    perfiles = {k: replace(v, tope_tokens_por_llamada=tope_paso) for k, v in cargar_perfiles(RAIZ_CLAUDE / "departamentos" / piso / "agentes").items()}
    return perfiles, cargar_orquestacion(piso, orquestacion)


def copiar_documentos(docs: Path, documentos: tuple[str | Path, ...] | list) -> list[dict]:
    """Copia los documentos de entrada a `docs/entrada/` antes de que corra nada. Falla (ValueError) si alguno no existe o si dos se llaman igual:
    mejor no empezar que correr con la mitad de la evidencia. Devuelve nombre y tamaño de cada uno, para la traza (nunca el contenido)."""
    fuentes = [Path(d) for d in documentos]
    faltan = [str(f) for f in fuentes if not f.is_file()]
    if faltan:
        raise ValueError("no encuentro estos documentos: " + ", ".join(faltan))
    nombres = [f.name for f in fuentes]
    repetidos = sorted({n for n in nombres if nombres.count(n) > 1})
    if repetidos:
        raise ValueError("dos documentos se llaman igual: " + ", ".join(repetidos) + " (cámbiale el nombre a uno)")
    destino = Path(docs) / ENTRADA
    if fuentes:
        destino.mkdir(parents=True, exist_ok=True)
    copiados = []
    for f in fuentes:
        (destino / f.name).write_bytes(f.read_bytes())
        copiados.append({"nombre": f.name, "bytes": f.stat().st_size})
    return copiados


PLANTILLAS = "plantillas"


def copiar_plantillas(piso: str, docs: Path, raiz_claude: Path = RAIZ_CLAUDE) -> dict | None:
    """A101: si el piso tiene `plantillas/` (DevOps: el kit de operación), las copia enteras a `docs/entrada/plantillas/`. La copia de trabajo
    es del proyecto, no de la oficina: así le llegan al agente sin mezclarlas con el repositorio. Devuelve cuántos archivos y bytes, o None."""
    origen = raiz_claude / "departamentos" / piso / PLANTILLAS
    if not origen.is_dir():
        return None
    destino = Path(docs) / ENTRADA / PLANTILLAS
    if destino.exists() and not destino.is_dir():
        raise ValueError(f"un documento de entrada se llama «{PLANTILLAS}» y choca con las plantillas del piso (cámbiale el nombre)")
    archivos = [f for f in sorted(origen.rglob("*")) if f.is_file() and "__pycache__" not in f.parts]
    total = 0
    for f in archivos:
        d = destino / f.relative_to(origen)
        d.parent.mkdir(parents=True, exist_ok=True)
        contenido = f.read_bytes().replace(b"\r\n", b"\n")   # Git en Windows las saca con CRLF, y bash en Linux no corre un script así
        d.write_bytes(contenido)
        total += len(contenido)
    return {"carpeta": PLANTILLAS, "archivos": len(archivos), "bytes": total}


def es_externo(repo: Path) -> bool:
    """True si el repositorio de la obra no es la propia oficina (objetivo 2, A100)."""
    return Path(repo).resolve() != RAIZ_REPO.resolve()


def proyecto_de(repo: Path) -> str:
    """Nombre corto del proyecto, para ordenar sus corridas (A103): el de la carpeta del repositorio; la oficina es «oficina»."""
    if not es_externo(repo):
        return "oficina"
    return re.sub(r"[^a-z0-9]+", "-", Path(repo).resolve().name.lower()).strip("-") or "proyecto"


def _dentro_de(ruta: Path, carpeta: Path) -> bool:
    try:
        Path(ruta).resolve().relative_to(Path(carpeta).resolve())
        return True
    except ValueError:
        return False


OBRA = ".obra"   # carpeta, dentro del proyecto externo, donde viven las copias de trabajo de sus corridas (A104)


def ruta_de_copia(repo: Path, base: Path, corrida: str, *, raiz_copias: Path | None = None, junto_al_proyecto: bool = True) -> Path:
    """Dónde se crea la copia del código (A103, corregido en A104). De la oficina: dentro de la corrida, como siempre. De un
    proyecto externo: **dentro del propio proyecto**, en `<proyecto>/.obra/<corrida>`, para que su código nunca entre a la
    oficina; con `raiz_copias`, donde se pida. Lanza ValueError si la copia de un proyecto externo quedaría dentro de la oficina."""
    if not es_externo(repo):
        return base / "copia"
    if raiz_copias is not None:
        ruta = Path(raiz_copias) / corrida
    elif junto_al_proyecto:
        ruta = Path(repo).resolve() / OBRA / corrida
    else:
        ruta = base / "copia"
    if _dentro_de(ruta, RAIZ_REPO):
        raise ValueError(f"la copia del proyecto externo quedaría dentro de la oficina ({ruta}); A103 lo prohíbe. Usa --raiz-copias fuera de la oficina")
    return ruta


def excluir_obra(repo: Path) -> bool:
    """Anota `/.obra/` en el `.git/info/exclude` del proyecto, para que Git no vea las copias que viven dentro de él.
    Es un archivo local del clon: no se sube ni cambia nada del repositorio del proyecto. Devuelve True si lo agregó."""
    r = subprocess.run(["git", "-C", str(repo), "rev-parse", "--git-path", "info/exclude"], capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        return False
    exclude = Path(r.stdout.strip())
    if not exclude.is_absolute():
        exclude = Path(repo) / exclude
    linea = f"/{OBRA}/"
    actual = exclude.read_text(encoding="utf-8") if exclude.is_file() else ""
    if linea in actual.splitlines():
        return False
    exclude.parent.mkdir(parents=True, exist_ok=True)
    exclude.write_text(actual + ("" if not actual or actual.endswith("\n") else "\n") + linea + "\n", encoding="utf-8")
    return True


def corridas_del_proyecto(proyecto: str, raiz_corridas: Path | None = None) -> list[str]:
    """Las corridas de un proyecto (A103: todo ordenado por proyecto, para poder borrar lo de uno si hace falta)."""
    raiz = raiz_corridas or raiz_corridas_por_defecto()
    out = []
    for meta in sorted(Path(raiz).glob("*/puntos-de-control/meta.json")):
        try:
            if json.loads(meta.read_text(encoding="utf-8")).get("proyecto") == proyecto:
                out.append(meta.parent.parent.name)
        except (OSError, ValueError):
            continue
    return out


def nombre_de_corrida(grafo: dict, proyecto: str | None = None) -> str:
    """`fab-<orquestación>-<fecha>`; en un proyecto externo termina con su nombre, para encontrar sus corridas a simple vista."""
    sufijo = f"-{proyecto}" if proyecto and proyecto != "oficina" else ""
    return f"fab-{grafo['id'].replace('/', '-')}-{datetime.now():%Y%m%d-%H%M%S}{sufijo}"


def huella_grafo(grafo: dict) -> str:
    """Huella del PROCESO: el número de versión no cuenta (A91), así renumerar no impide reanudar."""
    proceso = {k: v for k, v in grafo.items() if k not in ("version", "revierte_a")}
    return hashlib.sha256(json.dumps(proceso, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:16]


class SinAprobar(RuntimeError):
    """El candado de A91: una corrida real no empieza con algo del piso sin aprobar."""

    def __init__(self, piso: str, faltan: list[dict]):
        self.piso, self.faltan = piso, faltan
        super().__init__(f"el piso {piso} tiene {len(faltan)} cosa(s) sin aprobar: " + ", ".join(x["clave"] for x in faltan))


def describir_faltantes(piso: str, faltan: list[dict], salida=print) -> None:
    salida(f"Falta aprobar en {piso} ({len(faltan)}):")
    for x in faltan:
        salida(f"  {x['estado']:<12} {x['clave']}" + (f"  v{x['version']}" if x["version"] else "") + (f"  ⛔ {x['error']}" if x["error"] else ""))
    salida(f"Míralo:   python -I 3-claude/memoria/procedimental/registro.py resumen --piso {piso}\n"
           "Lo aprueba Juanse con `registro.py aprobar`. Para ensayar sin aprobar, agrega --prueba (gasta del plan y no cuenta para comparar).")


def comprobar_versiones(piso: str, prueba: bool, registro_vigente: Path | None = None, salida=print) -> dict:
    """Antes de gastar o de tocar nada: sin `prueba`, lo que falte aprobar detiene la corrida. Devuelve lo que se anota en la traza."""
    faltan = registro_versiones.pendientes(piso, raiz_claude=RAIZ_CLAUDE, ruta=registro_vigente)
    if faltan and not prueba:
        raise SinAprobar(piso, faltan)
    if prueba:
        salida("⚠ Corrida de PRUEBA" + (f" con versiones sin aprobar ({len(faltan)})" if faltan else "")
               + ": no cuenta para la línea base ni para comparar.\n")
    return {"prueba": prueba, "sin_aprobar": [x["clave"] for x in faltan]}


def carpeta_solicitudes_por_defecto() -> Path:
    return RAIZ_CLAUDE / "catalogo-herramientas" / "solicitudes"


def correr(piso: str, encargo: str, *, repo: Path = RAIZ_REPO, claude_exe: str | None = None, aprobador=None, tope_paso: int = TOPE_PASO,
           max_turnos: int = MAX_TURNOS, timeout: int = 1200, corrida: str | None = None, raiz_corridas: Path | None = None,
           raiz_trazas: Path | None = None, carpeta_solicitudes: Path | None = None, correr_pruebas: bool = True, runner=subprocess.run,
           salida=print, estado: Estado | None = None, sembrar: tuple[str, ...] = ("3-claude/db/rag.sqlite",),
           carpeta_historial: Path | None = None, usar_router: bool = True, reglas_router: Path | None = None, enfoque: str | None = None,
           caso: str | None = None, prueba: bool = False, registro_vigente: Path | None = None, orquestacion: str | None = None,
           documentos: tuple[str | Path, ...] = (), parametros: str | Path | None = None, raiz_copias: Path | None = None,
           parametros_fuente: str | Path | None = None) -> dict:
    perfiles, grafo = _piso(piso, tope_paso, orquestacion)
    versiones = comprobar_versiones(piso, prueba, registro_vigente, salida)   # el candado (A91): antes de crear nada
    revision_parametros = None
    if parametros is not None:   # A104: la ficha del proyecto se revisa antes de gastar; si falta algo, no se crea nada
        revision_parametros = revisar_parametros(parametros, piso, parametros_fuente)
        if not revision_parametros.ok:
            raise ValueError(f"la ficha de parámetros no sirve para {piso}: {revision_parametros.explicar()}")
        documentos = tuple(documentos) + (parametros,)   # llega a los agentes como documento de entrada, de solo lectura
    proyecto = proyecto_de(repo)
    corrida = corrida or nombre_de_corrida(grafo, proyecto)
    base = (raiz_corridas or raiz_corridas_por_defecto()) / corrida
    docs = base / "documentos"
    # con --raiz-corridas explícito (las pruebas, o una carpeta elegida a mano) la copia de un externo va dentro de la corrida,
    # salvo que se pida --raiz-copias; nunca dentro de la oficina
    ruta_copia = ruta_de_copia(repo, base, corrida, raiz_copias=raiz_copias, junto_al_proyecto=raiz_corridas is None)
    entrada = copiar_documentos(docs, documentos)   # antes de la copia: si falta un documento, no se crea nada más
    if parametros is not None and parametros_fuente is not None:   # A106: los datos compartidos llegan rellenos desde la ficha fuente
        entregada = Path(docs) / ENTRADA / Path(parametros).name
        entregada.write_text(rellenar_copias(entregada.read_text(encoding="utf-8"), Path(parametros_fuente).read_text(encoding="utf-8"), piso), encoding="utf-8")
    plantillas = copiar_plantillas(piso, docs)
    if _dentro_de(ruta_copia, Path(repo) / OBRA):
        excluir_obra(repo)
    copia = crear_copia(repo, ruta_copia, f"corrida/{corrida}", sembrar=sembrar)
    salida(f"Copia de trabajo: {copia.ruta}\nRama: {copia.rama}\nDocumentos de los agentes: {docs}\n")
    if entrada:
        salida("Documentos de entrada (solo lectura, en documentos/entrada/): " + ", ".join(d["nombre"] for d in entrada) + "\n")
    if plantillas:
        salida(f"Plantillas del piso (solo lectura, en documentos/entrada/{PLANTILLAS}/): {plantillas['archivos']} archivo(s)\n")
    puntos = PuntosDeControl(base / "puntos-de-control", foto=lambda nombre: instantanea(copia, nombre))
    # cómo se lanzó: con esto `--reanudar` la vuelve a armar igual (el encargo queda local, junto a la copia, nunca en Git)
    puntos.guardar_meta({"piso": piso, "encargo": encargo, "repo": str(Path(repo).resolve()), "copia": str(copia.ruta), "rama": copia.rama,
                         "base": copia.base, "tope_paso": tope_paso, "max_turnos": max_turnos, "timeout": timeout, "correr_pruebas": correr_pruebas,
                         "usar_router": usar_router, "reglas_router": str(reglas_router) if reglas_router else None, "enfoque": enfoque,
                         "caso": caso, "prueba": prueba, "grafo": huella_grafo(grafo), "orquestacion": grafo["id"], "proyecto": proyecto,
                         "parametros": Path(parametros).name if parametros is not None else None,
                         "parametros_fuente": Path(parametros_fuente).name if parametros_fuente is not None else None,
                         "documentos": [d["nombre"] for d in entrada], "inicio": datetime.now().isoformat(timespec="seconds")})
    trazas = Trazas.de_grafo(grafo, corrida, raiz_trazas)
    trazas.emitir("versiones_comprobadas", piso=piso, orquestacion=grafo["id"], **versiones)
    if entrada:   # en la traza, solo nombre y tamaño: el contenido se queda en la carpeta de la corrida (A100)
        trazas.emitir("documentos_de_entrada", cantidad=len(entrada), documentos=entrada)
    if plantillas:
        trazas.emitir("plantillas_del_piso", **plantillas)
    if revision_parametros is not None:   # solo nombres de campos, nunca sus valores
        trazas.emitir("parametros_revisados", **revision_parametros.para_traza())
    guardar_pronostico(trazas, grafo, perfiles, salida)
    return _correr_motor(piso=piso, encargo=encargo, perfiles=perfiles, grafo=grafo, corrida=corrida, copia=copia, docs=docs, trazas=trazas,
                         puntos=puntos, reanudacion=None, pendiente=None, repo=repo, claude_exe=claude_exe, aprobador=aprobador, max_turnos=max_turnos,
                         timeout=timeout, raiz_trazas=raiz_trazas, carpeta_solicitudes=carpeta_solicitudes, correr_pruebas=correr_pruebas, runner=runner,
                         salida=salida, estado=estado, carpeta_historial=carpeta_historial, usar_router=usar_router, reglas_router=reglas_router,
                         enfoque=enfoque, caso=caso)


class NoSePuedeReanudar(RuntimeError):
    pass


def plan_de_reanudacion(corrida: str, *, raiz_corridas: Path | None = None, raiz_trazas: Path | None = None, completar: str | None = None,
                        carpeta_solicitudes: Path | None = None) -> dict:
    """Qué se haría al reanudar, SIN tocar nada: de dónde viene la corrida, qué se recupera gratis y qué se vuelve a correr.
    Lanza NoSePuedeReanudar con el motivo si no se puede."""
    base = (raiz_corridas or raiz_corridas_por_defecto()) / corrida
    puntos = PuntosDeControl(base / "puntos-de-control") if (base / "puntos-de-control").is_dir() else None
    meta = puntos.meta() if puntos else {}
    if not meta:
        raise NoSePuedeReanudar(f"la corrida {corrida} no tiene puntos de control en {base}: es de antes de A68, de otra carpeta (--raiz-corridas) o no es de la fábrica")
    try:
        eventos = leer(corrida, raiz_trazas)
    except FileNotFoundError:
        raise NoSePuedeReanudar(f"no encuentro la traza de {corrida} (¿estaba en otra carpeta? usa --raiz-trazas)") from None
    previo = estado_previo(eventos)
    try:
        _, grafo = _piso(meta["piso"], meta["tope_paso"], meta.get("orquestacion"))   # sin la clave (corridas de antes de A101): la del piso
    except (FileNotFoundError, StopIteration):
        raise NoSePuedeReanudar(f"el piso {meta['piso']} ya no tiene agentes o la orquestación {meta.get('orquestacion') or meta['piso']}") from None
    if huella_grafo(grafo) != meta.get("grafo"):
        raise NoSePuedeReanudar("el grafo del piso cambió desde que empezó la corrida: reanudarla mezclaría dos procesos distintos. Lánzala de nuevo")
    if not Path(meta["copia"]).is_dir():
        raise NoSePuedeReanudar(f"la copia de trabajo ya no existe ({meta['copia']}): sin ella no hay dónde seguir")
    todos = puntos.todos()
    plan = {"corrida": corrida, "piso": meta["piso"], "meta": meta, "desde_estado": previo, "base": base, "puntos": puntos, "eventos": eventos}
    if completar:
        if previo == "interrumpida":
            raise NoSePuedeReanudar("la corrida quedó cortada: primero retómala con --reanudar (sin --completar)")
        try:
            antes, punto = cortar_antes_de(todos, completar)
        except ValueError as e:
            raise NoSePuedeReanudar(str(e)) from None
        paso = next(x for x in punto["pasos"] if x["paso"] == completar)
        solicitudes = paso["resultado"].get("solicitudes") or []
        if not solicitudes:
            raise NoSePuedeReanudar(f"el paso {completar} no dejó solicitudes: no hay una parte pendiente que completar")
        carpeta = carpeta_solicitudes if carpeta_solicitudes is not None else carpeta_solicitudes_por_defecto()
        sin_aprobar = [f"[{s.get('tipo')}] {s.get('pedido')} ({estado_de(s.get('tipo', 'otro'), s.get('pedido', ''), carpeta) or 'sin archivo'})"
                       for s in solicitudes if estado_de(s.get("tipo", "otro"), s.get("pedido", ""), carpeta) != "aprobada"]
        if sin_aprobar:
            raise NoSePuedeReanudar("estas solicitudes del paso no están aprobadas todavía (estado en catalogo-herramientas/solicitudes/): " + "; ".join(sin_aprobar))
        partes = "; ".join(f"[{s.get('tipo')}] {s.get('pedido')}" + (f": quedó sin hacer {s['parte_pendiente']}" if s.get("parte_pendiente") else "") for s in solicitudes)
        plan.update({"recuperar": antes, "reemplazar": todos[len(antes):], "agente": paso["agente"],
                     "pendiente": (paso["agente"], "Completa la parte de tu trabajo que quedó sin hacer porque te faltaba algo que Juanse ya aprobó "
                                   f"(ya está en tus permisos): {partes}"),
                     "cortados": [], "motivo": f"completar {completar}: solicitudes aprobadas"})
    else:
        if previo not in REANUDABLES:
            raise NoSePuedeReanudar(f"la corrida quedó «{previo}»: eso ya es una decisión, no un corte. Se reanuda una corrida interrumpida, pausada o fallida"
                                    + (" (con tope: lánzala de nuevo con un tope mayor)" if previo == "tope" else ""))
        plan.update({"recuperar": todos, "reemplazar": [], "pendiente": None, "cortados": pasos_sin_terminar(eventos), "motivo": f"reanudada desde «{previo}»"})
    grupos = [p for p in plan["recuperar"] if p["tipo"] == "grupo"]
    plan["pasos_recuperados"] = [f"{x['paso']}#{x['intento']}" for g in grupos for x in g["pasos"]]
    plan["aprobaciones_recuperadas"] = sum(1 for p in plan["recuperar"] if p["tipo"] == "aprobacion")
    plan["tokens_recuperados"] = grupos[-1]["tokens_usados"] if grupos else 0
    plan["foto"] = next((g["foto"] for g in reversed(grupos) if g.get("foto")), None) or {"head": meta["base"], "foto": meta["base"]}
    return plan


def describir_plan(plan: dict, salida=print) -> None:
    salida(f"Corrida {plan['corrida']} ({plan['piso']}): quedó «{plan['desde_estado']}».")
    salida(f"  Se recuperan sin gastar: {len(plan['pasos_recuperados'])} paso(s) ({', '.join(plan['pasos_recuperados']) or 'ninguno'}), "
           f"{plan['aprobaciones_recuperadas']} aprobación(es) tuya(s) y {miles(plan['tokens_recuperados'])} tokens ya gastados.")
    for c in plan["cortados"]:
        salida(f"  ↺ {c['paso']} (intento {c['intento']}) se cortó a medias: se repite entero, desde la copia como la dejó el paso anterior.")
    if plan.get("pendiente"):
        salida(f"  ✚ {plan['agente']} completa lo que quedó pendiente; lo que venía después de su paso se vuelve a correr "
               f"({len(plan['reemplazar'])} punto(s) anteriores quedan guardados aparte, no se borran).")
    salida("  Lo demás sigue en vivo, con tus aprobaciones como siempre.")


def reanudar(corrida: str, *, completar: str | None = None, claude_exe: str | None = None, aprobador=None, raiz_corridas: Path | None = None,
             raiz_trazas: Path | None = None, carpeta_solicitudes: Path | None = None, runner=subprocess.run, salida=print,
             estado: Estado | None = None, carpeta_historial: Path | None = None, prueba: bool = False, registro_vigente: Path | None = None) -> dict:
    """Retoma una corrida cortada (o completa un paso tras aprobar sus solicitudes, P30) sin volver a pagar lo que ya se hizo (A68)."""
    plan = plan_de_reanudacion(corrida, raiz_corridas=raiz_corridas, raiz_trazas=raiz_trazas, completar=completar, carpeta_solicitudes=carpeta_solicitudes)
    describir_plan(plan, salida)
    meta, puntos = plan["meta"], plan["puntos"]
    prueba = prueba or bool(meta.get("prueba"))   # una corrida de prueba nunca se vuelve real
    versiones = comprobar_versiones(meta["piso"], prueba, registro_vigente, salida)   # el candado (A91): antes de tocar nada
    if prueba and not meta.get("prueba"):
        puntos.guardar_meta({**meta, "prueba": True})
    perfiles, grafo = _piso(meta["piso"], meta["tope_paso"], meta.get("orquestacion"))
    copia = Copia(Path(meta["copia"]), Path(meta["repo"]), meta["rama"], meta["base"])
    if plan["reemplazar"]:   # P30: los puntos de después del paso quedan guardados aparte (no se borran) y ya no se recorren
        aparte = puntos.carpeta / f"reemplazados-{datetime.now():%Y%m%d-%H%M%S}"
        aparte.mkdir()
        for p in plan["reemplazar"]:
            f = next(puntos.carpeta.glob(f"{p['n']:04d}-*.json"))
            f.rename(aparte / f.name)
    restaurar(copia, plan["foto"])   # lo que el paso cortado dejó a medias en la copia se deshace: repetirlo no duplica nada
    puntos = PuntosDeControl(puntos.carpeta, foto=lambda nombre: instantanea(copia, nombre))
    trazas = Trazas.reanudar(corrida, grafo["piso"], grafo["id"], raiz_trazas)
    trazas.emitir("versiones_comprobadas", piso=grafo["piso"], orquestacion=grafo["id"], **versiones)
    reanudacion = Reanudacion(plan["recuperar"], "completar" if completar else plan["desde_estado"], plan["cortados"], plan["motivo"])
    return _correr_motor(piso=meta["piso"], encargo=meta["encargo"], perfiles=perfiles, grafo=grafo, corrida=corrida, copia=copia,
                         docs=plan["base"] / "documentos", trazas=trazas, puntos=puntos, reanudacion=reanudacion, pendiente=plan["pendiente"],
                         repo=Path(meta["repo"]), claude_exe=claude_exe, aprobador=aprobador, max_turnos=meta["max_turnos"], timeout=meta["timeout"],
                         raiz_trazas=raiz_trazas, carpeta_solicitudes=carpeta_solicitudes, correr_pruebas=meta["correr_pruebas"], runner=runner,
                         salida=salida, estado=estado, carpeta_historial=carpeta_historial, usar_router=meta["usar_router"],
                         reglas_router=Path(meta["reglas_router"]) if meta.get("reglas_router") else None, enfoque=meta.get("enfoque"),
                         caso=meta.get("caso"))


def _correr_motor(*, piso, encargo, perfiles, grafo, corrida, copia, docs, trazas, puntos, reanudacion, pendiente, repo, claude_exe, aprobador,
                  max_turnos, timeout, raiz_trazas, carpeta_solicitudes, correr_pruebas, runner, salida, estado, carpeta_historial, usar_router,
                  reglas_router, enfoque, caso=None) -> dict:
    real = EjecutorClaudeCode(claude_exe=claude_exe or descubrir_claude(), piso=piso, perfiles=perfiles, permisos=cargar_permisos(piso),
                              catalogo=cargar_catalogo(), copia=copia, docs=docs, encargo=encargo, grafo=grafo, timeout=timeout, runner=runner,
                              max_turnos=max_turnos, enfoque=enfoque, pruebas=correr_pruebas_de_la_copia if correr_pruebas else None)
    if reanudacion and pendiente:
        reanudacion.al_pasar_a_vivo = lambda: real.agregar_pendiente(*pendiente)
    router = cargar_router(piso, set(perfiles), reglas_router, carpeta_historial) if usar_router else None
    if router and router.freno_motivo:
        salida(f"⚠ Router frenado: vuelve a sombra por esto: {router.freno_motivo}. Para activarlo de nuevo hay que cambiar reglas-router.json con tu aprobación.\n")
    if router:
        salida(f"Router: modo {router.modo}" + (" (decide y anota; los agentes siguen con el modelo de su ficha)" if router.modo == "sombra" else "") + "\n")
    motor = Motor(grafo, perfiles, ConProgreso(real, salida), trazas, aprobador or AprobadorTerminal(),
                  archivo_pausa=RAIZ_CLAUDE / "arnes" / "estado-local" / "PAUSA",
                  carpeta_solicitudes=carpeta_solicitudes if carpeta_solicitudes is not None else carpeta_solicitudes_por_defecto(),
                  router=router, puntos=puntos, reanudacion=reanudacion)
    try:
        r = motor.correr(repo=Path(repo).name, caso=caso)
    except BaseException:
        trazas.soltar()
        # el proceso se corta (Ctrl+C, un error): lo hecho no se pierde. Queda el historial parcial y cómo retomarla
        if carpeta_historial is not None:
            try:
                salida(f"Historial parcial (sin cerrar): {exportar_historial(corrida, raiz_trazas, carpeta_historial)}")
            except Exception:  # noqa: BLE001
                pass
        salida(f"\n⚠ La corrida {corrida} se cortó. Lo terminado quedó en sus puntos de control. Para seguir sin repetirlo:\n"
               f"  python -I 3-claude/agentes-sdk/correr_fabrica.py --reanudar {corrida} --real")
        raise
    finally:
        if estado:
            estado.indexar(corrida)
    pruebas = correr_pruebas_de_la_copia(copia.ruta) if correr_pruebas else None
    # A103: lo que los agentes dejan en la oficina, sin secretos ni correos, y avisando si copiaron código de un proyecto externo
    documentos_revisados = revisar_documentos(docs, externo=es_externo(repo))
    (Path(docs) / "revision-documentos.json").write_text(json.dumps(documentos_revisados, ensure_ascii=False, indent=1), encoding="utf-8")
    salida(resumir_documentos(documentos_revisados))
    eventos = leer(corrida, raiz_trazas)
    historial = None
    if carpeta_historial is not None:   # el resumen limpio que sí se guarda en Git; si falla, la corrida no se pierde
        try:
            historial = str(exportar_historial(corrida, raiz_trazas, carpeta_historial))
            salida(f"Historial de la corrida: {historial}")
        except Exception as e:  # noqa: BLE001
            salida(f"⚠ No se pudo escribir el historial ({e}). Se puede repetir: python -I 3-claude/arnes/motor/historial.py {corrida}")
    tablero = tablero_de_exito(r.estado, r.vueltas, r.tokens, motor.presupuesto.tope_trabajo, eventos, grafo, pruebas)
    return {"corrida": corrida, "estado": r.estado, "vueltas": r.vueltas, "tokens": r.tokens, "rama": copia.rama, "copia": str(copia.ruta),
            "documentos": str(docs), "tablero": tablero, "eventos": eventos, "detalle": r.detalle, "historial": historial,
            "revision_documentos": documentos_revisados}


def imprimir_tablero(res: dict, salida=print) -> None:
    salida(f"\nCorrida {res['corrida']}: {res['estado'].upper()} · vueltas {res['vueltas']} · tokens {miles(res['tokens'])}")
    for t in res["tablero"]:
        marca = "✅" if t["ok"] else ("❌" if t["ok"] is False else "➖")
        salida(f"  {marca} {t['criterio']}: {t['valor']} (meta {t['meta']})")
    salida("  ➖ Hit rate del RAG en el encargo de prueba: lo mide el Evaluador con `medir-rag` (meta ≥ 0,90 sin bajar el ahorro del 80 %)")
    pendientes = [e for e in res["eventos"] if e["tipo"] in ("solicitudes_registradas", "preguntas_sin_mostrar", "preguntas_en_aprobacion")]
    for e in pendientes:
        salida(f"  ⚠ {e['tipo'].replace('_', ' ')}: {e.get('cantidad', '')}")
    if res["estado"] in REANUDABLES:
        salida(f"\n↺ Se puede retomar sin repetir lo hecho: python -I 3-claude/agentes-sdk/correr_fabrica.py --reanudar {res['corrida']} --real")
    salida(f"\nEl trabajo quedó en la rama `{res['rama']}`, copia en {res['copia']}.\n"
           "Para integrarlo hay que revisarla y unirla a mano (integración automática: concepto 21 del checklist, pendiente).")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("piso", nargs="?", help="identificador del piso, por ejemplo ai-engineering (no hace falta con --reanudar)")
    ap.add_argument("--reanudar", metavar="CORRIDA", help="retoma una corrida interrumpida, pausada o fallida sin repetir lo ya hecho (A68)")
    ap.add_argument("--completar", metavar="PASO", help="con --reanudar: rehace solo ese paso y lo que viene después, tras aprobar sus solicitudes (P30)")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--encargo", help="qué construir o mejorar, en palabras simples")
    g.add_argument("--encargo-archivo", help="un archivo .md con el encargo")
    g.add_argument("--encargo-de-prueba", action="store_true", help="el encargo de la primera prueba: las 6 preguntas que falla el RAG")
    ap.add_argument("--orquestacion", help="otra orquestación del mismo piso, por ejemplo devops-cloud/incidentes (por defecto, la que se llama como el piso)")
    ap.add_argument("--documento", action="append", default=[], metavar="ARCHIVO",
                    help="archivo que se copia a documentos/entrada/ de la corrida (se puede repetir); lo leen solo los agentes que reciben el encargo")
    ap.add_argument("--parametros-fuente", metavar="ARCHIVO", help="la ficha de parámetros de DevOps, de donde salen los datos compartidos que el piso trae como copia de solo lectura (A106)")
    ap.add_argument("--parametros", metavar="ARCHIVO", help="la ficha de parámetros del proyecto (A104); se revisa antes de empezar y llega a los agentes como documento de entrada")
    ap.add_argument("--raiz-copias", help="dónde crear la copia del código de un proyecto externo (por defecto, junto a su clon; nunca dentro de la oficina)")
    ap.add_argument("--real", action="store_true", help="llama a Claude Code de verdad (gasta del plan)")
    ap.add_argument("--auto", action="store_true", help="aprueba sin preguntar (solo para pruebas)")
    ap.add_argument("--prueba", action="store_true", help="corre aunque haya versiones sin aprobar; queda marcada y no cuenta para comparar (A91)")
    ap.add_argument("--por-estado", action="store_true", help="deja la aprobación pendiente en SQLite y espera a otro canal")
    ap.add_argument("--repo", default=str(RAIZ_REPO), help="repositorio del que se hace la copia de trabajo (por defecto, este)")
    ap.add_argument("--tope-paso", type=int, default=TOPE_PASO)
    ap.add_argument("--max-turnos", type=int, default=MAX_TURNOS)
    ap.add_argument("--timeout", type=int, default=1200, help="segundos máximos por paso")
    ap.add_argument("--sin-pruebas", action="store_true", help="no correr las pruebas del proyecto en la copia al final")
    ap.add_argument("--raiz-trazas", help="dónde guardar las trazas crudas (por defecto, junto al código; o OFICINA_RAIZ_TRAZAS)")
    ap.add_argument("--raiz-corridas", help="dónde guardar copias y documentos (por defecto, arnes/estado-local; o OFICINA_RAIZ_CORRIDAS)")
    ap.add_argument("--enfoque", help="enfoque de rúbrica del repositorio (tokens, procesos, tokens-procesos, objetivo, calidad-seguridad); sin él, la rúbrica base del piso")
    ap.add_argument("--caso", help="id del caso de prueba (por ejemplo f01): marca la corrida para compararla con otra versión (A67)")
    ap.add_argument("--sin-router", action="store_true", help="corre sin el router (ni siquiera en modo sombra)")
    ap.add_argument("--sin-historial", action="store_true", help="no escribir el resumen limpio en 3-claude/evals/historial/")
    ap.add_argument("--sin-estimado", action="store_true", help="no mostrar el gasto estimado ni preguntar antes de una corrida real")
    ap.add_argument("--permitir-temporal", action="store_true", help="correr aunque las trazas o las corridas queden en la carpeta temporal (se pueden perder)")
    args = ap.parse_args(argv)

    if args.completar and not args.reanudar:
        ap.error("--completar va con --reanudar <corrida>")
    if args.reanudar:
        if args.orquestacion or args.documento or args.parametros or args.parametros_fuente:
            ap.error("--orquestacion, --documento y --parametros no van con --reanudar: la corrida ya sabe cuál es su orquestación y ya tiene sus documentos")
        return _main_reanudar(args)
    if not args.piso or not (args.encargo or args.encargo_archivo or args.encargo_de_prueba):
        ap.error("falta el piso y el encargo (--encargo, --encargo-archivo o --encargo-de-prueba), o usa --reanudar <corrida>")
    encargo =ENCARGO_DE_PRUEBA if args.encargo_de_prueba else (Path(args.encargo_archivo).read_text(encoding="utf-8") if args.encargo_archivo else args.encargo)
    try:
        perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / args.piso / "agentes")
        permisos = cargar_permisos(args.piso)
    except FileNotFoundError:
        print(f"El piso «{args.piso}» no tiene agentes, grafo o permisos escritos todavía: no se puede correr.")
        return 2
    try:
        grafo = cargar_orquestacion(args.piso, args.orquestacion)
    except StopIteration:
        hay = orquestaciones_del_piso(args.piso)
        if not args.orquestacion:
            print(f"El piso «{args.piso}» no tiene agentes, grafo o permisos escritos todavía: no se puede correr.")
        else:
            print(f"La orquestación «{args.orquestacion}» no existe en {args.piso}. Hay: {', '.join(hay) or 'ninguna'}.")
        return 2
    faltan_docs = [d for d in args.documento if not Path(d).is_file()]
    if faltan_docs:
        print("No encuentro estos documentos: " + ", ".join(faltan_docs))
        return 2
    if args.parametros_fuente and not args.parametros:
        ap.error("--parametros-fuente solo se usa junto con --parametros")
    if args.parametros:
        rev = revisar_parametros(args.parametros, args.piso, args.parametros_fuente)
        print(f"Ficha de parámetros ({Path(args.parametros).name}): {rev.explicar()}"
              + (f". Campos que {args.piso} no conoce: {', '.join(rev.desconocidos)}" if rev.desconocidos else ""))
        if not rev.ok:
            return 2
    if args.enfoque and args.enfoque not in enfoques_disponibles(args.piso):
        print(f"El enfoque «{args.enfoque}» no existe en {args.piso}. Hay: {', '.join(enfoques_disponibles(args.piso)) or 'ninguno'}.")
        return 2
    agentes = {p["agente"] for p in grafo["pasos"] if p.get("agente")}
    if grafo["id"] != args.piso:
        print(f"Orquestación {grafo['id']}.")
    if args.documento:
        print("Documentos de entrada: " + ", ".join(Path(d).name for d in args.documento))
    print(f"Piso {args.piso}: {len(agentes)} agentes, {len(grafo['pasos'])} pasos. Tope por paso {miles(args.tope_paso)} tokens, {args.max_turnos} turnos; "
          f"por trabajo {miles(tope_por_trabajo(len(agentes)))} tokens.")
    if not args.sin_estimado:
        mostrar_estimado(grafo, perfiles)
    print(f"\nEncargo:\n{encargo}\n")
    if not args.real:
        faltan = registro_versiones.pendientes(args.piso, raiz_claude=RAIZ_CLAUDE)
        if faltan and not args.prueba:
            describir_faltantes(args.piso, faltan)
            print()
        print("Sin --real no se llama a Claude Code ni se crea la copia. Con --real corre los pasos del grafo, uno tras otro,\n"
              "y te pide la aprobación final por la terminal. Usa tu plan, no una clave de API.")
        for p in grafo["pasos"]:
            quien = perfiles[p["agente"]].nombre if p.get("agente") else "Juanse"
            print(f"  {p['id']:<22} {quien}" + ("  [opcional]" if p.get("opcional") else ""))
        return 0

    raiz_trazas = Path(args.raiz_trazas) if args.raiz_trazas else None
    raiz_corridas = Path(args.raiz_corridas) if args.raiz_corridas else None
    en_riesgo = [("trazas", raiz_trazas or trazas_por_defecto()), ("corridas", raiz_corridas or raiz_corridas_por_defecto())]
    en_riesgo = [(n, r) for n, r in en_riesgo if en_temporal(r)]
    if en_riesgo and not args.permitir_temporal:
        for n, r in en_riesgo:
            print(f"Las {n} quedarían en {r}, dentro de la carpeta temporal del sistema, que se borra sin avisar.")
        print("Una corrida real gasta del plan y sus datos no se pueden rehacer. Corre desde la carpeta principal del repositorio, o elige un lugar estable:\n"
              "  --raiz-trazas D:/oficina/trazas --raiz-corridas D:/oficina/corridas   (o las variables OFICINA_RAIZ_TRAZAS y OFICINA_RAIZ_CORRIDAS)\n"
              "Si de verdad quieres seguir, agrega --permitir-temporal.")
        return 2
    # con el estimado a la vista, Juanse decide antes de gastar; sin terminal (pruebas, --auto) no se pregunta
    if not (args.sin_estimado or args.auto) and sys.stdin.isatty() and not confirmar_gasto():
        print("No se corrió nada: no se gastó del plan.")
        return 0
    estado = Estado() if args.por_estado else None
    corrida = nombre_de_corrida(grafo, proyecto_de(Path(args.repo)))   # se fija aquí porque la aprobación por estado necesita conocerlo
    aprobador = AprobadorFijo(True) if args.auto else (AprobadorEstado(estado, corrida, args.piso, espera_max=3600) if estado else AprobadorTerminal())
    try:
        res = correr(args.piso, encargo, repo=Path(args.repo), aprobador=aprobador, tope_paso=args.tope_paso, max_turnos=args.max_turnos,
                     timeout=args.timeout, correr_pruebas=not args.sin_pruebas, estado=estado, corrida=corrida, raiz_trazas=raiz_trazas,
                     raiz_corridas=raiz_corridas, carpeta_historial=None if args.sin_historial else CARPETA_HISTORIAL,
                     usar_router=not args.sin_router, enfoque=args.enfoque, caso=args.caso, prueba=args.prueba,
                     orquestacion=args.orquestacion, documentos=tuple(args.documento), parametros=args.parametros, parametros_fuente=args.parametros_fuente,
                     raiz_copias=Path(args.raiz_copias) if args.raiz_copias else None)
    except SinAprobar as e:
        describir_faltantes(e.piso, e.faltan)
        return 2
    except ValueError as e:   # un documento repetido, la ficha de parámetros o una copia que caería dentro de la oficina
        print(f"No se puede correr: {e}")
        return 2
    finally:
        if estado:
            estado.close()
    imprimir_tablero(res)
    return 0 if res["estado"] == "aprobada" else 1


def _main_reanudar(args) -> int:
    raiz_trazas = Path(args.raiz_trazas) if args.raiz_trazas else None
    raiz_corridas = Path(args.raiz_corridas) if args.raiz_corridas else None
    try:
        plan = plan_de_reanudacion(args.reanudar, raiz_corridas=raiz_corridas, raiz_trazas=raiz_trazas, completar=args.completar)
    except NoSePuedeReanudar as e:
        print(f"No se puede reanudar: {e}")
        return 2
    if not args.real:
        describir_plan(plan)
        print("\nSin --real no se toca nada (ni la copia ni la traza). Con --real sigue de verdad y gasta del plan solo en lo que falta.")
        return 0
    estado = Estado() if args.por_estado else None
    aprobador = AprobadorFijo(True) if args.auto else (AprobadorEstado(estado, args.reanudar, plan["piso"], espera_max=3600) if estado else AprobadorTerminal())
    try:
        res = reanudar(args.reanudar, completar=args.completar, aprobador=aprobador, raiz_corridas=raiz_corridas, raiz_trazas=raiz_trazas,
                       estado=estado, carpeta_historial=None if args.sin_historial else CARPETA_HISTORIAL, prueba=args.prueba)
    except SinAprobar as e:
        describir_faltantes(e.piso, e.faltan)
        return 2
    except NoSePuedeReanudar as e:
        print(f"No se puede reanudar: {e}")
        return 2
    finally:
        if estado:
            estado.close()
    imprimir_tablero(res)
    return 0 if res["estado"] == "aprobada" else 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
