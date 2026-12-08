"""Indexador del RAG de la oficina: pasos 2 a 5 de la teoría (cargar, trocear, embeddings, guardar en el índice).

Uso (desde la raíz del repositorio):
    python -I 3-claude/rag/indexador.py biblioteca-oficina                  # incremental, con embeddings si hay modelo
    python -I 3-claude/rag/indexador.py biblioteca-oficina --sin-embeddings # solo búsqueda de texto (FTS5)
    python -I 3-claude/rag/indexador.py biblioteca-oficina --completo       # reindexa todo

Qué hace:
  - Carga solo `.md` del corpus (ver `corpus/<id>.json`), nunca HTML, `.env`, trazas ni `1-gemini/`.
  - Trocea por sección (encabezados), sin cortar tablas ni bloques de código, con un tamaño máximo.
  - Guarda metadatos por trozo: ruta, sección, tipo, oficina, fecha y si está vigente (en DECISIONES.md, una fila
    tachada con ~~ cuenta como reemplazada).
  - Calcula embeddings con un modelo LOCAL (los datos no salen de la máquina) y los guarda en `3-claude/db/rag.sqlite`.
  - Es incremental: solo reprocesa los archivos cuya huella cambió.
  - Deja su traza (decisión A37): un evento al terminar, en `memoria/episodica/crudas/ai-engineering/rag/`.

No llama a Claude. El índice se puede borrar y reconstruir en cualquier momento.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sqlite3
import sys
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
RAIZ_REPO = RAIZ_CLAUDE.parent
CARPETA_CORPUS = Path(__file__).resolve().parent / "corpus"
DB_RAG = RAIZ_CLAUDE / "db" / "rag.sqlite"
VERSION_TROCEADOR = "3"  # 3: sin anclas <a id>, <br> como separador, solape sin filas de tabla, secciones cortas juntas

sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))
from trazas import Trazas, tapar_secretos  # noqa: E402


# ---------------------------------------------------------------- corpus y rutas
def cargar_corpus(corpus: str | dict, carpeta: Path = CARPETA_CORPUS) -> dict:
    if isinstance(corpus, dict):
        return corpus
    return json.loads((Path(carpeta) / f"{corpus}.json").read_text(encoding="utf-8"))


def _regex(patron: str) -> re.Pattern:
    i, out = 0, ""
    while i < len(patron):
        if patron.startswith("**/", i):
            out += "(?:.*/)?"; i += 3
        elif patron.startswith("**", i):
            out += ".*"; i += 2
        elif patron[i] == "*":
            out += "[^/]*"; i += 1
        elif patron[i] == "?":
            out += "[^/]"; i += 1
        else:
            out += re.escape(patron[i]); i += 1
    return re.compile(out + r"\Z")


def coincide(ruta: str, patrones: list[str]) -> bool:
    return any(_regex(p).match(ruta) for p in patrones)


def archivos_del_corpus(corpus: dict, raiz: Path = RAIZ_REPO) -> list[str]:
    """Rutas relativas (con /) de los .md que entran al corpus."""
    raiz = Path(raiz)
    rutas = set()
    for f in raiz.rglob("*.md"):
        rel = f.relative_to(raiz).as_posix()
        if rel.startswith(".git/") or "/node_modules/" in rel:
            continue
        if coincide(rel, corpus["incluye"]) and not coincide(rel, corpus.get("excluye", [])):
            rutas.add(rel)
    return sorted(rutas)


# ---------------------------------------------------------------- clasificación
def tipo_y_oficina(ruta: str) -> tuple[str, str | None]:
    m = re.match(r"3-claude/departamentos/([^/]+)/(.+)$", ruta)
    if m and not m.group(1).startswith("_"):
        resto = m.group(2)
        tipo = ("ficha" if resto.startswith("agentes/") else "orquestacion" if resto.startswith("orquestaciones/")
                else "regla" if resto.endswith("reglas.md") else "piso")
        return tipo, m.group(1)
    if ruta == "DECISIONES.md":
        return "decision", None
    if ruta == "CLAUDE.md":
        return "regla-proyecto", None
    if ruta.startswith("Documentación/Planeación"):
        return "planeacion", None
    if ruta.startswith("Documentación/"):
        return "teoria", None
    if ruta.endswith("LEEME.md") or ruta == "ESTRUCTURA.md":
        return "mapa", None
    return "otro", None


# ---------------------------------------------------------------- troceado
_ENC = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
_FILA_DECISION = re.compile(r"^\|\s*([ARP]\d+)\s*\|")
_FECHA = re.compile(r"\b(20\d\d-\d\d-\d\d)\b")


def _bloques(lineas: list[str]) -> list[str]:
    """Agrupa líneas en bloques que no se cortan: párrafos, tablas completas y bloques de código."""
    bloques, actual, en_codigo, en_tabla = [], [], False, False
    for ln in lineas:
        if ln.strip().startswith("```"):
            actual.append(ln); en_codigo = not en_codigo
            if not en_codigo:
                bloques.append("\n".join(actual)); actual = []
            continue
        if en_codigo:
            actual.append(ln); continue
        es_tabla = ln.lstrip().startswith("|")
        if not ln.strip():
            if actual:
                bloques.append("\n".join(actual)); actual = []
            en_tabla = False
            continue
        if actual and es_tabla != en_tabla:
            bloques.append("\n".join(actual)); actual = []
        en_tabla = es_tabla
        actual.append(ln)
    if actual:
        bloques.append("\n".join(actual))
    return [b for b in bloques if b.strip()]


def _partir_bloque(bloque: str, maximo: int) -> list[str]:
    if len(bloque) <= maximo:
        return [bloque]
    lineas = bloque.split("\n")
    cabecera = lineas[:2] if lineas[0].lstrip().startswith("|") and len(lineas) > 2 and set(lineas[1].replace("|", "").strip()) <= set("-: ") else []
    cuerpo = lineas[len(cabecera):]
    partes, actual = [], list(cabecera)
    for ln in cuerpo:
        if len("\n".join(actual + [ln])) > maximo and len(actual) > len(cabecera):
            partes.append("\n".join(actual)); actual = list(cabecera)
        actual.append(ln)
    if len(actual) > len(cabecera):
        partes.append("\n".join(actual))
    salida = []
    for p in partes:  # una sola línea gigante: se corta por frases
        while len(p) > maximo * 1.5:
            corte = p.rfind(". ", 0, maximo)
            corte = corte + 1 if corte > maximo // 3 else maximo
            salida.append(p[:corte]); p = p[corte:].lstrip()
        salida.append(p)
    return salida


# Marca de documento vencido: una línea así entre las primeras del archivo, por ejemplo «> Reemplazado por: otro.md».
_REEMPLAZADO = re.compile(r"(?i)^\s*(?:>\s*)?\*{0,2}reemplazad[oa] por\*{0,2}\s*:\*{0,2}\s*\S")
LINEAS_DE_CABECERA = 12


def reemplazado(texto: str) -> bool:
    """¿El documento dice al principio que otro lo reemplazó? No cuenta dentro de un bloque de código."""
    en_codigo = False
    for ln in texto.splitlines()[:LINEAS_DE_CABECERA]:
        if ln.strip().startswith("```"):
            en_codigo = not en_codigo
        elif not en_codigo and _REEMPLAZADO.match(ln):
            return True
    return False


def _cola(texto: str, largo: int) -> str:
    """El final de un trozo, de unos `largo` caracteres, empezando en una línea o frase completa si se puede."""
    if largo <= 0:
        return ""
    if texto.rstrip().split("\n")[-1].lstrip().startswith("|"):
        return ""  # termina en tabla: repetir un pedazo daría filas cortadas (las tablas ya repiten su cabecera)
    if len(texto) <= largo:
        cola = texto
    else:
        fin = texto[-largo:]
        cola = fin.strip()
        for corte in (chr(10), ". ", " "):
            i = fin.find(corte)
            if 0 <= i < len(fin) - len(corte):
                cola = fin[i + len(corte):].strip()
                break
    lineas = cola.split("\n")
    ultima_tabla = max((i for i, ln in enumerate(lineas) if ln.lstrip().startswith("|")), default=-1)
    return "\n".join(lineas[ultima_tabla + 1:]).strip()


_ANCLA = re.compile(r"^\s*<a\s+(?:id|name)=\"[^\"]*\"\s*>\s*</a>\s*$", re.I)
_BR = re.compile(r"[ \t]*<br\s*/?>[ \t]*", re.I)


def _sin_marcas(lineas: list[str]) -> list[str]:
    """Quita las anclas <a id> sueltas y cambia <br> por un separador; no toca los bloques de código."""
    salida, en_codigo = [], False
    for ln in lineas:
        if ln.strip().startswith("```"):
            en_codigo = not en_codigo
        elif not en_codigo:
            if _ANCLA.match(ln):
                continue
            ln = _BR.sub(" · ", ln)
        salida.append(ln)
    return salida


def _juntar(piezas: list[tuple[str, str]]) -> tuple[str, str]:
    """Une secciones cortas seguidas: la sección común queda como sección y el resto del camino como subtítulo."""
    partes = [s.split(" › ") for s, _ in piezas]
    comun = []
    for nivel in zip(*partes):
        if len(set(nivel)) != 1:
            break
        comun.append(nivel[0])
    textos = []
    for p, (_, txt) in zip(partes, piezas):
        resto = " › ".join(p[len(comun):])
        textos.append(f"**{resto}**\n{txt}" if resto else txt)
    return " › ".join(comun) or piezas[0][0], "\n\n".join(textos)


def trocear(texto: str, ruta: str, maximo: int = 1800, fecha_archivo: str | None = None, solape: int = 0,
            minimo: int = 0) -> list[dict]:
    """Devuelve trozos con su sección, decisión, vigencia y fecha.

    minimo > 0: una sección que cabe entera en menos de `minimo` caracteres no sale sola; se junta con las
    secciones cortas que la siguen (o con el primer trozo de la siguiente, si cabe) para que ningún trozo
    sea una frase suelta sin contexto.
    """
    lineas = _sin_marcas(texto.replace("\r\n", "\n").split("\n"))
    titulo = next((m.group(2) for ln in lineas if (m := _ENC.match(ln)) and len(m.group(1)) == 1), Path(ruta).stem)
    trozos: list[dict] = []
    pila: list[tuple[int, str]] = []
    seccion_lineas: list[str] = []
    en_codigo = False
    cortas: list[tuple[str, str]] = []  # secciones cortas que esperan juntarse

    def ruta_seccion() -> str:
        return " › ".join(t for _, t in pila) or titulo

    def nuevo(sec: str, txt: str) -> dict:
        return {"seccion": sec, "texto": txt, "decision": None, "vigente": 1, "fecha": fecha_archivo}

    def soltar_cortas():
        if cortas:
            trozos.append(nuevo(*_juntar(cortas)))
            cortas.clear()

    def emitir(sec: str, propios: list[str]):
        if not propios:
            return
        if minimo and len(propios) == 1 and len(propios[0]) < minimo:
            if cortas and len(_juntar(cortas + [(sec, propios[0])])[1]) > maximo:
                soltar_cortas()
            cortas.append((sec, propios[0]))
            if len(_juntar(cortas)[1]) >= minimo:
                soltar_cortas()
            return
        if cortas:
            junto = _juntar(cortas + [(sec, propios[0])])
            if len(junto[1]) <= maximo:
                trozos.append(nuevo(*junto)); cortas.clear(); propios = propios[1:]
            else:
                soltar_cortas()
        trozos.extend(nuevo(sec, p) for p in propios)

    def volcar():
        if not seccion_lineas:
            return
        sec = ruta_seccion()
        normales: list[str] = []
        for ln in seccion_lineas:
            m = _FILA_DECISION.match(ln) if ruta == "DECISIONES.md" else None
            if m:
                soltar_cortas()
                celdas = [c.strip() for c in ln.strip().strip("|").split("|")]
                fecha = next((c for c in celdas if _FECHA.fullmatch(c or "")), None) or (_FECHA.search(ln).group(1) if _FECHA.search(ln) else fecha_archivo)
                trozos.append({"seccion": f"{sec} › {m.group(1)}", "texto": ln.strip(), "decision": m.group(1),
                               "vigente": 0 if "~~" in ln else 1, "fecha": fecha})
            else:
                normales.append(ln)
        actual, propios = "", []
        for b in _bloques(normales):
            for parte in _partir_bloque(b, maximo):
                if actual and len(actual) + len(parte) + 2 > maximo:
                    propios.append(actual)
                    # solapamiento: el trozo nuevo repite el final del anterior, solo dentro de la misma sección
                    cola = _cola(actual, solape)
                    actual = f"{cola}\n\n{parte}" if cola else parte
                else:
                    actual = f"{actual}\n\n{parte}" if actual else parte
        if actual.strip():
            propios.append(actual)
        emitir(sec, propios)

    for ln in lineas:
        if ln.strip().startswith("```"):
            en_codigo = not en_codigo
        m = None if en_codigo else _ENC.match(ln)
        if m:
            volcar(); seccion_lineas.clear()
            nivel = len(m.group(1))
            while pila and pila[-1][0] >= nivel:
                pila.pop()
            pila.append((nivel, m.group(2).strip()))
            continue
        seccion_lineas.append(ln)
    volcar()
    soltar_cortas()
    vencido = reemplazado(texto)
    for i, t in enumerate(trozos):
        if vencido:
            t["vigente"] = 0
        t["orden"] = i
        t["texto"] = tapar_secretos(t["texto"])
        t["tokens"] = max(1, len(t["texto"]) // 4)
    return [t for t in trozos if t["texto"].strip()]


# ---------------------------------------------------------------- embeddings
class EmbebedorLocal:
    """Modelo de embeddings local (sentence-transformers). Se carga solo cuando se usa."""

    def __init__(self, modelo: str, revision: str | None = None):
        self.modelo = modelo
        self.revision = revision  # commit exacto del modelo: sin esto, una actualización cambia la búsqueda sin aviso
        self._m = None

    def _cargar(self):
        if self._m is None:
            from sentence_transformers import SentenceTransformer  # import tardío: no es obligatorio
            import torch
            gpu = torch.cuda.is_available()  # en la tarjeta, 16 bits: deja sitio para el reordenador en 4 GB
            self._m = SentenceTransformer(self.modelo, revision=self.revision, device="cuda" if gpu else "cpu",
                                          model_kwargs={"dtype": torch.float16} if gpu else {})
        return self._m

    def vectorizar(self, textos: list[str]):
        import numpy as np
        m = self._cargar()
        v = m.encode(textos, batch_size=8, normalize_embeddings=True, convert_to_numpy=True, show_progress_bar=False)
        return np.asarray(v, dtype="float32")


class EmbebedorFalso:
    """Para pruebas: bolsa de palabras con hash, sin descargar modelos."""

    def __init__(self, dim: int = 256):
        self.modelo, self.dim = f"falso-{dim}", dim

    def vectorizar(self, textos: list[str]):
        import numpy as np
        out = np.zeros((len(textos), self.dim), dtype="float32")
        for i, t in enumerate(textos):
            for w in re.findall(r"\w{3,}", t.lower()):
                out[i, int(hashlib.md5(w.encode()).hexdigest(), 16) % self.dim] += 1.0
        n = np.linalg.norm(out, axis=1, keepdims=True)
        n[n == 0] = 1
        return out / n


_EMBEBEDORES: dict = {}


def embebedor_por_defecto(corpus: dict):
    """El modelo local del corpus, o None si sentence-transformers no está instalado."""
    try:
        import sentence_transformers  # noqa: F401
    except ImportError:
        return None
    conf = corpus.get("embeddings", {})
    modelo, revision = conf.get("modelo", "BAAI/bge-m3"), conf.get("revision")
    if (modelo, revision) not in _EMBEBEDORES:  # el modelo se carga una vez por proceso, no en cada búsqueda
        _EMBEBEDORES[(modelo, revision)] = EmbebedorLocal(modelo, revision)
    return _EMBEBEDORES[(modelo, revision)]


def texto_para_embeber(t: dict, titulo: str) -> str:
    return f"{titulo} › {t['seccion']}\n{t['texto']}"


# ---------------------------------------------------------------- base
ESQUEMA = """
CREATE TABLE IF NOT EXISTS meta(clave TEXT PRIMARY KEY, valor TEXT);
CREATE TABLE IF NOT EXISTS documentos(
  id INTEGER PRIMARY KEY, corpus TEXT NOT NULL, ruta TEXT NOT NULL, huella TEXT NOT NULL,
  titulo TEXT, tipo TEXT, oficina TEXT, fecha TEXT, UNIQUE(corpus, ruta));
