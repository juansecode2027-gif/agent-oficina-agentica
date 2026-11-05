"""Topes de costo del arnés (decisión A15).

Por llamada: el que dice el perfil del agente (por defecto 40.000 tokens).
Por trabajo de un piso: (agentes del piso + 6) × 40.000.
"""
from __future__ import annotations

from dataclasses import dataclass, field

TOPE_LLAMADA = 40_000
MARGEN_AGENTES = 6


class TopeExcedido(RuntimeError):
    def __init__(self, tipo: str, usado: int, tope: int):
        super().__init__(f"tope {tipo} excedido: {usado} de {tope} tokens")
        self.tipo, self.usado, self.tope = tipo, usado, tope


def tope_por_trabajo(cantidad_agentes: int, tope_llamada: int = TOPE_LLAMADA) -> int:
    return (cantidad_agentes + MARGEN_AGENTES) * tope_llamada


@dataclass
class Presupuesto:
    tope_trabajo: int
    usado: int = 0
    por_agente: dict[str, int] = field(default_factory=dict)

    def registrar(self, agente: str, tokens: int, tope_llamada: int) -> None:
        """Suma los tokens de una llamada y falla si pasa algún tope."""
        self.usado += tokens
        self.por_agente[agente] = self.por_agente.get(agente, 0) + tokens
        if tokens > tope_llamada:
            raise TopeExcedido("por llamada", tokens, tope_llamada)
        if self.usado > self.tope_trabajo:
            raise TopeExcedido("por trabajo", self.usado, self.tope_trabajo)
