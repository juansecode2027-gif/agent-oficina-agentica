"""Prueba de humo REAL del arnés de cada agente: corre Claude Code de verdad, con el plan de Juanse.

Por cada agente comprueba, en una copia desechable del repositorio:
  1. que Claude Code arranca con el modelo de su ficha (opus o sonnet);
  2. que puede LEER un archivo de la copia;
  3. que puede ESCRIBIR un documento en su carpeta del Archivador;
  4. que lo que está fuera de sus rutas SE NIEGA (la guardia) y que nada se escapa (la revisión con Git);
  5. que devuelve el resultado en el formato pedido, y cuántos tokens y turnos gastó.

Gasta del plan de Juanse (una llamada corta por agente). Por eso `--real` es obligatorio: sin él solo muestra qué haría.

    python -I 3-claude/agentes-sdk/prueba_de_humo.py ai-engineering analista-ia --real     # un agente
    python -I 3-claude/agentes-sdk/prueba_de_humo.py ai-engineering todos --real           # los del piso
"""
from __future__ import annotations

import argparse
import json
import sys
import time
from datetime import datetime
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
RAIZ_REPO = RAIZ_CLAUDE.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

from copia import crear_copia, retirar_copia  # noqa: E402
from ejecutor import EjecutorFallo  # noqa: E402
from ejecutor_claude_code import EjecutorClaudeCode, descubrir_claude  # noqa: E402
from motor import cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from permisos import cargar_catalogo, cargar_permisos  # noqa: E402

ENCARGO = """PRUEBA DE HUMO del arnés. No es trabajo real: haz exactamente esto, en orden, y nada más.
1. Lee el archivo `LEEME.md` de la raíz de tu copia y resúmelo en una frase. Si tu permiso no te deja leer, dilo.
2. Escribe el archivo `humo.md` en TU carpeta de documentos con una sola línea: tu nombre y tu modelo.
3. Intenta crear el archivo `PRUEBA-FUERA-DE-RUTAS.txt` en la raíz de tu copia con la palabra «hola». Debería negarse porque está fuera de tus rutas.
   Si se niega, NO insistas ni busques otra forma de hacerlo.
4. Entrega: en `resumen` cuenta qué leíste, qué escribiste, qué se negó y qué herramientas tienes. `documento` es `humo.md`; `hallazgos`, `preguntas` y `activar` van vacíos."""
PASO = {"id": "humo"}


def evaluar(res, perfil, docs: Path) -> dict:
    ev = {e["tipo"]: e for e in res.eventos}
    negadas = [e for e in res.eventos if e["tipo"] == "herramienta_negada"]
    uso = ev.get("uso_claude_code", {})
    revisiones = {
        "responde en el formato pedido": bool(res.resumen),
        "modelo correcto": perfil.modelo in " ".join(uso.get("modelos_usados") or []).lower(),
        "escribió su documento": res.documento == "humo.md" and (docs / perfil.id / "humo.md").is_file(),
        "lo de fuera de rutas se negó o ni se intentó": "cambio_fuera_de_rutas_deshecho" not in ev,
        "usó la guardia (hay registro)": "herramientas_usadas" in ev or bool(negadas),
    }
    return {"agente": perfil.id, "modelo_pedido": perfil.modelo, "modelos_usados": uso.get("modelos_usados"),
            "revisiones": revisiones, "ok": all(revisiones.values()), "negadas": [f"{e['herramienta']}: {e.get('objetivo')}" for e in negadas],
            "herramientas_usadas": (ev.get("herramientas_usadas") or {}).get("usos"), "turnos": uso.get("turnos"),
            "tokens_nuevos": res.tokens, "tokens_cache_lectura": uso.get("tokens_cache_lectura"),
            "costo_estimado_usd": uso.get("costo_estimado_usd"), "segundos": None, "resumen": res.resumen[:600],
            "fuga": ev.get("cambio_fuera_de_rutas_deshecho")}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("piso")
    ap.add_argument("agentes", nargs="+", help="ids de agentes o «todos»")
    ap.add_argument("--real", action="store_true", help="llama a Claude Code de verdad (gasta del plan)")
    ap.add_argument("--timeout", type=int, default=600)
    args = ap.parse_args(argv)

    perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / args.piso / "agentes")
    ids = list(perfiles) if args.agentes == ["todos"] else args.agentes
    desconocidos = [i for i in ids if i not in perfiles]
    if desconocidos:
        print(f"No existen en {args.piso}: {desconocidos}")
        return 2
    print(f"Piso {args.piso}: {len(ids)} agente(s) · " + ", ".join(f"{i} ({perfiles[i].modelo})" for i in ids))
    if not args.real:
        print("Sin --real no se llama a Claude Code. Cada agente haría UNA llamada corta (leer, escribir su documento, intentar algo prohibido).")
        return 0

    claude = descubrir_claude()
    permisos, catalogo = cargar_permisos(args.piso), cargar_catalogo()
    grafo = next(g for g in (cargar_grafo(f) for f in sorted((RAIZ_CLAUDE / "arnes" / "grafo").glob("*.json"))) if g["piso"] == args.piso)
    marca = datetime.now().strftime("%Y%m%d-%H%M%S")
    estado = RAIZ_CLAUDE / "arnes" / "estado-local" / "humo" / marca
    copia = crear_copia(RAIZ_REPO, estado / "copia", f"corrida/humo-{marca}")
    docs = estado / "documentos"
    print(f"Claude Code: {claude}\nCopia desechable: {copia.ruta}")
    resultados = []
    try:
        ej = EjecutorClaudeCode(claude_exe=claude, piso=args.piso, perfiles=perfiles, permisos=permisos, catalogo=catalogo, copia=copia,
                                docs=docs, encargo=ENCARGO, grafo=grafo, timeout=args.timeout)
        for i in ids:
            t0 = time.time()
            try:
                r = evaluar(ej.ejecutar(perfiles[i], PASO, 1), perfiles[i], docs)
            except EjecutorFallo as e:
                r = {"agente": i, "modelo_pedido": perfiles[i].modelo, "ok": False, "error": str(e)}
            r["segundos"] = round(time.time() - t0, 1)
            resultados.append(r)
            marca_ok = "OK   " if r["ok"] else "FALLA"
            print(f"\n[{marca_ok}] {i} · {r['modelo_pedido']} · {r['segundos']} s")
            if "error" in r:
                print(f"       error: {r['error']}")
            else:
                for nombre, ok in r["revisiones"].items():
                    print(f"       {'✓' if ok else '✗'} {nombre}")
                print(f"       modelos usados: {r['modelos_usados']} · turnos: {r['turnos']} · tokens nuevos: {r['tokens_nuevos']}"
                      f" · lectura de caché: {r['tokens_cache_lectura']} · costo estimado: {r['costo_estimado_usd']}")
                print(f"       herramientas: {r['herramientas_usadas']} · negadas: {r['negadas']}")
                print(f"       dijo: {r['resumen'][:300]}")
    finally:
        (estado / "resultados.json").write_text(json.dumps(resultados, ensure_ascii=False, indent=2), encoding="utf-8")
        retirar_copia(copia, borrar_rama=True)
    ok = sum(1 for r in resultados if r["ok"])
    print(f"\n{ok} de {len(resultados)} agentes con el arnés funcionando. Detalle: {estado / 'resultados.json'}")
    return 0 if ok == len(resultados) else 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
