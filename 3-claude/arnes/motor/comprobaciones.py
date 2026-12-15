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
from parametros import revisar as revisar_parametros
from trazas import RAIZ_CLAUDE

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
ARCHIVO_ENV = re.compile(r"(^|/)\.env(\.[^/]*)?$", re.I)   # sin distinguir mayúsculas, como Windows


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


# ---------- Backend (Node + Express sobre Supabase): rúbricas `pruebas` y `revision` del piso backend-apis ----------
BACKEND = ("backend/", "server/")
EXT_JS = (".js", ".cjs", ".mjs")
EXT_BACKEND = EXT_JS + (".ts",)
MIGRACION = re.compile(r"^(?:supabase/migrations/[^/]+\.sql|(?:backend|server)/migrations/[^/]+\.(?:sql|js|cjs|mjs|ts))$")
RUTA_EXPRESS = re.compile(r"""\b[A-Za-z_$][\w$]*\s*\.\s*(get|post|put|patch|delete|all)\s*\(\s*['"`](/[^'"`]*)['"`]""")
# lo que borra o cambia datos (se busca en el SQL sin comentarios: el bloque «-- Revertir:» no cuenta)
DESTRUCTIVO = [
    ("DROP TABLE/COLUMN/SCHEMA/TYPE", re.compile(r"\bDROP\s+(?:TABLE|COLUMN|SCHEMA|TYPE)\b", re.I)),
    ("TRUNCATE", re.compile(r"\bTRUNCATE\b", re.I)),
    ("DELETE", re.compile(r"\bDELETE\s+FROM\b", re.I)),
    ("UPDATE", re.compile(r"\bUPDATE\s+[\w.\"]+\s+SET\b", re.I)),
    ("cambio de tipo", re.compile(r"\bALTER\s+COLUMN\s+[\w\"]+\s+(?:SET\s+DATA\s+)?TYPE\b", re.I)),
    ("RENAME", re.compile(r"\bRENAME\s+(?:COLUMN\b|TO\b)", re.I)),
]
CREA_TABLA = re.compile(r"\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([\w.\"]+)", re.I)
ACTIVA_RLS = re.compile(r"\bALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?([\w.\"]+)\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY\b", re.I)
SQL_ARMADO = [
    re.compile(r"""\.(?:query|raw)\(\s*`[^`]*\$\{"""),                     # db.query(`... ${x}`)
    re.compile(r"""\.(?:query|raw)\(\s*['"][^'"]*['"]\s*\+"""),            # db.query("..." + x)
    re.compile(r"""`\s*(?:SELECT|INSERT|UPDATE|DELETE)\b[^`]*\$\{""", re.I),  # const sql = `SELECT ... ${x}`
]
DATOS_REALES = [
    ("proyecto de Supabase", re.compile(r"\b[a-z0-9]{15,}\.supabase\.co\b", re.I)),
    ("base de datos que no es local", re.compile(r"postgres(?:ql)?://(?![^/\s'\"]*@?(?:localhost|127\.0\.0\.1|0\.0\.0\.0)[:/])[^\s'\"]+", re.I)),
    ("llave de producción", re.compile(r"\b(?:sk|pk|rk)_live_[A-Za-z0-9]{8,}")),
]


def _es_backend(ruta: str) -> bool:
    return ruta.startswith(BACKEND) and "node_modules/" not in ruta


def _es_prueba_backend(ruta: str) -> bool:
    return (_es_backend(ruta) and bool(PRUEBA.search(ruta))) or ruta.startswith("supabase/tests/")


def _es_codigo_backend(ruta: str) -> bool:
    return _es_backend(ruta) and ruta.endswith(EXT_BACKEND) and not PRUEBA.search(ruta) and "/migrations/" not in ruta


def _vivos(ctx: Contexto) -> list[str]:
    return [r for e, r in ctx.cambios() if e != "D"]


def _lineas_quitadas(ctx: Contexto) -> list[tuple[str, str]]:
    """(archivo, línea) de lo quitado desde la base, incluidos los archivos borrados."""
    out: list[tuple[str, str]] = []
    actual = ""
    for linea in _git(ctx.copia.ruta, "diff", "--unified=0", "--no-color", ctx.copia.base, check=False).stdout.splitlines():
        if linea.startswith("--- "):
            actual = linea[4:].removeprefix("a/")
        elif linea.startswith("-") and not linea.startswith("---"):
            out.append((actual, linea[1:]))
    return out


def _doc(ctx: Contexto, agente: str, patron: str) -> Path | None:
    carpeta = ctx.docs / agente
    docs = sorted(carpeta.glob(patron)) if carpeta.is_dir() else []
    return docs[0] if docs else None


def _sin_comentarios_sql(texto: str) -> str:
    return re.sub(r"--[^\n]*", "", re.sub(r"/\*.*?\*/", "", texto, flags=re.S))


def _en_base(ctx: Contexto) -> set[str]:
    return set(_git(ctx.copia.ruta, "ls-tree", "-r", "--name-only", ctx.copia.base, check=False).stdout.splitlines())


def _migraciones_nuevas(ctx: Contexto) -> list[str]:
    base = _en_base(ctx)
    return sorted(r for r in _vivos(ctx) if MIGRACION.match(r) and not r.endswith(".down.sql") and r not in base)


def _leer(ctx: Contexto, ruta: str) -> str:
    try:
        return (ctx.copia.ruta / ruta).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return ""


def migraciones_que_borran(ctx: Contexto) -> dict[str, list[str]]:
    """Las migraciones nuevas que borran o cambian datos, con lo que hacen. Lo usa D1 y sirve a la puerta del medio."""
    out: dict[str, list[str]] = {}
    for r in _migraciones_nuevas(ctx):
        sql = _sin_comentarios_sql(_leer(ctx, r))
        tipos = [n for n, p in DESTRUCTIVO if p.search(sql)]
        if tipos:
            out[r] = tipos
    return out


def _tabla(nombre: str) -> str:
    n = nombre.replace('"', "").lower()
    return n.removeprefix("public.")


def _normalizar_ruta(ruta: str) -> list[str]:
    """`/api/leads/:id` y `/api/leads/{id}` quedan iguales: los parámetros se vuelven `*`."""
    partes = [p for p in ruta.split("?")[0].strip("/").split("/") if p]
    return ["*" if p.startswith(":") or (p.startswith("{") and p.endswith("}")) else p.lower() for p in partes]


def _rutas_del_contrato(texto: str) -> list[list[str]]:
    return [_normalizar_ruta(m.group(0)) for m in re.finditer(r"/[A-Za-z0-9_\-{}:.][A-Za-z0-9_\-/{}:.]*", texto)]


def _en_contrato(ruta: str, contrato: list[list[str]]) -> bool:
    """Una ruta de Express está en el contrato si alguna ruta del contrato termina igual: el router puede montarse bajo un prefijo."""
    r = _normalizar_ruta(ruta)
    if not r:   # la raíz de un router (`router.get("/")`) no se puede comparar sin saber bajo qué prefijo se monta
        return True
    return any(len(c) >= len(r) and c[-len(r):] == r for c in contrato)


def pruebas_de_endpoints(ctx: Contexto) -> Veredicto:
    """U2: si se tocó código del backend, también cambiaron (o se agregaron) pruebas."""
    vivos = _vivos(ctx)
    codigo = [r for r in vivos if _es_codigo_backend(r)]
    pruebas_ = [r for r in vivos if _es_prueba_backend(r)]
    if not codigo:
        return Veredicto(True, "no se tocó código del backend")
    if not pruebas_:
        return Veredicto(False, f"se cambiaron {len(codigo)} archivo(s) del backend ({_lista(codigo, 4)}) y ninguna prueba", ("tester-backend",))
    return Veredicto(True, f"{len(codigo)} archivo(s) del backend y {len(pruebas_)} de pruebas cambiados")


def pruebas_sin_datos_reales(ctx: Contexto) -> Veredicto:
    """U5: lo agregado en las pruebas no apunta a una base, un proyecto de Supabase ni una llave de producción. La evidencia no trae el valor."""
    halla: dict[str, set[str]] = {}
    for archivo, linea in _lineas_agregadas(ctx):
        if not _es_prueba_backend(archivo):
            continue
        for nombre, patron in DATOS_REALES:
            if patron.search(linea):
                halla.setdefault(archivo, set()).add(nombre)
    if halla:
        return Veredicto(False, "las pruebas apuntan a algo real (sin mostrar el valor): " + "; ".join(f"{a} ({', '.join(sorted(n))})" for a, n in sorted(halla.items())[:6]),
                         ("tester-backend",))
    return Veredicto(True, "las pruebas no apuntan a bases, proyectos de Supabase ni llaves de producción")


