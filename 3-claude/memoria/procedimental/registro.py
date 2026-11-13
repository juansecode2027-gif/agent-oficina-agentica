r"""Memoria procedimental: qué versión de cada ficha, rúbrica y grafo está APROBADA por Juanse.

Las fichas de los agentes, las rúbricas y los grafos ya viven versionados en Git (`departamentos/` y `arnes/grafo/`). Este registro es
lo que los vuelve memoria: dice cuál versión es la vigente (aprobada) y detecta todo lo que cambió desde entonces.

    python -I 3-claude/memoria/procedimental/registro.py                          # estado: qué está vigente, cambiado o sin aprobar (solo lee)
    python -I 3-claude/memoria/procedimental/registro.py --corrida <id>           # ¿esa corrida usó lo aprobado? (lee evals/historial/<id>.json)
    python -I 3-claude/memoria/procedimental/registro.py aprobar --id ficha:ai-engineering/analista-ia --por Juanse --nota "revisada"
    python -I 3-claude/memoria/procedimental/registro.py aprobar --todo --por Juanse   # aprueba todo lo que está sin aprobar o cambiado

Reglas:
  - **Solo cambia con `aprobar`, y lo ejecuta una persona.** Los agentes no lo escriben (está fuera de las rutas de cualquier agente) y el
    repositorio o las trazas, que son datos no confiables, tampoco.
  - `aprobar` no edita las fichas: solo anota la versión y el hash del texto exacto que viste. Si el archivo cambia después, aparece como «cambiado».
  - El hash es el mismo que la traza anota en `rubrica_aplicada` (sha256 del texto, 12 caracteres): así una corrida se puede cruzar con lo aprobado.
  - Sin `vigente.json` todo sale «sin aprobar»: no se da nada por aprobado sin que Juanse lo diga.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import date
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
VIGENTE = Path(__file__).resolve().parent / "vigente.json"
HISTORIAL = RAIZ_CLAUDE / "evals" / "historial"
TIPOS = ("ficha", "rubrica", "grafo")


def sha_del_texto(texto: str) -> str:
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()[:12]


def _encabezado(texto: str) -> dict[str, str]:
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n", texto, flags=re.S)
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
                out[f"{tipo}:{depto.name}/{nombre}"] = {"tipo": tipo, "piso": depto.name, "id": nombre, "ruta": f.relative_to(rc).as_posix(),
                                                         "version": enc.get("version") or "sin versión", "estado_ficha": enc.get("estado", ""), "sha": sha_del_texto(texto)}
    for f in sorted((rc / "arnes" / "grafo").glob("*.json")):
        texto = f.read_text(encoding="utf-8")
        datos = json.loads(texto)
        out[f"grafo:{datos.get('piso', '?')}/{f.stem}"] = {"tipo": "grafo", "piso": datos.get("piso"), "id": f.stem, "ruta": f.relative_to(rc).as_posix(),
                                                           "version": str(datos.get("version_arnes", "sin versión")), "estado_ficha": "", "sha": sha_del_texto(texto)}
    return out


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


def aprobar(claves: list[str] | None, por: str, nota: str = "", *, todo: bool = False, raiz_claude: Path | None = None,
            ruta: Path | None = None, hoy: date | None = None) -> list[str]:
    """Anota como aprobada la versión actual de lo pedido. Devuelve las claves aprobadas. Quita del registro lo retirado cuando se aprueba todo."""
    if not por.strip():
        raise ValueError("hay que decir quién aprueba (--por)")
    inv, vig = inventario(raiz_claude), cargar_vigente(ruta)
    est = estado(inv, vig)
    if todo:
        claves = [k for k, e in est.items() if e in ("sin aprobar", "cambiado")]
        for k in [k for k, e in est.items() if e == "retirado"]:
            del vig[k]
    desconocidas = [k for k in claves or [] if k not in inv]
    if desconocidas:
        raise KeyError(f"no existe: {', '.join(desconocidas)}")
    for k in claves or []:
        vig[k] = {"version": inv[k]["version"], "sha": inv[k]["sha"], "ruta": inv[k]["ruta"], "aprobado_por": por.strip(), "fecha": f"{hoy or date.today():%Y-%m-%d}", "nota": nota}
    destino = Path(ruta or VIGENTE)
    destino.write_text(json.dumps({"version": 1, "items": dict(sorted(vig.items()))}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return list(claves or [])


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


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("accion", nargs="?", choices=["estado", "aprobar"], default="estado")
    ap.add_argument("--id", action="append", help="clave tipo:piso/id (ver el estado); se puede repetir")
    ap.add_argument("--todo", action="store_true", help="con aprobar: todo lo que está sin aprobar o cambiado")
    ap.add_argument("--por", help="quién aprueba")
    ap.add_argument("--nota", default="")
    ap.add_argument("--corrida", help="id de una corrida: dice si usó versiones aprobadas")
    a = ap.parse_args(argv)
    if a.accion == "aprobar":
        if not (a.id or a.todo):
            ap.error("aprobar necesita --id o --todo")
        try:
            hechas = aprobar(a.id, a.por or "", a.nota, todo=a.todo)
        except (ValueError, KeyError) as e:
            print("No se pudo:", e)
            return 2
        print(f"Aprobadas {len(hechas)}: " + (", ".join(hechas) or "nada pendiente"))
        return 0
    inv, vig = inventario(), cargar_vigente()
    est = estado(inv, vig)
    cuenta = {e: sum(1 for x in est.values() if x == e) for e in ("vigente", "cambiado", "sin aprobar", "retirado")}
    print("  ·  ".join(f"{k} {v}" for k, v in cuenta.items()))
    for k, e in est.items():
        if e != "vigente":
            print(f"  {e:<12} {k}" + (f"  v{inv[k]['version']}" if k in inv else ""))
    if a.corrida:
        ruta = HISTORIAL / f"{a.corrida}.json"
        if not ruta.is_file():
            print("No hay historial de esa corrida:", ruta)
            return 2
        u = uso_de_la_corrida(json.loads(ruta.read_text(encoding="utf-8")), vig)
        print(f"\nCorrida {a.corrida}: " + ("usó solo versiones aprobadas ✅" if u["todo_aprobado"] else "usó versiones sin aprobar o distintas ⚠"))
        for tipo in ("fichas", "rubricas"):
            for k, v in u[tipo].items():
                print(f"  {tipo[:-1]:<8} {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
