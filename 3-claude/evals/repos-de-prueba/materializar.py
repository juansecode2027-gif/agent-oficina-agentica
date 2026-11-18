"""Crea un repositorio de Git NUEVO, fuera de este, a partir de un repositorio ficticio de prueba (decisión A70).

Por qué existe: `correr_fabrica.py` hace su copia de trabajo sobre un repositorio de Git completo. Si se le diera una subcarpeta de
este repositorio, los agentes verían toda la oficina. Aquí se guardan los archivos de cada repositorio ficticio y este script los
convierte, cuando hace falta, en un repositorio aparte con **un solo commit reproducible** (autor, fecha y saltos de línea fijos):
el mismo repositorio ficticio da el mismo commit en cualquier computador, y ese commit es el punto de partida de un caso.

No instala nada ni llama a Claude. Se niega a crear el repositorio dentro de este (los agentes nunca deben trabajar en la oficina).

    python -I 3-claude/evals/repos-de-prueba/materializar.py --listar
    python -I 3-claude/evals/repos-de-prueba/materializar.py frontend-ux/f01 --destino D:/pruebas/f01
"""
from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ_REPO = AQUI.parents[2]
FECHA_FIJA = "2026-01-01T00:00:00+00:00"
IGNORAR = {"node_modules", "dist", ".git", "__pycache__"}
NO_SON_REPOSITORIOS = {"pruebas"}


class MaterializarError(RuntimeError):
    pass


def listar(raiz: Path = AQUI) -> list[str]:
    """Los repositorios ficticios disponibles, como `piso/caso`."""
    return sorted(f"{piso.name}/{caso.name}" for piso in raiz.iterdir() if piso.is_dir() and piso.name not in NO_SON_REPOSITORIOS and not piso.name.startswith((".", "_"))
                  for caso in piso.iterdir() if caso.is_dir() and not caso.name.startswith((".", "_")))


def _git(carpeta: Path, *args: str, env: dict | None = None) -> str:
    r = subprocess.run(["git", "-C", str(carpeta), "-c", "commit.gpgsign=false", *args], capture_output=True, text=True, encoding="utf-8",
                       env={**os.environ, **env} if env else None)
    if r.returncode != 0:
        raise MaterializarError(f"git {' '.join(args)} falló: {(r.stderr or r.stdout).strip()}")
    return r.stdout.strip()


def materializar(fixture: Path, destino: Path, raiz_repo: Path = RAIZ_REPO) -> str:
    """Copia `fixture` a `destino`, lo vuelve un repositorio de Git con un commit fijo y responde el hash de ese commit."""
    fixture, destino = Path(fixture), Path(destino).resolve()
    if not fixture.is_dir():
        raise MaterializarError(f"no existe el repositorio ficticio {fixture}")
    try:
        destino.relative_to(Path(raiz_repo).resolve())
    except ValueError:
        pass
    else:
        raise MaterializarError("el destino queda dentro del repositorio de la oficina: elige una carpeta fuera de él (los agentes no deben trabajar aquí)")
    if destino.exists() and any(destino.iterdir()):
        raise MaterializarError(f"el destino ya tiene contenido: {destino}")
    destino.mkdir(parents=True, exist_ok=True)
    for origen in sorted(fixture.rglob("*")):
        relativa = origen.relative_to(fixture)
        if any(parte in IGNORAR for parte in relativa.parts):
            continue
        salida = destino / relativa
        if origen.is_dir():
            salida.mkdir(parents=True, exist_ok=True)
            continue
        datos = origen.read_bytes()
        if b"\0" not in datos:   # texto: saltos de línea fijos, para que el commit no dependa de cómo Git bajó los archivos
            datos = datos.replace(b"\r\n", b"\n")
        salida.parent.mkdir(parents=True, exist_ok=True)
        salida.write_bytes(datos)
    fechas = {"GIT_AUTHOR_DATE": FECHA_FIJA, "GIT_COMMITTER_DATE": FECHA_FIJA}
    _git(destino, "init", "-q", "-b", "main")
    for clave, valor in (("core.autocrlf", "false"), ("user.name", "Oficina evals"), ("user.email", "evals@oficina.local")):
        _git(destino, "config", clave, valor)
    _git(destino, "add", "-A")
    _git(destino, "commit", "-q", "-m", f"Repositorio ficticio de prueba {fixture.parent.name}/{fixture.name}", env=fechas)
    return _git(destino, "rev-parse", "HEAD")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("fixture", nargs="?", help="repositorio ficticio, como piso/caso (por ejemplo frontend-ux/f01)")
    ap.add_argument("--destino", help="carpeta nueva, fuera de este repositorio, donde se crea el repositorio de Git")
    ap.add_argument("--listar", action="store_true", help="muestra los repositorios ficticios disponibles")
    a = ap.parse_args(argv)
    if a.listar or not a.fixture:
        print("Repositorios ficticios de prueba:")
        for f in listar():
            print(f"  {f}")
        return 0
    if not a.destino:
        ap.error("falta --destino")
    try:
        commit = materializar(AQUI / a.fixture, Path(a.destino))
    except MaterializarError as e:
        print(f"No se pudo: {e}")
        return 2
    caso = a.fixture.split("/")[-1]
    print(f"Repositorio ficticio creado en {Path(a.destino).resolve()}\nCommit de partida: {commit}\n\n"
          f"Para correr el caso (gasta del plan, pide el visto bueno de Juanse):\n"
          f"  python -I 3-claude/agentes-sdk/correr_fabrica.py {a.fixture.split('/')[0]} --repo {Path(a.destino).resolve()} --caso {caso} --encargo-archivo <encargo> --real")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
