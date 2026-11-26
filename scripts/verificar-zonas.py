#!/usr/bin/env python3
"""
Verifica que cada herramienta se quede en su zona.

La herramienta se deduce del nombre de la rama:
    gemini/<tema>   -> solo puede tocar 1-gemini/
    claude/<tema>   -> puede tocar 3-claude/, la configuración de Claude de la
                       raíz y la documentación; no 1-gemini/ ni las zonas protegidas
    otra (main, humano/...) -> sin restricción (lo hace una persona)

Uso:
    python scripts/verificar-zonas.py --staged                 (hook de pre-commit)
    python scripts/verificar-zonas.py --base origin/main       (verificación en GitHub, pull request)
    python scripts/verificar-zonas.py --commits ANTES..DESPUES (verificación al subir a main)
    python scripts/verificar-zonas.py --rama gemini/x --archivos a.txt b.txt   (prueba)

Sin dependencias externas. Código neutral: lo usan las dos herramientas y los
candados, por eso vive en scripts/ y es zona protegida.
"""

import argparse
import os
import subprocess
import sys

ZONA_GEMINI = ["1-gemini/"]

ZONA_CLAUDE = [
    "3-claude/",
    ".claude/",
    "CLAUDE.md",
    "NOTAS.md",
    "DECISIONES.md",
    ".mcp.json",
    "ESTRUCTURA.md",
    "estructura.yaml",
    "LEEME.md",
    # Documentación: Claude puede agregar documentos cuando el dueño lo pide.
    "Documentación/",
]

PROTEGIDAS = ["2-contrato/", "scripts/", "reglas/", ".github/", ".githooks/"]


def herramienta_de(rama):
    rama = (rama or "").strip()
    if rama.startswith("gemini/"):
        return "gemini"
    if rama.startswith("claude/"):
        return "claude"
    return None


def herramienta_de_commit(asunto):
    """Al subir directo a main no hay rama que mirar: se deduce del prefijo del commit."""
    asunto = (asunto or "").lstrip().lower()
    if asunto.startswith("[gemini]"):
        return "gemini"
    if asunto.startswith("[claude]"):
        return "claude"
    return None


def violaciones_de_commit(herramienta, archivos):
    """Reglas que valen sin importar la rama de origen.

    Un commit [claude] puede venir de una rama humano/ (que sí toca 2-contrato/,
    scripts/, etc.), así que aquí solo se exige que no entre a 1-gemini/. Las
    zonas protegidas de Claude se siguen vigilando por nombre de rama en los PR.
    """
    malos = []
    for ruta in archivos:
        if herramienta == "gemini" and not esta_en(ruta, ZONA_GEMINI):
            malos.append((ruta, "un commit [gemini] tocó algo fuera de 1-gemini/"))
        elif herramienta == "claude" and esta_en(ruta, ZONA_GEMINI):
            malos.append((ruta, "un commit [claude] tocó 1-gemini/ (es de Gemini)"))
    return malos


def esta_en(ruta, prefijos):
    return any(ruta == p or ruta.startswith(p) for p in prefijos)


def violaciones(herramienta, archivos):
    malos = []
    for ruta in archivos:
        if herramienta == "gemini":
            if not esta_en(ruta, ZONA_GEMINI):
                malos.append((ruta, "fuera de 1-gemini/"))
        elif herramienta == "claude":
            if esta_en(ruta, ZONA_GEMINI):
                malos.append((ruta, "es de Gemini (1-gemini/)"))
            elif esta_en(ruta, PROTEGIDAS):
                malos.append((ruta, "zona protegida: cambia en una rama humano/ con aprobación"))
            elif not esta_en(ruta, ZONA_CLAUDE):
                malos.append((ruta, "fuera de la zona de Claude"))
    return malos


def git(*args):
    r = subprocess.run(["git", *args], capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"git {' '.join(args)} falló:\n{r.stderr.strip()}")
    return r.stdout


def lista(salida):
    return [p for p in salida.split("\0") if p]


def revisar_commits(rango):
    antes, _, despues = rango.partition("..")
    ceros = not antes.strip("0")  # primera subida de una rama: ANTES son solo ceros
    if ceros:
        shas = [despues]
    else:
        shas = [x for x in git("rev-list", "--no-merges", "--reverse", rango).split() if x]
    total, fallos = 0, []
    for sha in shas:
        asunto = git("log", "-1", "--format=%s", sha).strip()
        herramienta = herramienta_de_commit(asunto)
        if herramienta is None:
            continue
        archivos = lista(git("diff-tree", "--no-commit-id", "--name-only", "-r", "-z", "--root", sha))
        total += 1
        for ruta, motivo in violaciones_de_commit(herramienta, archivos):
            fallos.append((sha[:7], asunto, ruta, motivo))
    if not fallos:
        print(f"{len(shas)} commit(s) revisado(s), {total} con prefijo [gemini]/[claude]: ninguno salió de su zona.")
        return 0
    print("ZONA VIOLADA en commits subidos a main:", file=sys.stderr)
    for sha, asunto, ruta, motivo in fallos:
        print(f"  ✗ {sha} {asunto}", file=sys.stderr)
        print(f"      {ruta}  →  {motivo}", file=sys.stderr)
    return 1


def main():
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass

    ap = argparse.ArgumentParser(description="Verifica las zonas de Gemini y Claude")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--staged", action="store_true", help="archivos en el área de preparación")
    g.add_argument("--base", help="rama base a comparar (por ejemplo origin/main)")
    g.add_argument("--commits", help="rango de commits ANTES..DESPUES (subida directa a main)")
    g.add_argument("--archivos", nargs="+", help="lista de archivos (para pruebas)")
    ap.add_argument("--rama", help="nombre de la rama (por defecto, la actual)")
    a = ap.parse_args()

    if a.commits:
        return revisar_commits(a.commits)

    rama = a.rama or os.environ.get("HEAD_REF") or git("rev-parse", "--abbrev-ref", "HEAD").strip()

    if a.staged:
        archivos = lista(git("diff", "--cached", "--name-only", "-z"))
    elif a.base:
        archivos = lista(git("diff", "--name-only", "-z", f"{a.base}...HEAD"))
    else:
        archivos = a.archivos

    herramienta = herramienta_de(rama)
    if herramienta is None:
        print(f"Rama '{rama}': sin restricción de zona (cambio hecho por una persona).")
        return 0

    malos = violaciones(herramienta, archivos)
    if not malos:
        print(f"Rama '{rama}' ({herramienta}): {len(archivos)} archivo(s), todos dentro de su zona.")
        return 0

    print(f"ZONA VIOLADA en la rama '{rama}' ({herramienta}):", file=sys.stderr)
    for ruta, motivo in malos:
        print(f"  ✗ {ruta}  →  {motivo}", file=sys.stderr)
    print(
        "\nCada herramienta trabaja solo en su carpeta. Si el cambio es legítimo, "
        "hazlo en una rama humano/<tema> y que lo apruebe el dueño.",
        file=sys.stderr,
    )
    return 1


if __name__ == "__main__":
    sys.exit(main())