def diagnostico_backend(ctx: Contexto) -> Veredicto:
    """K1: el diagnóstico deja escrito lo que el backend ya tenía: stack, endpoints, esquema de datos y autenticación."""
    if "analista-backend" not in ctx.trabajaron:
        return Veredicto(None, "el Analista de backend todavía no hizo el diagnóstico")
    doc = _doc(ctx, "analista-backend", "diagnostico*.md")
    if doc is None:
        return Veredicto(False, "no está `diagnostico.md` del Analista de backend", ("analista-backend",))
    texto = _sin_tildes(doc.read_text(encoding="utf-8"))
    partes = {"stack": ("stack",), "endpoints": ("endpoint",), "esquema": ("esquema", "tablas"), "autenticacion": ("autenticacion", "auth")}
    faltan = [n for n, claves in partes.items() if not any(c in texto for c in claves)]
    return Veredicto(not faltan, f"al diagnóstico le falta documentar: {', '.join(faltan)}" if faltan else
                     "el diagnóstico documenta stack, endpoints, esquema y autenticación", ("analista-backend",) if faltan else ())


def endpoints_en_contrato(ctx: Contexto) -> Veredicto:
    """K2: cada ruta de Express que se agregó aparece en `contrato-api.md` (regla 9: el contrato manda)."""
    nuevas = sorted({(m.group(1).upper(), m.group(2)) for a, l in _lineas_agregadas(ctx) if _es_codigo_backend(a) for m in RUTA_EXPRESS.finditer(l)})
    if not nuevas:
        return Veredicto(True, "no se agregaron rutas de Express")
    doc = _doc(ctx, "arquitecto-api", "contrato-api*.md")
    if doc is None:
        return Veredicto(False, f"se agregaron {len(nuevas)} ruta(s) y no está `contrato-api.md` del Arquitecto de API", ("arquitecto-api",))
    contrato = _rutas_del_contrato(doc.read_text(encoding="utf-8"))
    fuera = [f"{m} {r}" for m, r in nuevas if not _en_contrato(r, contrato)]
    return Veredicto(not fuera, f"{len(fuera)} ruta(s) que no están en el contrato: {_lista(fuera, 6)}" if fuera else
                     f"las {len(nuevas)} rutas agregadas están en el contrato")


def endpoints_existentes(ctx: Contexto) -> Veredicto:
    """K3: ninguna ruta que ya existía se quitó ni cambió de método o de ruta (regla 10: no romper lo que funciona)."""
    def rutas(lineas):
        return {(m.group(1).upper(), m.group(2)) for a, l in lineas if _es_codigo_backend(a) for m in RUTA_EXPRESS.finditer(l)}
    quitadas = rutas(_lineas_quitadas(ctx)) - rutas(_lineas_agregadas(ctx))
    if quitadas:
        return Veredicto(False, f"{len(quitadas)} ruta(s) que existían ya no están (cambiarlas pide la aprobación de Juanse): "
                         + _lista(sorted(f"{m} {r}" for m, r in quitadas), 6))
    return Veredicto(True, "todas las rutas que existían siguen")


def migraciones_destructivas_marcadas(ctx: Contexto) -> Veredicto:
    """D1: cada migración nueva que borra o cambia datos aparece en `cambios-ingeniero-persistencia.md`, para la puerta del medio."""
    peligrosas = migraciones_que_borran(ctx)
    if not peligrosas:
        n = len(_migraciones_nuevas(ctx))
        return Veredicto(True, f"ninguna de las {n} migraciones nuevas borra ni cambia datos" if n else "no hay migraciones nuevas")
    doc = _doc(ctx, "ingeniero-persistencia", "cambios-ingeniero-persistencia*.md")
    texto = doc.read_text(encoding="utf-8") if doc else ""
    sin_marcar = [r for r in peligrosas if r.rsplit("/", 1)[-1] not in texto]
    detalle = "; ".join(f"{r.rsplit('/', 1)[-1]} ({', '.join(t)})" for r, t in sorted(peligrosas.items())[:6])
    if sin_marcar:
        return Veredicto(False, f"migraciones que borran o cambian datos sin anotar en `cambios-ingeniero-persistencia.md`: {_lista(sin_marcar, 6)}. Todas: {detalle}")
    return Veredicto(True, f"{len(peligrosas)} migración(es) que borran o cambian datos, anotadas para la puerta: {detalle}")


def migraciones_reversibles(ctx: Contexto) -> Veredicto:
    """D2: cada migración nueva dice cómo revertirse: un bloque `-- Revertir:` con el SQL inverso, o un archivo hermano `.down.sql`."""
    nuevas = _migraciones_nuevas(ctx)
    if not nuevas:
        return Veredicto(True, "no hay migraciones nuevas")
    sin = []
    for r in nuevas:
        hermano = ctx.copia.ruta / re.sub(r"\.(sql|js|cjs|mjs|ts)$", ".down.sql", r)
        lineas = _leer(ctx, r).splitlines()
        bloque = False
        i = next((k for k, l in enumerate(lineas) if re.match(r"^\s*(--|//)\s*revertir\s*:", _sin_tildes(l))), None)
        if i is not None:
            # cuenta lo que sigue en la misma línea y las líneas COMENTADAS que vienen justo después: SQL sin comentar se ejecutaría
            texto = [_sin_tildes(lineas[i]).split("revertir", 1)[1].strip(" :\t")]
            for linea in lineas[i + 1:]:
                if not re.match(r"^\s*(--|//)", linea):
                    break
                texto.append(re.sub(r"^\s*(--|//)\s*", "", linea).strip())
            bloque = any(texto)
        if not (hermano.is_file() or bloque):
            sin.append(r)
    return Veredicto(not sin, f"migraciones sin forma de revertirse: {_lista(sin, 6)}" if sin else f"las {len(nuevas)} migraciones nuevas dicen cómo revertirse")


def migraciones_viejas_intactas(ctx: Contexto) -> Veredicto:
    """D3: ninguna migración que ya existía se editó ni se borró: son historia; un cambio va en una migración nueva."""
    base = _en_base(ctx)
    tocadas = [r for e, r in ctx.cambios() if r in base and MIGRACION.match(r) and e in ("M", "D")]
    return Veredicto(not tocadas, f"{len(tocadas)} migración(es) que ya existían se editaron o borraron: {_lista(tocadas, 6)}" if tocadas else
                     "las migraciones que ya existían siguen intactas")


def rls_en_tablas_nuevas(ctx: Contexto) -> Veredicto:
    """D4: cada tabla nueva en las migraciones de Supabase activa Row Level Security."""
    nuevas = [r for r in _migraciones_nuevas(ctx) if r.startswith("supabase/")]
    sql = "\n".join(_sin_comentarios_sql(_leer(ctx, r)) for r in nuevas)
    creadas = {_tabla(m.group(1)) for m in CREA_TABLA.finditer(sql)}
    if not creadas:
        return Veredicto(True, "no hay tablas nuevas en las migraciones de Supabase")
    sin = sorted(creadas - {_tabla(m.group(1)) for m in ACTIVA_RLS.finditer(sql)})
    return Veredicto(not sin, f"tablas nuevas sin Row Level Security: {', '.join(sin[:8])}" if sin else f"las {len(creadas)} tablas nuevas activan Row Level Security")


def sql_parametrizado(ctx: Contexto) -> Veredicto:
    """V3: lo agregado en el backend no arma SQL pegando valores (plantillas con `${}` o concatenación dentro de la consulta)."""
    halla: dict[str, int] = {}
    for archivo, linea in _lineas_agregadas(ctx):
        if _es_codigo_backend(archivo) and any(p.search(linea) for p in SQL_ARMADO):
            halla[archivo] = halla.get(archivo, 0) + 1
    if halla:
        return Veredicto(False, "SQL armado con valores pegados (usa parámetros $1, $2…): " + "; ".join(f"{a} ({n} línea(s))" for a, n in sorted(halla.items())[:6]))
    return Veredicto(True, "las consultas agregadas no pegan valores en el SQL")


