"""Pruebas de la simulación de costos con Claude Enterprise (contrato §13, decisión A61): asientos fijos + uso a precio de API, sin gastar tokens."""
import json
import re
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

REAL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REAL / "memoria"))

import dashboard as D  # noqa: E402

EJEMPLO = REAL.parent / "2-contrato" / "datos-ejemplo" / "dashboard" / "oficina-ai" / "enterprise.ejemplo.json"
HOY = date(2026, 11, 18)


def paso(agente, tokens, usd, modelo="sonnet", **extra):
    return {"paso": "x", "agente": agente, "modelo": modelo, "intento": 1, "tokens": tokens, "costo_estimado_usd": usd, **extra}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.hist = Path(self.tmp.name) / "historial"
        self.hist.mkdir()

    def corrida(self, cid, inicio, pasos, piso="ai-engineering"):
        (self.hist / f"{cid}.json").write_text(json.dumps({"version": 1, "corrida": cid, "piso": piso, "inicio": inicio, "estado": "aprobada",
                                                           "pasos": pasos}), encoding="utf-8")

    def ce(self, **kw):
        return D.costo_enterprise(historial=self.hist, hoy=HOY, **kw)


class Asientos(Base):
    def test_cada_agente_es_un_asiento_de_20_dolares_y_53_pasan_el_minimo(self):
        o = self.ce()["bloques"]["organizacion"]
        self.assertEqual((o["asientos"], o["asientos_cobrados"], o["asientos_por_minimo"]), (53, 53, 0))
        self.assertEqual((o["asientos_usd_mes"], o["asientos_usd_ano"]), (1060, 12720))
        self.assertAlmostEqual(o["asientos_usd_dia"], 1060 * 12 / 365, places=3)

    def test_con_menos_agentes_que_el_minimo_se_cobra_el_minimo(self):
        cfg = {**D._config_enterprise(), "minimo_asientos": 60}
        o = self.ce(config=cfg)["bloques"]["organizacion"]
        self.assertEqual((o["asientos_cobrados"], o["asientos_por_minimo"], o["asientos_usd_mes"]), (60, 7, 1200))

    def test_los_asientos_por_departamento_suman_los_de_la_organizacion(self):
        b = self.ce()["bloques"]
        deps = {d["departamento"]["id"]: d for d in b["por_departamento"]}
        self.assertEqual(sum(d["asientos"] for d in deps.values()), 53)
        self.assertEqual((deps["ai-engineering"]["asientos_usd_mes"], deps["marketing-digital"]["asientos_usd_mes"]), (240, 260))
        self.assertEqual((deps["devops-cloud"]["asientos"], deps["devops-cloud"]["estado"]), (4, "con-agentes"))
        self.assertEqual((deps["costos-eficiencia"]["asientos"], deps["costos-eficiencia"]["estado"]), (0, "sin-agentes"))

    def test_los_supuestos_traen_precio_fuentes_y_aviso_de_simulacion(self):
        d = self.ce()
        s = d["bloques"]["supuestos"]
        self.assertTrue(d["simulado"])
        self.assertEqual((s["asiento_usd_mes"], s["minimo_asientos"], s["facturacion"]), (20, 20, "anual"))
        self.assertTrue(any("claude.com/pricing" in f["url"] for f in s["fuentes"]))
        self.assertIn("Simulación", s["aviso"])
        self.assertEqual(s["precios_api_usd_por_millon"]["opus"]["entrada"], 4.0)


class SinCorridas(Base):
    def test_sin_corridas_el_uso_es_nulo_y_los_asientos_si_se_conocen(self):
        d = self.ce()
        self.assertEqual(d["estado_datos"], "parcial")
        sem = d["bloques"]["periodos"]["semana"]
        self.assertIsNone(sem["total"]["uso_usd"])
        self.assertIsNone(sem["total"]["total_usd"])
        self.assertGreater(sem["total"]["asientos_usd"], 0)
        self.assertTrue(all(k["valor"] is None for k in d["kpis"]))
        self.assertTrue(all(a["activo"] is None for a in d["bloques"]["por_agente"]))


