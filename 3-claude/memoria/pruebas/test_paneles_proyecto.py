"""Pruebas de los datos del Tablero del proyecto («Dos puertas»). Sin gastar tokens.

    python -I -m unittest discover -s 3-claude/memoria/pruebas -v
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
RAIZ_REPO = RAIZ_CLAUDE.parent
sys.path.insert(0, str(RAIZ_CLAUDE / "memoria"))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import paneles_proyecto  # noqa: E402
import publicar  # noqa: E402
from cola import Cola  # noqa: E402
from estado import Estado  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402

EJEMPLO = RAIZ_REPO / "2-contrato" / "datos-ejemplo" / "paneles-proyecto.ejemplo.json"


def _faltan(a, b, ruta="", acumulado=None):
    """Claves del ejemplo que no están en lo real (el contrato: lo real trae todo lo que el ejemplo promete)."""
    acumulado = [] if acumulado is None else acumulado
    if isinstance(a, dict) and isinstance(b, dict):
        for k in a:
            if k not in b:
                acumulado.append(f"{ruta}.{k}")
            else:
                _faltan(a[k], b[k], f"{ruta}.{k}", acumulado)
    elif isinstance(a, list) and a and isinstance(b, list) and b and isinstance(a[0], dict) and isinstance(b[0], dict):
        _faltan(a[0], b[0], ruta + "[]", acumulado)
    return acumulado


class Fabrica(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.datos = paneles_proyecto.panel(RAIZ_CLAUDE)
        cls.f = cls.datos["fabrica"]

    def test_agentes_modelos_y_topes_salen_de_las_fichas(self):
        fichas = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes")
        r = self.f["resumen"]
        self.assertEqual(r["agentes_total"], len(fichas))
        self.assertEqual(r["agentes_opus"] + r["agentes_sonnet"], len(fichas))
        self.assertEqual(r["tope_trabajo"], (len(fichas) + 6) * 40000)
        self.assertEqual(sum(x["agentes"] for x in self.f["llm"]["reparto"]), len(fichas))

    def test_el_ejemplo_no_promete_nada_que_lo_real_no_traiga(self):
        ejemplo = json.loads(EJEMPLO.read_text(encoding="utf-8"))
        self.assertEqual(_faltan(ejemplo["fabrica"], self.f), [])
        self.assertEqual([k for k in ejemplo if k not in self.datos and k not in ("generado", "version")], [])

    def test_las_rubricas_son_las_escritas_con_su_version_y_sus_criterios(self):
        ids = {r["id"]: r for r in self.f["evals"]["rubricas"]}
        self.assertEqual(set(ids), {"evaluacion", "seguridad-costos"})
        self.assertEqual((ids["evaluacion"]["criterios"], ids["seguridad-costos"]["criterios"]), (8, 11))
        self.assertTrue(all(r["version"] and r["estado"] for r in ids.values()))
        self.assertEqual(self.f["resumen"]["rubricas"], 2)

    def test_el_rag_sale_del_ultimo_resultado_medido(self):
        rag = self.f["evals"]["rag"]
        self.assertIsNotNone(rag["hit"])
        self.assertEqual(self.f["resumen"]["rag_hit"], rag["hit"])
        self.assertTrue(all(q.startswith("q") for q in rag["fallan"]))

    def test_los_loops_dicen_la_verdad(self):
        loops = {l["nombre"][:6]: l for l in self.f["arnes"]["loops"]}
        self.assertEqual(len(self.f["arnes"]["loops"]), 4)
        self.assertEqual(loops["Loop 3"]["estado"], "no-aplica")
        self.assertTrue(all(l["detalle"] for l in self.f["arnes"]["loops"]))

    def test_las_mediciones_traen_fuente_y_fecha(self):
        ll = self.f["llmops"]
        self.assertTrue(ll["fuente"] and ll["medido"])
        self.assertEqual(ll["tokens_pruebas"], 172178)

    def test_sin_corridas_reales_los_tokens_vienen_de_las_pruebas_y_lo_dice(self):
        self.assertEqual(self.f["resumen"]["tokens_origen"], "pruebas de los 12 agentes")
        self.assertEqual(self.f["llmops"]["corridas_reales"], 0)


class Repositorios(unittest.TestCase):
    def test_sin_estado_no_hay_repositorios(self):
        self.assertEqual(paneles_proyecto.panel(RAIZ_CLAUDE)["repositorios"], [])

    def test_la_cola_se_publica_con_estados_del_panel_y_sin_inventar_indicadores(self):
        with tempfile.TemporaryDirectory() as tmp:
            est = Estado(Path(tmp) / "s.sqlite")
            cola = Cola(est)
            for r in ("Repo Uno", "repo-dos", "tres"):
                cola.encolar(r)
            cola.iniciar_siguiente()
            repos = paneles_proyecto.panel(RAIZ_CLAUDE, est)["repositorios"]
            est.close()
        self.assertEqual([r["estado"] for r in repos], ["trabajando", "cola", "cola"])
        self.assertEqual(repos[0]["id"], "repo-uno")
        for r in repos:
            self.assertIsNone(r["indicador"])
            self.assertIsNone(r["agentes"])
            self.assertIn(r["estado"], paneles_proyecto.ESTADOS_REPOSITORIO)

    def test_los_tokens_de_corridas_reales_reemplazan_a_los_de_prueba(self):
        with tempfile.TemporaryDirectory() as tmp:
            est = Estado(Path(tmp) / "s.sqlite")
            est._con.execute("INSERT INTO eventos(corrida, seq, ts, tipo, piso, tokens_entrada, tokens_salida, datos) "
                             "VALUES('c1',1,'2026-11-11T00:00:00','paso_terminado','ai-engineering',1000,500,'{}')")
            d = paneles_proyecto.panel(RAIZ_CLAUDE, est)["fabrica"]
            est.close()
        self.assertEqual(d["resumen"]["tokens_medidos"], 1500)
        self.assertEqual(d["resumen"]["tokens_origen"], "corridas reales")
        self.assertEqual(d["llmops"]["corridas_reales"], 1)


class Publicacion(unittest.TestCase):
    def test_publicar_incluye_el_monitor_para_el_centro_y_para_la_oficina(self):
        with tempfile.TemporaryDirectory() as tmp:
            est = Estado(Path(tmp) / "s.sqlite")
            for alcance in (None, "ai-engineering"):
                salida = Path(tmp) / f"feed-{alcance}"
                indice = publicar.publicar(salida, est, alcance)
                self.assertIn("paneles-proyecto", [m["id"] for m in indice["monitores"]])
                d = json.loads((salida / "paneles-proyecto.json").read_text(encoding="utf-8"))
                self.assertEqual(d["version"], 1)
                self.assertFalse(d["ejemplo"])
                self.assertIn("fabrica", d)
            est.close()

    def test_el_json_publicado_no_lleva_secretos(self):
        txt = json.dumps(paneles_proyecto.panel(RAIZ_CLAUDE), ensure_ascii=False)
        for marca in ("sk-", "ghp_", "AKIA", "eyJ"):
            self.assertNotIn(marca, txt)


if __name__ == "__main__":
    unittest.main()
