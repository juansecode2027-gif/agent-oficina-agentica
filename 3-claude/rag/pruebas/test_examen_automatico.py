"""Pruebas del examen automático del RAG (P61): cuándo toca medir y qué hace el hilo, sin modelos ni tokens."""
import json
import sys
import tempfile
import unittest
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import dashboard_rag  # noqa: E402
import examen_automatico as ea  # noqa: E402

CONFIG = {"busqueda.k": 8, "reorden.activo": True}
AHORA = datetime(2026, 12, 23, 12, 0, 0)


class CuandoToca(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.hist = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def _medicion(self, fecha="2026-12-20T10:00:00", config=CONFIG, examen="e1"):
        r = {"fecha": fecha, "corpus": "c", "configuracion": config, "huella_configuracion": dashboard_rag.huella_de(config),
             "huella_examen": examen, "kpis": {}}
        (self.hist / f"{fecha[:10]}-c-tablero.json").write_text(json.dumps(r), encoding="utf-8")

    def _motivo(self, config=CONFIG, examen="e1"):
        return ea.motivo_para_medir("c", ahora=AHORA, historial=self.hist, configuracion=config, huella_examen=examen)

    def test_sin_mediciones_toca(self):
        self.assertIn("ninguna medición", self._motivo())

    def test_todo_igual_y_reciente_no_toca(self):
        self._medicion()
        self.assertIsNone(self._motivo())

    def test_cambia_una_perilla(self):
        self._medicion()
        m = self._motivo(config={**CONFIG, "busqueda.k": 5})
        self.assertIn("perilla", m); self.assertIn("busqueda.k", m)

    def test_cambia_el_examen(self):
        self._medicion()
        self.assertIn("examen", self._motivo(examen="e2"))

    def test_medicion_vieja_sin_huella_de_examen_no_dispara_por_examen(self):
        self._medicion(examen=None)
        self.assertIsNone(self._motivo(examen="e2"))

    def test_treinta_dias_toca_la_de_seguridad(self):
        self._medicion(fecha="2026-11-23T12:00:00")
        self.assertIn("30 días", self._motivo())
        self._medicion(fecha="2026-11-24T12:00:00")   # la última manda: 29 días
        self.assertIsNone(self._motivo())

    def test_huella_del_examen_cambia_si_cambia_una_pregunta(self):
        d = Path(self.tmp.name) / "evals"
        d.mkdir()
        (d / "golden-c.json").write_text('{"preguntas": []}', encoding="utf-8")
        h1 = dashboard_rag.huella_examen("c", d)
        (d / "golden-c-chat.json").write_text('{"preguntas": [1]}', encoding="utf-8")
        self.assertNotEqual(h1, dashboard_rag.huella_examen("c", d))
        self.assertIsNone(dashboard_rag.huella_examen("otro", d))


class ElHilo(unittest.TestCase):
    def _examen(self, motivo, medir):
        avisos = []
        return ea.ExamenAutomatico("c", motivo=lambda c: motivo, medir=medir, avisar=avisos.append), avisos

    def test_si_toca_mide_y_avisa(self):
        llamadas = []
        ex, avisos = self._examen("cambió una perilla", lambda: llamadas.append(1))
        self.assertTrue(ex.revisar_una_vez())
        self.assertEqual(llamadas, [1]); self.assertFalse(ex.estado["midiendo"])
        self.assertTrue(any("cambió una perilla" in a for a in avisos))

    def test_si_no_toca_no_mide(self):
        ex, _ = self._examen(None, lambda: self.fail("no debía medir"))
        self.assertFalse(ex.revisar_una_vez())

    def test_un_fallo_no_tumba_nada(self):
        def falla():
            raise RuntimeError("sin tarjeta")
        ex, avisos = self._examen("pasaron 30 días", falla)
        self.assertFalse(ex.revisar_una_vez())
        self.assertEqual(ex.estado["error"], "RuntimeError"); self.assertIn("mañana", avisos[-1])

    def test_detener_antes_de_la_espera_no_revisa(self):
        ex = ea.ExamenAutomatico("c", espera=30, motivo=lambda c: self.fail("no debía revisar"), avisar=lambda t: None)
        ex.iniciar(); ex.detener(); ex._hilo.join(2)
        self.assertFalse(ex._hilo.is_alive())


if __name__ == "__main__":
    unittest.main()
