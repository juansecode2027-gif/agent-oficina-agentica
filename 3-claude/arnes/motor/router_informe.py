r"""Informe del router y su freno (decisión A57): cuándo conviene activarlo, con datos, y cuándo apagarlo solo.

El router (A50) arranca en **sombra**: decide qué modelo y qué pasos ahorraría, pero no cambia nada. Activarlo sin datos sería apostar con calidad.
Este módulo lee el historial de corridas (`3-claude/evals/historial/`) y responde tres preguntas, sin llamar a Claude:

  1. **¿Ya conviene activarlo?** Por agente y para los pasos opcionales, con las condiciones de `reglas-router.json → activacion`:
     corridas mínimas en sombra, evidencia del experimento E01 (la calidad con el modelo menor no baja más de la tolerancia) y un ahorro que valga la pena.
  2. **¿Cuánto ahorra de verdad?** Con corridas en sombra, el ahorro *posible*; con corridas activas, el ahorro *real* frente a las de sombra del mismo tamaño,
     y la calidad de unas frente a otras.
  3. **¿Hay que frenarlo?** (`reglas-router.json → freno`). Si el router está activo y las últimas corridas activas terminaron mal, perdieron calidad o tuvieron que traer
     de vuelta pasos que el router había quitado, el motor lo devuelve a sombra **solo**, anota por qué y espera a que Juanse lo vuelva a activar.

Nunca activa nada: activar es cambiar las reglas, y eso lo aprueba Juanse (memoria procedimental, A49).

    python -I 3-claude/arnes/motor/router_informe.py               # el informe
    python -I 3-claude/arnes/motor/router_informe.py --propuesta   # qué cambiaría en reglas-router.json (no lo escribe)
    python -I 3-claude/arnes/motor/router_informe.py --json
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
PISO = "ai-engineering"
HISTORIAL = RAIZ_CLAUDE / "evals" / "historial"
EVIDENCIA = RAIZ_CLAUDE / "arnes" / "topes" / "evidencia-modelos.json"
MALOS = ("escalada", "tope", "fallida")
ACTIVACION = {"corridas_minimas": 5, "ahorro_minimo_usd": 0.02, "ahorro_minimo_pct_tokens": 5.0, "tasa_maxima_pasos_pedidos": 0.2,
              "tolerancia_calidad": 1.0, "n_casos_minimos": 10, "exigir_evidencia_e01": True}
FRENO = {"corridas": 3, "tolerancia_calidad": 1.0, "max_pasos_pedidos": 2}


# ---------- lectura ----------
def leer_historial(carpeta: Path | None = None, piso: str = PISO) -> list[dict]:
    """Las corridas del piso que sirven como evidencia: las de prueba no cuentan (A91)."""
    carpeta = Path(carpeta or HISTORIAL)
    if not carpeta.is_dir():
        return []
    out = []
    for f in sorted(carpeta.glob("*.json")):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except ValueError:
            continue   # un archivo dañado no tumba el informe
        if d.get("version") == 1 and d.get("piso") == piso and not d.get("prueba"):
            out.append(d)
    return sorted(out, key=lambda d: d.get("inicio") or "")


def es_activa(c: dict) -> bool:
    """Una corrida es «activa» si el router de verdad cambió un modelo o quitó pasos."""
    r = c.get("router")
    return bool(r) and (bool(r.get("pasos_omitidos_de_verdad")) or any(b.get("aplicada") for b in r.get("modelos_que_bajan", [])))


def es_sombra(c: dict) -> bool:
    r = c.get("router")
    return bool(r) and not es_activa(c) and r.get("modo") == "sombra"


def _calidad(c: dict) -> float | None:
    v = [p["calificacion"]["calidad"] for p in c.get("pasos", []) if p.get("calificacion") and p["calificacion"].get("calidad") is not None]
    return sum(v) / len(v) if v else None


def _media(valores: list) -> float | None:
    v = [x for x in valores if x is not None]
    return sum(v) / len(v) if v else None


def _costo(c: dict) -> float | None:
    v = [p.get("costo_estimado_usd") for p in c.get("pasos", [])]
    return round(sum(v), 4) if v and all(x is not None for x in v) else None


def _pedidos_despues(c: dict) -> list[str]:
    """Pasos que el router consideraba de sobra y que una corrección terminó pidiendo (o que corrieron igual): lo que el router se habría equivocado en quitar."""
    sobran = set((c.get("router") or {}).get("pasos_que_sobran", []))
    pedidos = {p for k in c.get("correcciones", []) for p in k.get("vuelve_a", [])}
    return sorted(sobran & pedidos)


# ---------- el freno ----------
def evaluar_freno(corridas: list[dict], cfg: dict | None = None) -> str | None:
    """None si todo va bien; si no, el motivo por el que el router activo debe volver a sombra."""
    cfg = {**FRENO, **(cfg or {})}
    activas = [c for c in corridas if es_activa(c)][-cfg["corridas"]:]
    if not activas:
        return None
    malas = [c for c in activas if c.get("estado") in MALOS]
    if malas:
        return f"{len(malas)} de las últimas {len(activas)} corridas con el router activo terminaron «{malas[-1]['estado']}» ({malas[-1]['corrida']})"
    base, ahora = _media([_calidad(c) for c in corridas if es_sombra(c)]), _media([_calidad(c) for c in activas])
    if base is not None and ahora is not None and ahora < base - cfg["tolerancia_calidad"]:
        return f"la calidad con el router activo ({ahora:.1f}) bajó más de {cfg['tolerancia_calidad']:g} punto(s) frente a la de las corridas en sombra ({base:.1f})"
    pedidos = sum(len(_pedidos_despues(c)) for c in activas)
    if pedidos >= cfg["max_pasos_pedidos"]:
        return f"en las últimas {len(activas)} corridas activas los revisores tuvieron que pedir de vuelta {pedidos} pasos que el router había quitado"
    return None


# ---------- el informe ----------
def _tasa_costo(costos: dict | None) -> float | None:
    """Cuánto cuesta un paso con Sonnet frente a uno con Opus (medido): sirve para estimar lo que ahorraría bajar un paso."""
    try:
        return costos["sonnet"]["medio"] / costos["opus"]["medio"]
    except (KeyError, TypeError, ZeroDivisionError):
        return None


def informe(corridas: list[dict], reglas: dict | None = None, evidencia: dict | None = None, costos: dict | None = None) -> dict:
    reglas, evidencia = reglas or {}, evidencia or {}
    act = {**ACTIVACION, **reglas.get("activacion", {})}
    sombra = [c for c in corridas if es_sombra(c)]
    activas = [c for c in corridas if es_activa(c)]
    todo_activo = reglas.get("modo") == "activo"
    ya = set(reglas.get("activo_por_agente", []))
    tasa = _tasa_costo(costos)

    # --- lo que ahorraría (sombra) y lo que ahorró (activo)
    tok_sobraban = sum(c["router"].get("tokens_de_pasos_que_sobraban", 0) for c in sombra)
    tok_total = sum(c.get("tokens") or 0 for c in sombra)
    posible = {"corridas": len(sombra), "tokens_de_pasos_que_sobraban": tok_sobraban,
               "pct_de_tokens": round(100 * tok_sobraban / tok_total, 1) if tok_total else None,
               "usd_de_pasos_que_sobraban": round(sum(c["router"].get("costo_de_pasos_que_sobraban_usd", 0) for c in sombra), 4)}
    real = {}
    for t in ("pequeno", "mediano", "grande"):
        a = [c.get("tokens") for c in activas if c["router"].get("tamano") == t]
        s = [c.get("tokens") for c in sombra if c["router"].get("tamano") == t]
        real[t] = {"activas": len(a), "sombra": len(s), "pct_menos_tokens": round(100 * (1 - _media(a) / _media(s)), 1) if len(a) >= 2 and len(s) >= 2 and _media(s) else None}
    qa, qs = _media([_calidad(c) for c in activas]), _media([_calidad(c) for c in sombra])

    # --- por agente
    agentes: dict[str, dict] = {}
    for c in sombra:
        costos_paso = {(p["paso"], p.get("intento")): p.get("costo_estimado_usd") for p in c.get("pasos", [])}
        for b in c["router"].get("modelos_que_bajan", []):
            a = agentes.setdefault(b["agente"], {"agente": b["agente"], "corridas": set(), "modelo_ficha": b["ficha"], "modelo_router": b["router"], "usd_posible": 0.0, "sin_costo": False})
            a["corridas"].add(c["corrida"])
            costo = costos_paso.get((b["paso"], b.get("intento")))
            if costo is None or tasa is None or (b["ficha"], b["router"]) != ("opus", "sonnet"):
                a["sin_costo"] = True
            else:
                a["usd_posible"] += costo * (1 - tasa)
    lista = []
    for nombre in sorted(agentes):
        a = agentes[nombre]
        n = len(a["corridas"])
        ev = evidencia.get(nombre) or {}
        motivos, veredicto = [], "activar"
        if todo_activo or nombre in ya:
            veredicto, motivos = "ya activo", ["ya está activo en las reglas"]
        else:
            if n < act["corridas_minimas"]:
                veredicto = "esperar"
                motivos.append(f"faltan {act['corridas_minimas'] - n} corrida(s) en sombra donde el router lo bajaría (hay {n}, se piden {act['corridas_minimas']})")
            if act["exigir_evidencia_e01"]:
                if ev.get("calidad_delta") is None or (ev.get("n_casos") or 0) < act["n_casos_minimos"]:
                    veredicto = "esperar"
                    motivos.append(f"falta el experimento E01 de este agente (calidad con {a['modelo_router']} frente a {a['modelo_ficha']}, con al menos {act['n_casos_minimos']} casos)")
                elif ev["calidad_delta"] < -act["tolerancia_calidad"]:
                    veredicto = "no activar"
                    motivos.append(f"E01: con {a['modelo_router']} la calidad baja {abs(ev['calidad_delta']):g} punto(s), más que la tolerancia de {act['tolerancia_calidad']:g}")
            por_corrida = a["usd_posible"] / n if n else 0
            if n >= act["corridas_minimas"] and not a["sin_costo"] and por_corrida < act["ahorro_minimo_usd"] and veredicto != "no activar":
                veredicto = "no activar"
                motivos.append(f"ahorraría {por_corrida:.3f} USD por corrida, menos de los {act['ahorro_minimo_usd']:g} que justifican el cambio")
            if not motivos:
                motivos.append("cumple las tres condiciones: corridas en sombra, calidad probada y ahorro")
        lista.append({"agente": nombre, "modelo_ficha": a["modelo_ficha"], "modelo_router": a["modelo_router"], "corridas_en_sombra": n,
                      "usd_posible_por_corrida": None if a["sin_costo"] or not n else round(a["usd_posible"] / n, 4),
                      "evidencia_e01": {k: ev.get(k) for k in ("fecha", "calidad_delta", "n_casos")} if ev else None, "recomendacion": veredicto, "motivos": motivos})

    # --- para los pasos opcionales
    omitidos = sum(len(c["router"].get("pasos_que_sobran", [])) for c in sombra)
    pedidos = sum(len(_pedidos_despues(c)) for c in sombra)
    tasa_pedidos = round(pedidos / omitidos, 3) if omitidos else None
    motivos, veredicto = [], "activar"
    if todo_activo:
        veredicto, motivos = "ya activo", ["el modo del piso es «activo»"]
    else:
        con_sobrantes = [c for c in sombra if c["router"].get("pasos_que_sobran")]
        if len(con_sobrantes) < act["corridas_minimas"]:
            veredicto = "esperar"
            motivos.append(f"faltan {act['corridas_minimas'] - len(con_sobrantes)} corrida(s) en sombra donde sobren pasos (hay {len(con_sobrantes)})")
        if tasa_pedidos is not None and tasa_pedidos > act["tasa_maxima_pasos_pedidos"]:
            veredicto = "no activar"
            motivos.append(f"los revisores terminaron pidiendo el {tasa_pedidos:.0%} de los pasos que el router habría quitado (máximo {act['tasa_maxima_pasos_pedidos']:.0%})")
        if posible["pct_de_tokens"] is not None and len(con_sobrantes) >= act["corridas_minimas"] and posible["pct_de_tokens"] < act["ahorro_minimo_pct_tokens"] and veredicto != "no activar":
            veredicto = "no activar"
            motivos.append(f"quitar esos pasos ahorra el {posible['pct_de_tokens']}% de los tokens, menos del {act['ahorro_minimo_pct_tokens']:g}% que justifica el cambio")
        if not motivos:
            motivos.append("cumple: corridas en sombra, pocos pasos pedidos de vuelta y ahorro")
    return {"version": 1, "corridas": {"total": len(corridas), "en_sombra": len(sombra), "activas": len(activas)},
            "ahorro_posible": posible, "ahorro_real": real,
            "calidad": {"sombra": None if qs is None else round(qs, 1), "activas": None if qa is None else round(qa, 1),
                        "diferencia": None if qa is None or qs is None else round(qa - qs, 1)},
            "pasos_opcionales": {"omitidos_en_sombra": omitidos, "pedidos_de_vuelta": pedidos, "tasa_pedidos": tasa_pedidos, "recomendacion": veredicto, "motivos": motivos},
            "agentes": lista, "freno": evaluar_freno(corridas, reglas.get("freno")), "umbrales": act}


def propuesta(inf: dict, reglas: dict) -> dict:
    """Los cambios que haría falta aprobar en `reglas-router.json`. No se escriben: los aprueba Juanse."""
    agentes = sorted(set(reglas.get("activo_por_agente", [])) | {a["agente"] for a in inf["agentes"] if a["recomendacion"] == "activar"})
    cambios: dict = {}
    if agentes != sorted(reglas.get("activo_por_agente", [])):
        cambios["activo_por_agente"] = agentes
    if inf["pasos_opcionales"]["recomendacion"] == "activar" and reglas.get("modo") != "activo":
        cambios["modo"] = "activo"
    return cambios


def _texto(inf: dict, cambios: dict, solo_propuesta: bool = False, piso: str = PISO) -> str:
    L = []
    if solo_propuesta:
        if not cambios:
            return "Nada que activar todavía: ningún agente ni los pasos opcionales cumplen las condiciones.\n"
        return ("Cambios propuestos para 3-claude/arnes/topes/reglas-router.json (piso " + piso + "):\n" + json.dumps(cambios, ensure_ascii=False, indent=1)
                + "\n\nNo se escribió nada. Aplicarlo es cambiar la memoria procedimental: lo aprueba Juanse (`registro.py aprobar`).\n")
    c, p = inf["corridas"], inf["ahorro_posible"]
    L.append(f"Corridas: {c['total']} · en sombra {c['en_sombra']} · con el router activo {c['activas']}")
    L.append(f"Ahorro posible (sombra): {p['pct_de_tokens']} % de los tokens, {p['usd_de_pasos_que_sobraban']} USD en pasos que sobraban" if p["pct_de_tokens"] is not None else "Ahorro posible: sin corridas en sombra todavía")
    q = inf["calidad"]
    L.append(f"Calidad: sombra {q['sombra']} · activas {q['activas']} · diferencia {q['diferencia']}")
    L.append("")
    po = inf["pasos_opcionales"]
    L.append(f"Pasos opcionales: {po['recomendacion'].upper()} · " + " · ".join(po["motivos"]))
    for a in inf["agentes"]:
        L.append(f"{a['agente']} ({a['modelo_ficha']}→{a['modelo_router']}): {a['recomendacion'].upper()} · " + " · ".join(a["motivos"]))
    if not inf["agentes"]:
        L.append("Agentes: el router todavía no ha propuesto bajar a ninguno (sin corridas en sombra).")
    if inf["freno"]:
        L.append(f"\n⚠ FRENO: {inf['freno']}")
    return "\n".join(L) + "\n"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--propuesta", action="store_true", help="qué cambiaría en reglas-router.json (no lo escribe)")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--historial")
    ap.add_argument("--piso", default=PISO, help="el piso que se informa (por defecto ai-engineering)")
    a = ap.parse_args(argv)
    sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "topes"))
    todas = json.loads((RAIZ_CLAUDE / "arnes" / "topes" / "reglas-router.json").read_text(encoding="utf-8")).get("pisos", {}).get(a.piso, {})
    evidencia = json.loads(EVIDENCIA.read_text(encoding="utf-8")) if EVIDENCIA.is_file() else {}
    try:
        import estimador_gasto
        costos = estimador_gasto.costos_por_paso()
    except Exception:  # noqa: BLE001 — sin costos medidos el informe sigue, solo no estima dólares por agente
        costos = None
    inf = informe(leer_historial(a.historial, a.piso), todas, evidencia, costos)
    cambios = propuesta(inf, todas)
    if a.json:
        print(json.dumps({**inf, "propuesta": cambios}, ensure_ascii=False, indent=1))
    else:
        print(_texto(inf, cambios, a.propuesta, a.piso))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
