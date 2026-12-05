"""Pruebas de la elección del entorno con tarjeta y de `solo_gpu`, sin tarjeta ni modelos reales."""
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import tarjeta  # noqa: E402
from reordenador import reordenador_por_defecto  # noqa: E402


class Elegir(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.py = Path(self.tmp.name) / "python.exe"
        self.py.write_text("", encoding="utf-8")
        self.env = {"RAG_PYTHON_GPU": str(self.py)}

    def tearDown(self):
        self.tmp.cleanup()

    def elegir(self, codigo=0, **k):
        return tarjeta.python_con_tarjeta(k.get("env", self.env), actual=k.get("actual", sys.executable),
                                          correr=lambda *a, **kw: types.SimpleNamespace(returncode=codigo))

    def test_cambia_si_el_entorno_ve_la_tarjeta(self):
        self.assertEqual(self.elegir(), self.py)

    def test_sigue_si_no_ve_la_tarjeta_o_esta_bloqueado(self):
        self.assertIsNone(self.elegir(codigo=3))
        self.assertIsNone(self.elegir(codigo=1))

    def test_sigue_si_no_se_puede_ejecutar(self):
        def falla(*a, **k):
            raise OSError("bloqueado")

        self.assertIsNone(tarjeta.python_con_tarjeta(self.env, actual=sys.executable, correr=falla))

    def test_no_relanza_dos_veces_ni_sobre_si_mismo(self):
        self.assertIsNone(self.elegir(env={**self.env, tarjeta.YA_CAMBIADO: "1"}))
        self.assertIsNone(self.elegir(actual=str(self.py)))

    def test_sin_entorno_no_hace_nada(self):
        self.assertIsNone(self.elegir(env={"RAG_PYTHON_GPU": str(self.py) + ".no"}))


class SoloGpu(unittest.TestCase):
    CORPUS = {"reorden": {"activo": True, "solo_gpu": True, "modelo": "m-prueba", "revision": "r"}}

    def pedir(self, hay):
        torch = types.SimpleNamespace(cuda=types.SimpleNamespace(is_available=lambda: hay))
        with mock.patch.dict(sys.modules, {"torch": torch, "sentence_transformers": types.ModuleType("sentence_transformers")}):
            return reordenador_por_defecto(self.CORPUS)

    def test_sin_tarjeta_no_reordena(self):
        self.assertIsNone(self.pedir(False))

    def test_con_tarjeta_reordena_y_se_carga_una_vez(self):
        uno = self.pedir(True)
        self.assertEqual(uno.modelo, "m-prueba")
        self.assertIs(uno, self.pedir(True))


if __name__ == "__main__":
    unittest.main()