class Uso(Base):
    def test_el_uso_sale_del_costo_medido_y_se_suma_a_los_asientos(self):
        self.corrida("c1", "2026-11-18T10:00:00", [paso("evaluador-ia", 10_000, 0.30), paso("arquitecto-soluciones-ia", 5_000, 0.20, "opus")])
        d = self.ce()
        dia = d["bloques"]["periodos"]["dia"]
        self.assertEqual(dia["total"]["uso_usd"], 0.5)
        self.assertAlmostEqual(dia["total"]["total_usd"], 0.5 + 1060 * 12 / 365, places=2)
        self.assertEqual(dia["solo_api"]["total_usd"], 0.5)
        self.assertEqual(dia["serie"][0]["corrida"], "c1")
        self.assertEqual(dia["total"]["tokens"], 15_000)

    def test_si_falta_el_costo_se_calcula_con_los_precios_del_modelo(self):
        self.corrida("c1", "2026-11-18T10:00:00", [paso("arquitecto-soluciones-ia", 0, None, "opus", tokens_entrada=1_000_000, tokens_salida=100_000)])
        self.assertEqual(self.ce()["bloques"]["periodos"]["dia"]["total"]["uso_usd"], 6.0)    # 1M × 4 + 0,1M × 20

    def test_un_paso_sin_costo_ni_tokens_deja_el_total_en_nulo(self):
        self.corrida("c1", "2026-11-18T10:00:00", [paso("evaluador-ia", 1, 0.3), paso("evaluador-ia", 1, None)])
        self.assertIsNone(self.ce()["bloques"]["periodos"]["dia"]["total"]["uso_usd"])

    def test_la_semana_tiene_7_barras_y_el_mes_una_por_dia_hasta_hoy(self):
        self.corrida("c1", "2026-11-16T10:00:00", [paso("evaluador-ia", 1000, 0.1)])
        p = self.ce()["bloques"]["periodos"]
        self.assertEqual([x["etiqueta"] for x in p["semana"]["serie"]], ["jue", "vie", "sáb", "dom", "lun", "mar", "mié"])
        self.assertEqual((len(p["mes"]["serie"]), p["mes"]["serie"][0]["etiqueta"]), (18, "1"))
        lunes = next(x for x in p["semana"]["serie"] if x["fecha"] == "2026-11-16")
        self.assertEqual(lunes["uso_usd"], 0.1)
        sin_uso = next(x for x in p["semana"]["serie"] if x["fecha"] == "2026-11-17")
        self.assertEqual(sin_uso["uso_usd"], 0.0)                                       # el sistema corre: un día sin uso es cero real

    def test_las_corridas_fuera_del_periodo_no_cuentan(self):
        self.corrida("viejo", "2026-10-30T10:00:00", [paso("evaluador-ia", 1000, 5.0)])
        self.corrida("c1", "2026-11-18T10:00:00", [paso("evaluador-ia", 1000, 0.1)])
        p = self.ce()["bloques"]["periodos"]
        self.assertEqual((p["dia"]["total"]["uso_usd"], p["mes"]["total"]["uso_usd"]), (0.1, 0.1))

    def test_las_corridas_de_todos_los_departamentos_suman_a_la_organizacion(self):
        self.corrida("a", "2026-11-18T09:00:00", [paso("evaluador-ia", 1000, 0.2)])
        self.corrida("f", "2026-11-18T11:00:00", [paso("tester-frontend", 1000, 0.3)], piso="frontend-ux")
        b = self.ce()["bloques"]
        self.assertEqual(b["periodos"]["dia"]["total"]["uso_usd"], 0.5)
        deps = {d["departamento"]["id"]: d for d in b["por_departamento"]}
        self.assertEqual((deps["ai-engineering"]["uso_usd_mes"], deps["frontend-ux"]["uso_usd_mes"]), (0.2, 0.3))


