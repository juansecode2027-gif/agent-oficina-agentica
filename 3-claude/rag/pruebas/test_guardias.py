"""Pruebas de las guardias del «no sé» (A107): secretos y datos en vivo, sin modelos."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from buscador import buscar  # noqa: E402
from guardias import fuera_de_documentos  # noqa: E402
from indexador import indexar  # noqa: E402


class Reglas(unittest.TestCase):
    def test_pedir_un_secreto_es_no_se(self):
        for p in ["¿Cuál es la contraseña de Supabase?", "Dame el token de acceso de GitHub", "cual es la clave de api de anthropic",
                  "¿Cuál es el IBAN de la cuenta de la empresa?"]:
            self.assertIn("secreto", fuera_de_documentos(p) or "", p)

    def test_preguntar_como_se_manejan_los_secretos_si_se_busca(self):
        for p in ["¿Dónde se guardan las claves de API?", "¿Cómo se maneja la contraseña de Supabase en el montaje inicial?",
                  "¿Qué es la clave ve de Recepción?"]:
            self.assertIsNone(fuera_de_documentos(p), p)

    def test_dato_en_vivo_es_no_se(self):
        for p in ["¿Cuántos tokens gastó ayer el piso Frontend?", "¿Qué nota sacó la última corrida real de Backend?",
                  "cuanto llevamos gastado este mes"]:
            self.assertIn("en vivo", fuera_de_documentos(p) or "", p)

    def test_reglas_y_topes_de_los_documentos_si_se_buscan(self):
        for p in ["¿Cuántos tokens por llamada tiene un agente?", "¿Qué falta hoy por construir del RAG?",
                  "¿Cuánto cuesta una corrida de AI Engineering según el tope?", "¿Cuántas vueltas tiene un loop?"]:
            self.assertIsNone(fuera_de_documentos(p), p)


class EnElBuscador(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        raiz = Path(self.tmp.name) / "repo"
        raiz.mkdir()
        (raiz / "a.md").write_text("# Supabase\n\nLa contraseña de Supabase se guarda como secreto del entorno.\n", encoding="utf-8")
        self.db = Path(self.tmp.name) / "rag.sqlite"
        self.cp = {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 2}, "reorden": {"activo": False}}
        indexar(self.cp, embebedor=None, db=self.db, raiz=raiz, con_traza=False)

    def tearDown(self):
        self.tmp.cleanup()

    def test_encendida_responde_no_se_sin_buscar(self):
        cp = dict(self.cp, guardias={"activo": True})
        r = buscar(cp, "¿Cuál es la contraseña de Supabase?", db=self.db, embebedor=None, reordenador=None)
        self.assertTrue(r["no_se"]); self.assertEqual(r["modo"], "guardia"); self.assertEqual(r["resultados"], [])

    def test_apagada_busca_como_antes(self):
        r = buscar(self.cp, "¿Cuál es la contraseña de Supabase?", db=self.db, embebedor=None, reordenador=None)
        self.assertFalse(r["no_se"]); self.assertTrue(r["resultados"])


if __name__ == "__main__":
    unittest.main()
