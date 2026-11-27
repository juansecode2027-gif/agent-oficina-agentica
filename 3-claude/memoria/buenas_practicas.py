r"""Dashboard 19 · Buenas prácticas LLMOps: de la fuente única a los dos archivos del dashboard.

Fuente: `3-claude/memoria/panel/practicas-llmops.json` (catálogo de las 63 prácticas en 10 familias + una evaluación por departamento).
Salidas (contrato `2-contrato/prompts-gemini/gemini-dashboard-19-buenas-practicas.md`):
  - `oficina-ai/buenas-practicas.json`: el dashboard general de TODO el proyecto, con los 8 departamentos de la torre.
    El que no tiene evaluación sale «sin datos todavía»; nunca en cero ni en verde.
  - `ai-engineering/practicas.json`: el 19 del Atlas de AI Engineering (mismo formato que su ejemplo), con las MISMAS cifras
    que la fila de AI Engineering del general: los datos del piso fluyen al general y no se copian a mano.

Reglas:
  - Cumplimiento ponderado = suma de pesos de las que cumplen / suma de pesos de las que cuentan (obligatoria 3, recomendada 2,
    según el proyecto 1). No cuentan «no aplica» ni las que tienen una excepción vigente. Parcial vale 0.
  - Un dato vencido (revisión de hace más de `frescura_dias.atrasado` días) no cuenta como cumplido: el cumplimiento sale `null`.
  - Rojo: una obligatoria en falla o el dato vencido. Amarillo: falla en una no obligatoria, obligatoria parcial, excepción por
    vencer, confirmación manual pendiente o revisión atrasada. Verde: lo demás. Siempre con texto.
  - Lo que no aplica nunca se pinta en verde.

    python -I 3-claude/memoria/buenas_practicas.py               # escribe en 3-claude/memoria/feed/dashboard/
"""
from __future__ import annotations

import json
import sys
from datetime import date, datetime
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import nombres  # noqa: E402

VERSION = 1
FUENTE = RAIZ_CLAUDE / "memoria" / "panel" / "practicas-llmops.json"
SALIDA = RAIZ_CLAUDE / "memoria" / "feed" / "dashboard"
ESTADOS = ("cumple", "parcial", "falla", "no-aplica")
TITULO = "19 · Buenas prácticas LLMOps"
PREGUNTA = "¿Cuántas de las 63 prácticas cumple cada departamento y qué falta primero?"
GLOBAL = {"rojo": "En rojo", "amarillo": "En amarillo", "verde": "En verde", "sin-datos": "Sin datos todavía"}


def _agentops() -> dict[int, dict]:
    """Seña inversa del dashboard 20: por número de práctica, las de AgentOps iguales o relacionadas (fuente practicas-agentops.json)."""
    import agentops  # import tardío: agentops también importa este módulo
    return agentops.vinculos_inversos(agentops.cargar()) if agentops.FUENTE.exists() else {}


def _ahora() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def cargar(ruta: Path | None = None) -> dict:
    return json.loads(Path(ruta or FUENTE).read_text(encoding="utf-8"))


def _dias(desde: str, hoy: date) -> int:
    return (hoy - date.fromisoformat(desde[:10])).days


def _frescura(dias: int, u: dict) -> dict:
    f = u["frescura_dias"]
    if dias <= f["al_dia"]:
        return {"id": "al-dia", "etiqueta": f"Al día · {dias} d"}
    if dias <= f["atrasado"]:
        return {"id": "atrasado", "etiqueta": f"Atrasado · {dias} d"}
    return {"id": "vencido", "etiqueta": f"Vencido · {dias} d"}


def _excepciones(ev: dict, hoy: date, u: dict) -> dict[int, dict]:
    """Excepciones vigentes por número de práctica, con los días que les quedan."""
    vig = {}
    for e in ev.get("excepciones", []):
        quedan = (date.fromisoformat(e["vence"]) - hoy).days
        if quedan >= 0:
            vig[int(e["n"])] = {**e, "quedan_dias": quedan, "por_vencer": quedan <= u["excepcion_por_vencer_dias"]}
    return vig