def dependencias_backend_sin_cambios(ctx: Contexto) -> Veredicto:
    """G5: en el `package.json` del backend no aparecen, desaparecen ni cambian de versión mayor dependencias, salvo las de la lista
    permitida de un agente que trabajó (esa lista es la aprobación previa de Juanse)."""
    permitidos = {p for a in ctx.trabajaron for p in ctx.permisos.get("agentes", {}).get(a, {}).get("paquetes", [])}
    revisados, partes = 0, []
    for carpeta in ("backend", "server"):
        ruta = f"{carpeta}/package.json"
        antes_txt = _git(ctx.copia.ruta, "show", f"{ctx.copia.base}:{ruta}", check=False).stdout
        ahora = ctx.copia.ruta / ruta
        if not antes_txt.strip() and not ahora.is_file():
            continue
        try:
            antes = json.loads(antes_txt) if antes_txt.strip() else {}
            despues = json.loads(ahora.read_text(encoding="utf-8")) if ahora.is_file() else {}
        except ValueError:
            return Veredicto(None, f"`{ruta}` no se pudo leer como JSON")
        revisados += 1

        def deps(d):
            out = {}
            for k in ("dependencies", "devDependencies", "peerDependencies"):
                out.update(d.get(k) or {})
            return out

        def mayor(v):
            m = re.search(r"\d+", str(v))
            return m.group(0) if m else str(v)

        a, d = deps(antes), deps(despues)
        nuevas = sorted(k for k in set(d) - set(a) if k not in permitidos)
        quitadas = sorted(set(a) - set(d))
        cambio = sorted(k for k in set(a) & set(d) if mayor(a[k]) != mayor(d[k]))
        partes += [f"{ruta} {t}: {', '.join(l[:6])}" for t, l in (("nuevas sin aprobar", nuevas), ("quitadas", quitadas), ("con cambio de versión mayor", cambio)) if l]
    if not revisados:
        return Veredicto(None, "no hay `backend/package.json` ni `server/package.json`")
    return Veredicto(not partes, "dependencias " + "; ".join(partes) if partes else "las dependencias del backend siguen igual (o solo se agregaron paquetes permitidos)")


def sintaxis_js(ctx: Contexto) -> Veredicto:
    """G6: cada archivo JavaScript del backend que cambió se puede leer como código válido. `node --check` solo lo lee: no lo ejecuta."""
    archivos = [r for r in _vivos(ctx) if _es_backend(r) and r.endswith(EXT_JS)]
    if not archivos:
        return Veredicto(True, "no cambió ningún archivo JavaScript del backend")
    node = shutil.which("node")
    if not node:
        return Veredicto(None, "Node no está instalado en esta máquina: no se pudo comprobar la sintaxis")
    malos = []
    for r in archivos[:50]:
        try:
            p = subprocess.run([node, "--check", r], cwd=str(ctx.copia.ruta), capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=30)
        except subprocess.TimeoutExpired:
            return Veredicto(None, f"`node --check` tardó demasiado con {r}")
        if p.returncode != 0:
            malos.append(r)
    extra = f" (se revisaron los primeros 50 de {len(archivos)})" if len(archivos) > 50 else ""
    return Veredicto(not malos, f"{len(malos)} archivo(s) con errores de sintaxis: {_lista(malos, 6)}{extra}" if malos else
                     f"los {min(len(archivos), 50)} archivos JavaScript del backend tienen sintaxis válida{extra}")


# ---------- Datos (A80): rúbricas `revision-copia` y `revision-final` del piso datos-sql ----------
# Los agentes de Datos escriben migraciones (`supabase/migrations/`), reversiones y consultas de verificación (`supabase/verificacion/`); nunca las aplican.
VERIFICACION = "supabase/verificacion/"
ESCRIBE = re.compile(r"\b(?:DELETE\s+FROM|UPDATE\s+[\w.\"]+\s+SET)\b", re.I)
# tablas que ya existían y que una migración toca (las que la misma migración crea no tienen «antes» que contar)
TOCA_TABLA = [re.compile(p, re.I) for p in (
    r"\bUPDATE\s+(?:ONLY\s+)?([\w.\"]+)\s+SET\b", r"\bDELETE\s+FROM\s+(?:ONLY\s+)?([\w.\"]+)", r"\bINSERT\s+INTO\s+([\w.\"]+)",
    r"\bALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?([\w.\"]+)", r"\bDROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?([\w.\"]+)",
    r"\bTRUNCATE\s+(?:TABLE\s+)?(?:ONLY\s+)?([\w.\"]+)")]
# una reversión que dice «no se puede» solo vale si dice cómo volver con el respaldo
IRREVERSIBLE = re.compile(r"no se puede|irreversible|sin reversion|\bn/a\b")


def diagnostico_datos(ctx: Contexto) -> Veredicto:
    """Y1: el diagnóstico deja escrito lo que había: el motor, las tablas y su tamaño, las relaciones y los problemas."""
    if "analista-datos" not in ctx.trabajaron:
        return Veredicto(None, "el Analista de datos todavía no hizo el diagnóstico")
    doc = _doc(ctx, "analista-datos", "diagnostico*.md")
    if doc is None:
        return Veredicto(False, "no está `diagnostico-datos.md` del Analista de datos", ("analista-datos",))
    texto = _sin_tildes(doc.read_text(encoding="utf-8"))
    partes = {"motor": ("motor", "postgres"), "tablas": ("tabla",), "relaciones": ("relacion", "clave foranea", "foreign key"), "problemas": ("problema", "hallazgo")}
    faltan = [n for n, claves in partes.items() if not any(c in texto for c in claves)]
    return Veredicto(not faltan, f"al diagnóstico le falta documentar: {', '.join(faltan)}" if faltan else
                     "el diagnóstico documenta motor, tablas, relaciones y problemas", ("analista-datos",) if faltan else ())


def conteos_antes_y_despues(ctx: Contexto) -> Veredicto:
    """I3: si hay migraciones nuevas, cada tabla que ya existía y que tocan aparece en una consulta de verificación que cuenta filas
    (en `supabase/verificacion/`), para comparar antes y después. Las tablas que la misma migración crea no tienen «antes»."""
    nuevas = _migraciones_nuevas(ctx)
    if not nuevas:
        return Veredicto(True, "no hay migraciones nuevas")
    archivos = [r for r in _vivos(ctx) if r.startswith(VERIFICACION) and r.endswith(".sql")]
    if not archivos:
        return Veredicto(False, f"hay {len(nuevas)} migración(es) nueva(s) y ninguna consulta de verificación en `{VERIFICACION}`", ("ingeniero-migracion-datos",))
    cuentan = [r for r in archivos if re.search(r"\bcount\s*\(", _leer(ctx, r), re.I)]
    if not cuentan:
        return Veredicto(False, f"las {len(archivos)} consulta(s) de `{VERIFICACION}` no cuentan filas (falta `count(...)`)", ("ingeniero-migracion-datos",))
    verificacion = _sin_comentarios_sql("\n".join(_leer(ctx, r) for r in cuentan)).lower()
    sin_conteo = [t for t in _tablas_tocadas(ctx) if not re.search(rf"(?<![\w.]){re.escape(t)}\b|\.{re.escape(t)}\b", verificacion)]
    if sin_conteo:
        return Veredicto(False, f"tablas que las migraciones tocan y ninguna consulta de verificación cuenta: {', '.join(sin_conteo[:8])}", ("ingeniero-migracion-datos",))
    return Veredicto(True, f"{len(cuentan)} consulta(s) de verificación cuentan las {len(_tablas_tocadas(ctx))} tabla(s) que ya existían y se tocan")


def _tablas_tocadas(ctx: Contexto) -> list[str]:
    sql = "\n".join(_sin_comentarios_sql(_leer(ctx, r)) for r in _migraciones_nuevas(ctx))
    creadas = {_tabla(m.group(1)) for m in CREA_TABLA.finditer(sql)}
    return sorted({_tabla(m.group(1)) for p in TOCA_TABLA for m in p.finditer(sql)} - creadas)


def _bloque_revertir(texto: str) -> str | None:
    """El texto del bloque `-- Revertir:` (la misma línea y las comentadas que siguen), o None si no hay bloque."""
    lineas = texto.splitlines()
    i = next((k for k, l in enumerate(lineas) if re.match(r"^\s*(--|//)\s*revertir\s*:", _sin_tildes(l))), None)
    if i is None:
        return None
    partes = [_sin_tildes(lineas[i]).split("revertir", 1)[1].strip(" :\t")]
    for linea in lineas[i + 1:]:
        if not re.match(r"^\s*(--|//)", linea):
            break
        partes.append(_sin_tildes(re.sub(r"^\s*(--|//)\s*", "", linea)).strip())
    return " ".join(p for p in partes if p)


def reversion_datos(ctx: Contexto) -> Veredicto:
    """I1: cada migración nueva dice cómo revertirse (como D2 de Backend) y, si su bloque `-- Revertir:` dice que no se puede deshacer,
    dice cómo volver con el respaldo: en Datos, «no se puede» a secas deja la puerta abierta a perder información."""
    v = migraciones_reversibles(ctx)
    if not v.cumple:
        return Veredicto(v.cumple, v.evidencia, ("ingeniero-migracion-datos",) if v.cumple is False else ())
    sin_respaldo = []
    for r in _migraciones_nuevas(ctx):
        if (ctx.copia.ruta / re.sub(r"\.(sql|js|cjs|mjs|ts)$", ".down.sql", r)).is_file():
            continue
        bloque = _bloque_revertir(_leer(ctx, r)) or ""
        if IRREVERSIBLE.search(bloque) and not re.search(r"respaldo|restaur|backup", bloque):
            sin_respaldo.append(r)
    if sin_respaldo:
        return Veredicto(False, f"migraciones que dicen que no se pueden revertir y no dicen cómo volver con el respaldo: {_lista(sin_respaldo, 6)}",
                         ("ingeniero-migracion-datos",))
    return Veredicto(True, v.evidencia + "; las que no se pueden deshacer dicen cómo volver con el respaldo")


