"""Copia de trabajo por corrida: los agentes nunca tocan el repositorio original.

Cada corrida trabaja en un `git worktree` aparte, sobre una rama propia. Lo que los agentes cambian queda
ahí; Juanse lo revisa y solo entonces se integra. Este módulo no llama a Claude.

Se recuerda el commit de partida (`base`): así se ve todo lo que cambió aunque un agente haga `git commit`
dentro de la copia (un `git status` solo lo daría por limpio).
"""
from __future__ import annotations

import shutil
import subprocess
from dataclasses import dataclass
from pathlib import Path


class CopiaError(RuntimeError):
    pass


@dataclass(frozen=True)
class Copia:
    ruta: Path        # carpeta de la copia (el directorio de trabajo de los agentes)
    repo: Path        # repositorio original
    rama: str
    base: str         # sha del commit del que parte la copia


def _git(carpeta: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess:
    r = subprocess.run(["git", "-C", str(carpeta), *args], capture_output=True, text=True, encoding="utf-8")
    if check and r.returncode != 0:
        raise CopiaError(f"git {' '.join(args)} falló: {(r.stderr or r.stdout).strip()}")
    return r


def crear_copia(repo: Path, destino: Path, rama: str, base: str = "HEAD", sembrar: tuple[str, ...] = ()) -> Copia:
    """Crea la copia en `destino` desde `base`. `sembrar` copia archivos que Git ignora (por ejemplo el índice
    del RAG) para que los agentes puedan usarlos; nunca sembrar algo que Git no ignore."""
    repo, destino = Path(repo).resolve(), Path(destino).resolve()
    if destino.exists():
        raise CopiaError(f"la copia ya existe: {destino}")
    sha = _git(repo, "rev-parse", base).stdout.strip()
    _git(repo, "worktree", "add", "-q", "-b", rama, str(destino), sha)
    for rel in sembrar:
        origen = repo / rel
        if origen.is_file():
            salida = destino / rel
            salida.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(origen, salida)
    return Copia(destino, repo, rama, sha)


def _partir_z(salida: str) -> list[str]:
    return [x for x in salida.split("\0") if x]


def cambios(copia: Copia) -> list[tuple[str, str]]:
    """Todo lo que cambió desde la base: [(estado, ruta)] con estado A, M, D o ?? y rutas con `/`.
    Incluye lo ya guardado con commit dentro de la copia y los archivos nuevos sin seguimiento."""
    out: list[tuple[str, str]] = []
    partes = _partir_z(_git(copia.ruta, "diff", "--name-status", "-z", copia.base).stdout)
    i = 0
    while i < len(partes):
        estado = partes[i][0]
        if estado in ("R", "C"):  # renombrado o copiado: dos rutas, la vieja y la nueva
            out.append(("D" if estado == "R" else "A", partes[i + 1]))
            out.append(("A", partes[i + 2]))
            i += 3
        else:
            out.append((estado, partes[i + 1]))
            i += 2
    for ruta in _partir_z(_git(copia.ruta, "ls-files", "--others", "--exclude-standard", "-z").stdout):
        out.append(("??", ruta))
    vistos, unicos = set(), []
    for e, r in out:
        r = r.replace("\\", "/")
        if r not in vistos:
            vistos.add(r)
            unicos.append((e, r))
    return unicos


def revertir(copia: Copia, rutas: list[str]) -> list[str]:
    """Devuelve esas rutas a como estaban en la base (borra las nuevas). Responde las que revirtió."""
    hechas = []
    for ruta in rutas:
        en_base = _git(copia.ruta, "cat-file", "-e", f"{copia.base}:{ruta}", check=False).returncode == 0
        if en_base:
            _git(copia.ruta, "checkout", copia.base, "--", ruta)
        else:
            _git(copia.ruta, "rm", "-f", "-q", "--cached", "--ignore-unmatch", "--", ruta, check=False)
            (copia.ruta / ruta).unlink(missing_ok=True)
        hechas.append(ruta)
    return hechas


def retirar_copia(copia: Copia, borrar_rama: bool = False) -> None:
    """Quita la copia. La rama queda a menos que se pida borrarla (el trabajo aprobado vive en ella)."""
    _git(copia.repo, "worktree", "remove", "--force", str(copia.ruta), check=False)
    if borrar_rama:
        _git(copia.repo, "branch", "-D", copia.rama, check=False)
