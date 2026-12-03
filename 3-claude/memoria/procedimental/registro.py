r"""Memoria procedimental: qué versión de cada ficha, rúbrica, grafo, regla de piso, documento compartido y permiso está APROBADA por Juanse (A49 y A91).

Los textos viven donde siempre (`departamentos/`, `arnes/grafo/`, `arnes/permisos-por-rol/`), versionados en Git. Este registro es la **única
fuente de verdad** de lo aprobado: dice cuál versión es la vigente, guarda el historial de aprobaciones y detecta todo lo que cambió desde entonces.

    python -I 3-claude/memoria/procedimental/registro.py revisar [--piso X]            # qué falta aprobar y qué está mal numerado (solo lee)
    python -I 3-claude/memoria/procedimental/registro.py resumen --piso X              # tabla por agente; permisos y reglas, aparte (solo lee)
    python -I 3-claude/memoria/procedimental/registro.py aprobar --piso X --por Juanse # en bloque: la primera vez, el piso; después, solo arreglos
    python -I 3-claude/memoria/procedimental/registro.py aprobar --id ficha:ai-engineering/analista-ia --por Juanse --nota "revisada"
    python -I 3-claude/memoria/procedimental/registro.py volver --id <clave> [--a 0.2.0] # recupera una versión aprobada, en una rama aparte
    python -I 3-claude/memoria/procedimental/registro.py --corrida <id>                # ¿esa corrida usó lo aprobado? (lee evals/historial/<id>.json)

Reglas:
  - **Solo cambia con `aprobar`, y lo ejecuta una persona.** Los agentes no lo escriben (la guardia les niega toda esta carpeta) y el
    repositorio o las trazas, que son datos no confiables, tampoco.
  - Número `x.y.z`: un arreglo de redacción sube el último; un cambio de comportamiento (instrucciones, herramienta, criterio o tope), el del
    medio; un cambio de contrato entre agentes, el primero. Un texto aprobado que cambia sin subir el número no se puede aprobar y hace fallar una prueba.
  - En bloque: la primera aprobación de un piso y los arreglos de redacción. Uno por uno: comportamiento, contrato, permisos, cambios de
    modelo, rol o tope, y todo lo que se agrega o se retira después de la primera aprobación del piso.
  - `aprobar` no edita las fichas: anota la versión, el hash del texto exacto y el commit de Git que lo contiene (por eso pide commit antes).
  - El hash es el mismo que la traza anota en `rubrica_aplicada` (sha256 del texto, 12 caracteres): así una corrida se puede cruzar con lo aprobado.
  - Sin `vigente.json` todo sale «sin aprobar»: no se da nada por aprobado sin que Juanse lo diga.
"""
from __future__ import annotations

import argparse
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import date
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
VIGENTE = Path(__file__).resolve().parent / "vigente.json"
HISTORIAL = RAIZ_CLAUDE / "evals" / "historial"
TIPOS = ("ficha", "rubrica", "grafo", "reglas", "compartido", "permisos")
NUMERO = re.compile(r"(\d+)\.(\d+)\.(\d+)")
ENCABEZADO = re.compile(r"\A---\r?\n(.*?)\r?\n---\r?\n", flags=re.S)


def sha_del_texto(texto: str) -> str:
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()[:12]


def sin_encabezado(texto: str) -> str:
    """El texto sin su encabezado de versión: así llegan las reglas y los documentos compartidos a las instrucciones del agente (A91)."""
    m = ENCABEZADO.match(texto)
    return texto[m.end():].lstrip("\r\n") if m else texto


def _encabezado(texto: str) -> dict[str, str]:
    m = ENCABEZADO.match(texto)
    datos: dict[str, str] = {}
    for linea in (m.group(1).splitlines() if m else []):
        if ":" in linea:
            k, v = linea.split(":", 1)
            datos[k.strip()] = v.strip()
    return datos


