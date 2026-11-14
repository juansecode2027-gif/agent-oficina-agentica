"""Informe del router y su freno (A57): cuándo conviene activarlo, con datos, y cuándo apagarlo solo (sin gastar tokens)."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

import router_informe as RI  # noqa: E402
from aprobacion import AprobadorFijo  # noqa: E402
from ejecutor import EjecutorSimulado  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from router import ReglasInvalidas, Router, cargar_router, validar_reglas  # noqa: E402
from trazas import Trazas, leer  # noqa: E402

GRAFO = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "ai-engineering.json")
PERFILES = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes")
COSTOS = {"opus": {"bajo": 0.15, "medio": 0.15, "alto": 0.15}, "sonnet": {"bajo": 0.05, "medio": 0.065, "alto": 0.08}}
REGLAS = {"modo": "sombra", "activo_por_agente": [], "nunca_bajan": ["lider-ai-engineering"],
          "modelo_maximo_por_tamano": {"pequeno": "sonnet", "mediano": None, "grande": None}, "maximo_opcionales": {"pequeno": 2, "mediano": 4, "grande": None}}
E01_BUENA = {"arquitecto-soluciones-ia": {"fecha": "2026-11-20", "calidad_delta": -0.5, "n_casos": 12}}


def corrida(n, *, activa=False, estado="aprobada", tokens=20_000, tamano="pequeno", baja=True, sobran=("prompts", "arnes"), tokens_sobraban=2_000,
            calidad=90.0, vuelve_a=(), costo_paso=0.15):
    bajan = [{"paso": "diseno", "agente": "arquitecto-soluciones-ia", "intento": 1, "ficha": "opus", "router": "sonnet", "aplicada": activa, "motivo": "x"}] if baja else []
    return {"version": 1, "corrida": f"c{n}", "piso": "ai-engineering", "inicio": f"2026-11-{10 + n:02d}T10:00:00", "estado": estado, "vueltas": 0, "tokens": tokens,
            "pasos": [{"paso": "diseno", "agente": "arquitecto-soluciones-ia", "intento": 1, "tokens": 8_000, "costo_estimado_usd": costo_paso},
                      {"paso": "evaluacion", "agente": "evaluador-ia", "intento": 1, "tokens": 2_000, "costo_estimado_usd": 0.05,
                       "calificacion": {"calidad": calidad, "completa": True}}],
            "correcciones": [{"paso": "evaluacion", "vuelta": 1, "responsables": ["x"], "vuelve_a": list(vuelve_a)}] if vuelve_a else [],
            "router": {"modo": "activo" if activa else "sombra", "tamano": tamano, "modelos_que_bajan": bajan, "pasos_que_sobran": list(sobran),
                       "pasos_omitidos_de_verdad": activa, "tokens_de_pasos_que_sobraban": tokens_sobraban,
                       "costo_de_pasos_que_sobraban_usd": 0.1, "costo_de_pasos_que_bajarian_usd": 0.15}}


def sombras(n, **kw):
    return [corrida(i, **kw) for i in range(1, n + 1)]


class Estados(unittest.TestCase):
    def test_activa_y_sombra_se_distinguen(self):
        self.assertTrue(RI.es_activa(corrida(1, activa=True)))
        self.assertTrue(RI.es_sombra(corrida(1)))
        self.assertFalse(RI.es_activa(corrida(1)))
        self.assertFalse(RI.es_sombra({"corrida": "x"}))        # sin bloque de router no es ni una ni otra


class RecomendacionPorAgente(unittest.TestCase):
    def ag(self, corridas, evidencia=None, reglas=None):
        inf = RI.informe(corridas, reglas or REGLAS, evidencia if evidencia is not None else E01_BUENA, COSTOS)
        return next(a for a in inf["agentes"] if a["agente"] == "arquitecto-soluciones-ia")

    def test_con_corridas_calidad_probada_y_ahorro_se_recomienda_activar(self):
        a = self.ag(sombras(5))
        self.assertEqual(a["recomendacion"], "activar")
        self.assertEqual(a["corridas_en_sombra"], 5)
        self.assertAlmostEqual(a["usd_posible_por_corrida"], round(0.15 * (1 - 0.065 / 0.15), 4))

    def test_pocas_corridas_dice_cuantas_faltan(self):
        a = self.ag(sombras(3))
        self.assertEqual(a["recomendacion"], "esperar")
        self.assertIn("faltan 2", a["motivos"][0])

    def test_sin_el_experimento_e01_se_espera_aunque_haya_corridas(self):
        a = self.ag(sombras(5), evidencia={})
        self.assertEqual(a["recomendacion"], "esperar")
        self.assertTrue(any("E01" in m for m in a["motivos"]))

    def test_e01_con_pocos_casos_no_alcanza(self):
        a = self.ag(sombras(5), evidencia={"arquitecto-soluciones-ia": {"calidad_delta": 0.0, "n_casos": 3}})
        self.assertEqual(a["recomendacion"], "esperar")

    def test_si_e01_dice_que_la_calidad_baja_mas_de_la_tolerancia_no_se_activa(self):
        a = self.ag(sombras(5), evidencia={"arquitecto-soluciones-ia": {"calidad_delta": -2.0, "n_casos": 20}})
        self.assertEqual(a["recomendacion"], "no activar")
        self.assertIn("baja 2", a["motivos"][0])

    def test_un_ahorro_ridiculo_no_justifica_el_cambio(self):
        a = self.ag(sombras(5, costo_paso=0.03))
        self.assertEqual(a["recomendacion"], "no activar")
        self.assertIn("menos de los", " ".join(a["motivos"]))

    def test_un_agente_ya_activo_se_dice_y_no_se_vuelve_a_recomendar(self):
        a = self.ag(sombras(5), reglas={**REGLAS, "activo_por_agente": ["arquitecto-soluciones-ia"]})
        self.assertEqual(a["recomendacion"], "ya activo")

    def test_sin_e01_exigido_basta_con_corridas_y_ahorro(self):
        a = self.ag(sombras(5), evidencia={}, reglas={**REGLAS, "activacion": {"exigir_evidencia_e01": False}})
        self.assertEqual(a["recomendacion"], "activar")

    def test_sin_costos_medidos_no_se_inventa_el_ahorro_en_dolares(self):
        inf = RI.informe(sombras(5), REGLAS, E01_BUENA, None)
        a = inf["agentes"][0]
        self.assertIsNone(a["usd_posible_por_corrida"])
        self.assertEqual(a["recomendacion"], "activar")         # sin dato no se descarta por ahorro


class RecomendacionPorPasos(unittest.TestCase):
    def pasos(self, corridas, reglas=None):
        return RI.informe(corridas, reglas or REGLAS, {}, COSTOS)["pasos_opcionales"]

    def test_con_corridas_pocos_pedidos_y_ahorro_se_recomienda_activar(self):
        p = self.pasos(sombras(5))
        self.assertEqual(p["recomendacion"], "activar")
        self.assertEqual((p["omitidos_en_sombra"], p["pedidos_de_vuelta"], p["tasa_pedidos"]), (10, 0, 0.0))

    def test_si_los_revisores_terminan_pidiendo_lo_que_se_quitaba_no_se_activa(self):
        p = self.pasos(sombras(5, vuelve_a=("prompts", "arnes")))
        self.assertEqual(p["recomendacion"], "no activar")
        self.assertIn("pidiendo", p["motivos"][0])

    def test_pocas_corridas_se_espera(self):
        p = self.pasos(sombras(2))
        self.assertEqual(p["recomendacion"], "esperar")

    def test_si_quitar_pasos_ahorra_muy_poco_no_vale_la_pena(self):
        p = self.pasos(sombras(5, tokens_sobraban=100))
        self.assertEqual(p["recomendacion"], "no activar")

    def test_modo_activo_ya_esta_activo(self):
        self.assertEqual(self.pasos(sombras(5), {**REGLAS, "modo": "activo"})["recomendacion"], "ya activo")


class AhorroYCalidad(unittest.TestCase):
    def test_el_ahorro_real_compara_activas_y_sombra_del_mismo_tamano(self):
        cs = sombras(3, tokens=20_000) + [corrida(4 + i, activa=True, tokens=15_000) for i in range(3)]
        inf = RI.informe(cs, {**REGLAS, "modo": "activo"}, {}, COSTOS)
        self.assertEqual(inf["ahorro_real"]["pequeno"], {"activas": 3, "sombra": 3, "pct_menos_tokens": 25.0})
        self.assertIsNone(inf["ahorro_real"]["grande"]["pct_menos_tokens"])         # sin corridas de ese tamaño no se calcula

    def test_con_una_sola_corrida_no_se_afirma_ahorro_real(self):
        cs = sombras(1) + [corrida(2, activa=True, tokens=10_000)]
        self.assertIsNone(RI.informe(cs, REGLAS, {}, COSTOS)["ahorro_real"]["pequeno"]["pct_menos_tokens"])

    def test_la_calidad_se_compara_entre_activas_y_sombra(self):
        cs = sombras(3, calidad=92.0) + [corrida(4, activa=True, calidad=89.0)]
        self.assertEqual(RI.informe(cs, REGLAS, {}, COSTOS)["calidad"], {"sombra": 92.0, "activas": 89.0, "diferencia": -3.0})

    def test_el_ahorro_posible_suma_lo_que_sobraba_en_sombra(self):
        inf = RI.informe(sombras(4, tokens=20_000, tokens_sobraban=2_000), REGLAS, {}, COSTOS)
        self.assertEqual((inf["ahorro_posible"]["tokens_de_pasos_que_sobraban"], inf["ahorro_posible"]["pct_de_tokens"]), (8_000, 10.0))

    def test_sin_corridas_todo_sale_vacio_sin_romper(self):
        inf = RI.informe([], REGLAS, {}, COSTOS)
        self.assertEqual((inf["corridas"]["total"], inf["agentes"], inf["freno"]), (0, [], None))
        self.assertIsNone(inf["ahorro_posible"]["pct_de_tokens"])


class Freno(unittest.TestCase):
    def test_sin_corridas_activas_no_hay_freno(self):
        self.assertIsNone(RI.evaluar_freno(sombras(5)))
        self.assertIsNone(RI.evaluar_freno([]))

    def test_una_corrida_activa_que_escalo_frena(self):
        m = RI.evaluar_freno(sombras(3) + [corrida(4, activa=True), corrida(5, activa=True, estado="escalada")])
        self.assertIn("escalada", m)
        self.assertIn("c5", m)

    def test_una_caida_de_calidad_mayor_a_la_tolerancia_frena(self):
        m = RI.evaluar_freno(sombras(3, calidad=92.0) + [corrida(4, activa=True, calidad=89.0)])
        self.assertIn("bajó", m)

    def test_una_caida_dentro_de_la_tolerancia_no_frena(self):
        self.assertIsNone(RI.evaluar_freno(sombras(3, calidad=92.0) + [corrida(4, activa=True, calidad=91.5)]))

    def test_sin_base_de_sombra_la_calidad_no_se_compara(self):
        self.assertIsNone(RI.evaluar_freno([corrida(1, activa=True, calidad=10.0)]))

    def test_pasos_quitados_que_hubo_que_traer_de_vuelta_frenan(self):
        m = RI.evaluar_freno([corrida(1, activa=True, vuelve_a=("prompts", "arnes"))])
        self.assertIn("pedir de vuelta 2", m)

    def test_solo_cuentan_las_ultimas_corridas_activas(self):
        viejas_malas = [corrida(1, activa=True, estado="escalada")]
        buenas = [corrida(i, activa=True) for i in range(2, 5)]
        self.assertIsNone(RI.evaluar_freno(viejas_malas + buenas))          # la mala quedó fuera de las 3 últimas
        self.assertIsNotNone(RI.evaluar_freno(viejas_malas + buenas, {"corridas": 4}))

    def test_el_umbral_se_puede_cambiar_en_las_reglas(self):
        cs = sombras(3, calidad=92.0) + [corrida(4, activa=True, calidad=89.0)]
        self.assertIsNone(RI.evaluar_freno(cs, {"tolerancia_calidad": 5.0}))


class ConElRouter(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.t = Path(self.tmp.name)
        self.hist = self.t / "historial"
        self.hist.mkdir()
        reglas = json.loads((RAIZ_CLAUDE / "arnes" / "topes" / "reglas-router.json").read_text(encoding="utf-8"))
        reglas["pisos"]["ai-engineering"]["modo"] = "activo"
        self.reglas = self.t / "reglas.json"
        self.reglas.write_text(json.dumps(reglas), encoding="utf-8")

    def guardar(self, *cs):
        for c in cs:
            (self.hist / f"{c['corrida']}.json").write_text(json.dumps(c), encoding="utf-8")

    def test_sin_historial_el_router_activo_sigue_activo(self):
        self.assertEqual(cargar_router("ai-engineering", set(PERFILES), self.reglas).modo, "activo")

    def test_con_historial_sano_sigue_activo(self):
        self.guardar(*sombras(3), corrida(4, activa=True))
        r = cargar_router("ai-engineering", set(PERFILES), self.reglas, self.hist)
        self.assertEqual((r.modo, r.freno_motivo), ("activo", None))

    def test_con_historial_malo_el_freno_lo_devuelve_a_sombra_y_dice_por_que(self):
        self.guardar(*sombras(3), corrida(4, activa=True, estado="escalada"))
        r = cargar_router("ai-engineering", set(PERFILES), self.reglas, self.hist)
        self.assertEqual((r.modo, r.reglas["activo_por_agente"]), ("sombra", []))
        self.assertIn("escalada", r.freno_motivo)

    def test_un_router_frenado_ya_no_cambia_nada(self):
        self.guardar(corrida(1, activa=True, estado="fallida"))
        r = cargar_router("ai-engineering", set(PERFILES), self.reglas, self.hist)
        r.registrar_tamano("pequeno")
        paso = next(p for p in GRAFO["pasos"] if p["id"] == "diseno")
        d = r.decidir_modelo(paso, "arquitecto-soluciones-ia", "opus")
        self.assertEqual((d.modelo_router, d.aplicada), ("sonnet", False))     # decide, pero no se aplica
        self.assertFalse(r.pasos_activos())

    def test_el_freno_no_se_evalua_si_el_router_ya_esta_en_sombra(self):
        reglas = json.loads(self.reglas.read_text(encoding="utf-8"))
        reglas["pisos"]["ai-engineering"]["modo"] = "sombra"
        self.reglas.write_text(json.dumps(reglas), encoding="utf-8")
        self.guardar(corrida(1, activa=True, estado="escalada"))
        self.assertIsNone(cargar_router("ai-engineering", set(PERFILES), self.reglas, self.hist).freno_motivo)

    def test_el_motor_anota_el_freno_en_la_traza(self):
        trazas = Trazas.de_grafo(GRAFO, "f1", self.t / "trazas")
        Motor(GRAFO, PERFILES, EjecutorSimulado(), trazas, AprobadorFijo(True), router=Router(REGLAS, freno_motivo="la calidad bajó")).correr()
        ev = [e for e in leer("f1", self.t / "trazas") if e["tipo"] == "router_freno"]
        self.assertEqual(len(ev), 1)
        self.assertIn("la calidad bajó", ev[0]["resumen"])

    def test_sin_freno_el_motor_no_anota_nada_extra(self):
        trazas = Trazas.de_grafo(GRAFO, "f2", self.t / "trazas")
        Motor(GRAFO, PERFILES, EjecutorSimulado(), trazas, AprobadorFijo(True), router=Router(REGLAS)).correr()
        self.assertFalse([e for e in leer("f2", self.t / "trazas") if e["tipo"] == "router_freno"])


class Reglas(unittest.TestCase):
    def test_las_reglas_reales_con_activacion_y_freno_son_validas(self):
        r = cargar_router("ai-engineering", set(PERFILES))
        self.assertEqual(r.modo, "sombra")
        self.assertEqual(r.reglas["freno"]["corridas"], 3)
        self.assertTrue(r.reglas["activacion"]["exigir_evidencia_e01"])

    def test_numeros_negativos_o_textos_en_activacion_y_freno_se_rechazan(self):
        for malo in ({"activacion": {"corridas_minimas": -1}}, {"freno": {"corridas": "tres"}}):
            with self.assertRaises(ReglasInvalidas, msg=malo):
                validar_reglas({**REGLAS, **malo}, set(PERFILES))

    def test_el_informe_real_funciona_sin_corridas(self):
        inf = RI.informe(RI.leer_historial(self.__class__.__dict__.get("nada", Path(tempfile.gettempdir()) / "no-hay-historial")), REGLAS, {}, COSTOS)
        self.assertEqual(inf["corridas"]["total"], 0)


class Propuesta(unittest.TestCase):
    def test_propone_los_agentes_listos_y_el_modo_si_los_pasos_estan_listos(self):
        inf = RI.informe(sombras(5), REGLAS, E01_BUENA, COSTOS)
        self.assertEqual(RI.propuesta(inf, REGLAS), {"activo_por_agente": ["arquitecto-soluciones-ia"], "modo": "activo"})

    def test_sin_nada_listo_no_propone_nada(self):
        self.assertEqual(RI.propuesta(RI.informe(sombras(2), REGLAS, {}, COSTOS), REGLAS), {})

    def test_no_repite_lo_que_ya_esta_activo(self):
        reglas = {**REGLAS, "activo_por_agente": ["arquitecto-soluciones-ia"]}
        self.assertEqual(RI.propuesta(RI.informe(sombras(5), reglas, E01_BUENA, COSTOS), reglas), {"modo": "activo"})


class Lectura(unittest.TestCase):
    def test_archivos_danados_o_de_otro_piso_o_version_no_tumban_el_informe(self):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            h = Path(tmp)
            (h / "bueno.json").write_text(json.dumps(corrida(1)), encoding="utf-8")
            (h / "roto.json").write_text("{no es json", encoding="utf-8")
            (h / "otro.json").write_text(json.dumps({**corrida(2), "piso": "frontend-ux"}), encoding="utf-8")
            (h / "v2.json").write_text(json.dumps({**corrida(3), "version": 2}), encoding="utf-8")
            self.assertEqual([c["corrida"] for c in RI.leer_historial(h)], ["c1"])



class OtrosPisos(unittest.TestCase):
    """El informe del router recibe el piso: Frontend no mezcla sus corridas con las de AI Engineering."""

    def corrida(self, carpeta, piso, nombre):
        (Path(carpeta) / f"{nombre}.json").write_text(json.dumps({"version": 1, "corrida": nombre, "piso": piso, "estado": "aprobada", "pasos": []}), encoding="utf-8")

    def test_la_lectura_filtra_por_piso(self):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
            self.corrida(t, "ai-engineering", "a1")
            self.corrida(t, "frontend-ux", "f1")
            self.assertEqual([c["corrida"] for c in RI.leer_historial(t, "frontend-ux")], ["f1"])
            self.assertEqual([c["corrida"] for c in RI.leer_historial(t)], ["a1"])

    def test_el_informe_de_frontend_sin_corridas_no_se_cae_y_no_inventa_reglas(self):
        import contextlib
        import io
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
            salida = io.StringIO()
            with contextlib.redirect_stdout(salida):
                self.assertEqual(RI.main(["--piso", "frontend-ux", "--historial", t, "--json"]), 0)
            inf = json.loads(salida.getvalue())
            self.assertEqual(inf["corridas"]["total"], 0)
            self.assertEqual(inf["agentes"], [])

    def test_la_propuesta_nombra_el_piso_que_se_informa(self):
        texto = RI._texto({"corridas": {}}, {"modo": "activo"}, True, "frontend-ux")
        self.assertIn("piso frontend-ux", texto)
        self.assertNotIn("ai-engineering", texto)


if __name__ == "__main__":
    unittest.main()
