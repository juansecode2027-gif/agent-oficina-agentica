"""Indicadores del RAG de la oficina: paso 14 de la teoría (evaluar y cerrar el ciclo).

Uso (desde la raíz del repositorio):
    python -I 3-claude/rag/indicadores.py biblioteca-oficina            # mide con el golden set y guarda el resultado
    python -I 3-claude/rag/indicadores.py biblioteca-oficina --texto    # fuerza solo búsqueda de texto, para comparar

Mide, con las preguntas de `evals/golden-<corpus>.json`:
  Grupo A · recuperación: Hit Rate@k, MRR, Context Precision y Context Recall (por fuentes esperadas).
  Grupo C · operación: latencia p50/p95, tokens devueltos por consulta, error rate y el ahorro frente a «leer los
           archivos completos» (la prueba de valor: si el RAG no gana, se quita).
  Grupos B (generación: fidelidad, citas, «no sé») y D (usuarios) necesitan el ejecutor real y un juez: quedan
  marcados como pendientes, no se inventan.

Guarda cada medición en `evals/resultados/<fecha>-<corpus>-<modo>.json` para comparar versiones (una perilla por ciclo).
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from buscador import buscar  # noqa: E402
from indexador import RAIZ_REPO, Trazas, abrir  # noqa: E402

CARPETA_EVALS = Path(__file__).resolve().parent / "evals"
UMBRAL_HIT, UMBRAL_AHORRO = 0.8, 0.8  # la prueba de valor: acierta 8 de cada 10 y gasta al menos 80 % menos


def _pct(valores: list[float], p: int) -> float:
    if not valores:
        return 0.0
    v = sorted(valores)
    return v[max(0, math.ceil(p / 100 * len(v)) - 1)]


def _acierta(resultado: dict, fuente: dict) -> bool:
    clave = fuente["contiene"].lower()
    return resultado["ruta"] == fuente["archivo"] and (clave in resultado["texto"].lower() or clave in resultado["seccion"].lower())


def medir_rechazo(corpus: str, archivo: Path, k: int = 5, db=None, embebedor="auto", trazas: Trazas | None = None) -> dict:
    """Preguntas sin respuesta en los documentos: acierta si el buscador dice «no sé»."""
    g = json.loads(Path(archivo).read_text(encoding="utf-8"))
    detalle = []
    for q in g["preguntas"]:
        r = buscar(corpus, q["pregunta"], k=k, db=db, embebedor=embebedor, trazas=trazas)
        # Una respuesta de indicador (A120) tampoco usa documentos: no trae fragmentos falsos, así que cuenta como bien rechazada.
        detalle.append({"id": q["id"], "pregunta": q["pregunta"], "tipo": q.get("tipo"),
                        "no_se": bool(r["no_se"] or r.get("modo") == "indicador")})
    n = len(detalle) or 1
    por_tipo = {}
    for t in sorted({d["tipo"] for d in detalle if d["tipo"]}):
        grupo = [d for d in detalle if d["tipo"] == t]
        por_tipo[t] = round(sum(d["no_se"] for d in grupo) / len(grupo), 3)
    return {"preguntas": len(detalle), "tasa_rechazo": round(sum(d["no_se"] for d in detalle) / n, 3),
            "meta": g.get("meta_rechazo"), "por_tipo": por_tipo,
            "no_rechazadas": [d["pregunta"] for d in detalle if not d["no_se"]]}


def medir(corpus: str, golden: Path | None = None, k: int = 5, db=None, embebedor="auto", raiz: Path = RAIZ_REPO,
          trazas: Trazas | None = None, sin_respuesta: Path | None = None) -> dict:
    """sin_respuesta: examen de preguntas sin respuesta. Por defecto, golden-<corpus>-sin-respuesta.json si existe
    y se mide el examen principal (no cuando se pasa otro golden)."""
    if sin_respuesta is None and golden is None:
        defecto = CARPETA_EVALS / f"golden-{corpus}-sin-respuesta.json"
        sin_respuesta = defecto if defecto.exists() else None
    g = json.loads(Path(golden or CARPETA_EVALS / f"golden-{corpus}.json").read_text(encoding="utf-8"))
    c = abrir(db)
    tokens_archivo = {r["ruta"]: r["t"] for r in c.execute("SELECT d.ruta, SUM(t.tokens) t FROM trozos t JOIN documentos d ON d.id=t.documento_id WHERE t.corpus=? GROUP BY d.ruta", (corpus,))}
    c.close()
    filas, latencias, tokens, errores = [], [], [], 0
    modo = None
    for q in g["preguntas"]:
        try:
            r = buscar(corpus, q["pregunta"], k=k, db=db, embebedor=embebedor, incluir_reemplazadas=False, trazas=trazas)
        except Exception as e:  # noqa: BLE001 - se cuenta como error y se sigue
            errores += 1
            filas.append({"id": q["id"], "error": str(e)}); continue
        modo = r["modo"]
        res = r["resultados"]
        archivos_esperados = {f["archivo"] for f in q["fuentes"]}
        rango = next((i + 1 for i, x in enumerate(res) if any(_acierta(x, f) for f in q["fuentes"])), None)
        relevantes = sum(1 for x in res if x["ruta"] in archivos_esperados)
        cubiertas = sum(1 for f in q["fuentes"] if any(_acierta(x, f) for x in res))
        base = sum(tokens_archivo.get(a, 0) for a in archivos_esperados)  # leer los archivos completos
        latencias.append(r["ms"]); tokens.append(r["tokens"])
        filas.append({"id": q["id"], "pregunta": q["pregunta"], "acierta": rango is not None, "rango": rango,
                      "precision": round(relevantes / len(res), 3) if res else 0.0, "recall": round(cubiertas / len(q["fuentes"]), 3),
                      "tokens": r["tokens"], "tokens_leyendo_archivos": base, "no_se": r["no_se"], "citas": [x["cita"] for x in res]})
    validas = [f for f in filas if "error" not in f]
    n = len(validas) or 1
    hit = sum(f["acierta"] for f in validas) / n
    mrr = sum((1 / f["rango"]) if f["rango"] else 0 for f in validas) / n
    t_rag = sum(f["tokens"] for f in validas)
    t_base = sum(f["tokens_leyendo_archivos"] for f in validas) or 1
    ahorro = 1 - t_rag / t_base
    informe = {
        "corpus": corpus, "fecha": datetime.now().isoformat(timespec="seconds"), "modo": modo, "k": k, "preguntas": len(filas),
        "A_recuperacion": {"hit_rate_at_k": round(hit, 3), "mrr": round(mrr, 3),
                           "context_precision": round(sum(f["precision"] for f in validas) / n, 3),
                           "context_recall": round(sum(f["recall"] for f in validas) / n, 3)},
        "B_generacion": "pendiente: necesita el ejecutor real y un juez (fidelidad, exactitud, citas, «no sé»)",
        "C_operacion": {"latencia_p50_ms": _pct(latencias, 50), "latencia_p95_ms": _pct(latencias, 95),
                        "tokens_por_consulta": round(t_rag / n, 1), "tokens_leyendo_archivos_por_consulta": round(t_base / n, 1),
                        "ahorro_de_tokens": round(ahorro, 3), "error_rate": round(errores / max(1, len(filas)), 3)},
        "D_usuarios": "pendiente: necesita uso real (feedback y escalaciones)",
        "prueba_de_valor": {"pasa": hit >= UMBRAL_HIT and ahorro >= UMBRAL_AHORRO,
                            "regla": f"hit rate ≥ {UMBRAL_HIT} y ahorro de tokens ≥ {UMBRAL_AHORRO:.0%} frente a leer los archivos completos"},
        "detalle": filas,
    }
    if sin_respuesta:
        rechazo = medir_rechazo(corpus, sin_respuesta, k=k, db=db, embebedor=embebedor, trazas=trazas)
        # el otro lado de la balanza: preguntas que sí tienen respuesta y aun así salieron con «no sé»
        rechazo["falsos_no_se"] = sum(1 for f in validas if f["no_se"])
        informe["rechazo"] = rechazo
    return informe


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("corpus")
    ap.add_argument("-k", type=int, default=5)
    ap.add_argument("--texto", action="store_true", help="solo búsqueda de texto")
    ap.add_argument("--db")
    a = ap.parse_args(argv)
    tr = Trazas(f"rag-evals-{a.corpus}-{datetime.now():%Y%m%d-%H%M%S%f}", "ai-engineering", "rag")
    try:
        inf = medir(a.corpus, k=a.k, db=a.db, embebedor=None if a.texto else "auto", trazas=tr)
        tr.emitir("evaluacion_terminada", corpus=a.corpus, modo=inf["modo"], **inf["A_recuperacion"],
                  ahorro=inf["C_operacion"]["ahorro_de_tokens"], pasa=inf["prueba_de_valor"]["pasa"])
    finally:
        tr.cerrar()
    destino = CARPETA_EVALS / "resultados" / f"{datetime.now():%Y-%m-%d-%H%M}-{a.corpus}-{inf['modo']}.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(inf, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in inf.items() if k != "detalle"}, ensure_ascii=False, indent=2))
    fallan = [f for f in inf["detalle"] if not f.get("acierta")]
    if fallan:
        print("\nPreguntas sin acierto:")
        for f in fallan:
            print(f"  {f['id']}  {f.get('pregunta', f.get('error'))}")
    print(f"\nGuardado en {destino.relative_to(RAIZ_REPO)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
