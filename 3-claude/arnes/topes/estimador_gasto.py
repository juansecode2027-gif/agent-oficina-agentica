"""Estimador de gasto por modelo: cuánto cuesta un recorrido de la fábrica y cuánto bajaría si algún agente cambiara de modelo.

No llama a Claude y no gasta tokens: solo suma los costos por paso que ya se midieron (`3-claude/memoria/panel/mediciones-fabrica.json`,
campo `costo_paso_minimo_usd`) sobre los modelos que dicen las fichas de `departamentos/ai-engineering/agentes/`.

Dice cuánto se PODRÍA ahorrar. Si la calidad se mantiene lo dice el experimento de modelos (E01 de `Documentación/Evals/indicadores-evals-*`),
que sí gasta tokens y no se corre sin el visto bueno de Juanse.

El «recorrido mínimo» es un paso por agente, que es lo que se midió con Claude Code. Un recorrido real tiene más pasos (revisiones, vueltas):
las cifras en dólares son una referencia para comparar, no una factura; lo que sirve es el porcentaje.

Uso (desde la raíz del repositorio):
    python -I 3-claude/arnes/topes/estimador_gasto.py                 # escenarios de ahorro
    python -I 3-claude/arnes/topes/estimador_gasto.py --meta 20       # qué cambios alcanzan −20 %
    python -I 3-claude/arnes/topes/estimador_gasto.py --md            # imprime modelos.md
    python -I 3-claude/arnes/topes/estimador_gasto.py --escribir      # regenera 3-claude/arnes/topes/modelos.md

`modelos.md` se genera aquí a partir de las fichas: no se edita a mano, así nunca queda distinto de lo que corre.
"""
from __future__ import annotations

import argparse
import json
import sys
from itertools import combinations
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

from perfil import cargar_perfiles  # noqa: E402

PISO = "ai-engineering"
NIVELES = ("bajo", "medio", "alto")
POR_QUE = {
    "opus": "Decide o revisa cosas difíciles de deshacer (diseño, plan, seguridad), así que se paga el modelo más capaz.",
    "sonnet": "Escribe, analiza o revisa a buen volumen dentro del tope por llamada; el revisor siempre es otro agente.",
    "haiku": "Tarea mecánica y barata.",
}


def _json(ruta: Path) -> dict:
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.is_file() else {}


def mediciones(raiz: Path = RAIZ_CLAUDE) -> dict:
    return _json(raiz / "memoria" / "panel" / "mediciones-fabrica.json")


def costos_por_paso(raiz: Path = RAIZ_CLAUDE) -> dict[str, dict[str, float]]:
    """Costo estimado de un paso mínimo por modelo y nivel (bajo, medio, alto). Un modelo sin medición no aparece."""
    return mediciones(raiz).get("costo_paso_minimo_usd", {})


def agentes(raiz: Path = RAIZ_CLAUDE) -> list[dict]:
    """Los agentes del piso en el orden en que entran al grafo; los que el grafo no nombra van al final, por id."""
    perfiles = cargar_perfiles(raiz / "departamentos" / PISO / "agentes")
    orden: list[str] = []
    for paso in _json(raiz / "arnes" / "grafo" / f"{PISO}.json").get("pasos", []):
        a = paso.get("agente")
        if a in perfiles and a not in orden:
            orden.append(a)
    orden += sorted(set(perfiles) - set(orden))
    return [{"id": i, "nombre": perfiles[i].nombre, "modelo": perfiles[i].modelo, "tope": perfiles[i].tope_tokens_por_llamada,
             "rol": perfiles[i].rol, "version": perfiles[i].version} for i in orden]


def costo_recorrido(lista: list[dict], cambios: dict[str, str], costos: dict, nivel: str) -> float | None:
    """Suma un paso por agente. Si algún modelo no tiene costo medido, devuelve None (no se inventa)."""
    total = 0.0
    for a in lista:
        modelo = cambios.get(a["id"], a["modelo"])
        c = costos.get(modelo, {}).get(nivel)
        if c is None:
            return None
        total += c
    return round(total, 4)


