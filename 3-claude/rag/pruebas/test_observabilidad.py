"""Pruebas de RAG Observability: privacidad de las preguntas, ciclo de un fallo y la ruta del servidor."""
import json
import random
import sys
import tempfile
import threading
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import servidor  # noqa: E402
from observabilidad import Observabilidad  # noqa: E402
from test_servidor import RESPUESTA, Base, BuscadorFalso  # noqa: E402

SECRETA = "pregunta privada sobre el cliente"


class Reloj:
    def __init__(self):
        self.t = "2026-12-05T10:00:00"

    def __call__(self):
        return self.t


class Modulo(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        base = Path(self.tmp.name)
        self.res = base / "resultados"
        self.res.mkdir()
        self.reloj = Reloj()
        self.obs = Observabilidad(carpeta=base / "obs", resultados=self.res, db=base / "no-existe.sqlite",
                                  reloj=self.reloj, azar=random.Random(1))

    def tearDown(self):
        self.tmp.cleanup()

    def medir(self, nombre, fecha, aciertos=3, total=4):
        det = [{"id": f"q{i}", "acierta": i < aciertos} for i in range(total)]
        (self.res / nombre).write_text(json.dumps({"fecha": fecha, "detalle": det, "A_recuperacion": {"hit_rate_at_k": aciertos / total}}), encoding="utf-8")

    def disco(self):
        return "".join(f.read_text(encoding="utf-8") for f in (Path(self.tmp.name) / "obs").glob("*"))

    def test_una_busqueda_normal_no_deja_la_pregunta_en_disco(self):
        bid = self.obs.registrar_busqueda("c", SECRETA, RESPUESTA)
        self.obs.opinar(bid, "si")
        self.assertNotIn(SECRETA, self.disco())
        s = self.obs.salud()
        self.assertEqual((s["uso"]["busquedas"], s["opinion"]["si"], s["opinion"]["util_pct"]), (1, 1, 100))

    def test_un_pulgar_abajo_abre_un_fallo_con_la_pregunta(self):
        bid = self.obs.registrar_busqueda("c", SECRETA, RESPUESTA)
        self.obs.opinar(bid, "no")
        f = self.obs.salud()["fallos"]["lista"]
        self.assertEqual((len(f), f[0]["estado"], f[0]["pregunta"], f[0]["origen"]), (1, "abierto", SECRETA, "👎"))
        with self.assertRaises(ValueError):
            self.obs.opinar(bid, "no")  # una sola opinión por búsqueda

    def test_la_revision_incorrecta_abre_un_fallo(self):
        for i in range(4):
            self.obs.registrar_busqueda("c", f"pregunta {i}", RESPUESTA)
        pend = self.obs.salud()["revision"]["pendientes"]
        self.assertEqual(len(pend), 3)
        self.obs.revisar(pend[0]["id"], False)
        s = self.obs.salud()
        self.assertEqual((s["revision"]["revisadas"], s["fallos"]["por_estado"]["abierto"]), (1, 1))
        with self.assertRaises(KeyError):
            self.obs.revisar(pend[0]["id"], True)

    def test_comprobar_exige_una_medicion_posterior_al_arreglo(self):
        self.medir("2026-12-04-1000-x.json", "2026-12-04T10:00:00")
        self.obs.opinar(self.obs.registrar_busqueda("c", "p", RESPUESTA), "no")
        fid = self.obs.salud()["fallos"]["lista"][0]["id"]
        with self.assertRaises(ValueError):
            self.obs.mover_fallo(fid, "comprobado")  # no se salta «arreglado»
        self.obs.mover_fallo(fid, "arreglado")
        with self.assertRaises(ValueError):
            self.obs.mover_fallo(fid, "comprobado")  # la medición es anterior al arreglo
        self.medir("2026-12-05-1100-x.json", "2026-12-05T11:00:00")
        self.medir("2026-12-05-1200-x-chat.json", "2026-12-05T12:00:00")  # el del chat no cuenta como principal
        f = self.obs.mover_fallo(fid, "comprobado")
        self.assertEqual((f["estado"], f["medicion"]), ("comprobado", "2026-12-05-1100-x.json"))
        self.assertEqual(self.obs.salud()["calidad"]["principal"]["aciertos"], 3)

    def test_la_medicion_del_tablero_no_cuenta_como_examen(self):
        # dashboard_rag.py deja «…-tablero.json» en la misma carpeta, sin «detalle»: no es un examen y no puede
        # dar 0 de 0 ni permitir «comprobado» sin medir de verdad
        self.medir("2026-12-04-1000-x.json", "2026-12-04T10:00:00")
        self.obs.opinar(self.obs.registrar_busqueda("c", "p", RESPUESTA), "no")
        fid = self.obs.salud()["fallos"]["lista"][0]["id"]
        self.obs.mover_fallo(fid, "arreglado")
        (self.res / "2026-12-05-1300-x-tablero.json").write_text(
            json.dumps({"fecha": "2026-12-05T13:00:00", "kpis": {}}), encoding="utf-8")
        self.assertEqual(self.obs.salud()["calidad"]["principal"]["archivo"], "2026-12-04-1000-x.json")
        with self.assertRaises(ValueError):
            self.obs.mover_fallo(fid, "comprobado")

    def test_solo_se_recuerdan_las_ultimas_busquedas(self):
        primera = self.obs.registrar_busqueda("c", "vieja", RESPUESTA)
        for i in range(60):
            self.obs.registrar_busqueda("c", f"p{i}", RESPUESTA)
        with self.assertRaises(KeyError):
            self.obs.opinar(primera, "si")

CON_PASOS = dict(RESPUESTA, modo="mixto", ms=420.0, pasos={"buscar": 150.0, "reordenar": 270.0})
REDACCION = {"modelo": "sonnet", "ms": 4900, "tokens_salida": 40, "costo_usd": 0.004, "citas": [{"n": 1}], "respuesta": SECRETA + " respuesta"}


class Trazas(Modulo):
    """Trazas por pregunta (pieza 1 de «Observar y decidir»): el camino de cada respuesta, paso a paso."""

    def test_la_traza_junta_buscar_reordenar_y_redactar(self):
        self.obs.registrar_busqueda("c", SECRETA, CON_PASOS)
        self.obs.registrar_redaccion("c", SECRETA, REDACCION)
        t = self.obs.salud()["trazas"]
        x = t["lista"][0]
        self.assertEqual((x["pregunta"], x["pasos"]["buscar"], x["pasos"]["reordenar"], x["pasos"]["redactar"]), (SECRETA, 150.0, 270.0, 4900))
        self.assertEqual((x["ms_total"], x["lenta"], x["redaccion"]["modelo"]), (5320.0, True, "sonnet"))
        self.assertEqual((t["semana"]["busquedas"], t["semana"]["redactadas"], t["semana"]["lentas"]), (1, 1, 1))

    def test_en_disco_quedan_las_medidas_pero_ni_la_pregunta_ni_la_respuesta(self):
        self.obs.registrar_busqueda("c", SECRETA, CON_PASOS)
        self.obs.registrar_redaccion("c", SECRETA, REDACCION)
        disco = self.disco()
        self.assertNotIn(SECRETA, disco)
        self.assertIn('"ms_buscar": 150.0', disco)
        self.assertIn('"ms": 4900', disco)

    def test_las_busquedas_de_los_agentes_no_se_muestran(self):
        self.obs.registrar_busqueda("c", "de un agente", CON_PASOS, oficina="frontend-ux")
        self.obs.registrar_busqueda("c", "de Juanse", CON_PASOS)
        self.assertEqual([x["pregunta"] for x in self.obs.salud()["trazas"]["lista"]], ["de Juanse"])

    def test_la_mas_reciente_va_primero_y_hay_un_tope(self):
        for i in range(30):
            self.obs.registrar_busqueda("c", f"p{i}", CON_PASOS)
        lista = self.obs.salud()["trazas"]["lista"]
        self.assertEqual((len(lista), lista[0]["pregunta"]), (20, "p29"))
        self.assertFalse(lista[0]["lenta"])
        self.assertIsNone(lista[0]["pasos"]["redactar"])


NO_SE = {"no_se": True, "modo": "mixto", "motivo": "el trozo más parecido tiene coseno 0.38, bajo el umbral 0.42", "resultados": [],
         "cercanos": [{"cita": "DECISIONES.md#A100", "dato": "coseno 0.38"}]}


class BandejaNoSe(Modulo):
    """Bandeja «No sé por revisar» (A109)."""

    def test_un_no_se_de_juanse_entra_a_la_bandeja_con_lo_mas_cercano(self):
        self.obs.registrar_busqueda("c", SECRETA, NO_SE)
        self.obs.registrar_busqueda("c", SECRETA, NO_SE)   # repetida: no se duplica
        b = self.obs.salud()["no_se_revisar"]["lista"]
        self.assertEqual((len(b), b[0]["pregunta"], b[0]["tipo"], b[0]["cercanos"][0]["cita"]), (1, SECRETA, "coseno", "DECISIONES.md#A100"))
        s = self.obs.salud()
        self.assertEqual(s["pendientes"], len(s["revision"]["pendientes"]) + 1)   # la bandeja suma a la insignia

    def test_los_no_se_de_los_agentes_no_entran(self):
        self.obs.registrar_busqueda("c", SECRETA, NO_SE, oficina="frontend-ux")
        self.assertEqual(self.obs.salud()["no_se_revisar"]["lista"], [])

    def test_bien_dicho_borra_el_texto_y_deja_solo_la_categoria(self):
        self.obs.registrar_busqueda("c", SECRETA, NO_SE)
        nid = self.obs.salud()["no_se_revisar"]["lista"][0]["id"]
        self.obs.clasificar_no_se(nid, "bien")
        s = self.obs.salud()["no_se_revisar"]
        self.assertEqual((s["lista"], s["clasificados"]["bien"]), ([], 1))
        self.assertNotIn(SECRETA, self.disco())

    def test_falta_un_documento_queda_como_tarea(self):
        self.obs.registrar_busqueda("c", SECRETA, NO_SE)
        self.obs.clasificar_no_se(self.obs.salud()["no_se_revisar"]["lista"][0]["id"], "falta")
        self.assertEqual(self.obs.salud()["no_se_revisar"]["documentos_faltantes"][0]["pregunta"], SECRETA)

    def test_debio_encontrarla_abre_un_fallo(self):
        self.obs.registrar_busqueda("c", SECRETA, NO_SE)
        self.obs.clasificar_no_se(self.obs.salud()["no_se_revisar"]["lista"][0]["id"], "debio")
        f = self.obs.salud()["fallos"]["lista"][0]
        self.assertEqual((f["pregunta"], f["origen"], f["citas"]), (SECRETA, "«no sé»", ["DECISIONES.md#A100"]))

    def test_valida_la_categoria_y_el_id(self):
        with self.assertRaises(ValueError):
            self.obs.clasificar_no_se("n1", "otra")
        with self.assertRaises(KeyError):
            self.obs.clasificar_no_se("n99", "bien")


class Ruta(Base):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.falso = BuscadorFalso()
        self.obs = Observabilidad(carpeta=Path(self.tmp.name) / "obs", resultados=Path(self.tmp.name), db=Path(self.tmp.name) / "x.sqlite")
        self.srv = servidor.Servidor(0, clave="clave-de-prueba", buscar=self.falso, corpus=["biblioteca-oficina"], observabilidad=self.obs)
        self.hilo = threading.Thread(target=self.srv.serve_forever, daemon=True)
        self.hilo.start()
        self.host = f"127.0.0.1:{self.srv.puerto}"

    def tearDown(self):
        super().tearDown()
        self.tmp.cleanup()

    def obs_pedir(self, cuerpo, clave="clave-de-prueba"):
        r, t = self.pedir("POST", "/api/observabilidad", cuerpo, {"Content-Type": "application/json", "X-Clave": clave})
        return r.status, json.loads(t)

    def test_reindexar_ahora_lanza_una_revision_y_devuelve_el_estado(self):
        class Falso:
            def __init__(self):
                self.pedidas = 0

            def revisar_ahora(self):
                self.pedidas += 1
                return True

            def estados(self):
                return {"biblioteca-oficina": {"indexado": "2026-12-21", "pendientes": 0, "actualizando": False, "error": None}}

        self.assertEqual(self.obs_pedir({"accion": "indice"})[0], 409)   # sin actualizador, lo dice
        self.srv.actualizador = f = Falso()
        st, d = self.obs_pedir({"accion": "indice"})
        self.assertEqual((st, d["lanzada"], f.pedidas), (200, False, 0))   # mirar no reindexa
        st, d = self.obs_pedir({"accion": "actualizar_indice"})
        self.assertEqual((st, d["lanzada"], f.pedidas, d["indices"]["biblioteca-oficina"]["pendientes"]), (200, True, 1, 0))
        self.assertEqual(self.obs_pedir({"accion": "actualizar_indice"}, clave="otra")[0], 403)

    def test_redactar_suma_su_paso_a_la_traza(self):
        from test_servidor import RedactorFalso
        self.buscar({"pregunta": "hola"})
        self.srv.redactar = RedactorFalso()
        self.pedir("POST", "/api/redactar", {"pregunta": "hola"}, {"Content-Type": "application/json", "X-Clave": "clave-de-prueba"})
        st, d = self.obs_pedir({"accion": "salud"})
        x = d["trazas"]["lista"][0]
        self.assertEqual((st, x["pregunta"], x["pasos"]["redactar"]), (200, "hola", 10))

    def test_buscar_devuelve_un_id_y_se_puede_opinar(self):
        r, t = self.buscar({"pregunta": "hola"})
        bid = json.loads(t)["busqueda_id"]
        st, d = self.obs_pedir({"accion": "opinar", "id": bid, "voto": "no"})
        self.assertEqual(st, 200)
        self.assertEqual(d["salud"]["fallos"]["por_estado"]["abierto"], 1)
        self.assertEqual(self.obs_pedir({"accion": "opinar", "id": bid, "voto": "no"})[0], 409)

    def test_exige_la_clave_y_valida_lo_que_recibe(self):
        self.assertEqual(self.obs_pedir({"accion": "salud"}, clave="otra")[0], 403)
        self.assertEqual(self.obs_pedir({"accion": "borrar-todo"})[0], 400)
        self.assertEqual(self.obs_pedir({"accion": "opinar", "id": "../../x", "voto": "si"})[0], 400)
        self.assertEqual(self.obs_pedir({"accion": "opinar", "id": "b99-000000", "voto": "si"})[0], 404)
        self.assertEqual(self.obs_pedir({"accion": "salud"})[0], 200)

    def test_sin_observabilidad_la_ruta_no_existe(self):
        self.srv.obs = None
        self.assertEqual(self.obs_pedir({"accion": "salud"})[0], 404)


class Git(unittest.TestCase):
    def test_la_carpeta_de_observabilidad_la_ignora_git(self):
        import subprocess
        from observabilidad import CARPETA
        r = subprocess.run(["git", "check-ignore", "-q", str(CARPETA / "fallos.json")], cwd=CARPETA.parents[2])
        self.assertEqual(r.returncode, 0)


if __name__ == "__main__":
    unittest.main()
