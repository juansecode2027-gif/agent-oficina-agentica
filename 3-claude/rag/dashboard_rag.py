r"""Datos reales del «21 · Dashboard RAG Documentación» (contrato: `2-contrato/dashboard.md` §16).

Código determinístico: NO llama a Claude y no gasta tokens. Corre el examen del buscador en vivo y lee el checklist del
RAG, y escribe `rag-documentacion.json` para los dos alcances en `3-claude/memoria/feed/dashboard/` (Git lo ignora):

  - Pestaña «Indicadores»: los 44 indicadores del RAG de Documentos, leídos del checklist (la fuente de su estado).
  - Pestaña «Resultados del examen»: una fila por pregunta del examen (con respuesta y sin respuesta), calificada por código,
    más una fila vacía «sin calificar» por cada fase que aún no se mide (7, 8 y 10). Nada se inventa (indicadores 67, 69, 75, 76).
  - Pestaña «Configuración del pipeline»: las perillas (hiperparámetros) con las que se midió, su valor anterior, cuándo
    cambiaron y qué pasó con el acierto. Cada corrida deja una medición con fecha en `evals/resultados/<fecha>-<corpus>-tablero.json`
    (solo cifras, perillas y huellas; no las 88 filas) para poder comparar con la anterior.
  - Pestaña «Golden set»: el examen mismo, sin resultados: preguntas, tema, origen y fuente esperada.

    python -I 3-claude/rag/dashboard_rag.py                     # mide y escribe
    python -I 3-claude/rag/dashboard_rag.py --salida <carpeta>
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import date, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from indexador import RAIZ_REPO, VERSION_TROCEADOR, Trazas, abrir, cargar_corpus  # noqa: E402
from indicadores import CARPETA_EVALS, medir  # noqa: E402

CORPUS = "biblioteca-oficina"
SALIDA = RAIZ_REPO / "3-claude" / "memoria" / "feed" / "dashboard"
ALCANCES = ("oficina-ai", "ai-engineering")
CARPETA_CHECKLISTS = RAIZ_REPO / "Documentación" / "Estado de construcción"
TEORIA = "Documentación/RAG/Documentación RAG/dashboard-rag_v2.2_2026-12-08.html"

FAMILIAS = ["Definición y alcance", "Preparar los datos", "Recuperación (búsqueda)", "Generación y respuesta",
            "Seguridad y gobierno", "Evaluación y calidad", "Interfaz y despliegue", "Operación y mejora continua"]
ESTADOS = {"✅": ("cumplido", "Cumplido"), "❌": ("pendiente", "Pendiente"), "🕓": ("puede-esperar", "Puede esperar"),
           "🔒": ("antes-de-cliente", "Antes de un cliente"), "⏸": ("pendiente", "Pendiente"),
           "➖": ("no-aplica", "No aplica")}
METAS = {"acierto-5": 90, "no-se": 90, "fidelidad": 90, "tokens-ahorro": 80}
GLOSARIO = Path(__file__).resolve().parent / "glosario-indicadores-rag.json"
CAMPOS_EXPLICACION = ("termino", "simple", "para_que", "por_que", "mejora")


def explicar(indicadores: list[dict], glosario: Path = GLOSARIO) -> list[dict]:
    """Pone en cada indicador su «explicacion» en palabras simples (o None si el glosario no lo tiene)."""
    textos = json.loads(glosario.read_text(encoding="utf-8"))["indicadores"] if glosario.exists() else {}
    for i in indicadores:
        e = textos.get(str(i["n"]))
        i["explicacion"] = {c: e[c] for c in CAMPOS_EXPLICACION} if e else None
    return indicadores


def checklist_vigente(carpeta: Path = CARPETA_CHECKLISTS) -> Path | None:
    """El checklist del RAG de versión más alta (el nombre trae `_vX.Y_`)."""
    def clave(p: Path):
        m = re.search(r"_v(\d+)\.(\d+)_", p.name)
        return (int(m[1]), int(m[2])) if m else (0, 0)
    candidatos = sorted(carpeta.glob("checklist-rag-del-proyecto_v*.md"), key=clave)
    return candidatos[-1] if candidatos else None


def leer_indicadores(texto: str) -> tuple[list[dict], set[int]]:
    """Las filas «Sí» de la tabla de los 92 indicadores, con su estado. Devuelve también los adelantados."""
    adelantados: set[int] = set()
    m = re.search(r"antes de tiempo \(([^)]*)\)", texto)
    if m:
        adelantados = {int(n) for n in re.findall(r"\d+", m[1].split("N.º", 1)[-1])}
    familia, filas = 0, []
    for linea in texto.splitlines():
        t = re.match(r"###\s+(\d+)\.", linea)
        if t:
            familia = int(t[1]); continue
        c = [x.strip() for x in linea.strip().strip("|").split("|")]
        if len(c) != 7 or not c[0].isdigit() or c[5] != "Sí":
            continue
        simbolo = next((s for s in ESTADOS if c[6].startswith(s)), None)
        estado, etiqueta = ESTADOS.get(simbolo, ("pendiente", "Pendiente"))
        n = int(c[0])
        filas.append({"n": n, "familia": familia, "indicador": c[1], "meta": c[3], "prioridad": c[4].lower(),
                      "estado": estado, "etiqueta": etiqueta, "adelantado": estado == "cumplido" and n in adelantados,
                      "detalle": c[6].lstrip(simbolo or "").strip() if simbolo else c[6]})
    return filas, adelantados


def _fuentes(q: dict) -> str:
    return " · ".join(f["archivo"] for f in q.get("fuentes", []))


def filas_de_tabla(con_respuesta: list[tuple[dict, dict, bool]], sin_respuesta: list[dict], version_indice: str | None) -> list[dict]:
    """Una fila por pregunta. con_respuesta: (pregunta del golden, detalle medido, es del chat real)."""
    filas, i = [], 0
    base = {"tipo_de_campo": "exacto (sí/no)", "tipo_de_calificador": "codigo", "respuesta_modelo": None, "veredicto_juez": None,
            "explicacion_juez": None, "muestra_de_control": False, "coinciden": None, "revision_humana": None,
            "nota_humana": None, "version_indice": version_indice}
    for q, d, chat in con_respuesta:
        i += 1
        ok = bool(d.get("acierta"))
        filas.append({**base, "n_orden": f"6.{i}", "fase_del_pipeline": "6 · Recuperación", "id_caso": q["id"],
                      "pregunta": q["pregunta"], "origen": "chat" if chat else "escrita", "estrato": q.get("categoria"),
                      "campo": "chunk_correcto_en_top_k", "variante": "chunk correcto en top-k",
                      "respuesta_esperada": _fuentes(q), "chunk_esperado": _fuentes(q),
                      "chunks_recuperados": d.get("citas") or None,
                      "veredicto_codigo": "sí" if ok else "no", "veredicto_final": "correcto" if ok else "incorrecto",
                      "donde_fallo": None if ok else "busqueda", "alimenta": "62 Acierto en los 5 primeros"})
    for q in sin_respuesta:
        i += 1
        ok = bool(q["no_se"])
        filas.append({**base, "n_orden": f"6.{i}", "fase_del_pipeline": "6 · Recuperación", "id_caso": q["id"],
                      "pregunta": q["pregunta"], "origen": "escrita", "estrato": "sin respuesta", "campo": "abstencion",
                      "variante": "dice «no sé»", "respuesta_esperada": "«No sé»", "chunk_esperado": None,
                      "chunks_recuperados": None, "veredicto_codigo": "sí" if ok else "no",
                      "veredicto_final": "correcto" if ok else "incorrecto", "donde_fallo": None if ok else "busqueda",
                      "alimenta": "45 «No sé» cuando no hay respuesta"})
    return filas


# Las perillas del buscador: (id, nombre, de dónde se lee, dónde vive, indicador que mueve). La ruta se lee del corpus.
HISTORIAL = CARPETA_EVALS / "resultados"
CORPUS_JSON = "3-claude/rag/corpus/biblioteca-oficina.json"
PERILLAS = [
    ("troceador", "Versión del troceador", None, "3-claude/rag/indexador.py · VERSION_TROCEADOR", "22 Chunking con solapamiento"),
    ("trozo.max_caracteres", "Tamaño máximo del fragmento", ("trozo", "max_caracteres"), CORPUS_JSON, "22 Chunking con solapamiento"),
    ("trozo.solape", "Solape entre fragmentos", ("trozo", "solape"), CORPUS_JSON, "22 Chunking con solapamiento"),
    ("trozo.minimo", "Tamaño mínimo del fragmento", ("trozo", "minimo"), CORPUS_JSON, "22 Chunking con solapamiento"),
    ("embeddings.modelo", "Modelo que convierte el texto en significado", ("embeddings", "modelo"), CORPUS_JSON, "24 Modelo de embeddings"),
    ("busqueda.k", "Fragmentos que se entregan (k)", ("busqueda", "k"), CORPUS_JSON, "62 Acierto en los 5 primeros"),
    ("busqueda.candidatos", "Candidatos antes de reordenar", ("busqueda", "candidatos"), CORPUS_JSON, "62 Acierto en los 5 primeros"),
    ("busqueda.rrf_k", "Mezcla de palabras y significado (RRF)", ("busqueda", "rrf_k"), CORPUS_JSON, "62 Acierto en los 5 primeros"),
    ("busqueda.umbral_coseno", "Umbral de parecido para el «no sé»", ("busqueda", "umbral_coseno"), CORPUS_JSON, "45 «No sé» cuando no hay respuesta"),
    ("reorden.activo", "Reordenador encendido", ("reorden", "activo"), CORPUS_JSON, "41 Aporte del reordenador"),
    ("reorden.modelo", "Modelo del reordenador", ("reorden", "modelo"), CORPUS_JSON, "41 Aporte del reordenador"),
    ("reorden.candidatos", "Candidatos que relee el reordenador", ("reorden", "candidatos"), CORPUS_JSON, "41 Aporte del reordenador"),
    ("reorden.umbral_nota", "Umbral de nota del reordenador (segundo «no sé»)", ("reorden", "umbral_nota"), CORPUS_JSON, "45 «No sé» cuando no hay respuesta"),
    ("reorden.peso_busqueda", "Peso del orden de la búsqueda al reordenar (0 = manda el reordenador)", ("reorden", "peso_busqueda"), CORPUS_JSON, "41 Aporte del reordenador"),
]


UNIDADES = {"trozo.max_caracteres": "caracteres", "trozo.solape": "caracteres", "trozo.minimo": "caracteres",
            "busqueda.k": "fragmentos", "busqueda.candidatos": "fragmentos", "reorden.candidatos": "fragmentos"}


def leer_configuracion(cp: dict) -> dict:
    """El valor de cada perilla hoy. Lo que no está definido sale `None`, nunca un valor inventado."""
    valores = {}
    for id_, _n, ruta, _d, _a in PERILLAS:
        if ruta is None:
            valores[id_] = VERSION_TROCEADOR
            continue
        v = cp
        for clave in ruta:
            v = v.get(clave) if isinstance(v, dict) else None
        valores[id_] = v
    return valores


def huella_de(obj) -> str:
    return hashlib.sha256(json.dumps(obj, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:12]


def huella_documentos(corpus: str, db=None) -> str | None:
    """Una huella de todos los documentos indexados: cambia si cambia cualquiera."""
    c = abrir(db)
    try:
        filas = c.execute("SELECT ruta, huella FROM documentos WHERE corpus=? ORDER BY ruta", (corpus,)).fetchall()
    finally:
        c.close()
    return huella_de([list(f) for f in filas]) if filas else None


def huella_examen(corpus: str, carpeta: Path | None = None) -> str | None:
    """Una huella de los tres archivos del examen (con respuesta, chat y sin respuesta): cambia si cambia una pregunta."""
    carpeta = Path(carpeta or CARPETA_EVALS)
    textos = [(a.name, a.read_text(encoding="utf-8")) for a in (carpeta / f"golden-{corpus}{s}.json" for s in ("", "-chat", "-sin-respuesta"))
              if a.exists()]
    return huella_de(textos) if textos else None


def leer_historial(corpus: str, carpeta: Path = HISTORIAL) -> list[dict]:
    registros = []
    for archivo in sorted(Path(carpeta).glob(f"*-{corpus}-tablero.json")):
        try:
            r = json.loads(archivo.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if isinstance(r, dict) and isinstance(r.get("configuracion"), dict):
            registros.append(r)
    return sorted(registros, key=lambda r: r.get("fecha", ""))


def _delta(antes, despues) -> float | None:
    return round(despues - antes, 1) if antes is not None and despues is not None else None


def tabla_configuracion(valores: dict, huella_docs: str | None, kpis: dict, historial: list[dict], fecha: str) -> dict:
    """Perillas con su valor actual y, si hay historial, el anterior, cuándo cambió y qué pasó con el acierto.

    El efecto solo se atribuye a una perilla cuando fue la única que cambió entre dos mediciones y los documentos
    no cambiaron; si no, dice «no se puede atribuir» y no reparte el crédito."""
    actual = {"fecha": fecha, "configuracion": valores, "huella_documentos": huella_docs, "kpis": kpis}
    cadena = historial + [actual]
    filas = []
    for id_, nombre, _ruta, donde, alimenta in PERILLAS:
        fila = {"id": id_, "perilla": nombre, "valor": valores.get(id_), "unidad": UNIDADES.get(id_), "valor_anterior": None, "cambio_el": None,
                "efecto": None, "alimenta": alimenta, "donde_vive": donde}
        for i in range(len(cadena) - 1, 0, -1):
            antes, ahora = cadena[i - 1], cadena[i]
            if id_ not in antes["configuracion"] or antes["configuracion"][id_] == ahora["configuracion"].get(id_):
                continue
            cambiaron = [q for q in ahora["configuracion"] if q in antes["configuracion"] and antes["configuracion"][q] != ahora["configuracion"][q]]
            docs = antes.get("huella_documentos") != ahora.get("huella_documentos")
            motivo = None
            if len(cambiaron) > 1:
                motivo = f"cambiaron {len(cambiaron)} perillas a la vez"
            elif docs:
                motivo = "cambiaron también los documentos"
            fila.update(valor_anterior=antes["configuracion"][id_], cambio_el=ahora["fecha"][:10],
                        efecto={"acierto_5": _delta(antes["kpis"].get("acierto-5"), ahora["kpis"].get("acierto-5")),
                                "no_se": _delta(antes["kpis"].get("no-se"), ahora["kpis"].get("no-se")),
                                "atribuible": motivo is None, "motivo": motivo})
            break
        filas.append(fila)
    return {"filas": filas, "valores": valores, "huella": huella_de(valores), "huella_documentos": huella_docs,
            "medicion_anterior": historial[-1]["fecha"] if historial else None, "mediciones": len(cadena)}


def guardar_medicion(datos: dict, carpeta: Path = HISTORIAL) -> Path:
    """Deja la medición de esta corrida con fecha: solo cifras, perillas y huellas."""
    c = datos["bloques"]["configuracion"]
    fecha = datos["generado"]
    registro = {"fecha": fecha, "corpus": datos["corpus"], "version_indice": datos.get("version_indice"),
                "configuracion": c["valores"], "huella_configuracion": c["huella"], "huella_documentos": c["huella_documentos"],
                # el examen automático (P61) vuelve a medir si cambia el examen
                "huella_examen": huella_examen(datos["corpus"]),
                "kpis": {k["id"]: k["valor"] for k in datos["kpis"]},
                # qué preguntas fallaron: el modo análisis (A118) compara una medición con la anterior, pregunta por pregunta
                "falladas": sorted(f["id_caso"] for f in (datos["bloques"].get("tabla") or {}).get("filas", [])
                                   if f.get("id_caso") and f.get("veredicto_final") == "incorrecto")}
    destino = Path(carpeta) / f"{fecha.replace(':', '').replace('T', '-')[:17]}-{datos['corpus']}-tablero.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(registro, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return destino


PENDIENTES = [  # fases que todavía no tienen datos por pregunta: se muestran vacías, nunca inventadas
    ("7.1", "7 · Generación", "respuesta_redactada", "codigo", "respuesta redactada guardada por pregunta", "43 Redacción con instrucciones versionadas"),
    ("8.1", "8 · Juez LLM", "fidelidad", "juez", "fidelidad de la respuesta", "67 Fidelidad"),
    ("8.2", "8 · Juez LLM", "relevancia_de_la_respuesta", "juez", "relevancia de la respuesta", "69 Relevancia de la respuesta"),
    ("8.3", "8 · Juez LLM", "alucinacion", "juez", "afirmaciones sin respaldo", "75 Alucinaciones"),
    ("10.1", "10 · Revisión humana", "revision_humana", "humano", "muestra de control", "76 Revisión humana"),
]


def filas_pendientes(version_indice: str | None) -> list[dict]:
    """Una fila vacía («sin calificar») por cada fase que aún no se mide."""
    return [{"n_orden": n, "fase_del_pipeline": fase, "id_caso": None, "pregunta": None, "origen": None, "estrato": "sin medir",
             "campo": campo, "tipo_de_campo": None, "tipo_de_calificador": calificador, "variante": variante,
             "respuesta_esperada": None, "chunk_esperado": None, "chunks_recuperados": None, "version_indice": version_indice,
             "respuesta_modelo": None, "veredicto_codigo": None, "veredicto_juez": None, "explicacion_juez": None,
             "muestra_de_control": False, "coinciden": None, "revision_humana": None, "nota_humana": None,
             "veredicto_final": None, "donde_fallo": None, "alimenta": alimenta}
            for n, fase, campo, calificador, variante, alimenta in PENDIENTES]


def leer_golden(corpus: str, carpeta: Path = CARPETA_EVALS) -> dict:
    """El examen mismo (sin resultados): una fila por pregunta, de los tres archivos golden."""
    filas = []
    for sufijo, origen, tipo in (("", "examen", "con respuesta"), ("-chat", "chat", "con respuesta"), ("-sin-respuesta", "examen", "sin respuesta")):
        archivo = carpeta / f"golden-{corpus}{sufijo}.json"
        if not archivo.exists():
            continue
        for q in json.loads(archivo.read_text(encoding="utf-8"))["preguntas"]:
            filas.append({"id": q["id"], "pregunta": q["pregunta"], "tema": q.get("categoria") or q.get("tipo"), "origen": origen,
                          "tipo": tipo, "fuentes": [f["archivo"] for f in q.get("fuentes", [])]})
    con = sum(1 for f in filas if f["tipo"] == "con respuesta")
    return {"resumen": {"con_respuesta": con, "sin_respuesta": len(filas) - con, "del_chat": sum(1 for f in filas if f["origen"] == "chat"),
                        "reales_de_juanse": None, "meta_con_fuente": 50, "meta_reales": 30},
            "filas": filas}


def _pct(a: int, b: int) -> float | None:
    return round(100 * a / b, 1) if b else None


def generar(corpus: str = CORPUS, *, db=None, embebedor="auto", hoy: date | None = None, ruta_checklist: Path | None = None,
            medidor=medir, historial: Path = HISTORIAL, ahora: datetime | None = None) -> dict:
    hoy = hoy or date.today()
    ahora = ahora or datetime.now()
    tr = Trazas(f"rag-dashboard-{hoy:%Y%m%d}-{id(object()):x}", "ai-engineering", "rag")
    try:
        examenes = [(CARPETA_EVALS / f"golden-{corpus}.json", False), (CARPETA_EVALS / f"golden-{corpus}-chat.json", True)]
        con_respuesta, k5, k8, rechazo, ahorros = [], [], [], None, []
        for archivo, chat in examenes:
            if not archivo.exists():
                continue
            preguntas = {q["id"]: q for q in json.loads(archivo.read_text(encoding="utf-8"))["preguntas"]}
            r5 = medidor(corpus, golden=archivo, k=5, db=db, embebedor=embebedor, trazas=tr)
            r8 = medidor(corpus, golden=archivo, k=8, db=db, embebedor=embebedor, trazas=tr)
            for d in r5["detalle"]:
                if "error" not in d:
                    con_respuesta.append((preguntas[d["id"]], d, chat))
            k5 += [d["acierta"] for d in r5["detalle"] if "error" not in d]
            k8 += [d["acierta"] for d in r8["detalle"] if "error" not in d]
            ahorros.append(r5["C_operacion"])
            if not chat:
                sin = CARPETA_EVALS / f"golden-{corpus}-sin-respuesta.json"
                if sin.exists():
                    from indicadores import medir_rechazo
                    rechazo = medir_rechazo(corpus, sin, k=5, db=db, embebedor=embebedor, trazas=tr)
    finally:
        tr.cerrar()

    g_sin = CARPETA_EVALS / f"golden-{corpus}-sin-respuesta.json"
    sin_lista = []
    if rechazo and g_sin.exists():
        no_rechazadas = set(rechazo["no_rechazadas"])
        sin_lista = [{"id": q["id"], "pregunta": q["pregunta"], "no_se": q["pregunta"] not in no_rechazadas}
                     for q in json.loads(g_sin.read_text(encoding="utf-8"))["preguntas"]]

    c = abrir(db)
    fila = c.execute("SELECT valor FROM meta WHERE clave=?", (f"indexado:{corpus}",)).fetchone()
    c.close()
    version_indice = (fila[0][:16] if fila else None)

    archivo_chk = ruta_checklist or checklist_vigente()
    indicadores, _ = leer_indicadores(archivo_chk.read_text(encoding="utf-8")) if archivo_chk else ([], set())
    explicar(indicadores)
    resumen = {e: 0 for e in ("cumplido", "pendiente", "puede-esperar", "antes-de-cliente", "no-aplica")}
    for i in indicadores:
        resumen[i["estado"]] += 1
    hechos = sum(1 for i in indicadores if i["estado"] == "cumplido" and not i["adelantado"])
    se_necesitan = hechos + sum(1 for i in indicadores if i["estado"] == "pendiente")

    tokens = sum(a["tokens_por_consulta"] for a in ahorros) / len(ahorros) if ahorros else 0
    base = sum(a["tokens_leyendo_archivos_por_consulta"] for a in ahorros) / len(ahorros) if ahorros else 0
    ahorro = _pct(round(base - tokens), round(base)) if base else None
    n_no = len(sin_lista)
    rech = sum(1 for q in sin_lista if q["no_se"])
    kpis = [
        {"id": "cumplidos-hoy", "etiqueta": "Indicadores cumplidos", "valor": _pct(hechos, se_necesitan), "unidad": "%",
         "detalle": f"{hechos} de {se_necesitan} que se necesitan hoy"},
        {"id": "acierto-5", "etiqueta": "Respuesta entre los 5 primeros", "valor": _pct(sum(k5), len(k5)), "unidad": "%",
         "meta": METAS["acierto-5"], "detalle": f"{sum(k5)} de {len(k5)} preguntas"},
        {"id": "acierto-8", "etiqueta": "Respuesta entre los 8 primeros", "valor": _pct(sum(k8), len(k8)), "unidad": "%",
         "detalle": f"{sum(k8)} de {len(k8)} preguntas"},
        {"id": "no-se", "etiqueta": "«No sé» correcto", "valor": _pct(rech, n_no), "unidad": "%", "meta": METAS["no-se"],
         "detalle": f"{rech} de {n_no} preguntas sin respuesta"},
        {"id": "fidelidad", "etiqueta": "Fidelidad de las respuestas redactadas", "valor": None, "unidad": "%",
         "meta": METAS["fidelidad"], "detalle": "sin medir todavía"},
        {"id": "tokens-ahorro", "etiqueta": "Ahorro de tokens frente a leer archivos", "valor": ahorro, "unidad": "%",
         "meta": METAS["tokens-ahorro"], "detalle": f"medido el {hoy.isoformat()}"},
    ]
    valores = leer_configuracion(cargar_corpus(corpus))
    config = tabla_configuracion(valores, huella_documentos(corpus, db), {k["id"]: k["valor"] for k in kpis},
                                 leer_historial(corpus, historial), ahora.isoformat(timespec="seconds"))
    return {
        "generado": ahora.isoformat(timespec="seconds"), "version_indice": version_indice,
        "version": 1, "titulo": "Dashboard RAG Documentación", "numero": 21, "fase": "monitor", "clase": "accionable",
        "pregunta": "¿El buscador de la documentación encuentra lo correcto y responde bien?",
        "estado_datos": "real", "hoy": hoy.isoformat(), "corpus": corpus, "tipo_rag": "Documentos", "kpis": kpis,
        "bloques": {
            "resumen_estados": resumen,
            "familias": [{"id": n + 1, "nombre": nombre} for n, nombre in enumerate(FAMILIAS)],
            "indicadores": indicadores,
            "tabla": {"columnas": COLUMNAS,
                      "filas": filas_de_tabla(con_respuesta, sin_lista, version_indice) + filas_pendientes(version_indice),
                      "filtros": {"tipo_de_calificador": ["codigo", "juez", "humano"],
                                  "veredicto_final": ["correcto", "incorrecto", "sin calificar"],
                                  "donde_fallo": ["busqueda", "datos", "respuesta"]}},
            "configuracion": config,
            "golden": leer_golden(corpus),
            "fuente": {"teoria": TEORIA, "estado": archivo_chk.relative_to(RAIZ_REPO).as_posix() if archivo_chk else None},
        },
    }


COLUMNAS = ["n_orden", "fase_del_pipeline", "id_caso", "pregunta", "origen", "estrato", "campo", "tipo_de_campo",
            "tipo_de_calificador", "variante", "respuesta_esperada", "chunk_esperado", "chunks_recuperados", "version_indice",
            "respuesta_modelo", "veredicto_codigo", "veredicto_juez", "explicacion_juez", "muestra_de_control", "coinciden",
            "revision_humana", "nota_humana", "veredicto_final", "donde_fallo", "alimenta"]


def escribir(datos: dict, salida: Path = SALIDA) -> list[Path]:
    rutas = []
    for alcance in ALCANCES:
        destino = salida / alcance / "rag-documentacion.json"
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        rutas.append(destino)
    return rutas


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--salida", type=Path, default=SALIDA)
    ap.add_argument("--db")
    a = ap.parse_args(argv)
    medir_y_publicar(db=a.db, salida=a.salida)
    return 0


def medir_y_publicar(corpus: str = CORPUS, *, db=None, salida: Path = SALIDA, avisar=print) -> dict:
    """Corre el examen, guarda la medición con fecha, escribe el Dashboard 21 y rehace el informe del modo análisis.
    Lo usan la línea de comandos y el examen automático (P61)."""
    datos = generar(corpus, db=db)
    medicion = guardar_medicion(datos)
    avisar(f"Medición guardada en {medicion.relative_to(RAIZ_REPO)}")
    for r in escribir(datos, salida):
        avisar(f"Escrito {r}")
    for k in datos["kpis"]:
        avisar(f"  {k['etiqueta']}: {k['valor']} {k['unidad']} · {k['detalle']}")
    avisar(f"  Tabla: {len(datos['bloques']['tabla']['filas'])} filas · Indicadores: {len(datos['bloques']['indicadores'])}")
    try:   # el informe del modo análisis (A118) se rehace con cada medición; si falla, la medición ya quedó guardada
        import informe_analisis
        for r in informe_analisis.escribir(informe_analisis.generar(salud=informe_analisis.salud_observability())):
            avisar(f"Escrito {r}")
    except Exception as e:  # noqa: BLE001
        avisar(f"  (no se pudo rehacer el informe del modo análisis: {type(e).__name__})")
    return {"medicion": medicion, "kpis": {k["id"]: k["valor"] for k in datos["kpis"]}}


if __name__ == "__main__":
    sys.exit(main())
