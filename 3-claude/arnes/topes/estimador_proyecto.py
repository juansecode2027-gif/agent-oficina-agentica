"""Estimador de un proyecto: cuánto PODRÍA gastar una ruta de departamentos antes de correrla (mínimo, típico y máximo).

No llama a Claude y no gasta tokens: recorre los grafos de `arnes/grafo/` con las mismas reglas del motor (`motor.py`) y suma.

Los tres escenarios:
  - mínimo:  cada paso obligatorio una vez; sin opcionales, sin correcciones y sin rechazos.
  - típico:  los opcionales que el router deja para ese tamaño de encargo (`reglas-router.json`) y UNA vuelta de corrección
             en el primer grupo de revisores, hacia su destino por defecto. Es una suposición hasta que haya corridas reales.
  - máximo:  todos los opcionales, el peor uso posible de las vueltas (correcciones que devuelven a todos los responsables y
             rechazos de Juanse que reabren el trabajo) y cada llamada en su tope. Se busca la peor combinación, no se adivina.
             El motor corta la corrida en el tope por trabajo, así que también se da ese freno.

Tokens por paso: los del historial de corridas reales (mediana por agente) cuando existen; si no, el promedio de la prueba de humo
(`memoria/panel/mediciones-fabrica.json`), que son pasos triviales: el típico saldrá bajo hasta que haya corridas reales.
Los dólares son una referencia para comparar (con el plan no se paga por token), igual que en `estimador_gasto.py`.

El pronóstico que aprende («Después», A114):
  1. Al lanzar, el lanzador guarda en la traza el pronóstico de los tres tamaños (`pronostico_para_corrida`), con el número
     SIN ajustar y el factor que se le aplicó. Queda en el historial de la corrida: después no se puede «acomodar».
  2. Al cerrar, `medir_pronosticos` compara lo real con lo pronosticado para el tamaño que midió el Líder (o el mediano):
     brecha en % contra el típico y si cayó entre el mínimo y el máximo.
  3. Con 5 corridas medidas o más de una orquestación, `factor_de_ajuste` corrige su mínimo y su típico:
     factor = mediana de (real ÷ típico SIN ajustar) de las últimas 5, entre ×0,5 y ×2. Se compara contra el número sin
     ajustar para que los factores no se acumulen; se usan solo las últimas 5 porque la base también aprende del historial.
     El máximo no se ajusta: sale de los topes por llamada y del freno, no de lo que se suele gastar.

Uso (desde la raíz del repositorio):
    python -I 3-claude/arnes/topes/estimador_proyecto.py --ruta recepcion-triaje,backend-apis,devops-cloud
    python -I 3-claude/arnes/topes/estimador_proyecto.py --ruta ai-engineering --tamano pequeno
    python -I 3-claude/arnes/topes/estimador_proyecto.py --ruta devops-cloud/incidentes --reintentos 1
    python -I 3-claude/arnes/topes/estimador_proyecto.py --ruta ai-engineering --json
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

from perfil import cargar_perfiles  # noqa: E402
from topes import TOPE_LLAMADA, tope_por_trabajo  # noqa: E402
import nombres  # noqa: E402

TAMANOS = ("pequeno", "mediano", "grande")
ESCENARIOS = ("minimo", "tipico", "maximo")
TAMANO_POR_DEFECTO = "mediano"
VERSION_PRONOSTICO = 1
MIN_CORRIDAS_AJUSTE = 5      # antes de esto, el ajuste perseguiría la suerte de una o dos corridas
VENTANA_AJUSTE = 5           # solo las últimas: la base también aprende y las viejas se compararon con otra base
FACTOR_MIN, FACTOR_MAX = 0.5, 2.0
ZONA_BUENA_PCT = 15          # una brecha de ±15 % contra el típico se considera acertada


# ---------------------------------------------------------------- datos
def _json(ruta: Path) -> dict:
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.is_file() else {}


def cargar_grafo(orquestacion: str, raiz: Path = RAIZ_CLAUDE) -> dict:
    """`backend-apis` es el grafo del piso; `devops-cloud/incidentes`, otra orquestación del mismo piso (archivo `devops-cloud--incidentes.json`)."""
    ruta = raiz / "arnes" / "grafo" / (orquestacion.replace("/", "--") + ".json")
    if not ruta.is_file():
        hay = sorted(json.loads(f.read_text(encoding="utf-8"))["id"] for f in (raiz / "arnes" / "grafo").glob("*.json"))
        raise ValueError(f"no existe la orquestación «{orquestacion}». Hay: {', '.join(hay)}")
    return json.loads(ruta.read_text(encoding="utf-8"))


def maximo_opcionales(piso: str, tamano: str, raiz: Path = RAIZ_CLAUDE) -> int | None:
    """Cuántos pasos opcionales deja el router en ese tamaño. None = todos (sin regla o sin límite)."""
    return _json(raiz / "arnes" / "topes" / "reglas-router.json").get("pisos", {}).get(piso, {}).get("maximo_opcionales", {}).get(tamano)


def base_medida(raiz: Path = RAIZ_CLAUDE) -> dict:
    """Tokens de un paso según la prueba de humo, y dólares de referencia por token y modelo."""
    m = _json(raiz / "memoria" / "panel" / "mediciones-fabrica.json")
    pasos, tokens = m.get("pasos_medidos"), m.get("tokens_pruebas")
    por_paso = round(tokens / pasos) if pasos and tokens else None
    usd = {mod: c.get("medio") for mod, c in m.get("costo_paso_minimo_usd", {}).items()}
    usd_por_token = {mod: (v / por_paso) for mod, v in usd.items() if v is not None and por_paso}
    return {"tokens_por_paso": por_paso, "usd_por_token": usd_por_token, "fecha": m.get("fecha"), "pasos_medidos": pasos}


def medido_por_agente(piso: str, historial: Path | None = None, raiz: Path = RAIZ_CLAUDE) -> tuple[dict[str, float], list[dict]]:
    """Mediana de tokens por paso de cada agente y las corridas reales del piso (sin las de prueba, A91)."""
    from router_informe import leer_historial
    corridas = leer_historial(Path(historial or raiz / "evals" / "historial"), piso)
    por: dict[str, list[int]] = {}
    for c in corridas:
        for p in c.get("pasos", []):
            if p.get("agente") and p.get("tokens"):
                por.setdefault(p["agente"], []).append(p["tokens"])
    return {a: _mediana(v) for a, v in por.items()}, corridas


def _mediana(v: list) -> float | None:
    v = sorted(x for x in v if x is not None)
    if not v:
        return None
    m = len(v) // 2
    return v[m] if len(v) % 2 else (v[m - 1] + v[m]) / 2


# ---------------------------------------------------------------- recorrido (las reglas de motor.py, sin llamar a nadie)
def _agrupar_primero(cola: list[dict]) -> list[dict]:
    """El primer grupo de la cola: un paso suelto, o los pasos seguidos con el mismo `grupo_paralelo` (como `Motor._agrupar`)."""
    g = cola[0].get("grupo_paralelo")
    if not g:
        return [cola[0]]
    grupo = []
    for p in cola:
        if p.get("grupo_paralelo") != g:
            break
        grupo.append(p)
    return grupo


def recorrer(grafo: dict, escenario: str, opcionales_activos: set[str], costo_paso=None) -> dict:
    """Los pasos que correrían en ese escenario. En el máximo prueba cada forma de gastar las vueltas y se queda con la más cara
    según `costo_paso(paso) -> tokens`. Devuelve `ejecutados` (paso, agente, vuelta), `tandas` (grupos en orden) y `vueltas`."""
    if escenario not in ESCENARIOS:
        raise ValueError(f"escenario desconocido: {escenario}")
    pasos = grafo["pasos"]
    indice = {p["id"]: i for i, p in enumerate(pasos)}
    tope_vueltas = grafo.get("vueltas_maximas", 3)
    costo_paso = costo_paso or (lambda p: 1)

    def opciones_revision(revisores: list[dict], vueltas: int):
        maximo = min(min(p["corrige"].get("max", 3) for p in revisores), tope_vueltas)
        if escenario == "minimo" or vueltas >= maximo:
            return [None]
        if escenario == "tipico":
            if vueltas > 0:
                return [None]
            c = revisores[0]["corrige"]
            destino = c.get("por_defecto") or next(iter(c.get("vuelve", {}).values()), None)
            return [{destino} - {None}]
        todos = {d for p in revisores for d in list(p["corrige"].get("vuelve", {}).values()) + [p["corrige"].get("por_defecto")]} - {None}
        return [None, todos]

    def opciones_rechazo(paso: dict, vueltas: int):
        r = paso.get("si_rechaza")
        if escenario != "maximo" or not r or vueltas >= min(r.get("max", 3), tope_vueltas):
            return [None]
        return [None, r["vuelve"]]

    def explorar(cola, vueltas, activos, hechos, tandas):
        cola = list(cola)
        while cola:
            grupo = _agrupar_primero(cola)
            cola = cola[len(grupo):]
            for p in grupo:   # puertas de aprobación: no gastan tokens, pero un rechazo reabre el trabajo
                if "aprobacion" in p and "agente" not in p:
                    opciones = opciones_rechazo(p, vueltas)
                    if len(opciones) > 1:
                        return _mejor([explorar(cola, vueltas, activos, hechos, tandas),
                                       explorar(pasos[indice[opciones[1]]:], vueltas + 1, activos, hechos, tandas)], costo_paso)
            ejecutables = [p for p in grupo if p.get("agente") and (not p.get("opcional") or p["id"] in activos)]
            if not ejecutables:
                continue
            hechos = hechos + [(p["id"], p["agente"], vueltas) for p in ejecutables]
            tandas = tandas + 1
            revisores = [p for p in ejecutables if p.get("corrige")]
            if not revisores:
                continue
            ramas = []
            for destinos in opciones_revision(revisores, vueltas):
                if destinos is None:
                    ramas.append((cola, vueltas, activos))
                    continue
                activos2 = activos | destinos
                if any(p["corrige"].get("repite_desde_destino") for p in revisores):
                    ramas.append((pasos[min(indice[d] for d in destinos):], vueltas + 1, activos2))
                else:
                    repetir = list(dict.fromkeys(sorted(destinos, key=indice.get) + sorted((p["id"] for p in revisores), key=indice.get)))
                    resto = [x for x in cola if x["id"] not in repetir]
                    ramas.append(([pasos[indice[d]] for d in repetir] + resto, vueltas + 1, activos2))
            if len(ramas) == 1:
                cola, vueltas, activos = ramas[0]
                continue
            return _mejor([explorar(c, v, a, hechos, tandas) for c, v, a in ramas], costo_paso)
        return {"ejecutados": hechos, "tandas": tandas, "vueltas": vueltas}

    return explorar(pasos, 0, frozenset(opcionales_activos), [], 0)


def _mejor(resultados: list[dict], costo_paso) -> dict:
    por_id = {}
    def costo(r):
        return sum(costo_paso(por_id.setdefault(pid, {"id": pid, "agente": ag})) for pid, ag, _ in r["ejecutados"])
    return max(resultados, key=lambda r: (costo(r), len(r["ejecutados"])))


def opcionales_para(grafo: dict, escenario: str, tamano: str, raiz: Path = RAIZ_CLAUDE) -> set[str]:
    opcionales = [p["id"] for p in grafo["pasos"] if p.get("opcional")]
    if escenario == "minimo":
        return set()
    if escenario == "maximo":
        return set(opcionales)
    n = maximo_opcionales(grafo["piso"], tamano, raiz)
    return set(opcionales if n is None else opcionales[:n])


# ---------------------------------------------------------------- después: lo pronosticado frente a lo real (A114)
def tamano_de_corrida(corrida: dict) -> str:
    """El tamaño con que se compara una corrida: el que midió el Líder; si no lo midió, el del pronóstico por defecto."""
    t = (corrida.get("router") or {}).get("tamano")
    return t if t in TAMANOS else (corrida.get("pronostico") or {}).get("tamano_por_defecto") or TAMANO_POR_DEFECTO


def medir_pronosticos(corridas: list[dict], orquestacion: str) -> list[dict]:
    """Cada corrida cerrada (no de prueba) de esa orquestación que guardó su pronóstico, comparada con lo que gastó.
    De la más vieja a la más reciente."""
    medidas = []
    for c in corridas:
        p = c.get("pronostico")
        if not p or not c.get("cerrada") or c.get("prueba") or c.get("orquestacion") != orquestacion:
            continue
        tam = tamano_de_corrida(c)
        pt = (p.get("por_tamano") or {}).get(tam) or {}
        real = c.get("tokens")
        if not pt.get("tipico") or not real:
            continue
        minimo, maximo = pt.get("minimo") or 0, pt.get("maximo")
        medidas.append({"corrida": c.get("corrida"), "inicio": c.get("inicio"), "tamano": tam,
                        "minimo": pt.get("minimo"), "tipico": pt["tipico"], "maximo": maximo,
                        "tipico_sin_ajuste": pt.get("tipico_sin_ajuste") or pt["tipico"], "factor": p.get("factor", 1.0),
                        "real": real, "desvio_pct": round((real / pt["tipico"] - 1) * 100, 1),
                        "dentro_del_rango": minimo <= real and (maximo is None or real <= maximo)})
    return sorted(medidas, key=lambda m: m["inicio"] or "")


def factor_de_ajuste(medidas: list[dict]) -> dict:
    """Cuánto corregir el mínimo y el típico de una orquestación. Neutro (×1) hasta tener MIN_CORRIDAS_AJUSTE corridas medidas."""
    n = len(medidas)
    if n < MIN_CORRIDAS_AJUSTE:
        return {"factor": 1.0, "activo": False, "corridas": n, "faltan": MIN_CORRIDAS_AJUSTE - n, "limitado": False,
                "motivo": f"faltan {MIN_CORRIDAS_AJUSTE - n} corrida(s) medida(s) para ajustar"}
    crudo = _mediana([m["real"] / m["tipico_sin_ajuste"] for m in medidas[-VENTANA_AJUSTE:]])
    factor = round(min(max(crudo, FACTOR_MIN), FACTOR_MAX), 2)
    limitado = not FACTOR_MIN <= crudo <= FACTOR_MAX
    return {"factor": factor, "activo": True, "corridas": n, "faltan": 0, "limitado": limitado,
            "motivo": f"mediana de real ÷ pronóstico en las últimas {min(n, VENTANA_AJUSTE)} corridas"
                      + (f" (daba ×{crudo:.2f}; se limita entre ×{FACTOR_MIN} y ×{FACTOR_MAX})" if limitado else "")}


# ---------------------------------------------------------------- estimación
def estimar_orquestacion(grafo: dict, perfiles: dict, tamano: str = "mediano", reintentos: int = 0, raiz: Path = RAIZ_CLAUDE,
                         historial: Path | None = None, ajustar: bool = True) -> dict:
    """Mínimo, típico y máximo de una orquestación, en tokens (y dólares de referencia cuando hay con qué).
    Con `ajustar`, el mínimo y el típico llevan el factor que sale de comparar pronósticos y corridas reales (A114)."""
    if tamano not in TAMANOS:
        raise ValueError(f"tamaño desconocido: {tamano} (usa {', '.join(TAMANOS)})")
    if reintentos < 0:
        raise ValueError("los reintentos van desde 0")
    base = base_medida(raiz)
    medidos, corridas = medido_por_agente(grafo["piso"], historial, raiz)
    agentes = {p["agente"] for p in grafo["pasos"] if p.get("agente")}
    faltan = sorted(agentes - set(perfiles))
    if faltan:
        raise ValueError(f"{grafo['id']}: el grafo nombra agentes sin ficha: {', '.join(faltan)}")

    def tipico(agente: str) -> float | None:
        return medidos.get(agente) or base["tokens_por_paso"]

    def tope(agente: str) -> int:
        return perfiles[agente].tope_tokens_por_llamada or TOPE_LLAMADA

    def sumar(ejecutados, tokens_de, factor=1):
        tokens, usd = 0, 0.0
        for _, agente, _ in ejecutados:
            t = tokens_de(agente)
            if t is None:
                return None, None
            tokens += t * factor
            precio = base["usd_por_token"].get(perfiles[agente].modelo)
            usd = None if (usd is None or precio is None) else usd + t * factor * precio
        return round(tokens), (round(usd, 2) if usd is not None else None)

    out = {"orquestacion": grafo["id"], "piso": grafo["piso"], "nombre": nombres.nombre_de(grafo["piso"]),
           "agentes": len(agentes), "tamano": tamano, "reintentos": reintentos}
    for esc in ESCENARIOS:
        activos = opcionales_para(grafo, esc, tamano, raiz)
        if esc == "maximo":
            r = recorrer(grafo, esc, activos, costo_paso=lambda p: tope(p["agente"]))
            tokens, usd = sumar(r["ejecutados"], tope, factor=1 + reintentos)
        else:
            r = recorrer(grafo, esc, activos)
            tokens, usd = sumar(r["ejecutados"], tipico)
        out[esc] = {"pasos": len(r["ejecutados"]), "tandas": r["tandas"], "vueltas": r["vueltas"], "tokens": tokens, "usd": usd}
    freno = tope_por_trabajo(len(agentes))
    out["freno"] = freno
    out["maximo"]["tokens_con_freno"] = min(out["maximo"]["tokens"], freno) if out["maximo"]["tokens"] is not None else None
    out["maximo"]["lo_corta_el_freno"] = out["maximo"]["tokens"] is not None and out["maximo"]["tokens"] > freno
    reales = [c for c in corridas if c.get("orquestacion") in (None, grafo["id"]) and c.get("cerrada")]
    out["base"] = (f"mediana de {len(corridas)} corridas reales" if medidos else
                   f"prueba de humo del {base['fecha']} ({base['pasos_medidos']} pasos triviales): el típico saldrá bajo")
    out["base_fuente"] = "historial" if medidos else "prueba-de-humo"
    out["real"] = {"corridas": len(reales), "tokens_mediana": _mediana([c.get("tokens") for c in reales])} if reales else None
    medidas = medir_pronosticos(corridas, grafo["id"])
    ajuste = factor_de_ajuste(medidas)
    out["medidas"], out["ajuste"] = medidas, ajuste
    f = ajuste["factor"] if ajustar else 1.0
    for esc in ("minimo", "tipico"):   # el máximo sale de los topes, no de lo que se suele gastar: no se ajusta
        e = out[esc]
        e["tokens_sin_ajuste"] = e["tokens"]
        if f != 1.0 and e["tokens"] is not None:
            e["tokens"] = round(e["tokens"] * f)
            e["usd"] = round(e["usd"] * f, 2) if e["usd"] is not None else None
    return out


def pronostico_para_corrida(grafo: dict, perfiles: dict, raiz: Path = RAIZ_CLAUDE, historial: Path | None = None) -> dict:
    """Lo que se guarda en la traza al lanzar (A114): el pronóstico de los tres tamaños, porque el tamaño lo mide el Líder
    después. Lleva el número sin ajustar y el factor para que comparar después no dependa de ajustes anteriores."""
    por, ultimo = {}, None
    for t in TAMANOS:
        e = ultimo = estimar_orquestacion(grafo, perfiles, t, raiz=raiz, historial=historial)
        por[t] = {"minimo": e["minimo"]["tokens"], "tipico": e["tipico"]["tokens"], "maximo": e["maximo"]["tokens_con_freno"],
                  "minimo_sin_ajuste": e["minimo"]["tokens_sin_ajuste"], "tipico_sin_ajuste": e["tipico"]["tokens_sin_ajuste"]}
    return {"version": VERSION_PRONOSTICO, "orquestacion": grafo["id"], "tamano_por_defecto": TAMANO_POR_DEFECTO,
            "por_tamano": por, "factor": ultimo["ajuste"]["factor"], "base": ultimo["base_fuente"]}


def estimar_ruta(ruta: list[str], tamano: str = "mediano", reintentos: int = 0, raiz: Path = RAIZ_CLAUDE, historial: Path | None = None) -> dict:
    filas = []
    for orq in ruta:
        grafo = cargar_grafo(orq, raiz)
        perfiles = cargar_perfiles(raiz / "departamentos" / grafo["piso"] / "agentes")
        filas.append(estimar_orquestacion(grafo, perfiles, tamano, reintentos, raiz, historial))

    def total(esc: str, campo: str):
        v = [f[esc][campo] for f in filas]
        return None if any(x is None for x in v) else (round(sum(v), 2) if campo == "usd" else sum(v))

    tot = {esc: {"tokens": total(esc, "tokens"), "usd": total(esc, "usd"), "pasos": total(esc, "pasos")} for esc in ESCENARIOS}
    tot["maximo"]["tokens_con_freno"] = total("maximo", "tokens_con_freno")
    return {"ruta": ruta, "tamano": tamano, "reintentos": reintentos, "filas": filas, "total": tot,
            "nota": "El motor frena cada departamento en su tope por trabajo; todavía no hay un tope para la ruta entera."}


# ---------------------------------------------------------------- salida
def miles(n) -> str:
    return "—" if n is None else f"{round(n):,}".replace(",", ".")


def usd(v) -> str:
    return "" if v is None else f" (≈ US$ {v:,.2f})".replace(",", "X").replace(".", ",").replace("X", ".")


def texto(est: dict) -> str:
    lineas = [f"Estimado antes de correr · encargo {est['tamano']}" + (f" · {est['reintentos']} reintento(s) por paso en el máximo" if est["reintentos"] else ""), ""]
    ancho = max(len(f["orquestacion"]) for f in est["filas"]) + 2
    lineas.append(f"{'Departamento':<{ancho}}{'Mínimo':>12}{'Típico':>12}{'Máximo':>12}{'Freno':>12}")
    for f in est["filas"]:
        lineas.append(f"{f['orquestacion']:<{ancho}}{miles(f['minimo']['tokens']):>12}{miles(f['tipico']['tokens']):>12}"
                      f"{miles(f['maximo']['tokens']):>12}{miles(f['freno']):>12}")
    t = est["total"]
    if len(est["filas"]) > 1:
        lineas.append(f"{'Total':<{ancho}}{miles(t['minimo']['tokens']):>12}{miles(t['tipico']['tokens']):>12}"
                      f"{miles(t['maximo']['tokens']):>12}{miles(sum(f['freno'] for f in est['filas'])):>12}")
    lineas += ["", "En tokens. Lo que de verdad puede gastar:",
               f"  Mínimo  {miles(t['minimo']['tokens'])}{usd(t['minimo']['usd'])}: todo sale bien a la primera.",
               f"  Típico  {miles(t['tipico']['tokens'])}{usd(t['tipico']['usd'])}: una corrección de un revisor (suposición hasta tener corridas reales).",
               f"  Máximo  {miles(t['maximo']['tokens_con_freno'])}: el peor caso, ya cortado por el freno de cada departamento."]
    for f in est["filas"]:
        m = f["maximo"]
        detalle = f"{f['minimo']['pasos']} a {m['pasos']} pasos de agente, hasta {m['vueltas']} vuelta(s) de corrección o rechazo"
        detalle += "; el freno lo corta antes" if m["lo_corta_el_freno"] else ""
        lineas.append(f"  · {f['orquestacion']}: {detalle}. Base: {f['base']}.")
        if f["real"]:
            lineas.append(f"    Real hasta hoy: mediana {miles(f['real']['tokens_mediana'])} tokens en {f['real']['corridas']} corrida(s).")
        if f.get("ajuste", {}).get("activo"):
            lineas.append(f"    Ajustado ×{f['ajuste']['factor']:.2f} en mínimo y típico: {f['ajuste']['motivo']}.".replace(".", ",", 1))
    lineas += ["", est["nota"], "Los dólares son una referencia para comparar: con el plan no se paga por token."]
    return "\n".join(lineas)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Cuánto podría gastar una ruta de departamentos, antes de correrla. No gasta tokens.")
    ap.add_argument("--ruta", required=True, help="orquestaciones separadas por coma, en orden: recepcion-triaje,backend-apis,devops-cloud")
    ap.add_argument("--tamano", default="mediano", choices=TAMANOS, help="tamaño del encargo (decide cuántos pasos opcionales quedan)")
    ap.add_argument("--reintentos", type=int, default=0, help="reintentos por paso en el máximo (hoy el motor no reintenta solo: P37)")
    ap.add_argument("--json", action="store_true", help="la estimación en JSON, para otras herramientas")
    args = ap.parse_args(argv)
    ruta = [r.strip() for r in args.ruta.split(",") if r.strip()]
    try:
        est = estimar_ruta(ruta, args.tamano, args.reintentos)
    except (ValueError, FileNotFoundError) as e:
        print(f"No se puede estimar: {e}")
        return 2
    print(json.dumps(est, ensure_ascii=False, indent=1) if args.json else texto(est))
    return 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
