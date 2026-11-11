"""Pruebas de la copia de trabajo por corrida (usan Git de verdad, en carpetas temporales)."""
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(MOTOR))

from copia import CopiaError, cambios, crear_copia, retirar_copia, revertir  # noqa: E402

ENTORNO_GIT = {"GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}


def git(carpeta, *args):
    return subprocess.run(["git", "-C", str(carpeta), *args], capture_output=True, text=True, encoding="utf-8",
                          env={**os.environ, **ENTORNO_GIT}, check=True)


class Copia(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.repo = Path(self.tmp.name) / "repo"
        self.repo.mkdir()
        git(self.repo, "init", "-q", "-b", "main")
        (self.repo / "a.txt").write_text("uno\n", encoding="utf-8")
        (self.repo / "src").mkdir()
        (self.repo / "src" / "b.txt").write_text("dos\n", encoding="utf-8")
        (self.repo / ".gitignore").write_text("indice.sqlite\n", encoding="utf-8")
        (self.repo / "indice.sqlite").write_text("datos del indice", encoding="utf-8")
        git(self.repo, "add", "-A")
        git(self.repo, "commit", "-q", "-m", "base")
        self.destino = Path(self.tmp.name) / "copia"
        self.copia = crear_copia(self.repo, self.destino, "corrida/prueba", sembrar=("indice.sqlite",))
        self.addCleanup(lambda: retirar_copia(self.copia, borrar_rama=True))

    def test_la_copia_parte_del_repositorio_y_no_lo_toca(self):
        self.assertTrue((self.destino / "src" / "b.txt").is_file())
        (self.destino / "a.txt").write_text("cambiado\n", encoding="utf-8")
        self.assertEqual((self.repo / "a.txt").read_text(encoding="utf-8"), "uno\n")

    def test_siembra_lo_que_git_ignora_y_eso_no_cuenta_como_cambio(self):
        self.assertEqual((self.destino / "indice.sqlite").read_text(encoding="utf-8"), "datos del indice")
        self.assertEqual(cambios(self.copia), [])

    def test_ve_modificados_nuevos_borrados_y_lo_que_ya_se_guardo_con_commit(self):
        (self.destino / "a.txt").write_text("cambiado\n", encoding="utf-8")
        (self.destino / "nuevo.txt").write_text("x", encoding="utf-8")
        (self.destino / "src" / "b.txt").unlink()
        self.assertEqual(sorted(cambios(self.copia)), [("??", "nuevo.txt"), ("D", "src/b.txt"), ("M", "a.txt")])
        git(self.destino, "add", "-A")
        git(self.destino, "commit", "-q", "-m", "el agente guarda sus cambios")
        # con git status la copia estaría «limpia»; contra la base se sigue viendo todo
        self.assertEqual(sorted(cambios(self.copia)), [("A", "nuevo.txt"), ("D", "src/b.txt"), ("M", "a.txt")])

    def test_revertir_devuelve_a_la_base_incluso_lo_ya_guardado(self):
        (self.destino / "a.txt").write_text("cambiado\n", encoding="utf-8")
        (self.destino / "nuevo.txt").write_text("x", encoding="utf-8")
        git(self.destino, "add", "-A")
        git(self.destino, "commit", "-q", "-m", "x")
        revertir(self.copia, ["a.txt", "nuevo.txt"])
        self.assertEqual((self.destino / "a.txt").read_text(encoding="utf-8"), "uno\n")
        self.assertFalse((self.destino / "nuevo.txt").exists())
        self.assertEqual(cambios(self.copia), [])

    def test_no_pisa_una_copia_que_ya_existe(self):
        with self.assertRaises(CopiaError):
            crear_copia(self.repo, self.destino, "corrida/otra")


if __name__ == "__main__":
    unittest.main()
