"""Herramienta `buscar` para los agentes: un servidor MCP mínimo que le pregunta al buscador de la oficina.

El arnés lo lanza por cada agente (`--mcp-config` de Claude Code) con la oficina ya fijada:

    python -I 3-claude/rag/herramienta_buscar.py --oficina backend-apis

Qué hace y qué no:
  - El agente solo manda la `pregunta`. La oficina la pone el arnés al lanzarlo: el agente no puede pedir otra
    ni ver documentos de otro piso (permisos por fragmento, 2026-12-07).
  - No carga ningún modelo: le pregunta al ÚNICO buscador encendido (`servidor.py`, puerto y clave en
    `3-claude/arnes/estado-local/rag-servidor.json`). Así varios agentes a la vez no llenan la tarjeta gráfica.
  - Si el buscador está apagado, responde con un error que el agente puede leer y declarar en `solicitudes`.
  - Solo usa la biblioteca estándar y no llama a Claude: es código determinístico.

Protocolo: JSON-RPC 2.0 por la entrada y la salida estándar, un mensaje por línea (transporte stdio de MCP).
"""
from __future__ import annotations

import argparse
import http.client
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SESION = AQUI.parent / "arnes" / "estado-local" / "rag-servidor.json"
NOMBRE = "buscar"
MAX_PREGUNTA = 500
MAX_TEXTO = 1200          # caracteres por fragmento que se le devuelven al agente
ESPERA_S = 60
OFICINA = re.compile(r"^[a-z0-9-]{1,40}$")
VERSION_PROTOCOLO = "2025-06-18"

DESCRIPCION = (
    "Busca en la biblioteca de la oficina (documentación, decisiones, reglas y fichas) y devuelve los fragmentos que "
    "responden la pregunta, cada uno con su cita `archivo#sección`, su fecha y si sigue vigente. Si no hay fuente, "
    "responde «no sé». Úsala antes de suponer una regla o una decisión del proyecto, y pon la cita en `fuentes` con "
    "tipo `cita`. Solo ves los documentos generales y los de tu piso.")
ESQUEMA = {"type": "object", "additionalProperties": False, "required": ["pregunta"],
           "properties": {"pregunta": {"type": "string", "minLength": 1, "maxLength": MAX_PREGUNTA,
                                       "description": "La pregunta en lenguaje natural, por ejemplo «¿quién aplica las migraciones?»"}}}


class BuscadorApagado(Exception):
    pass


def preguntar(pregunta: str, oficina: str, corpus: str, sesion: Path = SESION) -> dict:
    """Le pregunta al servidor del buscador. Lanza BuscadorApagado si no está encendido o falla."""
    try:
        datos = json.loads(Path(sesion).read_text(encoding="utf-8"))
        puerto, clave = int(datos["puerto"]), str(datos["clave"])
    except (OSError, ValueError, KeyError, TypeError):
        raise BuscadorApagado("el buscador de la oficina está apagado (no hay sesión abierta)") from None
    cuerpo = json.dumps({"pregunta": pregunta, "corpus": corpus, "oficina": oficina}, ensure_ascii=False).encode("utf-8")
    con = http.client.HTTPConnection("127.0.0.1", puerto, timeout=ESPERA_S)
    try:
        con.request("POST", "/api/buscar", cuerpo, {"Content-Type": "application/json", "X-Clave": clave,
                                                    "Host": f"127.0.0.1:{puerto}"})
        r = con.getresponse()
        texto = r.read().decode("utf-8", "replace")
    except OSError:
        raise BuscadorApagado("el buscador de la oficina no responde") from None
    finally:
        con.close()
    try:
        respuesta = json.loads(texto)
    except ValueError:
        raise BuscadorApagado("el buscador devolvió una respuesta ilegible") from None
    if r.status != 200:
        raise BuscadorApagado(f"el buscador rechazó la búsqueda: {respuesta.get('error', r.status)}")
    return respuesta