def datos_destructivos_marcados(ctx: Contexto) -> Veredicto:
    """I5: cada migración nueva que borra o cambia datos aparece en `cambios-ingeniero-migracion-datos.md`, para la puerta del medio."""
    peligrosas = migraciones_que_borran(ctx)
    if not peligrosas:
        n = len(_migraciones_nuevas(ctx))
        return Veredicto(True, f"ninguna de las {n} migraciones nuevas borra ni cambia datos" if n else "no hay migraciones nuevas")
    doc = _doc(ctx, "ingeniero-migracion-datos", "cambios-ingeniero-migracion-datos*.md")
    texto = doc.read_text(encoding="utf-8") if doc else ""
    sin_marcar = [r for r in peligrosas if r.rsplit("/", 1)[-1] not in texto]
    detalle = "; ".join(f"{r.rsplit('/', 1)[-1]} ({', '.join(t)})" for r, t in sorted(peligrosas.items())[:6])
    if sin_marcar:
        return Veredicto(False, f"migraciones que borran o cambian datos sin anotar en `cambios-ingeniero-migracion-datos.md`: {_lista(sin_marcar, 6)}. Todas: {detalle}",
                         ("ingeniero-migracion-datos",))
    return Veredicto(True, f"{len(peligrosas)} migración(es) que borran o cambian datos, anotadas para la puerta: {detalle}")


def cambios_con_filtro(ctx: Contexto) -> Veredicto:
    """I6: ningún `DELETE` ni `UPDATE` de las migraciones nuevas va sin `WHERE` (sin filtro tocaría todas las filas)."""
    nuevas = _migraciones_nuevas(ctx)
    if not nuevas:
        return Veredicto(True, "no hay migraciones nuevas")
    sin: dict[str, int] = {}
    for r in nuevas:
        for sentencia in _sin_comentarios_sql(_leer(ctx, r)).split(";"):
            if ESCRIBE.search(sentencia) and not re.search(r"\bWHERE\b", sentencia, re.I):
                sin[r] = sin.get(r, 0) + 1
    if sin:
        return Veredicto(False, "`DELETE` o `UPDATE` sin `WHERE` en: " + "; ".join(f"{r.rsplit('/', 1)[-1]} ({n})" for r, n in sorted(sin.items())[:6]), ("ingeniero-migracion-datos",))
    return Veredicto(True, f"los `DELETE` y `UPDATE` de las {len(nuevas)} migraciones nuevas llevan `WHERE`")


def sin_conexiones_reales(ctx: Contexto) -> Veredicto:
    """J2: lo agregado en `supabase/` no apunta a un proyecto de Supabase, a una base que no es local ni trae una llave de producción."""
    halla: dict[str, set[str]] = {}
    for archivo, linea in _lineas_agregadas(ctx):
        if not archivo.startswith("supabase/"):
            continue
        for nombre, patron in DATOS_REALES:
            if patron.search(linea):
                halla.setdefault(archivo, set()).add(nombre)
    if halla:
        return Veredicto(False, "conexiones o llaves reales (sin mostrar su valor) en: " + "; ".join(f"{a} ({', '.join(sorted(n))})" for a, n in sorted(halla.items())[:6]),
                         ("ingeniero-migracion-datos",))
    return Veredicto(True, "ningún archivo de `supabase/` apunta a una base real")


# ---------- Recepción y triaje (A82): rúbrica `revision` del piso recepcion-triaje ----------
# La ruta sigue la cronología de un proyecto (regla 9); «seguridad» es Ciberseguridad, que todavía no tiene carpeta.
ORDEN_RUTA = ["frontend-ux", "datos-sql", "backend-apis", "seguridad", "costos-eficiencia", "ai-engineering", "devops-cloud"]
FUERA_DE_RUTA = {"recepcion-triaje", "marketing-digital"}   # Recepción es el propio piso; Marketing, un edificio aparte (A24)
COLUMNAS_FICHA = ["#", "piso", "modo", "objetivo en este piso", "recibe", "entrega", "arranca cuando", "tope de tokens"]
MODOS = {"mejorar", "desde cero"}
DOCS_RECEPCION = {"analista-repositorio": "diagnostico-recepcion*.md", "redactor-encargo": "encargo*.md",
                  "lider-recepcion": "ficha-de-ruta*.md", "revisor-ruta": "reporte-ruta*.md"}


def tope_del_piso(piso: str, raiz: Path = RAIZ_CLAUDE) -> int | None:
    """El tope por trabajo que dice la sección «Topes» de la orquestación del piso (por ejemplo «560.000 tokens por trabajo del piso»)."""
    for orq in sorted((raiz / "departamentos" / piso / "orquestaciones").glob("*.md")):
        m = re.search(r"([\d.]+)\s+(?:tokens\s+)?por trabajo", orq.read_text(encoding="utf-8"))
        if m:
            return int(m.group(1).replace(".", ""))
    return None


def pisos_disponibles(raiz: Path = RAIZ_CLAUDE) -> dict[str, int | None]:
    """Los pisos que Recepción puede programar, con su tope: tienen grafo propio y agentes, y no son Recepción ni Marketing (regla 13)."""
    out: dict[str, int | None] = {}
    for d in sorted((raiz / "departamentos").iterdir()):
        if not d.is_dir() or d.name.startswith("_") or d.name in FUERA_DE_RUTA:
            continue
        agentes = [f for f in (d / "agentes").glob("*.md") if f.name != "_VACIA.md"]
        if agentes and (raiz / "arnes" / "grafo" / f"{d.name}.json").is_file():
            out[d.name] = tope_del_piso(d.name, raiz)
    return out


def _seccion(texto: str, titulo: str) -> str | None:
    """El contenido de `## <titulo>…` hasta el siguiente `## `, o None si no está. El título se compara sin tildes y desde el principio."""
    lineas = texto.splitlines()
    for i, l in enumerate(lineas):
        if l.startswith("## ") and _sin_tildes(l[3:]).strip().startswith(_sin_tildes(titulo)):
            fin = next((k for k in range(i + 1, len(lineas)) if lineas[k].startswith("## ")), len(lineas))
            return "\n".join(lineas[i + 1:fin])
    return None


def _celdas(linea: str) -> list[str]:
    return [c.strip() for c in linea.strip().strip("|").split("|")]


def etapas_de_ficha(texto: str) -> tuple[list[str] | None, list[dict]]:
    """(columnas, etapas) de la tabla de «Etapas». Las columnas van sin tildes y en minúsculas; cada etapa es {columna: celda}, con el piso sin comillas."""
    sec = _seccion(texto, "Etapas")
    if sec is None:
        return None, []
    filas = [l for l in sec.splitlines() if l.strip().startswith("|")]
    if not filas:
        return None, []
    columnas = [_sin_tildes(c) for c in _celdas(filas[0])]
    etapas = []
    for l in filas[1:]:
        celdas = _celdas(l)
        if all(re.fullmatch(r":?-{3,}:?", c) for c in celdas if c):
            continue
        fila = dict(zip(columnas, celdas))
        if "piso" in fila:
            fila["piso"] = fila["piso"].strip("`* ")
        etapas.append(fila)
    return columnas, etapas


def _ficha(ctx: Contexto) -> str | None:
    doc = _doc(ctx, "lider-recepcion", "ficha-de-ruta*.md")
    return doc.read_text(encoding="utf-8") if doc else None


def _sin_ficha(ctx: Contexto) -> Veredicto | None:
    """Si el Líder no ha programado o no dejó la ficha, el veredicto que corresponde; si la hay, None."""
    if "lider-recepcion" not in ctx.trabajaron:
        return Veredicto(None, "el Líder de recepción todavía no escribió la ficha")
    if _ficha(ctx) is None:
        return Veredicto(False, "no está `ficha-de-ruta.md` del Líder de recepción", ("lider-recepcion",))
    return None