CREATE TABLE IF NOT EXISTS trozos(
  id INTEGER PRIMARY KEY, documento_id INTEGER NOT NULL, corpus TEXT NOT NULL, orden INTEGER,
  seccion TEXT, texto TEXT NOT NULL, tokens INTEGER, tipo TEXT, oficina TEXT, vigente INTEGER, decision TEXT, fecha TEXT);
CREATE INDEX IF NOT EXISTS trozos_corpus ON trozos(corpus, vigente);
CREATE VIRTUAL TABLE IF NOT EXISTS trozos_fts USING fts5(
  texto, seccion, content='trozos', content_rowid='id', tokenize='unicode61 remove_diacritics 2');
CREATE TRIGGER IF NOT EXISTS trozos_ai AFTER INSERT ON trozos BEGIN
  INSERT INTO trozos_fts(rowid, texto, seccion) VALUES (new.id, new.texto, new.seccion); END;
CREATE TRIGGER IF NOT EXISTS trozos_ad AFTER DELETE ON trozos BEGIN
  INSERT INTO trozos_fts(trozos_fts, rowid, texto, seccion) VALUES ('delete', old.id, old.texto, old.seccion); END;
CREATE TABLE IF NOT EXISTS vectores(trozo_id INTEGER PRIMARY KEY, corpus TEXT NOT NULL, modelo TEXT NOT NULL, vector BLOB NOT NULL);
"""


def abrir(db: Path | str | None = None) -> sqlite3.Connection:
    ruta = Path(db or DB_RAG)
    ruta.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(ruta)
    c.row_factory = sqlite3.Row
    c.executescript(ESQUEMA)
    return c


def _borrar_documento(c: sqlite3.Connection, doc_id: int) -> None:
    ids = [r["id"] for r in c.execute("SELECT id FROM trozos WHERE documento_id=?", (doc_id,))]
    c.executemany("DELETE FROM vectores WHERE trozo_id=?", [(i,) for i in ids])
    c.execute("DELETE FROM trozos WHERE documento_id=?", (doc_id,))
    c.execute("DELETE FROM documentos WHERE id=?", (doc_id,))


def indexar(corpus: str | dict, embebedor="auto", completo: bool = False, db=None, raiz: Path = RAIZ_REPO,
            trazas_raiz: Path | None = None, con_traza: bool = True) -> dict:
    """Indexa el corpus. embebedor: 'auto' (modelo local si está instalado), None (solo texto) o un objeto con vectorizar()."""
    t0 = time.time()
    cp = cargar_corpus(corpus)
    if not cp.get("activo", True):
        raise RuntimeError(f"el corpus {cp['id']} no está activo: {cp.get('pendiente', '')}")
    emb = embebedor_por_defecto(cp) if embebedor == "auto" else embebedor
    maximo = cp.get("trozo", {}).get("max_caracteres", 1800)
    solape = cp.get("trozo", {}).get("solape", 0)
    minimo = cp.get("trozo", {}).get("minimo", 0)
    c = abrir(db)
    modelo_previo = c.execute("SELECT valor FROM meta WHERE clave=?", (f"modelo:{cp['id']}",)).fetchone()
    if emb is not None and modelo_previo and modelo_previo["valor"] != emb.modelo:
        completo = True  # cambió el modelo: los vectores viejos no sirven
    rutas = archivos_del_corpus(cp, raiz)
    previos = {r["ruta"]: (r["id"], r["huella"]) for r in c.execute("SELECT id, ruta, huella FROM documentos WHERE corpus=?", (cp["id"],))}
    st = {"corpus": cp["id"], "documentos": len(rutas), "nuevos_o_cambiados": 0, "sin_cambio": 0, "borrados": 0,
          "trozos_nuevos": 0, "vectores_nuevos": 0, "modelo": emb.modelo if emb else None}
    pendientes_vec: list[tuple[int, str]] = []
    for rel in rutas:
        f = Path(raiz) / rel
        texto = f.read_text(encoding="utf-8", errors="replace")
        huella = hashlib.sha256((VERSION_TROCEADOR + texto).encode("utf-8")).hexdigest()
        if rel in previos and previos[rel][1] == huella and not completo:
            st["sin_cambio"] += 1
            if emb is not None:  # quizás se indexó antes sin embeddings
                faltan = c.execute("SELECT t.id, t.seccion, t.texto, d.titulo FROM trozos t JOIN documentos d ON d.id=t.documento_id "
                                   "LEFT JOIN vectores v ON v.trozo_id=t.id WHERE t.documento_id=? AND v.trozo_id IS NULL", (previos[rel][0],)).fetchall()
                pendientes_vec += [(r["id"], f"{r['titulo']} › {r['seccion']}\n{r['texto']}") for r in faltan]
            continue
        if rel in previos:
            _borrar_documento(c, previos[rel][0])
        tipo, oficina = tipo_y_oficina(rel)
        fecha = datetime.fromtimestamp(f.stat().st_mtime, timezone.utc).strftime("%Y-%m-%d")
        trozos = trocear(texto, rel, maximo, fecha, solape, minimo)
        titulo = next((m.group(2) for ln in texto.split("\n") if (m := _ENC.match(ln)) and len(m.group(1)) == 1), Path(rel).stem)
        cur = c.execute("INSERT INTO documentos(corpus, ruta, huella, titulo, tipo, oficina, fecha) VALUES (?,?,?,?,?,?,?)",
                        (cp["id"], rel, huella, titulo, tipo, oficina, fecha))
        doc_id = cur.lastrowid
        for t in trozos:
            r = c.execute("INSERT INTO trozos(documento_id, corpus, orden, seccion, texto, tokens, tipo, oficina, vigente, decision, fecha) "
                          "VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                          (doc_id, cp["id"], t["orden"], t["seccion"], t["texto"], t["tokens"], tipo, oficina, t["vigente"], t["decision"], t["fecha"]))
            if emb is not None:
                pendientes_vec.append((r.lastrowid, texto_para_embeber(t, titulo)))
        st["nuevos_o_cambiados"] += 1
        st["trozos_nuevos"] += len(trozos)
    for rel, (doc_id, _) in previos.items():
        if rel not in rutas:
            _borrar_documento(c, doc_id); st["borrados"] += 1
    if emb is not None and pendientes_vec:
        for i in range(0, len(pendientes_vec), 32):
            lote = pendientes_vec[i:i + 32]
            vecs = emb.vectorizar([t for _, t in lote])
            c.executemany("INSERT OR REPLACE INTO vectores(trozo_id, corpus, modelo, vector) VALUES (?,?,?,?)",
                          [(tid, cp["id"], emb.modelo, v.astype("float16").tobytes()) for (tid, _), v in zip(lote, vecs)])
        st["vectores_nuevos"] = len(pendientes_vec)
        c.execute("INSERT OR REPLACE INTO meta(clave, valor) VALUES (?,?)", (f"modelo:{cp['id']}", emb.modelo))
    c.execute("INSERT OR REPLACE INTO meta(clave, valor) VALUES (?,?)", (f"indexado:{cp['id']}", datetime.now(timezone.utc).isoformat(timespec="seconds")))
    c.commit()
    st["trozos_total"] = c.execute("SELECT COUNT(*) FROM trozos WHERE corpus=?", (cp["id"],)).fetchone()[0]
    st["vectores_total"] = c.execute("SELECT COUNT(*) FROM vectores WHERE corpus=?", (cp["id"],)).fetchone()[0]
    st["tokens_total"] = c.execute("SELECT COALESCE(SUM(tokens),0) FROM trozos WHERE corpus=?", (cp["id"],)).fetchone()[0]
    c.close()
    st["segundos"] = round(time.time() - t0, 1)
    if con_traza:
        # el sufijo evita que dos indexaciones en el mismo microsegundo (reloj de Windows) choquen de nombre
        tr = Trazas(f"rag-indexar-{cp['id']}-{datetime.now():%Y%m%d-%H%M%S%f}-{uuid.uuid4().hex[:6]}", "ai-engineering", "rag", trazas_raiz)
        tr.emitir("indexacion_terminada", piso="ai-engineering", orquestacion="rag", **st)
        tr.cerrar()
    return st


def main(argv=None) -> int:
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("corpus")
    ap.add_argument("--sin-embeddings", action="store_true", help="solo búsqueda de texto")
    ap.add_argument("--completo", action="store_true", help="reindexar todo")
    ap.add_argument("--db", help="ruta del índice (por defecto 3-claude/db/rag.sqlite)")
    a = ap.parse_args(argv)
    st = indexar(a.corpus, embebedor=None if a.sin_embeddings else "auto", completo=a.completo, db=a.db)
    print(json.dumps(st, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
