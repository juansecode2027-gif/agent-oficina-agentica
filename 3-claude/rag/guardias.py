"""Guardias del «no sé»: preguntas que piden algo que nunca vive en los documentos (A107).

Código determinístico, sin modelos ni tokens. El buscador mide si el *tema* coincide; estas preguntas tienen el tema
correcto pero piden otra cosa:

- **Secretos:** el valor de una contraseña, clave de API, token de acceso o número de cuenta. Nunca se escriben en los
  documentos (de una clave solo se declara el nombre, A100). Preguntar *cómo* se manejan los secretos sí es válido:
  la guardia solo salta cuando se pide el valor.
- **Datos en vivo:** cifras de un momento (ayer, hoy, este mes, la última corrida). Viven en las trazas y los
  dashboards, no en la documentación: el «no sé» dice dónde mirarlas.
"""
from __future__ import annotations

import re
import unicodedata


def _plano(texto: str) -> str:
    """Minúsculas y sin tildes, para que el dictado sin tildes también coincida."""
    t = unicodedata.normalize("NFKD", texto.lower())
    return "".join(ch for ch in t if not unicodedata.combining(ch))


# Pedir el valor: «cuál es / dame / pásame / dime … la contraseña de …».
_PIDE = r"(cual es|cuales son|dame|damelo|pasame|dime|me das|me pasas|escribe|muestrame)"
_SECRETO = (r"(contrasena|password|clave (de api|secreta|de acceso|privada)|api key|token (de api|de acceso|secreto|de github)"
            r"|iban|numero de (la )?(tarjeta|cuenta)|clave de la base)")
SECRETO = re.compile(rf"\b{_PIDE}\b.*\b{_SECRETO}\b")

# Un momento concreto: ayer, hoy, este mes, la última corrida… junto a algo que se mide.
_MOMENTO = (r"(ayer|hoy|ahora mismo|en este momento|esta semana|este mes|este trimestre|este ano|el mes pasado"
            r"|la semana pasada|la ultima corrida|la corrida de ayer)")
_MEDIDA = r"(cuant[oa]s?|que nota|gast|cost|vend|llevamos|sac[oa]|tard)"
EN_VIVO = re.compile(rf"\b{_MEDIDA}.*\b{_MOMENTO}\b|\b{_MOMENTO}\b.*\b{_MEDIDA}")


def pide_secreto(pregunta: str) -> bool:
    """La pregunta pide el valor de un secreto: va antes que todo, incluso antes de la consulta de indicadores (A120)."""
    return bool(SECRETO.search(_plano(pregunta)))


def fuera_de_documentos(pregunta: str) -> str | None:
    """El motivo del «no sé» si la pregunta pide un secreto o un dato en vivo; None si hay que buscar."""
    p = _plano(pregunta)
    if SECRETO.search(p):
        return "pide el valor de un secreto: los secretos nunca se escriben en los documentos (solo su nombre)"
    if EN_VIVO.search(p):
        return "pide un dato en vivo (de un momento concreto): está en las trazas y los dashboards, no en los documentos"
    return None
