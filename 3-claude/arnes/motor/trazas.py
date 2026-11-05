"""Registro de trazas: memoria episódica del proyecto (hangar de Memoria).

Tres capas (decisión de la sesión del 2026-11-04):
  crudas   -> una línea JSON por evento, solo se agrega, nunca se edita. Al cerrar queda de solo lectura.
  trabajo  -> copia de una corrida donde Juanse anota «bien» o «mal» y por qué.
  casos    -> las fallas ya convertidas en casos de prueba (se construye después).

Formato: JSON Lines (un objeto por línea). Los campos usan nombres neutros (corrida,
paso, agente, modelo, tokens, estado, inicio/fin) para poder exportarlos después a
LangSmith o Langfuse sin rehacer nada; el motor no depende de ninguno.

Regla del arnés: el registro guarda cantidades y nombres, no contenido. El único texto
libre es `resumen`, corto y con los secretos tapados.
"""
from __future__ import annotations

import json
import os
import re
import stat
import threading
from datetime import datetime, timezone
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
RAIZ_EPISODICA = RAIZ_CLAUDE / "memoria" / "episodica"
MAX_RESUMEN = 280

_SECRETOS = [
    re.compile(r"sk-[A-Za-z0-9_\-]{16,}"),
    re.compile(r"gh[pousr]_[A-Za-z0-9]{20,}"),
    re.compile(r"AKIA[0-9A-Z]{12,}"),
    re.compile(r"eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}"),
    re.compile(r"(?i)\b([\w\-]*(?:key|token|secret|password|passwd|contrase[nñ]a)[\w\-]*)\s*[:=]\s*\S+"),
]


def tapar_secretos(texto: str) -> str:
    """Reemplaza llaves, tokens y contraseñas conocidos por [SECRETO]."""
    for patron in _SECRETOS[:-1]:
        texto = patron.sub("[SECRETO]", texto)
    return _SECRETOS[-1].sub(lambda m: f"{m.group(1)}=[SECRETO]", texto)


def _ahora() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


class TrazaCerrada(RuntimeError):
    pass


class Trazas:
    """Escritor de la capa cruda de una corrida."""

    def __init__(self, corrida: str, raiz: Path | None = None):
        if not re.fullmatch(r"[A-Za-z0-9_\-]+", corrida):
            raise ValueError("el id de corrida solo admite letras, números, guion y guion bajo")
        self.corrida = corrida
        self.carpeta = Path(raiz or RAIZ_EPISODICA) / "crudas"
        self.carpeta.mkdir(parents=True, exist_ok=True)
        self.ruta = self.carpeta / f"{corrida}.jsonl"
        if self.ruta.exists():
            raise FileExistsError(f"ya existe una traza para la corrida {corrida}: las crudas no se sobrescriben")
        self._seq = 0
        self._cerrada = False
        self._lock = threading.Lock()
        self._archivo = open(self.ruta, "a", encoding="utf-8", newline="\n")

    def emitir(self, tipo: str, **campos) -> dict:
        with self._lock:
            if self._cerrada:
                raise TrazaCerrada(f"la traza {self.corrida} ya está cerrada")
            self._seq += 1
            evento = {"corrida": self.corrida, "seq": self._seq, "ts": _ahora(), "tipo": tipo}
            for k, v in campos.items():
                if v is None:
                    continue
                if k == "resumen":
                    v = tapar_secretos(str(v))[:MAX_RESUMEN]
                evento[k] = v
            self._archivo.write(json.dumps(evento, ensure_ascii=False) + "\n")
            self._archivo.flush()
            return evento

    def cerrar(self) -> None:
        with self._lock:
            if self._cerrada:
                return
            self._cerrada = True
            self._archivo.close()
            os.chmod(self.ruta, stat.S_IREAD)  # solo lectura: las crudas no se editan


def leer(corrida: str, raiz: Path | None = None) -> list[dict]:
    ruta = Path(raiz or RAIZ_EPISODICA) / "crudas" / f"{corrida}.jsonl"
    with open(ruta, encoding="utf-8") as f:
        return [json.loads(linea) for linea in f if linea.strip()]


def copiar_a_trabajo(corrida: str, raiz: Path | None = None) -> Path:
    """Copia la corrida cruda a la capa de trabajo, donde sí se puede anotar."""
    base = Path(raiz or RAIZ_EPISODICA)
    destino_dir = base / "trabajo"
    destino_dir.mkdir(parents=True, exist_ok=True)
    destino = destino_dir / f"{corrida}.jsonl"
    if not destino.exists():
        destino.write_text((base / "crudas" / f"{corrida}.jsonl").read_text(encoding="utf-8"), encoding="utf-8", newline="\n")
    return destino


def anotar(corrida: str, seq: int, etiqueta: str, motivo: str, raiz: Path | None = None) -> dict:
    """Anota un evento de la capa de trabajo como bueno o malo, con su motivo."""
    if etiqueta not in ("bien", "mal"):
        raise ValueError("la etiqueta es 'bien' o 'mal'")
    base = Path(raiz or RAIZ_EPISODICA)
    copiar_a_trabajo(corrida, raiz)
    if not any(e["seq"] == seq for e in leer(corrida, raiz)):
        raise ValueError(f"la corrida {corrida} no tiene el evento {seq}")
    nota = {"corrida": corrida, "seq": seq, "etiqueta": etiqueta, "motivo": tapar_secretos(motivo)[:MAX_RESUMEN], "ts": _ahora()}
    with open(base / "trabajo" / f"{corrida}.anotaciones.jsonl", "a", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(nota, ensure_ascii=False) + "\n")
    return nota
