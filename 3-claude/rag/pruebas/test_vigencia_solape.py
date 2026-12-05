"""Pruebas de la marca «Reemplazado por:» y del solapamiento entre trozos."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from buscador import buscar  # noqa: E402
from indexador import indexar, reemplazado, trocear  # noqa: E402

CORPUS = {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 5, "candidatos": 30}}


class Vigencia(unittest.TestCase):
    def test_reconoce_la_marca_al_principio(self):
        for t in ("# A\n\n> Reemplazado por: b.md\n", "# A\n**Reemplazada por:** la v2\n", "Reemplazado por: x"):
            self.assertTrue(reemplazado(t), t)

    def test_no_se_confunde(self):
        for t in ("# A\n\nEsto no fue reemplazado por nada.\n", "# A\n\n```\nReemplazado por: x\n```\n", "# A\n" + "\n" * 20 + "Reemplazado por: x\n", "Reemplazado por:\n"):
            self.assertFalse(reemplazado(t), t)

    def test_un_documento_reemplazado_no_sale_salvo_que_se_pida(self):
        with tempfile.TemporaryDirectory() as tmp:
            raiz = Path(tmp) / "repo"
            raiz.mkdir()
            (raiz / "viejo.md").write_text("# Viejo\n\n> Reemplazado por: nuevo.md\n\nEl loop da cinco vueltas.\n", encoding="utf-8")
            (raiz / "nuevo.md").write_text("# Nuevo\n\nEl loop da tres vueltas.\n", encoding="utf-8")
            db = Path(tmp) / "rag.sqlite"
            indexar(CORPUS, embebedor=None, db=db, raiz=raiz, con_traza=False)
            normal = {r["ruta"] for r in buscar(CORPUS, "loop vueltas", db=db, embebedor=None, reordenador=None)["resultados"]}
            todo = {r["ruta"] for r in buscar(CORPUS, "loop vueltas", db=db, embebedor=None, reordenador=None, incluir_reemplazadas=True)["resultados"]}
        self.assertEqual(normal, {"nuevo.md"})
        self.assertEqual(todo, {"nuevo.md", "viejo.md"})


class Solape(unittest.TestCase):
    TEXTO = "# T\n\n## S\n\n" + "\n\n".join(f"Frase número {i} del párrafo, con algo de relleno para ocupar sitio." for i in range(8)) + "\n\n## Otra\n\nTexto aparte.\n"

    def test_sin_solape_no_se_repite_nada(self):
        t = trocear(self.TEXTO, "t.md", 200)
        self.assertEqual(sum(x["texto"].count("Frase número 1 ") for x in t), 1)

    def test_el_trozo_siguiente_repite_el_final_del_anterior_en_la_misma_seccion(self):
        t = trocear(self.TEXTO, "t.md", 200, solape=80)
        s = [x["texto"] for x in t if x["seccion"].endswith("S")]
        self.assertGreater(len(s), 1)
        for a, b in zip(s, s[1:]):
            self.assertIn(b.split("\n\n")[0], a)
        self.assertEqual([x["texto"] for x in t if x["seccion"].endswith("Otra")], ["Texto aparte."])


if __name__ == "__main__":
    unittest.main()
