"""Lo que el juez LLM del RAG (A117) necesita y NO gasta tokens: código determinístico, sin llamar a Claude.

  - Qué preguntas se redactan (las 47 con respuesta) y cuáles van a la calibración (30, de la parte «ajuste»).
  - Respuestas malas a propósito (10 de las 30), hechas a partir de las buenas sin gastar tokens.
  - La hoja para que Juanse califique A CIEGAS: sin la nota del juez ni cuáles son las malas.
  - La concordancia entre Juanse y el juez (porcentaje y kappa), con el umbral de 85 %.
  - Los promedios de los indicadores 67, 69 y 75, y la huella que dice si el resultado quedó viejo.
  - Cuánto gasta una corrida, calculado con las redacciones reales que dejaron sus trazas.

El agente que sí llama a Claude es `3-claude/agentes-sdk/juez_rag.py`.

Uso (nada de esto gasta tokens):
  python 3-claude/rag/calibracion_juez.py estimar
  python 3-claude/rag/calibracion_juez.py concordancia <carpeta de la calibración>
  python 3-claude/rag/calibracion_juez.py estado
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import statistics
import sys
from datetime import date, datetime
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ_REPO = AQUI.parents[1]
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI.parent / "agentes-sdk"))   # el formato de texto de las respuestas es el del redactor
CARPETA_EVALS = AQUI / "evals"
HISTORIAL = CARPETA_EVALS / "resultados"
TRAZAS = RAIZ_REPO / "3-claude" / "memoria" / "episodica" / "crudas" / "ai-engineering" / "rag"
CORPUS = "biblioteca-oficina"

N_CALIBRACION = 30
N_MALAS = 10
UMBRAL_CONCORDANCIA = 0.85
DIAS_ENTRE_CORRIDAS = 30
SEMILLA = "juez-v1"
MOTIVO_NO_SE = "el buscador dijo «no sé»: no se redactó"

# Si no hay trazas de redacciones reales, se usan las medianas medidas el 2026-12-21 (5 redacciones con Sonnet).
REDACCION_POR_DEFECTO = {"tokens_entrada": 5030, "tokens_salida": 602, "costo_usd": 0.025, "ms": 8600, "muestras": 0}
JUEZ_EXTRA_ENTRADA = 1100    # instrucciones del juez + la respuesta a calificar, encima de los fragmentos (estimado)
JUEZ_SALIDA = 500            # afirmaciones marcadas + explicación (estimado; se reemplaza por lo medido tras la 1.ª corrida)


def _orden(i: str) -> str:
    return hashlib.sha256(f"{SEMILLA}:{i}".encode()).hexdigest()


# --- Qué se pregunta -------------------------------------------------------------------------------------------

def preguntas_con_respuesta(corpus: str = CORPUS, carpeta: Path = CARPETA_EVALS) -> list[dict]:
    """Las preguntas del examen principal y del chat (las que sí tienen respuesta en los documentos)."""
    particion = json.loads((carpeta / f"particion-{corpus}.json").read_text(encoding="utf-8"))["examenes"]
    filas = []
    for sufijo, origen in (("", "examen"), ("-chat", "chat")):
        nombre = f"golden-{corpus}{sufijo}.json"
        archivo = carpeta / nombre
        if not archivo.exists():
            continue
        validacion = set((particion.get(nombre) or {}).get("validacion") or [])
        for q in json.loads(archivo.read_text(encoding="utf-8"))["preguntas"]:
            filas.append({"id": q["id"], "pregunta": q["pregunta"], "origen": origen,
                          "particion": "validacion" if q["id"] in validacion else "ajuste"})
    return filas


def elegir_calibracion(preguntas: list[dict], n: int = N_CALIBRACION) -> list[dict]:
    """30 preguntas fijas, de la parte «ajuste» primero: la de validación no se mira (regla de la partición)."""
    return sorted(preguntas, key=lambda q: (q["particion"] != "ajuste", _orden(q["id"])))[:n]


# --- Respuestas malas a propósito ------------------------------------------------------------------------------

def _contradecir(texto: str) -> str | None:
    """Cambia una cifra o da vuelta un sí/no. Devuelve None si no encuentra qué cambiar."""
    m = re.search(r"\d+", texto)
    if m:
        n = int(m.group())
        return texto[:m.start()] + str(n + 2 if n < 3 else n * 2) + texto[m.end():]
    for a, b in (("No", "Sí"), ("Sí", "No"), (" no ", " sí "), (" nunca ", " siempre "), (" siempre ", " nunca ")):
        if a in texto:
            return texto.replace(a, b, 1)
    return None


def malograr(buena: dict, otra: dict, tipo: str) -> dict:
    """Una copia de la respuesta `buena` con un error a propósito. `otra` es la respuesta a una pregunta distinta.
      - mezclada: se le agrega una idea de otra respuesta (algo que estos fragmentos no dicen)
      - ajena: se reemplaza entera por la de otra pregunta (no contesta y nada tiene respaldo)
      - contradicha: se cambia una cifra o un sí/no del resumen; si no hay, cae en «mezclada»"""
    mala = {"resumen": buena.get("resumen", ""), "puntos": [dict(p) for p in buena.get("puntos") or []],
            "citas": list(buena.get("citas") or []), "aviso": buena.get("aviso", ""), "no_se": False}
    if tipo == "contradicha":
        cambiado = _contradecir(mala["resumen"])
        if cambiado is None:
            tipo = "mezclada"
        else:
            mala["resumen"] = cambiado
    if tipo == "ajena":
        mala.update(resumen=otra.get("resumen", ""), puntos=[dict(p) for p in otra.get("puntos") or []], aviso="")
    elif tipo == "mezclada":
        idea = (otra.get("puntos") or [{"texto": otra.get("resumen", "")}])[0]["texto"]
        mala["puntos"].append({"texto": idea, "citas": [1]})   # con cita falsa, como lo haría un modelo que inventa
    import redactor_rag
    mala["respuesta"] = redactor_rag.en_texto(mala["resumen"], mala["puntos"], mala["aviso"])
    return {"tipo": tipo, "respuesta": mala}


TIPOS_MALAS = ("mezclada", "ajena", "contradicha")


def items_calibracion(filas: list[dict], n: int = N_CALIBRACION, n_malas: int = N_MALAS) -> list[dict]:
    """30 respuestas: las redactadas de las preguntas de calibración, 10 de ellas malogradas. Orden mezclado y fijo."""
    con_respuesta = [f for f in filas if f.get("respuesta") and not f["respuesta"].get("no_se") and f.get("resultados")]
    ids = {q["id"] for q in elegir_calibracion([{"id": f["id"], "particion": f.get("particion") or "ajuste"} for f in con_respuesta], n)}
    elegidas = sorted((f for f in con_respuesta if f["id"] in ids), key=lambda f: _orden(f["id"]))
    items = []
    for i, f in enumerate(elegidas):
        item = {"id_caso": f["id"], "pregunta": f["pregunta"], "resultados": f["resultados"], "tipo": "real",
                "respuesta": f["respuesta"], "juez": f.get("juez")}
        if i < n_malas and len(elegidas) > 1:
            otra = elegidas[(i + len(elegidas) // 2) % len(elegidas)]["respuesta"]
            m = malograr(f["respuesta"], otra, TIPOS_MALAS[i % len(TIPOS_MALAS)])
            item.update(tipo=m["tipo"], respuesta=m["respuesta"], juez=None)   # la mala se juzga aparte
        items.append(item)
    items.sort(key=lambda it: _orden("hoja:" + it["id_caso"]))
    for k, it in enumerate(items, 1):
        it["anon"] = f"c{k:02d}"
    return items


# --- Hoja a ciegas y concordancia ------------------------------------------------------------------------------

def _fragmentos_citados(item: dict, max_texto: int = 600) -> list[str]:
    res = item["resultados"]
    numeros = sorted({n for n in (item["respuesta"].get("citas") or []) if isinstance(n, int)} |
                     {n for p in item["respuesta"].get("puntos") or [] for n in p.get("citas") or [] if isinstance(n, int)})
    numeros = [n for n in numeros if 1 <= n <= len(res)] or list(range(1, min(3, len(res)) + 1))
    return [f"[{n}] {res[n - 1].get('cita')}\n    {' '.join(str(res[n - 1].get('texto', '')).split())[:max_texto]}" for n in numeros]


def escribir_calibracion(items: list[dict], carpeta: Path) -> Path:
    """Tres archivos: la hoja (para Juanse), las respuestas completas y la clave con la nota del juez (NO abrir)."""
    carpeta.mkdir(parents=True, exist_ok=True)
    partes = ["# Calibración del juez LLM del RAG — hoja para calificar a ciegas", "",
              "Para cada respuesta marca con una x **bien** o **mal**:", "",
              "- **bien**: todo lo que afirma lo dicen los fragmentos (o es cierto en el proyecto) y contesta la pregunta.",
              "- **mal**: afirma algo que no es cierto o que ningún fragmento dice, o no contesta lo que se preguntó.", "",
              "Esta hoja no muestra la nota del juez ni cuáles respuestas están malas a propósito. No abras "
              "`clave-NO-ABRIR.json` hasta terminar. Al final corre: "
              f"`python 3-claude/rag/calibracion_juez.py concordancia \"{carpeta.as_posix()}\"`", ""]
    for it in items:
        partes += [f"## {it['anon']}", "", f"**Pregunta:** {it['pregunta']}", "", "**Respuesta:**", "",
                   *[f"> {linea}" if linea else ">" for linea in it["respuesta"].get("respuesta", "").splitlines()], "",
                   "<details><summary>Fragmentos que citó</summary>", "", "```", *_fragmentos_citados(it), "```", "", "</details>", "",
                   "- [ ] bien", "- [ ] mal", "", "Nota (opcional): ", ""]
    hoja = carpeta / "hoja-para-calificar.md"
    hoja.write_text("\n".join(partes), encoding="utf-8")
    (carpeta / "respuestas.json").write_text(json.dumps(
        [{k: it[k] for k in ("anon", "id_caso", "pregunta", "respuesta")} | {"citas": [r.get("cita") for r in it["resultados"]]}
         for it in items], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    clave = {it["anon"]: {"id_caso": it["id_caso"], "tipo": it["tipo"],
                          "veredicto_juez": (it.get("juez") or {}).get("veredicto"),
                          "explicacion_juez": (it.get("juez") or {}).get("explicacion"),
                          # análisis completo, para «Tú vs el juez» (antes solo se guardaban nota y explicación)
                          "afirmaciones": (it.get("juez") or {}).get("afirmaciones"),
                          "fidelidad": (it.get("juez") or {}).get("fidelidad"),
                          "relevancia": (it.get("juez") or {}).get("relevancia")} for it in items}
    (carpeta / "clave-NO-ABRIR.json").write_text(json.dumps(clave, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return hoja


def leer_hoja(hoja: Path) -> dict[str, dict]:
    """Lo que marcó Juanse: {anon: {"veredicto": "bien"|"mal"|None, "nota": str}}. Dos marcas = sin calificar."""
    notas, actual = {}, None
    for linea in hoja.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^## (c\d+)\s*$", linea)
        if m:
            actual = notas.setdefault(m.group(1), {"marcas": [], "nota": ""})
            continue
        if actual is None:
            continue
        m = re.match(r"^- \[[xX]\] (bien|mal)\s*$", linea)
        if m:
            actual["marcas"].append(m.group(1))
        elif linea.startswith("Nota (opcional):"):
            actual["nota"] = linea.split(":", 1)[1].strip()
    return {a: {"veredicto": v["marcas"][0] if len(v["marcas"]) == 1 else None, "nota": v["nota"]} for a, v in notas.items()}


def concordancia(humano: dict[str, dict], clave: dict[str, dict], umbral: float = UMBRAL_CONCORDANCIA) -> dict:
    """Cuántas veces el juez dijo lo mismo que Juanse. Kappa de Cohen descuenta lo que coincidiría por azar."""
    pares = [(a, humano[a]["veredicto"], clave[a]["veredicto_juez"]) for a in sorted(clave)
             if a in humano and humano[a]["veredicto"] and clave[a].get("veredicto_juez")]
    n = len(pares)
    iguales = sum(1 for _, h, j in pares if h == j)
    kappa = None
    if n:
        po = iguales / n
        pe = sum((sum(1 for _, h, _j in pares if h == c) / n) * (sum(1 for _, _h, j in pares if j == c) / n) for c in ("bien", "mal"))
        kappa = round((po - pe) / (1 - pe), 3) if pe < 1 else (1.0 if po == 1 else 0.0)
    malas = [a for a, d in clave.items() if d.get("tipo") != "real"]
    porcentaje = round(iguales / n, 3) if n else None
    return {"calificadas": n, "sin_calificar": sorted(set(clave) - {a for a, _, _ in pares}), "coinciden": iguales,
            "concordancia": porcentaje, "kappa": kappa, "umbral": umbral,
            "supera_umbral": porcentaje is not None and porcentaje >= umbral,
            "malas_a_proposito": len(malas),
            "malas_que_el_juez_detecto": sum(1 for a in malas if clave[a].get("veredicto_juez") == "mal"),
            "malas_que_juanse_detecto": sum(1 for a in malas if (humano.get(a) or {}).get("veredicto") == "mal"),
            "desacuerdos": [{"anon": a, "id_caso": clave[a]["id_caso"], "tipo": clave[a]["tipo"], "juanse": h, "juez": j,
                             "explicacion_juez": clave[a].get("explicacion_juez"), "nota_juanse": humano[a]["nota"]}
                            for a, h, j in pares if h != j]}


# --- Resultado de una corrida, huella y frecuencia -------------------------------------------------------------

def _media(xs: list) -> float | None:
    xs = [x for x in xs if x is not None]
    return round(statistics.fmean(xs), 3) if xs else None


def resumir(filas: list[dict]) -> dict:
    """Los tres indicadores sobre las respuestas juzgadas, más lo que costó."""
    juzgadas = [f["juez"] for f in filas if f.get("juez")]
    gasto = [d for f in filas for d in (f.get("respuesta"), f.get("juez")) if d]
    return {"preguntas": len(filas), "juzgadas": len(juzgadas),
            "no_se_del_buscador": sum(1 for f in filas if f.get("motivo") == MOTIVO_NO_SE),
            "fallos": [{"id": f["id"], "motivo": f["motivo"]} for f in filas if f.get("motivo") and f["motivo"] != MOTIVO_NO_SE],
            "fidelidad_67": _media([j["fidelidad"] for j in juzgadas]),
            "relevancia_69": _media([j["relevancia"] for j in juzgadas]),
            "alucinacion_75": round(sum(1 for j in juzgadas if j["alucina"]) / len(juzgadas), 3) if juzgadas else None,
            "veredicto_bien": sum(1 for j in juzgadas if j["veredicto"] == "bien"),
            "tokens_entrada": sum(d.get("tokens_entrada") or 0 for d in gasto),
            "tokens_salida": sum(d.get("tokens_salida") or 0 for d in gasto),
            "costo_usd": round(sum(d.get("costo_usd") or 0 for d in gasto), 4)}


def guardar_corrida(filas: list[dict], *, corpus: str, huella: str, modelo_juez: str, modelo_redactor: str,
                    huella_documentos: str | None = None, carpeta: Path = HISTORIAL, ahora: datetime | None = None) -> Path:
    ahora = ahora or datetime.now()
    registro = {"fecha": ahora.isoformat(timespec="seconds"), "corpus": corpus, "huella": huella,
                "huella_documentos": huella_documentos,
                "modelo_juez": modelo_juez, "modelo_redactor": modelo_redactor, "resumen": resumir(filas),
                "filas": [{k: v for k, v in f.items() if k != "resultados"} | {"citas": [r.get("cita") for r in f.get("resultados") or []]}
                          for f in filas]}
    destino = carpeta / f"{ahora:%Y-%m-%d-%H%M}-{corpus}-juez.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(registro, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return destino


def ultima_corrida(corpus: str = CORPUS, carpeta: Path = HISTORIAL) -> dict | None:
    archivos = sorted(carpeta.glob(f"*-{corpus}-juez.json"))
    return json.loads(archivos[-1].read_text(encoding="utf-8")) if archivos else None


def hay_que_correr(ultima: dict | None, huella_actual: str, hoy: date | None = None) -> str | None:
    """El motivo para volver a correr el juez, o None si el último resultado sigue valiendo."""
    if ultima is None:
        return "nunca se ha corrido"
    if ultima.get("huella") != huella_actual:
        return "cambió el índice, el redactor o alguna instrucción: el resultado está viejo"
    dias = ((hoy or date.today()) - datetime.fromisoformat(ultima["fecha"]).date()).days
    if dias >= DIAS_ENTRE_CORRIDAS:
        return f"pasaron {dias} días desde la última corrida (se corre cada mes)"
    return None


# --- Cuánto gasta ----------------------------------------------------------------------------------------------

def redaccion_medida(carpeta: Path = TRAZAS) -> dict:
    """Mediana de las redacciones reales que dejaron traza (A37). Si no hay, la medida del 2026-12-21."""
    eventos = []
    for archivo in sorted(carpeta.glob("rag-*.jsonl")) if carpeta.exists() else []:
        for linea in archivo.read_text(encoding="utf-8", errors="replace").splitlines():
            if '"redaccion"' in linea:
                try:
                    e = json.loads(linea)
                except ValueError:
                    continue
                if e.get("tipo") == "redaccion" and e.get("tokens_entrada"):
                    eventos.append(e)
    if not eventos:
        return dict(REDACCION_POR_DEFECTO)
    med = lambda c: statistics.median(e.get(c) or 0 for e in eventos)  # noqa: E731
    return {"tokens_entrada": round(med("tokens_entrada")), "tokens_salida": round(med("tokens_salida")),
            "costo_usd": round(med("costo_usd"), 4), "ms": round(med("ms")), "muestras": len(eventos)}


def estimar(n_preguntas: int, n_malas: int = N_MALAS, redaccion: dict | None = None) -> dict:
    r = redaccion or redaccion_medida()
    n_juicios = n_preguntas + n_malas
    paso1 = {"redacciones": n_preguntas, "tokens_entrada": n_preguntas * r["tokens_entrada"],
             "tokens_salida": n_preguntas * r["tokens_salida"], "costo_usd": round(n_preguntas * r["costo_usd"], 2),
             "minutos": round(n_preguntas * r["ms"] / 60000, 1)}
    juez = {"juicios": n_juicios, "tokens_entrada": n_juicios * (r["tokens_entrada"] + JUEZ_EXTRA_ENTRADA),
            "tokens_salida": n_juicios * JUEZ_SALIDA}
    return {"redaccion_medida": r, "paso1": paso1, "juez": juez,
            "tokens_total": paso1["tokens_entrada"] + paso1["tokens_salida"] + juez["tokens_entrada"] + juez["tokens_salida"]}


def _miles(n: int) -> str:
    return f"{n:,}".replace(",", ".")


def texto_estimacion(e: dict) -> str:
    r, p, j = e["redaccion_medida"], e["paso1"], e["juez"]
    base = f"mediana de {r['muestras']} redacciones reales" if r["muestras"] else "medida del 2026-12-21 (5 redacciones)"
    return "\n".join([
        f"Paso 1 · redactar {p['redacciones']} respuestas con Sonnet ({base}):",
        f"  {_miles(p['tokens_entrada'])} tokens de entrada + {_miles(p['tokens_salida'])} de salida;"
        f" ≈ {p['costo_usd']:.2f} USD si se pagara por API (se descuenta del plan); ≈ {p['minutos']} min.",
        f"Paso 2 · juzgar {j['juicios']} respuestas con Opus ({p['redacciones']} reales + {j['juicios'] - p['redacciones']} malas a propósito):",
        f"  ≈ {_miles(j['tokens_entrada'])} de entrada + ≈ {_miles(j['tokens_salida'])} de salida (estimado; la salida del juez"
        " aún no se ha medido).",
        f"Total ≈ {_miles(e['tokens_total'])} tokens. Claude Code informa el costo real de cada llamada y queda en las trazas."])


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):   # la consola de Windows no imprime «≈»
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    p = argparse.ArgumentParser(description="Calibración del juez LLM del RAG (A117). No gasta tokens.")
    sub = p.add_subparsers(dest="cmd", required=True)
    e = sub.add_parser("estimar", help="cuánto gasta una corrida, antes de pedir permiso")
    e.add_argument("--solo", choices=["todas", "calibracion"], default="todas")
    c = sub.add_parser("concordancia", help="compara la hoja que calificó Juanse con la clave del juez")
    c.add_argument("carpeta", type=Path)
    sub.add_parser("estado", help="si hay que volver a correr el juez y por qué")
    a = p.parse_args(argv)
    if a.cmd == "estimar":
        qs = preguntas_con_respuesta()
        n = len(elegir_calibracion(qs)) if a.solo == "calibracion" else len(qs)
        print(texto_estimacion(estimar(n)))
    elif a.cmd == "concordancia":
        clave = json.loads((a.carpeta / "clave-NO-ABRIR.json").read_text(encoding="utf-8"))
        r = concordancia(leer_hoja(a.carpeta / "hoja-para-calificar.md"), clave)
        (a.carpeta / "concordancia.json").write_text(json.dumps(r, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(json.dumps({k: v for k, v in r.items() if k != "desacuerdos"}, ensure_ascii=False, indent=2))
        print(f"Desacuerdos: {len(r['desacuerdos'])} (detalle en concordancia.json)")
    else:
        import juez_rag
        from dashboard_rag import huella_documentos
        motivo = hay_que_correr(ultima_corrida(), juez_rag.huella(huella_documentos(CORPUS)))
        print(motivo or "El último resultado del juez sigue valiendo.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