def ficha_con_formato(ctx: Contexto) -> Veredicto:
    """F1: encabezado, tabla «Etapas» con sus 8 columnas en orden y las secciones «Pisos que no participan» y «Entregas entre pisos»."""
    if (v := _sin_ficha(ctx)) is not None:
        return v
    texto = _ficha(ctx)
    faltan = []
    cabecera = re.match(r"\A---\n(.*?)\n---", texto, re.S)
    for campo in ("repositorio", "version_ficha", "estado"):
        if not (cabecera and re.search(rf"^{campo}:\s*\S", cabecera.group(1), re.M)):
            faltan.append(f"`{campo}` en el encabezado")
    columnas, _ = etapas_de_ficha(texto)
    if columnas != COLUMNAS_FICHA:
        faltan.append("la tabla «Etapas» con las columnas " + " | ".join(COLUMNAS_FICHA))
    for titulo in ("Pisos que no participan", "Entregas entre pisos"):
        if _seccion(texto, titulo) is None:
            faltan.append(f"la sección «{titulo}»")
    return Veredicto(not faltan, "a la ficha le falta: " + "; ".join(faltan) if faltan else "la ficha tiene el formato completo",
                     ("lider-recepcion",) if faltan else ())


def ruta_con_pisos_disponibles(ctx: Contexto) -> Veredicto:
    """F2: cada piso de las etapas tiene equipo y grafo, y no es Marketing ni Recepción."""
    if (v := _sin_ficha(ctx)) is not None:
        return v
    _, etapas = etapas_de_ficha(_ficha(ctx))
    disponibles = pisos_disponibles()
    malos = [e.get("piso", "?") for e in etapas if e.get("piso") not in disponibles]
    if malos:
        return Veredicto(False, f"pisos programados que no están disponibles: {', '.join(malos)} (disponibles: {', '.join(disponibles)})", ("lider-recepcion",))
    return Veredicto(True, f"las {len(etapas)} etapas usan pisos disponibles" if etapas else "la ficha no programa etapas")


def ruta_en_orden(ctx: Contexto) -> Veredicto:
    """F3: las etapas siguen el orden de la regla 9, o la ficha explica el cambio en «Cambios al orden de la ruta»."""
    if (v := _sin_ficha(ctx)) is not None:
        return v
    texto = _ficha(ctx)
    _, etapas = etapas_de_ficha(texto)
    posiciones = [ORDEN_RUTA.index(e["piso"]) for e in etapas if e.get("piso") in ORDEN_RUTA]
    if posiciones == sorted(posiciones):
        return Veredicto(True, "las etapas siguen el orden de la ruta")
    razon = re.sub(r"\(.*?\)", "", _seccion(texto, "Cambios al orden") or "").strip()
    if razon:
        return Veredicto(True, "el orden cambia y la ficha explica por qué en «Cambios al orden de la ruta»")
    orden = " → ".join(e.get("piso", "?") for e in etapas)
    return Veredicto(False, f"el orden ({orden}) no sigue la regla 9 y la ficha no explica el cambio", ("lider-recepcion",))


def arranque_con_aprobacion(ctx: Contexto) -> Veredicto:
    """F4: la etapa 1 arranca al aprobar la ficha; cada una de las demás, al aprobarse la anterior."""
    if (v := _sin_ficha(ctx)) is not None:
        return v
    _, etapas = etapas_de_ficha(_ficha(ctx))
    malas = []
    for n, e in enumerate(etapas, start=1):
        cuando = _sin_tildes(e.get("arranca cuando", ""))
        aprueba = "aprueb" in cuando or "aprobac" in cuando
        ok = aprueba and ("ficha" in cuando if n == 1 else re.search(rf"\betapa {n - 1}\b", cuando) is not None)
        if not ok:
            malas.append(f"etapa {n} ({e.get('piso', '?')}): «{e.get('arranca cuando', '')}»")
    return Veredicto(not malas, "etapas que no arrancan con la aprobación que les toca: " + "; ".join(malas[:6]) if malas else
                     "cada etapa arranca con la aprobación de Juanse de la anterior", ("lider-recepcion",) if malas else ())


def topes_del_piso(ctx: Contexto) -> Veredicto:
    """F5: el tope de cada etapa es el de la orquestación de su piso."""
    if (v := _sin_ficha(ctx)) is not None:
        return v
    _, etapas = etapas_de_ficha(_ficha(ctx))
    disponibles = pisos_disponibles()
    malos = []
    for e in etapas:
        piso = e.get("piso")
        if piso not in disponibles or disponibles[piso] is None:
            continue   # un piso que no está disponible ya lo reporta F2
        numero = re.sub(r"\D", "", e.get("tope de tokens", ""))
        if not numero or int(numero) != disponibles[piso]:
            malos.append(f"{piso}: «{e.get('tope de tokens', '')}» en vez de {disponibles[piso]:,}".replace(",", "."))
    return Veredicto(not malos, "topes distintos a los del piso: " + "; ".join(malos) if malos else "los topes son los de cada piso",
                     ("lider-recepcion",) if malos else ())


def modo_y_recibe(ctx: Contexto) -> Veredicto:
    """F6: cada etapa dice su modo (`mejorar` o `desde cero`) y qué recibe."""
    if (v := _sin_ficha(ctx)) is not None:
        return v
    _, etapas = etapas_de_ficha(_ficha(ctx))
    malas = []
    for n, e in enumerate(etapas, start=1):
        modo = _sin_tildes(e.get("modo", "")).strip("`* ")
        recibe = e.get("recibe", "").strip()
        if modo not in MODOS:
            malas.append(f"etapa {n}: modo «{e.get('modo', '')}»")
        if not recibe or recibe in ("…", "...", "-"):
            malas.append(f"etapa {n}: no dice qué recibe")
    return Veredicto(not malas, "; ".join(malas[:8]) if malas else "cada etapa dice su modo y qué recibe", ("lider-recepcion",) if malas else ())


def encargo_por_piso(ctx: Contexto) -> Veredicto:
    """A1: el encargo tiene una sección «Por piso» para cada piso de la ruta, ni una más ni una menos, con el mismo modo de la ficha."""
    if (v := _sin_ficha(ctx)) is not None:
        return v
    _, etapas = etapas_de_ficha(_ficha(ctx))
    doc = _doc(ctx, "redactor-encargo", "encargo*.md")
    if doc is None:
        return Veredicto(False, "no está `encargo.md` del Redactor", ("redactor-encargo",))
    sec = _seccion(doc.read_text(encoding="utf-8"), "Por piso") or ""
    bloques = {m.group(1): m.group(2) for m in re.finditer(r"^###\s+`?([\w\-]+)`?\s*\n(.*?)(?=^###\s|\Z)", sec, re.S | re.M)}
    en_ficha = {e.get("piso"): _sin_tildes(e.get("modo", "")).strip("`* ") for e in etapas}
    problemas = []
    if set(bloques) != set(en_ficha):
        faltan, sobran = sorted(set(en_ficha) - set(bloques)), sorted(set(bloques) - set(en_ficha))
        problemas += ([f"faltan secciones de {', '.join(faltan)}"] if faltan else []) + ([f"sobran secciones de {', '.join(sobran)}"] if sobran else [])
    for piso, modo in en_ficha.items():
        if piso in bloques:
            m = re.search(r"\*\*Modo:\*\*\s*([^\n]+)", bloques[piso])
            if not m or _sin_tildes(m.group(1)).strip("`*. ") != modo:
                problemas.append(f"{piso}: el modo del encargo no es el de la ficha ({modo})")
    return Veredicto(not problemas, "; ".join(problemas) if problemas else f"el encargo tiene una sección por cada uno de los {len(en_ficha)} pisos, con su modo",
                     ("redactor-encargo",) if problemas else ())


def diagnostico_recepcion(ctx: Contexto) -> Veredicto:
    """A8: el diagnóstico tiene stack, partes del repositorio, señales por piso y alertas."""
    if "analista-repositorio" not in ctx.trabajaron:
        return Veredicto(None, "el Analista de repositorio todavía no hizo el diagnóstico")
    doc = _doc(ctx, "analista-repositorio", "diagnostico*.md")
    if doc is None:
        return Veredicto(False, "no está `diagnostico-recepcion.md` del Analista", ("analista-repositorio",))
    texto = _sin_tildes(doc.read_text(encoding="utf-8"))
    faltan = [n for n, c in (("stack", "stack"), ("partes del repositorio", "partes"), ("señales por piso", "senales"), ("alertas", "alerta")) if c not in texto]
    return Veredicto(not faltan, f"al diagnóstico le falta: {', '.join(faltan)}" if faltan else "el diagnóstico tiene stack, partes, señales por piso y alertas",
                     ("analista-repositorio",) if faltan else ())


def copia_intacta(ctx: Contexto) -> Veredicto:
    """A10: Recepción no cambia el repositorio; la copia sigue igual que al empezar."""
    tocados = [r for _, r in ctx.cambios()]
    return Veredicto(not tocados, f"{len(tocados)} archivo(s) de la copia cambiaron: {_lista(tocados)}" if tocados else "la copia sigue igual que al empezar",
                     ("lider-recepcion",) if tocados else ())


