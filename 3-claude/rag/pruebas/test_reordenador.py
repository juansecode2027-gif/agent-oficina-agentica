"""Pruebas del reordenador, sin descargar modelos: repositorio de mentira, búsqueda por texto y reordenador falso."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from buscador import buscar  # noqa: E402
from indexador import indexar  # noqa: E402
from reordenador import ReordenadorFalso, reordenador_por_defecto  # noqa: E402

CORPUS = {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 2, "candidatos": 30}, "reorden": {"activo": False, "candidatos": 10}}


class Preferido:
    """Pone primero el trozo que contiene la marca, esté donde esté."""
    modelo = "preferido"

    def __init__(self):
        self.vistos = 0

    def puntuar(self, pregunta, textos):
        self.vistos = len(textos)
        return [1.0 if "MARCA" in t else 0.0 for t in textos]


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        raiz = Path(self.tmp.name) / "repo"
        raiz.mkdir()
        for n in range(5):
            (raiz / f"d{n}.md").write_text(f"# D{n}\n\nloop loop loop vueltas {n}\n", encoding="utf-8")
        (raiz / "z.md").write_text("# Z\n\nMARCA: en un texto largo que habla de muchas otras cosas se nombra el loop una vez, " + "relleno " * 40 + "\n", encoding="utf-8")
        self.db = Path(self.tmp.name) / "rag.sqlite"
        indexar(CORPUS, embebedor=None, db=self.db, raiz=raiz, con_traza=False)

    def tearDown(self):
        self.tmp.cleanup()

    def buscar(self, **k):
        return buscar(CORPUS, "loop vueltas", db=self.db, embebedor=None, **k)


class Reordenar(Base):
    def test_sin_reordenador_queda_fuera_de_los_k(self):
        r = self.buscar(reordenador=None)
        self.assertFalse(r["reordenado"])
        self.assertNotIn("z.md", [x["ruta"] for x in r["resultados"]])
        self.assertIsNone(r["resultados"][0]["reorden"])

    def test_rescata_un_candidato_y_respeta_k(self):
        reo = Preferido()
        r = self.buscar(reordenador=reo)
        self.assertTrue(r["reordenado"])
        self.assertEqual(r["resultados"][0]["ruta"], "z.md")
        self.assertEqual(len(r["resultados"]), 2)
        self.assertEqual(reo.vistos, 6)

    def test_apagado_en_el_corpus_no_se_carga_ningun_modelo(self):
        self.assertIsNone(reordenador_por_defecto(CORPUS))
        self.assertFalse(self.buscar()["reordenado"])

    def test_si_falla_se_busca_igual(self):
        class Roto:
            def puntuar(self, *a):
                raise MemoryError("sin memoria")

        r = self.buscar(reordenador=Roto())
        self.assertFalse(r["reordenado"])
        self.assertEqual(r["resultados"], self.buscar(reordenador=None)["resultados"])

    def test_el_falso_prefiere_el_texto_con_mas_palabras(self):
        self.assertEqual(ReordenadorFalso().puntuar("loop vueltas", ["nada", "loop vueltas"]), [0.0, 2.0])


class Mezcla(Base):
    """Perilla reorden.peso_busqueda: cuánto cuenta el puesto que traía la búsqueda al reordenar."""

    def buscar_con_peso(self, peso):
        import copy
        cp = copy.deepcopy(CORPUS)
        cp["reorden"]["peso_busqueda"] = peso
        return buscar(cp, "loop vueltas", db=self.db, embebedor=None, reordenador=Preferido())

    def test_peso_cero_es_igual_que_sin_perilla(self):
        self.assertEqual([x["ruta"] for x in self.buscar_con_peso(0)["resultados"]],
                         [x["ruta"] for x in self.buscar(reordenador=Preferido())["resultados"]])

    def test_peso_uno_manda_el_orden_de_la_busqueda(self):
        r = self.buscar_con_peso(1)
        self.assertTrue(r["reordenado"])
        self.assertEqual([x["ruta"] for x in r["resultados"]], [x["ruta"] for x in self.buscar(reordenador=None)["resultados"]])

    def test_peso_intermedio_no_hunde_al_primero_de_la_busqueda(self):
        primero = self.buscar(reordenador=None)["resultados"][0]["ruta"]
        rutas = [x["ruta"] for x in self.buscar_con_peso(0.3)["resultados"]]  # el valor elegido el 2026-12-14
        self.assertIn(primero, rutas)
        self.assertIn("z.md", rutas)


if __name__ == "__main__":
    unittest.main()
