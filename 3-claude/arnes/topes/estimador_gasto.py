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
    python -I 3-claude/arnes/topes/estimador_gasto.py --escribir      # regenera las tablas de los seis departamentos
    python -I 3-claude/arnes/topes/estimador_gasto.py --md --piso frontend-ux

Las tablas (`modelos.md` de AI Engineering, `modelos--frontend-ux.md`, `modelos--backend-apis.md`, `modelos--datos-sql.md` y `modelos--recepcion-triaje.md`) se generan aquí a partir de las fichas y
del historial de corridas: no se editan a mano, así nunca quedan distintas de lo que corre. Es el punto M1 del checklist de ingeniería agéntica:
modelo, precisión, costo y latencia por agente (decisión A65).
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
import nombres  # noqa: E402

PISO = "ai-engineering"
PISOS = {p: nombres.nombre_de(p) for p in ("ai-engineering", "frontend-ux", "backend-apis", "datos-sql", "recepcion-triaje", "devops-cloud")}   # los nombres salen de `departamentos/nombres.json` (A78)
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


def archivo_md(piso: str) -> str:
    return "modelos.md" if piso == PISO else f"modelos--{piso}.md"


def agentes(raiz: Path = RAIZ_CLAUDE, piso: str = PISO) -> list[dict]:
    """Los agentes del piso en el orden en que entran al grafo; los que el grafo no nombra van al final, por id."""
    perfiles = cargar_perfiles(raiz / "departamentos" / piso / "agentes")
    orden: list[str] = []
    for paso in _json(raiz / "arnes" / "grafo" / f"{piso}.json").get("pasos", []):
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


def escenarios(raiz: Path = RAIZ_CLAUDE, piso: str = PISO) -> list[dict]:
    """«Hoy» y cada combinación de agentes en Opus que pasan a Sonnet, de la que más ahorra a la que menos."""
    lista, costos = agentes(raiz, piso), costos_por_paso(raiz)
    opus = [a for a in lista if a["modelo"] == "opus"]

    def armar(nombre: str, cambios: dict[str, str]) -> dict:
        costo = {n: costo_recorrido(lista, cambios, costos, n) for n in NIVELES}
        base = {n: costo_recorrido(lista, {}, costos, n) for n in NIVELES}
        red = {n: (round((costo[n] / base[n] - 1) * 100, 1) if costo[n] is not None and base[n] else None) for n in NIVELES}
        return {"nombre": nombre, "cambios": cambios, "costo": costo, "reduccion": red}

    out = [armar("Hoy", {})]
    combos = [c for k in range(1, len(opus) + 1) for c in combinations(opus, k)]
    esc = [armar("Pasar a Sonnet: " + ", ".join(a["nombre"] for a in c) if len(c) < len(opus) or len(opus) == 1 else "Pasar los " + str(len(opus)) + " Opus a Sonnet",
                 {a["id"]: "sonnet" for a in c}) for c in combos]
    esc.sort(key=lambda e: (e["reduccion"]["medio"] if e["reduccion"]["medio"] is not None else 0, e["nombre"]))
    return out + esc


def para_meta(raiz: Path = RAIZ_CLAUDE, porcentaje: float = 20.0, piso: str = PISO) -> list[dict]:
    """Los escenarios que alcanzan al menos esa reducción en el caso medio, con si también la alcanzan en el peor caso."""
    res = []
    for e in escenarios(raiz, piso)[1:]:
        r = e["reduccion"]
        if r["medio"] is not None and r["medio"] <= -porcentaje:
            res.append({**e, "peor_caso_alcanza": r["alto"] is not None and r["alto"] <= -porcentaje})
    return res


# ---------------------------------------------------------------- medidas reales (M1)
def _mediana(v: list) -> float | None:
    v = sorted(x for x in v if x is not None)
    if not v:
        return None
    m = len(v) // 2
    return v[m] if len(v) % 2 else (v[m - 1] + v[m]) / 2


