"""Corre un piso completo con agentes simulados, sin gastar tokens.

Uso (desde la raíz del repositorio):
    python 3-claude/arnes/motor/simular.py recepcion-triaje            # pide la aprobación en la terminal
    python 3-claude/arnes/motor/simular.py recepcion-triaje --auto     # aprueba sola
    python 3-claude/arnes/motor/simular.py recepcion-triaje --auto --falla-revision 2
    python 3-claude/arnes/motor/simular.py recepcion-triaje --por-estado   # espera la respuesta de estado_cli.py
    python 3-claude/arnes/motor/simular.py marketing-digital --orquestacion libros --auto   # pisos con varios loops

`--falla-revision N` hace que el revisor encuentre un hallazgo que bloquea en sus primeros N
intentos, para ver los loops de corrección y el escalamiento (con N = 3 o más escala).
"""
from __future__ import annotations

import argparse
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from aprobacion import AprobadorEstado, AprobadorFijo, AprobadorTerminal  # noqa: E402
from ejecutor import EjecutorSimulado, Resultado  # noqa: E402
from estado import Estado  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from trazas import RAIZ_CLAUDE, Trazas, leer  # noqa: E402


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("piso", help="identificador del piso, por ejemplo recepcion-triaje")
    ap.add_argument("--orquestacion", help="para pisos con varios loops: usa el grafo <piso>--<orquestacion>.json (por ejemplo libros)")
    ap.add_argument("--auto", action="store_true", help="aprobar sin preguntar")
    ap.add_argument("--falla-revision", type=int, default=0, help="cuántas veces el revisor bloquea antes de aprobar")
    ap.add_argument("--por-estado", action="store_true", help="dejar la aprobación pendiente en SQLite y esperar a que otro canal la responda (60 s)")
    ap.add_argument("--db", help="ruta de la base SQLite (por defecto 3-claude/db/sistema.sqlite)")
    ap.add_argument("--corrida", help="id de la corrida (por defecto, piso + fecha y hora)")
    args = ap.parse_args(argv)

    nombre = f"{args.piso}--{args.orquestacion}" if args.orquestacion else args.piso
    grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / f"{nombre}.json")
    perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / args.piso / "agentes")

    guion = {}
    revisor = next((p for p in grafo["pasos"] if p.get("corrige")), None)
    if revisor:
        for intento in range(1, args.falla_revision + 1):
            guion[(revisor["id"], intento)] = Resultado(
                tokens_entrada=300, tokens_salida=200, resumen="[simulado] hallazgo que bloquea",
                hallazgos=[{"gravedad": "bloquea", "responsable": revisor["corrige"].get("por_defecto") and next(iter(revisor["corrige"]["vuelve"]))}])

    corrida = args.corrida or f"{nombre}-{datetime.now():%Y%m%d-%H%M%S}"
    estado = Estado(Path(args.db) if args.db else None)
    if args.por_estado:
        aprobador = AprobadorEstado(estado, corrida, args.piso, espera_max=60)
        print(f"Esperando aprobación. Respóndela con: python -I 3-claude/arnes/motor/estado_cli.py responder <id> si --desde centro")
    else:
        aprobador = AprobadorFijo(True) if args.auto else AprobadorTerminal()
    motor = Motor(grafo, perfiles, EjecutorSimulado(guion), Trazas.de_grafo(grafo, corrida), aprobador,
                  archivo_pausa=RAIZ_CLAUDE / "arnes" / "estado-local" / "PAUSA")
    r = motor.correr(repo="repositorio-de-ejemplo")
    estado.indexar(corrida)
    estado.close()

    print(f"\nCorrida {r.corrida}: {r.estado.upper()} · vueltas {r.vueltas} · tokens {r.tokens:,}".replace(",", "."))
    for e in leer(corrida):
        extra = " ".join(f"{k}={e[k]}" for k in ("paso", "agente", "intento", "vuelta", "aprobada", "desde", "estado") if k in e)
        print(f"  {e['seq']:>2}  {e['tipo']:<22} {extra}")
    return 0 if r.estado == "aprobada" else 1


if __name__ == "__main__":
    raise SystemExit(main())
