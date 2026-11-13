"""Pruebas del registro de la memoria procedimental (carpetas temporales, sin gastar tokens)."""
import hashlib
import json
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

REAL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REAL / "memoria" / "procedimental"))

import registro as R  # noqa: E402

FICHA = "---\nid: analista-ia\nnombre: A\nrol: solo-lectura\nmodelo: sonnet\nversion: 0.2.1\nestado: borrador\n---\n# A\n"
RUBRICA = "---\nid: evaluacion\nversion: 1.0.0\nestado: borrador\n---\n# R\n"


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.rc = Path(self.tmp.name) / "3-claude"
        d = self.rc / "departamentos" / "piso-x"
        (d / "agentes").mkdir(parents=True)
        (d / "rubricas").mkdir()
        (d / "agentes" / "analista-ia.md").write_text(FICHA, encoding="utf-8")
        (d / "rubricas" / "evaluacion.md").write_text(RUBRICA, encoding="utf-8")
        (d / "rubricas" / "LEEME.md").write_text("# sin encabezado\n", encoding="utf-8")
        (self.rc / "departamentos" / "_plantilla" / "agentes").mkdir(parents=True)
        (self.rc / "departamentos" / "_plantilla" / "agentes" / "x.md").write_text(FICHA, encoding="utf-8")
        (self.rc / "arnes" / "grafo").mkdir(parents=True)
        (self.rc / "arnes" / "grafo" / "piso-x.json").write_text(json.dumps({"id": "piso-x", "piso": "piso-x", "version_arnes": "1.1", "pasos": []}), encoding="utf-8")
        self.vig = Path(self.tmp.name) / "vigente.json"

    def aprobar(self, **kw):
        return R.aprobar(kw.pop("claves", None), "Juanse", raiz_claude=self.rc, ruta=self.vig, hoy=date(2026, 11, 20), **kw)


class Inventario(Base):
    def test_encuentra_fichas_rubricas_y_grafos_y_deja_fuera_plantilla_y_leeme(self):
        inv = R.inventario(self.rc)
        self.assertEqual(sorted(inv), ["ficha:piso-x/analista-ia", "grafo:piso-x/piso-x", "rubrica:piso-x/evaluacion"])
        self.assertEqual((inv["ficha:piso-x/analista-ia"]["version"], inv["grafo:piso-x/piso-x"]["version"]), ("0.2.1", "1.1"))

    def test_el_hash_de_la_rubrica_es_el_mismo_que_anota_la_traza(self):
        esperado = hashlib.sha256(RUBRICA.encode("utf-8")).hexdigest()[:12]   # así lo calcula ejecutor_claude_code
        self.assertEqual(R.inventario(self.rc)["rubrica:piso-x/evaluacion"]["sha"], esperado)

    def test_el_inventario_real_del_proyecto_se_puede_leer(self):
        inv = R.inventario(REAL)
        self.assertTrue(any(k.startswith("ficha:ai-engineering/") for k in inv))
        self.assertIn("rubrica:ai-engineering/evaluacion", inv)


class Aprobacion(Base):
    def test_sin_registro_nada_esta_aprobado(self):
        est = R.estado(R.inventario(self.rc), R.cargar_vigente(self.vig))
        self.assertEqual(set(est.values()), {"sin aprobar"})

    def test_aprobar_una_cosa_deja_solo_esa_vigente_y_anota_quien_y_cuando(self):
        self.assertEqual(self.aprobar(claves=["ficha:piso-x/analista-ia"]), ["ficha:piso-x/analista-ia"])
        vig = R.cargar_vigente(self.vig)
        self.assertEqual((vig["ficha:piso-x/analista-ia"]["aprobado_por"], vig["ficha:piso-x/analista-ia"]["fecha"]), ("Juanse", "2026-11-20"))
        est = R.estado(R.inventario(self.rc), vig)
        self.assertEqual(est["ficha:piso-x/analista-ia"], "vigente")
        self.assertEqual(est["rubrica:piso-x/evaluacion"], "sin aprobar")

    def test_si_el_texto_cambia_despues_de_aprobar_aparece_como_cambiado(self):
        self.aprobar(todo=True)
        (self.rc / "departamentos/piso-x/agentes/analista-ia.md").write_text(FICHA + "una línea más\n", encoding="utf-8")
        est = R.estado(R.inventario(self.rc), R.cargar_vigente(self.vig))
        self.assertEqual(est["ficha:piso-x/analista-ia"], "cambiado")
        self.assertEqual(est["rubrica:piso-x/evaluacion"], "vigente")

    def test_lo_que_se_borra_sale_retirado_y_aprobar_todo_lo_limpia(self):
        self.aprobar(todo=True)
        (self.rc / "departamentos/piso-x/rubricas/evaluacion.md").unlink()
        self.assertEqual(R.estado(R.inventario(self.rc), R.cargar_vigente(self.vig))["rubrica:piso-x/evaluacion"], "retirado")
        self.aprobar(todo=True)
        self.assertNotIn("rubrica:piso-x/evaluacion", R.cargar_vigente(self.vig))

    def test_exige_quien_aprueba_y_rechaza_claves_que_no_existen(self):
        with self.assertRaises(ValueError):
            R.aprobar(["ficha:piso-x/analista-ia"], "  ", raiz_claude=self.rc, ruta=self.vig)
        with self.assertRaises(KeyError):
            self.aprobar(claves=["ficha:piso-x/fantasma"])
        self.assertFalse(self.vig.exists())      # un intento fallido no deja nada escrito

    def test_aprobar_no_edita_las_fichas(self):
        antes = (self.rc / "departamentos/piso-x/agentes/analista-ia.md").read_bytes()
        self.aprobar(todo=True)
        self.assertEqual((self.rc / "departamentos/piso-x/agentes/analista-ia.md").read_bytes(), antes)


