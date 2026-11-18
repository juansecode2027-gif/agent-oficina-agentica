"""Pruebas de los repositorios ficticios y de `materializar.py`. No llaman a Claude ni instalan nada.

    python -I -m unittest discover -s 3-claude/evals/repos-de-prueba/pruebas -v
"""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

AQUI = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(AQUI))

import materializar as m  # noqa: E402


def git(carpeta, *args):
    return subprocess.run(["git", "-C", str(carpeta), *args], check=True, capture_output=True, text=True, encoding="utf-8").stdout.strip()


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)

    def fixture(self, nombre="piso/caso", archivos=None, base="fixtures"):
        carpeta = self.raiz / base / nombre
        for ruta, contenido in (archivos or {"README.md": b"# FICTICIO\n", "src/a.txt": b"uno\n"}).items():
            f = carpeta / ruta
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_bytes(contenido)
        return carpeta


class Materializar(Base):
    def test_crea_un_repositorio_nuevo_con_un_solo_commit_y_los_archivos(self):
        f = self.fixture()
        destino = self.raiz / "salida"
        commit = m.materializar(f, destino)
        self.assertEqual(git(destino, "rev-parse", "HEAD"), commit)
        self.assertEqual(git(destino, "rev-list", "--count", "HEAD"), "1")
        self.assertEqual(git(destino, "status", "--porcelain"), "")
        self.assertEqual((destino / "src" / "a.txt").read_bytes(), b"uno\n")

    def test_el_mismo_repositorio_da_el_mismo_commit_siempre(self):
        f = self.fixture()
        self.assertEqual(m.materializar(f, self.raiz / "a"), m.materializar(f, self.raiz / "b"))

    def test_los_saltos_de_linea_no_cambian_el_commit(self):
        # mismo piso y caso en dos carpetas: el mensaje del commit es igual y solo cambian los saltos de línea
        con_lf = self.fixture("p/c", {"README.md": b"# FICTICIO\nlinea\n"}, base="lf")
        con_crlf = self.fixture("p/c", {"README.md": b"# FICTICIO\r\nlinea\r\n"}, base="crlf")
        self.assertEqual(m.materializar(con_lf, self.raiz / "a"), m.materializar(con_crlf, self.raiz / "b"))

    def test_no_copia_node_modules_ni_dist(self):
        f = self.fixture("p/c", {"README.md": b"x\n", "node_modules/pkg/i.js": b"x", "dist/a.js": b"x"})
        destino = self.raiz / "salida"
        m.materializar(f, destino)
        self.assertFalse((destino / "node_modules").exists())
        self.assertFalse((destino / "dist").exists())

    def test_se_niega_a_crear_el_repositorio_dentro_de_la_oficina(self):
        f = self.fixture()
        dentro = m.RAIZ_REPO / "no-debe-existir-x"
        with self.assertRaisesRegex(m.MaterializarError, "dentro del repositorio"):
            m.materializar(f, dentro)
        self.assertFalse(dentro.exists())

    def test_se_niega_si_el_destino_ya_tiene_contenido(self):
        f = self.fixture()
        destino = self.raiz / "ocupado"
        destino.mkdir()
        (destino / "algo.txt").write_text("x", encoding="utf-8")
        with self.assertRaisesRegex(m.MaterializarError, "ya tiene contenido"):
            m.materializar(f, destino)

    def test_listar_solo_muestra_piso_y_caso(self):
        self.fixture("frontend-ux/f01")
        self.fixture("backend-apis/b01")
        self.assertEqual(m.listar(self.raiz / "fixtures"), ["backend-apis/b01", "frontend-ux/f01"])


class RepositoriosReales(unittest.TestCase):
    """Todo repositorio ficticio del proyecto debe decir que es ficticio (decisión A70)."""

    def test_hay_repositorios_y_todos_dicen_que_son_ficticios(self):
        repos = m.listar()
        self.assertTrue(repos)
        for nombre in repos:
            readme = AQUI / nombre / "README.md"
            self.assertTrue(readme.is_file(), f"{nombre} no tiene README.md")
            self.assertIn("FICTICIO", readme.read_text(encoding="utf-8"), f"el README de {nombre} no avisa que es ficticio")

    def test_todos_se_pueden_convertir_en_repositorio_de_git(self):
        for nombre in m.listar():
            with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
                commit = m.materializar(AQUI / nombre, Path(t) / "r")
                self.assertRegex(commit, r"^[0-9a-f]{40}$")
                self.assertEqual(git(Path(t) / "r", "status", "--porcelain"), "")


if __name__ == "__main__":
    unittest.main()
