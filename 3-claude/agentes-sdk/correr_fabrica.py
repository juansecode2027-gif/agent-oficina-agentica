"""Lanzador de la fábrica de agentes por terminal (el primer canal, decisión A43).

Corre un piso completo con Claude Code de verdad, con el plan de Juanse, todo en la máquina local:
  1. crea una copia de trabajo del repositorio (rama propia `corrida/<id>`): los agentes nunca tocan el original;
  2. corre el grafo del piso con el motor, mostrando cada paso en vivo;
  3. pide tus aprobaciones por la terminal (las preguntas del piso y la aprobación final);
  4. al terminar, califica la corrida contra los criterios de éxito y deja anotadas las solicitudes pendientes.

Gasta del plan, por eso `--real` es obligatorio: sin él solo muestra lo que haría.

    python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo-de-prueba          # muestra el plan
    python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo-de-prueba --real   # corre de verdad
    python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo "Mejora ..." --real
"""
from __future__ import annotations

import argparse
import os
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

from aprobacion import AprobadorEstado, AprobadorFijo, AprobadorTerminal  # noqa: E402
from copia import crear_copia  # noqa: E402
from ejecutor_claude_code import EjecutorClaudeCode, descubrir_claude, enfoques_disponibles  # noqa: E402
from estado import Estado  # noqa: E402
from historial import CARPETA_HISTORIAL, exportar as exportar_historial  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from router import cargar_router  # noqa: E402
from permisos import cargar_catalogo, cargar_permisos  # noqa: E402
from topes import tope_por_trabajo  # noqa: E402
from trazas import Trazas, leer  # noqa: E402

TOPE_PASO = 120_000      # tokens nuevos por paso (decisión A43); el tope por trabajo no cambia: (agentes + 6) × 40.000
MAX_TURNOS = 30          # vueltas de ReAct por paso; la prueba de humo, que no hace nada difícil, usó 5
PRUEBAS_DE_LA_COPIA = ("3-claude/arnes/motor/pruebas", "3-claude/agentes-sdk/pruebas", "3-claude/memoria/pruebas", "3-claude/rag/pruebas")
ENCARGO_DE_PRUEBA = (
    "Mejora el RAG de la oficina (`3-claude/rag/`) para que acierte las 6 preguntas que hoy falla de su golden set "
    "(q01, q11, q12, q18, q27 y q29) sin bajar el ahorro de tokens del 80 %. Cambia una sola perilla por ciclo y mide antes y después "
    "con la misma prueba (`indicadores.py`, corpus `biblioteca-oficina`). Meta: hit rate de 0,81 a 0,90 o más.")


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


def correr(piso: str, encargo: str, *, repo: Path = RAIZ_REPO, claude_exe: str | None = None, aprobador=None, tope_paso: int = TOPE_PASO,
           max_turnos: int = MAX_TURNOS, timeout: int = 1200, corrida: str | None = None, raiz_corridas: Path | None = None,
           raiz_trazas: Path | None = None, carpeta_solicitudes: Path | None = None, correr_pruebas: bool = True, runner=subprocess.run,
           salida=print, estado: Estado | None = None, sembrar: tuple[str, ...] = ("3-claude/db/rag.sqlite",),
           carpeta_historial: Path | None = None, usar_router: bool = True, reglas_router: Path | None = None, enfoque: str | None = None,
           caso: str | None = None) -> dict:
    perfiles = {k: replace(v, tope_tokens_por_llamada=tope_paso) for k, v in cargar_perfiles(RAIZ_CLAUDE / "departamentos" / piso / "agentes").items()}
    grafo = next(g for g in (cargar_grafo(f) for f in sorted((RAIZ_CLAUDE / "arnes" / "grafo").glob("*.json"))) if g["piso"] == piso and g["id"] == piso)
    corrida = corrida or f"fab-{piso}-{datetime.now():%Y%m%d-%H%M%S}"
    base = (raiz_corridas or raiz_corridas_por_defecto()) / corrida
    copia = crear_copia(repo, base / "copia", f"corrida/{corrida}", sembrar=sembrar)
    docs = base / "documentos"
    salida(f"Copia de trabajo: {copia.ruta}\nRama: {copia.rama}\nDocumentos de los agentes: {docs}\n")
    real = EjecutorClaudeCode(claude_exe=claude_exe or descubrir_claude(), piso=piso, perfiles=perfiles, permisos=cargar_permisos(piso),
                              catalogo=cargar_catalogo(), copia=copia, docs=docs, encargo=encargo, grafo=grafo, timeout=timeout, runner=runner,
                              max_turnos=max_turnos, enfoque=enfoque, pruebas=correr_pruebas_de_la_copia if correr_pruebas else None)
    trazas = Trazas.de_grafo(grafo, corrida, raiz_trazas)
    router = cargar_router(piso, set(perfiles), reglas_router, carpeta_historial) if usar_router else None
    if router and router.freno_motivo:
        salida(f"⚠ Router frenado: vuelve a sombra por esto: {router.freno_motivo}. Para activarlo de nuevo hay que cambiar reglas-router.json con tu aprobación.\n")
    if router:
        salida(f"Router: modo {router.modo}" + (" (decide y anota; los agentes siguen con el modelo de su ficha)" if router.modo == "sombra" else "") + "\n")
    motor = Motor(grafo, perfiles, ConProgreso(real, salida), trazas, aprobador or AprobadorTerminal(),
                  archivo_pausa=RAIZ_CLAUDE / "arnes" / "estado-local" / "PAUSA",
                  carpeta_solicitudes=carpeta_solicitudes if carpeta_solicitudes is not None else RAIZ_CLAUDE / "catalogo-herramientas" / "solicitudes",
                  router=router)
    try:
        r = motor.correr(repo=Path(repo).name, caso=caso)
    finally:
        if estado:
            estado.indexar(corrida)
    pruebas = correr_pruebas_de_la_copia(copia.ruta) if correr_pruebas else None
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
            "documentos": str(docs), "tablero": tablero, "eventos": eventos, "detalle": r.detalle, "historial": historial}


