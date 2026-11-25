"""Pruebas de scripts/verificar-zonas.py (modo --commits) y scripts/buscar-claves.py.

Solo biblioteca estándar. Se corren con:
    python -I -m unittest discover -s scripts/pruebas
"""

import importlib.util
import os
import subprocess
import sys
import tempfile
import unittest

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def cargar(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(RAIZ, "scripts", archivo))
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


zonas = cargar("verificar_zonas", "verificar-zonas.py")
claves = cargar("buscar_claves", "buscar-claves.py")


class PrefijoDeCommit(unittest.TestCase):
    def test_reconoce_las_herramientas(self):
        self.assertEqual(zonas.herramienta_de_commit("[gemini] algo"), "gemini")
        self.assertEqual(zonas.herramienta_de_commit("[Claude] algo"), "claude")
        self.assertIsNone(zonas.herramienta_de_commit("Merge pull request #1"))
        self.assertIsNone(zonas.herramienta_de_commit(""))

    def test_gemini_solo_en_su_carpeta(self):
        self.assertEqual(zonas.violaciones_de_commit("gemini", ["1-gemini/a.js"]), [])
        malos = zonas.violaciones_de_commit("gemini", ["1-gemini/a.js", "NOTAS.md"])
        self.assertEqual([r for r, _ in malos], ["NOTAS.md"])

    def test_claude_no_entra_a_gemini_pero_puede_venir_de_humano(self):
        # un commit [claude] de una rama humano/ puede tocar 2-contrato/ y scripts/
        self.assertEqual(zonas.violaciones_de_commit("claude", ["2-contrato/x.md", "scripts/y.py"]), [])
        malos = zonas.violaciones_de_commit("claude", ["1-gemini/visual/a.js"])
        self.assertEqual([r for r, _ in malos], ["1-gemini/visual/a.js"])


class RangoDeCommits(unittest.TestCase):
    def git(self, *args):
        subprocess.run(["git", *args], cwd=self.dir, check=True, capture_output=True)

    def commit(self, archivo, asunto):
        ruta = os.path.join(self.dir, archivo)
        os.makedirs(os.path.dirname(ruta), exist_ok=True)
        with open(ruta, "a", encoding="utf-8") as f:
            f.write("x\n")
        self.git("add", ".")
        self.git("-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", asunto)
        r = subprocess.run(["git", "rev-parse", "HEAD"], cwd=self.dir, capture_output=True, text=True)
        return r.stdout.strip()

    def revisar(self, rango):
        antes = os.getcwd()
        os.chdir(self.dir)
        try:
            return zonas.revisar_commits(rango)
        finally:
            os.chdir(antes)

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = self.tmp.name
        self.git("init", "-q", ".")
        self.base = self.commit("1-gemini/a.txt", "[gemini] inicial")

    def tearDown(self):
        self.tmp.cleanup()

    def test_commits_en_su_zona_pasan(self):
        self.commit("1-gemini/b.txt", "[gemini] bien")
        fin = self.commit("3-claude/c.txt", "[claude] bien")
        self.assertEqual(self.revisar(f"{self.base}..{fin}"), 0)

    def test_gemini_fuera_de_su_zona_falla(self):
        self.commit("NOTAS.md", "[gemini] mal")
        fin = self.commit("1-gemini/b.txt", "[gemini] bien")
        self.assertEqual(self.revisar(f"{self.base}..{fin}"), 1)

    def test_commit_sin_prefijo_se_ignora(self):
        fin = self.commit("NOTAS.md", "arreglo de una persona")
        self.assertEqual(self.revisar(f"{self.base}..{fin}"), 0)

    def test_primera_subida_con_ceros_revisa_solo_la_punta(self):
        self.assertEqual(self.revisar("0" * 40 + "..HEAD"), 0)


class EscanerDeClaves(unittest.TestCase):
    def hallazgo(self, texto):
        for _, patron in claves.PATRONES:
            if patron.search(texto):
                return True
        return False

    def test_detecta_formas_comunes(self):
        falsa = "sk-ant-api03-" + "A1b2C3d4E5" * 3
        self.assertTrue(self.hallazgo(f'x = "{falsa}"'))
        self.assertTrue(self.hallazgo("-----BEGIN RSA PRIVATE KEY-----"))  # claves:ok es solo el encabezado, para probar el detector
        self.assertTrue(self.hallazgo('api_key = "' + "a1B2c3D4" * 4 + '"'))

    def test_no_marca_texto_normal(self):
        self.assertFalse(self.hallazgo("la clave se guarda en variables de entorno"))
        self.assertFalse(self.hallazgo("token = os.environ['TOKEN']"))
        self.assertFalse(self.hallazgo("sk-corto"))


if __name__ == "__main__":
    unittest.main()