def inventario(raiz_claude: Path | None = None) -> dict[str, dict]:
    """Todo lo que podría estar aprobado, con su versión y el hash de su texto. Clave: `tipo:piso/id`."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    out: dict[str, dict] = {}
    for depto in sorted(p for p in (rc / "departamentos").iterdir() if p.is_dir() and not p.name.startswith("_")):
        for tipo, carpeta in (("ficha", "agentes"), ("rubrica", "rubricas")):
            # las rúbricas por enfoque viven en rubricas/enfoques/<enfoque>/ (A53)
            for f in sorted((depto / carpeta).rglob("*.md")) if (depto / carpeta).is_dir() else []:
                texto = f.read_text(encoding="utf-8")
                enc = _encabezado(texto)
                if not enc.get("id"):
                    continue   # LEEME y archivos sin encabezado no son versiones aprobables
                nombre = f.relative_to(depto / carpeta).with_suffix("").as_posix().removeprefix("enfoques/") if tipo == "rubrica" else f.stem
                out[f"{tipo}:{depto.name}/{nombre}"] = _item(tipo, depto.name, nombre, f, rc, texto, enc.get("version"), enc.get("estado", ""))
        reglas = depto / "compartidos" / "reglas.md"
        if reglas.is_file():   # sin encabezado también entra: sale «sin versión» y no se puede aprobar
            texto = reglas.read_text(encoding="utf-8")
            enc = _encabezado(texto)
            out[f"reglas:{depto.name}/reglas"] = _item("reglas", depto.name, "reglas", reglas, rc, texto, enc.get("version"), enc.get("estado", ""))
        # los demás documentos de `compartidos/` llegan a las instrucciones de los agentes que los nombran: también se aprueban
        for f in sorted((depto / "compartidos").glob("*.md")):
            if f.name == "reglas.md" or f.name.startswith("_") or f.name == "LEEME.md":
                continue
            texto = f.read_text(encoding="utf-8")
            enc = _encabezado(texto)
            out[f"compartido:{depto.name}/{f.stem}"] = _item("compartido", depto.name, f.stem, f, rc, texto, enc.get("version"), enc.get("estado", ""))
    for f in sorted((rc / "arnes" / "grafo").glob("*.json")):
        texto = f.read_text(encoding="utf-8")
        datos = json.loads(texto)
        out[f"grafo:{datos.get('piso', '?')}/{f.stem}"] = _item("grafo", datos.get("piso"), f.stem, f, rc, texto, datos.get("version"))
    for f in sorted((rc / "arnes" / "permisos-por-rol").glob("*.json")):
        texto = f.read_text(encoding="utf-8")
        datos = json.loads(texto)
        piso = datos.get("piso", f.stem)
        out[f"permisos:{piso}/permisos"] = _item("permisos", piso, "permisos", f, rc, texto, datos.get("version"), datos.get("estado", ""))
    return out


def _item(tipo: str, piso: str, id_: str, f: Path, rc: Path, texto: str, version, estado_ficha: str = "") -> dict:
    return {"tipo": tipo, "piso": piso, "id": id_, "ruta": f.relative_to(rc).as_posix(), "version": str(version or "sin versión"),
            "estado_ficha": estado_ficha, "sha": sha_del_texto(texto)}


def cargar_vigente(ruta: Path | None = None) -> dict[str, dict]:
    ruta = Path(ruta or VIGENTE)
    if not ruta.is_file():
        return {}
    return json.loads(ruta.read_text(encoding="utf-8")).get("items", {})


def estado(inv: dict[str, dict], vigente: dict[str, dict]) -> dict[str, str]:
    """vigente = coincide con lo aprobado · cambiado = aprobado antes pero el texto cambió · sin aprobar = nunca aprobado · retirado = aprobado pero ya no existe."""
    out = {}
    for k, v in inv.items():
        a = vigente.get(k)
        out[k] = "sin aprobar" if not a else ("vigente" if a["sha"] == v["sha"] else "cambiado")
    for k in vigente:
        if k not in inv:
            out[k] = "retirado"
    return out


def cargar_registro(ruta: Path | None = None) -> dict:
    """El registro completo: lo vigente (`items`, cada uno con su historial), lo retirado y los pisos ya aprobados enteros."""
    ruta = Path(ruta or VIGENTE)
    datos = json.loads(ruta.read_text(encoding="utf-8")) if ruta.is_file() else {}
    return {"version": 1, "pisos_aprobados": datos.get("pisos_aprobados", {}), "items": datos.get("items", {}), "retirados": datos.get("retirados", {})}


def _guardar(registro: dict, ruta: Path) -> None:
    """Escribe de una sola vez: un corte a la mitad no deja el registro dañado."""
    for k in ("items", "retirados", "pisos_aprobados"):
        registro[k] = dict(sorted(registro[k].items()))
    temporal = ruta.with_name(ruta.name + ".tmp")
    temporal.write_text(json.dumps(registro, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    os.replace(temporal, ruta)


def _piso_de(clave: str) -> str:
    return clave.split(":", 1)[1].split("/", 1)[0]


# ---------- Git: el punto donde quedó cada versión aprobada ----------
def _git(donde: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["git", "-C", str(donde), *args], capture_output=True)


def texto_en(raiz_claude: Path, commit: str, ruta: str) -> str | None:
    """El texto de un archivo tal como quedó en ese commit, o None si Git no lo tiene."""
    r = _git(raiz_claude, "show", f"{commit}:./{ruta}")
    return r.stdout.decode("utf-8").replace("\r\n", "\n") if r.returncode == 0 else None


def commit_de(raiz_claude: Path, ruta: str, sha: str) -> str | None:
    """El último commit que tocó el archivo, solo si ahí está exactamente el texto que se va a aprobar."""
    r = _git(raiz_claude, "log", "-1", "--format=%H", "--", ruta)
    commit = r.stdout.decode().strip() if r.returncode == 0 else ""
    texto = texto_en(raiz_claude, commit, ruta) if commit else None
    return commit if texto is not None and sha_del_texto(texto) == sha else None


# ---------- números ----------
def numero(version: str) -> tuple[int, int, int] | None:
    m = NUMERO.fullmatch(str(version))
    return tuple(int(x) for x in m.groups()) if m else None  # type: ignore[return-value]


def clase_de_cambio(antes: str, despues: str) -> str:
    """Qué dice el número que cambió: contrato (sube el primero), comportamiento (el del medio) o redacción (el último)."""
    a, b = numero(antes), numero(despues)
    if a is None or b is None:
        return "comportamiento"   # sin un número anterior legible, se trata con cuidado
    return "contrato" if a[0] != b[0] else ("comportamiento" if a[1] != b[1] else "redacción")


def _cambia_modelo_rol_o_tope(rc: Path, aprobado: dict, actual: dict) -> bool:
    """Un cambio de modelo, rol o tope es de comportamiento aunque el número diga «arreglo». Si no se puede comparar, también."""
    antes = texto_en(rc, aprobado["commit"], aprobado["ruta"]) if aprobado.get("commit") else None
    if antes is None:
        return True
    a, b = _encabezado(antes), _encabezado((rc / actual["ruta"]).read_text(encoding="utf-8"))
    return any(a.get(k) != b.get(k) for k in ("modelo", "rol", "tope_tokens_por_llamada"))


def pendientes(piso: str | None = None, *, raiz_claude: Path | None = None, ruta: Path | None = None) -> list[dict]:
    """Todo lo que NO está vigente (de un piso o de todos): estado, clase del cambio, si se puede aprobar en bloque y, si está mal, por qué."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    inv, reg = inventario(rc), cargar_registro(ruta)
    vig = reg["items"]
    out = []
    for clave, est in estado(inv, vig).items():
        actual, aprobado, p = inv.get(clave), vig.get(clave), _piso_de(clave)
        if (piso and p != piso) or est == "vigente":
            continue
        entero = p in reg["pisos_aprobados"]
        x = {"clave": clave, "piso": p, "tipo": clave.split(":")[0], "estado": est, "clase": None, "bloque": False, "error": None,
             "version": (actual or {}).get("version"), "aprobada": (aprobado or {}).get("version")}
        if actual is None:
            x["clase"] = "retiro"
        elif numero(actual["version"]) is None:
            x["error"] = f"la versión «{actual['version']}» no tiene la forma x.y.z"
        elif aprobado is None:
            x["clase"], x["bloque"] = ("nuevo" if entero else "primera aprobación"), not entero
        elif numero(aprobado["version"]) is not None and numero(actual["version"]) <= numero(aprobado["version"]):
            x["error"] = f"el texto aprobado cambió sin subir el número (aprobada {aprobado['version']}, ahora {actual['version']})"
        else:
            x["clase"] = clase_de_cambio(aprobado["version"], actual["version"])
            x["bloque"] = (x["clase"] == "redacción" and x["tipo"] != "permisos"
                           and not (x["tipo"] == "ficha" and _cambia_modelo_rol_o_tope(rc, aprobado, actual)))
        out.append(x)
    return out


