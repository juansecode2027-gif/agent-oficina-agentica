"""Puerta de aprobación humana.

Tres formas de responder, todas con la misma interfaz (el motor no cambia):
  - AprobadorTerminal: sí o no en la terminal (hoy).
  - AprobadorEstado: deja la aprobación pendiente en SQLite y espera a que alguien la responda desde
    la oficina, el Centro de operaciones o la terminal (`estado_cli.py`). Gana la primera respuesta.
  - AprobadorFijo: responde con decisiones fijas (pruebas y simulaciones).
"""
from __future__ import annotations

import time
from typing import Callable, Iterable

from estado import Estado


class Aprobador:
    desde: str | None = None  # desde dónde se respondió la última aprobación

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
        self.desde = "terminal"
        return respuesta in ("s", "si", "sí", "y", "yes")


class AprobadorFijo(Aprobador):
    """Responde con una lista fija de decisiones. Para pruebas y simulaciones."""

    def __init__(self, respuestas: Iterable[bool] | bool = True):
        self._respuestas = iter(respuestas) if not isinstance(respuestas, bool) else None
        self._fija = respuestas if isinstance(respuestas, bool) else None
        self.pedidas: list[str] = []

    def pedir(self, etiqueta: str, detalle: str) -> bool:
        self.pedidas.append(etiqueta)
        self.desde = "terminal"
        if self._respuestas is not None:
            return next(self._respuestas, False)
        return bool(self._fija)


class AprobadorEstado(Aprobador):
    """Deja la aprobación pendiente en el estado y espera la primera respuesta.

    Si pasa `espera_max` segundos sin respuesta, la aprobación vence y cuenta como rechazada: el motor
    nunca avanza sin un sí explícito.
    """

    def __init__(self, estado: Estado, corrida: str, piso: str, espera_max: float | None = None,
                 intervalo: float = 0.2, dormir: Callable[[float], None] = time.sleep):
        self.estado, self.corrida, self.piso = estado, corrida, piso
        self.espera_max, self.intervalo, self._dormir = espera_max, intervalo, dormir
        self.ultimo_id: int | None = None

    def pedir(self, etiqueta: str, detalle: str) -> bool:
        self.ultimo_id = self.estado.pedir_aprobacion(self.corrida, self.piso, etiqueta, detalle)
        esperado = 0.0
        while True:
            fila = self.estado.aprobacion(self.ultimo_id)
            if fila["estado"] != "pendiente":
                self.desde = fila["desde"]
                return fila["estado"] == "aprobada"
            if self.espera_max is not None and esperado >= self.espera_max:
                self.estado.vencer(self.ultimo_id)
                self.desde = None
                return False
            self._dormir(self.intervalo)
            esperado += self.intervalo
