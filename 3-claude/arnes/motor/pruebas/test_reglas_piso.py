"""La regla de «lo que ya existe» (decisión A72): el núcleo es igual en todos los pisos que la llevan.

    python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -p "test_reglas_piso.py" -v
"""
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
PISOS = ("frontend-ux", "ai-engineering", "backend-apis", "datos-sql")
NUCLEO = (
    "Cuando el trabajo es sobre algo que ya existe (mejorar este mismo proyecto, objetivo 1, o mejorar",
    "externo, objetivo 2)",
    "sin reemplazar",
    "respeta lo existente",
    "no se agregan dependencias sin preguntar",
    "se trabaja con cambios pequeños dentro del alcance del encargo",
    "Si algo existente es un problema, se reporta y se pregunta antes de cambiarlo.",
    "se pregunta al Líder; no se inventa.",
    "no hay nada existente que respetar",
)


class ReglaDeLoQueYaExiste(unittest.TestCase):
    def test_el_nucleo_es_igual_en_todos_los_pisos(self):
        for piso in PISOS:
            texto = (RAIZ_CLAUDE / "departamentos" / piso / "compartidos" / "reglas.md").read_text(encoding="utf-8")
            texto = " ".join(texto.split()).lower()   # los saltos de línea y las mayúsculas no cuentan
            for frase in NUCLEO:
                self.assertIn(frase.lower(), texto, f"a las reglas de {piso} les falta: {frase}")

    def test_cada_piso_nombra_lo_suyo(self):
        propio = {"frontend-ux": "branding", "ai-engineering": "Orquestación", "backend-apis": "contrato de la API", "datos-sql": "esquema"}
        for piso, palabra in propio.items():
            texto = (RAIZ_CLAUDE / "departamentos" / piso / "compartidos" / "reglas.md").read_text(encoding="utf-8")
            i = texto.index("Cuando el trabajo es sobre algo que ya existe")
            self.assertIn(palabra, texto[i:i + 2500], f"la regla de {piso} no nombra lo suyo ({palabra})")

    def test_la_regla_va_una_sola_vez_por_piso(self):
        for piso in PISOS:
            texto = (RAIZ_CLAUDE / "departamentos" / piso / "compartidos" / "reglas.md").read_text(encoding="utf-8")
            self.assertEqual(texto.count("Cuando el trabajo es sobre algo que ya existe"), 1, piso)


if __name__ == "__main__":
    unittest.main()