def aprobar(claves: list[str] | None, por: str, nota: str = "", *, piso: str | None = None, raiz_claude: Path | None = None,
            ruta: Path | None = None, hoy: date | None = None) -> list[str]:
    """Anota como aprobada la versión actual. Con `claves`, lo pedido (varias a la vez solo si todas pueden ir en bloque); con `piso`, todo lo
    del piso que puede ir en bloque. Devuelve las claves aprobadas. O se aprueba todo lo pedido o no se escribe nada."""
    if not por.strip():
        raise ValueError("hay que decir quién aprueba (--por)")
    if bool(claves) == bool(piso):
        raise ValueError("di qué aprobar: claves (--id) o un piso (--piso), una de las dos")
    rc, destino = Path(raiz_claude or RAIZ_CLAUDE), Path(ruta or VIGENTE)
    inv, reg = inventario(rc), cargar_registro(destino)
    faltan = {x["clave"]: x for x in pendientes(raiz_claude=rc, ruta=destino)}
    if piso:
        if piso not in {v["piso"] for v in inv.values()} | {x["piso"] for x in faltan.values()}:
            raise KeyError(f"no existe el piso: {piso}")
        claves = [k for k, x in faltan.items() if x["piso"] == piso and x["bloque"]]
    claves = list(dict.fromkeys(claves or []))
    desconocidas = [k for k in claves if k not in inv and k not in reg["items"]]
    if desconocidas:
        raise KeyError(f"no existe: {', '.join(desconocidas)}")
    claves = [k for k in claves if k in faltan]   # lo que ya está vigente no se vuelve a anotar
    malas = [f"{k}: {faltan[k]['error']}" for k in claves if faltan[k]["error"]]
    if malas:
        raise ValueError("; ".join(malas) + ". Corrige el número antes de aprobar")
    solas = [k for k in claves if not faltan[k]["bloque"]]
    if len(claves) > 1 and solas:
        raise ValueError(f"esto se aprueba uno por uno: {', '.join(solas)}")
    puntos = {}
    for k in claves:
        if k in inv:
            puntos[k] = commit_de(rc, inv[k]["ruta"], inv[k]["sha"])
            if puntos[k] is None:
                raise ValueError(f"{inv[k]['ruta']} tiene cambios sin commit: guárdalos en Git antes de aprobar (así se puede volver a esta versión)")
    fecha = f"{hoy or date.today():%Y-%m-%d}"
    for k in claves:
        anterior = reg["items"].get(k) or reg["retirados"].get(k) or {}
        historial = list(anterior.get("historial", []))
        if k not in inv:   # retirar: sale de lo vigente, pero su historial se conserva
            reg["retirados"][k] = {**reg["items"].pop(k), "retirado_por": por.strip(), "retirado": fecha, "nota_retiro": nota}
            continue
        v = inv[k]
        texto = (rc / v["ruta"]).read_text(encoding="utf-8")
        revierte = _encabezado(texto).get("revierte_a") if v["ruta"].endswith(".md") else json.loads(texto).get("revierte_a")
        entrada = {"version": v["version"], "sha": v["sha"], "commit": puntos[k], "aprobado_por": por.strip(), "fecha": fecha, "nota": nota,
                   **({"revierte_a": revierte} if revierte else {})}
        reg["retirados"].pop(k, None)
        reg["items"][k] = {**entrada, "ruta": v["ruta"], "historial": historial + [entrada]}
    if claves:
        for p in {_piso_de(k) for k in claves}:   # el piso queda «aprobado entero» la primera vez que no le falta nada
            completo = all(reg["items"].get(k, {}).get("sha") == v["sha"] for k, v in inv.items() if v["piso"] == p) \
                and all(k in inv for k in reg["items"] if _piso_de(k) == p)
            if completo and p not in reg["pisos_aprobados"]:
                reg["pisos_aprobados"][p] = {"aprobado_por": por.strip(), "fecha": fecha}
        _guardar(reg, destino)
    return claves