def escenarios(raiz: Path = RAIZ_CLAUDE) -> list[dict]:
    """«Hoy» y cada combinación de agentes en Opus que pasan a Sonnet, de la que más ahorra a la que menos."""
    lista, costos = agentes(raiz), costos_por_paso(raiz)
    opus = [a for a in lista if a["modelo"] == "opus"]

    def armar(nombre: str, cambios: dict[str, str]) -> dict:
        costo = {n: costo_recorrido(lista, cambios, costos, n) for n in NIVELES}
        base = {n: costo_recorrido(lista, {}, costos, n) for n in NIVELES}
        red = {n: (round((costo[n] / base[n] - 1) * 100, 1) if costo[n] is not None and base[n] else None) for n in NIVELES}
        return {"nombre": nombre, "cambios": cambios, "costo": costo, "reduccion": red}

    out = [armar("Hoy", {})]
    combos = [c for k in range(1, len(opus) + 1) for c in combinations(opus, k)]
    esc = [armar("Pasar a Sonnet: " + ", ".join(a["nombre"] for a in c) if len(c) < len(opus) else "Pasar los " + str(len(opus)) + " Opus a Sonnet",
                 {a["id"]: "sonnet" for a in c}) for c in combos]
    esc.sort(key=lambda e: (e["reduccion"]["medio"] if e["reduccion"]["medio"] is not None else 0, e["nombre"]))
    return out + esc


def para_meta(raiz: Path = RAIZ_CLAUDE, porcentaje: float = 20.0) -> list[dict]:
    """Los escenarios que alcanzan al menos esa reducción en el caso medio, con si también la alcanzan en el peor caso."""
    res = []
    for e in escenarios(raiz)[1:]:
        r = e["reduccion"]
        if r["medio"] is not None and r["medio"] <= -porcentaje:
            res.append({**e, "peor_caso_alcanza": r["alto"] is not None and r["alto"] <= -porcentaje})
    return res


# ---------------------------------------------------------------- texto
def _coma(x: float, dec: int = 2) -> str:
    return f"{x:.{dec}f}".replace(".", ",")


def _rango(costos: dict, modelo: str) -> str:
    c = costos.get(modelo)
    if not c:
        return "sin medir"
    if c["bajo"] == c["alto"]:
        return "≈ " + _coma(c["alto"])
    return _coma(c["bajo"]) + " a " + _coma(c["alto"])


def _pct(x: float | None) -> str:
    return "—" if x is None else ("0 %" if x == 0 else f"{_coma(x, 1)} %".replace("-", "−"))


def tabla_escenarios(raiz: Path = RAIZ_CLAUDE) -> list[str]:
    filas = ["| Escenario | Costo del recorrido (US$, medio) | Cambio: caso optimista | Cambio: caso medio | Cambio: caso pesimista |", "|---|--:|--:|--:|--:|"]
    for e in escenarios(raiz):
        medio = e["costo"]["medio"]
        filas.append(f"| {e['nombre']} | {_coma(medio, 3) if medio is not None else 'sin medir'} | {_pct(e['reduccion']['bajo'])} | {_pct(e['reduccion']['medio'])} | {_pct(e['reduccion']['alto'])} |")
    return filas


