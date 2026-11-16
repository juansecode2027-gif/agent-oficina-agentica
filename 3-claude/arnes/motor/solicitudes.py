"""Solicitudes: lo que un agente necesitó y no tenía (una herramienta, un comando, un paquete o una ruta).

Un agente al que se le niega algo NO frena la corrida: sigue con lo que sí puede hacer y deja la solicitud.
Aquí se guarda, y se guarda también **qué parte del trabajo quedó sin hacer por eso**, para poder completarla
cuando Juanse decida. Juanse las ve todas juntas en la aprobación final.

Un archivo por pedido distinto en `3-claude/catalogo-herramientas/solicitudes/`, con un contador de cuántas veces
llegó (así se decide si vale la pena añadirlo al catálogo). El estado y la decisión los cambia Juanse a mano y esta
herramienta nunca los pisa. Es código determinístico: no llama a Claude.
"""
from __future__ import annotations

import re
import unicodedata
from datetime import date
from pathlib import Path

TIPOS = ("herramienta", "comando", "paquete", "ruta", "otro")
SIN_DECISION = "Pendiente. Juanse decide en la aprobación: aprobar (se añade al catálogo y a los permisos), rechazar o aplazar."
CAB = "| Fecha | Corrida | Paso | Agente | Origen | Motivo |"


def _slug(texto: str) -> str:
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode("ascii").lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:60] or "sin-nombre"


def id_de(tipo: str, pedido: str) -> str:
    return f"{tipo if tipo in TIPOS else 'otro'}-{_slug(pedido)}"


def _una_linea(x) -> str:
    return re.sub(r"\s+", " ", str(x or "")).strip()


def _celda(x) -> str:
    return _una_linea(x).replace("|", "\\|")


def _leer(ruta: Path) -> dict:
    """El archivo de una solicitud como datos (para sumarle una vez más sin perder lo que Juanse escribió)."""
    texto = ruta.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n", texto, re.S)
    meta = dict(l.split(": ", 1) for l in (m.group(1).splitlines() if m else []) if ": " in l)

    def seccion(titulo: str) -> str:
        r = re.search(rf"\n## {re.escape(titulo)}\n(.*?)(?=\n## |\Z)", texto, re.S)
        return r.group(1).strip("\n") if r else ""
    filas = [l for l in seccion("Cuándo se pidió").splitlines() if l.startswith("|") and not l.startswith(("| Fecha", "|---"))]
    viñetas = lambda s: [l[2:] for l in seccion(s).splitlines() if l.startswith("- ")]
    return {"meta": meta, "filas": filas, "partes": viñetas("Qué parte del trabajo quedó sin hacer"),
            "para_que": viñetas("Para qué lo necesitaba"), "decision": seccion("Decisión de Juanse") or SIN_DECISION}


def _escribir(ruta: Path, d: dict) -> None:
    meta = d["meta"]
    cuerpo = [
        "---", *(f"{k}: {meta[k]}" for k in ("id", "tipo", "pedido", "estado", "veces", "primera", "ultima", "pedida_por")), "---", "",
        f"# Solicitud: {meta['pedido']} ({meta['tipo']})", "", "## Cuándo se pidió", "", CAB, "|---|---|---|---|---|---|", *d["filas"], "",
        "## Qué parte del trabajo quedó sin hacer", "", *([f"- {x}" for x in d["partes"]] or ["- (el agente no lo explicó)"]), "",
        "## Para qué lo necesitaba", "", *([f"- {x}" for x in d["para_que"]] or ["- (el agente no lo explicó)"]), "",
        "## Decisión de Juanse", "", d["decision"], ""]
    ruta.write_text("\n".join(cuerpo), encoding="utf-8")


def registrar(solicitudes: list[dict], carpeta: Path, corrida: str, hoy: str | None = None) -> list[Path]:
    """Crea o actualiza un archivo por cada pedido distinto. Responde los archivos tocados."""
    hoy = hoy or date.today().isoformat()
    carpeta = Path(carpeta)
    carpeta.mkdir(parents=True, exist_ok=True)
    tocados: list[Path] = []
    for s in solicitudes:
        pedido = _una_linea(s.get("pedido"))
        if not pedido:
            continue
        tipo = s.get("tipo") if s.get("tipo") in TIPOS else "otro"
        ruta = carpeta / f"{id_de(tipo, pedido)}.md"
        if ruta.is_file():
            d = _leer(ruta)
            d["meta"]["veces"] = str(int(d["meta"].get("veces", "0")) + 1)
            d["meta"]["ultima"] = hoy
            quienes = [x for x in d["meta"].get("pedida_por", "").split(", ") if x]
        else:
            d = {"meta": {"id": ruta.stem, "tipo": tipo, "pedido": pedido, "estado": "pendiente", "veces": "1", "primera": hoy, "ultima": hoy,
                          "pedida_por": ""}, "filas": [], "partes": [], "para_que": [], "decision": SIN_DECISION}
            quienes = []
        agente = _una_linea(s.get("agente")) or "?"
        if agente not in quienes:
            quienes.append(agente)
        d["meta"]["pedida_por"] = ", ".join(quienes)
        d["filas"].append(f"| {hoy} | {_celda(corrida)} | {_celda(s.get('paso'))} | {_celda(agente)} | {_celda(s.get('origen'))} | {_celda(s.get('motivo'))} |")
        for clave, campo in (("partes", "parte_pendiente"), ("para_que", "para_que")):
            texto = _una_linea(s.get(campo))
            if texto:
                linea = f"({agente}, paso {_una_linea(s.get('paso')) or '?'}) {texto}"
                if linea not in d[clave]:
                    d[clave].append(linea)
        _escribir(ruta, d)
        tocados.append(ruta)
    return tocados


def estado_de(tipo: str, pedido: str, carpeta: Path) -> str | None:
    """El estado que Juanse le puso a un pedido (pendiente, aprobada, rechazada o aplazada); None si no tiene archivo."""
    ruta = Path(carpeta) / f"{id_de(tipo if tipo in TIPOS else 'otro', _una_linea(pedido))}.md"
    return _leer(ruta)["meta"].get("estado") if ruta.is_file() else None


def texto_aprobacion(solicitudes: list[dict]) -> str:
    """Lo que Juanse lee en la aprobación: cada pedido, quién lo pidió y qué parte del trabajo quedó sin hacer."""
    agrupadas: dict[tuple[str, str], dict] = {}
    for s in solicitudes:
        pedido = _una_linea(s.get("pedido"))
        if not pedido:
            continue
        clave = (s.get("tipo") if s.get("tipo") in TIPOS else "otro", pedido)
        g = agrupadas.setdefault(clave, {"quienes": [], "partes": []})
        a = f"{_una_linea(s.get('agente')) or '?'} (paso {_una_linea(s.get('paso')) or '?'})"
        if a not in g["quienes"]:
            g["quienes"].append(a)
        parte = _una_linea(s.get("parte_pendiente"))
        if parte and parte not in g["partes"]:
            g["partes"].append(parte)
    if not agrupadas:
        return ""
    lineas = [f"Solicitudes de herramientas o permisos ({len(agrupadas)}): el trabajo siguió sin ellas. Decide si se aprueban."]
    for (tipo, pedido), g in agrupadas.items():
        lineas.append(f"- [{tipo}] {pedido} · lo pidió {', '.join(g['quienes'])}" + (f" · quedó sin hacer: {'; '.join(g['partes'])}" if g["partes"] else ""))
    return "\n".join(lineas)
