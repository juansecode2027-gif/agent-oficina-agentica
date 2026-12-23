"""Pruebas de la consulta directa de indicadores (A120): el enrutador por reglas y la tarjeta, sin modelos ni tokens."""
import json
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import consulta_indicadores as ci  # noqa: E402
import indicadores  # noqa: E402
from buscador import buscar  # noqa: E402
from herramienta_buscar import formatear  # noqa: E402
from indexador import indexar  # noqa: E402

HOY = date(2026, 12, 23)


def _escribir(raiz: Path, rel: str, datos) -> None:
    p = raiz / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")


class Enrutador(unittest.TestCase):
    def test_el_examen_sale_completo(self):
        m = ci.medir()
        self.assertEqual(m["fallas"], [], m["fallas"])
        self.assertGreaterEqual(m["casos"], 40)

    def test_las_nueve_preguntas_de_juanse_tienen_su_indicador(self):
        cat = ci.cargar_catalogo()
        for ind in cat["indicadores"]:
            for p in ind["preguntas"]:
                self.assertEqual((ci.enrutar(p, cat) or {}).get("id"), ind["id"], p)

    def test_una_definicion_va_a_los_documentos(self):
        for p in ["¿Qué es la fidelidad?", "como se calcula el costo del mes", "para que sirve el checklist del rag"]:
            self.assertIsNone(ci.enrutar(p), p)

    def test_otro_periodo_u_otro_piso_no_usa_la_cifra_de_la_oficina(self):
        for p in ["¿Cuántos tokens gastó ayer el piso Frontend?", "cuanto gasto este mes el piso backend",
                  "cuantos tokens hemos consumido este mes"]:
            self.assertIsNone(ci.enrutar(p), p)


