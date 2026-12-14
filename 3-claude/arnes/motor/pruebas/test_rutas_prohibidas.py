"""`.env` y `.git` no se leen ni se escriben, aunque cambien las mayúsculas o se agregue un punto al final (Windows abre el mismo archivo).

    python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -p "test_rutas_prohibidas.py" -v
"""
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

from comprobaciones import ARCHIVO_ENV  # noqa: E402
from guardia import decidir  # noqa: E402
from permisos import cargar_catalogo, prohibida, puede_editar  # noqa: E402

MALAS = [".env", ".ENV", ".Env", "src/.ENV", ".env.local", ".ENV.LOCAL", "backend/.Env.Production", ".env.", ".env ", ".ENV::$DATA",
         ".git", ".GIT", ".git/config", ".Git/hooks/pre-commit", "sub/.GIT/config", ".git./config", "src\\.ENV",
         ".env.example.local", ".env.examples", ".env.production.example", ".env.sample", "src/.env.example/.env"]
BUENAS = ["src/env.ts", "src/environment.ts", ".envrc", ".gitignore", ".github/workflows/x.yml", ".gitkeep", "docs/git.md", "config.env.example.md",
          ".env.example", "backend/.env.example", ".ENV.EXAMPLE"]   # A99: solo la lista de nombres, nunca otra variante
ABIERTO = {"agentes": {"x": {"herramientas": ["leer-archivo", "editar-codigo", "escribir-documento"], "rutas": {"incluye": ["**"]}}}}


class RutasProhibidas(unittest.TestCase):
    def test_reconoce_las_prohibidas_se_escriban_como_se_escriban(self):
        for ruta in MALAS:
            self.assertTrue(prohibida(ruta), repr(ruta))

    def test_no_prohibe_de_mas(self):
        for ruta in BUENAS:
            self.assertFalse(prohibida(ruta), repr(ruta))

    def test_ni_un_permiso_abierto_deja_editarlas(self):
        for ruta in MALAS:
            self.assertFalse(puede_editar(ABIERTO, "x", ruta), repr(ruta))
        for ruta in BUENAS:
            self.assertTrue(puede_editar(ABIERTO, "x", ruta), repr(ruta))

    def test_la_guardia_niega_leer_y_escribir_en_la_copia_y_en_los_documentos(self):
        catalogo = cargar_catalogo()
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            copia, docs = Path(tmp) / "copia", Path(tmp) / "docs"
            (docs / "x").mkdir(parents=True)
            copia.mkdir()
            (copia / ".ENV.local").write_text("CLAVE=1", encoding="utf-8")   # existe en disco con mayúsculas
            for ruta in (".ENV", ".ENV.local", "nuevo/.Env", ".GIT/config"):
                for herramienta, pedida in (("Read", ruta), ("Write", ruta), ("Edit", ruta), ("Write", f"{docs.as_posix()}/x/{ruta}"),
                                            ("Read", f"{docs.as_posix()}/x/{ruta}")):
                    ok, _ = decidir(ABIERTO, catalogo, "x", herramienta, {"file_path": pedida}, copia, docs)
                    self.assertFalse(ok, f"{herramienta} {pedida!r}")

    def test_la_guardia_deja_leer_y_escribir_el_env_example_y_nada_mas(self):
        catalogo = cargar_catalogo()
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            copia, docs = Path(tmp) / "copia", Path(tmp) / "docs"
            (docs / "x").mkdir(parents=True)
            copia.mkdir()
            for herramienta in ("Read", "Write", "Edit"):
                self.assertTrue(decidir(ABIERTO, catalogo, "x", herramienta, {"file_path": ".env.example"}, copia, docs)[0], herramienta)
                for otra in (".env.example.local", ".env.local", ".env"):
                    self.assertFalse(decidir(ABIERTO, catalogo, "x", herramienta, {"file_path": otra}, copia, docs)[0], f"{herramienta} {otra}")

    def test_la_revision_de_secretos_tambien_ve_las_mayusculas(self):
        for ruta in (".ENV", "src/.Env.local"):
            self.assertTrue(ARCHIVO_ENV.search(ruta), ruta)


if __name__ == "__main__":
    unittest.main()
