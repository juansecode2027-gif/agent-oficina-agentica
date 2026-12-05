"""Reordenador (reranker): el «segundo lector» de la búsqueda, paso 9 de la teoría.

La búsqueda híbrida trae candidatos por parecido. El reordenador lee cada candidato JUNTO a la pregunta (un
cross-encoder) y los vuelve a ordenar por cuánto la responden. Corre en el computador: no gasta tokens y no envía
nada fuera. No aprende de las preguntas.

Se configura en el corpus, y solo actúa si `activo` es verdadero:

    "reorden": {"activo": true, "solo_gpu": true, "modelo": "BAAI/bge-reranker-v2-m3", "revision": "<commit>", "candidatos": 30}

Con `solo_gpu`, sin tarjeta gráfica no se reordena: en el procesador cada búsqueda tardaba unos 14 s.
"""
from __future__ import annotations

import re

_CARGADOS: dict[tuple[str, str | None], "ReordenadorLocal"] = {}


class ReordenadorLocal:
    """Cross-encoder local (sentence-transformers). El modelo se carga solo cuando se usa."""

    def __init__(self, modelo: str, revision: str | None = None, max_tokens: int = 512):
        self.modelo, self.revision, self.max_tokens = modelo, revision, max_tokens
        self._m = None

    def _cargar(self):
        if self._m is None:
            from sentence_transformers import CrossEncoder  # import tardío: no es obligatorio
            import torch
            gpu = torch.cuda.is_available()
            # Números de 16 bits: la mitad de memoria. En la tarjeta, float16 (el reordenador y bge-m3 caben juntos en
            # 4 GB); en CPU, bfloat16, que además resultó unas tres veces más rápido que la precisión completa.
            self._m = CrossEncoder(self.modelo, revision=self.revision, max_length=self.max_tokens, device="cuda" if gpu else "cpu",
                                   model_kwargs={"dtype": torch.float16 if gpu else torch.bfloat16})
        return self._m

    def puntuar(self, pregunta: str, textos: list[str]) -> list[float]:
        if not textos:
            return []
        puntos = self._cargar().predict([(pregunta, t) for t in textos], batch_size=8, show_progress_bar=False)
        return [float(p) for p in puntos]


class ReordenadorFalso:
    """Para pruebas: puntúa por palabras de la pregunta presentes en el texto, sin descargar modelos."""

    modelo = "falso"

    def puntuar(self, pregunta: str, textos: list[str]) -> list[float]:
        palabras = {p for p in re.findall(r"\w+", pregunta.lower()) if len(p) > 2}
        return [float(sum(p in t.lower() for p in palabras)) for t in textos]


def reordenador_por_defecto(corpus: dict):
    """El modelo local que pide el corpus, o None si no lo pide, está apagado, falta sentence-transformers o pide
    tarjeta gráfica y no la hay."""
    conf = corpus.get("reorden") or {}
    if not conf.get("activo") or not conf.get("modelo"):
        return None
    try:
        import sentence_transformers  # noqa: F401
        if conf.get("solo_gpu"):
            import torch
            if not torch.cuda.is_available():
                return None
    except (ImportError, OSError):  # OSError: Windows puede bloquear los archivos de torch
        return None
    clave = (conf["modelo"], conf.get("revision"))
    if clave not in _CARGADOS:  # se carga una vez por proceso, no en cada búsqueda
        _CARGADOS[clave] = ReordenadorLocal(*clave)
    return _CARGADOS[clave]