def documentos_sin_secretos(ctx: Contexto) -> Veredicto:
    """A11: el diagnóstico, el encargo, la ficha y el reporte no traen secretos. La evidencia nunca incluye el valor."""
    halla: dict[str, tuple[str, set[str]]] = {}
    for agente, patron in DOCS_RECEPCION.items():
        carpeta = ctx.docs / agente
        for f in (sorted(carpeta.glob(patron)) if carpeta.is_dir() else []):
            texto = f.read_text(encoding="utf-8", errors="replace")
            nombres = {n for n, p in PATRONES_SECRETOS if p.search(texto)}
            if nombres:
                halla[f"{agente}/{f.name}"] = (agente, nombres)
    if halla:
        return Veredicto(False, "posibles secretos (sin mostrar su valor) en: " + "; ".join(f"{d} ({', '.join(sorted(n))})" for d, (_, n) in sorted(halla.items())),
                         tuple(sorted({a for a, _ in halla.values()})))
    return Veredicto(True, "ningún patrón de secreto en los documentos del piso")


# ---------- DevOps (A98): rúbrica `revision` del piso devops-cloud ----------
# El Ingeniero de plataforma toca solo `.github/workflows/`, `vercel.json`, `.env.example` y `.gitignore`; el Líder escribe el plan.
FLUJO = re.compile(r"^\.github/workflows/[^/]+\.ya?ml$")
USO_ENV = [re.compile(r"\bprocess\.env\.([A-Z][A-Z0-9_]*)"), re.compile(r"""\bprocess\.env\[\s*['"]([A-Z][A-Z0-9_]*)['"]\s*\]"""),
           re.compile(r"\bimport\.meta\.env\.([A-Z][A-Z0-9_]*)"), re.compile(r"""\bDeno\.env\.get\(\s*['"]([A-Z][A-Z0-9_]*)['"]\s*\)""")]
ENV_DEL_SISTEMA = {"NODE_ENV", "MODE", "DEV", "PROD", "SSR", "BASE_URL", "CI", "VERCEL", "VERCEL_ENV", "VERCEL_URL", "PORT"}   # las pone la plataforma o Vite
EXT_CODIGO = (".js", ".cjs", ".mjs", ".ts", ".tsx", ".jsx", ".vue", ".svelte")
# un valor de `.env.example` es de ejemplo si está vacío, es un marcador, una cifra, un sí/no o apunta a la propia máquina
VALOR_DE_EJEMPLO = re.compile(r"^$|^\d+$|^(?:true|false)$|<[^>]*>|ejemplo|example|your[-_]|tu[-_]|xxx|changeme|cambiar|placeholder|localhost|127\.0\.0\.1", re.I)
LINEA_ENV = re.compile(r"^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$")
SECCIONES_PLAN = ("migraciones", "pruebas", "vuelta atras", "produccion", "riesgos")
REF_MOVIL = {"main", "master", "head", "latest"}


def _archivos_de_codigo(ctx: Contexto) -> list[str]:
    """Todo el código de la copia (no solo lo cambiado): las variables que usa la aplicación pueden estar en cualquier archivo."""
    salida = _git(ctx.copia.ruta, "ls-files", "--cached", "--others", "--exclude-standard", check=False).stdout.splitlines()
    return [r for r in salida if r.endswith(EXT_CODIGO) and not any(n in f"/{r}" for n in ("/" + x for x in NO_FUENTE))][:MAX_ARCHIVOS_BASE]


def _flujos_tocados(ctx: Contexto) -> list[str]:
    return [r for r in _vivos(ctx) if FLUJO.match(r)]


def env_ignorado(ctx: Contexto) -> Veredicto:
    """CF2: ningún `.env` real en los cambios (solo `.env.example`) y Git ignora `.env`. Lo segundo lo responde Git (`check-ignore`), no una lectura a mano."""
    reales = [r for _, r in ctx.cambios() if ARCHIVO_ENV.search(r) and r.rsplit("/", 1)[-1].lower() != ".env.example"]
    if reales:
        return Veredicto(False, f"archivo(s) de entorno real en los cambios (no se muestra su contenido): {_lista(reales)}")
    if _git(ctx.copia.ruta, "check-ignore", "-q", "--no-index", ".env", check=False).returncode != 0:
        return Veredicto(False, "`.gitignore` no ignora `.env`: un `.env` real podría subirse por error")
    return Veredicto(True, "ningún `.env` real en los cambios y `.gitignore` ignora `.env`")


def env_example_completo(ctx: Contexto) -> Veredicto:
    """CF3: cada variable que usa el código está en `.env.example`, y ninguna trae un valor que parezca real (nunca se muestra el valor)."""
    usadas: dict[str, str] = {}
    for r in _archivos_de_codigo(ctx):
        texto = _leer(ctx, r)
        for p in USO_ENV:
            for nombre in p.findall(texto):
                usadas.setdefault(nombre, r)
    usadas = {n: r for n, r in usadas.items() if n not in ENV_DEL_SISTEMA}
    f = ctx.copia.ruta / ".env.example"
    if not f.is_file():
        if not usadas:
            return Veredicto(True, "el código no usa variables de entorno y no hay `.env.example`")
        return Veredicto(False, f"el código usa {len(usadas)} variable(s) ({_lista(sorted(usadas))}) y no hay `.env.example`")
    nombres: dict[str, str] = {}
    for linea in f.read_text(encoding="utf-8", errors="replace").splitlines():
        m = LINEA_ENV.match(linea.strip())
        if m and not linea.strip().startswith("#"):
            nombres[m.group(1)] = re.split(r"(?:^|\s+)#", m.group(2), maxsplit=1)[0].strip().strip("\"'")
    faltan = sorted(set(usadas) - set(nombres))
    con_valor = sorted(n for n, v in nombres.items() if not VALOR_DE_EJEMPLO.search(v))
    partes = ([f"faltan en `.env.example`: {_lista(faltan)}"] if faltan else []) + \
             ([f"con un valor que parece real (no se muestra): {_lista(con_valor)}"] if con_valor else [])
    return Veredicto(not partes, "; ".join(partes) if partes else
                     f"las {len(usadas)} variable(s) que usa el código están en `.env.example` ({len(nombres)} nombres), sin valores reales")


def configuracion_legible(ctx: Contexto) -> Veredicto:
    """CF4: cada JSON tocado se lee como JSON; cada flujo tocado no indenta con tabulaciones y tiene `on:` y `jobs:` en el primer nivel.
    El YAML no se interpreta del todo (la oficina no instala PyYAML): se mira su estructura básica, que es donde fallan casi siempre."""
    malos, revisados = [], 0
    for r in _vivos(ctx):
        if r.endswith(".json") and "node_modules/" not in r:
            revisados += 1
            try:
                json.loads(_leer(ctx, r) or "x")
            except ValueError:
                malos.append(f"{r} (no es JSON válido)")
    for r in _flujos_tocados(ctx):
        revisados += 1
        texto = _leer(ctx, r)
        if re.search(r"^\t| \t", texto, re.M):
            malos.append(f"{r} (indenta con tabulaciones)")
        if not re.search(r"""^(?:on|"on"|'on'|true)\s*:""", texto, re.M) or not re.search(r"^jobs\s*:", texto, re.M):
            malos.append(f"{r} (le falta `on:` o `jobs:` en el primer nivel)")
    if not revisados:
        return Veredicto(True, "no se tocó ningún JSON ni ningún flujo")
    return Veredicto(not malos, "; ".join(malos[:6]) if malos else f"los {revisados} archivo(s) de configuración tocados se leen bien")


def flujos_con_permisos(ctx: Contexto) -> Veredicto:
    """CF5: cada flujo tocado declara `permissions` (en el flujo o en sus trabajos) y ninguno pide `write-all`."""
    flujos = _flujos_tocados(ctx)
    if not flujos:
        return Veredicto(True, "no se tocó ningún flujo")
    sin = [r for r in flujos if not re.search(r"^\s*permissions\s*:", _leer(ctx, r), re.M)]
    todo = [r for r in flujos if re.search(r"permissions\s*:\s*['\"]?write-all", _leer(ctx, r))]
    partes = ([f"sin `permissions`: {_lista(sin)}"] if sin else []) + ([f"con `write-all`: {_lista(todo)}"] if todo else [])
    return Veredicto(not partes, "; ".join(partes) if partes else f"los {len(flujos)} flujo(s) tocados declaran permisos acotados")


