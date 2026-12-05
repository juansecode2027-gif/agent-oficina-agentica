"""Busca el entorno de Python que sabe usar la tarjeta gráfica, para que el buscador arranque en él solo.

El Python de siempre puede tener un PyTorch que solo usa el procesador. El entorno con tarjeta vive fuera del
repositorio (por defecto `~/rag-gpu-venv`; se cambia con la variable RAG_PYTHON_GPU). Si no existe, no ve la tarjeta
o Windows bloquea sus archivos, se sigue con el Python de siempre: el buscador nunca se queda sin arrancar.
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

YA_CAMBIADO = "RAG_TARJETA_PROBADA"  # evita relanzar en cadena
PRUEBA = "import sys, torch, sentence_transformers; sys.exit(0 if torch.cuda.is_available() else 3)"


def ruta_python_gpu(entorno=None) -> Path:
    entorno = os.environ if entorno is None else entorno
    if entorno.get("RAG_PYTHON_GPU"):
        return Path(entorno["RAG_PYTHON_GPU"])
    return Path.home() / "rag-gpu-venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def python_con_tarjeta(entorno=None, actual: str | None = None, correr=subprocess.run) -> Path | None:
    """El Python al que conviene cambiarse, o None si hay que seguir con el actual."""
    entorno = os.environ if entorno is None else entorno
    if entorno.get(YA_CAMBIADO):
        return None
    ruta = ruta_python_gpu(entorno)
    if not ruta.is_file() or ruta.resolve() == Path(actual or sys.executable).resolve():
        return None
    try:
        r = correr([str(ruta), "-I", "-c", PRUEBA], capture_output=True, timeout=180)
    except (OSError, subprocess.SubprocessError):
        r = None
    if r is None or r.returncode != 0:
        print("aviso: el entorno de la tarjeta gráfica no respondió; sigo con el Python de siempre, sin reordenar", flush=True)
        return None
    return ruta


def relanzar(ruta: Path, guion: str, argumentos: list[str]) -> int:
    """Corre el guion con el otro Python y espera. Ctrl+C lo recibe el hijo, que cierra en orden."""
    hijo = subprocess.Popen([str(ruta), "-I", guion, *argumentos], env={**os.environ, YA_CAMBIADO: "1"})
    while True:
        try:
            return hijo.wait()
        except KeyboardInterrupt:
            continue
