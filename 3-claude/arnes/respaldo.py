r"""Respaldo de lo que Git NO guarda: trazas crudas, memoria episódica, corridas y bases SQLite locales.

Pensado para el hábito mensual de copiar todo a un disco externo. No borra ni sobrescribe nada: cada respaldo es una carpeta
nueva `oficina-respaldo-AAAA-MM-DD` con un `manifiesto.json` (ruta, bytes y sha256 de cada archivo) para poder verificarlo después.

    python -I 3-claude/arnes/respaldo.py E:\                       # copia a una carpeta nueva dentro del disco E:
    python -I 3-claude/arnes/respaldo.py --verificar E:\oficina-respaldo-2026-12-01   # revisa que nada falte ni haya cambiado

Si las trazas viven fuera del repositorio (OFICINA_RAIZ_TRAZAS) se copian de allí. Los resúmenes del historial
(`3-claude/evals/historial/`) y las rúbricas ya van en Git: no hace falta respaldarlos aquí.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import sqlite3
import sys
from datetime import date
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
CARPETAS = ("crudas", "trabajo", "casos")   # capas de la memoria episódica que Git ignora


def _sha(ruta: Path) -> str:
    h = hashlib.sha256()
    with open(ruta, "rb") as f:
        for bloque in iter(lambda: f.read(1 << 20), b""):
            h.update(bloque)
    return h.hexdigest()


def fuentes(raiz_claude: Path | None = None, raiz_episodica: Path | None = None) -> list[tuple[str, Path]]:
    """(nombre dentro del respaldo, carpeta o archivo de origen) de todo lo local que existe."""
    rc = Path(raiz_claude or RAIZ_CLAUDE)
    ep = Path(raiz_episodica or os.environ.get("OFICINA_RAIZ_TRAZAS") or rc / "memoria" / "episodica")
    out = [(f"episodica/{c}", ep / c) for c in CARPETAS]
    out.append(("estado-local", rc / "arnes" / "estado-local"))
    corridas = os.environ.get("OFICINA_RAIZ_CORRIDAS")
    if corridas:
        out.append(("corridas-externas", Path(corridas)))
    out += [(f"db/{f.name}", f) for f in sorted((rc / "db").glob("*.sqlite"))] if (rc / "db").is_dir() else []
    return [(n, p) for n, p in out if p.exists()]


def _copiar_sqlite(origen: Path, destino: Path) -> None:
    """Copia consistente aunque la base esté en uso (API de respaldo de SQLite)."""
    destino.parent.mkdir(parents=True, exist_ok=True)
    a = sqlite3.connect(f"file:{origen.as_posix()}?mode=ro", uri=True)
    b = sqlite3.connect(destino)
    try:
        a.backup(b)
    finally:
        b.close()
        a.close()


def respaldar(destino_base: Path, *, raiz_claude: Path | None = None, raiz_episodica: Path | None = None, hoy: date | None = None) -> Path:
    destino = Path(destino_base) / f"oficina-respaldo-{hoy or date.today():%Y-%m-%d}"
    if destino.exists():
        raise FileExistsError(f"{destino} ya existe: no se sobrescribe. Bórralo a mano o elige otro disco.")
    destino.mkdir(parents=True)
    archivos, omitidos = [], []
    for nombre, origen in fuentes(raiz_claude, raiz_episodica):
        lista = [origen] if origen.is_file() else sorted(p for p in origen.rglob("*") if p.is_file())
        for f in lista:
            rel = nombre if origen.is_file() else f"{nombre}/{f.relative_to(origen).as_posix()}"
            dest = destino / rel
            try:
                if f.suffix == ".sqlite":
                    _copiar_sqlite(f, dest)
                else:
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(f, dest)
                archivos.append({"ruta": rel, "bytes": dest.stat().st_size, "sha256": _sha(dest)})
            except (OSError, sqlite3.Error) as e:
                omitidos.append({"ruta": rel, "motivo": str(e)})
    (destino / "manifiesto.json").write_text(json.dumps({"version": 1, "fecha": f"{hoy or date.today():%Y-%m-%d}", "archivos": archivos, "omitidos": omitidos},
                                                      ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return destino


def verificar(carpeta: Path) -> dict:
    carpeta = Path(carpeta)
    man = json.loads((carpeta / "manifiesto.json").read_text(encoding="utf-8"))
    faltan, cambiados = [], []
    for a in man["archivos"]:
        f = carpeta / a["ruta"]
        if not f.is_file():
            faltan.append(a["ruta"])
        elif _sha(f) != a["sha256"]:
            cambiados.append(a["ruta"])
    conocidos = {a["ruta"] for a in man["archivos"]} | {"manifiesto.json"}
    sobran = sorted(p.relative_to(carpeta).as_posix() for p in carpeta.rglob("*") if p.is_file() and p.relative_to(carpeta).as_posix() not in conocidos)
    return {"archivos": len(man["archivos"]), "omitidos": man["omitidos"], "faltan": faltan, "cambiados": cambiados, "sobran": sobran,
            "ok": not (faltan or cambiados or man["omitidos"])}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("destino", nargs="?", help="carpeta o disco donde crear el respaldo")
    ap.add_argument("--verificar", metavar="CARPETA", help="verifica un respaldo ya hecho en vez de crear uno")
    a = ap.parse_args(argv)
    if a.verificar:
        r = verificar(Path(a.verificar))
        print(f"{r['archivos']} archivos en el manifiesto · faltan {len(r['faltan'])} · cambiados {len(r['cambiados'])} · de más {len(r['sobran'])} · omitidos {len(r['omitidos'])}")
        for k in ("faltan", "cambiados", "sobran"):
            for x in r[k]:
                print(f"  {k}: {x}")
        print("✅ Respaldo íntegro." if r["ok"] else "❌ El respaldo tiene problemas.")
        return 0 if r["ok"] else 1
    if not a.destino:
        ap.error("falta el destino (por ejemplo la letra del disco externo)")
    try:
        carpeta = respaldar(Path(a.destino))
    except (FileExistsError, OSError) as e:
        print("No se pudo:", e)
        return 2
    r = verificar(carpeta)
    print(f"Respaldo en {carpeta}: {r['archivos']} archivos, verificado {'✅' if r['ok'] else '❌'}.")
    return 0 if r["ok"] else 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