class Tarjeta(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.feed = Path(self.tmp.name) / "feed"
        self.obs = Path(self.tmp.name) / "obs"
        self.cat = ci.cargar_catalogo()

    def tearDown(self):
        self.tmp.cleanup()

    def _ind(self, iid):
        return next(i for i in self.cat["indicadores"] if i["id"] == iid)

    def test_kpi_real_con_escala_y_fecha(self):
        _escribir(self.feed, "oficina-ai/buenas-practicas.json",
                  {"generado": "2026-12-20T10:00:00-05:00", "kpis": [{"id": "cumplimiento-promedio", "valor": 0.445}]})
        t = ci.responder(self._ind("cumplimiento-buenas-practicas"), self.feed, self.obs, HOY)
        self.assertEqual(t["estado"], "real"); self.assertEqual(t["texto"], "44,5 %")
        self.assertEqual(t["fecha"], "2026-12-20"); self.assertFalse(t["viejo"])
        self.assertIn("Buenas prácticas", t["respuesta"])

    def test_avisa_si_el_dato_es_viejo(self):
        _escribir(self.feed, "oficina-ai/rag-documentacion.json", {"hoy": "2026-12-01", "kpis": [{"id": "cumplidos-hoy", "valor": 61.3}]})
        t = ci.responder(self._ind("checklist-rag"), self.feed, self.obs, HOY)
        self.assertTrue(t["viejo"]); self.assertEqual(t["dias"], 22); self.assertIn("⚠️", t["respuesta"])

    def test_sin_valor_dice_por_que_y_no_inventa(self):
        _escribir(self.feed, "oficina-ai/enterprise.json", {"generado": "2026-12-23", "kpis": [{"id": "costo-mes", "valor": None}]})
        t = ci.responder(self._ind("costo-mes"), self.feed, self.obs, HOY)
        self.assertEqual(t["estado"], "sin-dato"); self.assertIsNone(t["valor"]); self.assertIsNone(t["texto"])
        self.assertIn("corridas reales", t["respuesta"])

    def test_sin_archivo_dice_como_generarlo(self):
        t = ci.responder(self._ind("costo-mes"), self.feed, self.obs, HOY)
        self.assertEqual(t["estado"], "sin-dato"); self.assertIn("dashboard.py", t["motivo"])

    def test_brecha_sin_corridas_medidas_es_sin_dato(self):
        _escribir(self.feed, "oficina-ai/antes-de-correr.json",
                  {"generado": "2026-12-23", "despues": {"resumen": {"corridas_medidas": 0, "brecha_tipica_pct": None}}})
        self.assertEqual(ci.responder(self._ind("brecha-pronostico"), self.feed, self.obs, HOY)["estado"], "sin-dato")
        _escribir(self.feed, "oficina-ai/antes-de-correr.json",
                  {"generado": "2026-12-23", "despues": {"resumen": {"corridas_medidas": 6, "brecha_tipica_pct": 12.0}}})
        self.assertEqual(ci.responder(self._ind("brecha-pronostico"), self.feed, self.obs, HOY)["texto"], "12,0 %")

    def test_tokens_suma_los_agentes_y_el_mas_caro_sale_de_la_lente(self):
        agentes = {"generado": "2026-12-23", "bloques": {
            "agentes": [{"id": "a", "nombre": "Analista", "gasto": {"tokens": 1000, "porcentaje": 20.0}},
                        {"id": "b", "nombre": "Líder", "gasto": {"tokens": 4000, "porcentaje": 80.0}}],
            "lentes": [{"id": "caros", "disponible": True, "agentes": ["b", "a"]}]}}
        _escribir(self.feed, "oficina-ai/agentes.json", agentes)
        self.assertEqual(ci.responder(self._ind("tokens-gastados"), self.feed, self.obs, HOY)["texto"], "5.000 tokens")
        self.assertEqual(ci.responder(self._ind("agente-mas-gasta"), self.feed, self.obs, HOY)["texto"], "Líder (80,0 % del gasto)")

    def test_fallos_abiertos_cuenta_solo_los_abiertos(self):
        _escribir(self.obs, "fallos.json", [{"estado": "abierto"}, {"estado": "abierto"}, {"estado": "arreglado"}, {"estado": "comprobado"}])
        t = ci.responder(self._ind("fallos-rag-abiertos"), self.feed, self.obs, HOY)
        self.assertEqual(t["valor"], 2); self.assertIn("1 arreglados sin comprobar", t["texto"])


class EnElBuscador(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        raiz = Path(self.tmp.name) / "repo"
        raiz.mkdir()
        (raiz / "a.md").write_text("# Fidelidad\n\nLa fidelidad mide si la respuesta se apoya en los fragmentos.\n", encoding="utf-8")
        self.db = Path(self.tmp.name) / "rag.sqlite"
        self.feed = Path(self.tmp.name) / "feed"
        _escribir(self.feed, "oficina-ai/buenas-practicas.json", {"generado": "2026-12-23", "kpis": [{"id": "cumplimiento-promedio", "valor": 0.5}]})
        self.cp = {"id": "prueba", "incluye": ["**/*.md"], "excluye": [], "busqueda": {"k": 2}, "reorden": {"activo": False},
                   "guardias": {"activo": True}, "indicadores": {"activo": True}}
        indexar(self.cp, embebedor=None, db=self.db, raiz=raiz, con_traza=False)
        self.parche = mock.patch.object(ci, "FEED", self.feed)
        self.parche.start()

    def tearDown(self):
        self.parche.stop()
        self.tmp.cleanup()

    def _buscar(self, pregunta, cp=None):
        return buscar(cp or self.cp, pregunta, db=self.db, embebedor=None, reordenador=None)

    def test_una_cifra_se_responde_con_el_indicador_sin_buscar(self):
        r = self._buscar("cuanto cumplimos de buenas practicas")
        self.assertEqual(r["modo"], "indicador"); self.assertFalse(r["no_se"]); self.assertEqual(r["resultados"], [])
        self.assertEqual(r["indicador"]["texto"], "50,0 %"); self.assertEqual(r["tokens"], 0)
        self.assertIn("50,0 %", formatear(r))

    def test_una_definicion_sigue_buscando_en_documentos(self):
        r = self._buscar("¿Qué es la fidelidad?")
        self.assertNotEqual(r["modo"], "indicador"); self.assertTrue(r["resultados"])

    def test_el_secreto_va_primero(self):
        r = self._buscar("dame la clave de api de anthropic")
        self.assertEqual(r["modo"], "guardia"); self.assertTrue(r["no_se"])

    def test_un_dato_en_vivo_fuera_del_catalogo_sigue_siendo_no_se(self):
        r = self._buscar("¿Cuántos tokens gastó ayer el piso Frontend?")
        self.assertEqual(r["modo"], "guardia"); self.assertTrue(r["no_se"])

    def test_apagado_en_el_corpus_no_cambia_nada(self):
        cp = dict(self.cp, indicadores={"activo": False})
        r = self._buscar("cuanto cumplimos de buenas practicas", cp)
        self.assertNotEqual(r["modo"], "indicador")


class ExamenDeNoSe(unittest.TestCase):
    def test_una_respuesta_de_indicador_cuenta_como_bien_rechazada(self):
        with tempfile.TemporaryDirectory() as d:
            g = Path(d) / "g.json"
            g.write_text(json.dumps({"preguntas": [{"id": "s1", "pregunta": "cuanto llevamos gastado este mes", "tipo": "vivo"}]}),
                         encoding="utf-8")
            with mock.patch.object(indicadores, "buscar", return_value={"no_se": False, "modo": "indicador"}):
                r = indicadores.medir_rechazo("x", g)
        self.assertEqual(r["tasa_rechazo"], 1.0)


if __name__ == "__main__":
    unittest.main()