def _revisores(raiz: Path, piso: str) -> set[str]:
    """Los agentes que solo revisan (todos sus pasos devuelven trabajo): su acierto no se mide con devoluciones, sino calibrando al juez."""
    por_agente: dict[str, list[bool]] = {}
    for paso in _json(raiz / "arnes" / "grafo" / f"{piso}.json").get("pasos", []):
        if paso.get("agente"):
            por_agente.setdefault(paso["agente"], []).append(bool(paso.get("corrige")))
    return {a for a, revisa in por_agente.items() if all(revisa)}


def medidas_reales(raiz: Path = RAIZ_CLAUDE, piso: str = PISO, historial: Path | None = None) -> dict[str, dict]:
    """Por agente, lo medido en las corridas reales del historial (A48): costo y duración de cada paso, corridas y devoluciones.
    Un agente sin corridas no aparece: nunca se presenta como cero lo que no se midió."""
    from router_informe import leer_historial
    out: dict[str, dict] = {}
    for c in leer_historial(Path(historial or raiz / "evals" / "historial"), piso):
        devoluciones: dict[str, int] = {}
        for k in c.get("correcciones", []):
            for a in k.get("responsables") or []:
                devoluciones[a] = devoluciones.get(a, 0) + 1
        for paso in c.get("pasos", []):
            a = paso.get("agente")
            if not a:
                continue
            m = out.setdefault(a, {"costos": [], "duraciones_s": [], "corridas": set(), "devueltas": set()})
            m["costos"].append(paso.get("costo_estimado_usd"))
            m["duraciones_s"].append(None if paso.get("duracion_ms") is None else paso["duracion_ms"] / 1000)
            m["corridas"].add(c.get("corrida"))
            if devoluciones.get(a):
                m["devueltas"].add(c.get("corrida"))
    return out


def tabla_modelos(raiz: Path = RAIZ_CLAUDE, piso: str = PISO, historial: Path | None = None, evidencia: dict | None = None) -> list[dict]:
    """Una fila por agente con lo que pide M1: modelo, precisión (acierto al primer intento), costo y latencia por paso, y su evidencia.
    Con corridas reales, las cifras salen del historial; sin ellas, el costo y la latencia salen de la prueba de humo (por modelo) y la
    precisión queda «sin datos». Es la fuente de las tablas `.md` y la que podrá usar la sección LLMOps del dashboard."""
    lista, costos, med = agentes(raiz, piso), costos_por_paso(raiz), mediciones(raiz)
    ev = evidencia if evidencia is not None else _json(raiz / "arnes" / "topes" / "evidencia-modelos.json")
    reales, revisores = medidas_reales(raiz, piso, historial), _revisores(raiz, piso)
    humo_s = med.get("segundos_por_paso")
    filas = []
    for a in lista:
        r = reales.get(a["id"])
        costos_r = [x for x in (r["costos"] if r else []) if x is not None]
        dur_r = [x for x in (r["duraciones_s"] if r else []) if x is not None]
        if costos_r:
            costo = {"fuente": "corridas", "mediana_usd": round(_mediana(costos_r), 4), "pasos": len(costos_r)}
        elif costos.get(a["modelo"]):
            costo = {"fuente": "prueba de humo", "bajo_usd": costos[a["modelo"]]["bajo"], "alto_usd": costos[a["modelo"]]["alto"]}
        else:
            costo = {"fuente": None}
        if dur_r:
            latencia = {"fuente": "corridas", "mediana_s": round(_mediana(dur_r), 1), "max_s": round(max(dur_r), 1), "pasos": len(dur_r)}
        elif humo_s:
            latencia = {"fuente": "prueba de humo", "min_s": humo_s[0], "max_s": humo_s[-1]}
        else:
            latencia = {"fuente": None}
        if a["id"] in revisores:
            acierto = {"valor": None, "motivo": "revisa: su acierto se mide al calibrar al juez"}
        elif r and r["corridas"]:
            n, malas = len(r["corridas"]), len(r["devueltas"])
            acierto = {"valor": round((n - malas) / n, 3), "aceptadas": n - malas, "corridas": n}
        else:
            acierto = {"valor": None, "motivo": "sin datos todavía"}
        e = ev.get(a["id"])
        filas.append({**a, "por_que": POR_QUE.get(a["modelo"], "—"), "costo": costo, "latencia": latencia, "acierto": acierto,
                      "evidencia": (e.get("resumen", "medida") + " (" + e["fecha"] + ")") if e else "pendiente: experimento E01"})
    return filas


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


