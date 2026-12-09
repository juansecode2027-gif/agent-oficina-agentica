r"""Datos reales del «21 · Dashboard RAG Documentación» (contrato: `2-contrato/dashboard.md` §16).

Código determinístico: NO llama a Claude y no gasta tokens. Corre el examen del buscador en vivo y lee el checklist del
RAG, y escribe `rag-documentacion.json` para los dos alcances en `3-claude/memoria/feed/dashboard/` (Git lo ignora):

  - Pestaña «Indicadores»: los 44 indicadores del RAG de Documentos, leídos del checklist (la fuente de su estado).
  - Pestaña «Resultados del examen»: una fila por pregunta del examen (con respuesta y sin respuesta), calificada por código,
    más una fila vacía «sin calificar» por cada fase que aún no se mide (7, 8 y 10). Nada se inventa (indicadores 67, 69, 75, 76).
  - Pestaña «Golden set»: el examen mismo, sin resultados: preguntas, tema, origen y fuente esperada.

    python -I 3-claude/rag/dashboard_rag.py                     # mide y escribe
    python -I 3-claude/rag/dashboard_rag.py --salida <carpeta>
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from indexador import RAIZ_REPO, Trazas, abrir  # noqa: E402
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
            medidor=medir) -> dict:
    hoy = hoy or date.today()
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
    return {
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
    datos = generar(db=a.db)
    for r in escribir(datos, a.salida):
        print("Escrito", r)
    for k in datos["kpis"]:
        print(f"  {k['etiqueta']}: {k['valor']} {k['unidad']} · {k['detalle']}")
    print(f"  Tabla: {len(datos['bloques']['tabla']['filas'])} filas · Indicadores: {len(datos['bloques']['indicadores'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
