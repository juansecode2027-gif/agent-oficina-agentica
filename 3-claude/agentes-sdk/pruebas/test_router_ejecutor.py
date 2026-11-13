"""El ejecutor real pide y lee el tamaño del encargo solo en el paso que lo mide (router A50). Con un Claude Code de mentira."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from test_ejecutor_claude_code import Base, ClaudeCodeFalso, salida  # noqa: E402


class TamanoDelEncargo(Base):
    def test_el_plan_pide_el_tamano_y_lo_devuelve(self):
        falso = ClaudeCodeFalso(salida({"resumen": "plan", "tamano": "pequeno", "activar": ["memoria-rag"]}))
        res = self.ejecutor(falso).ejecutar(self.perfiles["lider-ai-engineering"], self.paso("plan"), 1)
        self.assertEqual(res.tamano, "pequeno")
        self.assertIn("TAMAÑO", falso.llamadas[0][1]["input"])

    def test_otro_paso_no_pide_ni_devuelve_tamano(self):
        falso = ClaudeCodeFalso(salida({"resumen": "diseño", "tamano": "grande"}))
        res = self.ejecutor(falso).ejecutar(self.perfiles["arquitecto-soluciones-ia"], self.paso("diseno"), 1)
        self.assertIsNone(res.tamano)
        self.assertNotIn("TAMAÑO", falso.llamadas[0][1]["input"])

    def test_un_tamano_fuera_de_la_lista_se_descarta(self):
        falso = ClaudeCodeFalso(salida({"resumen": "plan", "tamano": "enorme"}))
        self.assertIsNone(self.ejecutor(falso).ejecutar(self.perfiles["lider-ai-engineering"], self.paso("plan"), 1).tamano)


if __name__ == "__main__":
    unittest.main()
