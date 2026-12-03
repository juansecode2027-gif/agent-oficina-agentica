r"""Pruebas de regresión (punto L3 del checklist, decisión A67): el reporte «mejoró / empeoró / igual» de un cambio.

Compara las corridas de un mismo caso hechas con dos versiones de algo (la ficha de un agente, la rúbrica de un revisor o el modelo de un
agente) y dice si el cambio mejoró, empeoró o dejó igual el trabajo del departamento. Sirve para cualquier piso.

No llama a Claude y no gasta tokens: lee el historial de corridas (`3-claude/evals/historial/`, A48). Las corridas sí gastan del plan, y se
lanzan aparte, con el visto bueno de Juanse, marcando su caso con `correr_fabrica.py --caso <id>`. **No aplica nada**: la versión ganadora la
aprueba Juanse (memoria procedimental, A49).

Reglas del veredicto (las mismas tolerancias del router, A57):
  - **Empeoró** si la calidad baja más de 1 punto, si suben las devoluciones o las fuentes falsas, o si baja la parte de corridas aprobadas.
  - **Mejoró** si no empeoró en nada y la calidad sube al menos 1 punto o los tokens bajan al menos 5 %.
  - **Igual** en otro caso. **Sin datos** si a un lado le faltan corridas.
  - Con menos de 3 corridas por lado, el veredicto lleva «poca evidencia»: una corrida rara puede decidirlo.

Uso (desde la raíz del repositorio):
    python -I 3-claude/arnes/motor/comparador.py --piso frontend-ux --caso f01 --agente lider-frontend --a 0.1.0 --b 0.2.0
    python -I 3-claude/arnes/motor/comparador.py --piso ai-engineering --que modelo --agente arquitecto-soluciones-ia --a opus --b sonnet
    python -I 3-claude/arnes/motor/comparador.py --piso backend-apis --corridas-a c1,c2 --corridas-b c3,c4 --escribir
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
HISTORIAL = RAIZ_CLAUDE / "evals" / "historial"
SALIDA = RAIZ_CLAUDE / "evals" / "comparaciones"
TOLERANCIA_CALIDAD = 1.0     # puntos de calidad (0 a 100) que se aceptan de diferencia
AHORRO_MINIMO_PCT = 5.0      # % de tokens que cuenta como ahorro
CORRIDAS_MINIMAS = 3         # por lado; con menos, «poca evidencia»
QUE = ("ficha", "rubrica", "modelo")


# ---------- lectura ----------
def leer(piso: str, historial: Path | None = None, caso: str | None = None) -> list[dict]:
    """Las corridas del piso (y del caso, si se da), de la más vieja a la más nueva, sin las de prueba (A91). Un archivo dañado no tumba nada."""
    carpeta = Path(historial or HISTORIAL)
    if not carpeta.is_dir():
        return []
    out = []
    for f in sorted(carpeta.glob("*.json")):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except ValueError:
            continue
        if d.get("version") == 1 and d.get("piso") == piso and not d.get("prueba") and (caso is None or d.get("caso") == caso):
            out.append(d)
    return sorted(out, key=lambda d: d.get("inicio") or "")


def version_en(corrida: dict, agente: str, que: str = "ficha") -> str | None:
    """La versión de la ficha, de la rúbrica o el modelo con que trabajó ese agente en la corrida (su primer paso que la anota)."""
    for p in corrida.get("pasos", []):
        if p.get("agente") != agente:
            continue
        v = p.get(que)
        v = v.get("version") if isinstance(v, dict) else v
        if v:
            return str(v)
    return None


def agrupar(corridas: list[dict], agente: str, que: str, a: str, b: str) -> tuple[list[dict], list[dict]]:
    return ([c for c in corridas if version_en(c, agente, que) == a], [c for c in corridas if version_en(c, agente, que) == b])


def por_ids(corridas: list[dict], ids_a: list[str], ids_b: list[str]) -> tuple[list[dict], list[dict]]:
    return [c for c in corridas if c.get("corrida") in ids_a], [c for c in corridas if c.get("corrida") in ids_b]


# ---------- medidas ----------
def _media(v: list) -> float | None:
    v = [x for x in v if x is not None]
    return round(sum(v) / len(v), 4) if v else None


def _calidad(c: dict) -> float | None:
    v = [p["calificacion"]["calidad"] for p in c.get("pasos", []) if p.get("calificacion") and p["calificacion"].get("calidad") is not None]
    return sum(v) / len(v) if v else None


def _costo(c: dict) -> float | None:
    v = [p.get("costo_estimado_usd") for p in c.get("pasos", [])]
    return sum(v) if v and all(x is not None for x in v) else None    # un total incompleto no se presenta como completo


def medidas(corridas: list[dict]) -> dict:
    """Lo que se compara, promediado por corrida."""
    n = len(corridas)
    return {"corridas": n, "ids": [c.get("corrida") for c in corridas],
            "calidad": _media([_calidad(c) for c in corridas]),
            "tokens": _media([c.get("tokens") for c in corridas]),
            "costo_usd": _media([_costo(c) for c in corridas]) if all(_costo(c) is not None for c in corridas) else None,
            "devoluciones": _media([len(c.get("correcciones", [])) for c in corridas]) if n else None,
            "fuentes_falsas": _media([sum((p.get("fuentes") or {}).get("falsas", 0) for p in c.get("pasos", [])) for c in corridas]) if n else None,
            "vueltas": _media([c.get("vueltas") for c in corridas]),
            "aprobadas": round(sum(1 for c in corridas if c.get("estado") == "aprobada") / n, 3) if n else None}


def _por_agente(corridas: list[dict]) -> dict[str, float]:
    tok: dict[str, list[int]] = {}
    for c in corridas:
        suma: dict[str, int] = {}
        for p in c.get("pasos", []):
            if p.get("agente"):
                suma[p["agente"]] = suma.get(p["agente"], 0) + (p.get("tokens") or 0)
        for a, t in suma.items():
            tok.setdefault(a, []).append(t)
    return {a: round(sum(v) / len(v)) for a, v in tok.items()}


# ---------- el veredicto ----------
def comparar(a: list[dict], b: list[dict], *, que_cambio: str = "") -> dict:
    """El reporte: medidas de cada lado, diferencias, veredicto y por qué."""
    ma, mb = medidas(a), medidas(b)
    base = {"que_cambio": que_cambio, "a": ma, "b": mb, "generado": datetime.now().astimezone().isoformat(timespec="seconds"),
            "reglas": {"tolerancia_calidad": TOLERANCIA_CALIDAD, "ahorro_minimo_pct_tokens": AHORRO_MINIMO_PCT, "corridas_minimas": CORRIDAS_MINIMAS}}
    if not a or not b:
        return {**base, "veredicto": "sin datos", "evidencia": "sin datos", "diferencias": {}, "motivos": [
            f"faltan corridas: {ma['corridas']} con la versión A y {mb['corridas']} con la versión B"], "por_agente": []}

    def dif(k):
        return None if ma[k] is None or mb[k] is None else round(mb[k] - ma[k], 4)

    d = {k: dif(k) for k in ("calidad", "tokens", "costo_usd", "devoluciones", "fuentes_falsas", "vueltas", "aprobadas")}
    d["tokens_pct"] = None if not ma["tokens"] or mb["tokens"] is None else round(100 * (mb["tokens"] - ma["tokens"]) / ma["tokens"], 1)
    empeora, mejora = [], []
    if d["calidad"] is not None and d["calidad"] < -TOLERANCIA_CALIDAD:
        empeora.append(f"la calidad bajó {abs(d['calidad']):.1f} puntos (se toleran {TOLERANCIA_CALIDAD:g})")
    if d["devoluciones"] is not None and d["devoluciones"] > 0:
        empeora.append(f"suben las devoluciones: {ma['devoluciones']:g} → {mb['devoluciones']:g} por corrida")
    if d["fuentes_falsas"] is not None and d["fuentes_falsas"] > 0:
        empeora.append(f"suben las fuentes falsas: {ma['fuentes_falsas']:g} → {mb['fuentes_falsas']:g} por corrida")
    if d["aprobadas"] is not None and d["aprobadas"] < 0:
        empeora.append(f"baja la parte de corridas aprobadas: {ma['aprobadas']:.0%} → {mb['aprobadas']:.0%}")
    if d["calidad"] is not None and d["calidad"] >= TOLERANCIA_CALIDAD:
        mejora.append(f"la calidad subió {d['calidad']:.1f} puntos")
    if d["tokens_pct"] is not None and d["tokens_pct"] <= -AHORRO_MINIMO_PCT:
        mejora.append(f"los tokens bajaron {abs(d['tokens_pct']):.1f} %")
    if d["calidad"] is None:
        mejora_txt = "sin calificación de rúbrica en alguna corrida: la calidad no se pudo comparar"
    else:
        mejora_txt = None
    veredicto = "empeoró" if empeora else ("mejoró" if mejora else "igual")
    motivos = empeora or mejora or ["ninguna diferencia supera las tolerancias"]
    if mejora_txt:
        motivos = motivos + [mejora_txt]
    pa, pb = _por_agente(a), _por_agente(b)
    por_agente = [{"agente": ag, "tokens_a": pa.get(ag), "tokens_b": pb.get(ag),
                   "diferencia_pct": None if not pa.get(ag) or pb.get(ag) is None else round(100 * (pb[ag] - pa[ag]) / pa[ag], 1)}
                  for ag in sorted(set(pa) | set(pb))]
    evidencia = "suficiente" if min(ma["corridas"], mb["corridas"]) >= CORRIDAS_MINIMAS else "poca"
    return {**base, "veredicto": veredicto, "evidencia": evidencia, "diferencias": d, "motivos": motivos, "por_agente": por_agente}


# ---------- texto ----------
def _n(x, dec=1, suf=""):
    if x is None:
        return "—"
    s = f"{x:,.{dec}f}".replace(",", "X").replace(".", ",").replace("X", ".")
    return s + suf


def reporte_md(r: dict, piso: str) -> str:
    a, b, d = r["a"], r["b"], r["diferencias"]
    marca = {"mejoró": "✅ Mejoró", "empeoró": "❌ Empeoró", "igual": "◐ Igual", "sin datos": "— Sin datos"}[r["veredicto"]]
    L = [f"# Prueba de regresión · {piso}", "", f"**{marca}**" + (" · poca evidencia (menos de 3 corridas por lado)" if r["evidencia"] == "poca" else ""), "",
         f"Qué cambió: {r['que_cambio'] or 'sin descripción'}", "", "## Por qué", ""] + [f"- {m}" for m in r["motivos"]]
    if r["veredicto"] != "sin datos":
        L += ["", "## Antes y después (promedio por corrida)", "", "| Medida | A (antes) | B (después) | Diferencia |", "|---|--:|--:|--:|",
              f"| Corridas | {a['corridas']} | {b['corridas']} | |",
              f"| Calidad (rúbrica) | {_n(a['calidad'])} | {_n(b['calidad'])} | {_n(d['calidad'])} |",
              f"| Tokens | {_n(a['tokens'], 0)} | {_n(b['tokens'], 0)} | {_n(d['tokens_pct'], 1, ' %')} |",
              f"| Costo (US$, equivalente API) | {_n(a['costo_usd'], 3)} | {_n(b['costo_usd'], 3)} | {_n(d['costo_usd'], 3)} |",
              f"| Devoluciones | {_n(a['devoluciones'], 2)} | {_n(b['devoluciones'], 2)} | {_n(d['devoluciones'], 2)} |",
              f"| Fuentes falsas | {_n(a['fuentes_falsas'], 2)} | {_n(b['fuentes_falsas'], 2)} | {_n(d['fuentes_falsas'], 2)} |",
              f"| Corridas aprobadas | {_n(None if a['aprobadas'] is None else a['aprobadas'] * 100, 0, ' %')} | {_n(None if b['aprobadas'] is None else b['aprobadas'] * 100, 0, ' %')} | |",
              "", "## Tokens por agente", "", "| Agente | A | B | Diferencia |", "|---|--:|--:|--:|"]
        L += [f"| {p['agente']} | {_n(p['tokens_a'], 0)} | {_n(p['tokens_b'], 0)} | {_n(p['diferencia_pct'], 1, ' %')} |" for p in r["por_agente"]]
    L += ["", f"Reglas: se toleran {TOLERANCIA_CALIDAD:g} punto(s) de calidad; un ahorro cuenta desde {AHORRO_MINIMO_PCT:g} % de tokens. "
          "Este reporte **no aplica nada**: la versión que se queda la aprueba Juanse.", ""]
    return "\n".join(L)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--piso", required=True)
    ap.add_argument("--caso", help="solo las corridas de este caso (las que se lanzaron con --caso)")
    ap.add_argument("--agente", help="el agente cuyo cambio se compara")
    ap.add_argument("--que", choices=QUE, default="ficha", help="qué cambió: su ficha (por defecto), su rúbrica o su modelo")
    ap.add_argument("--a", help="la versión de antes")
    ap.add_argument("--b", help="la versión de después")
    ap.add_argument("--corridas-a", help="o, en vez de versiones, los ids de las corridas de antes (separados por comas)")
    ap.add_argument("--corridas-b", help="y los de después")
    ap.add_argument("--historial")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--escribir", action="store_true", help="guarda el reporte en 3-claude/evals/comparaciones/<piso>/")
    x = ap.parse_args(argv)
    if hasattr(sys.stdout, "reconfigure"):          # solo una terminal lo permite; desde otro programa o una prueba no hace falta
        sys.stdout.reconfigure(encoding="utf-8")
    corridas = leer(x.piso, Path(x.historial) if x.historial else None, x.caso)
    if x.corridas_a and x.corridas_b:
        a, b = por_ids(corridas, x.corridas_a.split(","), x.corridas_b.split(","))
        que = f"corridas {x.corridas_a} → {x.corridas_b}"
    elif x.agente and x.a and x.b:
        a, b = agrupar(corridas, x.agente, x.que, x.a, x.b)
        que = f"{x.que} de {x.agente}: {x.a} → {x.b}"
    else:
        ap.error("di qué comparar: --agente con --a y --b, o --corridas-a con --corridas-b")
    if x.caso:
        que += f" (caso {x.caso})"
    r = comparar(a, b, que_cambio=que)
    r["piso"], r["caso"] = x.piso, x.caso
    if x.escribir:
        carpeta = SALIDA / x.piso
        carpeta.mkdir(parents=True, exist_ok=True)
        nombre = f"{datetime.now():%Y%m%d-%H%M%S}-{x.agente or 'corridas'}"
        (carpeta / f"{nombre}.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        (carpeta / f"{nombre}.md").write_text(reporte_md(r, x.piso), encoding="utf-8")
        print("Escrito:", carpeta / f"{nombre}.md")
    print(json.dumps(r, ensure_ascii=False, indent=1) if x.json else reporte_md(r, x.piso))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
