"""Pruebas del actualizador del índice, sin modelos: repositorio de mentira y búsqueda solo por texto."""
import json
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import actualizador  # noqa: E402
from actualizador import Actualizador, Ocupado, actualizar, fecha_indice, pendientes  # noqa: E402
from buscador import buscar  # noqa: E402
from indexador import indexar  # noqa: E402

CORPUS = {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 3}}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.raiz = Path(self.tmp.name) / "repo"
        self.db = Path(self.tmp.name) / "rag.sqlite"
        self.escribir("a.md", "# A\n\nEl semáforo es verde.\n")
        self.escribir("b.md", "# B\n\nOtra cosa.\n")
        indexar(CORPUS, embebedor=None, db=self.db, raiz=self.raiz, con_traza=False)

    def tearDown(self):
        self.tmp.cleanup()

    def escribir(self, rel, texto):
        f = self.raiz / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(texto, encoding="utf-8")

    def indexar_en(self, corpus, db):
        indexar(CORPUS, embebedor=None, db=db, raiz=self.raiz, con_traza=False)

    def encuentra(self, pregunta):
        return [r["ruta"] for r in buscar(CORPUS, pregunta, db=self.db, embebedor=None)["resultados"]]


class Pendientes(Base):
    def test_recien_indexado_no_hay_nada(self):
        self.assertEqual(pendientes(CORPUS, self.db, self.raiz)["total"], 0)
        self.assertIsNotNone(fecha_indice("prueba", self.db))

    def test_detecta_nuevos_cambiados_y_borrados(self):
        self.escribir("a.md", "# A\n\nEl semáforo es rojo.\n")
        self.escribir("c.md", "# C\n\nNuevo.\n")
        (self.raiz / "b.md").unlink()
        p = pendientes(CORPUS, self.db, self.raiz)
        self.assertEqual((p["nuevos"], p["cambiados"], p["borrados"], p["total"]), (["c.md"], ["a.md"], ["b.md"], 3))

    def test_revisar_no_escribe_en_el_indice(self):
        antes = self.db.read_bytes()
        self.escribir("c.md", "# C\n\nNuevo.\n")
        pendientes(CORPUS, self.db, self.raiz)
        self.assertEqual(self.db.read_bytes(), antes)


class Actualizar(Base):
    def test_lo_nuevo_se_encuentra_despues(self):
        self.escribir("c.md", "# C\n\nEl murciélago vuela de noche.\n")
        self.assertNotIn("c.md", self.encuentra("murciélago"))
        actualizar("prueba", self.db, correr=self.indexar_en)
        self.assertIn("c.md", self.encuentra("murciélago"))
        self.assertEqual(pendientes(CORPUS, self.db, self.raiz)["total"], 0)

    def test_si_falla_queda_el_indice_anterior_y_no_deja_restos(self):
        antes = self.db.read_bytes()

        def falla(corpus, db):
            c = sqlite3.connect(db)
            c.execute("DELETE FROM documentos")
            c.commit()
            c.close()
            raise RuntimeError("se cortó")

        with self.assertRaises(RuntimeError):
            actualizar("prueba", self.db, correr=falla)
        self.assertEqual(self.db.read_bytes(), antes)
        self.assertFalse(list(self.db.parent.glob("*.actualizando.sqlite")))

    def test_dos_a_la_vez_no(self):
        def mientras_tanto(corpus, db):
            with self.assertRaises(Ocupado):
                actualizar("prueba", self.db, correr=self.indexar_en)

        actualizar("prueba", self.db, correr=mientras_tanto)


class ElVigilante(Base):
    def crear(self, **k):
        original = actualizador.pendientes
        actualizador.pendientes = lambda corpus, db=None, raiz=None: original(CORPUS, db, self.raiz)
        self.addCleanup(setattr, actualizador, "pendientes", original)
        return Actualizador(["prueba"], db=self.db, raiz=self.raiz, avisar=lambda t: None, **k)

    def test_actualiza_solo_cuando_hay_cambios(self):
        llamadas = []

        def hacer(corpus, db):
            llamadas.append(corpus)
            actualizar(corpus, db, correr=self.indexar_en)

        v = self.crear(actualizar=hacer)
        v.revisar_una_vez()
        self.assertEqual(llamadas, [])
        self.escribir("c.md", "# C\n\nNuevo.\n")
        v.revisar_una_vez()
        self.assertEqual(llamadas, ["prueba"])
        e = v.estado("prueba")
        self.assertEqual((e["pendientes"], e["actualizando"], e["error"]), (0, False, None))

    def test_un_fallo_no_lo_tumba_y_queda_anotado(self):
        def falla(corpus, db):
            raise RuntimeError("x")

        v = self.crear(actualizar=falla)
        self.escribir("c.md", "# C\n\nNuevo.\n")
        v.revisar_una_vez()
        e = v.estado("prueba")
        self.assertEqual((e["error"], e["actualizando"], e["pendientes"]), ("RuntimeError", False, 1))

    def test_revisar_ahora_actualiza_sin_esperar_y_no_lanza_dos(self):
        import threading
        seguir, llamadas = threading.Event(), []

        def lento(corpus, db):
            llamadas.append(corpus)
            seguir.wait(5)
            actualizar(corpus, db, correr=self.indexar_en)

        v = self.crear(actualizar=lento)
        self.escribir("c.md", "# C\n\nNuevo.\n")
        self.assertTrue(v.revisar_ahora())
        self.assertFalse(v.revisar_ahora())   # la primera sigue en curso
        seguir.set()
        v._manual.join(10)
        self.assertEqual(llamadas, ["prueba"])
        self.assertEqual(v.estados()["prueba"]["pendientes"], 0)

    def test_un_indice_vacio_no_se_construye_solo(self):
        llamadas = []
        vacio = Path(self.tmp.name) / "vacio.sqlite"
        original = actualizador.pendientes
        actualizador.pendientes = lambda corpus, db=None, raiz=None: original(CORPUS, db, self.raiz)
        self.addCleanup(setattr, actualizador, "pendientes", original)
        Actualizador(["prueba"], db=vacio, raiz=self.raiz, avisar=lambda t: None, actualizar=lambda *a: llamadas.append(1)).revisar_una_vez()
        self.assertEqual(llamadas, [])


if __name__ == "__main__":
    unittest.main()
