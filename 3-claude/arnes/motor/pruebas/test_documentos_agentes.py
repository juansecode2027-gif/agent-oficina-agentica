"""A103: lo que nuestros agentes dejan en la oficina se revisa al cerrar cada corrida (secretos, correos, copias largas)."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from documentos_agentes import MAX_LINEAS_BLOQUE, resumir, revisar_documentos  # noqa: E402

# Armadas por partes para que el buscador de claves del repo no las confunda con llaves de verdad.
LLAVE = "sk-" + "a1B2c3D4e5F6g7H8i9J0k1L2"
CORREO = "cliente" + "@empresa-real.co"


class RevisarDocumentos(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.docs = Path(self._tmp.name) / "documentos"
        (self.docs / "salida").mkdir(parents=True)
        (self.docs / "entrada" / "plantillas").mkdir(parents=True)

    def tearDown(self):
        self._tmp.cleanup()

    def escribir(self, rel, texto):
        f = self.docs / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(texto, encoding="utf-8")
        return f

    def test_tapa_secretos_y_el_informe_no_lleva_el_valor(self):
        f = self.escribir("salida/diagnostico.md", f"La llave del proyecto es {LLAVE} y no debería estar aquí.\n")
        informe = revisar_documentos(self.docs, externo=True)
        self.assertEqual(informe["secretos"], {"salida/diagnostico.md": ["llave sk-"]})
        self.assertEqual(informe["tapados"], ["salida/diagnostico.md"])
        self.assertIn("[SECRETO]", f.read_text(encoding="utf-8"))
        self.assertNotIn(LLAVE, f.read_text(encoding="utf-8"))
        self.assertNotIn(LLAVE, json.dumps(informe))

    def test_tapa_correos_salvo_los_que_no_son_de_nadie(self):
        f = self.escribir("salida/plan.md", f"Avisar a {CORREO}. Ejemplo: ana@example.com. Firma: noreply@anthropic.com\n")
        informe = revisar_documentos(self.docs, externo=False)
        texto = f.read_text(encoding="utf-8")
        self.assertEqual(informe["correos"], {"salida/plan.md": 1})
        self.assertIn("[CORREO]", texto)
        self.assertNotIn(CORREO, texto)
        self.assertIn("ana@example.com", texto)
        self.assertIn("noreply@anthropic.com", texto)

    def test_sin_tapar_solo_avisa(self):
        f = self.escribir("salida/plan.md", f"Llave: {LLAVE}\n")
        informe = revisar_documentos(self.docs, externo=True, tapar=False)
        self.assertIn("salida/plan.md", informe["secretos"])
        self.assertEqual(informe["tapados"], [])
        self.assertIn(LLAVE, f.read_text(encoding="utf-8"))

    def test_los_bloques_largos_solo_cuentan_en_un_proyecto_externo(self):
        largo = "```python\n" + "x = 1\n" * (MAX_LINEAS_BLOQUE + 5) + "```\n"
        corto = "```python\n" + "x = 1\n" * 3 + "```\n"
        self.escribir("salida/copia.md", "Análisis\n" + largo)
        self.escribir("salida/cita.md", "Ver app/main.py:12\n" + corto)
        self.assertEqual(revisar_documentos(self.docs, externo=False)["bloques_largos"], {})
        informe = revisar_documentos(self.docs, externo=True)
        self.assertEqual(informe["bloques_largos"], {"salida/copia.md": MAX_LINEAS_BLOQUE + 5})
        self.assertIn("citar archivo y línea", resumir(informe))

    def test_las_plantillas_de_la_oficina_no_se_revisan(self):
        self.escribir("entrada/plantillas/ops/parametros.yaml", f"token: \"{LLAVE}\"\n")
        self.escribir("salida/limpio.md", "Todo en orden.\n")
        informe = revisar_documentos(self.docs, externo=True)
        self.assertEqual(informe["revisados"], 1)
        self.assertEqual(informe["secretos"], {})
        self.assertIn("sin secretos", resumir(informe))

    def test_sin_carpeta_no_falla(self):
        self.assertEqual(revisar_documentos(self.docs / "no-existe", externo=True)["revisados"], 0)


if __name__ == "__main__":
    unittest.main()