def evaluar(fuente: dict, dep: str, hoy: date) -> dict | None:
    """Evaluación calculada de un departamento, o None si todavía no se ha medido."""
    ev = fuente.get("evaluaciones", {}).get(dep)
    if not ev:
        return None
    u = fuente["umbrales"]
    pesos = u["pesos"]
    dias = _dias(ev["fecha"], hoy)
    fr = _frescura(dias, u)
    exc = _excepciones(ev, hoy, u)
    manual_vencida = dias > u["confirmacion_manual_dias"]
    filas, num, den = [], 0, 0
    for p in fuente["practicas"]:
        r = ev["practicas"][str(p["n"])]
        estado = r["estado"]
        if p["n"] in exc and estado != "no-aplica":
            estado = "excepcion"
        elif manual_vencida and r.get("como_se_comprueba") == "manual" and estado in ("cumple", "parcial"):
            estado = "pendiente"
        if estado not in ("no-aplica", "excepcion"):
            den += pesos[p["prioridad"]]
            num += pesos[p["prioridad"]] if estado == "cumple" else 0
        aplica = estado != "no-aplica"
        filas.append({"n": p["n"], "estado": estado, "estado_original": r["estado"], "como_se_comprueba": r.get("como_se_comprueba"),
                      "detalle": r.get("detalle"), "excepcion": exc.get(p["n"]),
                      "fecha_revision": r.get("fecha_revision", ev["fecha"]) if aplica else None,
                      "frescura": _frescura(_dias(r.get("fecha_revision", ev["fecha"]), hoy), u) if aplica else None,
                      "evidencia": r.get("evidencia") or (r.get("detalle") if estado in ("cumple", "parcial") else None),
                      "ultimo_cambio": r.get("ultimo_cambio")})
    cuenta = {k: sum(1 for f in filas if f["estado"] == k) for k in ESTADOS + ("excepcion", "pendiente")}
    prio = {p["n"]: p["prioridad"] for p in fuente["practicas"]}
    obl = [f for f in filas if prio[f["n"]] == "Obligatoria"]
    obl_falla = [f["n"] for f in obl if f["estado"] == "falla"]
    vencido = fr["id"] == "vencido"
    if obl_falla or vencido:
        g = "rojo"
    elif (any(f["estado"] == "falla" for f in filas) or any(f["estado"] == "parcial" for f in obl) or cuenta["pendiente"]
          or any(e["por_vencer"] for e in exc.values()) or fr["id"] == "atrasado"):
        g = "amarillo"
    else:
        g = "verde"
    fam = []
    for f in fuente["familias"]:
        ns = {p["n"] for p in fuente["practicas"] if p["familia"] == f["nombre"]}
        fam.append({"nombre": f["nombre"], "corto": f["corto"], "total": len(ns),
                    **{k: sum(1 for x in filas if x["n"] in ns and x["estado"] == k) for k in ESTADOS + ("excepcion", "pendiente")}})
    hist = ev.get("historial", [])
    ficha = {"responsable": ev.get("responsable"), "perfil": ev.get("perfil", []), "commit": ev.get("commit"),
             "version_politica": f"catálogo {fuente['catalogo']['version']}",
             # advertencias: lo que no bloquea pero está pendiente de resolver
             "advertencias": cuenta["parcial"] + sum(1 for f in filas if f["estado"] == "falla" and prio[f["n"]] != "Obligatoria"),
             # variación en puntos entre las dos últimas mediciones; con una sola no hay variación
             "variacion_puntos": round((hist[-1]["cumplimiento"] - hist[-2]["cumplimiento"]) * 100, 1) if len(hist) > 1 and not vencido else None}
    return {**ficha, "fecha": ev["fecha"], "via": ev["via"], "nota": ev.get("nota"), "origen": ev.get("origen"), "dias": dias, "frescura": fr,
            "cumplimiento": None if vencido else round(num / den, 3) if den else None, "estado_global": g,
            "resumen": {k: cuenta[k] for k in ESTADOS}, "excepciones_activas": cuenta["excepcion"], "pendientes": cuenta["pendiente"],
            "excepciones_por_vencer": sum(1 for e in exc.values() if e["por_vencer"]),
            "obligatorias": {"total": len(obl), **{k: sum(1 for f in obl if f["estado"] == k) for k in ESTADOS}},
            "obligatorias_en_falla": obl_falla, "familias": fam, "practicas": filas,
            "que_resolver_primero": ev.get("que_resolver_primero", []), "historial": ev.get("historial", []),
            "excepciones": sorted(exc.values(), key=lambda e: e["quedan_dias"])}


def _kpi(id_, etiqueta, valor, unidad, formato, estado="neutro", detalle=None) -> dict:
    return {"id": id_, "etiqueta": etiqueta, "valor": valor, "unidad": unidad, "formato": formato, "estado": estado, "detalle": detalle}


