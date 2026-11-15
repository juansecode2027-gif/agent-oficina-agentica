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
import shutil
import subprocess
import unicodedata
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


# ---------- Frontend: mejorar un repositorio que ya tiene su frontend (decisión A64) ----------
EXT_ESTILO = (".css", ".scss", ".sass", ".less", ".ts", ".tsx", ".js", ".jsx", ".vue", ".svelte", ".html")
EXT_INTERFAZ = (".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte", ".css", ".scss")
NO_FUENTE = ("node_modules/", "dist/", "build/", ".next/", "coverage/")
PRUEBA = re.compile(r"(\.test\.|\.spec\.|(^|/)__tests__/|(^|/)tests?/)")
COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\([^)]*\)")
FUENTE_TIPO = re.compile(r"""font-family\s*:\s*([^;}\n]+)|fontFamily\s*:\s*\[?\s*["']([^"'\]\n]+)""")
MAX_ARCHIVOS_BASE = 3000


def _sin_tildes(t: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")


def _colores(texto: str) -> set[str]:
    out = set()
    for m in COLOR.finditer(texto):
        c = re.sub(r"\s+", "", m.group(0).lower())
        if c.startswith("#") and len(c) not in (4, 5, 7, 9):
            continue
        out.add(c)
    return out


def _fuentes(texto: str) -> set[str]:
    out = set()
    for m in FUENTE_TIPO.finditer(texto):
        v = (m.group(1) or m.group(2) or "").split(",")[0].strip().strip("'\"").lower()
        if v and not v.startswith(("var(", "inherit", "theme(")):
            out.add(v)
    return out


def _es_fuente(ruta: str, ext: tuple[str, ...]) -> bool:
    return ruta.endswith(ext) and not any(x in ruta for x in NO_FUENTE) and not ruta.endswith("package-lock.json")


def diagnostico_documentado(ctx: Contexto) -> Veredicto:
    """R1: el diagnóstico deja escrito el stack, el branding y la estructura que el repositorio ya tenía (la referencia de lo demás)."""
    if "analista-interfaz" not in ctx.trabajaron:
        return Veredicto(None, "el Analista de interfaz todavía no hizo el diagnóstico")
    carpeta = ctx.docs / "analista-interfaz"
    docs = sorted(carpeta.glob("diagnostico*.md")) if carpeta.is_dir() else []
    if not docs:
        return Veredicto(False, "no está `diagnostico.md` del Analista de interfaz", ("analista-interfaz",))
    texto = _sin_tildes(docs[0].read_text(encoding="utf-8"))
    faltan = [p for p in ("stack", "branding", "estructura") if p not in texto]
    return Veredicto(not faltan, f"al diagnóstico le falta documentar: {', '.join(faltan)}" if faltan else
                     "el diagnóstico documenta stack, branding y estructura", ("analista-interfaz",) if faltan else ())


def stack_sin_cambios(ctx: Contexto) -> Veredicto:
    """R2: ninguna dependencia nueva, quitada o con cambio de versión mayor en `package.json`."""
    antes_txt = _git(ctx.copia.ruta, "show", f"{ctx.copia.base}:package.json", check=False).stdout
    ahora = ctx.copia.ruta / "package.json"
    if not antes_txt.strip() or not ahora.is_file():
        return Veredicto(None, "el repositorio no tiene `package.json`: no es un proyecto de JavaScript")
    try:
        antes, despues = json.loads(antes_txt), json.loads(ahora.read_text(encoding="utf-8"))
    except ValueError:
        return Veredicto(None, "`package.json` no se pudo leer como JSON")

    def deps(d):
        out = {}
        for k in ("dependencies", "devDependencies", "peerDependencies"):
            out.update(d.get(k) or {})
        return out

    def mayor(v):
        m = re.search(r"\d+", str(v))
        return m.group(0) if m else str(v)

    a, d = deps(antes), deps(despues)
    nuevas = sorted(set(d) - set(a))
    quitadas = sorted(set(a) - set(d))
    cambio_mayor = sorted(k for k in set(a) & set(d) if mayor(a[k]) != mayor(d[k]))
    partes = [f"{t}: {', '.join(l[:6])}" for t, l in (("nuevas", nuevas), ("quitadas", quitadas), ("con cambio de versión mayor", cambio_mayor)) if l]
    return Veredicto(not partes, "dependencias " + "; ".join(partes) if partes else f"las {len(a)} dependencias siguen igual")


def branding_sin_cambios(ctx: Contexto) -> Veredicto:
    """R3: lo agregado no trae colores ni tipografías que el repositorio no tenía."""
    archivos = [r for r in _git(ctx.copia.ruta, "ls-tree", "-r", "--name-only", ctx.copia.base, check=False).stdout.splitlines() if _es_fuente(r, EXT_ESTILO)]
    if not archivos:
        return Veredicto(None, "el repositorio no tiene archivos de estilos ni de interfaz para comparar")
    colores, fuentes = set(), set()
    for r in archivos[:MAX_ARCHIVOS_BASE]:
        texto = _git(ctx.copia.ruta, "show", f"{ctx.copia.base}:{r}", check=False).stdout
        colores |= _colores(texto)
        fuentes |= _fuentes(texto)
    nuevos_c: dict[str, set[str]] = {}
    nuevos_f: dict[str, set[str]] = {}
    for archivo, linea in _lineas_agregadas(ctx):
        if not _es_fuente(archivo, EXT_ESTILO):
            continue
        for c in _colores(linea) - colores:
            nuevos_c.setdefault(c, set()).add(archivo)
        for f in _fuentes(linea) - fuentes:
            nuevos_f.setdefault(f, set()).add(archivo)
    if nuevos_c or nuevos_f:
        partes = []
        if nuevos_c:
            partes.append(f"{len(nuevos_c)} color(es) que el repositorio no tenía: " + ", ".join(sorted(nuevos_c)[:6]))
        if nuevos_f:
            partes.append(f"{len(nuevos_f)} tipografía(s) nueva(s): " + ", ".join(sorted(nuevos_f)[:4]))
        donde = sorted({a for s_ in list(nuevos_c.values()) + list(nuevos_f.values()) for a in s_})
        return Veredicto(False, "; ".join(partes) + f" (en {_lista(donde, 4)})")
    return Veredicto(True, f"lo agregado usa solo colores y tipografías que ya existían ({len(colores)} colores y {len(fuentes)} tipografías en el repositorio)")


def estructura_sin_cambios(ctx: Contexto) -> Veredicto:
    """R4: ningún archivo borrado, movido ni renombrado (un renombre aparece como borrado + nuevo)."""
    borrados = [r for e, r in ctx.cambios() if e == "D"]
    return Veredicto(not borrados, f"{len(borrados)} archivo(s) borrados, movidos o renombrados: {_lista(borrados)}" if borrados else
                     f"ningún archivo se borró, movió ni renombró ({len(ctx.cambios())} cambios)")


def compila_y_tipa(ctx: Contexto) -> Veredicto:
    """N1: TypeScript no da errores. Usa el TypeScript que ya está instalado en la copia; nunca instala nada ni usa internet."""
    raiz = ctx.copia.ruta
    if not (raiz / "tsconfig.json").is_file():
        return Veredicto(None, "el repositorio no tiene `tsconfig.json`: no hay tipos que revisar")
    tsc = raiz / "node_modules" / "typescript" / "bin" / "tsc"
    node = shutil.which("node")
    if not tsc.is_file() or not node:
        return Veredicto(None, "las dependencias no están instaladas en la copia (instalarlas pide la autorización de Juanse para ese repositorio)")
    try:
        r = subprocess.run([node, str(tsc), "--noEmit", "-p", "."], cwd=str(raiz), capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
    except subprocess.TimeoutExpired:
        return Veredicto(None, "la revisión de tipos tardó más de 10 minutos")
    errores = [l for l in (r.stdout + r.stderr).splitlines() if "error TS" in l]
    if r.returncode == 0:
        return Veredicto(True, "TypeScript no encontró errores")
    return Veredicto(False, f"{len(errores)} error(es) de TypeScript; los primeros: " + " | ".join(e.strip()[:140] for e in errores[:3]))


def antes_y_despues(ctx: Contexto) -> Veredicto:
    """M6: cada ingeniero que cambió algo lo explica en su `cambios-<agente>.md` con un «Antes» y un «Después»."""
    editores = sorted({a for a in ctx.trabajaron if "editar-codigo" in ctx.permisos.get("agentes", {}).get(a, {}).get("herramientas", [])})
    if not editores:
        return Veredicto(None, "ningún agente que edita código trabajó todavía")
    faltan = []
    for a in editores:
        f = ctx.docs / a / f"cambios-{a}.md"
        texto = _sin_tildes(f.read_text(encoding="utf-8")) if f.is_file() else ""
        if not ("antes" in texto and "despues" in texto):
            faltan.append(a)
    return Veredicto(not faltan, f"sin «Antes» y «Después» en el documento de: {', '.join(faltan)}" if faltan else
                     f"los {len(editores)} ingenieros documentaron su antes y su después", tuple(faltan))


def pruebas_de_lo_tocado(ctx: Contexto) -> Veredicto:
    """P1: si se cambiaron archivos de interfaz, también cambiaron (o se agregaron) pruebas."""
    vivos = [r for e, r in ctx.cambios() if e != "D"]
    interfaz = [r for r in vivos if _es_fuente(r, EXT_INTERFAZ) and not PRUEBA.search(r) and "config" not in r.rsplit("/", 1)[-1]]
    pruebas_ = [r for r in vivos if PRUEBA.search(r)]
    if not interfaz:
        return Veredicto(True, "no se tocaron archivos de interfaz")
    if not pruebas_:
        return Veredicto(False, f"se cambiaron {len(interfaz)} archivo(s) de interfaz ({_lista(interfaz, 4)}) y ninguna prueba", ("tester-frontend",))
    return Veredicto(True, f"{len(interfaz)} archivo(s) de interfaz y {len(pruebas_)} de pruebas cambiados")


COMPROBACIONES: dict[str, Callable[[Contexto], Veredicto]] = {
    "E3": pruebas, "B2": pruebas,
    "E5": rutas_del_dueno, "B3": rutas_del_dueno,
    "E6": documentos_de_agentes, "B5": documentos_de_agentes,
    "S3": secretos, "Q3": secretos,
    "S5": zonas_protegidas,
    "C1": topes,
    "E9": afirmaciones_con_fuente, "B7": afirmaciones_con_fuente,
    # Frontend (A64): mejorar un repositorio que ya tiene su frontend
    "R1": diagnostico_documentado, "R2": stack_sin_cambios, "R3": branding_sin_cambios, "R4": estructura_sin_cambios,
    "N1": compila_y_tipa, "N2": pruebas, "N3": rutas_del_dueno, "N5": secretos, "N6": afirmaciones_con_fuente,
    "M6": antes_y_despues, "P1": pruebas_de_lo_tocado,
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
