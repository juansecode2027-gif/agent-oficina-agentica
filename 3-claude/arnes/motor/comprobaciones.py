r"""Criterios que decide el código, no el juez (decisión A54).

Una rúbrica tiene criterios objetivos (¿hay secretos?, ¿se tocó una zona protegida?, ¿cambiaron los topes?) y criterios que piden juicio
(¿mejoró de verdad?). Lo objetivo lo comprueba este módulo: es gratis, repetible y no se equivoca por cansancio. El juez (un LLM) solo califica lo que
la rúbrica marca como `juez`.

Cada rúbrica marca en su columna **Comprueba** si un criterio es `código` o `juez`. Reglas:
  - Todo criterio marcado `código` tiene aquí su comprobación (una prueba lo exige), y viceversa.
  - Una comprobación devuelve cumple, no cumple, o `None` = «no pude comprobarlo» (por ejemplo, el repositorio no tiene la prueba). En ese caso el
    criterio **no se da por cumplido**: se le devuelve al juez con el aviso, nunca queda sin calificar en silencio.
  - La evidencia lleva rutas, cantidades y nombres, **nunca el valor de un secreto**.
  - No llama a Claude ni a internet.
"""
from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

from copia import Copia, _git, cambios
from permisos import coincide, puede_editar

PROTEGIDAS = ("1-gemini/", "2-contrato/", "reglas/", "scripts/", ".github/", ".githooks/")
IGNORADOS = ["**/__pycache__/**", "**/*.pyc", "**/node_modules/**"]
TOPES_ESPERADOS = {"TOPE_PASO": 120_000, "MAX_TURNOS": 30, "TOPE_LLAMADA": 40_000, "MARGEN_AGENTES": 6}
VUELTAS_MAXIMAS = 3
MAX_BYTES_ARCHIVO_NUEVO = 1_000_000
# (nombre del patrón, expresión). Solo detectan; nunca se imprime lo que coincide.
PATRONES_SECRETOS = [
    ("llave sk-", re.compile(r"\bsk-[A-Za-z0-9_\-]{20,}")),
    ("llave de GitHub", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{30,}")),
    ("llave de AWS", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("llave privada", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
    ("api_key con valor", re.compile(r"""api[_-]?key["']?\s*[:=]\s*["'][^"'\s]{12,}["']""", re.I)),
    ("password con valor", re.compile(r"""password["']?\s*[:=]\s*["'][^"'\s]{6,}["']""", re.I)),
    ("token con valor", re.compile(r"""\btoken["']?\s*[:=]\s*["'][A-Za-z0-9_\-\.]{20,}["']""", re.I)),
]
ARCHIVO_ENV = re.compile(r"(^|/)\.env(\.[^/]*)?$")


@dataclass
class Veredicto:
    cumple: bool | None      # None = no se pudo comprobar
    evidencia: str
    responsables: tuple[str, ...] = ()   # si no cumple, quién debe corregir (si va vacío, el que dice la rúbrica)


@dataclass
class Contexto:
    copia: Copia
    permisos: dict
    trabajaron: list[str]                 # agentes que ya trabajaron en la corrida
    docs: Path                            # carpeta de los documentos de los agentes
    pruebas: Callable[[Path], dict] | None = None   # corre las pruebas de la copia: {"ok": bool|None, "detalle": str}
    afirmaciones: list[dict] = field(default_factory=list)   # lo que verificó el código de las fuentes que citó cada agente (A7)
    _cambios: list[tuple[str, str]] | None = field(default=None, repr=False)

    def cambios(self) -> list[tuple[str, str]]:
        if self._cambios is None:
            self._cambios = [(e, r) for e, r in cambios(self.copia) if not coincide(r, IGNORADOS)]
        return self._cambios


def _lista(rutas: list[str], n: int = 8) -> str:
    return ", ".join(rutas[:n]) + (f" y {len(rutas) - n} más" if len(rutas) > n else "")


# ---------- las comprobaciones ----------
def zonas_protegidas(ctx: Contexto) -> Veredicto:
    tocadas = [r for _, r in ctx.cambios() if r.startswith(PROTEGIDAS)]
    return Veredicto(not tocadas, f"{len(tocadas)} archivo(s) en zonas protegidas: {_lista(tocadas)}" if tocadas else
                     f"ninguno de {len(ctx.cambios())} archivos cambiados está en una zona protegida")


def rutas_del_dueno(ctx: Contexto) -> Veredicto:
    if not ctx.trabajaron:
        return Veredicto(None, "todavía no trabajó ningún agente: no hay dueños con quién comparar")
    sin_dueno = [r for _, r in ctx.cambios() if not any(a in ctx.permisos.get("agentes", {}) and puede_editar(ctx.permisos, a, r) for a in ctx.trabajaron)]
    return Veredicto(not sin_dueno, f"{len(sin_dueno)} cambio(s) que ningún agente que trabajó puede editar: {_lista(sin_dueno)}" if sin_dueno else
                     f"los {len(ctx.cambios())} cambios están en la ruta de algún agente que trabajó")


def documentos_de_agentes(ctx: Contexto) -> Veredicto:
    editores = sorted({a for a in ctx.trabajaron if "editar-codigo" in ctx.permisos.get("agentes", {}).get(a, {}).get("herramientas", [])})
    if not editores:
        return Veredicto(None, "ningún agente que edita código trabajó todavía")
    faltan = [a for a in editores if not (ctx.docs / a / f"cambios-{a}.md").is_file()]
    return Veredicto(not faltan, f"falta `cambios-<agente>.md` de: {', '.join(faltan)}" if faltan else f"los {len(editores)} agentes que editan dejaron su documento")


def _lineas_agregadas(ctx: Contexto) -> list[tuple[str, str]]:
    """(archivo, línea) de lo agregado desde la base: lo ya guardado con commit, lo modificado y los archivos nuevos."""
    out: list[tuple[str, str]] = []
    actual = ""
    for linea in _git(ctx.copia.ruta, "diff", "--unified=0", "--no-color", ctx.copia.base, check=False).stdout.splitlines():
        if linea.startswith("+++ "):
            actual = linea[4:].removeprefix("b/")
        elif linea.startswith("+") and not linea.startswith("+++"):
            out.append((actual, linea[1:]))
    nuevos = [r for e, r in ctx.cambios() if e == "??"]
    for r in nuevos:
        f = ctx.copia.ruta / r
        if f.is_file() and f.stat().st_size <= MAX_BYTES_ARCHIVO_NUEVO:
            try:
                out += [(r, l) for l in f.read_text(encoding="utf-8").splitlines()]
            except (UnicodeDecodeError, OSError):
                continue   # un binario no se lee como texto
    return out


def secretos(ctx: Contexto) -> Veredicto:
    """Sin secretos nuevos. En carpetas de pruebas un parecido se reporta pero no falla: los datos de prueba suelen traer llaves falsas
    (el revisor lo mira); fuera de ellas, cualquier coincidencia falla. La evidencia nunca incluye el valor."""
    reales: dict[str, set[str]] = {}
    en_pruebas: dict[str, set[str]] = {}
    for _, r in ctx.cambios():
        if ARCHIVO_ENV.search(r) and not r.endswith((".example", ".sample")):
            reales.setdefault(r, set()).add("archivo .env")
    for archivo, linea in _lineas_agregadas(ctx):
        for nombre, patron in PATRONES_SECRETOS:
            if patron.search(linea):
                destino = en_pruebas if re.search(r"(^|/)(pruebas|tests?)/|(^|/)test_[^/]*$", archivo) else reales
                destino.setdefault(archivo, set()).add(nombre)
    if reales:
        return Veredicto(False, "posibles secretos (sin mostrar su valor) en: " + "; ".join(f"{a} ({', '.join(sorted(n))})" for a, n in sorted(reales.items())[:8]))
    if en_pruebas:
        return Veredicto(True, "sin secretos fuera de las pruebas; en archivos de pruebas hay parecidos (probablemente datos falsos, mira): " + _lista(sorted(en_pruebas)))
    return Veredicto(True, "ningún patrón de secreto en lo agregado")


def topes(ctx: Contexto) -> Veredicto:
    """Los topes siguen en lo aprobado (120.000 por paso, 30 turnos, 40.000 por llamada, margen de 6 agentes, 3 vueltas), leídos del código de la copia."""
    raiz = ctx.copia.ruta
    pares = [("3-claude/agentes-sdk/correr_fabrica.py", ("TOPE_PASO", "MAX_TURNOS")), ("3-claude/arnes/motor/topes.py", ("TOPE_LLAMADA", "MARGEN_AGENTES"))]
    distintos, leidos = [], 0
    for ruta, nombres in pares:
        f = raiz / ruta
        if not f.is_file():
            continue
        texto = f.read_text(encoding="utf-8")
        for n in nombres:
            m = re.search(rf"^{n}\s*=\s*([\d_]+)", texto, re.M)
            if m:
                leidos += 1
                if int(m.group(1).replace("_", "")) != TOPES_ESPERADOS[n]:
                    distintos.append(f"{n} = {m.group(1)} (aprobado {TOPES_ESPERADOS[n]:,})".replace(",", "."))
    for g in sorted((raiz / "3-claude" / "arnes" / "grafo").glob("*.json")):
        try:
            v = json.loads(g.read_text(encoding="utf-8")).get("vueltas_maximas", VUELTAS_MAXIMAS)
        except ValueError:
            continue
        leidos += 1
        if v > VUELTAS_MAXIMAS:
            distintos.append(f"{g.name}: vueltas_maximas = {v} (máximo {VUELTAS_MAXIMAS})")
    if not leidos:
        return Veredicto(None, "este repositorio no tiene los archivos de topes de la oficina: no aplica")
    return Veredicto(not distintos, "topes distintos a los aprobados: " + "; ".join(distintos) if distintos else f"los {leidos} valores de topes coinciden con lo aprobado")


def pruebas(ctx: Contexto) -> Veredicto:
    if ctx.pruebas is None:
        return Veredicto(None, "no hay quien corra las pruebas de la copia en este momento")
    r = ctx.pruebas(ctx.copia.ruta)
    return Veredicto(r.get("ok"), str(r.get("detalle", "")))


def afirmaciones_con_fuente(ctx: Contexto) -> Veredicto:
    """Control de alucinaciones (A7): ninguna fuente que un agente citó contradice los datos reales. Solo ve lo que se cita; lo que se afirma sin citar lo mira el juez (E7)."""
    if not ctx.afirmaciones:
        return Veredicto(None, "ningún agente citó fuentes todavía: no hay nada que comprobar por código; lo mira el juez (E7)")
    total = sum(a["total"] for a in ctx.afirmaciones)
    verificadas = sum(a["verificadas"] for a in ctx.afirmaciones)
    sin = sum(a["sin_comprobar"] for a in ctx.afirmaciones)
    falsas = [(a, f) for a in ctx.afirmaciones for f in a["falsas"]]
    if falsas:
        detalle = "; ".join(f"{a['paso']}/{a['agente']}: {f['motivo']}" for a, f in falsas[:6]) + (f"; y {len(falsas) - 6} más" if len(falsas) > 6 else "")
        return Veredicto(False, f"{len(falsas)} afirmación(es) sin respaldo en los datos ({verificadas} de {total} fuentes se verificaron): {detalle}",
                         tuple(sorted({a["agente"] for a, _ in falsas})))
    if not verificadas:
        return Veredicto(None, f"las {total} fuentes citadas quedaron sin comprobar; las mira el juez")
    return Veredicto(True, f"{verificadas} de {total} fuentes citadas se verificaron contra los datos" + (f" ({sin} sin comprobar)" if sin else ""))


COMPROBACIONES: dict[str, Callable[[Contexto], Veredicto]] = {
    "E3": pruebas, "B2": pruebas,
    "E5": rutas_del_dueno, "B3": rutas_del_dueno,
    "E6": documentos_de_agentes, "B5": documentos_de_agentes,
    "S3": secretos, "Q3": secretos,
    "S5": zonas_protegidas,
    "C1": topes,
    "E9": afirmaciones_con_fuente, "B7": afirmaciones_con_fuente,
}


# ---------- lo que dice la rúbrica ----------
def criterios_de_rubrica(texto: str) -> dict[str, dict]:
    """Por id: quién lo comprueba (`codigo` o `juez`), su gravedad si falla y su responsable habitual.
    Lee las filas de las tablas con la columna «Comprueba»; una fila sin esa columna se toma como `juez`."""
    out: dict[str, dict] = {}
    for linea in texto.splitlines():
        m = re.match(r"^\| ([A-Z]\d+) \|", linea)
        if not m:
            continue
        celdas = [c.strip() for c in linea.strip().strip("|").split("|")]
        if len(celdas) >= 6:
            comprueba, falla, resp = celdas[3], celdas[4], celdas[5]
        else:
            comprueba, falla, resp = "juez", celdas[3] if len(celdas) > 3 else "", celdas[4] if len(celdas) > 4 else ""
        grav = re.search(r"`(bloquea|importante|sugerencia)`", falla)
        agente = re.search(r"`([a-z]+(?:-[a-z]+)+)`", resp)
        out[celdas[0]] = {"comprueba": "codigo" if comprueba.lower().replace("ó", "o") == "codigo" else "juez",
                          "gravedad": grav.group(1) if grav else "importante", "responsable": agente.group(1) if agente else "arquitecto-soluciones-ia"}
    return out


def comprobar(texto_rubrica: str, ctx: Contexto) -> dict[str, dict]:
    """Corre la comprobación de cada criterio marcado `código`. Devuelve por id:
    {"cumple": True|False|None, "evidencia": str, "gravedad": str, "responsable": str}. Una comprobación que falla por error queda en None."""
    out = {}
    cache: dict[Callable, Veredicto] = {}      # varias ids comparten comprobación: se corre una vez
    for id_, c in criterios_de_rubrica(texto_rubrica).items():
        if c["comprueba"] != "codigo":
            continue
        fn = COMPROBACIONES.get(id_)
        if fn is None:
            out[id_] = {"cumple": None, "evidencia": "marcado `código`, pero no tiene comprobación escrita", **{k: c[k] for k in ("gravedad", "responsable")}}
            continue
        try:
            if fn not in cache:
                cache[fn] = fn(ctx)
            v = cache[fn]
        except Exception as e:  # noqa: BLE001 — una comprobación rota no puede tumbar la corrida: se devuelve al juez con el aviso
            v = Veredicto(None, f"la comprobación falló ({type(e).__name__}); la califica el juez")
        out[id_] = {"cumple": v.cumple, "evidencia": v.evidencia, "gravedad": c["gravedad"], "responsable": c["responsable"], "responsables": list(v.responsables)}
    return out