def formatear(r: dict) -> str:
    """Lo que lee el agente: citas primero, texto recortado, sin puntajes internos."""
    if r.get("modo") == "indicador":
        return f"{r.get('respuesta')} Es la cifra que calcula el código: cítala tal cual, no la redondees ni la supongas."
    if r.get("no_se"):
        return f"No sé: {r.get('motivo') or 'la biblioteca no tiene una fuente para esa pregunta'}. No lo supongas: dilo en tu resumen."
    partes = [f"⚠ {a.get('mensaje', '')} Choca con: {', '.join(a.get('choca_con') or []) or '—'}" for a in r.get("avisos") or []]
    for i, x in enumerate(r.get("resultados") or [], 1):
        estado = "vigente" if x.get("vigente", True) else "REEMPLAZADA: no la uses como regla vigente"
        texto = str(x.get("texto", ""))
        texto = texto[:MAX_TEXTO] + ("…" if len(texto) > MAX_TEXTO else "")
        partes.append(f"{i}. `{x.get('cita')}` · {x.get('fecha') or 'sin fecha'} · {estado}\n{texto}")
    return "\n\n".join(partes) or "No sé: la búsqueda no devolvió fragmentos."


def atender(mensaje: dict, oficina: str, corpus: str, sesion: Path = SESION) -> dict | None:
    """Una respuesta JSON-RPC para un mensaje, o None si es una notificación."""
    metodo, ident = mensaje.get("method"), mensaje.get("id")
    if ident is None:
        return None

    def ok(resultado):
        return {"jsonrpc": "2.0", "id": ident, "result": resultado}

    if metodo == "initialize":
        version = (mensaje.get("params") or {}).get("protocolVersion") or VERSION_PROTOCOLO
        return ok({"protocolVersion": version, "capabilities": {"tools": {}},
                   "serverInfo": {"name": "biblioteca", "version": "1.0"}})
    if metodo == "ping":
        return ok({})
    if metodo == "tools/list":
        return ok({"tools": [{"name": NOMBRE, "description": DESCRIPCION, "inputSchema": ESQUEMA}]})
    if metodo == "tools/call":
        params = mensaje.get("params") or {}
        if params.get("name") != NOMBRE:
            return {"jsonrpc": "2.0", "id": ident, "error": {"code": -32602, "message": f"herramienta desconocida: {params.get('name')}"}}
        args = params.get("arguments") or {}
        pregunta = args.get("pregunta") if isinstance(args, dict) else None
        if not isinstance(pregunta, str) or not pregunta.strip() or len(pregunta) > MAX_PREGUNTA:
            return ok({"isError": True, "content": [{"type": "text", "text": f"Escribe una pregunta de 1 a {MAX_PREGUNTA} caracteres."}]})
        try:
            texto, error = formatear(preguntar(pregunta.strip(), oficina, corpus, sesion)), False
        except BuscadorApagado as e:
            texto, error = (f"No se pudo buscar: {e}. Sigue sin la biblioteca y decláralo en `solicitudes` "
                            "(pedido: «buscador de la oficina encendido»)."), True
        return ok({"isError": error, "content": [{"type": "text", "text": texto}]})
    return {"jsonrpc": "2.0", "id": ident, "error": {"code": -32601, "message": f"método no soportado: {metodo}"}}


def main(argv=None, entrada=None, salida=None) -> int:
    ap = argparse.ArgumentParser(description="Herramienta MCP `buscar` del arnés")
    ap.add_argument("--oficina", required=True)
    ap.add_argument("--corpus", default="biblioteca-oficina")
    a = ap.parse_args(argv)
    if not OFICINA.match(a.oficina):
        print("oficina inválida", file=sys.stderr)
        return 2
    entrada = entrada or sys.stdin
    salida = salida or sys.stdout
    for linea in entrada:
        if not linea.strip():
            continue
        try:
            mensaje = json.loads(linea)
        except ValueError:
            respuesta = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "JSON inválido"}}
        else:
            respuesta = atender(mensaje, a.oficina, a.corpus) if isinstance(mensaje, dict) else None
        if respuesta is not None:
            salida.write(json.dumps(respuesta, ensure_ascii=False) + "\n")
            salida.flush()
    return 0


if __name__ == "__main__":
    # con `python -I` Python ignora PYTHONUTF8: se fija a mano para no deformar tildes
    sys.stdin.reconfigure(encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
