"""Guardia de herramientas: decide si un agente puede usar una herramienta con esos argumentos.

Es la fuente de verdad de los permisos en tiempo de ejecución. Usa `permisos.py` (rutas por agente y paquetes) y
el catálogo de herramientas (qué comandos de terminal existen). Es código determinístico: no llama a Claude.

Dos usos:
  - como función (`decidir`), que prueban los tests;
  - como hook `PreToolUse` de Claude Code (`python -I guardia.py --piso ... --agente ... --copia ...`): lee de la
    entrada estándar la herramienta que el agente quiere usar y responde con código 0 (permite) o 2 (niega, y
    el motivo sale por el error estándar para que el agente lo lea). Cada decisión queda en el registro.

Reglas: lo que no está permitido explícitamente se niega; las herramientas propias (MCP, como `buscar`) solo reciben
la pregunta; nunca `.env` ni `.git`; la terminal solo acepta los
comandos exactos del catálogo, sin `;`, `&&`, `|`, redirecciones ni sustituciones.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from permisos import ENTRADA, cargar_catalogo, cargar_permisos, coincide, prohibida, puede_editar, puede_instalar, ve, ve_documentos_de  # noqa: E402

LECTURA = {"Read", "Glob", "Grep"}
ESCRITURA = {"Edit", "Write", "MultiEdit"}
METACARACTERES = (";", "&", "|", ">", "<", "`", "$(", "\n", "\r")

# qué acepta cada «<marcador>» de un comando del catálogo
MARCADORES = {
    "pregunta": r'[^"`$\\]*', "agente": r'[^"`$\\]*', "paso": r'[^"`$\\]*', "n": r"\d+",
    "paquete": r"@?[A-Za-z0-9_.\-]+(?:/[A-Za-z0-9_.\-]+)?", "corpus": r"[A-Za-z0-9_\-]+", "piso": r"[A-Za-z0-9_\-]+",
    "carpeta": r"[A-Za-z0-9_./\-]+",
    # Backend: la carpeta es una de dos, y el archivo es un .js que no empieza con «-» (un `-r` cargaría y ejecutaría código)
    "carpeta_backend": r"(?:backend|server)", "archivo": r"(?!-)[A-Za-z0-9_./\-]+\.(?:js|cjs|mjs)",
}
OTRO_MARCADOR = r'[^"`$\\;&|<>]*'


def tools_sdk(catalogo: dict[str, dict], herramientas: list[str]) -> set[str]:
    """Nombres de herramientas de Claude Code que corresponden a las del catálogo de este agente."""
    nombres: set[str] = set()
    for h in herramientas:
        for n in re.split(r"[,\s]+", str(catalogo.get(h, {}).get("sdk", ""))):
            if n in LECTURA | ESCRITURA | {"Bash"}:
                nombres.add(n)
    return nombres


def tools_mcp(catalogo: dict[str, dict], herramientas: list[str]) -> dict[str, dict]:
    """Herramientas propias (servidores MCP) de este agente: {nombre en Claude Code: entrada del catálogo}.
    En el catálogo se reconocen por un `sdk` que empieza con `mcp__` y un bloque `mcp` con el programa a lanzar."""
    return {str(catalogo[h]["sdk"]): catalogo[h] for h in herramientas
            if str(catalogo.get(h, {}).get("sdk", "")).startswith("mcp__") and catalogo[h].get("mcp")}


def _plantilla_a_regex(plantilla: str) -> re.Pattern:
    out, i = "", 0
    for m in re.finditer(r"<([a-z_]+)>", plantilla):
        out += re.escape(plantilla[i:m.start()])
        out += f"(?P<{m.group(1)}>{MARCADORES.get(m.group(1), OTRO_MARCADOR)})"
        i = m.end()
    return re.compile(out + re.escape(plantilla[i:]) + r"\Z")


def comando_permitido(comando: str, plantillas: list[str]) -> tuple[bool, re.Match | None]:
    comando = comando.strip()
    if any(m in comando for m in METACARACTERES):
        return False, None
    for p in plantillas:
        m = _plantilla_a_regex(p).match(comando)
        if m:
            return True, m
    return False, None


def _absoluta(copia: Path, ruta: str) -> Path:
    """Las rutas relativas se cuentan siempre desde la copia (el directorio de trabajo del agente)."""
    p = Path(ruta)
    return (p if p.is_absolute() else Path(copia) / p).resolve()


def _relativa(raiz: Path, absoluta: Path) -> str | None:
    """La ruta dentro de `raiz` con `/`, o None si queda fuera."""
    try:
        return absoluta.relative_to(Path(raiz).resolve()).as_posix()
    except ValueError:
        return None


def decidir(permisos: dict, catalogo: dict[str, dict], agente: str, herramienta: str, entrada: dict,
            copia: Path, docs: Path | None = None) -> tuple[bool, str]:
    """(permitido, motivo). `copia` es el directorio de trabajo; `docs` la carpeta de documentos de la corrida
    (cada agente escribe solo en `docs/<agente>/` y lee todo `docs/`)."""
    a = permisos.get("agentes", {}).get(agente)
    if not a:
        return False, f"{agente} no tiene permisos escritos"
    if herramienta == "StructuredOutput":  # con --json-schema, así entrega Claude Code el resultado; no toca archivos ni comandos
        return True, "entrega del resultado"
    hs = a["herramientas"]
    propias = tools_mcp(catalogo, hs)
    if herramienta in propias:
        # la herramienta propia recibe solo la pregunta: la oficina la fija el arnés al lanzarla, no el agente
        if set(entrada) - {"pregunta"}:
            return False, "la búsqueda solo recibe la pregunta"
        pregunta = entrada.get("pregunta")
        if not isinstance(pregunta, str) or not pregunta.strip() or len(pregunta) > 500:
            return False, "la pregunta va de 1 a 500 caracteres"
        return True, "búsqueda en la biblioteca de su piso"
    disponibles = tools_sdk(catalogo, hs)
    if herramienta not in disponibles:
        return False, f"{agente} no tiene la herramienta {herramienta}"
    copia = Path(copia)
    docs = Path(docs) if docs else None

    if herramienta in LECTURA:
        ruta = entrada.get("file_path") or entrada.get("path") or ""
        if ".." in str(entrada.get("pattern", "")).replace("\\", "/").split("/"):
            return False, "el patrón sale de la copia"
        mira = ve(permisos, agente)   # A82: qué ve este agente
        if not ruta:
            if not mira["copia"]:   # sin ruta se busca en el directorio de trabajo; quien no ve la copia tiene que decir dónde
                return False, f"{agente} no lee la copia del repositorio: indica la ruta de los documentos que sí puede leer"
            return True, "lee en la copia"
        absoluta = _absoluta(copia, ruta)
        rel_docs = _relativa(docs, absoluta) if docs else None
        if rel_docs is not None:   # primero los documentos, por si la carpeta de la corrida quedara dentro de la copia
            if prohibida(rel_docs):
                return False, f"nunca se lee {rel_docs}"
            dueno = rel_docs.split("/")[0] if rel_docs not in ("", ".") else ""
            if (mira["documentos_de"] is not None or dueno == ENTRADA) and not (dueno and ve_documentos_de(permisos, agente, dueno)):
                return False, f"{agente} no lee los documentos de {dueno or 'todos los agentes'}"
            return True, "lectura permitida"
        rel = _relativa(copia, absoluta)
        if rel is not None:
            if prohibida(rel):
                return False, f"nunca se lee {rel}"
            if not mira["copia"]:
                return False, f"{agente} no lee la copia del repositorio"
            return True, "lectura permitida"
        return False, f"{ruta} está fuera de la copia"

    if herramienta in ESCRITURA:
        ruta = entrada.get("file_path") or ""
        if not ruta:
            return False, "falta la ruta"
        absoluta = _absoluta(copia, ruta)
        if docs and "escribir-documento" in hs:
            propia = _relativa(docs / agente, absoluta)
            if propia is not None and not prohibida(propia):
                return True, "documento en su carpeta"
        rel = _relativa(copia, absoluta)
        if rel is None:
            return False, f"{ruta} está fuera de la copia y de su carpeta de documentos"
        if puede_editar(permisos, agente, rel):
            return True, "ruta permitida"
        return False, f"{agente} no puede editar {rel}"

    if herramienta == "Bash":
        plantillas = [c for h in hs if "Bash" in str(catalogo.get(h, {}).get("sdk", "")) for c in catalogo[h].get("comandos", [])]
        ok, m = comando_permitido(str(entrada.get("command", "")), plantillas)
        if not ok:
            return False, "comando fuera del catálogo o con encadenados"
        paquete = m.groupdict().get("paquete") if m else None
        if paquete and not puede_instalar(permisos, agente, paquete):
            return False, f"el paquete {paquete} pide la aprobación de Juanse"
        return True, "comando del catálogo"

    return False, f"{herramienta} no está en el catálogo"


def _registrar(ruta: str | None, agente: str, herramienta: str, permitido: bool, motivo: str, entrada: dict) -> None:
    if not ruta:
        return
    destino = (entrada.get("file_path") or entrada.get("command") or entrada.get("path") or entrada.get("pattern")
               or entrada.get("pregunta") or "")
    linea = {"ts": datetime.now(timezone.utc).isoformat(timespec="seconds"), "agente": agente, "herramienta": herramienta,
             "permitido": permitido, "motivo": motivo, "objetivo": str(destino)[:200]}
    Path(ruta).parent.mkdir(parents=True, exist_ok=True)
    with open(ruta, "a", encoding="utf-8") as f:
        f.write(json.dumps(linea, ensure_ascii=False) + "\n")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Hook PreToolUse del arnés")
    ap.add_argument("--piso", required=True)
    ap.add_argument("--agente", required=True)
    ap.add_argument("--copia", required=True)
    ap.add_argument("--docs")
    ap.add_argument("--registro")
    args = ap.parse_args(argv)
    try:
        evento = json.loads(sys.stdin.read() or "{}")
        herramienta, entrada = str(evento.get("tool_name", "")), evento.get("tool_input") or {}
        permitido, motivo = decidir(cargar_permisos(args.piso), cargar_catalogo(), args.agente, herramienta, entrada,
                                    Path(args.copia), Path(args.docs) if args.docs else None)
    except Exception as e:  # ante cualquier duda, se niega
        permitido, herramienta, entrada, motivo = False, "?", {}, f"la guardia falló y por seguridad niega: {e}"
    _registrar(args.registro, args.agente, herramienta, permitido, motivo, entrada)
    if permitido:
        return 0
    print(f"Denegado por el arnés: {motivo}.", file=sys.stderr)
    return 2


if __name__ == "__main__":
    # con `python -I` Python ignora PYTHONUTF8: se fija a mano para que el motivo de la negativa llegue sin deformarse
    # (y la entrada: Claude Code manda el JSON en UTF-8; leído con la página de códigos de Windows, «Documentación» llega deformada)
    sys.stdin.reconfigure(encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    raise SystemExit(main())
