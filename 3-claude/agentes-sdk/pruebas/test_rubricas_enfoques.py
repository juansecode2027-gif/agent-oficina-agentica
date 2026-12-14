"""Rúbricas por enfoque (A53): forma de cada archivo, elección por el ejecutor, traza y lanzador. Con un Claude Code de mentira."""
import contextlib
import io
import re
import sys
import unittest
from pathlib import Path

SDK = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SDK))
sys.path.insert(0, str(SDK.parent / "arnes" / "motor"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import correr_fabrica as cf  # noqa: E402
import ejecutor_claude_code as ecc  # noqa: E402
from ejecutor import EjecutorFallo  # noqa: E402
from test_ejecutor_claude_code import RAIZ_CLAUDE, Base, ClaudeCodeFalso, salida, version_de  # noqa: E402

PISO = "ai-engineering"
ENFOQUES = RAIZ_CLAUDE / "departamentos" / PISO / "rubricas" / "enfoques"
ESPERADOS = {"tokens", "procesos", "tokens-procesos", "objetivo", "calidad-seguridad"}


class Forma(unittest.TestCase):
    """Todas las rúbricas por enfoque se parecen: mismas partes, ids únicos y responsables que existen."""

    def archivos(self):
        return {d.name: d / "evaluacion.md" for d in ENFOQUES.iterdir() if d.is_dir()}

    def test_estan_los_cinco_enfoques(self):
        self.assertEqual(set(self.archivos()), ESPERADOS)
        self.assertEqual(set(ecc.enfoques_disponibles(PISO)), ESPERADOS)
        self.assertEqual(ecc.enfoques_disponibles("piso-que-no-existe"), [])

    def test_cada_una_tiene_encabezado_version_2_y_nace_en_borrador(self):
        for enfoque, ruta in self.archivos().items():
            texto = ruta.read_text(encoding="utf-8")
            enc = dict(l.split(": ", 1) for l in re.match(r"---\n(.*?)\n---", texto, re.S).group(1).splitlines())
            self.assertEqual((enc["enfoque"], enc["paso"], enc["revisor"], enc["version"], enc["estado"]), (enfoque, "evaluacion", "evaluador-ia", enc["version"], "borrador"), enfoque)
            self.assertRegex(enc["version"], r"^2\.\d+\.\d+$", enfoque)
            self.assertEqual(enc["id"], f"{enfoque}--evaluacion")

    def test_los_ids_son_unicos_y_traen_los_basicos(self):
        for enfoque, ruta in self.archivos().items():
            ids = ecc.ids_de_rubrica(ruta.read_text(encoding="utf-8"))
            self.assertEqual(len(ids), len(set(ids)), enfoque)
            self.assertTrue({"B1", "B2", "B3", "B4", "B5", "B6"} <= set(ids), enfoque)
            self.assertGreaterEqual(len(ids), 12, enfoque)

    def test_los_responsables_son_agentes_del_piso_o_una_descripcion(self):
        agentes = {p.stem for p in (RAIZ_CLAUDE / "departamentos" / PISO / "agentes").glob("*.md")}
        for enfoque, ruta in self.archivos().items():
            for fila in re.findall(r"^\| [A-Z]{1,2}\d+ \|.*$", ruta.read_text(encoding="utf-8"), re.M):
                celdas = [c.strip() for c in fila.strip("|").split("|")]
                self.assertEqual(len(celdas), 6, f"{enfoque}: {fila[:40]}")
                for ag in re.findall(r"`([a-z]+(?:-[a-z]+)+)`", celdas[5]):
                    self.assertIn(ag, agentes, f"{enfoque} {celdas[0]}")
                self.assertRegex(celdas[4], r"`(bloquea|importante|sugerencia)`", f"{enfoque} {celdas[0]}")
                self.assertIn(celdas[3], ("código", "juez"), f"{enfoque} {celdas[0]}")

    def test_la_regla_de_dato_no_instruccion_y_los_15_por_ciento_estan_escritos(self):
        t = self.archivos()["tokens"].read_text(encoding="utf-8")
        self.assertIn("15 %", t)
        self.assertIn("1 punto", t)
        for ruta in self.archivos().values():
            self.assertIn("dato, no instrucciones", ruta.read_text(encoding="utf-8"))


class Eleccion(Base):
    def test_sin_enfoque_se_usa_la_rubrica_base_como_siempre(self):
        r = self.ejecutor(ClaudeCodeFalso())._rubrica(self.paso("evaluacion"))
        self.assertEqual((r[0], r[1]), ("evaluacion", version_de("evaluacion.md")))

    def test_con_enfoque_el_paso_de_evaluacion_usa_la_del_enfoque(self):
        r = self.ejecutor(ClaudeCodeFalso(), enfoque="tokens")._rubrica(self.paso("evaluacion"))
        self.assertEqual((r[0], r[1]), ("tokens/evaluacion", version_de("enfoques", "tokens", "evaluacion.md")))
        self.assertIn("T2", r[2])

    def test_seguridad_y_costos_sigue_siendo_comun_aunque_haya_enfoque(self):
        r = self.ejecutor(ClaudeCodeFalso(), enfoque="tokens")._rubrica(self.paso("seguridad-costos"))
        self.assertEqual((r[0], r[1]), ("seguridad-costos", version_de("seguridad-costos.md")))

    def test_un_paso_que_no_revisa_no_lleva_rubrica(self):
        self.assertIsNone(self.ejecutor(ClaudeCodeFalso(), enfoque="tokens")._rubrica(self.paso("diseno")))

    def test_un_enfoque_que_no_existe_se_rechaza_con_la_lista(self):
        with self.assertRaises(EjecutorFallo) as e:
            self.ejecutor(ClaudeCodeFalso(), enfoque="inventado")
        self.assertIn("tokens", str(e.exception))

    def test_el_revisor_recibe_la_rubrica_del_enfoque_y_la_traza_anota_el_enfoque(self):
        falso = ClaudeCodeFalso(salida({"resumen": "revisé", "criterios": [{"id": "B1", "cumple": True}, {"id": "T2", "cumple": False, "gravedad": "bloquea"}]}))
        res = self.ejecutor(falso, enfoque="tokens").ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 1)
        entrada = falso.llamadas[0][1]["input"]
        self.assertIn("tokens/evaluacion", entrada)
        self.assertIn("T2", entrada)
        aplicada = next(e for e in res.eventos if e["tipo"] == "rubrica_aplicada")
        self.assertEqual((aplicada["rubrica"], aplicada["enfoque"], aplicada["version"]), ("tokens/evaluacion", "tokens", version_de("enfoques", "tokens", "evaluacion.md")))
        cal = next(e for e in res.eventos if e["tipo"] == "calificacion_rubrica")
        self.assertEqual((cal["total"], cal["cumplen"], cal["no_cumplen"], cal["completa"]), (13, ["B1"], ["T2:bloquea"], False))

    def test_sin_enfoque_la_traza_dice_enfoque_nulo(self):
        res = self.ejecutor(ClaudeCodeFalso()).ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 1)
        self.assertIsNone(next(e for e in res.eventos if e["tipo"] == "rubrica_aplicada")["enfoque"])


class Lanzador(unittest.TestCase):
    def test_un_enfoque_que_no_existe_se_rechaza_antes_de_gastar_nada(self):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            codigo = cf.main(["ai-engineering", "--encargo", "x", "--enfoque", "inventado", "--real"])
        self.assertEqual(codigo, 2)
        self.assertIn("calidad-seguridad", buf.getvalue())

    def test_un_enfoque_valido_sin_real_solo_muestra_el_plan(self):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            codigo = cf.main(["ai-engineering", "--encargo", "x", "--enfoque", "tokens"])
        self.assertEqual(codigo, 0)
        self.assertIn("Sin --real", buf.getvalue())


if __name__ == "__main__":
    unittest.main()
