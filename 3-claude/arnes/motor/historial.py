"""Historial de corridas: un resumen LIMPIO de cada corrida, pensado para guardarse en Git y alimentar los evals.

Las trazas crudas y los documentos de los agentes pueden traer datos de los repositorios, así que Git los ignora y viven solo en el
computador de Juanse (por eso hay respaldo mensual: `3-claude/arnes/respaldo.py`). Este módulo saca de ellas lo que NO es contenido:
versiones, tokens, tiempos, vueltas y el veredicto por criterio. Eso sí se versiona, y con eso se construyen los evals de regresión,
los indicadores de calidad y el Loop 4 aunque se pierda el computador.

Qué lleva un resumen (todo derivado de la traza):
  - de la corrida: piso, orquestación, estado final, vueltas, tokens, duración, un código corto del repositorio (nunca su nombre);
  - de cada paso: agente, modelo, intento, tokens, turnos, tiempo, costo estimado y caché, y la versión de su ficha;
  - de cada revisión: la rúbrica con su versión y su hash, y la calificación criterio por criterio (ids, cumple o no, sin calificar);
  - las vueltas de corrección y las aprobaciones;
  - si fue de prueba y qué versiones iban sin aprobar (A91);
  - el pronóstico que se mostró antes de lanzarla (A114): solo números, para compararlo después con lo que gastó;
  - si quedó cerrada, cuántas veces se reanudó y qué pasos se cortaron a medias (A68). Una corrida sin cierre se puede exportar
    igual: sale con estado «sin cerrar» y sus pasos sin terminar en `pasos_cortados`.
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
DEL_PASO = ("uso_claude_code", "ficha_aplicada", "rubrica_aplicada", "calificacion_rubrica", "fuentes_verificadas")
YA_TRATADOS = {"corrida_iniciada", "corrida_terminada", "paso_iniciado", "paso_terminado", "correccion", "aprobacion_respondida",
               "ruta_modelo", "ruta_pasos", "tamano_medido", "corrida_reanudada", "versiones_comprobadas", "pronostico", *DEL_PASO}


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
    # el cierre vale solo si después no se reanudó (una corrida pausada y retomada tiene dos cierres: manda el último)
    i_fin = max((i for i, e in enumerate(eventos) if e["tipo"] == "corrida_terminada"), default=-1)
    i_rea = max((i for i, e in enumerate(eventos) if e["tipo"] == "corrida_reanudada"), default=-1)
    fin = eventos[i_fin] if i_fin > i_rea else {}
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
            elif e["tipo"] == "fuentes_verificadas":
                p["fuentes"] = {k: e.get(k, 0) for k in ("total", "verificadas", "falsas", "sin_comprobar")}
            elif e["tipo"] == "ficha_aplicada":
                p["ficha"] = {"version": e.get("version"), "estado": e.get("estado_ficha")}
            elif e["tipo"] == "rubrica_aplicada":
                p["rubrica"] = {"nombre": e.get("rubrica"), "enfoque": e.get("enfoque"), "version": e.get("version"), "sha": e.get("sha")}
            else:  # calificacion_rubrica
                total, cumplen, completa = e.get("total", 0), e.get("cumplen", []), bool(e.get("completa"))
                p["calificacion"] = {"total": total, "cumplen": cumplen, "no_cumplen": e.get("no_cumplen", []), "sin_calificar": e.get("sin_calificar", []),
                                     "ids_desconocidos": e.get("ids_desconocidos", []), "bloquean": e.get("bloquean", 0),
                                     "hallazgos_que_bloquean": e.get("hallazgos_que_bloquean", 0), "completa": completa,
                                     "por_codigo": e.get("por_codigo", []), "sin_comprobar_por_codigo": e.get("sin_comprobar_por_codigo", []),
                                     "calidad": round(100 * len(cumplen) / total, 1) if completa and total else None}
    correcciones = [{"paso": e.get("paso"), "vuelta": e.get("vuelta"), "responsables": e.get("responsables", []), "vuelve_a": e.get("vuelve_a", [])}
                    for e in eventos if e["tipo"] == "correccion"]
    aprobaciones = [{"etiqueta": e.get("etiqueta"), "aprobada": bool(e.get("aprobada")), "desde": e.get("desde")}
                    for e in eventos if e["tipo"] == "aprobacion_respondida"]
    reanudaciones = [{"ts": e.get("ts"), "desde_estado": e.get("desde_estado"), "pasos_recuperados": e.get("pasos_recuperados", 0),
                      "aprobaciones_recuperadas": e.get("aprobaciones_recuperadas", 0), "tokens_recuperados": e.get("tokens_recuperados", 0),
                      "pasos_cortados": e.get("pasos_cortados", [])} for e in eventos if e["tipo"] == "corrida_reanudada"]
    # lo que se cortó a medias: se pagó y no dejó resultado (sus tokens no se conocen, el proceso murió antes de contarlos)
    cortados = [c for r in reanudaciones for c in r["pasos_cortados"]]
    if not fin:
        from puntos_control import pasos_sin_terminar   # import local: el historial no depende de los puntos para lo demás
        cortados += pasos_sin_terminar(eventos)
    otros = Counter(e["tipo"] for e in eventos if e["tipo"] not in YA_TRATADOS)
    router = _router(eventos, pasos)
    versiones = [e for e in eventos if e["tipo"] == "versiones_comprobadas"]
    pronostico = next((e for e in eventos if e["tipo"] == "pronostico"), None)   # el primero: el de antes de lanzar, no el de una reanudación
    return {
        "version": VERSION_HISTORIAL,
        "corrida": eventos[0]["corrida"], "piso": eventos[0].get("piso"), "orquestacion": eventos[0].get("orquestacion"),
        "repositorio_codigo": codigo_corto(inicio.get("repositorio")), "caso": inicio.get("caso"),
        # A91: una corrida de prueba (o que alguna vez se retomó como prueba) no cuenta para la línea base ni para comparar
        "prueba": any(e.get("prueba") for e in versiones), "sin_aprobar": sorted({k for e in versiones for k in e.get("sin_aprobar", [])}),
        "inicio": inicio.get("ts") or eventos[0].get("ts"), "fin": fin.get("ts") or eventos[-1].get("ts"),
        "segundos": _segundos(inicio.get("ts") or eventos[0].get("ts"), fin.get("ts") or eventos[-1].get("ts")),
        "estado": fin.get("estado", "sin cerrar"), "vueltas": fin.get("vueltas", 0), "tokens": fin.get("tokens", sum(p["tokens"] for p in pasos)),
        "cerrada": bool(fin), "reanudaciones": reanudaciones, "pasos_cortados": cortados,
        "pasos": pasos, "correcciones": correcciones, "aprobaciones": aprobaciones, "router": router, "otros_eventos": dict(sorted(otros.items())),
        "pronostico": _pronostico(pronostico),
    }


def _pronostico(e: dict | None) -> dict | None:
    """Del evento, solo lo que sirve para comparar: tamaños, tokens, factor y base."""
    if not e:
        return None
    campos = ("minimo", "tipico", "maximo", "minimo_sin_ajuste", "tipico_sin_ajuste")
    return {"version": e.get("version"), "tamano_por_defecto": e.get("tamano_por_defecto"), "factor": e.get("factor"), "base": e.get("base"),
            "por_tamano": {t: {k: v.get(k) for k in campos} for t, v in (e.get("por_tamano") or {}).items() if isinstance(v, dict)}}


def _router(eventos: list[dict], pasos: list[dict]) -> dict | None:
    """Lo que decidió el router (A50). En modo sombra los pasos corrieron igual: sus tokens y su costo reales dicen cuánto se habría ahorrado."""
    rutas = [e for e in eventos if e["tipo"] in ("ruta_modelo", "ruta_pasos", "tamano_medido")]
    if not rutas:
        return None
    bajan = [{"paso": e.get("paso"), "agente": e.get("agente"), "intento": e.get("intento"), "ficha": e.get("modelo_ficha"),
              "router": e.get("modelo_router"), "aplicada": bool(e.get("aplicada")), "motivo": e.get("motivo")}
             for e in rutas if e["tipo"] == "ruta_modelo" and e.get("cambia")]
    sobran = sorted({s for e in rutas if e["tipo"] == "ruta_pasos" for s in e.get("sobran", [])})
    aplicadas = any(e.get("aplicada") for e in rutas if e["tipo"] == "ruta_pasos")
    claves_bajan = {(b["paso"], b["intento"]) for b in bajan if not b["aplicada"]}
    corridos_que_sobraban = [p for p in pasos if p["paso"] in sobran] if not aplicadas else []
    return {
        "modo": next((e.get("modo") for e in rutas if e.get("modo")), None),
        "tamano": next((e.get("tamano") for e in rutas if e["tipo"] == "tamano_medido"), None),
        "modelos_que_bajan": bajan,
        "pasos_que_sobran": sobran, "pasos_omitidos_de_verdad": aplicadas,
        # en sombra: lo que costaron de verdad los pasos que el router habría quitado o bajado (el ahorro posible sale de aquí)
        "tokens_de_pasos_que_sobraban": sum(p["tokens"] for p in corridos_que_sobraban),
        "costo_de_pasos_que_sobraban_usd": round(sum(p.get("costo_estimado_usd") or 0 for p in corridos_que_sobraban), 4),
        "costo_de_pasos_que_bajarian_usd": round(sum(p.get("costo_estimado_usd") or 0 for p in pasos if (p["paso"], p["intento"]) in claves_bajan), 4),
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