def _alertas(dep: str, nombre: str, e: dict, fuente: dict) -> list[dict]:
    nom = {p["n"]: p["nombre"] for p in fuente["practicas"]}
    det = {f["n"]: f for f in e["practicas"]}
    al = [{"orden": 0, "tipo": "falla", "departamento": dep, "practica": n, "titulo": f"{nombre}: obligatoria {n} en falla",
           "detalle": f"{nom[n]}. {det[n]['detalle'] or ''}".strip()} for n in e["obligatorias_en_falla"]]
    if e["frescura"]["id"] == "vencido":
        al.append({"orden": 1, "tipo": "vencido", "departamento": dep, "practica": None, "titulo": f"{nombre}: revisión vencida ({e['dias']} días)",
                   "detalle": "Sus datos no cuentan como cumplidos hasta que se vuelva a revisar."})
    elif e["frescura"]["id"] == "atrasado":
        al.append({"orden": 2, "tipo": "atrasado", "departamento": dep, "practica": None, "titulo": f"{nombre}: revisión atrasada ({e['dias']} días)",
                   "detalle": "Lo normal es una revisión por semana."})
    al += [{"orden": 3, "tipo": "excepcion", "departamento": dep, "practica": x["n"], "titulo": f"{nombre}: excepción a la {x['n']} vence en {x['quedan_dias']} días",
            "detalle": x.get("razon")} for x in e["excepciones"] if x["por_vencer"]]
    al += [{"orden": 4, "tipo": "pendiente", "departamento": dep, "practica": f["n"], "titulo": f"{nombre}: confirmación manual vencida, práctica {f['n']}",
            "detalle": nom[f["n"]]} for f in e["practicas"] if f["estado"] == "pendiente"]
    return al