# ---------- volver atrás ----------
def _subir(base: tuple[int, int, int], clase: str) -> str:
    x, y, z = base
    return {"contrato": f"{x + 1}.0.0", "comportamiento": f"{x}.{y + 1}.0", "redacción": f"{x}.{y}.{z + 1}"}[clase]


def _renumerar(texto: str, tipo: str, ruta: str, nueva: str, revierte: str, fecha: str) -> str:
    """El texto recuperado con su número nuevo y la marca «revierte a …». Solo toca esas líneas (y el historial de una rúbrica)."""
    if ruta.endswith(".md"):
        m = ENCABEZADO.match(texto)
        lineas = [x for x in m.group(1).split("\n") if not x.startswith("revierte_a:")] if m else []
        i = next((i for i, x in enumerate(lineas) if x.startswith("version:")), None)
        if i is None:
            raise ValueError(f"{ruta}: la versión recuperada no tiene número en su encabezado")
        lineas[i:i + 1] = [f"version: {nueva}", f"revierte_a: {revierte}"]
        texto = "---\n" + "\n".join(lineas) + "\n---\n" + texto[m.end():]
        if tipo == "rubrica" and "## Historial" in texto:
            texto = texto.rstrip("\n") + f"\n- **{nueva}** ({fecha}): revierte a {revierte}.\n"
        return texto
    texto = re.sub(r'[ \t]*"revierte_a"\s*:\s*"[^"]*",[ \t]*\n', "", texto)
    texto, n = re.subn(r'(?m)^([ \t]*)"version"\s*:\s*"[^"]*",',
                       lambda m: f'{m.group(1)}"version": "{nueva}",\n{m.group(1)}"revierte_a": "{revierte}",', texto, count=1)
    if n != 1 or json.loads(texto).get("version") != nueva:
        raise ValueError(f"{ruta}: no pude cambiar el número de la versión recuperada")
    return texto


