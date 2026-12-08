"""Pruebas del registro de contradicciones: el buscador avisa solo de las pendientes que tocan sus resultados."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from buscador import CONTRADICCIONES, buscar  # noqa: E402
from indexador import indexar  # noqa: E402

CORPUS = {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 5, "candidatos": 30}}


class Aviso(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        raiz = Path(self.tmp.name) / "repo"; raiz.mkdir()
        (raiz / "viejo.md").write_text("# Viejo\n\nEl piso tiene 17 agentes.\n", encoding="utf-8")
        (raiz / "nuevo.md").write_text("# Nuevo\n\nEl piso tiene 12 agentes.\n", encoding="utf-8")
        (raiz / "otro.md").write_text("# Otro\n\nEl piso usa tres vueltas de corrección.\n", encoding="utf-8")
        self.db = Path(self.tmp.name) / "rag.sqlite"
        indexar(CORPUS, embebedor=None, db=self.db, raiz=raiz, con_traza=False)
        self.registro = Path(self.tmp.name) / "contradicciones.json"

    def tearDown(self):
        self.tmp.cleanup()

    def escribir(self, estado, corpus="prueba"):
        self.registro.write_text(json.dumps({"contradicciones": [{"id": "C9", "corpus": corpus, "tema": "agentes del piso", "clave": "agentes",
                                  "documentos": ["viejo.md", "nuevo.md"], "estado": estado}]}), encoding="utf-8")

    def buscar(self, pregunta="piso agentes"):
        return buscar(CORPUS, pregunta, db=self.db, embebedor=None, reordenador=None, contradicciones=self.registro)

    def test_pendiente_avisa_y_dice_con_que_choca(self):
        self.escribir("pendiente")
        av = self.buscar()["avisos"]
        self.assertEqual([a["id"] for a in av], ["C9"])
        self.assertIn("sin resolver", av[0]["mensaje"])
        self.assertTrue(all(c.split("#")[0] in ("viejo.md", "nuevo.md") for c in av[0]["citas"]))

    def test_resuelta_no_avisa(self):
        self.escribir("resuelta")
        self.assertEqual(self.buscar()["avisos"], [])

    def test_otro_tema_u_otro_corpus_no_avisa(self):
        self.escribir("pendiente")
        self.assertEqual(self.buscar("vueltas corrección")["avisos"], [])
        self.escribir("pendiente", corpus="otro-corpus")
        self.assertEqual(self.buscar()["avisos"], [])

    def test_sin_registro_no_falla(self):
        r = buscar(CORPUS, "piso agentes", db=self.db, embebedor=None, reordenador=None, contradicciones=Path(self.tmp.name) / "no-existe.json")
        self.assertEqual(r["avisos"], [])


class Registro(unittest.TestCase):
    def test_el_registro_del_proyecto_es_valido(self):
        d = json.loads(CONTRADICCIONES.read_text(encoding="utf-8"))
        ids = [c["id"] for c in d["contradicciones"]]
        self.assertEqual(len(ids), len(set(ids)))
        raiz = CONTRADICCIONES.parents[2]
        for c in d["contradicciones"]:
            self.assertIn(c["estado"], {"pendiente", "resuelta"})
            if c["estado"] == "resuelta":
                self.assertTrue(c.get("manda") and c.get("como"), c["id"])
            for doc in c["documentos"]:
                self.assertTrue((raiz / doc).exists(), doc)


if __name__ == "__main__":
    unittest.main()
