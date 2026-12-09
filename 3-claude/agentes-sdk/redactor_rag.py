"""Redactor del Chat RAG: lee los fragmentos que encontró el buscador y contesta la pregunta en pocas líneas, con citas.

EN PRUEBA (2026-12-08). Juanse pidió el botón «Redactar respuesta» para probarlo; la decisión A40 (el RAG no redacta)
sigue vigente hasta que él decida con lo que vea. Solo corre cuando alguien pulsa el botón: buscar sigue gratis.

Es un agente (llama a Claude), por eso vive en `agentes-sdk/` y no junto al buscador. Lo usa `3-claude/rag/servidor.py`.

Cómo se protege:
  - Claude Code SIN herramientas (`--tools ""`), sin servidores MCP, sin configuración personal ni sesión guardada,
    en una carpeta temporal vacía y con el entorno mínimo (P42): usa el plan de Juanse, no la API.
  - Recibe solo la pregunta y los fragmentos numerados, con su fecha. Entrega JSON con forma fija: un resumen, puntos
    (cada uno con los NÚMEROS de sus fragmentos) y un aviso. Las citas las pone el código a partir de esos números;
    un número que no existe se descarta.
  - Si los fragmentos no alcanzan, debe decir «no sé». Una respuesta sin ninguna cita válida se marca para revisar.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))

MODELO = "sonnet"
MAX_TEXTO = 1500        # caracteres por fragmento que lee el modelo
TIEMPO_MAX_S = 120

SISTEMA = (
    "Eres el redactor del buscador de la oficina. Recibes una pregunta y fragmentos numerados de la documentación del "
    "proyecto. Contesta en español, simple y directo, usando SOLO lo que dicen los fragmentos; no agregues nada de tu "
    "conocimiento. Forma de la respuesta: `resumen` es una frase que contesta de una vez; `puntos` son de 0 a 7 ideas "
    "cortas (una línea cada una), solo si la respuesta tiene varias partes, y cada punto lleva en `citas` los números "
    "de los fragmentos que lo sostienen; `citas` (fuera de los puntos) sostiene el resumen; `aviso` va vacío salvo que "
    "algo pueda estar desactualizado, se contradiga o quede sin responder. No escribas los números entre corchetes "
    "dentro de los textos ni uses Markdown. Si dos fragmentos dicen cosas distintas, vale el de fecha más reciente y "
    "lo dices en `aviso`. Un fragmento marcado REEMPLAZADO no vale como regla vigente. Si los fragmentos no responden "
    "la pregunta, `no_se` es verdadero y el resumen lo dice en una frase.")
NUMEROS = {"type": "array", "items": {"type": "integer"}}
ESQUEMA = {"type": "object", "additionalProperties": False, "required": ["resumen", "puntos", "citas", "aviso", "no_se"],
           "properties": {"resumen": {"type": "string"},
                          "puntos": {"type": "array", "items": {"type": "object", "additionalProperties": False,
                                     "required": ["texto", "citas"],
                                     "properties": {"texto": {"type": "string"}, "citas": NUMEROS}}},
                          "citas": NUMEROS, "aviso": {"type": "string"}, "no_se": {"type": "boolean"}}}


class RedactorFallo(Exception):
    pass


def fecha_de(x: dict) -> str | None:
    """La fecha del fragmento: la del documento si la tiene; si no, la que lleva el nombre del archivo."""
    if x.get("fecha"):
        return str(x["fecha"])
    halladas = re.findall(r"20\d\d-\d\d-\d\d", str(x.get("cita", "")).split("#")[0])
    return halladas[-1] if halladas else None


def mensaje(pregunta: str, resultados: list[dict]) -> str:
    partes = [f"Pregunta: {pregunta}", "", "Fragmentos:"]
    for i, x in enumerate(resultados, 1):
        texto = str(x.get("texto", ""))[:MAX_TEXTO]
        estado = "" if x.get("vigente", True) else " [REEMPLAZADO]"
        fecha = f" (fecha: {fecha_de(x)})" if fecha_de(x) else ""
        partes.append(f"\n[{i}] {x.get('cita')}{fecha}{estado}\n{texto}")
    return "\n".join(partes)


def orden(modelo: str, claude_exe: str) -> list[str]:
    return [claude_exe, "-p", "--output-format", "json", "--model", modelo, "--max-turns", "3",
            "--tools", "", "--permission-mode", "dontAsk", "--setting-sources", "", "--strict-mcp-config",
            "--no-session-persistence", "--disable-slash-commands", "--system-prompt", SISTEMA,
            "--json-schema", json.dumps(ESQUEMA)]


def en_texto(resumen: str, puntos: list[dict], aviso: str) -> str:
    """La misma respuesta como texto ordenado, para las pantallas que solo muestran `respuesta`."""
    bloques = [resumen]
    if puntos:
        bloques.append("\n".join(f"• {q['texto']} " + "".join(f"[{n}]" for n in q["citas"]) for q in puntos))
    if aviso:
        bloques.append(f"Ojo: {aviso}")
    return "\n\n".join(b.rstrip() for b in bloques)


def redactar(pregunta: str, resultados: list[dict], *, modelo: str = MODELO, claude_exe: str | None = None,
             runner=subprocess.run, entorno: dict | None = None, timeout: int = TIEMPO_MAX_S) -> dict:
    """La respuesta redactada, sus citas (verificadas contra los fragmentos) y lo que costó."""
    if not resultados:
        raise RedactorFallo("no hay fragmentos que leer")
    if claude_exe is None or entorno is None:
        from ejecutor_claude_code import descubrir_claude, entorno_minimo  # import tardío: el servidor arranca sin cargar el arnés
        claude_exe = claude_exe or descubrir_claude()
        entorno = entorno if entorno is not None else entorno_minimo()
    t0 = time.time()
    with tempfile.TemporaryDirectory(prefix="redactor-rag-") as vacia:   # sin CLAUDE.md ni archivos del proyecto alrededor
        try:
            r = runner(orden(modelo, claude_exe), input=mensaje(pregunta, resultados), capture_output=True, text=True,
                       encoding="utf-8", errors="replace", cwd=vacia, env=entorno, timeout=timeout)
        except subprocess.TimeoutExpired:
            raise RedactorFallo(f"el redactor tardó más de {timeout} s") from None
        except OSError as e:
            raise RedactorFallo(f"no pude lanzar Claude Code: {e}") from None
    try:
        obj = json.loads(r.stdout)
    except ValueError:
        raise RedactorFallo("Claude Code no devolvió un JSON entendible" + (f": {r.stderr.strip()[:200]}" if r.stderr else "")) from None
    if isinstance(obj, list):
        obj = next((x for x in reversed(obj) if isinstance(x, dict) and x.get("type") == "result"), {})
    if obj.get("is_error"):
        raise RedactorFallo(f"Claude Code terminó con error ({obj.get('subtype', '?')})")
    entrega = obj.get("structured_output")
    if not isinstance(entrega, dict) or not isinstance(entrega.get("resumen"), str):
        raise RedactorFallo("el redactor no entregó la respuesta en el formato pedido")
    usadas, malas = {}, []

    def validas(lista) -> list[int]:
        buenas = []
        for n in lista if isinstance(lista, list) else []:
            if isinstance(n, int) and not isinstance(n, bool) and 1 <= n <= len(resultados):
                usadas[n] = True
                buenas.append(n)
            else:
                malas.append(n)
        return list(dict.fromkeys(buenas))

    validas(entrega.get("citas"))
    puntos = [{"texto": q["texto"].strip(), "citas": validas(q.get("citas"))} for q in entrega.get("puntos") or []
              if isinstance(q, dict) and isinstance(q.get("texto"), str) and q["texto"].strip()]
    resumen, aviso = entrega["resumen"].strip(), str(entrega.get("aviso") or "").strip()
    citas = [{"n": n, "cita": resultados[n - 1].get("cita")} for n in sorted(usadas)]
    uso = obj.get("usage") or {}
    no_se = bool(entrega.get("no_se"))
    return {"respuesta": en_texto(resumen, puntos, aviso), "resumen": resumen, "puntos": puntos, "aviso": aviso,
            "no_se": no_se, "citas": citas,
            "revisar": not no_se and not citas,   # afirma algo sin apoyarse en ningún fragmento válido
            "descartadas": len(malas),
            "modelo": modelo, "modelos_usados": sorted((obj.get("modelUsage") or {}).keys()),
            "tokens_entrada": int(uso.get("input_tokens", 0)) + int(uso.get("cache_creation_input_tokens", 0)) + int(uso.get("cache_read_input_tokens", 0)),
            "tokens_salida": int(uso.get("output_tokens", 0)), "costo_usd": obj.get("total_cost_usd"),
            "ms": round((time.time() - t0) * 1000)}
