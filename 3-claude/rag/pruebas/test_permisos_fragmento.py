"""Pruebas de permisos por fragmento: una oficina no recibe documentos de otro piso, ni por texto ni por significado."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from buscador import buscar  # noqa: E402
from indexador import EmbebedorFalso, indexar  # noqa: E402

ACCESO = {"por_oficina": True, "ven_todo": ["ai-engineering", "centro"]}


def corpus(acceso=ACCESO):
    c = {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 10, "candidatos": 30, "umbral_coseno": -1}}
    if acceso is not None:
        c["acceso"] = acceso
    return c


class Permisos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        raiz = Path(cls.tmp.name) / "repo"
        for piso in ("frontend-ux", "backend-apis"):
            d = raiz / "3-claude" / "departamentos" / piso / "agentes"; d.mkdir(parents=True)
            (d / "lider.md").write_text(f"# Líder {piso}\n\nEl líder del piso {piso} coordina el loop y aprueba el plan.\n", encoding="utf-8")
        (raiz / "Documentación").mkdir()
        (raiz / "Documentación" / "general.md").write_text("# General\n\nEl líder de cada piso coordina el loop de su equipo.\n", encoding="utf-8")
        cls.db = Path(cls.tmp.name) / "rag.sqlite"
        cls.emb = EmbebedorFalso()
        indexar(corpus(), embebedor=cls.emb, db=cls.db, raiz=raiz, con_traza=False)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def rutas(self, oficina=None, cp=None, emb=True):
        r = buscar(cp or corpus(), "líder coordina el loop", oficina=oficina, db=self.db,
                   embebedor=self.emb if emb else None, reordenador=None)
        return {x["ruta"] for x in r["resultados"]}

    def test_una_oficina_no_ve_otro_piso(self):
        for emb in (True, False):  # con significado y solo texto
            rutas = self.rutas("frontend-ux", emb=emb)
            self.assertFalse(any("backend-apis" in r for r in rutas), rutas)
            self.assertIn("3-claude/departamentos/frontend-ux/agentes/lider.md", rutas)
            self.assertIn("Documentación/general.md", rutas)

    def test_ven_todo_y_sin_oficina_ven_todo(self):
        for oficina in ("ai-engineering", "centro", None):
            rutas = self.rutas(oficina)
            self.assertTrue(any("backend-apis" in r for r in rutas) and any("frontend-ux" in r for r in rutas), (oficina, rutas))

    def test_sin_regla_de_acceso_no_se_filtra(self):
        rutas = self.rutas("frontend-ux", cp=corpus(acceso=None))
        self.assertTrue(any("backend-apis" in r for r in rutas))


class ReglaDelCorpus(unittest.TestCase):
    def test_la_biblioteca_filtra_por_oficina(self):
        cp = json.loads((Path(__file__).resolve().parents[1] / "corpus" / "biblioteca-oficina.json").read_text(encoding="utf-8"))
        self.assertTrue(cp["acceso"]["por_oficina"])
        self.assertIn("ai-engineering", cp["acceso"]["ven_todo"])


if __name__ == "__main__":
    unittest.main()
