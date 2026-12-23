"""Pruebas del RAG de la oficina, sin descargar modelos (embebedor falso) y sobre un repositorio de mentira."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import buscador  # noqa: E402
import indexador  # noqa: E402
from indexador import EmbebedorFalso, archivos_del_corpus, indexar, trocear, tipo_y_oficina  # noqa: E402
from buscador import SinPermiso, buscar  # noqa: E402
from trazas import Trazas, leer  # noqa: E402

DECISIONES = """# Decisiones

## Decisiones aceptadas

| # | Decisión | Fecha | Notas |
|---|---|---|---|
| A9 | Un departamento se divide en células con cuatro condiciones | 2026-11-03 | |
| A10 | ~~AI Engineering con células y 17 agentes~~ **Ajustada por A31** | 2026-11-03 | |
| A31 | AI Engineering con una sola orquestación y 13 agentes | 2026-11-06 | |
"""
GUIA = """# Guía de loops

## El Loop 3

El Loop 3 es el de los eventos: un aviso despierta al agente y el resultado se aplica en el sistema real.

```python
# esto es un comentario dentro de código, no un encabezado
x = 1
```

## Límites

| Límite | Valor |
|---|---|
| Vueltas | 3 |
| Tokens por llamada | 40.000 |
"""
CORPUS = {"id": "prueba", "activo": True, "oficinas": ["*"], "incluye": ["Documentación/**/*.md", "DECISIONES.md", "3-claude/**/*.md"],
          "excluye": ["1-gemini/**", "**/*.html", "**/_VACIA.md"], "trozo": {"max_caracteres": 400},
          "busqueda": {"k": 3, "candidatos": 10, "rrf_k": 60, "umbral_coseno": 0.2}}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)
        (self.raiz / "Documentación/Loop").mkdir(parents=True)
        (self.raiz / "Documentación/Loop/guia.md").write_text(GUIA, encoding="utf-8")
        (self.raiz / "Documentación/Loop/guia.html").write_text("<p>no entra</p>", encoding="utf-8")
        (self.raiz / "DECISIONES.md").write_text(DECISIONES, encoding="utf-8")
        (self.raiz / "1-gemini").mkdir()
        (self.raiz / "1-gemini/nota.md").write_text("# Gemini\nno entra", encoding="utf-8")
        (self.raiz / "3-claude/departamentos/frontend-ux/agentes").mkdir(parents=True)
        (self.raiz / "3-claude/departamentos/frontend-ux/agentes/tester-frontend.md").write_text(
            "# Tester Frontend\n\n## Qué puede hacer\nEscribir y correr pruebas con Vitest.", encoding="utf-8")
        self.db = self.raiz / "rag.sqlite"
        self.trazas = self.raiz / "episodica"

    def indexar(self, emb=None, **kw):
        return indexar(CORPUS, embebedor=emb, db=self.db, raiz=self.raiz, trazas_raiz=self.trazas, **kw)


class Troceado(unittest.TestCase):
    def test_secciones_con_su_ruta_y_sin_confundir_codigo_con_encabezados(self):
        t = trocear(GUIA, "Documentación/Loop/guia.md", 1800)
        secciones = [x["seccion"] for x in t]
        self.assertIn("Guía de loops › El Loop 3", secciones)
        self.assertIn("Guía de loops › Límites", secciones)
        self.assertFalse(any("comentario" in s for s in secciones))

    def test_las_tablas_no_se_cortan(self):
        t = trocear(GUIA, "x.md", 1800)
        tabla = [x for x in t if "Tokens por llamada" in x["texto"]][0]
        self.assertIn("| Vueltas | 3 |", tabla["texto"])

    def test_secciones_largas_se_parten_bajo_el_maximo(self):
        largo = "# T\n\n## S\n\n" + "\n\n".join(f"Párrafo {i} " + "palabra " * 40 for i in range(20))
        t = trocear(largo, "x.md", 500)
        self.assertGreater(len(t), 5)
        self.assertTrue(all(len(x["texto"]) <= 700 for x in t))

    def test_cada_decision_es_un_trozo_y_las_tachadas_no_estan_vigentes(self):
        t = {x["decision"]: x for x in trocear(DECISIONES, "DECISIONES.md", 1800) if x["decision"]}
        self.assertEqual(set(t), {"A9", "A10", "A31"})
        self.assertEqual(t["A10"]["vigente"], 0)
        self.assertEqual(t["A31"]["vigente"], 1)
        self.assertEqual(t["A31"]["fecha"], "2026-11-06")

    def test_secretos_tapados(self):
        t = trocear("# T\n\nla llave es sk-abcdefghijklmnopqrstuvwxyz123456", "x.md")
        self.assertNotIn("sk-abcdefghijklmnop", t[0]["texto"])

    def test_tipo_y_oficina(self):
        self.assertEqual(tipo_y_oficina("3-claude/departamentos/frontend-ux/agentes/tester-frontend.md"), ("ficha", "frontend-ux"))
        self.assertEqual(tipo_y_oficina("DECISIONES.md"), ("decision", None))
        self.assertEqual(tipo_y_oficina("Documentación/RAG/rag-teoria.md"), ("teoria", None))


class Indexacion(Base):
    def test_solo_entran_md_del_corpus(self):
        rutas = archivos_del_corpus(CORPUS, self.raiz)
        self.assertIn("Documentación/Loop/guia.md", rutas)
        self.assertNotIn("1-gemini/nota.md", rutas)
        self.assertFalse(any(r.endswith(".html") for r in rutas))

    def test_incremental_cambios_y_borrados(self):
        st = self.indexar()
        self.assertEqual(st["nuevos_o_cambiados"], 3)
        self.assertEqual(self.indexar()["sin_cambio"], 3)
        (self.raiz / "DECISIONES.md").write_text(DECISIONES + "| A32 | Repositorios de confianza | 2026-11-06 | |\n", encoding="utf-8")
        (self.raiz / "Documentación/Loop/guia.md").unlink()
        st = self.indexar()
        self.assertEqual((st["nuevos_o_cambiados"], st["borrados"]), (1, 1))

    def test_deja_su_traza(self):
        self.indexar()
        archivos = list((self.trazas / "crudas" / "ai-engineering").rglob("*.jsonl"))
        self.assertEqual(len(archivos), 1)
        self.assertIn("indexacion_terminada", archivos[0].read_text(encoding="utf-8"))

    def test_con_embeddings_guarda_un_vector_por_trozo(self):
        st = self.indexar(EmbebedorFalso())
        self.assertEqual(st["vectores_total"], st["trozos_total"])

    def test_si_cambia_el_modelo_se_rehacen_los_vectores(self):
        self.indexar(EmbebedorFalso(128))
        st = self.indexar(EmbebedorFalso(64))
        self.assertEqual(st["nuevos_o_cambiados"], 3)


class Busqueda(Base):
    def setUp(self):
        super().setUp()
        buscador._cache_vectores.clear()

    def test_texto_devuelve_cita_archivo_y_seccion(self):
        self.indexar()
        r = buscar(CORPUS, "eventos que despiertan al agente", db=self.db, embebedor=None)
        self.assertEqual(r["modo"], "texto")
        self.assertTrue(r["resultados"][0]["cita"].startswith("Documentación/Loop/guia.md#"))

    def test_las_decisiones_reemplazadas_quedan_fuera_salvo_que_se_pidan(self):
        self.indexar()
        r = buscar(CORPUS, "células agentes AI Engineering", db=self.db, embebedor=None)
        self.assertNotIn("DECISIONES.md#A10", [x["cita"] for x in r["resultados"]])
        r = buscar(CORPUS, "células agentes AI Engineering", db=self.db, embebedor=None, incluir_reemplazadas=True)
        self.assertIn("DECISIONES.md#A10", [x["cita"] for x in r["resultados"]])

    def test_mixto_con_embeddings(self):
        emb = EmbebedorFalso()
        self.indexar(emb)
        r = buscar(CORPUS, "¿quién corre las pruebas con Vitest?", db=self.db, embebedor=emb)
        self.assertEqual(r["modo"], "mixto")
        self.assertIn("tester-frontend.md", r["resultados"][0]["cita"])

    def test_dice_no_se_si_nada_se_parece(self):
        emb = EmbebedorFalso()
        self.indexar(emb)
        r = buscar(CORPUS, "receta de arepas con queso", db=self.db, embebedor=emb)
        self.assertTrue(r["no_se"])
        self.assertEqual(r["resultados"], [])

    def test_una_oficina_no_busca_en_un_corpus_ajeno(self):
        self.indexar()
        privado = dict(CORPUS, oficinas=["marketing-digital"])
        with self.assertRaises(SinPermiso):
            buscar(privado, "loop", db=self.db, embebedor=None, oficina="frontend-ux")
        buscar(privado, "loop", db=self.db, embebedor=None, oficina="marketing-digital")

    def test_cada_busqueda_deja_su_traza(self):
        self.indexar()
        tr = Trazas("b1", "ai-engineering", "rag", self.trazas)
        buscar(CORPUS, "Loop 3", db=self.db, embebedor=None, trazas=tr)
        tr.cerrar()
        ev = leer("b1", self.trazas)
        self.assertEqual(ev[0]["tipo"], "busqueda")
        self.assertTrue(ev[0]["citas"])
        self.assertIsInstance(ev[0]["pasos"]["buscar"], float)   # el tiempo de cada paso, para las trazas del dashboard
        self.assertIsNone(ev[0]["pasos"]["reordenar"])              # sin reordenador no hay ese paso


class Indicadores(Base):
    def test_mide_hit_rate_mrr_y_ahorro(self):
        import indicadores
        self.indexar()
        golden = self.raiz / "golden.json"
        golden.write_text(json.dumps({"preguntas": [
            {"id": "q1", "pregunta": "¿Qué es el Loop 3?", "fuentes": [{"archivo": "Documentación/Loop/guia.md", "contiene": "eventos"}]},
            {"id": "q2", "pregunta": "¿Cuándo se divide un departamento en células?", "fuentes": [{"archivo": "DECISIONES.md", "contiene": "A9"}]},
        ]}), encoding="utf-8")
        # medir() recibe el id del corpus: se guarda el corpus de prueba en una carpeta temporal
        carpeta = self.raiz / "corpus"; carpeta.mkdir()
        (carpeta / "prueba.json").write_text(json.dumps(CORPUS), encoding="utf-8")
        original = indexador.CARPETA_CORPUS
        try:
            indexador.CARPETA_CORPUS = carpeta
            buscador.cargar_corpus.__defaults__ = (carpeta,)
            inf = indicadores.medir("prueba", golden=golden, k=3, db=self.db, embebedor=None, raiz=self.raiz)
        finally:
            indexador.CARPETA_CORPUS = original
            buscador.cargar_corpus.__defaults__ = (original,)
        self.assertEqual(inf["A_recuperacion"]["hit_rate_at_k"], 1.0)
        self.assertGreater(inf["A_recuperacion"]["mrr"], 0)
        self.assertIn("ahorro_de_tokens", inf["C_operacion"])
        self.assertIn("pendiente", inf["B_generacion"])


class VersionDelModelo(unittest.TestCase):
    def test_los_corpus_fijan_la_version_del_modelo(self):
        corpus = sorted((Path(__file__).resolve().parents[1] / "corpus").glob("*.json"))
        self.assertTrue(corpus)
        for f in corpus:
            rev = json.loads(f.read_text(encoding="utf-8")).get("embeddings", {}).get("revision", "")
            self.assertRegex(rev, r"^[0-9a-f]{40}$", f.name)

    def test_el_embebedor_recibe_la_version(self):
        e = indexador.EmbebedorLocal("BAAI/bge-m3", "a" * 40)
        self.assertEqual((e.modelo, e.revision), ("BAAI/bge-m3", "a" * 40))


if __name__ == "__main__":
    unittest.main()


class ElExamenNoEntraAlIndice(unittest.TestCase):
    """Un agente evaluado no debe poder buscar los casos con los que lo califican (2026-12-03)."""

    def test_el_corpus_real_deja_fuera_los_casos_y_los_repos_de_prueba(self):
        raiz = Path(__file__).resolve().parents[3]
        rutas = archivos_del_corpus(indexador.cargar_corpus("biblioteca-oficina"), raiz)
        self.assertTrue(rutas)
        self.assertFalse([r for r in rutas if r.startswith(("3-claude/evals/casos/", "3-claude/evals/repos-de-prueba/"))])

    def test_el_corpus_real_deja_fuera_el_estado_local_del_arnes(self):
        """Lo que escriben las corridas (instrucciones, claves de sesión) no es documentación: al indexar desde la carpeta de trabajo entraba."""
        cp = indexador.cargar_corpus("biblioteca-oficina")
        with tempfile.TemporaryDirectory() as d:
            raiz = Path(d)
            for rel in ("3-claude/arnes/estado-local/humo/x/instrucciones.md", "3-claude/arnes/LEEME.md"):
                (raiz / rel).parent.mkdir(parents=True, exist_ok=True)
                (raiz / rel).write_text("# x\n", encoding="utf-8")
            self.assertEqual(archivos_del_corpus(cp, raiz), ["3-claude/arnes/LEEME.md"])

