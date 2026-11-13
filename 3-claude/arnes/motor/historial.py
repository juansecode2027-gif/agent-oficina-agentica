"""Historial de corridas: un resumen LIMPIO de cada corrida, pensado para guardarse en Git y alimentar los evals.

Las trazas crudas y los documentos de los agentes pueden traer datos de los repositorios, así que Git los ignora y viven solo en el
computador de Juanse (por eso hay respaldo mensual: `3-claude/arnes/respaldo.py`). Este módulo saca de ellas lo que NO es contenido:
versiones, tokens, tiempos, vueltas y el veredicto por criterio. Eso sí se versiona, y con eso se construyen los evals de regresión,
los indicadores de calidad y el Loop 4 aunque se pierda el computador.

Qué lleva un resumen (todo derivado de la traza):
  - de la corrida: piso, orquestación, estado final, vueltas, tokens, duración, un código corto del repositorio (nunca su nombre);
  - de cada paso: agente, modelo, intento, tokens, turnos, tiempo, costo estimado y caché, y la versión de su ficha;
  - de cada revisión: la rúbrica con su versión y su hash, y la calificación criterio por criterio (ids, cumple o no, sin calificar);
  - las vueltas de corrección y las aprobaciones.
Qué NO lleva, a propósito: el resumen de cada paso, el nombre de los documentos, el nombre del repositorio, rutas, ni evidencia de hallazgos.

Uso (desde la raíz del repositorio):
    python -I 3-claude/arnes/motor/historial.py <corrida>
    python -I 3-claude/arnes/motor/historial.py <corrida> --raiz-trazas D:\\oficina\\trazas --carpeta D:\\oficina\\historial
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from trazas import RAIZ_CLAUDE, leer  # noqa: E402

VERSION_HISTORIAL = 1
CARPETA_HISTORIAL = RAIZ_CLAUDE / "evals" / "historial"
# eventos que se unen al paso que los produjo (el motor los marca con su paso y su agente)
DEL_PASO = ("uso_claude_code", "ficha_aplicada", "rubrica_aplicada", "calificacion_rubrica")
YA_TRATADOS = {"corrida_iniciada", "corrida_terminada", "paso_iniciado", "paso_terminado", "correccion", "aprobacion_respondida", *DEL_PASO}


def codigo_corto(nombre: str | None) -> str | None:
    """Un código corto y estable del nombre de un repositorio: sirve para reconocerlo entre corridas sin escribir su nombre."""
    return hashlib.sha256(nombre.encode("utf-8")).hexdigest()[:8] if nombre else None


def _segundos(a: str | None, b: str | None) -> float | None:
    try:
        return round((datetime.fromisoformat(b) - datetime.fromisoformat(a)).total_seconds(), 1)
    except (TypeError, ValueError):
        return None


def resumen_de_corrida(eventos: list[dict]) -> dict:
    """Convierte la traza de una corrida en su resumen limpio. Es una función pura: no lee ni escribe nada."""
    if not eventos:
        raise ValueError("la traza no tiene eventos")
    inicio = next((e for e in eventos if e["tipo"] == "corrida_iniciada"), {})
    fin = next((e for e in reversed(eventos) if e["tipo"] == "corrida_terminada"), {})
    pasos: list[dict] = []
    ultimo: dict[tuple, dict] = {}
    for e in eventos:
        clave = (e.get("paso"), e.get("agente"))
        if e["tipo"] == "paso_terminado":
            entrada = {"paso": e.get("paso"), "agente": e.get("agente"), "modelo": e.get("modelo"), "intento": e.get("intento"), "vuelta": e.get("vuelta"),
                       "tokens_entrada": e.get("tokens_entrada", 0), "tokens_salida": e.get("tokens_salida", 0)}
            entrada["tokens"] = entrada["tokens_entrada"] + entrada["tokens_salida"]
            pasos.append(entrada)
            ultimo[clave] = entrada
        elif e["tipo"] in DEL_PASO and clave in ultimo:
            p = ultimo[clave]
            if e["tipo"] == "uso_claude_code":
                p.update({"turnos": e.get("turnos"), "duracion_ms": e.get("duracion_ms"), "costo_estimado_usd": e.get("costo_estimado_usd"),
                          "tokens_cache_lectura": e.get("tokens_cache_lectura")})
            elif e["tipo"] == "ficha_aplicada":
                p["ficha"] = {"version": e.get("version"), "estado": e.get("estado_ficha")}
            elif e["tipo"] == "rubrica_aplicada":
                p["rubrica"] = {"nombre": e.get("rubrica"), "version": e.get("version"), "sha": e.get("sha")}
            else:  # calificacion_rubrica
                total, cumplen, completa = e.get("total", 0), e.get("cumplen", []), bool(e.get("completa"))
                p["calificacion"] = {"total": total, "cumplen": cumplen, "no_cumplen": e.get("no_cumplen", []), "sin_calificar": e.get("sin_calificar", []),
                                     "ids_desconocidos": e.get("ids_desconocidos", []), "bloquean": e.get("bloquean", 0),
                                     "hallazgos_que_bloquean": e.get("hallazgos_que_bloquean", 0), "completa": completa,
                                     "calidad": round(100 * len(cumplen) / total, 1) if completa and total else None}
    correcciones = [{"paso": e.get("paso"), "vuelta": e.get("vuelta"), "responsables": e.get("responsables", []), "vuelve_a": e.get("vuelve_a", [])}
                    for e in eventos if e["tipo"] == "correccion"]
    aprobaciones = [{"etiqueta": e.get("etiqueta"), "aprobada": bool(e.get("aprobada")), "desde": e.get("desde")}
                    for e in eventos if e["tipo"] == "aprobacion_respondida"]
    otros = Counter(e["tipo"] for e in eventos if e["tipo"] not in YA_TRATADOS)
    return {
        "version": VERSION_HISTORIAL,
        "corrida": eventos[0]["corrida"], "piso": eventos[0].get("piso"), "orquestacion": eventos[0].get("orquestacion"),
        "repositorio_codigo": codigo_corto(inicio.get("repositorio")),
        "inicio": inicio.get("ts") or eventos[0].get("ts"), "fin": fin.get("ts") or eventos[-1].get("ts"),
        "segundos": _segundos(inicio.get("ts") or eventos[0].get("ts"), fin.get("ts") or eventos[-1].get("ts")),
        "estado": fin.get("estado", "sin cerrar"), "vueltas": fin.get("vueltas", 0), "tokens": fin.get("tokens", sum(p["tokens"] for p in pasos)),
        "pasos": pasos, "correcciones": correcciones, "aprobaciones": aprobaciones, "otros_eventos": dict(sorted(otros.items())),
    }


def exportar(corrida: str, raiz_trazas: Path | None = None, carpeta: Path | None = None) -> Path:
    """Lee la traza de la corrida y escribe su resumen en la carpeta del historial. Se puede repetir: reescribe el mismo archivo."""
    if not re.fullmatch(r"[A-Za-z0-9_\-]+", corrida):
        raise ValueError(f"nombre de corrida no válido: {corrida!r}")
    resumen = resumen_de_corrida(leer(corrida, raiz_trazas))
    destino = Path(carpeta or CARPETA_HISTORIAL)
    destino.mkdir(parents=True, exist_ok=True)
    ruta = destino / f"{corrida}.json"
    ruta.write_text(json.dumps(resumen, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return ruta


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("corrida", help="id de la corrida, por ejemplo fab-ai-engineering-20261116-100000")
    ap.add_argument("--raiz-trazas", help="carpeta de las trazas (por defecto, la de la memoria episódica)")
    ap.add_argument("--carpeta", help="dónde escribir el resumen (por defecto, 3-claude/evals/historial/)")
    a = ap.parse_args(argv)
    try:
        print("Escrito:", exportar(a.corrida, Path(a.raiz_trazas) if a.raiz_trazas else None, Path(a.carpeta) if a.carpeta else None))
    except (FileNotFoundError, ValueError) as e:
        print("No se pudo:", e)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
