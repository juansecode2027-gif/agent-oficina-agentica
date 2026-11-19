"""Pruebas del router (A50): modelo y pasos opcionales según el tamaño del encargo, en modo sombra y activo (sin gastar tokens)."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

from aprobacion import AprobadorFijo  # noqa: E402
from ejecutor import EjecutorSimulado, Resultado  # noqa: E402
from historial import resumen_de_corrida  # noqa: E402
from motor import GrafoInvalido, Motor, cargar_grafo, validar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from router import REGLAS, ReglasInvalidas, Router, cargar_router, validar_reglas  # noqa: E402
from trazas import Trazas, leer  # noqa: E402

GRAFO = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "ai-engineering.json")
PERFILES = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes")
OPCIONALES = ["memoria-rag", "modelo", "prompts", "arnes", "trazas"]   # en orden de importancia, como los da el plan
REGLAS_BASE = {"modo": "sombra", "activo_por_agente": [], "nunca_bajan": ["lider-ai-engineering"],
               "modelo_maximo_por_tamano": {"pequeno": "sonnet", "mediano": None, "grande": None},
               "maximo_opcionales": {"pequeno": 2, "mediano": 4, "grande": None}}


def paso(id_):
    return next(p for p in GRAFO["pasos"] if p["id"] == id_)


class ConModelo(EjecutorSimulado):
    """Como el simulado, pero anota con qué modelo corrió cada paso."""

    def __init__(self, guion=None):
        super().__init__(guion)
        self.modelos: list[tuple[str, int, str]] = []

    def ejecutar(self, perfil, paso_, intento):
        self.modelos.append((paso_["id"], intento, perfil.modelo))
        return super().ejecutar(perfil, paso_, intento)


class Reglas(unittest.TestCase):
    def r(self, **cambios):
        return Router({**REGLAS_BASE, **cambios})

    def test_sin_tamano_no_cambia_nada(self):
        d = self.r().decidir_modelo(paso("diseno"), "arquitecto-soluciones-ia", "opus")
        self.assertEqual((d.modelo_router, d.cambia), ("opus", False))

    def test_un_encargo_pequeno_baja_opus_a_sonnet_y_nunca_sube(self):
        r = self.r()
        r.registrar_tamano("pequeno")
        self.assertEqual(r.decidir_modelo(paso("diseno"), "arquitecto-soluciones-ia", "opus").modelo_router, "sonnet")
        self.assertEqual(r.decidir_modelo(paso("memoria-rag"), "ingeniero-memoria-rag", "sonnet").modelo_router, "sonnet")
        self.assertEqual(r.decidir_modelo(paso("memoria-rag"), "ingeniero-memoria-rag", "haiku").modelo_router, "haiku")

    def test_mediano_y_grande_quedan_con_la_ficha(self):
        for t in ("mediano", "grande"):
            r = self.r()
            r.registrar_tamano(t)
            self.assertFalse(r.decidir_modelo(paso("diseno"), "arquitecto-soluciones-ia", "opus").cambia)

    def test_revisores_el_que_mide_y_los_de_nunca_bajan_no_bajan(self):
        r = self.r()
        r.registrar_tamano("pequeno")
        self.assertIn("revisa", r.decidir_modelo(paso("seguridad-costos"), "revisor-seguridad-costos-ia", "opus").motivo)
        self.assertIn("mide", r.decidir_modelo(paso("plan"), "lider-ai-engineering", "opus").motivo)
        self.assertIn("nunca_bajan", r.decidir_modelo(paso("resumen"), "lider-ai-engineering", "opus").motivo)

    def test_lo_que_vuelve_por_una_correccion_vuelve_con_el_modelo_de_la_ficha(self):
        r = self.r()
        r.registrar_tamano("pequeno")
        r.escalar({"diseno"})
        d = r.decidir_modelo(paso("diseno"), "arquitecto-soluciones-ia", "opus")
        self.assertEqual(d.modelo_router, "opus")
        self.assertIn("escalado", d.motivo)

    def test_en_sombra_nada_se_aplica_y_activo_por_agente_aplica_solo_a_ese(self):
        r = self.r()
        r.registrar_tamano("pequeno")
        self.assertFalse(r.decidir_modelo(paso("diseno"), "arquitecto-soluciones-ia", "opus").aplicada)
        r = self.r(activo_por_agente=["arquitecto-soluciones-ia"])
        r.registrar_tamano("pequeno")
        self.assertTrue(r.decidir_modelo(paso("diseno"), "arquitecto-soluciones-ia", "opus").aplicada)
        self.assertFalse(r.pasos_activos())     # omitir pasos solo con el piso entero en activo

    def test_opcionales_se_quedan_los_mas_importantes_hasta_el_maximo(self):
        r = self.r()
        self.assertEqual(r.filtrar_opcionales(OPCIONALES), (OPCIONALES, [], None))   # sin tamaño, todos
        r.registrar_tamano("pequeno")
        self.assertEqual(r.filtrar_opcionales(OPCIONALES), (OPCIONALES[:2], OPCIONALES[2:], 2))
        r.registrar_tamano("grande")
        self.assertEqual(r.filtrar_opcionales(OPCIONALES)[1], [])

    def test_un_tamano_invalido_se_ignora(self):
        r = self.r()
        self.assertFalse(r.registrar_tamano("enorme"))
        self.assertIsNone(r.tamano)


class ArchivoDeReglas(unittest.TestCase):
    def test_las_reglas_reales_son_validas_y_arrancan_en_sombra(self):
        r = cargar_router("ai-engineering", set(PERFILES))
        self.assertEqual(r.modo, "sombra")
        self.assertEqual(r.reglas["activo_por_agente"], [])
        self.assertIsNone(cargar_router("marketing-digital", set()))       # un piso sin sección corre sin router
        self.assertEqual(json.loads(REGLAS.read_text(encoding="utf-8"))["estado"], "borrador")

    def test_reglas_mal_escritas_se_rechazan(self):
        agentes = set(PERFILES)
        for malo in ({"modo": "a-veces"}, {"modelo_maximo_por_tamano": {"pequeno": "gpt"}}, {"modelo_maximo_por_tamano": {"enorme": "sonnet"}},
                     {"maximo_opcionales": {"pequeno": -1}}, {"nunca_bajan": ["fantasma"]}, {"activo_por_agente": ["fantasma"]}):
            with self.assertRaises(ReglasInvalidas, msg=malo):
                validar_reglas({**REGLAS_BASE, **malo}, agentes)

    def test_sin_archivo_no_hay_router(self):
        self.assertIsNone(cargar_router("ai-engineering", set(PERFILES), Path(tempfile.gettempdir()) / "no-existe-reglas.json"))


class GrafoConTamano(unittest.TestCase):
    def test_el_plan_de_ai_engineering_mide_el_tamano(self):
        self.assertTrue(paso("plan").get("mide_tamano"))

    def test_mide_tamano_solo_en_un_paso_de_trabajo_fijo(self):
        for id_ in ("evaluacion", "modelo"):
            g = json.loads(json.dumps(GRAFO))
            next(p for p in g["pasos"] if p["id"] == id_)["mide_tamano"] = True
            with self.assertRaises(GrafoInvalido):
                validar_grafo(g, PERFILES)
        g = json.loads(json.dumps(GRAFO))
        next(p for p in g["pasos"] if p["id"] == "diseno")["mide_tamano"] = True
        with self.assertRaises(GrafoInvalido):
            validar_grafo(g, PERFILES)       # dos pasos miden


class EnElMotor(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)

    def correr(self, reglas, guion_extra=None, tamano="pequeno", corrida="r1"):
        guion = {("plan", 1): Resultado(tokens_entrada=500, tokens_salida=500, resumen="plan", tamano=tamano, activar=list(OPCIONALES))}
        guion.update(guion_extra or {})
        self.ej = ConModelo(guion)
        trazas = Trazas.de_grafo(GRAFO, corrida, self.raiz)
        r = Motor(GRAFO, PERFILES, self.ej, trazas, AprobadorFijo(True), router=Router({**REGLAS_BASE, **reglas})).correr(repo="repo-x")
        self.eventos = leer(corrida, self.raiz)
        return r

    def ev(self, tipo):
        return [e for e in self.eventos if e["tipo"] == tipo]

    def corridos(self):
        return [p for p, _, _ in self.ej.modelos]

    def test_en_sombra_decide_y_anota_pero_todo_corre_como_siempre(self):
        self.assertEqual(self.correr({}).estado, "aprobada")
        self.assertEqual([e["tamano"] for e in self.ev("tamano_medido")], ["pequeno"])
        diseno = next(e for e in self.ev("ruta_modelo") if e["paso"] == "diseno")
        self.assertEqual((diseno["modelo_ficha"], diseno["modelo_router"], diseno["cambia"], diseno["aplicada"]), ("opus", "sonnet", True, False))
        self.assertIn(("diseno", 1, "opus"), self.ej.modelos)                    # corrió con el modelo de su ficha
        self.assertTrue(set(OPCIONALES) <= set(self.corridos()))                 # los 5 opcionales corrieron
        rp = self.ev("ruta_pasos")[0]
        self.assertEqual((rp["quedan"], rp["sobran"], rp["aplicada"]), (OPCIONALES[:2], OPCIONALES[2:], False))

    def test_en_activo_baja_el_modelo_y_omite_los_opcionales_que_sobran(self):
        self.correr({"modo": "activo"})
        self.assertIn(("diseno", 1, "sonnet"), self.ej.modelos)
        self.assertIn(("seguridad-costos", 1, "opus"), self.ej.modelos)          # el revisor no baja
        self.assertTrue(set(OPCIONALES[:2]) <= set(self.corridos()))
        self.assertFalse(set(OPCIONALES[2:]) & set(self.corridos()))
        motivos = {e["paso"]: e["motivo"] for e in self.ev("paso_omitido")}
        self.assertTrue(all("router" in motivos[p] for p in OPCIONALES[2:]))
        self.assertIn("líder", motivos["herramientas"])                          # el que nadie activó sigue con su motivo

    def test_si_la_revision_devuelve_el_diseno_vuelve_con_opus(self):
        bloquea = Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": "arquitecto-soluciones-ia"}])
        self.correr({"modo": "activo"}, {("evaluacion", 1): bloquea})
        self.assertIn(("diseno", 1, "sonnet"), self.ej.modelos)
        self.assertIn(("diseno", 2, "opus"), self.ej.modelos)

    def test_si_un_revisor_pide_un_opcional_que_el_router_quito_ese_paso_corre(self):
        bloquea = Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": "ingeniero-arnes"}])
        self.correr({"modo": "activo"}, {("evaluacion", 1): bloquea})
        self.assertIn("arnes", self.corridos())

    def test_un_encargo_grande_no_cambia_nada_aunque_este_activo(self):
        self.correr({"modo": "activo"}, tamano="grande")
        self.assertIn(("diseno", 1, "opus"), self.ej.modelos)
        self.assertTrue(set(OPCIONALES) <= set(self.corridos()))
        self.assertEqual(self.ev("ruta_pasos"), [])

    def test_sin_router_el_motor_no_anota_rutas(self):
        trazas = Trazas.de_grafo(GRAFO, "s1", self.raiz)
        Motor(GRAFO, PERFILES, EjecutorSimulado(), trazas, AprobadorFijo(True)).correr()
        self.assertFalse([e for e in leer("s1", self.raiz) if e["tipo"].startswith("ruta_") or e["tipo"] == "tamano_medido"])

    def test_el_historial_guarda_lo_que_el_router_habria_ahorrado(self):
        self.correr({})
        h = resumen_de_corrida(self.eventos)["router"]
        self.assertEqual((h["modo"], h["tamano"], h["pasos_que_sobran"], h["pasos_omitidos_de_verdad"]),
                         ("sombra", "pequeno", sorted(OPCIONALES[2:]), False))
        self.assertEqual([b["paso"] for b in h["modelos_que_bajan"]], ["diseno"])
        self.assertEqual(h["tokens_de_pasos_que_sobraban"], 3 * 1_000)          # 3 opcionales de 1.000 tokens que en sombra sí corrieron



class Frontend(unittest.TestCase):
    """Decisión A63: el router de Frontend recorta maqueta y estado y datos según el tamaño; nadie baja de modelo."""

    G = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "frontend-ux.json")
    P = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "frontend-ux" / "agentes")

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)

    def router(self, **cambios):
        r = cargar_router("frontend-ux", set(self.P))
        return Router({**r.reglas, **cambios})

    def correr(self, tamano="pequeno", activar=("maqueta", "estado"), modo="sombra", extra=None):
        guion = {("plan", 1): Resultado(tokens_entrada=500, tokens_salida=500, resumen="plan", tamano=tamano, activar=list(activar))}
        guion.update(extra or {})
        self.ej = ConModelo(guion)
        trazas = Trazas.de_grafo(self.G, "f1", self.raiz)
        r = Motor(self.G, self.P, self.ej, trazas, AprobadorFijo(True), router=self.router(modo=modo)).correr(repo="repo-x")
        self.eventos = leer("f1", self.raiz)
        return r

    def corridos(self):
        return [p for p, _, _ in self.ej.modelos]

    def test_el_grafo_mide_el_tamano_en_el_plan_y_tiene_dos_opcionales(self):
        validar_grafo(self.G, self.P)
        pasos = {p["id"]: p for p in self.G["pasos"]}
        self.assertTrue(pasos["plan"].get("mide_tamano"))
        self.assertEqual(sorted(p["id"] for p in self.G["pasos"] if p.get("opcional")), ["estado", "maqueta"])

    def test_las_reglas_de_frontend_son_validas_y_arrancan_en_sombra(self):
        r = cargar_router("frontend-ux", set(self.P))
        self.assertEqual((r.modo, r.reglas["activo_por_agente"]), ("sombra", []))
        self.assertEqual(r.reglas["maximo_opcionales"], {"pequeno": 0, "mediano": 1, "grande": None})
        self.assertEqual(set(r.reglas["modelo_maximo_por_tamano"].values()), {None})            # sin Haiku: nadie baja de modelo

    def test_en_sombra_un_encargo_pequeno_anota_que_sobran_los_dos_pero_corren(self):
        self.assertEqual(self.correr().estado, "aprobada")
        rp = [e for e in self.eventos if e["tipo"] == "ruta_pasos"][0]
        self.assertEqual((rp["quedan"], sorted(rp["sobran"]), rp["aplicada"]), ([], ["estado", "maqueta"], False))
        self.assertTrue({"maqueta", "estado"} <= set(self.corridos()))
        self.assertEqual(resumen_de_corrida(self.eventos)["router"]["pasos_que_sobran"], ["estado", "maqueta"])

    def test_activo_pequeno_no_corre_ninguno_y_nadie_cambia_de_modelo(self):
        self.correr(modo="activo")
        self.assertFalse({"maqueta", "estado"} & set(self.corridos()))
        self.assertIn(("plan", 1, "opus"), self.ej.modelos)
        self.assertTrue(all(m == self.P[a].modelo for a, m in ((self.agente(p), m) for p, _, m in self.ej.modelos)))

    def agente(self, paso_id):
        return next(p["agente"] for p in self.G["pasos"] if p["id"] == paso_id)

    def test_activo_mediano_corre_solo_el_mas_importante(self):
        self.correr(tamano="mediano", activar=("maqueta", "estado"), modo="activo")
        self.assertIn("maqueta", self.corridos())
        self.assertNotIn("estado", self.corridos())

    def test_grande_corre_todos_los_que_pide_el_lider(self):
        self.correr(tamano="grande", modo="activo")
        self.assertTrue({"maqueta", "estado"} <= set(self.corridos()))

    def test_lo_que_el_lider_no_activa_no_corre_aunque_sea_grande(self):
        self.correr(tamano="grande", activar=(), modo="activo")
        self.assertFalse({"maqueta", "estado"} & set(self.corridos()))
        motivos = {e["paso"]: e["motivo"] for e in self.eventos if e["tipo"] == "paso_omitido"}
        self.assertIn("líder", motivos["maqueta"])

    def test_si_las_pruebas_devuelven_trabajo_a_estado_ese_paso_corre(self):
        bloquea = Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": "ingeniero-estado-datos"}])
        self.correr(modo="activo", extra={("pruebas", 1): bloquea})
        self.assertIn("estado", self.corridos())


class Backend(unittest.TestCase):
    """Decisión A76: el router de Backend recorta el único paso opcional (integraciones) según el tamaño; nadie baja de modelo y arranca en sombra."""

    G = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "backend-apis.json")
    P = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "backend-apis" / "agentes")

    def correr(self, tamano="pequeno", activar=("integraciones",), modo="sombra", extra=None):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            guion = {("plan", 1): Resultado(tokens_entrada=500, tokens_salida=500, resumen="plan", tamano=tamano, activar=list(activar))}
            guion.update(extra or {})
            self.ej = ConModelo(guion)
            r = cargar_router("backend-apis", set(self.P))
            trazas = Trazas.de_grafo(self.G, "b1", Path(tmp))
            res = Motor(self.G, self.P, self.ej, trazas, AprobadorFijo(True), router=Router({**r.reglas, "modo": modo})).correr(repo="repo-x")
            self.eventos = leer("b1", Path(tmp))
        return res

    def corridos(self):
        return [p for p, _, _ in self.ej.modelos]

    def test_el_grafo_mide_el_tamano_en_el_plan_y_tiene_un_opcional(self):
        validar_grafo(self.G, self.P)
        pasos = {p["id"]: p for p in self.G["pasos"]}
        self.assertTrue(pasos["plan"].get("mide_tamano"))
        self.assertEqual([p["id"] for p in self.G["pasos"] if p.get("opcional")], ["integraciones"])

    def test_las_reglas_son_validas_arrancan_en_sombra_y_nadie_baja_de_modelo(self):
        r = cargar_router("backend-apis", set(self.P))
        self.assertEqual((r.modo, r.reglas["activo_por_agente"]), ("sombra", []))
        self.assertEqual(set(r.reglas["modelo_maximo_por_tamano"].values()), {None})
        self.assertEqual(r.reglas["maximo_opcionales"], {"pequeno": 0, "mediano": 1, "grande": None})
        self.assertEqual(set(r.reglas["nunca_bajan"]), {"lider-backend", "arquitecto-api", "tester-backend", "revisor-seguridad-rendimiento"})

    def test_en_sombra_un_encargo_pequeno_anota_que_sobra_integraciones_pero_corre(self):
        self.assertEqual(self.correr().estado, "aprobada")
        rp = [e for e in self.eventos if e["tipo"] == "ruta_pasos"][0]
        self.assertEqual((rp["quedan"], rp["sobran"], rp["aplicada"]), ([], ["integraciones"], False))
        self.assertIn("integraciones", self.corridos())

    def test_activo_pequeno_no_corre_integraciones_y_el_resto_del_piso_si(self):
        self.correr(modo="activo")
        self.assertNotIn("integraciones", self.corridos())
        self.assertTrue({"pruebas", "revision", "contrato", "servicios", "persistencia"} <= set(self.corridos()))

    def test_activo_mediano_y_grande_corren_integraciones_si_el_lider_la_activa(self):
        for tamano in ("mediano", "grande"):
            self.correr(tamano=tamano, modo="activo")
            self.assertIn("integraciones", self.corridos(), tamano)

    def test_lo_que_el_lider_no_activa_no_corre_aunque_sea_grande(self):
        self.correr(tamano="grande", activar=(), modo="activo")
        self.assertNotIn("integraciones", self.corridos())

    def test_si_las_pruebas_devuelven_trabajo_a_integraciones_ese_paso_corre(self):
        bloquea = Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": "ingeniero-integraciones"}])
        self.correr(modo="activo", extra={("pruebas", 1): bloquea})
        self.assertIn("integraciones", self.corridos())


class Datos(unittest.TestCase):
    """Decisión A80: Datos no tiene pasos opcionales ni paralelo (comparte un solo modelo y un solo respaldo), así que el router solo anota y nadie baja de modelo."""

    P = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "datos-sql" / "agentes")

    def test_las_reglas_son_validas_arrancan_en_sombra_y_nadie_baja_de_modelo(self):
        r = cargar_router("datos-sql", set(self.P))
        self.assertEqual((r.modo, r.reglas["activo_por_agente"]), ("sombra", []))
        self.assertEqual(set(r.reglas["nunca_bajan"]), set(self.P))
        self.assertEqual(set(r.reglas["modelo_maximo_por_tamano"].values()), {None})

    def test_ningun_agente_cambia_de_modelo_ni_en_activo(self):
        r = cargar_router("datos-sql", set(self.P))
        for modo in ("sombra", "activo"):
            router = Router({**r.reglas, "modo": modo}, tamano="pequeno")
            for agente, perfil in self.P.items():
                d = router.decidir_modelo({"id": "diseno"}, agente, perfil.modelo)
                self.assertEqual((d.modelo_router, d.aplicada), (perfil.modelo, False), agente)


class Recepcion(unittest.TestCase):
    """Decisión A82: Recepción no tiene pasos opcionales ni mide el tamaño, así que el router solo anota y nadie baja de modelo."""

    P = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "agentes")

    def test_las_reglas_son_validas_arrancan_en_sombra_y_nadie_baja_de_modelo(self):
        r = cargar_router("recepcion-triaje", set(self.P))
        self.assertEqual((r.modo, r.reglas["activo_por_agente"]), ("sombra", []))
        self.assertEqual(set(r.reglas["nunca_bajan"]), set(self.P))
        for agente, perfil in self.P.items():
            d = Router({**r.reglas, "modo": "activo"}, tamano="pequeno").decidir_modelo({"id": "ruta"}, agente, perfil.modelo)
            self.assertEqual((d.modelo_router, d.aplicada), (perfil.modelo, False), agente)


if __name__ == "__main__":
    unittest.main()
