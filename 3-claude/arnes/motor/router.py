"""Router de la fábrica: decide qué modelo usa cada paso y qué pasos opcionales sobran, según el tamaño del encargo.

Cómo decide (sin llamar a Claude: son reglas escritas en `3-claude/arnes/topes/reglas-router.json`):
  - El paso que mide el tamaño (en el grafo, `"mide_tamano": true`; en AI Engineering, el plan del Líder) devuelve `tamano`:
    pequeno, mediano o grande. Hasta que no llega, el router no cambia nada.
  - **Modelo**: la ficha dice el modelo MÁXIMO. El router solo puede bajarlo, nunca subirlo, hasta el tope que las reglas dan a ese
    tamaño. Nunca bajan: los pasos que revisan (`corrige`), el paso que mide el tamaño y los agentes de `nunca_bajan`.
  - **Escalar si falla**: si una revisión devuelve trabajo a un paso, ese paso vuelve con el modelo de su ficha.
  - **Pasos**: de los opcionales que el plan activa (en orden de importancia), se quedan los primeros `maximo_opcionales[tamano]`.
    Un opcional que pide un revisor al corregir no pasa por el router: si un revisor lo pide, hace falta.

Modo sombra (decisión A50, el arranque): el router decide y la traza lo anota (`ruta_modelo`, `ruta_pasos`), pero los agentes siguen
con el modelo de su ficha y corren todos los opcionales activados. Así se mide cuánto ahorraría antes de arriesgar calidad.
Se activa con `"modo": "activo"` o, de a uno, con `activo_por_agente`; cambiar las reglas es cambiar la memoria procedimental: con aprobación de Juanse.
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

ORDEN_MODELOS = ("haiku", "sonnet", "opus")
TAMANOS = ("pequeno", "mediano", "grande")
RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
REGLAS = RAIZ_CLAUDE / "arnes" / "topes" / "reglas-router.json"


class ReglasInvalidas(ValueError):
    pass


@dataclass
class Decision:
    paso: str
    agente: str
    modelo_ficha: str
    modelo_router: str
    motivo: str
    aplicada: bool

    @property
    def cambia(self) -> bool:
        return self.modelo_router != self.modelo_ficha


@dataclass
class Router:
    reglas: dict
    tamano: str | None = None
    freno_motivo: str | None = None   # si no es None, el freno devolvió el router a sombra por este motivo (A57)
    _escalados: set[str] = field(default_factory=set)

    @property
    def modo(self) -> str:
        return self.reglas.get("modo", "sombra")

    def _activo_para(self, agente: str) -> bool:
        return self.modo == "activo" or agente in self.reglas.get("activo_por_agente", [])

    def registrar_tamano(self, tamano: str | None) -> bool:
        """Anota el tamaño que midió el plan. Devuelve True si es un tamaño válido y nuevo."""
        if tamano not in TAMANOS or tamano == self.tamano:
            return False
        self.tamano = tamano
        return True

    def escalar(self, pasos: set[str] | list[str]) -> None:
        """Una revisión devolvió trabajo a estos pasos: vuelven con el modelo de su ficha."""
        self._escalados.update(pasos)

    def decidir_modelo(self, paso: dict, agente: str, modelo_ficha: str) -> Decision:
        def d(modelo: str, motivo: str) -> Decision:
            cambia = modelo != modelo_ficha
            return Decision(paso["id"], agente, modelo_ficha, modelo, motivo, aplicada=cambia and self._activo_para(agente))
        if paso["id"] in self._escalados:
            return d(modelo_ficha, "escalado: una revisión devolvió el trabajo, vuelve con el modelo de la ficha")
        if paso.get("corrige"):
            return d(modelo_ficha, "revisa: los revisores nunca bajan de modelo")
        if paso.get("mide_tamano"):
            return d(modelo_ficha, "mide el tamaño: no baja de modelo")
        if agente in self.reglas.get("nunca_bajan", []):
            return d(modelo_ficha, "está en nunca_bajan")
        if not self.tamano:
            return d(modelo_ficha, "todavía no se conoce el tamaño del encargo")
        tope = self.reglas.get("modelo_maximo_por_tamano", {}).get(self.tamano)
        if not tope or ORDEN_MODELOS.index(tope) >= ORDEN_MODELOS.index(modelo_ficha):
            return d(modelo_ficha, f"encargo {self.tamano}: la ficha ya está en el tope o por debajo")
        return d(tope, f"encargo {self.tamano}: basta con {tope}")

    def filtrar_opcionales(self, activar: list[str]) -> tuple[list[str], list[str], int | None]:
        """(se quedan, sobrarían, máximo). Sin tamaño o sin máximo para ese tamaño, se quedan todos."""
        maximo = self.reglas.get("maximo_opcionales", {}).get(self.tamano) if self.tamano else None
        unicos = list(dict.fromkeys(activar))
        if maximo is None:
            return unicos, [], None
        return unicos[:maximo], unicos[maximo:], maximo

    def pasos_activos(self) -> bool:
        """Omitir pasos de verdad solo si el router está activo para todo el piso (un paso omitido no es de un solo agente)."""
        return self.modo == "activo"


def validar_reglas(reglas: dict, agentes: set[str]) -> None:
    if reglas.get("modo", "sombra") not in ("sombra", "activo"):
        raise ReglasInvalidas("modo debe ser «sombra» o «activo»")
    for t, m in reglas.get("modelo_maximo_por_tamano", {}).items():
        if t not in TAMANOS:
            raise ReglasInvalidas(f"tamaño desconocido: {t}")
        if m is not None and m not in ORDEN_MODELOS:
            raise ReglasInvalidas(f"modelo desconocido para {t}: {m}")
    for t, n in reglas.get("maximo_opcionales", {}).items():
        if t not in TAMANOS:
            raise ReglasInvalidas(f"tamaño desconocido: {t}")
        if n is not None and (not isinstance(n, int) or n < 0):
            raise ReglasInvalidas(f"maximo_opcionales[{t}] debe ser un entero desde 0, o null")
    for seccion in ("activacion", "freno"):
        for k, v in reglas.get(seccion, {}).items():
            if not isinstance(v, (int, float, bool)) or (not isinstance(v, bool) and v < 0):
                raise ReglasInvalidas(f"{seccion}.{k} debe ser un número desde 0 (o verdadero/falso)")
    for clave in ("nunca_bajan", "activo_por_agente"):
        desconocidos = set(reglas.get(clave, [])) - agentes
        if desconocidos:
            raise ReglasInvalidas(f"{clave} nombra agentes que no existen en el piso: {sorted(desconocidos)}")


def cargar_router(piso: str, agentes: set[str], ruta: Path | None = None, historial: Path | None = None) -> Router | None:
    """El router del piso, o None si las reglas no tienen una sección para él (entonces el motor corre como siempre).
    Con `historial`, si el router está activo y las últimas corridas activas salieron mal, **vuelve a sombra solo** (freno, A57):
    el motivo queda en `freno_motivo` y el motor lo anota en la traza. Volver a activarlo lo decide Juanse."""
    ruta = Path(ruta or REGLAS)
    if not ruta.is_file():
        return None
    todas = json.loads(ruta.read_text(encoding="utf-8"))
    reglas = todas.get("pisos", {}).get(piso)
    if reglas is None:
        return None
    validar_reglas(reglas, agentes)
    if historial is not None and (reglas.get("modo") == "activo" or reglas.get("activo_por_agente")):
        from router_informe import evaluar_freno, leer_historial
        motivo = evaluar_freno(leer_historial(historial, piso), reglas.get("freno"))
        if motivo:
            return Router({**reglas, "modo": "sombra", "activo_por_agente": []}, freno_motivo=motivo)
    return Router(reglas)
