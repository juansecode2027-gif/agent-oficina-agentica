"""Pruebas de la segunda puerta del «no sé» (nota del reordenador) y de la medición de rechazo."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import indicadores  # noqa: E402
from buscador import buscar  # noqa: E402
from indexador import indexar  # noqa: E402


class NotaFija:
    modelo = "fijo"

    def __init__(self, nota):
        self.nota = nota

    def puntuar(self, pregunta, textos):
        return [self.nota] * len(textos)


def corpus(umbral=None):
    reorden = {"activo": False, "candidatos": 10}
    if umbral is not None:
        reorden["umbral_nota"] = umbral
    return {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 2, "candidatos": 30}, "reorden": reorden}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        raiz = Path(self.tmp.name) / "repo"
        raiz.mkdir()
        for n in range(3):
            (raiz / f"d{n}.md").write_text(f"# D{n}\n\nEl loop da tres vueltas {n}.\n", encoding="utf-8")
        self.db = Path(self.tmp.name) / "rag.sqlite"
        indexar(corpus(), embebedor=None, db=self.db, raiz=raiz, con_traza=False)

    def tearDown(self):
        self.tmp.cleanup()


class SegundaPuerta(Base):
    def test_nota_baja_dice_no_se_y_no_devuelve_trozos(self):
        r = buscar(corpus(0.05), "loop vueltas", db=self.db, embebedor=None, reordenador=NotaFija(0.01))
        self.assertTrue(r["no_se"])
        self.assertEqual(r["resultados"], [])
        self.assertIn("reordenador", r["motivo"])

    def test_nota_suficiente_responde(self):
        r = buscar(corpus(0.05), "loop vueltas", db=self.db, embebedor=None, reordenador=NotaFija(0.9))
        self.assertFalse(r["no_se"])
        self.assertTrue(r["resultados"])

    def test_sin_umbral_no_hay_segunda_puerta(self):
        r = buscar(corpus(), "loop vueltas", db=self.db, embebedor=None, reordenador=NotaFija(0.0))
        self.assertFalse(r["no_se"])

    def test_sin_reordenador_no_hay_segunda_puerta(self):
        r = buscar(corpus(0.05), "loop vueltas", db=self.db, embebedor=None, reordenador=None)
        self.assertFalse(r["no_se"])


class MedirRechazo(Base):
    def test_cuenta_los_no_se_por_tipo(self):
        archivo = Path(self.tmp.name) / "sin.json"
        archivo.write_text(json.dumps({"meta_rechazo": 0.8, "preguntas": [
            {"id": "s1", "pregunta": "xyzzy plugh", "tipo": "fuera"},
            {"id": "s2", "pregunta": "loop vueltas", "tipo": "oficina"},
        ]}), encoding="utf-8")
        r = indicadores.medir_rechazo(corpus(), archivo, k=2, db=self.db, embebedor=None)
        self.assertEqual(r["preguntas"], 2)
        self.assertEqual(r["tasa_rechazo"], 0.5)
        self.assertEqual(r["por_tipo"], {"fuera": 1.0, "oficina": 0.0})
        self.assertEqual(r["no_rechazadas"], ["loop vueltas"])
        self.assertEqual(r["meta"], 0.8)


class ExamenSinRespuesta(unittest.TestCase):
    def test_el_archivo_del_corpus_es_valido(self):
        g = json.loads((Path(__file__).resolve().parents[1] / "evals" / "golden-biblioteca-oficina-sin-respuesta.json").read_text(encoding="utf-8"))
        ids = [q["id"] for q in g["preguntas"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(q["tipo"] in {"fuera", "oficina", "datos"} for q in g["preguntas"]))


if __name__ == "__main__":
    unittest.main()