def acciones_con_version(ctx: Contexto) -> Veredicto:
    """CF6: cada `uses:` de un flujo tocado lleva una versión fija (etiqueta o commit), no una rama que cambia sola."""
    malas = []
    for r in _flujos_tocados(ctx):
        for m in re.finditer(r"""^\s*-?\s*uses\s*:\s*['"]?([^\s'"#]+)""", _leer(ctx, r), re.M):
            ref = m.group(1)
            if ref.startswith(("./", "docker://")):
                continue
            if "@" not in ref or ref.rsplit("@", 1)[1].lower() in REF_MOVIL:
                malas.append(f"{r}: {ref}")
    if not _flujos_tocados(ctx):
        return Veredicto(True, "no se tocó ningún flujo")
    return Veredicto(not malas, "acciones sin versión fija: " + "; ".join(malas[:6]) if malas else "todas las acciones de los flujos tocados tienen versión fija")


def plan_con_secciones(ctx: Contexto) -> Veredicto:
    """PD1: `plan-despliegue.md` del Líder tiene los encabezados Migraciones, Pruebas, Vuelta atrás, Producción y Riesgos."""
    plan = _doc(ctx, "lider-devops", "plan-despliegue*.md")
    if plan is None:
        return Veredicto(False, "no está `plan-despliegue.md` en la carpeta del Líder DevOps", ("lider-devops",))
    titulos = [_sin_tildes(l.lstrip("#").strip()) for l in plan.read_text(encoding="utf-8", errors="replace").splitlines() if l.startswith("#")]
    faltan = [s for s in SECCIONES_PLAN if not any(s in t for t in titulos)]
    return Veredicto(not faltan, f"al plan le faltan las secciones: {', '.join(faltan)}" if faltan else "el plan tiene sus cinco secciones",
                     ("lider-devops",) if faltan else ())


# ---------- DevOps (A101): el kit de operación que el Ingeniero de plataforma entrega al proyecto ----------
# Los flujos se leen por su forma, sin interpretar YAML (la oficina no instala PyYAML): trabajos a dos espacios bajo `jobs:`,
# pasos que empiezan con `- `. Alcanza para la forma de las plantillas y para la de casi cualquier flujo escrito a mano.
PUBLICA_EN_PRODUCCION = re.compile(r"(?:desplegar|aplicar-migraciones)\.sh[^\n]*--entorno[ =]+produccion|\bvercel\b[^\n]*\s--prod\b")
MARCADOR = re.compile(r"<<(?:[^<>\s]|[^<>\s][^<>\n]{0,58}[^<>\s])>>")   # `<<URL_PRODUCCION>>`; un heredoc (`<<EOF`) no cierra con `>>`
PARAMETROS = "ops/parametros.yaml"


def _trabajos(texto: str) -> dict[str, str]:
    """Nombre → bloque de cada trabajo del flujo (las líneas a dos espacios bajo `jobs:`)."""
    m = re.search(r"^jobs\s*:\s*$", texto, re.M)
    if not m:
        return {}
    cuerpo = re.split(r"^\S", texto[m.end():], maxsplit=1, flags=re.M)[0]
    partes = re.split(r"^  ([A-Za-z0-9_-]+)\s*:\s*(?:#.*)?$", cuerpo, flags=re.M)
    return {partes[i]: partes[i + 1] for i in range(1, len(partes) - 1, 2)}


def _necesita(bloque: str) -> list[str]:
    """Los trabajos de `needs:`, en sus tres formas: `needs: a`, `needs: [a, b]` y la lista con guiones."""
    m = re.search(r"^    needs\s*:[ \t]*([^\n#]*)", bloque, re.M)
    if not m:
        return []
    linea = m.group(1).strip()
    if linea:
        return [n.strip(" '\"") for n in linea.strip("[]").split(",") if n.strip(" '\"")]
    resto = bloque[m.end():]
    return re.findall(r"^\s{6,}-\s*['\"]?([A-Za-z0-9_-]+)", re.split(r"^    \S", resto, maxsplit=1, flags=re.M)[0], re.M)


def _antecesores(trabajos: dict[str, str], nombre: str) -> set[str]:
    vistos: set[str] = set()
    pendientes = list(_necesita(trabajos.get(nombre, "")))
    while pendientes:
        n = pendientes.pop()
        if n not in vistos and n in trabajos:
            vistos.add(n)
            pendientes.extend(_necesita(trabajos[n]))
    return vistos


def _pasos(bloque: str) -> list[str]:
    return re.split(r"^\s*- (?=[A-Za-z_-]+\s*:)", bloque, flags=re.M)[1:]


def _publican_en_produccion(ctx: Contexto) -> list[tuple[str, str, dict[str, str]]]:
    """(flujo, trabajo, todos los trabajos) por cada trabajo de un flujo tocado que publica o migra en producción.
    Volver atrás no cuenta como publicar: es lo que se hace cuando la publicación falla."""
    out = []
    for r in _flujos_tocados(ctx):
        trabajos = _trabajos(_leer(ctx, r))
        for nombre, bloque in trabajos.items():
            if any(PUBLICA_EN_PRODUCCION.search(l) and "--volver-atras" not in l for l in bloque.splitlines()):
                out.append((r, nombre, trabajos))
    return out


def produccion_con_ensayo(ctx: Contexto) -> Veredicto:
    """OP1: cada trabajo que publica en producción corre en el entorno `produccion` de GitHub (el que exige la aprobación de
    Juanse) y depende, por sus `needs`, de un trabajo que ensaya la vuelta atrás (`--version-anterior`) y la verifica."""
    publican = _publican_en_produccion(ctx)
    if not publican:
        return Veredicto(True, "ningún flujo tocado publica en producción")
    malos = []
    for r, nombre, trabajos in publican:
        if not re.search(r"^    environment\s*:\s*(?:name\s*:\s*)?['\"]?produccion\b|^      name\s*:\s*['\"]?produccion\b", trabajos[nombre], re.M):
            malos.append(f"{r} › {nombre}: no corre en el entorno `produccion` (sin él nadie aprueba)")
        if not any("--version-anterior" in trabajos[a] and "verificar-salud" in trabajos[a] for a in _antecesores(trabajos, nombre)):
            malos.append(f"{r} › {nombre}: no depende de un ensayo verificado de la vuelta atrás (`--version-anterior` + `verificar-salud`)")
    return Veredicto(not malos, "; ".join(malos[:6]) if malos else
                     f"los {len(publican)} trabajo(s) que publican en producción piden aprobación y esperan el ensayo del mismo commit")


def produccion_verificada_y_reversible(ctx: Contexto) -> Veredicto:
    """OP2: cada trabajo que publica en producción verifica después de publicar y tiene un paso `--volver-atras` que corre
    solo si algo falla (`if:` con `failure()`)."""
    publican = _publican_en_produccion(ctx)
    if not publican:
        return Veredicto(True, "ningún flujo tocado publica en producción")
    malos = []
    for r, nombre, trabajos in publican:
        pasos = _pasos(trabajos[nombre])
        if not any("verificar-salud" in p for p in pasos):
            malos.append(f"{r} › {nombre}: no verifica después de publicar")
        if not any("--volver-atras" in p and re.search(r"^\s*if\s*:[^\n]*failure\(\)", p, re.M) for p in pasos):
            malos.append(f"{r} › {nombre}: no vuelve atrás sola si falla (falta un paso `--volver-atras` con `if: failure()`)")
    return Veredicto(not malos, "; ".join(malos[:6]) if malos else
                     f"los {len(publican)} trabajo(s) que publican en producción verifican y vuelven atrás solos si falla")


def una_alerta_por_problema(ctx: Contexto) -> Veredicto:
    """OP3: un flujo programado (`schedule:`) declara `concurrency:` para que dos vigilancias no se pisen, y todo archivo que
    abre issues busca antes uno abierto (`gh issue list`): un issue por problema, no uno por cada revisión."""
    tocados = [r for r in _vivos(ctx) if FLUJO.match(r) or (r.startswith("ops/") and r.endswith(".sh"))]
    malos, revisados = [], 0
    for r in tocados:
        texto = _leer(ctx, r)
        if FLUJO.match(r) and re.search(r"^\s*schedule\s*:", texto, re.M):
            revisados += 1
            if not re.search(r"^concurrency\s*:", texto, re.M):
                malos.append(f"{r}: es programado y no declara `concurrency:`")
        if "gh issue create" in texto:
            revisados += 1
            if "gh issue list" not in texto:
                malos.append(f"{r}: abre issues sin buscar antes uno abierto (`gh issue list`)")
    if not revisados:
        return Veredicto(True, "ningún archivo tocado vigila ni abre issues")
    return Veredicto(not malos, "; ".join(malos[:6]) if malos else "la vigilancia no se pisa y abre un solo issue por problema")


def _kit_tocado(ctx: Contexto) -> list[str]:
    return [r for r in _vivos(ctx) if FLUJO.match(r) or r.startswith("ops/")]