def tabla_escenarios(raiz: Path = RAIZ_CLAUDE, piso: str = PISO) -> list[str]:
    filas = ["| Escenario | Costo del recorrido (US$, medio) | Cambio: caso optimista | Cambio: caso medio | Cambio: caso pesimista |", "|---|--:|--:|--:|--:|"]
    for e in escenarios(raiz, piso):
        medio = e["costo"]["medio"]
        filas.append(f"| {e['nombre']} | {_coma(medio, 3) if medio is not None else 'sin medir'} | {_pct(e['reduccion']['bajo'])} | {_pct(e['reduccion']['medio'])} | {_pct(e['reduccion']['alto'])} |")
    return filas


def _celda_costo(c: dict) -> str:
    if c["fuente"] == "corridas":
        return f"{_coma(c['mediana_usd'], 4 if c['mediana_usd'] < 0.01 else 3)} (mediana de {c['pasos']} pasos)"
    if c["fuente"] == "prueba de humo":
        rango = "≈ " + _coma(c["alto_usd"]) if c["bajo_usd"] == c["alto_usd"] else _coma(c["bajo_usd"]) + " a " + _coma(c["alto_usd"])
        return f"{rango} (prueba de humo)"
    return "sin medir"


def _celda_latencia(l: dict) -> str:
    if l["fuente"] == "corridas":
        return f"{_coma(l['mediana_s'], 1)} s (mediana; máx. {_coma(l['max_s'], 1)} s)"
    if l["fuente"] == "prueba de humo":
        return f"{l['min_s']} a {l['max_s']} s (prueba de humo)"
    return "sin medir"


def _celda_acierto(a: dict) -> str:
    if a["valor"] is None:
        return "— (" + a["motivo"] + ")" if a["motivo"].startswith("revisa") else a["motivo"]
    return f"{_coma(a['valor'] * 100, 0)} % ({a['aceptadas']} de {a['corridas']} corridas)"


