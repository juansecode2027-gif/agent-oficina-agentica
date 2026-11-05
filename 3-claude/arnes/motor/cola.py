"""Cola de repositorios: máximo 3 trabajando a la vez (regla del nivel de proyecto).

Estado en un archivo local que Git ignora (`3-claude/arnes/estado-local/cola.json`).
Pensada para un solo proceso; si algún día corren varios a la vez, el estado pasa a una
base de datos (hoy `db/` queda vacía a propósito).
"""
from __future__ import annotations

import json
from pathlib import Path

MAXIMO_ACTIVOS = 3
RAIZ_ESTADO = Path(__file__).resolve().parents[1] / "estado-local"


class Cola:
    def __init__(self, archivo: Path | None = None, maximo: int = MAXIMO_ACTIVOS):
        self.archivo = Path(archivo or RAIZ_ESTADO / "cola.json")
        self.maximo = maximo
        self.archivo.parent.mkdir(parents=True, exist_ok=True)
        self._estado = {"espera": [], "activos": []}
        if self.archivo.exists():
            self._estado = json.loads(self.archivo.read_text(encoding="utf-8"))

    def _guardar(self) -> None:
        self.archivo.write_text(json.dumps(self._estado, ensure_ascii=False, indent=2), encoding="utf-8")

    @property
    def espera(self) -> list[str]:
        return list(self._estado["espera"])

    @property
    def activos(self) -> list[str]:
        return list(self._estado["activos"])

    def encolar(self, repo: str) -> None:
        if repo in self._estado["espera"] or repo in self._estado["activos"]:
            raise ValueError(f"{repo} ya está en la cola")
        self._estado["espera"].append(repo)
        self._guardar()

    def iniciar_siguiente(self) -> str | None:
        """Pasa el primero de la espera a activo, si hay lugar. Devuelve su nombre o None."""
        if len(self._estado["activos"]) >= self.maximo or not self._estado["espera"]:
            return None
        repo = self._estado["espera"].pop(0)
        self._estado["activos"].append(repo)
        self._guardar()
        return repo

    def terminar(self, repo: str) -> None:
        if repo not in self._estado["activos"]:
            raise ValueError(f"{repo} no está activo")
        self._estado["activos"].remove(repo)
        self._guardar()
