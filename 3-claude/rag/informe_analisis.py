"""Modo análisis del RAG (A118): un informe que cruza RAG Observability con el Dashboard 21 para decidir.

Código determinístico: NO llama a Claude ni gasta tokens. Junta lo que ya existe y lo ordena en cinco
combinaciones, cada una con la misma plantilla:

  A · Qué decides        la pregunta de la decisión
  B · Cifras             tres números de las dos fuentes, juntos
  C · Qué pasó           la tabla con el detalle (qué falló, qué cambió…)
  D · Sugerencia         una regla simple y escrita (nunca un modelo); decide Juanse

Cada combinación dice también su comparación técnica («esto vs esto», p. ej. `baseline vs candidate`), QUÉ SE COMPARA y POR QUÉ se hace esa comparación, y su estado: `atencion` (hay algo
que decidir), `pendiente` (falta un paso de Juanse), `ok` (nada urgente) o `sin-datos` (no se inventa nada).

Salida (carpeta del feed del dashboard, que Git ignora; se rehace cada vez):
  - `3-claude/memoria/feed/dashboard/oficina-ai/rag-analisis.json`  lo que pinta el dashboard (vista «Visual»)
  - `3-claude/memoria/feed/dashboard/oficina-ai/rag-analisis.md`    el mismo contenido para leer (vista «Informe»)

Uso:  python 3-claude/rag/informe_analisis.py
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import date, datetime
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI.parent / "agentes-sdk"))

import calibracion_juez as cal  # noqa: E402

VERSION = 1   # entero, como todo el feed del dashboard (el cargador exige version === 1)
RESULTADOS = AQUI / "evals" / "resultados"
SALIDA = RAIZ / "3-claude" / "memoria" / "feed" / "dashboard" / "oficina-ai"
CORPUS = cal.CORPUS
KPI_EXAMEN = "acierto-8"     # el indicador del examen principal que se compara antes / después

COMBINACIONES = {
    "juez": {"n": 1, "corto": "Calibrar el juez", "tecnico": "judge vs human labels", "titulo": "Calibrar el juez LLM",
             "pregunta": "¿El juez coincide contigo al menos el 85 % de las veces?",
             "compara": "tu nota (bien o mal) contra la del juez, respuesta por respuesta.",
             "porque_compara": "si el juez piensa distinto a ti, sus cifras de fidelidad y alucinación no sirven.",
             "porque_dos": "Tú calificas a ciegas; el informe compara tus notas con las del juez y muestra los desacuerdos.",
             "opciones": ["El juez sirve: correr las 47", "Ajustar el juez"],
             "mira": "Human Review · Juez LLM", "actua": "21 · Tabla de calificación, fase 8"},
    "calidad": {"n": 2, "corto": "Por qué falla", "tecnico": "retrieved vs ground truth", "titulo": "Entender por qué falla el buscador",
                "pregunta": "¿Qué arreglo primero para que el buscador falle menos?",
                "compara": "lo que trajo el buscador contra la fuente que se esperaba, en cada pregunta fallada.",
                "porque_compara": "así sabes si falta el documento, si se partió mal o si la pregunta del examen está mal escrita.",
                "porque_dos": "Observability da la cifra del examen; el informe dice cuáles fallaron y qué fuente esperaban.",
                "opciones": ["Arreglar el documento", "Corregir la pregunta del examen"],
                "mira": "Retrieval Quality", "actua": "21 · Golden set, falladas primero"},
    "nose": {"n": 3, "corto": "Los «no sé»", "tecnico": "abstention vs unanswerable", "titulo": "Revisar los «no sé»",
             "pregunta": "¿Este «no sé» estuvo bien dicho o falta documentación?",
             "compara": "cada «no sé» real contra el examen de preguntas sin respuesta y contra los documentos.",
             "porque_compara": "un «no sé» puede ser correcto (no está escrito) o un hueco que hay que llenar.",
             "porque_dos": "Observability recoge los «no sé» reales; aquí se cruzan con el examen de preguntas sin respuesta.",
             "opciones": ["Bien dicho: agregar al examen", "Falta un documento"],
             "mira": "«No sé» por revisar", "actua": "21 · Golden set, sin respuesta"},
    "cambio": {"n": 4, "corto": "Probar un cambio", "tecnico": "baseline vs candidate", "titulo": "Probar si un cambio mejoró el buscador",
               "pregunta": "¿Te quedas con el cambio o lo deshaces?",
               "compara": "el examen antes del cambio contra el examen después, pregunta por pregunta.",
               "porque_compara": "una perilla puede subir el promedio y aun así romper preguntas que antes acertaban.",
               "porque_dos": "Observability muestra el índice y el botón Reindexar; el informe compara el antes y el después.",
               "opciones": ["Quedarme con el cambio", "Deshacer el cambio"],
               "mira": "Estado del índice · Reindexar", "actua": "21 · Indicadores, configuración"},
    "gasto": {"n": 5, "corto": "Cuidar el gasto", "tecnico": "cost vs usage", "titulo": "Cuidar el gasto",
              "pregunta": "¿Qué modelo redacta, cuál juzga y cada cuánto corre el juez?",
              "compara": "lo que gastan el redactor y el juez contra lo que se usa el RAG.",
              "porque_compara": "para saber si conviene un modelo más barato o correr el juez menos seguido.",
              "porque_dos": "Observability da el uso del RAG; el informe lo pone junto al costo medido en las trazas.",
              "opciones": ["Mantener los modelos", "Cambiar un modelo"],
              "mira": "Usage · búsquedas", "actua": "4 · LLM y LLMOps"},
}


def _miles(n) -> str:
    return f"{n:,}".replace(",", ".") if isinstance(n, (int, float)) else "—"


def _num(x, decimales: int = 1) -> str:
    """Números en español: coma decimal y sin «,0» de sobra."""
    if not isinstance(x, (int, float)):
        return "—"
    t = f"{x:.{decimales}f}".rstrip("0").rstrip(".") if decimales else str(round(x))
    return t.replace(".", ",")


def _pct(a, b) -> str:
    return f"{round(100 * a / b)} %" if b else "—"


def _cifra(etiqueta: str, valor, detalle: str = "") -> dict:
    return {"etiqueta": etiqueta, "valor": "—" if valor is None else str(valor), "detalle": detalle}


def _combinacion(cid: str, estado: str, cifras: list[dict], columnas: list[str], filas: list[list[str]],
                 sugerencia: str, fuentes: list[str]) -> dict:
    return {"id": cid, **COMBINACIONES[cid], "estado": estado, "cifras": cifras,
            "tabla": {"columnas": columnas, "filas": filas}, "sugerencia": sugerencia, "fuentes": fuentes}


# --- Lectura de lo que ya existe -------------------------------------------------------------------------------

def examenes(carpeta: Path = RESULTADOS, chat: bool = False) -> list[dict]:
    """Los exámenes guardados (los que tienen detalle por pregunta), del más viejo al más nuevo."""
    salida = []
    for f in sorted(carpeta.glob("*.json")):
        if f.stem.endswith("-chat") != chat:
            continue
        try:
            r = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if isinstance(r, dict) and r.get("detalle"):
            salida.append({"archivo": f.name, **r})
    return sorted(salida, key=lambda r: str(r.get("fecha") or ""))


def tableros(carpeta: Path = RESULTADOS) -> list[dict]:
    salida = []
    for f in sorted(carpeta.glob("*-tablero.json")):
        try:
            salida.append({"archivo": f.name, **json.loads(f.read_text(encoding="utf-8"))})
        except (OSError, ValueError):
            continue
    return sorted(salida, key=lambda r: str(r.get("fecha") or ""))


def fuentes_esperadas(corpus: str = CORPUS, carpeta: Path = cal.CARPETA_EVALS) -> dict[str, str]:
    salida = {}
    for sufijo in ("", "-chat"):
        f = carpeta / f"golden-{corpus}{sufijo}.json"
        if f.exists():
            for q in json.loads(f.read_text(encoding="utf-8"))["preguntas"]:
                salida[q["id"]] = " · ".join(Path(x["archivo"]).name for x in q.get("fuentes") or [])
    return salida


def salud_observability(dias: int = 7) -> dict | None:
    try:
        from observabilidad import Observabilidad
        return Observabilidad().salud(dias)
    except Exception:  # noqa: BLE001 — sin datos de uso el informe dice «sin datos», no se cae
        return None


# --- Las cinco combinaciones -----------------------------------------------------------------------------------

def combinacion_juez(carpeta: Path = RESULTADOS, hoy: date | None = None) -> dict:
    fuentes = []
    corrida = cal.ultima_corrida(CORPUS, carpeta)
    calibs = sorted(p for p in carpeta.glob(f"*-{CORPUS}-calibracion") if p.is_dir())
    if corrida is None or not calibs:
        return _combinacion("juez", "sin-datos", [_cifra("Calificadas por ti", None), _cifra("Coincidencia", None), _cifra("Malas detectadas", None)],
                            ["Id", "Desacuerdo", "Tú / juez"], [], "corre la calibración del juez (gasta tokens: pide permiso).", fuentes)
    carpeta_cal = calibs[-1]
    fuentes += [f"evals/resultados/{carpeta_cal.name}/hoja-para-calificar.md"]
    clave = json.loads((carpeta_cal / "clave-NO-ABRIR.json").read_text(encoding="utf-8"))
    humano = cal.leer_hoja(carpeta_cal / "hoja-para-calificar.md")
    hechas = sum(1 for a in clave if (humano.get(a) or {}).get("veredicto"))
    total = len(clave)
    if hechas < total:   # a ciegas: hasta terminar no se muestra nada del juez, solo CUÁNTAS calificó (nunca cómo)
        juez_hechas = sum(1 for v in clave.values() if v.get("veredicto_juez"))
        malas = sum(1 for v in clave.values() if v["tipo"] != "real")
        return _combinacion("juez", "pendiente",
                            [_cifra("Calificadas por ti", f"{hechas} / {total}", "la hoja a ciegas"),
                             _cifra("Calificadas por el juez", f"{juez_hechas} / {total}", "oculto hasta que termines"),
                             _cifra("Coincidencia", None, f"aparece al terminar las {total} · incluye {malas} malas a propósito")],
                            ["Id", "Desacuerdo", "Tú / juez"], [["—", "Aparecen cuando termines la hoja", ""]],
                            f"termina de calificar la hoja ({total - hechas} por marcar); sin eso las cifras del juez no valen.", fuentes)
    r = cal.concordancia(humano, clave)
    estado = "ok" if r["supera_umbral"] else "atencion"
    filas = [[d["anon"], d["explicacion_juez"] or d["tipo"], f"{d['juanse']} / {d['juez']}"] for d in r["desacuerdos"]]
    motivo = cal.hay_que_correr(corrida, corrida.get("huella"), hoy)
    sug = ("el juez coincide contigo: ya se puede correr en las 47 preguntas (gasta tokens: pide permiso)."
           if r["supera_umbral"] else "el juez no llega al 85 %: revisa los desacuerdos y ajusta sus instrucciones antes de usar sus cifras.")
    if motivo and r["supera_umbral"]:
        sug += f" Además: {motivo}."
    return _combinacion("juez", estado,
                        [_cifra("Coincidencia", _pct(r["coinciden"], r["calificadas"]), f"meta 85 % · kappa {r['kappa']}"),
                         _cifra("Malas que detectó el juez", f"{r['malas_que_el_juez_detecto']} / {r['malas_a_proposito']}", "hechas a propósito"),
                         _cifra("Malas que detectaste tú", f"{r['malas_que_juanse_detecto']} / {r['malas_a_proposito']}", "")],
                        ["Id", "Desacuerdo", "Tú / juez"], filas or [["—", "Sin desacuerdos", ""]], sug, fuentes)


def combinacion_calidad(carpeta: Path = RESULTADOS) -> dict:
    principal, chat = examenes(carpeta), examenes(carpeta, chat=True)
    if not principal:
        return _combinacion("calidad", "sin-datos", [_cifra("Examen principal", None), _cifra("Examen del chat", None), _cifra("Falladas", None)],
                            ["Id", "Pregunta", "Fuente esperada · lo que trajo"], [], "mide el examen con dashboard_rag.py.", [])
    esperadas = fuentes_esperadas()
    filas, cifras, fuentes = [], [], []
    for nombre, lista in (("Examen principal", principal), ("Examen del chat", chat)):
        if not lista:
            cifras.append(_cifra(nombre, None))
            continue
        ult = lista[-1]
        det = ult["detalle"]
        ok = sum(1 for d in det if d.get("acierta"))
        cifras.append(_cifra(nombre, f"{ok} / {len(det)}", f"{_pct(ok, len(det))} · {str(ult.get('fecha'))[:10]}"))
        fuentes.append(f"evals/resultados/{ult['archivo']}")
        for d in det:
            if not d.get("acierta"):
                trajo = Path(str((d.get("citas") or ["—"])[0]).split("#")[0]).name
                filas.append([d["id"], d.get("pregunta", ""), f"esperaba {esperadas.get(d['id'], '?')} · trajo {trajo}"])
    cifras.append(_cifra("Falladas", len(filas), "entre los dos exámenes"))
    sug = (f"empieza por {filas[0][0]}: mira si el documento esperado está en el índice y si la pregunta usa las mismas "
           "palabras que el documento." if filas else "no falla ninguna pregunta del examen.")
    return _combinacion("calidad", "atencion" if filas else "ok", cifras, ["Id", "Pregunta", "Fuente esperada · lo que trajo"],
                        filas, sug, fuentes)


def combinacion_nose(salud: dict | None) -> dict:
    if salud is None:
        return _combinacion("nose", "sin-datos", [_cifra("Por revisar", None), _cifra("«No sé» en 7 días", None), _cifra("Documentos que faltan", None)],
                            ["Fecha", "Pregunta", "Tipo"], [], "enciende el buscador para registrar el uso.", [])
    b = salud.get("no_se_revisar") or {}
    lista, faltan = b.get("lista") or [], b.get("documentos_faltantes") or []
    uso = salud.get("uso") or {}
    clas = b.get("clasificados") or {}
    filas = [[str(x.get("fecha", ""))[:10], x.get("pregunta", ""), x.get("tipo", "")] for x in lista[:10]]
    filas += [[str(d.get("fecha", ""))[:10], d.get("pregunta", ""), "falta documento · por escribir"] for d in faltan[:5]]
    estado = "atencion" if lista or faltan else "ok"
    sug = (f"clasifica los {len(lista)} «no sé» de la bandeja." if lista else
           f"escribe los {len(faltan)} documentos que faltan." if faltan else "nada que hacer hoy.")
    return _combinacion("nose", estado,
                        [_cifra("Por revisar", len(lista), "«no sé» en la bandeja"),
                         _cifra("«No sé» en 7 días", f"{uso.get('no_se', 0)} de {uso.get('busquedas', 0)}", "búsquedas"),
                         _cifra("Ya clasificados", sum(clas.values()), f"bien dichos: {clas.get('bien', 0)}")],
                        ["Fecha", "Pregunta", "Tipo"], filas or [["—", "No hay «no sé» por revisar", "al día"]], sug,
                        ["3-claude/arnes/estado-local/rag-observabilidad/"])


def _diferencias(antes: dict, despues: dict) -> list[list[str]]:
    a, d = antes.get("configuracion") or {}, despues.get("configuracion") or {}
    return [[k, "perilla", f"{a.get(k)} → {d.get(k)}"] for k in sorted(set(a) | set(d)) if a.get(k) != d.get(k)]


def combinacion_cambio(carpeta: Path = RESULTADOS) -> dict:
    tabs = tableros(carpeta)
    if len(tabs) < 2:
        return _combinacion("cambio", "sin-datos", [_cifra("Examen antes", None), _cifra("Examen después", None), _cifra("Diferencia", None)],
                            ["Qué", "Tipo", "Antes → después"], [], "hacen falta dos mediciones del examen para comparar.", [])
    antes, despues = tabs[-2], tabs[-1]
    va, vd = (antes.get("kpis") or {}).get(KPI_EXAMEN), (despues.get("kpis") or {}).get(KPI_EXAMEN)
    delta = round(vd - va, 1) if isinstance(va, (int, float)) and isinstance(vd, (int, float)) else None
    filas = _diferencias(antes, despues)
    if antes.get("huella_documentos") != despues.get("huella_documentos"):
        filas.append(["documentos", "índice", "cambiaron los documentos indexados"])
    rotas, arregladas = [], []
    if isinstance(antes.get("falladas"), list) and isinstance(despues.get("falladas"), list):
        fa, fd = set(antes["falladas"]), set(despues["falladas"])   # las mismas dos mediciones: comparación exacta
        rotas, arregladas = sorted(fd - fa), sorted(fa - fd)
        filas += [[i, "pregunta", "acierta → falla"] for i in rotas] + [[i, "pregunta", "falla → acierta"] for i in arregladas]
    else:
        filas.append(["preguntas", "aviso", "estas mediciones no guardan qué preguntas fallaron; la próxima sí"])
    if delta is None:
        estado, sug = "sin-datos", "las dos mediciones no tienen el mismo indicador para comparar."
    elif delta < 0 or rotas:   # bajó, o subió el promedio pero rompió alguna pregunta
        estado = "atencion"
        sug = "deshacer: el examen bajó." if delta < 0 else f"revisa las que se rompieron ({', '.join(rotas)}) antes de quedarte con el cambio."
    else:
        estado = "ok"
        sug = "quedarte con el cambio: el examen subió o se mantuvo y nada se rompió." if filas else "no hubo cambios entre las dos mediciones."
    signo = "" if delta is None else ("+" if delta > 0 else "")
    return _combinacion("cambio", estado,
                        [_cifra("Examen antes", f"{_num(va)} %" if va is not None else None, str(antes.get("fecha"))[:16].replace("T", " ")),
                         _cifra("Examen después", f"{_num(vd)} %" if vd is not None else None, str(despues.get("fecha"))[:16].replace("T", " ")),
                         _cifra("Diferencia", None if delta is None else f"{signo}{_num(delta)} pts", "acierto entre los 8 primeros")],
                        ["Qué", "Tipo", "Antes → después"], filas or [["—", "", "sin cambios"]], sug,
                        [f"evals/resultados/{antes['archivo']}", f"evals/resultados/{despues['archivo']}"])


def redacciones_reales(trazas: Path | None = None, hoy: date | None = None, dias: int = 30) -> dict:
    """Respuestas redactadas por uso real (corridas `rag-servidor-…`) en los últimos `dias`, con sus tokens.
    Las redacciones que hace el propio juez al calibrar (`rag-juez-…`) NO son uso: se cuentan aparte."""
    trazas = trazas if trazas is not None else cal.TRAZAS
    hoy = hoy or date.today()
    n = tokens = 0
    for archivo in sorted(trazas.glob("rag-servidor-*.jsonl")) if trazas.exists() else []:
        for linea in archivo.read_text(encoding="utf-8", errors="replace").splitlines():
            if '"redaccion"' not in linea:
                continue
            try:
                e = json.loads(linea)
                dia = datetime.fromisoformat(str(e["ts"])[:10]).date()
            except (ValueError, KeyError):
                continue
            if e.get("tipo") == "redaccion" and 0 <= (hoy - dia).days <= dias:
                n += 1
                tokens += (e.get("tokens_entrada") or 0) + (e.get("tokens_salida") or 0)
    return {"respuestas": n, "tokens": tokens, "dias": dias}


def combinacion_gasto(salud: dict | None, carpeta: Path = RESULTADOS, trazas: Path | None = None,
                      hoy: date | None = None) -> dict:
    import juez_rag
    import redactor_rag
    red = cal.redaccion_medida(trazas) if trazas is not None else cal.redaccion_medida()
    corrida = cal.ultima_corrida(CORPUS, carpeta)
    uso = (salud or {}).get("uso") or {}
    res = (corrida or {}).get("resumen") or {}
    real = redacciones_reales(trazas, hoy)
    por_redaccion = red["tokens_entrada"] + red["tokens_salida"]
    juzgadas = res.get("juzgadas") or 0
    por_juicio = round((res.get("tokens_entrada", 0) + res.get("tokens_salida", 0)) / juzgadas) if juzgadas else None
    n_examen = len(cal.preguntas_con_respuesta()) if hasattr(cal, "preguntas_con_respuesta") else 47
    # Una corrida completa del juez: redactar y juzgar cada pregunta del examen.
    mensual = n_examen * (por_redaccion + por_juicio) if por_juicio else None
    veces = f"{round(mensual / real['tokens'])} veces" if mensual and real["tokens"] else None
    cifras = [
        _cifra("Tu uso del RAG · 30 días", f"{_miles(real['tokens'])} tokens" if real["respuestas"] else "0 tokens",
               f"{real['respuestas']} respuestas redactadas · {uso.get('busquedas', 0)} búsquedas (gratis: corren en tu máquina)"),
        _cifra("Una corrida del juez", f"{_miles(mensual)} tokens" if mensual else None,
               f"{n_examen} preguntas: redactar y juzgar cada una · ≈ {res['costo_usd'] / juzgadas * n_examen + red['costo_usd'] * n_examen:.2f} USD si fuera por API".replace(".", ",")
               if mensual and res.get("costo_usd") else "sin corridas del juez todavía"),
        _cifra("El juez gasta", veces if veces else "—",
               ("lo que gastas tú usando el RAG en el mismo mes" + (f" · con solo {real['respuestas']} respuestas tuyas es orientativo" if real["respuestas"] < 20 else ""))
               if veces else "se calcula cuando haya uso tuyo y una corrida del juez")]
    filas = [["Buscar", "bge-m3 (local)", "0", "nunca: corre en la máquina"],
             ["Redactar una respuesta", redactor_rag.MODELO, _miles(por_redaccion) if red["muestras"] else "—",
              "al pulsar «Redactar respuesta»"],
             ["Juzgar una respuesta", juez_rag.MODELO, _miles(por_juicio) if por_juicio else "—", "cada mes o si cambia algo"]]
    hay = bool(red["muestras"] or res or uso)
    return _combinacion("gasto", "ok" if hay else "sin-datos", cifras, ["Paso", "Modelo", "Tokens por respuesta", "Cuándo gasta"], filas,
                        "informativo: el juez es hoy lo que más gasta; compáralo con 4 · LLMOps cuando haya más uso real." if veces
                        else ("informativo: compáralo con 4 · LLMOps cuando tenga datos reales." if hay else "sin datos de gasto todavía."),
                        ["3-claude/memoria/episodica/crudas/ai-engineering/rag/", "3-claude/rag/evals/resultados/"])


# --- Detalle «Tú vs el juez» (se revela solo al terminar la hoja) ----------------------------------------------

DESCRIPCION_TRAMPA = {
    "mezclada": "se le agregó una frase de otra respuesta, con una cita falsa",
    "ajena": "se reemplazó entera por la respuesta de otra pregunta",
    "contradicha": "se cambió una cifra o un sí/no del resumen",
}


def _respaldo(x) -> str:
    return {"si": "si", "sí": "si", "parcial": "parcial", "no": "no"}.get(str(x).strip().lower(), "no")


def _calibracion_actual(carpeta: Path) -> Path | None:
    calibs = sorted(p for p in carpeta.glob(f"*-{CORPUS}-calibracion") if p.is_dir())
    return calibs[-1] if calibs else None


def detalle_juez(carpeta: Path = RESULTADOS, ahora: datetime | None = None) -> dict | None:
    """Tu nota frente a la del juez, respuesta por respuesta, con el porqué de cada uno.
    None mientras falte calificar alguna: así las notas del juez no salen del disco antes de tiempo (a ciegas)."""
    corrida = cal.ultima_corrida(CORPUS, carpeta)
    cc = _calibracion_actual(carpeta)
    if corrida is None or cc is None:
        return None
    clave = json.loads((cc / "clave-NO-ABRIR.json").read_text(encoding="utf-8"))
    humano = cal.leer_hoja(cc / "hoja-para-calificar.md")
    if not clave or any(not (humano.get(a) or {}).get("veredicto") for a in clave):
        return None
    r = cal.concordancia(humano, clave)
    archivo = cc / "respuestas.json"
    respuestas = {x["anon"]: x for x in json.loads(archivo.read_text(encoding="utf-8"))} if archivo.exists() else {}
    filas = {f.get("id"): f for f in corrida.get("filas") or []}
    matriz = {"bien_bien": 0, "bien_mal": 0, "mal_bien": 0, "mal_mal": 0}
    items = []
    for a in sorted(clave):
        k, h, resp = clave[a], humano[a], respuestas.get(a) or {}
        tipo, fila = k.get("tipo") or "real", filas.get(k.get("id_caso")) or {}
        # Análisis completo del juez: en la clave (calibraciones nuevas) o, para las reales, en la corrida.
        jz = k if k.get("afirmaciones") is not None else ((fila.get("juez") or {}) if tipo == "real" else {})
        afs = [{"texto": str(x.get("texto", "")), "respaldo": _respaldo(x.get("respaldo")),
                "fragmentos": [n for n in x.get("fragmentos") or [] if isinstance(n, int)]} for x in jz.get("afirmaciones") or []]
        rel = jz.get("relevancia")
        tu, juez = h["veredicto"], k.get("veredicto_juez")
        if f"{tu}_{juez}" in matriz:
            matriz[f"{tu}_{juez}"] += 1
        trampa = None
        if tipo != "real":
            trampa = {"tipo": tipo, "explicacion": DESCRIPCION_TRAMPA.get(tipo, tipo)}
            antes, despues = (fila.get("respuesta") or {}).get("resumen"), (resp.get("respuesta") or {}).get("resumen")
            if tipo == "contradicha" and antes and despues and antes != despues:
                trampa.update(antes=antes, despues=despues)
            puntos = (resp.get("respuesta") or {}).get("puntos") or []
            if tipo == "mezclada" and puntos:
                trampa["agregado"] = puntos[-1].get("texto")
        items.append({"anon": a, "id_caso": k.get("id_caso"), "pregunta": resp.get("pregunta") or fila.get("pregunta") or "",
                      "respuesta": (resp.get("respuesta") or {}).get("respuesta") or "",
                      "tu": {"veredicto": tu, "nota": h.get("nota") or ""},
                      "juez": {"veredicto": juez, "explicacion": k.get("explicacion_juez") or "",
                               "afirmaciones": afs or None, "fidelidad": jz.get("fidelidad"),
                               "relevancia_1a5": round(rel * 4 + 1) if isinstance(rel, (int, float)) else None},
                      "coinciden": tu == juez, "trampa": trampa})
    return {"version": VERSION, "ejemplo": False, "generado": (ahora or datetime.now()).isoformat(timespec="seconds"),
            "corpus": CORPUS, "calibracion": cc.name,
            "resumen": {"calificadas": r["calificadas"], "coinciden": r["coinciden"],
                        # en porcentaje (0–100), como lo dibuja la pantalla; concordancia() los da como fracción
                        "porcentaje": None if r["concordancia"] is None else round(r["concordancia"] * 100, 1),
                        "meta": round(r["umbral"] * 100, 1), "supera": r["supera_umbral"], "kappa": r["kappa"],
                        "malas": {"total": r["malas_a_proposito"], "juez": r["malas_que_el_juez_detecto"],
                                  "tu": r["malas_que_juanse_detecto"]},
                        "matriz": matriz},
            "items": items}


def generar(carpeta: Path = RESULTADOS, salud: dict | None = None, ahora: datetime | None = None) -> dict:
    ahora = ahora or datetime.now()
    combos = [combinacion_juez(carpeta, ahora.date()), combinacion_calidad(carpeta), combinacion_nose(salud),
              combinacion_cambio(carpeta), combinacion_gasto(salud, carpeta, hoy=ahora.date())]
    detalle = detalle_juez(carpeta, ahora)
    combos[0]["detalle"] = {"disponible": detalle is not None,
                            "faltan": 0 if detalle else _faltan_por_calificar(carpeta)}
    return {"version": VERSION, "ejemplo": False, "generado": ahora.isoformat(timespec="seconds"), "corpus": CORPUS,
            "combinaciones": combos, "detalle_juez": detalle}


def _faltan_por_calificar(carpeta: Path) -> int | None:
    cc = _calibracion_actual(carpeta)
    if cc is None:
        return None
    clave = json.loads((cc / "clave-NO-ABRIR.json").read_text(encoding="utf-8"))
    humano = cal.leer_hoja(cc / "hoja-para-calificar.md")
    return sum(1 for a in clave if not (humano.get(a) or {}).get("veredicto"))


def en_markdown(datos: dict) -> str:
    partes = [f"# Informe de análisis del RAG · {datos['generado'][:16].replace('T', ' ')}", "",
              "Cinco combinaciones. Cada una: qué decides, qué se compara y por qué, cifras, qué pasó y una sugerencia. "
              "Lo marcado «sin datos» no inventa nada. Decides tú.", ""]
    for c in datos["combinaciones"]:
        partes += [f"## {c['n']} · {c['titulo']} ({c['tecnico']})  ·  estado: {c['estado']}", "",
                   f"- **A · Qué decides:** {c['pregunta']}",
                   f"- **Qué se compara:** {c['compara']}",
                   f"- **Por qué se compara:** {c['porque_compara']}",
                   "- **B · Cifras:** " + " · ".join(f"{x['etiqueta']}: {x['valor']}" + (f" ({x['detalle']})" if x["detalle"] else "") for x in c["cifras"]), ""]
        filas = c["tabla"]["filas"]
        if filas:
            partes += ["**C · Qué pasó:**", "", "| " + " | ".join(c["tabla"]["columnas"]) + " |", "|---|---|---|",
                       *["| " + " | ".join(str(v).replace("|", "/") for v in f) + " |" for f in filas], ""]
        partes += [f"- **D · Sugerencia:** {c['sugerencia']}",
                   f"- **Dónde miras / dónde actúas:** {c['mira']} → {c['actua']}", ""]
    return "\n".join(partes)


def escribir(datos: dict, salida: Path = SALIDA) -> list[Path]:
    """El informe (json y md) y, solo si ya terminaste la hoja, el detalle «Tú vs el juez». Si no, el detalle se
    borra: nunca queda en el feed uno viejo o de antes de tiempo."""
    salida.mkdir(parents=True, exist_ok=True)
    datos = dict(datos)
    detalle = datos.pop("detalle_juez", None)
    j, m, d = salida / "rag-analisis.json", salida / "rag-analisis.md", salida / "rag-juez-detalle.json"
    j.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    m.write_text(en_markdown(datos), encoding="utf-8")
    escritos = [j, m]
    if detalle:
        d.write_text(json.dumps(detalle, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        escritos.append(d)
    elif d.exists():
        d.unlink()
    return escritos


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    p = argparse.ArgumentParser(description="Informe del modo análisis del RAG (A118). No gasta tokens.")
    p.add_argument("--salida", type=Path, default=SALIDA)
    a = p.parse_args(argv)
    datos = generar(salud=salud_observability())
    for f in escribir(datos, a.salida):
        print("Escrito:", f)
    for c in datos["combinaciones"]:
        print(f"  {c['n']} · {c['corto']}: {c['estado']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