def volver(clave: str, a: str | None = None, *, raiz_claude: Path | None = None, ruta: Path | None = None, hoy: date | None = None) -> dict:
    """Recupera una versión aprobada (por defecto, la última cuyo texto es distinto del actual) en una rama aparte, con número nuevo.
    No toca la carpeta de trabajo, no sube nada y no aprueba: eso lo sigue haciendo Juanse."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    reg, inv = cargar_registro(ruta), inventario(rc)
    entrada = reg["items"].get(clave) or reg["retirados"].get(clave)
    if not entrada:
        raise KeyError(f"{clave} nunca se aprobó: no hay a qué volver")
    actual = inv.get(clave)
    distintas = [h for h in entrada.get("historial", []) if not actual or h["sha"] != actual["sha"]]
    if a:
        distintas = [h for h in distintas if h["version"] == a]
    if not distintas:
        raise ValueError(f"{clave}: no hay " + (f"una versión aprobada {a} distinta de la actual" if a else "una versión aprobada anterior"))
    meta = distintas[-1]
    texto = texto_en(rc, meta["commit"], entrada["ruta"])
    if texto is None or sha_del_texto(texto) != meta["sha"]:
        raise ValueError(f"{clave}: Git ya no tiene el texto aprobado en {meta['commit'][:8]}")
    usados = [numero(h["version"]) for h in entrada.get("historial", [])] + ([numero(actual["version"])] if actual else [])
    base = max(u for u in usados if u is not None)
    nueva = _subir(base, clase_de_cambio(meta["version"], ".".join(map(str, base))))
    texto = _renumerar(texto, clave.split(":")[0], entrada["ruta"], nueva, meta["version"], f"{hoy or date.today():%Y-%m-%d}")
    rama = "claude/volver-" + re.sub(r"[^A-Za-z0-9]+", "-", clave).strip("-") + f"-{nueva}"
    prefijo = _git(rc, "rev-parse", "--show-prefix").stdout.decode().strip()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        copia = Path(tmp) / "copia"
        r = _git(rc, "worktree", "add", "-b", rama, str(copia), "HEAD")
        if r.returncode != 0:
            raise ValueError(f"no pude crear la rama {rama}: {r.stderr.decode('utf-8', 'replace').strip()}")
        guardado = False
        try:
            destino = copia / prefijo / entrada["ruta"]
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_text(texto, encoding="utf-8", newline="\n")
            for paso in (("add", "--", str(destino)), ("commit", "-m", f"[claude] {clave}: revierte a {meta['version']} (nueva {nueva})")):
                r = _git(copia, *paso)
                if r.returncode != 0:
                    raise ValueError(f"Git no pudo guardar la vuelta atrás: {(r.stderr or r.stdout).decode('utf-8', 'replace').strip()}")
            guardado = True
        finally:
            _git(rc, "worktree", "remove", "--force", str(copia))
            if not guardado:   # si algo falló, no queda una rama a medias
                _git(rc, "branch", "-D", rama)
    return {"clave": clave, "rama": rama, "version": nueva, "revierte_a": meta["version"], "ruta": entrada["ruta"]}


# ---------- el resumen para aprobar en minutos ----------
def _celda(x) -> str:
    return str(x if x not in (None, "") else "—").replace("|", "\\|").replace("\n", " ")


def _tope_de_la_fabrica(rc: Path) -> str | None:
    f = rc / "agentes-sdk" / "correr_fabrica.py"
    m = re.search(r"^TOPE_PASO\s*=\s*([\d_]+)", f.read_text(encoding="utf-8"), re.M) if f.is_file() else None
    return f"{int(m.group(1)):,}".replace(",", ".") if m else None


def _detalle_permisos(datos: dict, catalogo: dict[str, dict]) -> list[str]:
    """Lo que un permiso deja hacer: quién escribe y dónde, quién usa la terminal, qué paquetes y qué no ve cada uno."""
    L = ["", "| Agente | Puede editar | No puede editar | Usa la terminal para | Paquetes | Restricciones de lo que ve |", "|---|---|---|---|---|---|"]
    for nombre, a in datos.get("agentes", {}).items():
        rutas = a.get("rutas") or {}
        terminal = [h for h in a.get("herramientas", []) if "Bash" in str(catalogo.get(h, {}).get("sdk", ""))]
        L.append("| " + " | ".join(_celda(x) for x in (
            nombre, ", ".join(rutas.get("incluye", [])), ", ".join(rutas.get("excluye", [])), ", ".join(terminal), ", ".join(a.get("paquetes", [])),
            json.dumps(a["ve"], ensure_ascii=False) if "ve" in a else "")) + " |")
    otras = {k: v for k, v in datos.items() if k not in ("piso", "version", "revierte_a", "fecha", "estado", "agentes")}
    return L + [""] + [f"- **{k}:** {v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)}" for k, v in otras.items()]


def resumen(piso: str, *, raiz_claude: Path | None = None, ruta: Path | None = None) -> str:
    """El piso en una página (A91 c): una tabla por agente y, marcado aparte, todo lo que cambia permisos o reglas."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    inv, vig = inventario(rc), cargar_vigente(ruta)
    del_piso = {k: v for k, v in inv.items() if v["piso"] == piso}
    faltan = pendientes(piso, raiz_claude=rc, ruta=ruta)
    if not del_piso and not faltan:
        raise KeyError(f"no existe el piso: {piso}")
    por_clave = {x["clave"]: x for x in faltan}
    f_perm = rc / "arnes" / "permisos-por-rol" / f"{piso}.json"
    permisos = json.loads(f_perm.read_text(encoding="utf-8")) if f_perm.is_file() else {}
    f_cat = rc / "catalogo-herramientas" / "herramientas" / "herramientas.json"
    catalogo = {h["id"]: h for h in json.loads(f_cat.read_text(encoding="utf-8"))["herramientas"]} if f_cat.is_file() else {}

    def situacion(clave: str) -> str:
        x = por_clave.get(clave)
        return "vigente" if not x else (f"⛔ {x['error']}" if x["error"] else f"{x['estado']} · {x['clase']}")

    L = [f"# Resumen para aprobar · {piso}", "",
         f"{len(del_piso) - sum(1 for k in por_clave if k in del_piso)} de {len(del_piso)} vigentes · "
         f"{sum(1 for x in faltan if x['bloque'])} se pueden aprobar en bloque · {sum(1 for x in faltan if not x['bloque'] and not x['error'])} uno por uno · "
         f"{sum(1 for x in faltan if x['error'])} con error", "", "## Agentes", ""]
    tope = _tope_de_la_fabrica(rc)
    if tope:
        L += [f"En la fábrica, el tope real es de {tope} tokens nuevos por paso (reemplaza al de la ficha).", ""]
    L += ["| Agente | Qué hace | Modelo | Herramientas | Tope de la ficha | Versión | Situación |", "|---|---|---|---|--:|---|---|"]
    for clave, v in del_piso.items():
        if v["tipo"] != "ficha":
            continue
        enc = _encabezado((rc / v["ruta"]).read_text(encoding="utf-8"))
        p = permisos.get("agentes", {}).get(v["id"], {})
        L.append("| " + " | ".join(_celda(x) for x in (
            v["id"], p.get("por_que") or enc.get("nombre"), enc.get("modelo"), ", ".join(p.get("herramientas", [])) or "sin permisos escritos",
            enc.get("tope_tokens_por_llamada"), v["version"], situacion(clave))) + " |")
    L += ["", "## ⚠ Permisos y reglas (revísalos aparte)", ""]
    if not f_perm.is_file():
        L.append("**Este piso no tiene permisos escritos: todavía no se puede correr.**")
    sensibles = [k for k in sorted(set(del_piso) | set(por_clave)) if k.split(":")[0] in ("permisos", "reglas")]
    if not any(k in por_clave for k in sensibles):
        L.append("Nada pendiente: no cambia ningún permiso ni regla.")
    for k in (k for k in sensibles if k in por_clave):
        v, aprobado = inv.get(k), vig.get(k)
        L += ["", f"### {k} · {situacion(k)}"]
        if v is None:
            L.append("El archivo ya no existe.")
            continue
        texto = (rc / v["ruta"]).read_text(encoding="utf-8")
        L.append(f"Versión {v['version']} · `{v['ruta']}`" + (f" · aprobada antes: {aprobado['version']}" if aprobado else ""))
        antes = texto_en(rc, aprobado["commit"], aprobado["ruta"]) if aprobado and aprobado.get("commit") else None
        if antes is not None:
            L += ["", "```diff", *difflib.unified_diff(antes.splitlines(), texto.splitlines(), "aprobado", "actual", lineterm="", n=1), "```"]
        elif v["tipo"] == "permisos":
            L += _detalle_permisos(json.loads(texto), catalogo)
        else:
            L += ["", "Secciones (léelas en el archivo):"] + [f"- {x[3:].strip()}" for x in texto.splitlines() if x.startswith("## ")]
    # las fichas que se aprueban en bloque ya están en la tabla de agentes: aquí no se repiten
    otros = [x for x in faltan if x["tipo"] not in ("permisos", "reglas") and not (x["tipo"] == "ficha" and x["bloque"])]
    if otros:
        L += ["", "## Lo que falta, además", "", "| Qué | Situación | Cómo se aprueba |", "|---|---|---|"]
        for x in otros:
            como = "corregir el número" if x["error"] else ("en bloque (--piso)" if x["bloque"] else "uno por uno (--id)")
            L.append(f"| {x['clave']} | {_celda(situacion(x['clave']))} | {como} |")
    return "\n".join(L) + "\n"