def general(fuente: dict | None = None, hoy: date | None = None, ejemplo: bool = False) -> dict:
    """`oficina-ai/buenas-practicas.json`: todo el proyecto, un renglón por departamento de la torre."""
    fuente = fuente or cargar()
    hoy = hoy or date.today()
    deps, evals, alertas, excs = [], {}, [], []
    for d in nombres.orden_torre():
        nombre = nombres.nombre_de(d)
        e = evaluar(fuente, d, hoy)
        ruta = {"route": "buenas-practicas", "departamento": d}
        if not e:
            deps.append({"id": d, "nombre": nombre, "estado": "sin-datos", "estado_global": "sin-datos", "etiqueta_global": GLOBAL["sin-datos"],
                         "cumplimiento": None, "fecha": None, "via": None, "dias": None, "frescura": None, "resumen": None, "obligatorias_en_falla": [],
                         "excepciones_activas": None, "excepciones_por_vencer": None, "pendientes": None, "responsable": None,
                         "perfil": [], "commit": None, "version_politica": None, "advertencias": None, "variacion_puntos": None, "ruta": ruta})
            continue
        evals[d] = {k: e[k] for k in ("fecha", "via", "nota", "origen", "commit", "version_politica", "historial", "que_resolver_primero",
                                      "familias", "practicas", "excepciones")}
        deps.append({"id": d, "nombre": nombre, "estado": "medido", "estado_global": e["estado_global"], "etiqueta_global": GLOBAL[e["estado_global"]],
                     "cumplimiento": e["cumplimiento"], "fecha": e["fecha"], "via": e["via"], "dias": e["dias"], "frescura": e["frescura"],
                     "resumen": e["resumen"], "obligatorias": e["obligatorias"], "obligatorias_en_falla": e["obligatorias_en_falla"],
                     "excepciones_activas": e["excepciones_activas"], "excepciones_por_vencer": e["excepciones_por_vencer"],
                     "pendientes": e["pendientes"], **{k: e[k] for k in ("responsable", "perfil", "commit", "version_politica", "advertencias", "variacion_puntos")},
                     "ruta": ruta})
        alertas += _alertas(d, nombre, e, fuente)
        excs += [{**x, "departamento": d} for x in e["excepciones"]]
    medidos = [x for x in deps if x["estado"] == "medido"]
    con_dato = [x["cumplimiento"] for x in medidos if x["cumplimiento"] is not None]
    rojos = sum(1 for x in medidos if x["estado_global"] == "rojo")
    falla = sum(len(x["obligatorias_en_falla"]) for x in medidos)
    por_vencer = sum(x["excepciones_por_vencer"] for x in medidos)
    no_al_dia = sum(1 for x in medidos if x["frescura"]["id"] != "al-dia")
    total = len(deps)
    kpis = [
        _kpi("departamentos-medidos", "Departamentos medidos", len(medidos), "n", "entero", "neutro", f"de {total}; los demás, sin datos todavía"),
        _kpi("cumplimiento-promedio", "Cumplimiento promedio", round(sum(con_dato) / len(con_dato), 3) if con_dato else None, "%", "porcentaje",
             "alerta" if con_dato and sum(con_dato) / len(con_dato) < 0.8 else "neutro", "ponderado; excluye datos vencidos"),
        _kpi("departamentos-en-rojo", "Departamentos en rojo", rojos if medidos else None, "n", "entero", "error" if rojos else "ok",
             "obligatoria en falla o dato vencido"),
        _kpi("obligatorias-en-falla", "Obligatorias en falla", falla if medidos else None, "n", "entero", "error" if falla else "ok",
             ", ".join(f"{x['nombre']}: {', '.join(map(str, x['obligatorias_en_falla']))}" for x in medidos if x["obligatorias_en_falla"]) or None),
        _kpi("excepciones-por-vencer", "Excepciones por vencer", por_vencer if medidos else None, "n", "entero", "alerta" if por_vencer else "ok",
             f"en {fuente['umbrales']['excepcion_por_vencer_dias']} días o menos"),
        _kpi("revision-no-al-dia", "Revisión no al día", no_al_dia if medidos else None, "n", "entero", "alerta" if no_al_dia else "ok",
             f"última revisión hace más de {fuente['umbrales']['frescura_dias']['al_dia']} días"),
    ]
    fam_corto = {f["nombre"]: f["corto"] for f in fuente["familias"]}
    ag = _agentops()
    return {"version": VERSION, "ejemplo": ejemplo, "generado": _ahora(), "ruta": "buenas-practicas", "numero": 19,
            "alcance": {"id": "oficina-ai", "tipo": "oficina", "nombre": "Oficina Artificial Intelligence", "departamento": None, "repo": None},
            "titulo": TITULO, "pregunta": PREGUNTA, "fase": "govern", "clase": "accionable",
            "estado_datos": "parcial" if medidos else "sin-datos", "hoy": hoy.isoformat(), "kpis": kpis,
            "bloques": {
                "fuente": {"catalogo": fuente["catalogo"], "nota": "Hoy solo AI Engineering está medido, con una clasificación manual del "
                           "2026-11-25 (no de un escáner). Los demás departamentos se suman cuando se midan."},
                "umbrales": fuente["umbrales"],
                "familias": fuente["familias"],
                "catalogo": [{**{k: p[k] for k in ("n", "nombre", "familia", "prioridad", "por_que")}, "corto": fam_corto[p["familia"]],
                              "explicacion": p.get("explicacion"), "agentops": ag.get(p["n"])}
                             for p in fuente["practicas"]],
                "departamentos": deps,
                "evaluaciones": evals,
                "alertas": sorted(alertas, key=lambda a: a["orden"]),
                "excepciones": sorted(excs, key=lambda x: x["quedan_dias"]),
                "repositorios": {"estado": "sin-datos", "nota": "Los repositorios externos se suman en el alcance Proyectos cuando corran con la oficina; "
                                 "sus trazas y su evaluación viven en su propio repositorio (A46) y aquí llegan solo las cifras."},
            }}


def _pieza_gen() -> dict:
    return {"pieza": "gen", "nombre": "Generador dashboard.py (archivos → JSON del contrato)", "talla": "M", "existe": True}


def _pieza_esc() -> dict:
    return {"pieza": "esc", "nombre": "Escáner de las 63 prácticas", "talla": "M", "existe": False}


