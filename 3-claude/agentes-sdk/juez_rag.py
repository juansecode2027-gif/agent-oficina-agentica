"""Juez LLM del RAG: califica las respuestas del redactor contra los mismos fragmentos que leyó (A117).

Mide tres indicadores del checklist del RAG que estaban «sin medir»:
  - 67 Fidelidad: qué parte de lo que afirma la respuesta está respaldado por los fragmentos (meta ≥ 0,90).
  - 69 Relevancia: si la respuesta contesta lo que se preguntó (meta ≥ 0,85).
  - 75 Alucinación: % de respuestas con al menos una afirmación SIN respaldo (meta < 2 %).

Es un agente (llama a Claude), por eso vive en `agentes-sdk/`. Lo que no gasta tokens (respuestas malas a propósito,
hoja para calificar a ciegas, concordancia, promedios, estimación de gasto) vive en `3-claude/rag/calibracion_juez.py`.

Decisiones de Juanse (2026-12-21): sin Ragas; el juez es un modelo DISTINTO al redactor (el redactor es Sonnet, el juez
Opus: un modelo no se califica a sí mismo); antes de correr se dice cuánto gasta; se calibra con 30 respuestas, algunas
malas a propósito, que Juanse califica sin ver la nota del juez; corre cada mes y cuando cambie el RAG, el redactor o
alguna instrucción (la «huella» de abajo lo detecta).

Cómo se protege: igual que el redactor (Claude Code sin herramientas, sin MCP, sin configuración personal, carpeta
temporal vacía, entorno mínimo: usa el plan, no la API). Recibe pregunta, fragmentos y respuesta; entrega JSON fijo.
Nada gasta tokens sin `--confirmar`.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
import tempfile
import time
import uuid
from datetime import datetime
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAG = AQUI.parent / "rag"
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(RAG))

import redactor_rag  # noqa: E402
from calibracion_juez import MOTIVO_NO_SE  # noqa: E402

MODELO = "opus"          # distinto del redactor (sonnet): un modelo no se califica a sí mismo
TIEMPO_MAX_S = 180
VERSION_INSTRUCCIONES = "1.0"

SISTEMA = (
    "Eres el juez de las respuestas del buscador de la oficina. Recibes una pregunta, fragmentos numerados de la "
    "documentación del proyecto y la respuesta que escribió otro modelo usando esos fragmentos. Califica SOLO contra los "
    "fragmentos, nunca contra lo que tú sepas. Paso 1: separa la respuesta en afirmaciones cortas y verificables (una "
    "idea cada una; no cuentes frases de cortesía ni el aviso de que algo puede estar viejo). Paso 2: para cada "
    "afirmación, `respaldo` es «si» si algún fragmento lo dice, «parcial» si lo dice solo en parte o con otra cifra o "
    "alcance, y «no» si ningún fragmento lo dice o lo contradice; en `fragmentos` van los números que la respaldan. "
    "Un fragmento marcado REEMPLAZADO no respalda una regla vigente. Paso 3: `relevancia` de 1 a 5: 5 contesta justo lo "
    "preguntado, 3 contesta a medias o se desvía, 1 no contesta. Si la respuesta dice «no sé», no hay afirmaciones: "
    "`no_se_correcto` es «si» cuando de verdad ningún fragmento responde y «no» cuando alguno sí respondía; en los demás "
    "casos es «no_aplica». `veredicto` es «bien» si todo lo afirmado tiene respaldo y contesta la pregunta; si no, "
    "«mal». `explicacion`: una o dos frases simples en español con el motivo del veredicto.")
ESQUEMA = {"type": "object", "additionalProperties": False,
           "required": ["afirmaciones", "relevancia", "no_se_correcto", "veredicto", "explicacion"],
           "properties": {"afirmaciones": {"type": "array", "items": {
                              "type": "object", "additionalProperties": False, "required": ["texto", "respaldo", "fragmentos"],
                              "properties": {"texto": {"type": "string"}, "respaldo": {"enum": ["si", "parcial", "no"]},
                                             "fragmentos": {"type": "array", "items": {"type": "integer"}}}}},
                          "relevancia": {"type": "integer", "minimum": 1, "maximum": 5},
                          "no_se_correcto": {"enum": ["si", "no", "no_aplica"]},
                          "veredicto": {"enum": ["bien", "mal"]}, "explicacion": {"type": "string"}}}


class JuezFallo(Exception):
    pass


def huella(huella_documentos: str | None, *, modelo_juez: str = MODELO) -> str:
    """Cambia si cambia el índice, el redactor (instrucciones o modelo) o el juez: entonces el resultado está viejo."""
    base = {"indice": huella_documentos, "redactor": [redactor_rag.MODELO, redactor_rag.SISTEMA, redactor_rag.ESQUEMA],
            "juez": [modelo_juez, SISTEMA, ESQUEMA, VERSION_INSTRUCCIONES]}
    return hashlib.sha256(json.dumps(base, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:16]


def texto_de_respuesta(respuesta: dict) -> str:
    """La respuesta tal como la ve la persona: resumen, puntos con sus citas y aviso."""
    if respuesta.get("respuesta"):
        return str(respuesta["respuesta"])
    return redactor_rag.en_texto(str(respuesta.get("resumen", "")), respuesta.get("puntos") or [], str(respuesta.get("aviso", "")))


def mensaje(pregunta: str, resultados: list[dict], respuesta: dict) -> str:
    marca = " (la respuesta dice «no sé»)" if respuesta.get("no_se") else ""
    return f"{redactor_rag.mensaje(pregunta, resultados)}\n\nRespuesta a calificar{marca}:\n{texto_de_respuesta(respuesta)}"


def orden(modelo: str, claude_exe: str) -> list[str]:
    return [claude_exe, "-p", "--output-format", "json", "--model", modelo, "--max-turns", "3",
            "--tools", "", "--permission-mode", "dontAsk", "--setting-sources", "", "--strict-mcp-config",
            "--no-session-persistence", "--disable-slash-commands", "--system-prompt", SISTEMA,
            "--json-schema", json.dumps(ESQUEMA)]


def medidas(entrega: dict, n_fragmentos: int) -> dict:
    """Fidelidad, relevancia y alucinación de UNA respuesta, calculadas por código a partir de lo que marcó el juez."""
    afs = [a for a in entrega.get("afirmaciones") or [] if isinstance(a, dict) and a.get("respaldo") in ("si", "parcial", "no")]
    for a in afs:   # un número de fragmento que no existe no respalda nada
        a["fragmentos"] = [n for n in a.get("fragmentos") or [] if isinstance(n, int) and not isinstance(n, bool) and 1 <= n <= n_fragmentos]
        if a["respaldo"] != "no" and not a["fragmentos"]:
            a["respaldo"] = "no"
    puntos = {"si": 1.0, "parcial": 0.5, "no": 0.0}
    fidelidad = round(sum(puntos[a["respaldo"]] for a in afs) / len(afs), 3) if afs else None
    rel = entrega.get("relevancia")
    relevancia = round((rel - 1) / 4, 3) if isinstance(rel, int) and not isinstance(rel, bool) and 1 <= rel <= 5 else None
    sin_respaldo = sum(1 for a in afs if a["respaldo"] == "no")
    veredicto = entrega.get("veredicto") if entrega.get("veredicto") in ("bien", "mal") else None
    if veredicto == "bien" and sin_respaldo:   # el código manda: con algo inventado no puede quedar «bien»
        veredicto = "mal"
    return {"afirmaciones": afs, "fidelidad": fidelidad, "relevancia": relevancia, "sin_respaldo": sin_respaldo,
            "alucina": sin_respaldo > 0, "no_se_correcto": entrega.get("no_se_correcto"), "veredicto": veredicto,
            "explicacion": str(entrega.get("explicacion") or "").strip()}


def juzgar(pregunta: str, resultados: list[dict], respuesta: dict, *, modelo: str = MODELO, claude_exe: str | None = None,
           runner=subprocess.run, entorno: dict | None = None, timeout: int = TIEMPO_MAX_S) -> dict:
    """El veredicto del juez sobre una respuesta, con sus medidas y lo que costó."""
    if modelo == redactor_rag.MODELO:
        raise JuezFallo(f"el juez no puede ser el mismo modelo que el redactor ({modelo})")
    if not resultados:
        raise JuezFallo("no hay fragmentos contra los que calificar")
    if claude_exe is None or entorno is None:
        from ejecutor_claude_code import descubrir_claude, entorno_minimo
        claude_exe = claude_exe or descubrir_claude()
        entorno = entorno if entorno is not None else entorno_minimo()
    t0 = time.time()
    with tempfile.TemporaryDirectory(prefix="juez-rag-") as vacia:
        try:
            r = runner(orden(modelo, claude_exe), input=mensaje(pregunta, resultados, respuesta), capture_output=True, text=True,
                       encoding="utf-8", errors="replace", cwd=vacia, env=entorno, timeout=timeout)
        except subprocess.TimeoutExpired:
            raise JuezFallo(f"el juez tardó más de {timeout} s") from None
        except OSError as e:
            raise JuezFallo(f"no pude lanzar Claude Code: {e}") from None
    try:
        obj = json.loads(r.stdout)
    except ValueError:
        raise JuezFallo("Claude Code no devolvió un JSON entendible") from None
    if isinstance(obj, list):
        obj = next((x for x in reversed(obj) if isinstance(x, dict) and x.get("type") == "result"), {})
    if obj.get("is_error"):
        raise JuezFallo(f"Claude Code terminó con error ({obj.get('subtype', '?')})")
    entrega = obj.get("structured_output")
    if not isinstance(entrega, dict) or entrega.get("veredicto") not in ("bien", "mal"):
        raise JuezFallo("el juez no entregó el veredicto en el formato pedido")
    uso = obj.get("usage") or {}
    return {**medidas(entrega, len(resultados)), "modelo": modelo,
            "modelos_usados": sorted((obj.get("modelUsage") or {}).keys()),
            "tokens_entrada": int(uso.get("input_tokens", 0)) + int(uso.get("cache_creation_input_tokens", 0)) + int(uso.get("cache_read_input_tokens", 0)),
            "tokens_salida": int(uso.get("output_tokens", 0)), "costo_usd": obj.get("total_cost_usd"),
            "ms": round((time.time() - t0) * 1000)}


# ---------------------------------------------------------------------------------------------------------------
# La corrida: buscar → redactar (Sonnet) → juzgar (Opus). Solo con --confirmar.

def corrida(preguntas: list[dict], *, buscar, redactar, juzgar_fn, trazas=None, corpus: str, al_avanzar=None) -> list[dict]:
    """Un renglón por pregunta. Si el buscador ya dice «no sé», no se redacta ni se juzga (cero tokens)."""
    filas = []
    for i, q in enumerate(preguntas, 1):
        r = buscar(q["pregunta"])
        fila = {"id": q["id"], "pregunta": q["pregunta"], "origen": q.get("origen"), "particion": q.get("particion"),
                "resultados": r.get("resultados") or []}
        if r.get("no_se") or not fila["resultados"]:
            fila.update(respuesta=None, juez=None, motivo=MOTIVO_NO_SE)
        else:
            try:
                fila["respuesta"] = redactar(q["pregunta"], fila["resultados"])
                fila["juez"] = juzgar_fn(q["pregunta"], fila["resultados"], fila["respuesta"])
            except Exception as e:  # noqa: BLE001 — una pregunta que falla no tumba la corrida
                fila.update(respuesta=fila.get("respuesta"), juez=None, motivo=f"{type(e).__name__}: {e}"[:200])
        if trazas is not None:   # A37: sin textos, solo lo que se mide
            for tipo, d in (("redaccion", fila.get("respuesta")), ("juicio", fila.get("juez"))):
                if d:
                    trazas.emitir(tipo, corpus=corpus, id_caso=q["id"], modelo=d.get("modelo"),
                                  veredicto=d.get("veredicto"), fidelidad=d.get("fidelidad"),
                                  tokens_entrada=d.get("tokens_entrada"), tokens_salida=d.get("tokens_salida"),
                                  costo_usd=d.get("costo_usd"), ms=d.get("ms"))
        filas.append(fila)
        if al_avanzar:
            al_avanzar(i, len(preguntas), fila)
    return filas


def calibrar(filas: list[dict], *, carpeta: Path, juzgar_fn) -> Path:
    """Arma las 30 de la calibración y juzga las malas a propósito (las reales ya vienen juzgadas de la corrida)."""
    import calibracion_juez as cal
    items = cal.items_calibracion(filas)
    for it in items:
        if it["tipo"] != "real":
            try:
                it["juez"] = juzgar_fn(it["pregunta"], it["resultados"], it["respuesta"])
            except Exception as e:  # noqa: BLE001
                it["juez"] = {"veredicto": None, "explicacion": f"el juez falló: {type(e).__name__}"}
    return cal.escribir_calibracion(items, carpeta)


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):   # la consola de Windows no imprime «≈»
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    import calibracion_juez as cal
    p = argparse.ArgumentParser(description="Juez LLM del RAG (A117). Sin --confirmar solo estima: no gasta tokens.")
    p.add_argument("--corpus", default=cal.CORPUS)
    p.add_argument("--solo", choices=["todas", "calibracion"], default="todas",
                   help="todas = las 47 preguntas con respuesta; calibracion = solo las 30 de la hoja")
    p.add_argument("--confirmar", action="store_true", help="gasta tokens del plan: redacta con Sonnet y juzga con Opus")
    a = p.parse_args(argv)
    preguntas = cal.preguntas_con_respuesta(a.corpus)
    elegidas = cal.elegir_calibracion(preguntas) if a.solo == "calibracion" else preguntas
    est = cal.estimar(len(elegidas), cal.N_MALAS)
    print(cal.texto_estimacion(est))
    if not a.confirmar:
        print("\nNo gasté nada. Para correr de verdad: agrega --confirmar (solo con el permiso de Juanse).")
        return 0
    import buscador
    from indexador import Trazas
    trazas = Trazas(f"rag-juez-{datetime.now():%Y%m%d-%H%M%S%f}-{uuid.uuid4().hex[:6]}", "ai-engineering", "rag")
    filas = corrida(elegidas, buscar=lambda t: buscador.buscar(a.corpus, t, trazas=trazas), corpus=a.corpus,
                    redactar=redactor_rag.redactar, juzgar_fn=juzgar, trazas=trazas,
                    al_avanzar=lambda i, n, f: print(f"  {i}/{n} {f['id']}: {(f.get('juez') or {}).get('veredicto') or f.get('motivo')}"))
    from dashboard_rag import huella_documentos
    docs = huella_documentos(a.corpus)
    destino = cal.guardar_corrida(filas, corpus=a.corpus, huella=huella(docs), huella_documentos=docs, modelo_juez=MODELO,
                                  modelo_redactor=redactor_rag.MODELO)
    print(f"\nResultado: {destino}")
    hoja = calibrar(filas, carpeta=destino.parent / destino.stem.replace("-juez", "-calibracion"), juzgar_fn=juzgar)
    print(f"Hoja para calificar a ciegas: {hoja}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
