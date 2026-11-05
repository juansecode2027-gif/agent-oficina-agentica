"""Puerta de aprobación humana.

Hoy se responde en la terminal (sí o no). Más adelante la misma interfaz la responde el
panel visual de Recepción; el motor no cambia, solo quién contesta.
"""
from __future__ import annotations

from typing import Callable, Iterable


class Aprobador:
    def pedir(self, etiqueta: str, detalle: str) -> bool:  # pragma: no cover - interfaz
        raise NotImplementedError


class AprobadorTerminal(Aprobador):
    def __init__(self, entrada: Callable[[str], str] = input):
        self._entrada = entrada

    def pedir(self, etiqueta: str, detalle: str) -> bool:
        print(f"\n=== APROBACIÓN: {etiqueta} ===")
        if detalle:
            print(detalle)
        respuesta = self._entrada("¿Aprobar? [s/N]: ").strip().lower()
        return respuesta in ("s", "si", "sí", "y", "yes")


class AprobadorFijo(Aprobador):
    """Responde con una lista fija de decisiones. Para pruebas y simulaciones."""

    def __init__(self, respuestas: Iterable[bool] | bool = True):
        self._respuestas = iter(respuestas) if not isinstance(respuestas, bool) else None
        self._fija = respuestas if isinstance(respuestas, bool) else None
        self.pedidas: list[str] = []

    def pedir(self, etiqueta: str, detalle: str) -> bool:
        self.pedidas.append(etiqueta)
        if self._respuestas is not None:
            return next(self._respuestas, False)
        return bool(self._fija)