def modelos_md(raiz: Path = RAIZ_CLAUDE, evidencia: dict | None = None) -> str:
    """El contenido de `modelos.md`: una fila por agente, con su modelo, su por qué, su costo y su evidencia."""
    lista, costos, med = agentes(raiz), costos_por_paso(raiz), mediciones(raiz)
    ev = evidencia if evidencia is not None else _json(raiz / "arnes" / "topes" / "evidencia-modelos.json")
    md = ["# Modelos por agente · AI Engineering", "",
          "> Generado por `estimador_gasto.py --escribir` a partir de las fichas de `departamentos/ai-engineering/agentes/`. **No se edita a mano**: se cambia la ficha o `evidencia-modelos.json` y se vuelve a generar. Una prueba comprueba que este archivo no se quede distinto de las fichas.", "",
          "## La regla", "",
          "El modelo más barato que cumpla: **Opus** para liderar, diseñar y revisar seguridad (decisiones difíciles de deshacer); **Sonnet** para quienes escriben, analizan o revisan a volumen; **Haiku** para lo mecánico (hoy ningún agente lo usa). La temperatura **no se puede fijar** con Claude Code: el determinismo se logra con reglas en código, salida estructurada y rúbricas.", "",
          "## La tabla", "",
          "| Agente | Modelo | Tope por llamada | Por qué | Costo por paso mínimo (US$) | Evidencia |", "|---|---|--:|---|--:|---|"]
    for a in lista:
        e = ev.get(a["id"])
        tope = f"{a['tope']:,}".replace(",", ".")   # solo los miles; el resto del texto no se toca
        md.append(f"| {a['nombre']} | {a['modelo'].capitalize()} | {tope} | {POR_QUE.get(a['modelo'], '—')} | {_rango(costos, a['modelo'])} | "
                  f"{(e.get('resumen', 'medida') + ' (' + e['fecha'] + ')') if e else 'pendiente: experimento E01'} |")
    opus = sum(1 for a in lista if a["modelo"] == "opus")
    md += ["", f"{len(lista)} agentes: {opus} en Opus y {len(lista) - opus} en Sonnet. Los costos son estimados por Claude Code con el plan de Juanse, medidos el {med.get('fecha', 'sin fecha')} ({med.get('fuente', 'sin fuente')}); sirven para comparar, no para facturar.", "",
           "## Cuánto se podría ahorrar cambiando de modelo", "",
           "Suma un paso mínimo por agente (lo que se midió). Los tres casos usan el costo bajo, medio y alto de un paso con Sonnet. **Es el techo del ahorro posible, no una promesa**: si la calidad se mantiene lo dice el experimento de modelos.", ""]
    md += tabla_escenarios(raiz)
    md += ["", "## Cómo se llena la evidencia", "",
           "1. Se corre el experimento **E01 · Modelo por rol** (ver `Documentación/Evals/indicadores-evals-v1.0-2026-11-11.md`): los mismos casos con cada modelo, tres veces cada uno, calificados con la rúbrica del paso.",
           "2. Una variante gana si su calidad no baja más de 1 punto frente a la línea base, ahorra algo y su consistencia es de al menos 80 %.",
           "3. El resultado se anota en `evidencia-modelos.json` (por agente: fecha y resumen) y se regenera este archivo. Hoy no hay ninguno: **todas las asignaciones son por regla, no por medición**.", ""]
    return "\n".join(md)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--meta", type=float, help="porcentaje de reducción que se busca (por ejemplo 20)")
    ap.add_argument("--md", action="store_true", help="imprime modelos.md")
    ap.add_argument("--escribir", action="store_true", help="regenera modelos.md")
    a = ap.parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8")
    if a.escribir:
        destino = RAIZ_CLAUDE / "arnes" / "topes" / "modelos.md"
        destino.write_text(modelos_md(), encoding="utf-8")
        print("Escrito:", destino)
    elif a.md:
        print(modelos_md())
    elif a.meta is not None:
        res = para_meta(porcentaje=a.meta)
        print(f"Cambios que bajan el costo del recorrido al menos {a.meta:g} % (caso medio):")
        if not res:
            print("  Ninguno: con los costos medidos, cambiar de modelo no alcanza esa meta.")
        for e in res:
            print(f"  - {e['nombre']}: {_pct(e['reduccion']['medio'])} (caso medio); {'también' if e['peor_caso_alcanza'] else 'NO'} en el caso pesimista ({_pct(e['reduccion']['alto'])})")
    else:
        print("\n".join(tabla_escenarios()))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