def imprimir_tablero(res: dict, salida=print) -> None:
    salida(f"\nCorrida {res['corrida']}: {res['estado'].upper()} · vueltas {res['vueltas']} · tokens {miles(res['tokens'])}")
    for t in res["tablero"]:
        marca = "✅" if t["ok"] else ("❌" if t["ok"] is False else "➖")
        salida(f"  {marca} {t['criterio']}: {t['valor']} (meta {t['meta']})")
    salida("  ➖ Hit rate del RAG en el encargo de prueba: lo mide el Evaluador con `medir-rag` (meta ≥ 0,90 sin bajar el ahorro del 80 %)")
    pendientes = [e for e in res["eventos"] if e["tipo"] in ("solicitudes_registradas", "preguntas_sin_mostrar", "preguntas_en_aprobacion")]
    for e in pendientes:
        salida(f"  ⚠ {e['tipo'].replace('_', ' ')}: {e.get('cantidad', '')}")
    salida(f"\nEl trabajo quedó en la rama `{res['rama']}`, copia en {res['copia']}.\n"
           "Para integrarlo hay que revisarla y unirla a mano (integración automática: concepto 21 del checklist, pendiente).")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("piso", help="identificador del piso, por ejemplo ai-engineering")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--encargo", help="qué construir o mejorar, en palabras simples")
    g.add_argument("--encargo-archivo", help="un archivo .md con el encargo")
    g.add_argument("--encargo-de-prueba", action="store_true", help="el encargo de la primera prueba: las 6 preguntas que falla el RAG")
    ap.add_argument("--real", action="store_true", help="llama a Claude Code de verdad (gasta del plan)")
    ap.add_argument("--auto", action="store_true", help="aprueba sin preguntar (solo para pruebas)")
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
    ap.add_argument("--permitir-temporal", action="store_true", help="correr aunque las trazas o las corridas queden en la carpeta temporal (se pueden perder)")
    args = ap.parse_args(argv)

    encargo = ENCARGO_DE_PRUEBA if args.encargo_de_prueba else (Path(args.encargo_archivo).read_text(encoding="utf-8") if args.encargo_archivo else args.encargo)
    try:
        perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / args.piso / "agentes")
        grafo = next(g for g in (cargar_grafo(f) for f in sorted((RAIZ_CLAUDE / "arnes" / "grafo").glob("*.json"))) if g["piso"] == args.piso and g["id"] == args.piso)
        permisos = cargar_permisos(args.piso)
    except (FileNotFoundError, StopIteration):
        print(f"El piso «{args.piso}» no tiene agentes, grafo o permisos escritos todavía: no se puede correr.")
        return 2
    if args.enfoque and args.enfoque not in enfoques_disponibles(args.piso):
        print(f"El enfoque «{args.enfoque}» no existe en {args.piso}. Hay: {', '.join(enfoques_disponibles(args.piso)) or 'ninguno'}.")
        return 2
    agentes = {p["agente"] for p in grafo["pasos"] if p.get("agente")}
    print(f"Piso {args.piso}: {len(agentes)} agentes, {len(grafo['pasos'])} pasos. Tope por paso {miles(args.tope_paso)} tokens, {args.max_turnos} turnos; "
          f"por trabajo {miles(tope_por_trabajo(len(agentes)))} tokens.")
    print(f"\nEncargo:\n{encargo}\n")
    if not args.real:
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
    estado = Estado() if args.por_estado else None
    corrida = f"fab-{args.piso}-{datetime.now():%Y%m%d-%H%M%S}"   # se fija aquí porque la aprobación por estado necesita conocerlo
    aprobador = AprobadorFijo(True) if args.auto else (AprobadorEstado(estado, corrida, args.piso, espera_max=3600) if estado else AprobadorTerminal())
    try:
        res = correr(args.piso, encargo, repo=Path(args.repo), aprobador=aprobador, tope_paso=args.tope_paso, max_turnos=args.max_turnos,
                     timeout=args.timeout, correr_pruebas=not args.sin_pruebas, estado=estado, corrida=corrida, raiz_trazas=raiz_trazas,
                     raiz_corridas=raiz_corridas, carpeta_historial=None if args.sin_historial else CARPETA_HISTORIAL,
                     usar_router=not args.sin_router, enfoque=args.enfoque, caso=args.caso)
    finally:
        if estado:
            estado.close()
    imprimir_tablero(res)
    return 0 if res["estado"] == "aprobada" else 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
