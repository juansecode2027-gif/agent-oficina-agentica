#!/usr/bin/env python3
"""
Busca claves o contraseñas que se hayan colado en los archivos del repositorio.

Regla del proyecto: ninguna clave va en documentos ni en código. Este escáner
revisa solo los archivos que git sigue y NUNCA imprime el valor encontrado:
muestra archivo, línea y tipo de hallazgo, para no filtrar la clave en los
registros de GitHub.

Uso:
    python scripts/buscar-claves.py            (todos los archivos que git sigue)

Falsos positivos: si una línea es un ejemplo inofensivo, se marca con el texto
`claves:ok` en la misma línea (con una explicación al lado).

Sin dependencias externas. Código neutral: vive en scripts/ (zona protegida).
"""

import hashlib
import os
import re
import subprocess
import sys

PATRONES = [
    ("clave de Anthropic", re.compile(r"sk-ant-[A-Za-z0-9_\-]{20,}")),
    ("clave tipo OpenAI", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_\-]{32,}")),
    ("clave de GitHub", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{30,}")),
    ("token fino de GitHub", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{40,}")),
    ("clave de AWS", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("clave de Google", re.compile(r"\bAIza[0-9A-Za-z_\-]{35}\b")),
    ("token de Slack", re.compile(r"\bxox[abprs]-[A-Za-z0-9\-]{20,}")),
    ("clave privada", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----")),
    (
        "clave de Supabase (JWT de servicio)",
        re.compile(r"\beyJ[A-Za-z0-9_\-]{20,}\.eyJ[A-Za-z0-9_\-]{20,}\.[A-Za-z0-9_\-]{20,}"),
    ),
    (
        "asignación de secreto con valor",
        re.compile(
            r"""(?ix)
            \b(?:api[_-]?key|secret|passw(?:or)?d|token|access[_-]?key)\w*
            ["']?\s*[:=]\s*
            ["'][A-Za-z0-9/+_\-]{24,}["']
            """
        ),
    ),
]

# Datos de prueba falsos conocidos (los tests del propio proyecto los usan para
# comprobar que los filtros de secretos funcionan). Se identifican por la huella
# SHA-256 (16 primeros caracteres) del texto hallado, no por ruta ni línea: así
# una clave real nueva en el mismo archivo SÍ se detecta, y el valor no se guarda.
HUELLAS_DE_PRUEBA = {
    "63c90ab800e5dbc1",  # SECRETO de los tests de comprobaciones, historial y Recepción
    "82be8a4d9cdebab7",  # llave falsa del test de troceo del RAG
    "6acf4b4dc3ad570d",  # relleno «live-sample…» de la plantilla de formularios de Gemini; aprobado por Juanse el 2026-11-24
}

EXTENSIONES_BINARIAS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".pdf", ".woff", ".woff2",
    ".ttf", ".otf", ".glb", ".gltf", ".mp4", ".mp3", ".zip", ".db", ".sqlite",
}
TAMANO_MAXIMO = 2_000_000  # bytes; más grande que esto no es texto de configuración
IGNORAR_RUTAS = ("package-lock.json",)  # hashes de integridad, no son claves


def archivos_seguidos():
    r = subprocess.run(["git", "ls-files", "-z"], capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"git ls-files falló: {r.stderr.strip()}")
    return [p for p in r.stdout.split("\0") if p]


def main():
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass

    hallazgos = []
    revisados = 0
    for ruta in archivos_seguidos():
        if os.path.splitext(ruta)[1].lower() in EXTENSIONES_BINARIAS:
            continue
        if os.path.basename(ruta) in IGNORAR_RUTAS or not os.path.isfile(ruta):
            continue
        if os.path.getsize(ruta) > TAMANO_MAXIMO:
            continue
        try:
            with open(ruta, encoding="utf-8", errors="strict") as f:
                lineas = f.read().splitlines()
        except (UnicodeDecodeError, OSError):
            continue
        revisados += 1
        for n, linea in enumerate(lineas, 1):
            if "claves:ok" in linea:
                continue
            for nombre, patron in PATRONES:
                m = patron.search(linea)
                if m:
                    huella = hashlib.sha256(m.group(0).encode("utf-8")).hexdigest()[:16]
                    if huella in HUELLAS_DE_PRUEBA:
                        break
                    hallazgos.append((ruta, n, nombre, huella))
                    break

    if not hallazgos:
        print(f"{revisados} archivo(s) revisado(s): no se encontró ninguna clave.")
        return 0

    print("POSIBLES CLAVES en el repositorio (el valor no se muestra):", file=sys.stderr)
    for ruta, n, nombre, huella in hallazgos:
        print(f"  ✗ {ruta}:{n}  →  {nombre}  (huella {huella})", file=sys.stderr)
    print(
        "\nSi es una clave real: revócala en su servicio ANTES de borrarla del repositorio "
        "(el historial de git la conserva). Si es un ejemplo inofensivo, agrega `claves:ok` "
        "en esa línea con el motivo.",
        file=sys.stderr,
    )
    return 1


if __name__ == "__main__":
    sys.exit(main())
