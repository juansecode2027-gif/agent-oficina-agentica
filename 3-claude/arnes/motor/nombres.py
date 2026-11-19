"""La única tabla de nombres visibles de los departamentos y de los edificios (decisión A78).

Vive en `3-claude/departamentos/nombres.json`. El dashboard, las tablas de modelos, el panel de agentes y el Archivador la leen:
nadie escribe un nombre a mano. Los identificadores (`ai-engineering`, `devops-cloud`…) no cambian nunca; solo el texto que se ve.

No llama a Claude. Solo biblioteca estándar.
"""
from __future__ import annotations

import json
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
RUTA = RAIZ_CLAUDE / "departamentos" / "nombres.json"


def cargar(ruta: Path | None = None) -> dict:
    return json.loads(Path(ruta or RUTA).read_text(encoding="utf-8"))


def oficinas(ruta: Path | None = None) -> dict[str, dict]:
    """Por id de piso: {"nombre", "boton", "edificio": {"id", "nombre"}}, en el orden de la tabla."""
    out: dict[str, dict] = {}
    for e in cargar(ruta)["edificios"]:
        for o in e["oficinas"]:
            out[o["id"]] = {"nombre": o["nombre"], "boton": o.get("boton") or "AGENTES " + o["nombre"].upper(),
                            "edificio": {"id": e["id"], "nombre": e["nombre"]}}
    return out


def edificios(ruta: Path | None = None) -> dict[str, str]:
    """Por id de edificio, su nombre visible."""
    return {e["id"]: e["nombre"] for e in cargar(ruta)["edificios"]}


def orden_torre(ruta: Path | None = None) -> list[str]:
    """Los departamentos en el orden del contrato del dashboard (A59)."""
    return list(cargar(ruta)["orden_torre"])


def _provisional(piso: str) -> str:
    return piso.replace("-", " ").title()


def nombre_de(piso: str, ruta: Path | None = None) -> str:
    """El nombre visible del piso. Si la tabla no lo conoce, el id en forma legible (así un piso nuevo no rompe nada, pero se nota que falta)."""
    o = oficinas(ruta).get(piso)
    return o["nombre"] if o else _provisional(piso)


def boton_de(piso: str, ruta: Path | None = None) -> str:
    o = oficinas(ruta).get(piso)
    return o["boton"] if o else "AGENTES " + piso.replace("-", " ").upper()
