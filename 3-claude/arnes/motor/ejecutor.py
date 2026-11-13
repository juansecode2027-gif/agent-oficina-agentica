"""Ejecutores: quién hace realmente el trabajo de un paso.

El motor no llama a Claude. Recibe un ejecutor con un único método. Hoy solo existe el
simulado (sin gastar tokens); el real, que usará `claude_agent_sdk`, irá en
`3-claude/agentes-sdk/` porque llama a Claude y la regla del laboratorio dice que lo que
llama a Claude es un agente y se guarda aparte del código determinístico.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Protocol

from perfil import Perfil


@dataclass
class Resultado:
    tokens_entrada: int = 0
    tokens_salida: int = 0
    resumen: str = ""
    documento: str | None = None
    # Solo los pasos de revisión devuelven hallazgos: [{"gravedad": "bloquea|importante|sugerencia", "responsable": "<id>"}]
    hallazgos: list[dict] = field(default_factory=list)
    # El líder deja aquí lo que le falta saber: si hay preguntas, la puerta «si_preguntas» se detiene a esperar a Juanse
    preguntas: list[str] = field(default_factory=list)
    # Ids de pasos opcionales que este resultado activa (el líder decide en su plan cuáles hacen falta)
    activar: list[str] = field(default_factory=list)
    # Solo el paso que mide el tamaño (grafo: "mide_tamano"): pequeno | mediano | grande. Lo usa el router (A50)
    tamano: str | None = None
    # Hechos que el ejecutor quiere dejar en la traza (por ejemplo permisos negados): [{"tipo": "...", ...campos}]
    eventos: list[dict] = field(default_factory=list)
    # Lo que el agente necesitó y no tenía: [{"tipo", "pedido", "motivo", "origen", "para_que", "parte_pendiente", "paso", "agente"}].
    # No frena la corrida: llega a Juanse junto con la aprobación final y queda en `catalogo-herramientas/solicitudes/`
    solicitudes: list[dict] = field(default_factory=list)

    @property
    def tokens(self) -> int:
        return self.tokens_entrada + self.tokens_salida


class EjecutorFallo(RuntimeError):
    """El ejecutor no pudo hacer el paso (la herramienta falló, se pasó del tiempo o contestó algo inservible).
    El motor termina la corrida como «fallida»: no se inventa un resultado."""


class Ejecutor(Protocol):
    def ejecutar(self, perfil: Perfil, paso: dict, intento: int) -> Resultado: ...


class EjecutorSimulado:
    """Agentes de mentira. `guion` permite forzar un resultado por (paso, intento)."""

    def __init__(self, guion: dict[tuple[str, int], Resultado] | None = None, tokens_por_paso: int = 1_000):
        self.guion = guion or {}
        self.tokens_por_paso = tokens_por_paso
        self.llamadas: list[tuple[str, str, int]] = []

    def ejecutar(self, perfil: Perfil, paso: dict, intento: int) -> Resultado:
        self.llamadas.append((paso["id"], perfil.id, intento))
        if (paso["id"], intento) in self.guion:
            return self.guion[(paso["id"], intento)]
        return Resultado(
            tokens_entrada=self.tokens_por_paso // 2,
            tokens_salida=self.tokens_por_paso // 2,
            resumen=f"[simulado] {perfil.nombre} hizo el paso {paso['id']} (intento {intento})",
            documento=f"{paso['id']}.md",
        )
