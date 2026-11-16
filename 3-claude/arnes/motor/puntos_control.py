"""Puntos de control: lo que hace falta para retomar una corrida cortada sin volver a pagar lo que ya se hizo (decisión A68).

Después de cada grupo de pasos que termina (un paso solo, o un grupo en paralelo completo), el motor guarda aquí el
RESULTADO COMPLETO de cada paso (resumen, hallazgos, preguntas, pasos activados, tamaño, solicitudes y eventos) y, si la
corrida tiene copia de trabajo, una foto de la copia en Git. Cada respuesta de Juanse a una aprobación también se guarda.

Al reanudar, el motor vuelve a recorrer el grafo desde el principio con estos datos, sin llamar a ningún agente: así
reconstruye exactamente su estado (vueltas, pasos opcionales activados, router, presupuesto, correcciones pendientes).
Cuando llega a algo que no está guardado (el paso que se cortó), sigue en vivo desde ahí.

Límite honesto: lo que estaba a medias al cortarse se repite entero. Un grupo en paralelo se guarda solo cuando terminan
todos sus pasos; si se corta con uno terminado y otro no, se repiten los dos (el que terminó tocó la copia a la vez que el
otro y no se pueden separar).

Los puntos viven junto a la copia de la corrida (`arnes/estado-local/corridas/<id>/puntos-de-control/`), que Git ignora:
pueden traer contenido del repositorio. Es código determinístico: no llama a Claude.
"""
from __future__ import annotations

import json
import os
import threading
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Callable

from ejecutor import Resultado

REANUDABLES = ("interrumpida", "pausada", "fallida")   # aprobada, rechazada y escalada ya son una decisión; tope pide subir el tope


class ReanudacionDesviada(RuntimeError):
    """Al reanudar, el motor pidió algo distinto de lo que quedó guardado (cambió el grafo, las reglas del router o una ficha
    entre el corte y la reanudación). No se sigue: mezclar dos corridas distintas daría datos falsos."""


def _escribir_atomico(ruta: Path, datos: dict) -> None:
    tmp = ruta.with_suffix(".tmp")
    tmp.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, ruta)   # o queda el archivo completo o no queda: un corte a mitad no deja un punto roto


def resultado_a_dict(r: Resultado) -> dict:
    return asdict(r)


def resultado_de_dict(d: dict) -> Resultado:
    campos = Resultado.__dataclass_fields__
    return Resultado(**{k: v for k, v in d.items() if k in campos})


class PuntosDeControl:
    """La carpeta de puntos de una corrida. `foto(nombre)` (opcional) toma la foto de la copia y responde con qué restaurarla."""

    def __init__(self, carpeta: Path, foto: Callable[[str], dict] | None = None):
        self.carpeta = Path(carpeta)
        self.carpeta.mkdir(parents=True, exist_ok=True)
        self.foto = foto
        self._lock = threading.Lock()
        self._n = max((int(f.name[:4]) for f in self.carpeta.glob("[0-9][0-9][0-9][0-9]-*.json")), default=0)

    # ---------- escribir ----------
    def guardar_meta(self, meta: dict) -> None:
        """Cómo se lanzó la corrida (piso, encargo, opciones): con esto `--reanudar` la vuelve a armar igual."""
        _escribir_atomico(self.carpeta / "meta.json", meta)

    def _siguiente(self, tipo: str) -> Path:
        self._n += 1
        return self.carpeta / f"{self._n:04d}-{tipo}.json"

    def guardar_grupo(self, pasos: list[tuple[str, str, int, Resultado]], tokens_usados: int) -> None:
        """Un grupo que terminó: [(paso, agente, intento, resultado)]. Se llama antes de procesar sus resultados."""
        with self._lock:
            ruta = self._siguiente("grupo")
            foto = self.foto(f"{self.carpeta.parent.name}/{self._n:04d}") if self.foto else None
            _escribir_atomico(ruta, {"tipo": "grupo", "n": self._n, "tokens_usados": tokens_usados, "foto": foto,
                                     "pasos": [{"paso": p, "agente": a, "intento": i, "resultado": resultado_a_dict(r)} for p, a, i, r in pasos]})

    def guardar_aprobacion(self, etiqueta: str, aprobada: bool, motivo: str | None, desde: str | None) -> None:
        with self._lock:
            _escribir_atomico(self._siguiente("aprobacion"), {"tipo": "aprobacion", "n": self._n, "etiqueta": etiqueta, "aprobada": aprobada,
                                                              "motivo": motivo, "desde": desde})

    # ---------- leer ----------
    def meta(self) -> dict:
        ruta = self.carpeta / "meta.json"
        return json.loads(ruta.read_text(encoding="utf-8")) if ruta.is_file() else {}

    def todos(self) -> list[dict]:
        return [json.loads(f.read_text(encoding="utf-8")) for f in sorted(self.carpeta.glob("[0-9][0-9][0-9][0-9]-*.json"))]


@dataclass
class Reanudacion:
    """Lo que el motor necesita para retomar: los puntos guardados, en orden, y de dónde viene la corrida."""
    puntos: list[dict]
    desde_estado: str                       # interrumpida, pausada o fallida (o «completar» para P30)
    pasos_cortados: list[dict] = field(default_factory=list)   # [{paso, intento}] que empezaron y no terminaron
    motivo: str = ""
    al_pasar_a_vivo: Callable[[], None] | None = None          # por ejemplo, darle al agente la parte pendiente (P30)

    @property
    def ultima_foto(self) -> dict | None:
        return next((p["foto"] for p in reversed(self.puntos) if p["tipo"] == "grupo" and p.get("foto")), None)


def estado_previo(eventos: list[dict]) -> str:
    """Cómo quedó la corrida: el estado de su último cierre, o «interrumpida» si se cortó sin cerrar (o se reanudó y se volvió a cortar)."""
    ultimo_cierre = max((i for i, e in enumerate(eventos) if e["tipo"] == "corrida_terminada"), default=-1)
    ultima_reanudacion = max((i for i, e in enumerate(eventos) if e["tipo"] == "corrida_reanudada"), default=-1)
    if ultimo_cierre < 0 or ultima_reanudacion > ultimo_cierre:
        return "interrumpida"
    return eventos[ultimo_cierre].get("estado", "interrumpida")


def pasos_sin_terminar(eventos: list[dict]) -> list[dict]:
    """Los pasos (con su intento) que empezaron y nunca terminaron: lo que estaba a medias al cortarse."""
    cuenta: dict[tuple, int] = {}
    orden: list[tuple] = []
    for e in eventos:
        if e["tipo"] in ("paso_iniciado", "paso_terminado"):
            k = (e.get("paso"), e.get("intento"))
            if k not in cuenta:
                orden.append(k)
            cuenta[k] = cuenta.get(k, 0) + (1 if e["tipo"] == "paso_iniciado" else -1)
    return [{"paso": p, "intento": i} for p, i in orden if cuenta[(p, i)] > 0]


def cortar_antes_de(puntos: list[dict], paso: str) -> tuple[list[dict], dict]:
    """Para completar un paso (P30): los puntos de ANTES de la última vez que corrió ese paso, y el punto de esa vez.
    El paso y lo que viene después se vuelven a correr; lo de antes se recupera sin gastar."""
    ultimo = max((i for i, p in enumerate(puntos) if p["tipo"] == "grupo" and any(x["paso"] == paso for x in p["pasos"])), default=None)
    if ultimo is None:
        raise ValueError(f"el paso {paso} no tiene ningún punto de control: nunca terminó en esta corrida")
    return puntos[:ultimo], puntos[ultimo]
