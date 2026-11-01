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
    python scripts/verificar-zonas.py --base origin/main       (verificación en GitHub)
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
    g.add_argument("--archivos", nargs="+", help="lista de archivos (para pruebas)")
    ap.add_argument("--rama", help="nombre de la rama (por defecto, la actual)")
    a = ap.parse_args()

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
