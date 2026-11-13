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
        self.assertTrue(all(x["tokens_ultima_corrida"] is None and x["costo_ultima_corrida_usd"] is None for x in a["bloques"]["agentes"]))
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

    def test_los_agentes_salen_en_el_orden_del_grafo_con_sus_pasos(self):
        a = self.ag()["bloques"]["agentes"]
        self.assertEqual((a[0]["id"], len(a)), ("analista-ia", 12))
        self.assertEqual(next(x for x in a if x["id"] == "lider-ai-engineering")["pasos"], ["preguntas", "plan", "resumen"])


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
        self.assertEqual((a["arquitecto-soluciones-ia"]["tokens_ultima_corrida"], a["arquitecto-soluciones-ia"]["costo_ultima_corrida_usd"]), (12_000, 0.15))
        self.assertEqual((a["arquitecto-soluciones-ia"]["modelo"], a["arquitecto-soluciones-ia"]["modelo_router"]), ("opus", "sonnet"))
        self.assertEqual(a["lider-ai-engineering"]["modelo_router"], "opus")          # el Líder nunca baja
        self.assertEqual(self.ag()["estado_datos"], "real")

    def test_un_archivo_dañado_o_de_otra_version_no_tumba_nada(self):
        self.corrida()
        (self.hist / "roto.json").write_text("{no es json", encoding="utf-8")
        (self.hist / "v2.json").write_text(json.dumps({**resumen(corrida="v2"), "version": 2}), encoding="utf-8")
        self.assertEqual([f["corrida"] for f in self.lp()["bloques"]["corridas"]], ["c1"])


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
        self.assertEqual(sorted(r.relative_to(self.t / "feed").as_posix() for r in rutas), ["alcances.json", "oficina-ai/agentes.json", "oficina-ai/loops.json"])
        for r in rutas:
            self.assertEqual(json.loads(r.read_text(encoding="utf-8"))["version"], 1)


if __name__ == "__main__":
    unittest.main()