class VacantesYTopes(Base):
    def test_un_agente_sin_actividad_en_el_mes_es_una_vacante_ociosa(self):
        self.corrida("c1", "2026-11-18T10:00:00", [paso("evaluador-ia", 1000, 0.1), paso("analista-ia", 1000, 0.1)])
        d = self.ce()
        k = {x["id"]: x for x in d["kpis"]}
        self.assertEqual(k["vacantes-ociosas"]["valor"], 51)
        deps = {x["departamento"]["id"]: x for x in d["bloques"]["por_departamento"]}
        self.assertEqual((deps["ai-engineering"]["agentes_activos"], deps["ai-engineering"]["vacantes_ociosas"]), (2, 10))
        a = {x["agente"]: x for x in d["bloques"]["por_agente"]}
        self.assertEqual((a["evaluador-ia"]["activo"], a["tester-frontend"]["activo"]), (True, False))
        self.assertEqual(a["tester-frontend"]["total_usd_mes"], 20)                      # paga su asiento aunque no trabaje

    def test_los_indicadores_del_mes(self):
        self.corrida("c1", "2026-11-18T10:00:00", [paso("evaluador-ia", 1000, 9.0)])
        k = {x["id"]: x for x in self.ce()["kpis"]}
        self.assertEqual(k["costo-mes"]["valor"], 1069.0)
        self.assertEqual(k["peso-asientos"]["valor"], round(100 * 1060 / 1069, 1))
        self.assertEqual(k["costo-por-vacante-usada"]["valor"], 1069.0)
        self.assertEqual(k["proyeccion-mes"]["valor"], round(1060 + 9.0 / 18 * 30, 2))

    def test_el_tope_del_departamento_es_propuesta_y_mide_su_uso(self):
        self.corrida("c1", "2026-11-18T10:00:00", [paso("evaluador-ia", 1000, 240.0)])
        deps = {x["departamento"]["id"]: x for x in self.ce()["bloques"]["por_departamento"]}
        ai = deps["ai-engineering"]
        self.assertEqual(ai["tope_usd_mes"], {"valor": 480, "es_propuesta": True})
        self.assertEqual(ai["uso_tope"], 1.0)                                            # 240 de asientos + 240 de uso

    def test_el_tope_de_la_semana_es_el_del_mes_repartido_por_dia(self):
        p = self.ce()["bloques"]["periodos"]
        self.assertAlmostEqual(p["semana"]["tope_usd"]["valor"], 1960 * 12 / 365 * 7, places=1)
        self.assertEqual(p["mes"]["tope_usd"]["valor"], 1960)


class Contrato(Base):
    def claves(self, d):
        return set(d)

    def test_el_formato_es_el_del_ejemplo_del_contrato(self):
        self.corrida("c1", "2026-11-18T10:00:00", [paso("evaluador-ia", 1000, 0.1)])
        real, ej = self.ce(), json.loads(EJEMPLO.read_text(encoding="utf-8"))
        self.assertEqual(self.claves(real) - {"ejemplo"}, self.claves(ej) - {"ejemplo"})
        self.assertEqual(self.claves(real["bloques"]), self.claves(ej["bloques"]))
        for b in ("organizacion", "supuestos"):
            self.assertEqual(self.claves(real["bloques"][b]), self.claves(ej["bloques"][b]), b)
        for per in ("dia", "semana", "mes"):
            self.assertEqual(self.claves(real["bloques"]["periodos"][per]), self.claves(ej["bloques"]["periodos"][per]), per)
        self.assertEqual(self.claves(real["bloques"]["periodos"]["semana"]["serie"][0]), self.claves(ej["bloques"]["periodos"]["semana"]["serie"][0]))
        self.assertEqual(self.claves(real["bloques"]["por_agente"][0]), self.claves(ej["bloques"]["por_agente"][0]))
        self.assertEqual(self.claves(real["bloques"]["por_departamento"][0]), self.claves(ej["bloques"]["por_departamento"][0]))
        self.assertEqual([k["id"] for k in real["kpis"]], [k["id"] for k in ej["kpis"]])

    def test_el_precio_del_asiento_es_el_de_la_configuracion(self):
        cfg = json.loads((REAL / "arnes" / "topes" / "enterprise.json").read_text(encoding="utf-8"))
        self.assertEqual((cfg["asiento_usd_mes"], cfg["minimo_asientos"], cfg["facturacion"]), (20, 20, "anual"))
        self.assertTrue(cfg["topes_usd_mes"]["es_propuesta"])
        self.assertTrue(re.match(r"\d{4}-\d{2}-\d{2}$", cfg["consultado"]))

    def test_es_una_seccion_propia_con_su_boton(self):
        d = self.ce()
        r = next(x for x in D.RUTAS if x["id"] == "enterprise")
        self.assertEqual((d["ruta"], d["titulo"], r["numero"]), ("enterprise", "Claude Enterprise", 7))
        al = json.loads((EJEMPLO.parents[1] / "alcances.ejemplo.json").read_text(encoding="utf-8"))
        self.assertIn("enterprise", [x["id"] for x in al["rutas"]])

    def test_no_trae_texto_de_los_agentes(self):
        self.corrida("c1", "2026-11-18T10:00:00", [paso("evaluador-ia", 1000, 0.1, resumen="texto privado")])
        self.assertNotIn("texto privado", json.dumps(self.ce(), ensure_ascii=False))


if __name__ == "__main__":
    unittest.main()