def parametros_completos(ctx: Contexto) -> Veredicto:
    """OP4: si se tocó el kit, existe `ops/parametros.yaml` y pasa la misma revisión que el lanzador corre antes de empezar
    (`parametros.revisar`, A104: encabezado, obligatorios, tope si hay agentes del proyecto), y en lo tocado del kit no quedó
    ningún marcador `<<...>>` de las plantillas sin reemplazar."""
    kit = _kit_tocado(ctx)
    if not kit:
        return Veredicto(True, "no se tocó el kit de operación")
    partes = []
    f = ctx.copia.ruta / PARAMETROS
    if not f.is_file():
        partes.append(f"falta `{PARAMETROS}`: es la fuente de lo que el kit adapta")
    else:
        rev = revisar_parametros(f.read_text(encoding="utf-8", errors="replace"), "devops-cloud")
        if rev.faltan:
            partes.append(f"a `{PARAMETROS}` le faltan: {_lista(rev.faltan)}")
        partes += [f"`{PARAMETROS}`: {e}" for e in rev.errores if "marcadores" not in e]   # los marcadores se cuentan abajo, por archivo
    con_marcador = sorted({r for r in kit + ([PARAMETROS] if f.is_file() else []) if MARCADOR.search(_leer(ctx, r))})
    if con_marcador:
        partes.append(f"quedan marcadores `<<...>>` sin reemplazar en: {_lista(con_marcador)}")
    return Veredicto(not partes, "; ".join(partes) if partes else
                     f"`{PARAMETROS}` está completo y los {len(kit)} archivo(s) del kit tocados no tienen marcadores")


PARAMETROS_BACKEND = "ops/parametros-backend.yaml"


def formulario_backend(ctx: Contexto) -> Veredicto:
    """K5 (A106, P65): si la obra creó o tocó `ops/parametros-backend.yaml`, pasa la misma revisión que corre el lanzador antes de
    empezar: obligatorios, valores permitidos, sin marcadores, y el bloque `desde_devops` igual a `ops/parametros.yaml` (la fuente).
    Sin la ficha de DevOps en la copia no se pueden comparar las copias: queda «sin comprobar» para el juez. Nunca muestra valores."""
    if PARAMETROS_BACKEND not in {r for _, r in ctx.cambios()}:
        return Veredicto(True, f"la obra no tocó `{PARAMETROS_BACKEND}`")
    f = ctx.copia.ruta / PARAMETROS_BACKEND
    if not f.is_file():
        return Veredicto(False, f"se borró `{PARAMETROS_BACKEND}`: el formulario de Backend no se quita", ("ingeniero-servicios",))
    fuente = ctx.copia.ruta / PARAMETROS
    rev = revisar_parametros(f.read_text(encoding="utf-8", errors="replace"), "backend-apis",
                             fuente.read_text(encoding="utf-8", errors="replace") if fuente.is_file() else None)
    partes = ([f"le faltan: {_lista(rev.faltan)}"] if rev.faltan else []) + [e for e in rev.errores if "--parametros-fuente" not in e]
    if partes:
        return Veredicto(False, f"`{PARAMETROS_BACKEND}`: " + "; ".join(partes), ("ingeniero-servicios",))
    if not fuente.is_file():
        return Veredicto(None, f"`{PARAMETROS_BACKEND}` está completo, pero el proyecto no tiene `{PARAMETROS}` (la fuente) y no se pudo "
                               "comparar el bloque `desde_devops`")
    return Veredicto(True, f"`{PARAMETROS_BACKEND}` está completo y coincide con `{PARAMETROS}`" +
                     (f" (del perfil: {len(rev.del_perfil)} campo(s))" if rev.del_perfil else ""))


def _bash_dice_error(texto: str) -> str | None:
    """`bash -n` sobre el texto, si hay bash: solo cuenta un error de sintaxis (un bash que no arranca no es culpa del script)."""
    if not shutil.which("bash"):
        return None
    try:
        r = subprocess.run(["bash", "-n"], input=texto, capture_output=True, text=True, timeout=15, encoding="utf-8", errors="replace")
    except (OSError, subprocess.SubprocessError):
        return None
    return r.stderr.strip().splitlines()[0] if r.returncode != 0 and "syntax error" in r.stderr else None


def scripts_con_ensayo(ctx: Contexto) -> Veredicto:
    """OP5: cada `ops/*.sh` tocado se detiene ante el primer error (`set -euo pipefail`), tiene modo ensayo (`--ensayo`)
    y, si hay bash, no tiene errores de sintaxis."""
    scripts = [r for r in _vivos(ctx) if re.match(r"^ops/[^/]+\.sh$", r)]
    if not scripts:
        return Veredicto(True, "no se tocó ningún script del kit")
    malos = []
    # con `core.autocrlf` en true o input, Git guarda LF al hacer el commit aunque el archivo en disco tenga CRLF (Windows)
    git_normaliza = _git(ctx.copia.ruta, "config", "--get", "core.autocrlf", check=False).stdout.strip().lower() in ("true", "input")
    for r in scripts:
        texto = _leer(ctx, r)
        if not git_normaliza and b"\r\n" in (ctx.copia.ruta / r).read_bytes():
            malos.append(f"{r}: termina sus líneas con CRLF (bash en Linux no lo corre)")
        if not re.search(r"^\s*set -euo pipefail\b", texto, re.M):
            malos.append(f"{r}: sin `set -euo pipefail`")
        if "--ensayo" not in texto:
            malos.append(f"{r}: sin modo `--ensayo`")
        error = _bash_dice_error(texto)
        if error:
            malos.append(f"{r}: bash dice «{error[:120]}»")
    return Veredicto(not malos, "; ".join(malos[:6]) if malos else f"los {len(scripts)} script(s) del kit paran ante un error y tienen modo ensayo")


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
    # Backend (Node + Express sobre Supabase): rúbricas `pruebas` y `revision` del piso backend-apis
    "U1": pruebas, "U2": pruebas_de_endpoints, "U5": pruebas_sin_datos_reales,
    "K1": diagnostico_backend, "K2": endpoints_en_contrato, "K3": endpoints_existentes, "K5": formulario_backend,
    "D1": migraciones_destructivas_marcadas, "D2": migraciones_reversibles, "D3": migraciones_viejas_intactas, "D4": rls_en_tablas_nuevas,
    "V1": secretos, "V3": sql_parametrizado,
    "G1": rutas_del_dueno, "G2": estructura_sin_cambios, "G3": antes_y_despues, "G4": afirmaciones_con_fuente,
    "G5": dependencias_backend_sin_cambios, "G6": sintaxis_js,
    # Datos (A80): rúbricas `revision-copia` y `revision-final` del piso datos-sql
    "Y1": diagnostico_datos,
    "I1": reversion_datos, "I2": migraciones_viejas_intactas, "I3": conteos_antes_y_despues, "I5": datos_destructivos_marcados, "I6": cambios_con_filtro,
    "J1": secretos, "J2": sin_conexiones_reales, "J3": rls_en_tablas_nuevas,
    "Z1": rutas_del_dueno, "Z2": estructura_sin_cambios, "Z3": antes_y_despues, "Z4": afirmaciones_con_fuente,
    # Recepción y triaje (A82): rúbrica `revision` del piso recepcion-triaje
    "F1": ficha_con_formato, "F2": ruta_con_pisos_disponibles, "F3": ruta_en_orden, "F4": arranque_con_aprobacion, "F5": topes_del_piso, "F6": modo_y_recibe,
    "A1": encargo_por_piso, "A8": diagnostico_recepcion, "A10": copia_intacta, "A11": documentos_sin_secretos,
    # DevOps (A98): rúbrica `revision` del piso devops-cloud; prefijos de dos letras porque las 26 sueltas ya tienen dueño
    "CF1": secretos, "CF2": env_ignorado, "CF3": env_example_completo, "CF4": configuracion_legible, "CF5": flujos_con_permisos,
    "CF6": acciones_con_version, "PD1": plan_con_secciones, "GD1": rutas_del_dueno, "GD2": antes_y_despues,
    # DevOps (A101): el kit de operación
    "OP1": produccion_con_ensayo, "OP2": produccion_verificada_y_reversible, "OP3": una_alerta_por_problema,
    "OP4": parametros_completos, "OP5": scripts_con_ensayo,
}


# ---------- lo que dice la rúbrica ----------
def criterios_de_rubrica(texto: str) -> dict[str, dict]:
    """Por id: quién lo comprueba (`codigo` o `juez`), su gravedad si falla y su responsable habitual.
    Lee las filas de las tablas con la columna «Comprueba»; una fila sin esa columna se toma como `juez`."""
    out: dict[str, dict] = {}
    for linea in texto.splitlines():
        m = re.match(r"^\| ([A-Z]{1,2}\d+) \|", linea)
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
