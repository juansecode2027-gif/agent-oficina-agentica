"""Registro de trazas: memoria episódica del proyecto (hangar de Memoria).

Tres capas (decisión de la sesión del 2026-11-04):
  crudas   -> una línea JSON por evento, solo se agrega, nunca se edita. Al cerrar queda de solo lectura.
  trabajo  -> copia de una corrida donde Juanse anota «bien» o «mal» y por qué.
  casos    -> las fallas ya convertidas en casos de prueba (se construye después).

ORDEN EN DISCO (nada queda suelto): cada traza vive en su oficina y su orquestación.

    memoria/episodica/<capa>/<oficina>/<orquestación>/<corrida>.jsonl
    ejemplo:  crudas/ai-engineering/principal/ai-engineering-20261105-101500.jsonl

La orquestación principal de una oficina (la que se llama igual que ella) va en `principal`; las demás
usan su nombre sin el prefijo de la oficina (`datos-sql/etl-calidad` va en `datos-sql/etl-calidad`).
Una traza no se puede crear sin decir de qué oficina y orquestación es.

Las trazas están SIEMPRE encendidas (decisión A37): el motor exige una y no hay forma de apagarla.

TRAMOS (corridas reanudadas, decisión A68): una corrida cortada se retoma en un archivo nuevo junto al primero,
`<corrida>--r1.jsonl`, `--r2`… El primero nunca se reabre (al cerrar queda de solo lectura). Los eventos de un tramo
siguen la numeración (`seq`) del anterior y llevan el mismo id de corrida: `leer()` los devuelve juntos, en orden.

Formato: JSON Lines (un objeto por línea). Los campos usan nombres neutros (corrida, paso, agente,
modelo, tokens, estado, inicio/fin) para poder exportarlos después a LangSmith o Langfuse sin rehacer
nada; el motor no depende de ninguno.

Regla del arnés: el registro guarda cantidades y nombres, no contenido. El único texto libre es
`resumen`, corto y con los secretos tapados.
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
# Dónde viven las trazas. Por defecto, junto al código; la variable OFICINA_RAIZ_TRAZAS las lleva a un lugar estable
# (útil cuando el código corre desde una copia temporal y las trazas no deben perderse con ella).
RAIZ_EPISODICA = Path(os.environ.get("OFICINA_RAIZ_TRAZAS") or RAIZ_CLAUDE / "memoria" / "episodica")
MAX_RESUMEN = 280
_SEGMENTO = re.compile(r"[A-Za-z0-9_\-]+")
_TRAMO = re.compile(r"--r(\d+)$")

_SECRETOS = [
    re.compile(r"sk-[A-Za-z0-9_\-]{16,}"),
    re.compile(r"gh[pousr]_[A-Za-z0-9]{20,}"),
    re.compile(r"AKIA[0-9A-Z]{12,}"),
    re.compile(r"eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}"),
    re.compile(r"(?i)\b([\w\-]*(?:key|token|secret|password|passwd|contrase[nñ]a)[\w\-]*)\s*[:=]\s*(\S+)"),
]
# Un campo que cuenta «tokens» (en plural) con un número es un tope o una medida, no una clave.
_CONTEO = re.compile(r"(?i)tokens")
_SOLO_NUMERO = re.compile(r"\d[\d_.]*[,;)\]}]?")


def tapar_secretos(texto: str) -> str:
    """Reemplaza llaves, tokens y contraseñas conocidos por [SECRETO]."""
    for patron in _SECRETOS[:-1]:
        texto = patron.sub("[SECRETO]", texto)
    def tapar(m):
        if _CONTEO.search(m.group(1)) and _SOLO_NUMERO.fullmatch(m.group(2)):
            return m.group(0)
        return f"{m.group(1)}=[SECRETO]"

    return _SECRETOS[-1].sub(tapar, texto)


def _ahora() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


def _seguro(segmento: str, que: str) -> str:
    if not _SEGMENTO.fullmatch(segmento or ""):
        raise ValueError(f"{que} solo admite letras, números, guion y guion bajo: {segmento!r}")
    return segmento


def carpeta_orquestacion(piso: str, orquestacion: str) -> Path:
    """Carpeta relativa donde viven las trazas de una orquestación: <oficina>/<orquestación>."""
    _seguro(piso, "la oficina")
    if orquestacion == piso:
        nombre = "principal"
    elif orquestacion.startswith(piso + "/"):
        nombre = orquestacion[len(piso) + 1:]
    else:
        nombre = orquestacion
    return Path(piso).joinpath(*[_seguro(parte, "la orquestación") for parte in nombre.split("/")])


def buscar(corrida: str, raiz: Path | None = None, capa: str = "crudas") -> Path | None:
    """Encuentra el archivo de una corrida en cualquier oficina y orquestación."""
    base = Path(raiz or RAIZ_EPISODICA) / capa
    return next(base.rglob(f"{corrida}.jsonl"), None) if base.exists() else None


def es_tramo(nombre: str) -> bool:
    """True si el nombre (sin .jsonl) es un tramo de reanudación (`<corrida>--r1`) y no una corrida propia."""
    return bool(_TRAMO.search(nombre))


def tramos(corrida: str, raiz: Path | None = None) -> list[Path]:
    """Los archivos de una corrida en orden: el primero y sus tramos de reanudación (--r1, --r2…)."""
    primero = buscar(corrida, raiz)
    if primero is None:
        return []
    extra = []
    for f in primero.parent.glob(f"{corrida}--r*.jsonl"):
        m = _TRAMO.search(f.stem)
        if m and f.stem == f"{corrida}--r{m.group(1)}":
            extra.append((int(m.group(1)), f))
    return [primero] + [f for _, f in sorted(extra)]


class TrazaCerrada(RuntimeError):
    pass


class Trazas:
    """Escritor de la capa cruda de una corrida."""

    def __init__(self, corrida: str, piso: str, orquestacion: str, raiz: Path | None = None):
        _seguro(corrida, "el id de corrida")
        self.corrida, self.piso, self.orquestacion = corrida, piso, orquestacion
        self.raiz = Path(raiz or RAIZ_EPISODICA)
        if buscar(corrida, self.raiz):
            raise FileExistsError(f"ya existe una traza para la corrida {corrida}: las crudas no se sobrescriben")
        self.carpeta = self.raiz / "crudas" / carpeta_orquestacion(piso, orquestacion)
        self.carpeta.mkdir(parents=True, exist_ok=True)
        self._abrir(self.carpeta / f"{corrida}.jsonl", 0)

    def _abrir(self, ruta: Path, seq: int) -> None:
        self.ruta = ruta
        self._seq = seq
        self._cerrada = False
        self._lock = threading.Lock()
        self._archivo = open(self.ruta, "a", encoding="utf-8", newline="\n")

    @classmethod
    def reanudar(cls, corrida: str, piso: str, orquestacion: str, raiz: Path | None = None) -> "Trazas":
        """Abre el tramo siguiente de una corrida que ya tiene traza (decisión A68). No toca los archivos anteriores:
        escribe en `<corrida>--rN.jsonl`, con la numeración siguiente a la del último evento."""
        _seguro(corrida, "el id de corrida")
        raiz = Path(raiz or RAIZ_EPISODICA)
        previos = tramos(corrida, raiz)
        if not previos:
            raise FileNotFoundError(f"no hay traza de la corrida {corrida}: no hay nada que reanudar")
        carpeta = raiz / "crudas" / carpeta_orquestacion(piso, orquestacion)
        if previos[0].parent.resolve() != carpeta.resolve():
            raise ValueError(f"la traza de {corrida} es de otra oficina u orquestación: las trazas no se mezclan")
        ultimo = 0
        for f in previos:
            with open(f, encoding="utf-8") as h:
                for linea in h:
                    if linea.strip():
                        ultimo = max(ultimo, int(json.loads(linea).get("seq", 0)))
        for f in previos:   # un tramo que quedó abierto (proceso cortado) se cierra ahora: ya nadie escribe en él
            os.chmod(f, stat.S_IREAD)
        t = cls.__new__(cls)
        t.corrida, t.piso, t.orquestacion, t.raiz, t.carpeta = corrida, piso, orquestacion, raiz, carpeta
        t._abrir(carpeta / f"{corrida}--r{len(previos)}.jsonl", ultimo)
        return t

    @classmethod
    def de_grafo(cls, grafo: dict, corrida: str, raiz: Path | None = None) -> "Trazas":
        """La traza de una corrida de este grafo: ya sabe su oficina y su orquestación."""
        return cls(corrida, grafo["piso"], grafo["id"], raiz)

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

    def soltar(self) -> None:
        """Suelta el archivo sin cerrar la traza (el proceso se corta): queda abierta para reanudarla después (A68)."""
        with self._lock:
            if not self._archivo.closed:
                self._archivo.close()

    def cerrar(self) -> None:
        with self._lock:
            if self._cerrada:
                return
            self._cerrada = True
            self._archivo.close()
            os.chmod(self.ruta, stat.S_IREAD)  # solo lectura: las crudas no se editan


def leer(corrida: str, raiz: Path | None = None) -> list[dict]:
    """Todos los eventos de la corrida, con sus tramos de reanudación, en orden."""
    rutas = tramos(corrida, raiz)
    if not rutas:
        raise FileNotFoundError(f"no hay traza cruda de la corrida {corrida}")
    eventos = []
    for ruta in rutas:
        with open(ruta, encoding="utf-8") as f:
            eventos += [json.loads(linea) for linea in f if linea.strip()]
    return eventos


def copiar_a_trabajo(corrida: str, raiz: Path | None = None) -> Path:
    """Copia la corrida cruda a la capa de trabajo, en la misma oficina y orquestación, para poder anotarla."""
    base = Path(raiz or RAIZ_EPISODICA)
    origen = buscar(corrida, base)
    if origen is None:
        raise FileNotFoundError(f"no hay traza cruda de la corrida {corrida}")
    destino = base / "trabajo" / origen.relative_to(base / "crudas")
    destino.parent.mkdir(parents=True, exist_ok=True)
    if not destino.exists():   # con sus tramos de reanudación, si los tiene
        destino.write_text("".join(f.read_text(encoding="utf-8") for f in tramos(corrida, base)), encoding="utf-8", newline="\n")
    return destino


def anotar(corrida: str, seq: int, etiqueta: str, motivo: str, raiz: Path | None = None) -> dict:
    """Anota un evento de la capa de trabajo como bueno o malo, con su motivo."""
    if etiqueta not in ("bien", "mal"):
        raise ValueError("la etiqueta es 'bien' o 'mal'")
    destino = copiar_a_trabajo(corrida, raiz)
    if not any(e["seq"] == seq for e in leer(corrida, raiz)):
        raise ValueError(f"la corrida {corrida} no tiene el evento {seq}")
    nota = {"corrida": corrida, "seq": seq, "etiqueta": etiqueta, "motivo": tapar_secretos(motivo)[:MAX_RESUMEN], "ts": _ahora()}
    with open(destino.with_name(f"{corrida}.anotaciones.jsonl"), "a", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(nota, ensure_ascii=False) + "\n")
    return nota