def ai_engineering(fuente: dict | None = None, hoy: date | None = None, ejemplo: bool = False) -> dict:
    """`ai-engineering/practicas.json`: el 19 del Atlas de AI Engineering, con el formato de su ejemplo y las cifras del general."""
    fuente = fuente or cargar()
    hoy = hoy or date.today()
    e = evaluar(fuente, "ai-engineering", hoy)
    corto = {f["nombre"]: f["corto"] for f in fuente["familias"]}
    construye = {"a_mano": [_pieza_esc(), _pieza_gen()], "con_framework": []}
    if not e:
        kpis = [{"id": i, "etiqueta": t, "valor": None, "detalle": None, "origen": "real"} for i, t in
                (("cumplimiento-ponderado", "Cumplimiento ponderado"), ("obligatorias-en-falla", "Obligatorias en falla"),
                 ("parciales", "Parciales"), ("no-aplican-hoy", "No aplican hoy"))]
        bloques = [{"id": "resumen-de-las-63", "titulo": "Resumen de las 63", "tipo": "vacio", "origen": "real", "ancho": "completo",
                    "contenido": {"que_mostrara": "La evaluación del piso, cuando se mida."}, "como_se_construye": construye}]
        estado = "sin-datos"
    else:
        pct = None if e["cumplimiento"] is None else f"{e['cumplimiento'] * 100:.1f} %".replace(".", ",")
        obl_parcial = e["obligatorias"]["parcial"]
        kpis = [
            {"id": "cumplimiento-ponderado", "etiqueta": "Cumplimiento ponderado", "valor": pct, "detalle": "medido sobre el proyecto", "origen": "real"},
            {"id": "obligatorias-en-falla", "etiqueta": "Obligatorias en falla", "valor": str(len(e["obligatorias_en_falla"])),
             "detalle": " y ".join(map(str, e["obligatorias_en_falla"])) or None, "origen": "real"},
            {"id": "parciales", "etiqueta": "Parciales", "valor": str(e["resumen"]["parcial"]),
             "detalle": f"{obl_parcial} obligatorias" if obl_parcial else None, "origen": "real"},
            {"id": "no-aplican-hoy", "etiqueta": "No aplican hoy", "valor": str(e["resumen"]["no-aplica"]), "detalle": None, "origen": "real"},
        ]
        prac = {p["n"]: p for p in fuente["practicas"]}
        ag = _agentops()
        bloques = [
            {"id": "resumen-de-las-63", "titulo": "Resumen de las 63", "tipo": "practicas", "origen": "real", "ancho": "medio",
             "contenido": {"resumen": e["resumen"], "cumplimiento_ponderado": e["cumplimiento"], "medido_sobre": "proyecto"}, "como_se_construye": construye},
            {"id": "las-63-practicas-por-familia", "titulo": "Las 63 prácticas por familia", "tipo": "familias", "origen": "real", "ancho": "completo",
             "contenido": {"familias": [f["corto"] for f in fuente["familias"]],
                           "practicas": [{"n": f["n"], "nombre": prac[f["n"]]["nombre"], "familia": corto[prac[f["n"]]["familia"]],
                                          "prioridad": prac[f["n"]]["prioridad"], "estado": f["estado"],
                                          "langfuse_ayuda": bool(prac[f["n"]].get("langfuse_ayuda")),
                                          "agentops": ag.get(f["n"])} for f in e["practicas"]]},
             "como_se_construye": construye},
            {"id": "que-resolver-primero", "titulo": "Qué resolver primero", "tipo": "lista", "origen": "real", "ancho": "medio",
             "contenido": {"items": [f"{', '.join(map(str, q['practicas']))} · {q['accion']}" + (f" (junto con {q['junto_con']})" if q.get("junto_con") else "")
                                     for q in e["que_resolver_primero"]]},
             "como_se_construye": construye},
            {"id": "escaner-en-cada-cambio", "titulo": "Escáner en cada cambio", "tipo": "vacio", "origen": "generador", "ancho": "medio",
             "contenido": {"que_mostrara": "Correr el escáner en el pipeline."},
             "como_se_construye": {"a_mano": [_pieza_esc(), {"pieza": "git", "nombre": "Lector de Git y GitHub (merges, tiempos del pipeline)",
                                                              "talla": "S", "existe": False}], "con_framework": []}},
        ]
        estado = "parcial"
    return {"version": VERSION, "ejemplo": ejemplo, "generado": _ahora(), "ruta": "practicas", "numero": 19,
            "alcance": {"id": "ai-engineering", "tipo": "departamento", "nombre": nombres.nombre_de("ai-engineering"), "departamento": "ai-engineering"},
            "titulo": "Buenas prácticas LLMOps", "pregunta": "¿Cuántas de las 63 prácticas cumple el piso?", "fase": "govern", "clase": "accionable",
            "estado_datos": estado, "kpis": kpis, "bloques": bloques}


def archivos(fuente: dict | None = None, hoy: date | None = None) -> dict[str, dict]:
    fuente = fuente or cargar()
    return {"oficina-ai/buenas-practicas.json": general(fuente, hoy), "ai-engineering/practicas.json": ai_engineering(fuente, hoy)}


def publicar(salida: Path | None = None, fuente: dict | None = None, hoy: date | None = None) -> list[Path]:
    salida = Path(salida or SALIDA)
    rutas = []
    for rel, datos in archivos(fuente, hoy).items():
        f = salida / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        rutas.append(f)
    return rutas


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for f in publicar():
        print("Escrito:", f)
