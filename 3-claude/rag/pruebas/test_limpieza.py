"""Pruebas de la limpieza: textos repetidos y el filtro de claves con campos que cuentan tokens."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from buscador import buscar  # noqa: E402
from indexador import indexar, tapar_secretos  # noqa: E402

CORPUS = {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 3, "candidatos": 30}}


class Repetidos(unittest.TestCase):
    def test_un_texto_repetido_ocupa_un_solo_puesto_y_conserva_sus_citas(self):
        with tempfile.TemporaryDirectory() as tmp:
            raiz = Path(tmp) / "repo"
            raiz.mkdir()
            for n in "abc":
                (raiz / f"{n}.md").write_text("# Regla\n\nEl loop corrige tres vueltas.\n", encoding="utf-8")
            (raiz / "d.md").write_text("# Otra\n\nEl loop también se detiene solo.\n", encoding="utf-8")
            db = Path(tmp) / "rag.sqlite"
            indexar(CORPUS, embebedor=None, db=db, raiz=raiz, con_traza=False)
            r = buscar(CORPUS, "loop", db=db, embebedor=None, reordenador=None)["resultados"]
        textos = [x["texto"] for x in r]
        self.assertEqual(len(textos), len(set(textos)))
        self.assertEqual(len(r), 2)
        repetido = next(x for x in r if "tres vueltas" in x["texto"])
        self.assertEqual(len(repetido["tambien_en"]), 2)


class Claves(unittest.TestCase):
    def test_un_tope_de_tokens_no_es_una_clave(self):
        for t in ("tope_tokens_por_llamada: 12000", "max_tokens=4096,", "Tokens: 1.500"):
            self.assertEqual(tapar_secretos(t), t)

    def test_las_claves_se_siguen_tapando(self):
        for t in ("API_KEY: abc123", "password = 123456", "GITHUB_TOKEN: 987654", "auth_tokens: abc123def", "token: 12345"):
            self.assertIn("[SECRETO]", tapar_secretos(t))


if __name__ == "__main__":
    unittest.main()