class UsoDeLaCorrida(Base):
    RESUMEN = {"pasos": [{"agente": "analista-ia", "ficha": {"version": "0.2.1", "estado": "borrador"}},
                         {"agente": "evaluador-ia", "rubrica": {"nombre": "evaluacion", "version": "1.0.0", "sha": None}}]}

    def resumen(self):
        r = json.loads(json.dumps(self.RESUMEN))
        r["pasos"][1]["rubrica"]["sha"] = R.inventario(self.rc)["rubrica:piso-x/evaluacion"]["sha"]
        return r

    def test_sin_aprobar_la_corrida_no_cuenta_como_aprobada(self):
        u = R.uso_de_la_corrida(self.resumen(), {})
        self.assertEqual((u["fichas"], u["rubricas"], u["todo_aprobado"]), ({"analista-ia": "sin aprobar"}, {"evaluacion": "sin aprobar"}, False))

    def test_con_todo_aprobado_la_corrida_usa_lo_vigente(self):
        self.aprobar(todo=True)
        self.assertTrue(R.uso_de_la_corrida(self.resumen(), R.cargar_vigente(self.vig))["todo_aprobado"])

    def test_una_ficha_con_otra_version_se_marca(self):
        self.aprobar(todo=True)
        r = self.resumen()
        r["pasos"][0]["ficha"]["version"] = "0.1.0"
        u = R.uso_de_la_corrida(r, R.cargar_vigente(self.vig))
        self.assertEqual(u["fichas"]["analista-ia"], "otra versión")
        self.assertFalse(u["todo_aprobado"])


class RubricasPorEnfoque(Base):
    def setUp(self):
        super().setUp()
        d = self.rc / "departamentos" / "piso-x" / "rubricas" / "enfoques" / "tokens"
        d.mkdir(parents=True)
        (d / "evaluacion.md").write_text("---\nid: tokens--evaluacion\nenfoque: tokens\nversion: 2.0.0\nestado: borrador\n---\n# R2\n", encoding="utf-8")
        (d.parent / "LEEME.md").write_text("# sin encabezado\n", encoding="utf-8")

    def test_la_rubrica_del_enfoque_entra_al_inventario_con_su_nombre_y_sin_pisar_la_base(self):
        inv = R.inventario(self.rc)
        self.assertIn("rubrica:piso-x/tokens/evaluacion", inv)
        self.assertIn("rubrica:piso-x/evaluacion", inv)
        self.assertEqual((inv["rubrica:piso-x/tokens/evaluacion"]["version"], inv["rubrica:piso-x/evaluacion"]["version"]), ("2.0.0", "1.0.0"))
        self.assertNotIn("rubrica:piso-x/LEEME", inv)

    def test_la_corrida_cruza_cada_rubrica_por_su_nombre_exacto(self):
        self.aprobar(claves=["rubrica:piso-x/tokens/evaluacion"])
        vig = R.cargar_vigente(self.vig)
        sha = R.inventario(self.rc)["rubrica:piso-x/tokens/evaluacion"]["sha"]
        con_enfoque = {"pasos": [{"agente": "evaluador-ia", "rubrica": {"nombre": "tokens/evaluacion", "version": "2.0.0", "sha": sha}}]}
        base = {"pasos": [{"agente": "evaluador-ia", "rubrica": {"nombre": "evaluacion", "version": "1.0.0", "sha": "x"}}]}
        self.assertEqual(R.uso_de_la_corrida(con_enfoque, vig)["rubricas"], {"tokens/evaluacion": "vigente"})
        self.assertEqual(R.uso_de_la_corrida(base, vig)["rubricas"], {"evaluacion": "sin aprobar"})   # la base no se confunde con la del enfoque


if __name__ == "__main__":
    unittest.main()
