"""Pruebas de «Después» (A114): el pronóstico que se guarda al lanzar, la brecha contra lo real y el ajuste. Sin gastar tokens.

    python -I -m unittest discover -s 3-claude/arnes/topes/pruebas -v
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "topes"))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import estimador_proyecto as E  # noqa: E402
import historial as H  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402

ORQ = "ai-engineering"


def pronostico(tipico, minimo=None, maximo=None, sin_ajuste=None, factor=1.0, tamano="mediano"):
    t = {"minimo": minimo if minimo is not None else tipico // 2, "tipico": tipico, "maximo": maximo if maximo is not None else tipico * 3,
         "tipico_sin_ajuste": sin_ajuste if sin_ajuste is not None else tipico}
    return {"version": 1, "tamano_por_defecto": "mediano", "factor": factor, "por_tamano": {tamano: t}}


def corrida(n, real, p, *, tamano_medido=None, cerrada=True, prueba=False, orq=ORQ):
    return {"version": 1, "corrida": f"c{n}", "piso": "ai-engineering", "orquestacion": orq, "inicio": f"2026-12-{n:02d}T10:00:00",
            "cerrada": cerrada, "prueba": prueba, "tokens": real, "pasos": [], "pronostico": p,
            "router": {"tamano": tamano_medido} if tamano_medido else None}


class MedirPronosticos(unittest.TestCase):
    def test_brecha_y_rango(self):
        m = E.medir_pronosticos([corrida(1, 110_000, pronostico(100_000, 50_000, 300_000))], ORQ)
        self.assertEqual(len(m), 1)
        self.assertEqual(m[0]["desvio_pct"], 10.0)
        self.assertTrue(m[0]["dentro_del_rango"])

    def test_fuera_del_rango_por_arriba_y_por_abajo(self):
        m = E.medir_pronosticos([corrida(1, 400_000, pronostico(100_000, 50_000, 300_000)),
                                 corrida(2, 40_000, pronostico(100_000, 50_000, 300_000))], ORQ)
        self.assertEqual([x["dentro_del_rango"] for x in m], [False, False])
        self.assertEqual(m[1]["desvio_pct"], -60.0)

    def test_usa_el_tamano_que_midio_el_lider(self):
        p = {"version": 1, "tamano_por_defecto": "mediano", "factor": 1.0,
             "por_tamano": {"mediano": {"minimo": 1, "tipico": 100_000, "maximo": 900_000},
                            "grande": {"minimo": 1, "tipico": 200_000, "maximo": 900_000}}}
        m = E.medir_pronosticos([corrida(1, 200_000, p, tamano_medido="grande")], ORQ)
        self.assertEqual((m[0]["tamano"], m[0]["desvio_pct"]), ("grande", 0.0))

    def test_ignora_sin_pronostico_sin_cerrar_de_prueba_y_de_otra_orquestacion(self):
        cs = [corrida(1, 1, None), corrida(2, 100_000, pronostico(100_000), cerrada=False),
              corrida(3, 100_000, pronostico(100_000), prueba=True), corrida(4, 100_000, pronostico(100_000), orq="otra")]
        self.assertEqual(E.medir_pronosticos(cs, ORQ), [])

    def test_ordena_de_la_mas_vieja_a_la_mas_reciente(self):
        m = E.medir_pronosticos([corrida(9, 1, pronostico(1)), corrida(2, 1, pronostico(1))], ORQ)
        self.assertEqual([x["corrida"] for x in m], ["c2", "c9"])


class FactorDeAjuste(unittest.TestCase):
    def medidas(self, reales, sin_ajuste=100_000):
        return E.medir_pronosticos([corrida(i + 1, r, pronostico(sin_ajuste)) for i, r in enumerate(reales)], ORQ)

    def test_neutro_hasta_cinco_corridas(self):
        a = E.factor_de_ajuste(self.medidas([150_000] * 4))
        self.assertEqual((a["factor"], a["activo"], a["faltan"]), (1.0, False, 1))

    def test_con_cinco_es_la_mediana_de_real_entre_pronostico(self):
        a = E.factor_de_ajuste(self.medidas([110_000, 120_000, 130_000, 90_000, 200_000]))
        self.assertEqual((a["factor"], a["activo"], a["limitado"]), (1.2, True, False))

    def test_solo_las_ultimas_cinco(self):
        a = E.factor_de_ajuste(self.medidas([900_000] * 3 + [100_000] * 5))
        self.assertEqual(a["factor"], 1.0)
        self.assertTrue(a["activo"])

    def test_se_limita_entre_medio_y_doble(self):
        self.assertEqual(E.factor_de_ajuste(self.medidas([900_000] * 5))["factor"], 2.0)
        self.assertTrue(E.factor_de_ajuste(self.medidas([900_000] * 5))["limitado"])
        self.assertEqual(E.factor_de_ajuste(self.medidas([10_000] * 5))["factor"], 0.5)

    def test_compara_contra_el_numero_sin_ajustar(self):
        # el pronóstico mostrado ya venía ×2; contra el sin ajustar la corrida gastó lo esperado: no se vuelve a multiplicar
        cs = [corrida(i + 1, 200_000, pronostico(200_000, sin_ajuste=100_000, factor=2.0)) for i in range(5)]
        self.assertEqual(E.factor_de_ajuste(E.medir_pronosticos(cs, ORQ))["factor"], 2.0)


class EstimarConAjuste(unittest.TestCase):
    def setUp(self):
        self.grafo = E.cargar_grafo(ORQ)
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes")
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def escribir(self, cs):
        for c in cs:
            (self.dir / f"{c['corrida']}.json").write_text(json.dumps(c), encoding="utf-8")

    def test_sin_corridas_no_cambia_nada(self):
        e = E.estimar_orquestacion(self.grafo, self.perfiles, historial=self.dir)
        self.assertEqual(e["tipico"]["tokens"], e["tipico"]["tokens_sin_ajuste"])
        self.assertFalse(e["ajuste"]["activo"])

    def test_con_cinco_corridas_ajusta_minimo_y_tipico_pero_no_el_maximo(self):
        sin = E.estimar_orquestacion(self.grafo, self.perfiles, historial=self.dir)
        t = sin["tipico"]["tokens"]
        self.escribir([corrida(i + 1, round(t * 1.5), pronostico(t)) for i in range(5)])
        con = E.estimar_orquestacion(self.grafo, self.perfiles, historial=self.dir)
        self.assertEqual(con["ajuste"]["factor"], 1.5)
        self.assertEqual(con["tipico"]["tokens"], round(t * 1.5))
        self.assertEqual(con["minimo"]["tokens"], round(sin["minimo"]["tokens"] * 1.5))
        self.assertEqual(con["maximo"]["tokens_con_freno"], sin["maximo"]["tokens_con_freno"])
        self.assertEqual(con["tipico"]["tokens_sin_ajuste"], t)
        sin_ajustar = E.estimar_orquestacion(self.grafo, self.perfiles, historial=self.dir, ajustar=False)
        self.assertEqual(sin_ajustar["tipico"]["tokens"], t)

    def test_pronostico_para_corrida_trae_los_tres_tamanos(self):
        p = E.pronostico_para_corrida(self.grafo, self.perfiles, historial=self.dir)
        self.assertEqual(set(p["por_tamano"]), set(E.TAMANOS))
        self.assertEqual((p["orquestacion"], p["factor"], p["base"], p["tamano_por_defecto"]), (ORQ, 1.0, "prueba-de-humo", "mediano"))
        for v in p["por_tamano"].values():
            self.assertLessEqual(v["minimo"], v["tipico"])
            self.assertLessEqual(v["tipico"], v["maximo"])
            self.assertEqual(v["tipico"], v["tipico_sin_ajuste"])


class HistorialGuardaElPronostico(unittest.TestCase):
    def eventos(self, *extra):
        base = {"corrida": "c1", "piso": "ai-engineering", "orquestacion": ORQ}
        return [{**base, "seq": 1, "ts": "2026-12-21T10:00:00", "tipo": "corrida_iniciada"}, *extra,
                {**base, "seq": 99, "ts": "2026-12-21T11:00:00", "tipo": "corrida_terminada", "estado": "aprobada", "tokens": 120_000}]

    def test_queda_en_el_resumen_solo_con_numeros(self):
        p = {"corrida": "c1", "seq": 2, "ts": "2026-12-21T10:00:01", "tipo": "pronostico", "version": 1, "orquestacion": ORQ,
             "tamano_por_defecto": "mediano", "factor": 1.0, "base": "prueba-de-humo",
             "por_tamano": {"mediano": {"minimo": 1, "tipico": 100_000, "maximo": 3, "tipico_sin_ajuste": 100_000, "minimo_sin_ajuste": 1, "otro": "x"}}}
        r = H.resumen_de_corrida(self.eventos(p))
        self.assertEqual(r["pronostico"]["por_tamano"]["mediano"]["tipico"], 100_000)
        self.assertNotIn("otro", r["pronostico"]["por_tamano"]["mediano"])
        self.assertNotIn("pronostico", r["otros_eventos"])
        self.assertEqual(E.medir_pronosticos([r], ORQ)[0]["desvio_pct"], 20.0)

    def test_sin_pronostico_queda_vacio(self):
        self.assertIsNone(H.resumen_de_corrida(self.eventos())["pronostico"])


if __name__ == "__main__":
    unittest.main()
