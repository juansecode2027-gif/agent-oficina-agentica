"""Buscador del RAG de la oficina: pasos 6 a 12 de la teoría. Es la herramienta `buscar-conocimiento`.

Uso (desde la raíz del repositorio):
    python -I 3-claude/rag/buscador.py biblioteca-oficina "¿Cuántas vueltas tiene un loop de corrección?"
    python -I 3-claude/rag/buscador.py biblioteca-oficina "permisos del Tester" --oficina frontend-ux -k 3
    python -I 3-claude/rag/buscador.py biblioteca-oficina "células" --incluir-reemplazadas

Qué hace:
  - Busca por texto (FTS5, con BM25) y, si el índice tiene embeddings, también por significado (coseno).
  - Une las dos listas con Reciprocal Rank Fusion y devuelve los k mejores trozos.
  - Si el corpus lo activa, un reordenador local (`reordenador.py`) relee los mejores candidatos junto a la pregunta
    y los reordena antes de quedarse con k. Si falla, se sigue con el orden de la fusión.
  - Cada resultado trae su cita (`archivo#sección`), su tipo, su oficina, su fecha y si está vigente.
  - Por defecto deja fuera las decisiones reemplazadas (tachadas en DECISIONES.md).
  - Si nada supera el umbral, responde «no sé» en vez de inventar. Con reordenador hay una segunda puerta:
    si su mejor nota queda bajo `reorden.umbral_nota`, también «no sé» (el tema se parece, pero nada responde).
  - Cada oficina solo puede buscar en los corpus que la incluyen.
  - Cada búsqueda deja su traza (decisión A37).

No genera la respuesta: devuelve los trozos con su cita para que el agente responda con ellos.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from indexador import DB_RAG, Trazas, abrir, cargar_corpus, embebedor_por_defecto  # noqa: E402
from reordenador import reordenador_por_defecto  # noqa: E402
from guardias import fuera_de_documentos, pide_secreto  # noqa: E402
import consulta_indicadores  # noqa: E402

VACIAS = set("""a al algo ante antes como con contra cual cuales cuando de del desde donde dos el ella ellas ellos en entre
era es esa ese eso esta este esto estos fue ha hace han hasta hay la las le les lo los mas me mi muy no nos o otra otro para
pero por porque que quien se ser si sin sobre son su sus tambien te tiene tienen todo un una uno unos y ya cual cuanto cuantos
cuantas qué cómo cuál cuándo dónde quién cuántos cuántas cuánto hacer debe deben puede pueden""".split())

_cache_vectores: dict[tuple[str, str], tuple] = {}


class SinPermiso(PermissionError):
    pass


CONTRADICCIONES = Path(__file__).resolve().parent / "contradicciones.json"


def avisos_de_contradiccion(corpus: str, resultados: list[dict], archivo: Path | str | None = None) -> list[dict]:
    """Contradicciones pendientes que tocan a los resultados: documento listado y trozo con la clave del tema."""
    ruta = Path(archivo or CONTRADICCIONES)
    try:
        registro = json.loads(ruta.read_text(encoding="utf-8")).get("contradicciones", [])
    except (OSError, ValueError):
        return []
    avisos = []
    for c in registro:
        if c.get("estado") != "pendiente" or c.get("corpus", corpus) != corpus:
            continue
        clave = (c.get("clave") or "").lower()
        tocados = [r["cita"] for r in resultados if r["ruta"] in c.get("documentos", []) and clave in r["texto"].lower()]
        if tocados:
            otros = [d for d in c["documentos"] if not any(t.startswith(d + "#") for t in tocados)]
            avisos.append({"id": c["id"], "tema": c.get("tema", ""), "citas": tocados, "choca_con": otros,
                           "mensaje": f"Contradicción sin resolver ({c['id']}): «{c.get('tema', '')}». "
                                      f"Estos documentos dan datos distintos; confirma cuál manda antes de usar la cifra."})
    return avisos


def _consulta_fts(pregunta: str) -> str | None:
    palabras = [w for w in re.findall(r"\w+", pregunta.lower()) if len(w) > 2 and w not in VACIAS]
    if not palabras:
        return None
    return " OR ".join(f'"{w}"' for w in dict.fromkeys(palabras))


def _vectores(c, corpus: str, db_key: str):
    import numpy as np
    clave = (db_key, corpus)
    filas = c.execute("SELECT trozo_id, vector, modelo FROM vectores WHERE corpus=? ORDER BY trozo_id", (corpus,)).fetchall()
    if not filas:
        return None, None, None
    try:   # el actualizador reemplaza el archivo: con la fecha se nota aunque coincidan la cantidad y el último id
        marca = os.stat(db_key).st_mtime_ns
    except OSError:
        marca = 0
    firma = (len(filas), filas[-1]["trozo_id"], marca)
    if clave in _cache_vectores and _cache_vectores[clave][0] == firma:
        return _cache_vectores[clave][1:]
    ids = np.array([f["trozo_id"] for f in filas])
    M = np.vstack([np.frombuffer(f["vector"], dtype="float16").astype("float32") for f in filas])
    _cache_vectores[clave] = (firma, ids, M, filas[0]["modelo"])
    return ids, M, filas[0]["modelo"]


def buscar(corpus: str | dict, pregunta: str, k: int | None = None, oficina: str | None = None,
           incluir_reemplazadas: bool = False, db=None, embebedor="auto", trazas: Trazas | None = None,
           reordenador="auto", contradicciones: Path | str | None = None) -> dict:
    t0 = time.time()
    cp = cargar_corpus(corpus)
    permitidas = cp.get("oficinas", ["*"])
    if oficina and "*" not in permitidas and oficina not in permitidas:
        raise SinPermiso(f"la oficina {oficina} no puede buscar en el corpus {cp['id']}")
    b = cp.get("busqueda", {})
    k = k or b.get("k", 5)
    n_cand, rrf_k, umbral = b.get("candidatos", 30), b.get("rrf_k", 60), b.get("umbral_coseno", 0.42)
    # Guardias (A107): secretos y datos en vivo nunca están en los documentos; se responde «no sé» sin buscar.
    guardia = fuera_de_documentos(pregunta) if (cp.get("guardias") or {}).get("activo") else None
    # Consulta directa de indicadores (A120): si pide una cifra del catálogo, se responde con el número, sin buscar.
    # Es el enrutador por reglas fijas; los secretos van primero y nunca llegan aquí.
    if (cp.get("indicadores") or {}).get("activo") and not pide_secreto(pregunta):
        try:
            indicador = consulta_indicadores.consultar(pregunta)
        except Exception as e:  # noqa: BLE001 — un catálogo roto no apaga la búsqueda
            sys.stderr.write(f"aviso: la consulta de indicadores falló ({type(e).__name__}); se busca en documentos\n")
            indicador = None
        if indicador:
            salida = {"corpus": cp["id"], "pregunta": pregunta, "modo": "indicador", "reordenado": False, "no_se": False,
                      "motivo": None, "indicador": indicador, "respuesta": indicador["respuesta"], "resultados": [], "avisos": [],
                      "cercanos": [], "tokens": 0, "ms": round((time.time() - t0) * 1000, 1)}
            if trazas is not None:
                trazas.emitir("busqueda", corpus=cp["id"], modo="indicador", reordenado=False, k=k, oficina=oficina, no_se=False,
                              citas=[], puntajes=[], tokens=0, ms=salida["ms"], avisos=[], indicador=indicador["id"],
                              estado=indicador["estado"])
            return salida
    if guardia:
        salida = {"corpus": cp["id"], "pregunta": pregunta, "modo": "guardia", "reordenado": False, "no_se": True,
                  "motivo": guardia, "resultados": [], "avisos": [], "cercanos": [], "tokens": 0, "ms": round((time.time() - t0) * 1000, 1)}
        if trazas is not None:
            trazas.emitir("busqueda", corpus=cp["id"], modo="guardia", reordenado=False, k=k, oficina=oficina, no_se=True,
                          citas=[], puntajes=[], tokens=0, ms=salida["ms"], avisos=[])
        return salida
    t_buscar = time.perf_counter()
    c = abrir(db)
    filtro_vigente = "" if incluir_reemplazadas else " AND t.vigente=1"
    # Permisos por fragmento: una oficina ve los documentos generales (sin oficina) y los de su piso; las de
    # `ven_todo` y las búsquedas sin oficina (Juanse) ven todo. El filtro va en SQL: lo prohibido nunca es candidato.
    acceso = cp.get("acceso") or {}
    params_acceso: tuple = ()
    if oficina and acceso.get("por_oficina") and oficina not in acceso.get("ven_todo", []):
        filtro_vigente += " AND (t.oficina IS NULL OR t.oficina=?)"
        params_acceso = (oficina,)

    # --- búsqueda por texto
    ranking_texto: list[int] = []
    q = _consulta_fts(pregunta)
    if q:
        ranking_texto = [r["id"] for r in c.execute(
            f"SELECT t.id FROM trozos_fts JOIN trozos t ON t.id=trozos_fts.rowid WHERE trozos_fts MATCH ? AND t.corpus=?{filtro_vigente} "
            "ORDER BY bm25(trozos_fts, 1.0, 0.6) LIMIT ?", (q, cp["id"], *params_acceso, n_cand))]

    # --- búsqueda por significado
    ranking_vec: list[int] = []
    mejor_coseno = None
    ids, M, modelo = _vectores(c, cp["id"], str(db or DB_RAG))
    emb = None
    if ids is not None:
        emb = embebedor_por_defecto(cp) if embebedor == "auto" else embebedor
        if emb is not None and emb.modelo != modelo:
            emb = None  # el índice se hizo con otro modelo: no se mezclan
    if emb is not None:
        import numpy as np
        qv = emb.vectorizar([pregunta])[0]
        sims = M @ qv
        validos = set(r["id"] for r in c.execute(f"SELECT t.id FROM trozos t WHERE t.corpus=?{filtro_vigente}", (cp["id"], *params_acceso)))
        orden = [i for i in np.argsort(-sims) if int(ids[i]) in validos][:n_cand]
        ranking_vec = [int(ids[i]) for i in orden]
        mejor_coseno = float(sims[orden[0]]) if orden else None
        coseno_de = {int(ids[i]): float(sims[i]) for i in orden}
    else:
        coseno_de = {}

    # --- fusión (Reciprocal Rank Fusion)
    puntaje: dict[int, float] = {}
    for lista in (ranking_texto, ranking_vec):
        for pos, tid in enumerate(lista):
            puntaje[tid] = puntaje.get(tid, 0.0) + 1.0 / (rrf_k + pos + 1)
    ordenados = sorted(puntaje, key=lambda t: -puntaje[t])

    ms_buscar = round((time.perf_counter() - t_buscar) * 1000, 1)
    ms_reordenar = None
    no_se, motivo = False, ""
    if not ordenados:
        no_se, motivo = True, "ningún trozo coincide con la pregunta"
    elif emb is not None and (mejor_coseno or 0) < umbral:  # con embeddings manda el significado: el OR de texto casi siempre encuentra algo
        no_se, motivo = True, f"el trozo más parecido tiene coseno {mejor_coseno:.2f}, bajo el umbral {umbral}"
    resultados = []
    # Con «no sé», lo más cercano que se encontró, para la bandeja de revisión (A109): cita y por qué no alcanzó.
    cercanos: list[dict] = []
    if no_se and ranking_vec:
        tops = ranking_vec[:3]
        fil = {r["id"]: r for r in c.execute(
            f"SELECT t.id, t.seccion, t.decision, d.ruta FROM trozos t JOIN documentos d ON d.id=t.documento_id WHERE t.id IN ({','.join('?' * len(tops))})", tops)}
        cercanos = [{"cita": f"{fil[x]['ruta']}#{fil[x]['decision'] or fil[x]['seccion']}", "dato": f"coseno {coseno_de[x]:.2f}"}
                    for x in tops if x in fil]
    copias: dict[int, list[str]] = {}
    nota_de: dict[int, float] = {}
    reordenado = False
    if not no_se:
        reo = reordenador_por_defecto(cp) if reordenador == "auto" else reordenador
        n_reorden = max(k, (cp.get("reorden") or {}).get("candidatos", 30))
        amplios = ordenados[:max(3 * k, n_reorden)]
        filas = {r["id"]: r for r in c.execute(
            f"SELECT t.*, d.ruta, d.titulo FROM trozos t JOIN documentos d ON d.id=t.documento_id WHERE t.id IN ({','.join('?' * len(amplios))})", amplios)}
        # Un mismo texto no ocupa dos puestos: queda el mejor colocado y se anotan las citas de sus copias.
        primero: dict[str, int] = {}
        unicos: list[int] = []
        for t in amplios:
            igual = " ".join(filas[t]["texto"].split())
            if igual in primero:
                copias.setdefault(primero[igual], []).append(f"{filas[t]['ruta']}#{filas[t]['seccion']}")
            else:
                primero[igual] = t
                unicos.append(t)
        elegidos = unicos[:k]
        if reo is not None:
            candidatos = unicos[:n_reorden]
            t_reo = time.perf_counter()
            try:
                notas = reo.puntuar(pregunta, [f"{filas[t]['titulo']} › {filas[t]['seccion']}\n{filas[t]['texto']}" for t in candidatos])
                ms_reordenar = round((time.perf_counter() - t_reo) * 1000, 1)
                nota_de = dict(zip(candidatos, notas))
                # Mezcla de órdenes (perilla reorden.peso_busqueda, 0 a 1): 0 = manda solo el reordenador (como antes);
                # con más peso, el puesto que traía la búsqueda también cuenta y el reordenador no puede hundir un
                # resultado que ya venía arriba. Fusión por posiciones (RRF ponderada), con el mismo rrf_k.
                peso = float((cp.get("reorden") or {}).get("peso_busqueda", 0) or 0)
                if peso > 0:
                    puesto_reo = {t: i for i, t in enumerate(sorted(candidatos, key=lambda t: -nota_de[t]))}
                    mezcla = {t: (1 - peso) / (rrf_k + puesto_reo[t] + 1) + peso / (rrf_k + i + 1) for i, t in enumerate(candidatos)}
                    elegidos = sorted(candidatos, key=lambda t: -mezcla[t])[:k]
                else:
                    elegidos = sorted(candidatos, key=lambda t: -nota_de[t])[:k]   # a igual nota, queda el orden de la fusión
                reordenado = True
                # Segunda puerta del «no sé»: el coseno mide el tema; el reordenador lee pregunta y trozo juntos y
                # dice si alguno la responde. Si ni el mejor llega a la nota mínima, no hay respuesta en los documentos.
                umbral_nota = (cp.get("reorden") or {}).get("umbral_nota")
                mejor_nota = max(notas) if notas else None
                if umbral_nota is not None and mejor_nota is not None and mejor_nota < umbral_nota:
                    cercanos = [{"cita": f"{filas[x]['ruta']}#{filas[x]['decision'] or filas[x]['seccion']}", "dato": f"nota {nota_de[x]:.2f}"}
                                for x in sorted(candidatos, key=lambda x: -nota_de[x])[:3]]
                    no_se, elegidos = True, []
                    motivo = f"ningún trozo responde la pregunta según el reordenador (mejor nota {mejor_nota:.3f}, bajo {umbral_nota})"
            except Exception as e:  # noqa: BLE001 — sin reordenador se sigue buscando
                sys.stderr.write(f"aviso: no se pudo reordenar ({type(e).__name__}); se usa el orden de la búsqueda\n")
        for tid in elegidos:
            r = filas[tid]
            ancla = r["decision"] or r["seccion"]
            resultados.append({
                "cita": f"{r['ruta']}#{ancla}", "ruta": r["ruta"], "seccion": r["seccion"], "texto": r["texto"],
                "tipo": r["tipo"], "oficina": r["oficina"], "vigente": bool(r["vigente"]), "fecha": r["fecha"],
                "puntaje": round(puntaje[tid], 4), "coseno": round(coseno_de[tid], 3) if tid in coseno_de else None,
                "reorden": round(nota_de[tid], 4) if tid in nota_de else None,
                "tambien_en": copias.get(tid, []),
                "por": "ambos" if tid in ranking_texto and tid in ranking_vec else ("texto" if tid in ranking_texto else "significado"),
            })
    c.close()
    avisos = avisos_de_contradiccion(cp["id"], resultados, contradicciones)
    salida = {"corpus": cp["id"], "pregunta": pregunta, "modo": "mixto" if emb is not None else "texto", "reordenado": reordenado,
              "no_se": no_se, "motivo": motivo, "resultados": resultados, "avisos": avisos, "cercanos": cercanos,
              "tokens": sum(max(1, len(r["texto"]) // 4) for r in resultados), "ms": round((time.time() - t0) * 1000, 1),
              # Tiempo de cada paso (trazas en el dashboard): buscar = texto + significado + fusión; reordenar, si hubo.
              "pasos": {"buscar": ms_buscar, "reordenar": ms_reordenar}}
    if trazas is not None:
        trazas.emitir("busqueda", corpus=cp["id"], modo=salida["modo"], reordenado=reordenado, k=k, oficina=oficina, no_se=no_se,
                      citas=[r["cita"] for r in resultados], puntajes=[r["puntaje"] for r in resultados],
                      tokens=salida["tokens"], ms=salida["ms"], avisos=[a["id"] for a in avisos], pasos=salida["pasos"])
    return salida


def main(argv=None) -> int:
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("corpus")
    ap.add_argument("pregunta")
    ap.add_argument("-k", type=int)
    ap.add_argument("--oficina")
    ap.add_argument("--incluir-reemplazadas", action="store_true")
    ap.add_argument("--db")
    ap.add_argument("--json", action="store_true", help="salida completa en JSON")
    a = ap.parse_args(argv)
    tr = Trazas(f"rag-buscar-{datetime.now():%Y%m%d-%H%M%S%f}", "ai-engineering", "rag")
    try:
        r = buscar(a.corpus, a.pregunta, a.k, a.oficina, a.incluir_reemplazadas, a.db, trazas=tr)
    finally:
        tr.cerrar()
    if a.json:
        print(json.dumps(r, ensure_ascii=False, indent=2)); return 0
    print(f"Modo: {r['modo']} · {r['ms']} ms · {r['tokens']} tokens devueltos")
    if r["modo"] == "indicador":
        print(r["respuesta"]); return 0
    if r["no_se"]:
        print(f"No sé: {r['motivo']}"); return 0
    for av in r["avisos"]:
        print(f"⚠ {av['mensaje']} Choca con: {', '.join(av['choca_con']) or '—'}")
    for i, x in enumerate(r["resultados"], 1):
        estado = "" if x["vigente"] else " [REEMPLAZADA]"
        print(f"\n{i}. {x['cita']}{estado}  (por {x['por']}, puntaje {x['puntaje']})")
        print("   " + x["texto"][:300].replace("\n", " ") + ("…" if len(x["texto"]) > 300 else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
