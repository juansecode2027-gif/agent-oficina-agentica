"""Cola de repositorios: máximo 3 trabajando a la vez (regla del nivel de proyecto).

Vive en SQLite (`estado.py`). Cada operación es una transacción que toma el candado de escritura,
así que varios procesos pueden pedir turno a la vez sin pasarse de 3.
"""
from __future__ import annotations

from estado import Estado, _ahora

MAXIMO_ACTIVOS = 3


class Cola:
    def __init__(self, estado: Estado, maximo: int = MAXIMO_ACTIVOS):
        self.estado = estado
        self.maximo = maximo

    @property
    def espera(self) -> list[str]:
        return [f["repo"] for f in self.estado._filas("SELECT repo FROM cola WHERE estado='espera' ORDER BY id")]

    @property
    def activos(self) -> list[str]:
        return [f["repo"] for f in self.estado._filas("SELECT repo FROM cola WHERE estado='activo' ORDER BY id")]

    def encolar(self, repo: str) -> None:
        with self.estado.tx() as c:
            if c.execute("SELECT 1 FROM cola WHERE repo=? AND estado IN ('espera','activo')", (repo,)).fetchone():
                raise ValueError(f"{repo} ya está en la cola")
            c.execute("INSERT INTO cola(repo, estado, encolado) VALUES(?, 'espera', ?)", (repo, _ahora()))

    def iniciar_siguiente(self) -> str | None:
        """Pasa el primero de la espera a activo, si hay lugar. Devuelve su nombre o None."""
        with self.estado.tx() as c:
            activos = c.execute("SELECT COUNT(*) FROM cola WHERE estado='activo'").fetchone()[0]
            if activos >= self.maximo:
                return None
            fila = c.execute("SELECT id, repo FROM cola WHERE estado='espera' ORDER BY id LIMIT 1").fetchone()
            if fila is None:
                return None
            c.execute("UPDATE cola SET estado='activo', iniciado=? WHERE id=?", (_ahora(), fila["id"]))
            return fila["repo"]

    def terminar(self, repo: str) -> None:
        with self.estado.tx() as c:
            cur = c.execute("UPDATE cola SET estado='terminado', terminado=? WHERE repo=? AND estado='activo'", (_ahora(), repo))
            if cur.rowcount == 0:
                raise ValueError(f"{repo} no está activo")
