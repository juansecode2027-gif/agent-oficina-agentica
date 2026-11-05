"""Consola del estado: ver y responder aprobaciones, ver la cola e indexar y consultar trazas.

Uso (desde la raíz del repositorio):
    python -I 3-claude/arnes/motor/estado_cli.py pendientes [--piso frontend-ux]
    python -I 3-claude/arnes/motor/estado_cli.py responder 1 si --desde terminal
    python -I 3-claude/arnes/motor/estado_cli.py responder 1 no --desde oficina --piso frontend-ux
    python -I 3-claude/arnes/motor/estado_cli.py cola
    python -I 3-claude/arnes/motor/estado_cli.py indexar [corrida]     # sin corrida: reconstruye todo
    python -I 3-claude/arnes/motor/estado_cli.py consultas

`--piso` hace de «oficina»: solo ve y responde lo de ese piso. Sin `--piso` es el Centro de operaciones
(o la terminal): ve y responde todo.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from cola import Cola  # noqa: E402
from estado import Estado  # noqa: E402


def _tabla(filas: list[dict], vacio: str) -> None:
    if not filas:
        print(vacio)
        return
    cols = list(filas[0])
    ancho = {c: max(len(c), *(len(str(f[c])) for f in filas)) for c in cols}
    print("  ".join(c.ljust(ancho[c]) for c in cols))
    for f in filas:
        print("  ".join(str(f[c]).ljust(ancho[c]) for c in cols))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--db", help="ruta de la base (por defecto 3-claude/db/sistema.sqlite)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("pendientes"); p.add_argument("--piso")
    r = sub.add_parser("responder"); r.add_argument("id", type=int); r.add_argument("respuesta", choices=["si", "no"])
    r.add_argument("--desde", choices=["terminal", "oficina", "centro"], default="terminal"); r.add_argument("--piso")
    sub.add_parser("cola")
    i = sub.add_parser("indexar"); i.add_argument("corrida", nargs="?")
    sub.add_parser("consultas")
    a = ap.parse_args(argv)

    est = Estado(Path(a.db) if a.db else None)
    try:
        if a.cmd == "pendientes":
            _tabla([{k: f[k] for k in ("id", "piso", "etiqueta", "corrida", "pedida")} for f in est.pendientes(a.piso)], "No hay aprobaciones pendientes.")
        elif a.cmd == "responder":
            try:
                gano = est.responder(a.id, a.respuesta == "si", a.desde, a.piso)
            except (PermissionError, KeyError, ValueError) as e:
                print(f"No se pudo: {e}")
                return 2
            print("Respuesta registrada." if gano else "Ya la habían respondido: esta respuesta no cuenta.")
        elif a.cmd == "cola":
            c = Cola(est)
            print("Activos:", ", ".join(c.activos) or "ninguno")
            print("En espera:", ", ".join(c.espera) or "ninguno")
        elif a.cmd == "indexar":
            n = est.indexar(a.corrida) if a.corrida else est.reconstruir_indice()
            print(f"{n} eventos en el índice.")
        elif a.cmd == "consultas":
            print("\nTokens por piso"); _tabla(est.tokens_por_piso(), "Sin datos: indexa una corrida primero.")
            print("\nTokens por agente"); _tabla(est.tokens_por_agente(), "Sin datos.")
            print("\nCorrecciones por responsable"); _tabla(est.correcciones_por_responsable(), "Sin correcciones.")
            print("\nCorridas por estado"); _tabla(est.corridas_por_estado(), "Sin datos.")
    finally:
        est.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