def modelos_md(raiz: Path = RAIZ_CLAUDE, evidencia: dict | None = None, piso: str = PISO, historial: Path | None = None) -> str:
    """El contenido de la tabla de un departamento: una fila por agente con modelo, tope, por qué, costo, latencia, acierto y evidencia (M1)."""
    filas, med = tabla_modelos(raiz, piso, historial, evidencia), mediciones(raiz)
    nombre = PISOS.get(piso, piso)
    md = [f"# Modelos por agente · {nombre}", "",
          f"> Generado por `estimador_gasto.py --escribir` a partir de las fichas de `departamentos/{piso}/agentes/` y del historial de corridas (`evals/historial/`). **No se edita a mano**: se cambia la ficha o `evidencia-modelos.json` y se vuelve a generar. Una prueba comprueba que este archivo no se quede distinto de las fichas.", "",
          "## La regla", "",
          "El modelo más barato que cumpla: **Opus** para liderar, diseñar y revisar seguridad (decisiones difíciles de deshacer); **Sonnet** para quienes escriben, analizan o revisan a volumen; **Haiku** para lo mecánico (hoy ningún agente lo usa). La temperatura **no se puede fijar** con Claude Code: el determinismo se logra con reglas en código, salida estructurada y rúbricas.", "",
          "## La tabla (punto M1 del checklist)", "",
          "| Agente | Modelo | Tope por llamada | Por qué | Costo por paso (US$) | Latencia por paso | Acierto al primer intento | Evidencia |",
          "|---|---|--:|---|--:|--:|--:|---|"]
    for f in filas:
        tope = f"{f['tope']:,}".replace(",", ".")   # solo los miles; el resto del texto no se toca
        md.append(f"| {f['nombre']} | {f['modelo'].capitalize()} | {tope} | {f['por_que']} | {_celda_costo(f['costo'])} | "
                  f"{_celda_latencia(f['latencia'])} | {_celda_acierto(f['acierto'])} | {f['evidencia']} |")
    opus = sum(1 for f in filas if f["modelo"] == "opus")
    reales = sum(1 for f in filas if f["costo"]["fuente"] == "corridas")
    md += ["", f"{len(filas)} agentes: {opus} en Opus y {len(filas) - opus} en Sonnet. Con datos de corridas reales: {reales} de {len(filas)}.", "",
           "## De dónde sale cada columna", "",
           "| Columna | Con corridas reales | Mientras no las hay |",
           "|---|---|---|",
           "| Costo por paso | La mediana del costo de sus pasos en el historial (equivalente en API) | El costo de un paso mínimo medido en la prueba de humo, **por modelo, no por agente** |",
           "| Latencia por paso | La mediana y el máximo de la duración de sus pasos | El rango de la prueba de humo, para cualquier modelo |",
           "| Acierto al primer intento | Qué parte de sus corridas terminó sin que una revisión le devolviera el trabajo | Sin datos. Los que solo revisan se miden al calibrar al juez |",
           "| Evidencia | Lo que diga el experimento E01 para ese agente | Pendiente: la asignación es por regla, no por medición |", "",
           f"La prueba de humo es del {med.get('fecha', 'sin fecha')} ({med.get('fuente', 'sin fuente')}); sirve para comparar, no para facturar.", "",
           "## Cuánto se podría ahorrar cambiando de modelo", "",
           "Suma un paso mínimo por agente (lo que se midió). Los tres casos usan el costo bajo, medio y alto de un paso con Sonnet. **Es el techo del ahorro posible, no una promesa**: si la calidad se mantiene lo dice el experimento de modelos.", ""]
    md += tabla_escenarios(raiz, piso)
    md += ["", "## Cómo se llena la evidencia", "",
           "1. Se corre el experimento **E01 · Modelo por rol** (ver `Documentación/Evals/indicadores-evals-v1.0-2026-11-11.md`): los mismos casos con cada modelo, tres veces cada uno, calificados con la rúbrica del piso.",
           "2. Una variante gana si su calidad no baja más de 1 punto frente a la línea base, ahorra algo y su consistencia es de al menos 80 %.",
           "3. El resultado se anota en `evidencia-modelos.json` (por agente: fecha y resumen) y se regenera este archivo. Hoy no hay ninguno: **todas las asignaciones son por regla, no por medición**.", ""]
    return "\n".join(md)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--meta", type=float, help="porcentaje de reducción que se busca (por ejemplo 20)")
    ap.add_argument("--md", action="store_true", help="imprime modelos.md")
    ap.add_argument("--escribir", action="store_true", help="regenera las tablas de los seis departamentos")
    ap.add_argument("--piso", default=PISO, choices=sorted(PISOS), help="el departamento (por defecto ai-engineering)")
    a = ap.parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8")
    if a.escribir:
        for piso in PISOS:
            destino = RAIZ_CLAUDE / "arnes" / "topes" / archivo_md(piso)
            destino.write_text(modelos_md(piso=piso), encoding="utf-8")
            print("Escrito:", destino)
    elif a.md:
        print(modelos_md(piso=a.piso))
    elif a.meta is not None:
        res = para_meta(porcentaje=a.meta, piso=a.piso)
        print(f"Cambios que bajan el costo del recorrido al menos {a.meta:g} % (caso medio):")
        if not res:
            print("  Ninguno: con los costos medidos, cambiar de modelo no alcanza esa meta.")
        for e in res:
            print(f"  - {e['nombre']}: {_pct(e['reduccion']['medio'])} (caso medio); {'también' if e['peor_caso_alcanza'] else 'NO'} en el caso pesimista ({_pct(e['reduccion']['alto'])})")
    else:
        print("\n".join(tabla_escenarios(piso=a.piso)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