def uso_de_la_corrida(resumen: dict, vigente: dict[str, dict]) -> dict:
    """Cruza el resumen de una corrida (evals/historial) con lo aprobado. Las fichas se comparan por versión; las rúbricas, por versión y hash."""
    fichas, rubricas = {}, {}
    for p in resumen.get("pasos", []):
        if p.get("ficha") and p.get("agente"):
            apr = next((v for k, v in vigente.items() if k.startswith("ficha:") and k.endswith(f"/{p['agente']}")), None)
            fichas[p["agente"]] = "sin aprobar" if not apr else ("vigente" if apr["version"] == p["ficha"]["version"] else "otra versión")
        r = p.get("rubrica")
        if r:
            apr = next((v for k, v in vigente.items() if k.startswith("rubrica:") and k.split("/", 1)[1] == r["nombre"]), None)
            rubricas[r["nombre"]] = "sin aprobar" if not apr else ("vigente" if apr["sha"] == r.get("sha") else "otra versión")
    todo = list(fichas.values()) + list(rubricas.values())
    return {"fichas": fichas, "rubricas": rubricas, "todo_aprobado": bool(todo) and all(x == "vigente" for x in todo)}


def _imprimir_estado(piso: str | None) -> int:
    inv, vig = inventario(), cargar_vigente()
    est = {k: e for k, e in estado(inv, vig).items() if not piso or _piso_de(k) == piso}
    if piso and not est:
        print("No existe el piso:", piso)
        return 2
    cuenta = {e: sum(1 for x in est.values() if x == e) for e in ("vigente", "cambiado", "sin aprobar", "retirado")}
    print("  ·  ".join(f"{k} {v}" for k, v in cuenta.items()))
    faltan = pendientes(piso)
    for p in sorted({x["piso"] for x in faltan}):
        print(f"\n{p}")
        for x in (x for x in faltan if x["piso"] == p):
            como = f"⛔ {x['error']}" if x["error"] else f"{x['clase']} · {'en bloque' if x['bloque'] else 'uno por uno'}"
            marca = "⚠ " if x["tipo"] in ("permisos", "reglas") else "  "
            print(f"  {marca}{x['estado']:<12} {x['clave']}" + (f"  v{x['version']}" if x["version"] else "") + f"  [{como}]")
    return 1 if faltan else 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("accion", nargs="?", choices=["revisar", "estado", "resumen", "aprobar", "volver"], default="revisar")
    ap.add_argument("--piso", help="un piso, por ejemplo ai-engineering")
    ap.add_argument("--id", action="append", help="clave tipo:piso/id (ver `revisar`); se puede repetir si todas pueden ir en bloque")
    ap.add_argument("--por", help="quién aprueba")
    ap.add_argument("--nota", default="")
    ap.add_argument("--a", help="con volver: a qué versión aprobada (por defecto, la anterior)")
    ap.add_argument("--corrida", help="id de una corrida: dice si usó versiones aprobadas")
    a = ap.parse_args(argv)
    try:
        if a.accion == "aprobar":
            if bool(a.id) == bool(a.piso):
                ap.error("aprobar necesita --id o --piso (una de las dos)")
            hechas = aprobar(a.id, a.por or "", a.nota, piso=a.piso)
            print(f"Aprobadas {len(hechas)}: " + (", ".join(hechas) or "nada que se pueda aprobar así"))
            resto = pendientes(a.piso) if a.piso else []
            if resto:
                print("Siguen pendientes (uno por uno con --id, o corrigiendo el número):")
                for x in resto:
                    print(f"  {x['clave']}  [{x['error'] or x['clase']}]")
            return 0
        if a.accion == "resumen":
            if not a.piso:
                ap.error("resumen necesita --piso")
            print(resumen(a.piso), end="")
            return 0
        if a.accion == "volver":
            if not a.id or len(a.id) != 1:
                ap.error("volver necesita un solo --id")
            r = volver(a.id[0], a.a)
            print(f"Listo: {r['clave']} recuperado de {r['revierte_a']} como {r['version']} en la rama `{r['rama']}` (sin subir y sin aprobar).\n"
                  f"Revísala, únela y apruébala:  registro.py aprobar --id {r['clave']} --por Juanse")
            return 0
    except (ValueError, KeyError) as e:
        print("No se pudo:", e.args[0] if e.args else e)
        return 2
    codigo = _imprimir_estado(a.piso)
    if a.corrida:
        ruta = HISTORIAL / f"{a.corrida}.json"
        if not ruta.is_file():
            print("No hay historial de esa corrida:", ruta)
            return 2
        u = uso_de_la_corrida(json.loads(ruta.read_text(encoding="utf-8")), cargar_vigente())
        print(f"\nCorrida {a.corrida}: " + ("usó solo versiones aprobadas ✅" if u["todo_aprobado"] else "usó versiones sin aprobar o distintas ⚠"))
        for tipo in ("fichas", "rubricas"):
            for k, v in u[tipo].items():
                print(f"  {tipo[:-1]:<8} {k}: {v}")
        return 0
    return codigo


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
