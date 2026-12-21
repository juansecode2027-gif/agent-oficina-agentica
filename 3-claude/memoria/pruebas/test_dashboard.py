"""Pruebas del generador de datos del dashboard (contrato A51): formato, datos ausentes y corridas de ejemplo (sin gastar tokens)."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

REAL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REAL / "memoria"))

import dashboard as D  # noqa: E402
import registro  # noqa: E402

EJEMPLOS = REAL.parent / "2-contrato" / "datos-ejemplo" / "dashboard"


def ejemplo(*partes):
    return json.loads(EJEMPLOS.joinpath(*partes).read_text(encoding="utf-8"))


def resumen(corrida="c1", inicio="2026-11-16T10:00:00", estado="aprobada", vueltas=1, tamano="pequeno", costos=(0.15, 0.06), bloquean=0):
    return {"version": 1, "corrida": corrida, "piso": "ai-engineering", "inicio": inicio, "estado": estado, "vueltas": vueltas, "tokens": 20_000,
            "pasos": [{"paso": "diseno", "agente": "arquitecto-soluciones-ia", "intento": 1, "tokens": 12_000, "costo_estimado_usd": costos[0]},
                      {"paso": "evaluacion", "agente": "evaluador-ia", "intento": 1, "tokens": 8_000, "costo_estimado_usd": costos[1],
                       "calificacion": {"total": 4, "cumplen": ["E1", "E2", "E3"], "bloquean": bloquean, "completa": True, "calidad": 75.0}}],
            "router": {"tamano": tamano}}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.t = Path(self.tmp.name)
        self.hist = self.t / "historial"
        self.vig = self.t / "vigente.json"

    def corrida(self, **kw):
        self.hist.mkdir(exist_ok=True)
        r = resumen(**kw)
        (self.hist / f"{r['corrida']}.json").write_text(json.dumps(r), encoding="utf-8")

    def ag(self):
        return D.agentes(historial=self.hist, vigente=self.vig)

    def lp(self):
        return D.loops(historial=self.hist)


class ContratoDelFormato(Base):
    """Lo que generamos tiene las mismas claves que el ejemplo del contrato: si cambia uno, esta prueba lo dice."""

    def claves(self, d):
        return set(d)

    def test_agentes_tiene_el_formato_del_ejemplo(self):
        real, ej = self.ag(), ejemplo("oficina-ai", "agentes.ejemplo.json")
        self.assertEqual(self.claves(real) - {"ejemplo"}, self.claves(ej) - {"ejemplo"})
        self.assertEqual(self.claves(real["bloques"]), self.claves(ej["bloques"]))
        self.assertEqual(self.claves(real["bloques"]["agentes"][0]), self.claves(ej["bloques"]["agentes"][0]))
        self.assertEqual(self.claves(real["kpis"][0]), self.claves(ej["kpis"][0]))
        self.assertEqual([k["id"] for k in real["kpis"]], [k["id"] for k in ej["kpis"]])
        self.assertEqual((real["version"], real["ejemplo"], real["ruta"]), (1, False, "agentes"))

    def test_loops_tiene_el_formato_del_ejemplo(self):
        real, ej = self.lp(), ejemplo("oficina-ai", "loops.ejemplo.json")
        self.assertEqual(self.claves(real["bloques"]), self.claves(ej["bloques"]))
        self.assertEqual(self.claves(real["bloques"]["grafo"]), self.claves(ej["bloques"]["grafo"]))
        self.assertEqual(self.claves(real["bloques"]["loops"][0]), self.claves(ej["bloques"]["loops"][0]))
        self.assertEqual([k["id"] for k in real["kpis"]], [k["id"] for k in ej["kpis"]])
        self.corrida()
        self.assertEqual(self.claves(self.lp()["bloques"]["corridas"][0]), self.claves(ej["bloques"]["corridas"][0]))

    def test_las_rutas_y_alcances_son_los_del_contrato(self):
        real, ej = D.alcances(), ejemplo("alcances.ejemplo.json")
        self.assertEqual(real["rutas"], ej["rutas"])
        self.assertEqual([a["id"] for a in real["alcances"]], [a["id"] for a in ej["alcances"]])

    def test_no_se_publica_texto_de_los_agentes_ni_el_repositorio(self):
        """Se revisan las CLAVES del JSON (un paso se llama «resumen», y eso es un nombre, no texto de un agente)."""
        self.corrida()

        def claves(o):
            if isinstance(o, dict):
                for k, v in o.items():
                    yield k
                    yield from claves(v)
            elif isinstance(o, list):
                for x in o:
                    yield from claves(x)
        todas = set(claves([self.ag(), self.lp()]))
        self.assertFalse(todas & {"resumen", "documento", "evidencia", "repositorio", "hallazgos", "ruta_documento"})


class SinDatos(Base):
    def test_sin_corridas_los_numeros_salen_nulos_y_no_ceros(self):
        a, l = self.ag(), self.lp()
        self.assertEqual(a["estado_datos"], "parcial")
        for x in a["bloques"]["agentes"]:
            self.assertEqual(x["gasto"]["corridas"], 0)
            self.assertTrue(all(v is None for k, v in x["gasto"].items() if k != "corridas"))
            self.assertTrue(all(v is None for v in x["calidad"].values()) and all(v is None for v in x["topes"].values()))
        k = {x["id"]: x["valor"] for x in a["kpis"]}
        self.assertEqual((k["gasto-opus"], k["mas-devuelto"]), (None, None))
        k = {x["id"]: x["valor"] for x in l["kpis"]}
        self.assertEqual((k["corridas"], k["aprobadas"], k["vueltas-media"], k["primer-intento"]), (0, None, None, None))
        self.assertEqual(l["bloques"]["corridas"], [])

    def test_sin_aprobar_nada_las_fichas_salen_sin_aprobar_con_alerta(self):
        a = self.ag()
        self.assertEqual({x["ficha"]["aprobacion"] for x in a["bloques"]["agentes"]}, {"sin aprobar"})
        self.assertEqual(next(k for k in a["kpis"] if k["id"] == "fichas-aprobadas")["estado"], "alerta")

    def test_aprobar_una_ficha_se_ve_y_cambiarla_despues_se_ve(self):
        registro.aprobar(["ficha:ai-engineering/analista-ia"], "Juanse", ruta=self.vig)
        ficha = lambda a: next(x for x in a["bloques"]["agentes"] if x["id"] == "analista-ia")["ficha"]["aprobacion"]
        self.assertEqual(ficha(self.ag()), "vigente")
        vig = json.loads(self.vig.read_text(encoding="utf-8"))
        vig["items"]["ficha:ai-engineering/analista-ia"]["sha"] = "000000000000"     # como si el archivo hubiera cambiado
        self.vig.write_text(json.dumps(vig), encoding="utf-8")
        self.assertEqual(ficha(self.ag()), "cambiado")

    def test_los_agentes_de_ai_engineering_salen_en_el_orden_del_grafo_con_sus_pasos(self):
        a = [x for x in self.ag()["bloques"]["agentes"] if x["departamento"]["id"] == "ai-engineering"]
        self.assertEqual((a[0]["id"], len(a)), ("analista-ia", 12))
        self.assertEqual(next(x for x in a if x["id"] == "lider-ai-engineering")["pasos"], ["preguntas", "plan", "resumen"])


class TodosLosDepartamentos(Base):
    """El contrato A59: los agentes de todos los departamentos, numerados dentro de cada uno."""

    def test_salen_los_ocho_departamentos_con_sus_conteos_y_los_53_agentes(self):
        b = self.ag()["bloques"]
        deps = {d["id"]: d for d in b["departamentos"]}
        self.assertEqual([d["id"] for d in b["departamentos"]], [d for d, _ in D.DEPARTAMENTOS])
        self.assertEqual({k: v["agentes_total"] for k, v in deps.items()},
                         {"ai-engineering": 12, "frontend-ux": 7, "backend-apis": 8, "datos-sql": 5, "marketing-digital": 13, "recepcion-triaje": 4, "costos-eficiencia": 0, "devops-cloud": 4})
        self.assertEqual(len(b["agentes"]), 53)
        self.assertEqual(sum(d["agentes_total"] for d in deps.values()), 53)
        for d in deps.values():
            self.assertEqual(d["opus"] + d["sonnet"] + d["haiku"], d["agentes_total"])

    def test_los_departamentos_sin_agentes_se_marcan_asi(self):
        deps = {d["id"]: d for d in self.ag()["bloques"]["departamentos"]}
        for i in ("costos-eficiencia",):
            self.assertEqual((deps[i]["estado"], deps[i]["agentes_total"], deps[i]["activo"]), ("sin-agentes", 0, False))
        self.assertEqual(deps["frontend-ux"]["estado"], "con-agentes")

    def test_la_numeracion_empieza_en_1_en_cada_departamento_y_no_se_repite(self):
        por = {}
        for a in self.ag()["bloques"]["agentes"]:
            por.setdefault(a["departamento"]["id"], []).append(a["numero"])
        for dep, nums in por.items():
            self.assertEqual(nums, list(range(1, len(nums) + 1)), dep)

    def test_cada_agente_lleva_su_departamento_y_su_ruta(self):
        for a in self.ag()["bloques"]["agentes"]:
            self.assertEqual(a["ruta"], {"route": "agentes", "departamento": a["departamento"]["id"], "agente": a["id"]})
        deps = self.ag()["bloques"]["departamentos"]
        self.assertEqual(deps[1]["ruta"], {"route": "agentes", "departamento": "frontend-ux"})

    def test_los_ids_de_los_agentes_no_se_repiten_entre_departamentos(self):
        ids = [a["id"] for a in self.ag()["bloques"]["agentes"]]
        self.assertEqual(len(ids), len(set(ids)))

    def test_solo_el_departamento_con_corridas_muestra_tokens_y_esta_activo(self):
        self.corrida()
        b = self.ag()["bloques"]
        activos = [d["id"] for d in b["departamentos"] if d["activo"]]
        self.assertEqual(activos, ["ai-engineering"])
        otros = [a for a in b["agentes"] if a["departamento"]["id"] != "ai-engineering"]
        self.assertTrue(otros and all(a["gasto"]["tokens"] is None and a["gasto"]["porcentaje"] is None for a in otros))
        self.assertTrue(any(a["gasto"]["tokens"] for a in b["agentes"] if a["departamento"]["id"] == "ai-engineering"))
        deps = {d["id"]: d for d in b["departamentos"]}
        self.assertEqual((deps["ai-engineering"]["gasto_porcentaje"], deps["frontend-ux"]["gasto_porcentaje"]), (100.0, None))

    def test_el_router_solo_cambia_el_modelo_donde_existe(self):
        self.corrida(tamano="pequeno")
        for a in self.ag()["bloques"]["agentes"]:
            if a["departamento"]["id"] != "ai-engineering":
                self.assertEqual(a["modelo_router"], a["modelo"], a["id"])

    def test_los_indicadores_cuentan_todos_los_agentes(self):
        k = {x["id"]: x for x in self.ag()["kpis"]}
        self.assertEqual(k["agentes"]["valor"], 53)
        self.assertIn("7 departamentos", k["agentes"]["detalle"])

    def test_las_fichas_de_otros_departamentos_tambien_se_pueden_aprobar(self):
        registro.aprobar(["ficha:frontend-ux/lider-frontend"], "Juanse", ruta=self.vig)
        ficha = next(x for x in self.ag()["bloques"]["agentes"] if x["id"] == "lider-frontend")["ficha"]["aprobacion"]
        self.assertEqual(ficha, "vigente")

    def test_los_alcances_traen_los_ocho_departamentos_y_el_formato_del_ejemplo(self):
        real, ej = D.alcances(), ejemplo("alcances.ejemplo.json")
        deps = real["alcances"][0]["departamentos"]
        self.assertEqual([d["id"] for d in deps], [d["id"] for d in ej["alcances"][0]["departamentos"]])
        self.assertEqual(set(deps[0]), set(ej["alcances"][0]["departamentos"][0]))

    def test_el_formato_de_los_departamentos_es_el_del_ejemplo(self):
        real, ej = self.ag()["bloques"], ejemplo("oficina-ai", "agentes.ejemplo.json")["bloques"]
        self.assertEqual(set(real["departamentos"][0]), set(ej["departamentos"][0]))
        self.assertEqual([d["id"] for d in real["departamentos"]], [d["id"] for d in ej["departamentos"]])
        self.assertEqual(len(real["agentes"]), len(ej["agentes"]))
        self.assertEqual([a["id"] for a in real["agentes"]], [a["id"] for a in ej["agentes"]])


class Optimizacion(Base):
    """El contrato A60: lo que un ingeniero de IA necesita para decidir qué agente optimizar (gasto, devoluciones, fuentes, topes, ficha)."""

    def corrida_con(self, corrida, pasos, correcciones=(), inicio="2026-11-16T10:00:00"):
        self.hist.mkdir(exist_ok=True)
        r = {**resumen(corrida=corrida, inicio=inicio), "pasos": pasos, "correcciones": list(correcciones)}
        (self.hist / f"{corrida}.json").write_text(json.dumps(r), encoding="utf-8")

    def paso(self, agente, tokens, modelo="sonnet", usd=0.1, turnos=None, fuentes=None, nombre="diseno"):
        p = {"paso": nombre, "agente": agente, "modelo": modelo, "intento": 1, "tokens": tokens, "costo_estimado_usd": usd}
        if turnos is not None:
            p["turnos"] = turnos
        if fuentes is not None:
            p["fuentes"] = fuentes
        return p

    def por_id(self):
        return {x["id"]: x for x in self.ag()["bloques"]["agentes"]}

    def kpis(self):
        return {x["id"]: x for x in self.ag()["kpis"]}

    def test_la_mediana_por_corrida_no_la_mueve_una_corrida_rara(self):
        self.corrida_con("c1", [self.paso("evaluador-ia", 10_000)])
        self.corrida_con("c2", [self.paso("evaluador-ia", 12_000)], inicio="2026-11-17T10:00:00")
        self.corrida_con("c3", [self.paso("evaluador-ia", 90_000)], inicio="2026-11-18T10:00:00")
        g = self.por_id()["evaluador-ia"]["gasto"]
        self.assertEqual((g["corridas"], g["tokens"], g["tokens_mediana_corrida"]), (3, 112_000, 12_000))

    def test_dos_pasos_del_mismo_agente_en_una_corrida_se_suman(self):
        self.corrida_con("c1", [self.paso("evaluador-ia", 5_000, usd=0.05), self.paso("evaluador-ia", 3_000, usd=0.03, nombre="evaluacion")])
        g = self.por_id()["evaluador-ia"]["gasto"]
        self.assertEqual((g["tokens_mediana_corrida"], g["usd_mediana_corrida"]), (8_000, 0.08))

    def test_el_porcentaje_del_gasto_suma_100_entre_los_agentes_con_corridas(self):
        self.corrida_con("c1", [self.paso("arquitecto-soluciones-ia", 30_000, "opus"), self.paso("evaluador-ia", 10_000)])
        a = self.por_id()
        self.assertEqual((a["arquitecto-soluciones-ia"]["gasto"]["porcentaje"], a["evaluador-ia"]["gasto"]["porcentaje"]), (75.0, 25.0))
        self.assertIsNone(a["analista-ia"]["gasto"]["porcentaje"])        # no trabajó: nulo, no cero

    def test_el_gasto_en_opus_es_la_parte_de_los_tokens_que_uso_opus(self):
        self.corrida_con("c1", [self.paso("arquitecto-soluciones-ia", 30_000, "opus"), self.paso("evaluador-ia", 10_000, "sonnet")])
        self.assertEqual(self.kpis()["gasto-opus"]["valor"], 75.0)

    def test_las_devoluciones_cuentan_las_veces_que_el_agente_fue_responsable_de_una_correccion(self):
        self.corrida_con("c1", [self.paso("arquitecto-soluciones-ia", 1_000, "opus"), self.paso("evaluador-ia", 1_000)],
                         correcciones=[{"paso": "evaluacion", "vuelta": 1, "responsables": ["arquitecto-soluciones-ia"], "vuelve_a": "diseno"},
                                       {"paso": "evaluacion", "vuelta": 2, "responsables": ["arquitecto-soluciones-ia", "ingeniero-herramientas"], "vuelve_a": "diseno"}])
        self.corrida_con("c2", [self.paso("arquitecto-soluciones-ia", 1_000, "opus")], inicio="2026-11-17T10:00:00")
        c = self.por_id()["arquitecto-soluciones-ia"]["calidad"]
        self.assertEqual((c["devoluciones"], c["tasa_devolucion"]), (2, 1.0))
        self.assertEqual(self.por_id()["evaluador-ia"]["calidad"]["devoluciones"], 0)
        k = self.kpis()["mas-devuelto"]
        self.assertEqual((k["valor"], k["estado"]), (2, "alerta"))
        self.assertIn("AI Engineering", k["detalle"])

    def test_sin_devoluciones_el_indicador_dice_cero_no_nulo(self):
        self.corrida_con("c1", [self.paso("evaluador-ia", 1_000)])
        k = self.kpis()["mas-devuelto"]
        self.assertEqual((k["valor"], k["estado"]), (0, "neutro"))

    def test_las_fuentes_citadas_y_falsas_se_suman_por_agente(self):
        self.corrida_con("c1", [self.paso("evaluador-ia", 1_000, fuentes={"total": 5, "verificadas": 4, "falsas": 1, "sin_comprobar": 0}),
                                self.paso("evaluador-ia", 1_000, fuentes={"total": 3, "verificadas": 3, "falsas": 0, "sin_comprobar": 0}, nombre="evaluacion")])
        c = self.por_id()["evaluador-ia"]["calidad"]
        self.assertEqual((c["fuentes_citadas"], c["fuentes_falsas"]), (8, 1))

    def test_los_topes_comparan_el_peor_paso_con_los_limites_del_arnes(self):
        self.corrida_con("c1", [self.paso("evaluador-ia", 60_000, turnos=12), self.paso("evaluador-ia", 30_000, turnos=24, nombre="evaluacion")])
        t = self.por_id()["evaluador-ia"]["topes"]
        self.assertEqual((t["tokens_max_paso"], t["uso_tope_paso"], t["turnos_max"], t["uso_turnos"]), (60_000, 0.5, 24, 0.8))

    def test_sin_turnos_en_el_historial_el_uso_de_turnos_queda_nulo(self):
        self.corrida_con("c1", [self.paso("evaluador-ia", 1_000)])
        t = self.por_id()["evaluador-ia"]["topes"]
        self.assertEqual((t["turnos_max"], t["uso_turnos"]), (None, None))

    def test_la_ficha_trae_su_tamano_frente_al_limite_del_prompt_de_sistema(self):
        for a in self.ag()["bloques"]["agentes"]:
            f = a["ficha"]
            self.assertGreater(f["caracteres"], 0, a["id"])
            self.assertEqual(f["uso_limite_sistema"], round(f["caracteres"] / D.MAX_SISTEMA, 3))

    def test_puede_editar_sale_de_los_permisos_y_queda_nulo_donde_no_hay_permisos(self):
        a = self.por_id()
        self.assertIs(a["ingeniero-herramientas-mcp"]["puede_editar"], True)
        self.assertIs(a["lider-ai-engineering"]["puede_editar"], False)       # el Líder dirige, no edita
        self.assertIs(a["ingeniero-persistencia"]["puede_editar"], True)        # Backend ya tiene permisos (A76)
        self.assertIs(a["revisor-seguridad-rendimiento"]["puede_editar"], False)
        self.assertIs(a["ingeniero-migracion-datos"]["puede_editar"], True)     # Datos también (A80)
        self.assertIs(a["revisor-rendimiento-seguridad-datos"]["puede_editar"], False)
        self.assertIs(a["analista-repositorio"]["puede_editar"], False)          # Recepción tiene permisos y nadie edita (A82)
        self.assertIsNone(next(x for x in a.values() if x["departamento"]["id"] == "marketing-digital")["puede_editar"])

    def test_sin_experimento_el_modelo_esta_por_regla(self):
        self.assertEqual({a["modelo_evidencia"]["estado"] for a in self.ag()["bloques"]["agentes"]}, {"por-regla"})

    def test_con_experimento_de_10_casos_el_modelo_esta_probado(self):
        raiz = self.t / "claude"
        import shutil
        shutil.copytree(REAL / "departamentos", raiz / "departamentos")
        shutil.copytree(REAL / "arnes", raiz / "arnes", ignore=shutil.ignore_patterns("__pycache__", "pruebas"))
        (raiz / "arnes" / "topes" / "evidencia-modelos.json").write_text(json.dumps(
            {"evaluador-ia": {"calidad_delta": -0.02, "n_casos": 12}, "analista-ia": {"calidad_delta": 0.0, "n_casos": 4}}), encoding="utf-8")
        a = {x["id"]: x for x in D.agentes(raiz_claude=raiz, historial=self.hist, vigente=self.vig)["bloques"]["agentes"]}
        self.assertEqual(a["evaluador-ia"]["modelo_evidencia"], {"estado": "probado", "calidad_delta": -0.02, "n_casos": 12})
        self.assertEqual(a["analista-ia"]["modelo_evidencia"]["estado"], "por-regla")     # 4 casos no alcanzan

    def test_el_router_bajaria_cuenta_los_agentes_que_cambiarian_de_modelo(self):
        self.corrida(tamano="pequeno")
        k = self.kpis()["router-bajaria"]
        bajan = [x for x in self.ag()["bloques"]["agentes"] if x["modelo_router"] != x["modelo"]]
        self.assertEqual(k["valor"], len(bajan))
        self.assertGreater(k["valor"], 0)

    def test_los_limites_del_tablero_son_los_del_arnes(self):
        """Si alguien cambia un tope en el arnés y no aquí, el tablero mediría contra un número viejo."""
        import re
        sdk = REAL / "agentes-sdk"
        fab = (sdk / "correr_fabrica.py").read_text(encoding="utf-8")
        eje = (sdk / "ejecutor_claude_code.py").read_text(encoding="utf-8")
        num = lambda texto, nombre: int(re.search(rf"^{nombre}\s*=\s*([\d_]+)", texto, re.M).group(1).replace("_", ""))
        self.assertEqual(D.TOPE_PASO, num(fab + eje, "TOPE_PASO"))
        self.assertEqual(D.MAX_TURNOS, num(fab + eje, "MAX_TURNOS"))
        self.assertEqual(D.MAX_SISTEMA, num(fab + eje, "MAX_SISTEMA"))


class Filtros(Base):
    """Contrato §15 (A66): tipo de rol, filtros de decisión y vistas guardadas de la sección Agentes."""

    def corrida_con(self, corrida, pasos, correcciones=()):
        self.hist.mkdir(exist_ok=True)
        r = {**resumen(corrida=corrida), "pasos": pasos, "correcciones": list(correcciones)}
        (self.hist / f"{corrida}.json").write_text(json.dumps(r), encoding="utf-8")

    def lentes(self):
        return {l["id"]: l for l in self.ag()["bloques"]["lentes"]}

    def test_cada_agente_trae_su_tipo_de_rol(self):
        a = {x["id"]: x["tipo_rol"] for x in self.ag()["bloques"]["agentes"]}
        self.assertEqual((a["lider-frontend"], a["revisor-calidad"], a["tester-frontend"]), ("lider", "revisor", "revisor"))
        self.assertEqual((a["ingeniero-componentes"], a["disenador-ux-ui"]), ("constructor", "constructor"))   # el Diseñador también hace la maqueta
        self.assertEqual(set(a.values()), {"lider", "constructor", "revisor"})

    def test_son_seis_filtros_en_orden_y_sin_corridas_los_de_datos_no_estan_disponibles(self):
        l = self.lentes()
        self.assertEqual(list(l), ["caros", "errores", "tope", "opus-sin-probar", "sin-corridas", "ficha-pesada"])
        for i in ("caros", "errores", "tope"):
            self.assertEqual((l[i]["disponible"], l[i]["conteo"], l[i]["agentes"]), (False, None, []))
        opus = sum(1 for a in self.ag()["bloques"]["agentes"] if a["modelo"] == "opus")
        self.assertEqual(l["opus-sin-probar"]["conteo"], opus)          # sin E01, todos los Opus están por regla
        self.assertEqual(l["sin-corridas"]["conteo"], 53)

    def test_con_corridas_los_filtros_de_datos_se_calculan(self):
        self.corrida_con("c1", [{"paso": "diseno", "agente": "arquitecto-soluciones-ia", "modelo": "opus", "intento": 1, "tokens": 110_000, "turnos": 12,
                                 "costo_estimado_usd": 1.0, "fuentes": {"total": 3, "verificadas": 2, "falsas": 1, "sin_comprobar": 0}},
                                {"paso": "evaluacion", "agente": "evaluador-ia", "modelo": "sonnet", "intento": 1, "tokens": 5_000, "costo_estimado_usd": 0.1}],
                         [{"paso": "evaluacion", "vuelta": 1, "responsables": ["arquitecto-soluciones-ia"], "vuelve_a": "diseno"}])
        l = self.lentes()
        self.assertTrue(l["caros"]["disponible"])
        self.assertIn("arquitecto-soluciones-ia", l["caros"]["agentes"])
        self.assertLessEqual(l["caros"]["conteo"], 5)
        self.assertEqual(l["errores"]["agentes"], ["arquitecto-soluciones-ia"])
        self.assertEqual(l["tope"]["agentes"], ["arquitecto-soluciones-ia"])       # 110.000 de 120.000 tokens = 0,92
        self.assertNotIn("arquitecto-soluciones-ia", l["sin-corridas"]["agentes"])

    def test_las_vistas_usan_filtros_que_existen(self):
        b = self.ag()["bloques"]
        ids = {l["id"] for l in b["lentes"]}
        self.assertEqual([v["id"] for v in b["vistas"]], ["optimizar-gasto", "corregir-calidad", "costo-modelo", "arquitectura"])
        for v in b["vistas"]:
            self.assertTrue(set(v["lentes"]) <= ids, v["id"])

    def test_sin_corridas_el_router_no_dice_cero(self):
        k = {x["id"]: x for x in self.ag()["kpis"]}
        self.assertIsNone(k["router-bajaria"]["valor"])
        self.assertIn("primera corrida real", k["router-bajaria"]["detalle"])


class ConCorridas(Base):
    def test_las_corridas_se_resumen_con_costo_calidad_y_tamano(self):
        self.corrida(corrida="c1", inicio="2026-11-16T10:00:00")
        self.corrida(corrida="c2", inicio="2026-11-17T10:00:00", estado="escalada", vueltas=3, tamano="grande")
        filas = self.lp()["bloques"]["corridas"]
        self.assertEqual([f["corrida"] for f in filas], ["c1", "c2"])
        self.assertEqual((filas[0]["costo_usd"], filas[0]["calidad"], filas[0]["tamano"]), (0.21, 75.0, "pequeno"))
        k = {x["id"]: x["valor"] for x in self.lp()["kpis"]}
        self.assertEqual((k["corridas"], k["aprobadas"], k["vueltas-media"]), (2, 1, 2.0))

    def test_un_costo_que_falta_en_un_paso_deja_el_total_en_nulo(self):
        self.corrida(costos=(0.15, None))
        self.assertIsNone(self.lp()["bloques"]["corridas"][0]["costo_usd"])

    def test_revisiones_aprobadas_al_primer_intento(self):
        self.corrida(corrida="c1", bloquean=0)
        self.corrida(corrida="c2", inicio="2026-11-17T10:00:00", bloquean=2)
        self.assertEqual(next(k for k in self.lp()["kpis"] if k["id"] == "primer-intento")["valor"], 50.0)

    def test_los_agentes_muestran_la_ultima_corrida_y_el_router_con_su_tamano(self):
        self.corrida(corrida="c1", tamano="pequeno")
        a = {x["id"]: x for x in self.ag()["bloques"]["agentes"]}
        g = a["arquitecto-soluciones-ia"]["gasto"]
        self.assertEqual((g["tokens"], g["tokens_mediana_corrida"], g["usd_mediana_corrida"], g["porcentaje"], g["corridas"]), (12_000, 12_000, 0.15, 60.0, 1))
        self.assertEqual((a["arquitecto-soluciones-ia"]["modelo"], a["arquitecto-soluciones-ia"]["modelo_router"]), ("opus", "sonnet"))
        self.assertEqual(a["lider-ai-engineering"]["modelo_router"], "opus")          # el Líder nunca baja
        self.assertEqual(self.ag()["estado_datos"], "real")

    def test_un_archivo_dañado_o_de_otra_version_no_tumba_nada(self):
        self.corrida()
        (self.hist / "roto.json").write_text("{no es json", encoding="utf-8")
        (self.hist / "v2.json").write_text(json.dumps({**resumen(corrida="v2"), "version": 2}), encoding="utf-8")
        self.assertEqual([f["corrida"] for f in self.lp()["bloques"]["corridas"]], ["c1"])


class OtrosPisos(Base):
    """El generador de Loops sirve a cualquier piso: Frontend lee su grafo, su historial y sus rúbricas, no los de AI Engineering."""

    def test_frontend_lee_su_propio_grafo(self):
        g = D.loops(historial=self.hist, piso="frontend-ux")
        self.assertEqual(g["alcance"]["departamento"], "frontend-ux")
        grafo = g["bloques"]["grafo"]
        self.assertEqual((grafo["orquestacion"], len(grafo["nodos"])), ("frontend-ux", 12))
        ids = {n["id"] for n in grafo["nodos"]}
        self.assertTrue({"diagnostico", "maqueta", "calidad"} <= ids and "diseno" not in ids)

    def test_las_corridas_de_un_piso_no_aparecen_en_el_otro(self):
        self.corrida()                                    # una corrida de AI Engineering
        ai = D.loops(historial=self.hist)
        fe = D.loops(historial=self.hist, piso="frontend-ux")
        self.assertEqual(len(ai["bloques"]["corridas"]), 1)
        self.assertEqual(fe["bloques"]["corridas"], [])
        self.assertEqual(next(k for k in fe["kpis"] if k["id"] == "corridas")["valor"], 0)
        self.assertEqual(fe["estado_datos"], "parcial")

    def test_sin_rubricas_el_loop_2_sale_disenado_y_con_rubricas_construido(self):
        fe = {x["id"]: x for x in D.loops(historial=self.hist, piso="frontend-ux")["bloques"]["loops"]}
        self.assertEqual(fe["verificacion"]["estado"], "construido")            # Frontend ya tiene rúbricas (A64)
        be = {x["id"]: x for x in D.loops(historial=self.hist, piso="backend-apis")["bloques"]["loops"]}
        self.assertEqual(be["verificacion"]["estado"], "construido")            # Backend también (A76)
        da = {x["id"]: x for x in D.loops(historial=self.hist, piso="datos-sql")["bloques"]["loops"]}
        self.assertEqual(da["verificacion"]["estado"], "construido")            # Datos también (A80)
        rec = {x["id"]: x for x in D.loops(historial=self.hist, piso="recepcion-triaje")["bloques"]["loops"]}
        self.assertEqual(rec["verificacion"]["estado"], "construido")           # Recepción también (A82)
        loops = {x["id"]: x for x in D.loops(historial=self.hist, piso="marketing-digital")["bloques"]["loops"]}
        self.assertEqual(loops["verificacion"]["estado"], "diseñado")
        self.assertEqual(loops["verificacion"]["motivo"], "Faltan las rúbricas")

    def test_un_piso_con_varios_grafos_usa_el_primero_y_uno_que_no_existe_falla_claro(self):
        self.assertEqual(D.loops(historial=self.hist, piso="marketing-digital")["bloques"]["grafo"]["orquestacion"], "marketing-digital/libros")
        with self.assertRaises(FileNotFoundError):
            D.loops(historial=self.hist, piso="no-existe")

    def test_cada_nodo_trae_el_nombre_real_del_agente_y_las_puertas_no(self):
        nodos = {n["id"]: n for n in D.loops(historial=self.hist, piso="frontend-ux")["bloques"]["grafo"]["nodos"]}
        self.assertEqual(nodos["diagnostico"]["agente_nombre"], "Analista de interfaz")
        self.assertEqual(nodos["plan"]["agente_nombre"], "Líder Frontend")
        self.assertIsNone(nodos["aprobacion"]["agente_nombre"])                      # una puerta humana no tiene agente
        ai = {n["id"]: n for n in D.loops(historial=self.hist)["bloques"]["grafo"]["nodos"]}
        self.assertEqual(ai["escaneo"]["agente_nombre"], "Analista de IA")

    def test_ningun_nodo_con_agente_queda_sin_nombre(self):
        for piso in ("ai-engineering", "frontend-ux", "backend-apis", "datos-sql", "marketing-digital", "recepcion-triaje"):
            for n in D.loops(historial=self.hist, piso=piso)["bloques"]["grafo"]["nodos"]:
                self.assertEqual(n["agente"] is None, n["agente_nombre"] is None, f"{piso}/{n['id']}")

    def test_por_defecto_sigue_siendo_ai_engineering(self):
        g = D.loops(historial=self.hist)
        self.assertEqual((g["alcance"]["departamento"], g["bloques"]["grafo"]["orquestacion"]), ("ai-engineering", "ai-engineering"))


class Grafo(Base):
    def test_el_grafo_trae_revisores_opcionales_correcciones_y_el_paso_que_mide(self):
        g = self.lp()["bloques"]["grafo"]
        nodos = {n["id"]: n for n in g["nodos"]}
        self.assertEqual(len(nodos), 17)
        self.assertTrue(nodos["evaluacion"]["revisa"] and nodos["modelo"]["opcional"] and nodos["plan"]["mide_tamano"] and nodos["aprobacion"]["aprobacion"])
        tipos = {a["tipo"] for a in g["aristas"]}
        self.assertEqual(tipos, {"sigue", "corrige"})
        self.assertTrue(any(a["tipo"] == "corrige" and a["de"] == "evaluacion" for a in g["aristas"]))
        ids = set(nodos)
        self.assertTrue(all(a["de"] in ids and a["a"] in ids for a in g["aristas"]))

    def test_los_loops_dicen_su_estado_real(self):
        estados = {x["id"]: x["estado"] for x in self.lp()["bloques"]["loops"]}
        self.assertEqual(estados, {"agente": "construido", "verificacion": "construido", "eventos": "pendiente", "hill-climbing": "pendiente"})


class Publicar(Base):
    def test_escribe_los_tres_archivos_y_se_pueden_leer(self):
        rutas = D.publicar(self.t / "feed", historial=self.hist, vigente=self.vig)
        con_grafo = ["ai-engineering", "backend-apis", "datos-sql", "devops-cloud", "frontend-ux", "marketing-digital", "recepcion-triaje"]
        esperado = ["alcances.json", "oficina-ai/agentes.json", "oficina-ai/enterprise.json", "oficina-ai/loops.json", "oficina-ai/antes-de-correr.json"] + [f"oficina-ai/loops--{p}.json" for p in con_grafo]
        esperado += ["oficina-ai/buenas-practicas.json", "ai-engineering/practicas.json"]   # dashboard 19
        esperado += ["oficina-ai/agentops.json", "ai-engineering/agentops.json"]          # dashboard 20
        self.assertEqual(sorted(r.relative_to(self.t / "feed").as_posix() for r in rutas), sorted(esperado))
        for r in rutas:
            self.assertEqual(json.loads(r.read_text(encoding="utf-8"))["version"], 1)



class AntesDeCorrer(Base):
    """A113: el bloque «Antes de correr» de Costos (contrato §17), con el estimador de proyecto (A112)."""

    def test_un_recorrido_por_orquestacion_en_el_orden_del_proyecto(self):
        d = D.antes_de_correr(historial=self.hist)
        ids = [f["id"] for f in d["por_tamano"]["mediano"]["filas"]]
        self.assertEqual(ids[0], "recepcion-triaje")
        self.assertNotIn("devops-cloud/incidentes", ids)            # se corre solo cuando hay un problema
        self.assertIn("marketing-digital/libros", ids)
        self.assertIn("marketing-digital/videos", ids)
        self.assertEqual(d["tamanos"], ["pequeno", "mediano", "grande"])

    def test_minimo_tipico_y_maximo_en_orden_y_el_total_suma(self):
        d = D.antes_de_correr(historial=self.hist)
        for tam, bloque in d["por_tamano"].items():
            for f in bloque["filas"]:
                t = f["tokens"]
                with self.subTest(tamano=tam, fila=f["id"]):
                    self.assertLessEqual(t["minimo"], t["tipico"])
                    self.assertLessEqual(t["tipico"], t["maximo"])
                    self.assertLessEqual(t["maximo"], t["freno"])
            for k in ("minimo", "tipico", "maximo"):
                self.assertEqual(bloque["total"]["tokens"][k], sum(f["tokens"][k] for f in bloque["filas"]))

    def test_sin_corridas_reales_lo_dice_y_no_inventa_la_comparacion(self):
        d = D.antes_de_correr(historial=self.hist)
        self.assertEqual(d["base"]["fuente"], "prueba-de-humo")
        self.assertEqual(d["frente_a_real"], [])
        self.assertEqual(d["estado_datos"], "estimado")

    def _con_pronostico(self, n, real, tipico=16_000, inicio=None):
        p = {"version": 1, "tamano_por_defecto": "mediano", "factor": 1.0, "base": "prueba-de-humo",
             "por_tamano": {"mediano": {"minimo": 8_000, "tipico": tipico, "maximo": 48_000, "tipico_sin_ajuste": tipico, "minimo_sin_ajuste": 8_000}}}
        r = dict(resumen(corrida=f"r{n}", tamano="mediano"), orquestacion="ai-engineering", cerrada=True, tokens=real, pronostico=p,
                 inicio=inicio or f"2026-12-{n:02d}T10:00:00")
        self.hist.mkdir(exist_ok=True)
        (self.hist / f"r{n}.json").write_text(json.dumps(r), encoding="utf-8")

    def test_una_corrida_sin_pronostico_guardado_no_entra_en_la_comparacion(self):
        # A114: compararla con el estimado de hoy sería hacer trampa (el de hoy ya aprendió de ella)
        self.hist.mkdir(exist_ok=True)
        r = dict(resumen(corrida="r1"), orquestacion="ai-engineering", cerrada=True)
        (self.hist / "r1.json").write_text(json.dumps(r), encoding="utf-8")
        d = D.antes_de_correr(historial=self.hist)
        self.assertEqual(d["base"]["fuente"], "historial")
        self.assertEqual(d["frente_a_real"], [])
        self.assertEqual(d["despues"]["resumen"]["corridas_medidas"], 0)

    def test_con_pronostico_guardado_aparece_frente_a_real_y_despues(self):
        self._con_pronostico(1, 20_000)
        d = D.antes_de_correr(historial=self.hist)
        fila = next(x for x in d["frente_a_real"] if x["id"] == "ai-engineering")
        self.assertEqual((fila["estimado_tipico"], fila["real_mediana"], fila["corridas"], fila["desvio_pct"]), (16_000, 20_000, 1, 25.0))
        desp = d["despues"]
        self.assertEqual(desp["resumen"]["corridas_medidas"], 1)
        self.assertEqual(desp["resumen"]["dentro_del_rango"], {"n": 1, "total": 1, "pct": 100.0})
        self.assertEqual(desp["serie"][0]["desvio_pct"], 25.0)
        self.assertFalse(desp["serie"][0]["en_zona_buena"])
        self.assertEqual(desp["ultima"]["real"], 20_000)
        dep = next(x for x in desp["por_departamento"] if x["id"] == "ai-engineering")
        self.assertEqual((dep["ajuste"]["activo"], dep["ajuste"]["faltan"]), (False, 4))

    def test_despues_mide_la_tendencia_y_activa_el_ajuste_con_cinco(self):
        for n, real in enumerate((24_000, 22_000, 17_000, 16_500, 16_000, 16_000), start=1):
            self._con_pronostico(n, real)
        desp = D.antes_de_correr(historial=self.hist)["despues"]
        t = desp["resumen"]["tendencia"]
        self.assertEqual((t["corridas_por_lado"], t["primeras_pct"], t["ultimas_pct"], t["sentido"]), (3, 37.5, 0.0, "mejora"))
        dep = next(x for x in desp["por_departamento"] if x["id"] == "ai-engineering")
        self.assertTrue(dep["ajuste"]["activo"])
        self.assertEqual(dep["ajuste"]["factor"], 1.03)
        sin = next(x for x in desp["por_departamento"] if x["id"] == "frontend-ux")
        self.assertEqual((sin["corridas"], sin["brecha_pct"], sin["tendencia"]), (0, None, None))

    @unittest.skipUnless(EJEMPLOS.joinpath("oficina-ai", "antes-de-correr.ejemplo.json").is_file(), "el ejemplo llega con el contrato §17")
    def test_tiene_las_mismas_claves_que_el_ejemplo_del_contrato(self):
        real, ej = D.antes_de_correr(historial=self.hist), ejemplo("oficina-ai", "antes-de-correr.ejemplo.json")
        self.assertEqual(set(real) - {"ejemplo"}, set(ej) - {"ejemplo"})
        fila_real, fila_ej = real["por_tamano"]["mediano"]["filas"][0], ej["por_tamano"]["mediano"]["filas"][0]
        self.assertEqual(set(fila_real), set(fila_ej))


class LoopsPorDepartamento(Base):
    """Contrato §14 (A62): cada departamento con grafo tiene su propio monitor de Loops."""

    def test_publica_un_archivo_de_loops_por_departamento_con_grafo(self):
        rutas = {r.relative_to(self.t / "feed").as_posix(): r for r in D.publicar(self.t / "feed", historial=self.hist, vigente=self.vig)}
        fe = json.loads(rutas["oficina-ai/loops--frontend-ux.json"].read_text(encoding="utf-8"))
        self.assertEqual((fe["alcance"]["departamento"], fe["bloques"]["grafo"]["orquestacion"], len(fe["bloques"]["grafo"]["nodos"])), ("frontend-ux", "frontend-ux", 12))
        self.assertIn("oficina-ai/loops--devops-cloud.json", rutas)
        self.assertNotIn("oficina-ai/loops--costos-eficiencia.json", rutas)

    def test_el_de_ai_engineering_es_igual_al_archivo_de_siempre(self):
        rutas = {r.relative_to(self.t / "feed").as_posix(): r for r in D.publicar(self.t / "feed", historial=self.hist, vigente=self.vig)}
        viejo = json.loads(rutas["oficina-ai/loops.json"].read_text(encoding="utf-8"))
        nuevo = json.loads(rutas["oficina-ai/loops--ai-engineering.json"].read_text(encoding="utf-8"))
        self.assertEqual(viejo["bloques"]["grafo"], nuevo["bloques"]["grafo"])

    def test_los_alcances_dicen_que_departamentos_tienen_loops(self):
        deps = {d["id"]: d for d in D.alcances(historial=self.hist)["alcances"][0]["departamentos"]}
        self.assertTrue(deps["frontend-ux"]["con_loops"] and deps["ai-engineering"]["con_loops"] and deps["devops-cloud"]["con_loops"])
        self.assertFalse(deps["costos-eficiencia"]["con_loops"])

    def test_el_de_frontend_tiene_el_formato_del_ejemplo(self):
        real = D.loops(historial=self.hist, piso="frontend-ux")
        ej = ejemplo("oficina-ai", "loops--frontend-ux.ejemplo.json")
        self.assertEqual(set(real) - {"ejemplo"}, set(ej) - {"ejemplo"})
        self.assertEqual(set(real["bloques"]), set(ej["bloques"]))
        self.assertEqual([k["id"] for k in real["kpis"]], [k["id"] for k in ej["kpis"]])
        self.assertEqual((ej["alcance"]["departamento"], len(ej["bloques"]["grafo"]["nodos"])), ("frontend-ux", 12))
        self.assertTrue(ej["bloques"]["corridas"])
        self.assertEqual(set(ej["bloques"]["corridas"][0]), set(ejemplo("oficina-ai", "loops.ejemplo.json")["bloques"]["corridas"][0]))


if __name__ == "__main__":
    unittest.main()
