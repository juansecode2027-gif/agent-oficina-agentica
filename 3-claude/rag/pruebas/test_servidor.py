"""Pruebas del buscador local (servidor.py): seguridad del puente y forma de la respuesta, sin modelos ni índice real."""
import http.client
import json
import sys
import threading
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import servidor  # noqa: E402

RESPUESTA = {"corpus": "biblioteca-oficina", "pregunta": "x", "modo": "texto", "no_se": False, "motivo": "",
             "resultados": [{"cita": "DECISIONES.md#P57", "ruta": "DECISIONES.md", "seccion": "P57", "texto": "<b>no es html</b>",
                             "tipo": "decision", "oficina": None, "vigente": True, "fecha": None, "puntaje": 0.03, "coseno": None, "por": "texto"}],
             "tokens": 5, "ms": 1.0}


class BuscadorFalso:
    def __init__(self):
        self.llamadas = []

    def __call__(self, corpus, pregunta, k=None, **kw):
        self.llamadas.append((corpus, pregunta, k, kw))
        return dict(RESPUESTA, pregunta=pregunta)


class Base(unittest.TestCase):
    def setUp(self):
        self.falso = BuscadorFalso()
        self.srv = servidor.Servidor(0, clave="clave-de-prueba", buscar=self.falso, corpus=["biblioteca-oficina"])
        self.hilo = threading.Thread(target=self.srv.serve_forever, daemon=True)
        self.hilo.start()
        self.host = f"127.0.0.1:{self.srv.puerto}"

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()

    def pedir(self, metodo, ruta, cuerpo=None, cabeceras=None):
        c = http.client.HTTPConnection("127.0.0.1", self.srv.puerto, timeout=5)
        h = {"Host": self.host}
        h.update(cabeceras or {})
        datos = None if cuerpo is None else (cuerpo if isinstance(cuerpo, bytes) else json.dumps(cuerpo).encode("utf-8"))
        c.request(metodo, ruta, body=datos, headers=h)
        r = c.getresponse()
        texto = r.read().decode("utf-8")
        c.close()
        return r, texto

    def buscar(self, cuerpo, **cabeceras):
        h = {"Content-Type": "application/json", "X-Clave": "clave-de-prueba"}
        h.update(cabeceras)
        return self.pedir("POST", "/api/buscar", cuerpo, h)


class LaPagina(Base):
    def test_sin_clave_no_se_entrega(self):
        r, _ = self.pedir("GET", "/")
        self.assertEqual(r.status, 403)

    def test_con_clave_se_entrega_con_politica_estricta(self):
        r, html = self.pedir("GET", "/?clave=clave-de-prueba")
        self.assertEqual(r.status, 200)
        csp = r.getheader("Content-Security-Policy")
        self.assertIn("default-src 'none'", csp)
        self.assertIn("frame-ancestors 'none'", csp)
        self.assertNotIn("__NONCE__", html)
        self.assertNotIn("__DATOS__", html)
        self.assertIn("biblioteca-oficina", html)
        self.assertIsNone(r.getheader("Access-Control-Allow-Origin"))

    def test_otro_host_se_rechaza(self):
        r, _ = self.pedir("GET", "/?clave=clave-de-prueba", cabeceras={"Host": "atacante.ejemplo:80"})
        self.assertEqual(r.status, 403)

    def test_la_pagina_pinta_el_texto_sin_interpretarlo_como_html(self):
        html = servidor.PAGINA.read_text(encoding="utf-8")
        self.assertNotIn("innerHTML", html)


class LaBusqueda(Base):
    def test_busca_y_devuelve_las_citas(self):
        r, t = self.buscar({"pregunta": "  ¿sandbox?  ", "corpus": "biblioteca-oficina"})
        self.assertEqual(r.status, 200)
        self.assertEqual(json.loads(t)["resultados"][0]["cita"], "DECISIONES.md#P57")
        corpus, pregunta, k, kw = self.falso.llamadas[0]
        self.assertEqual((corpus, pregunta, k), ("biblioteca-oficina", "¿sandbox?", None))
        self.assertIsNone(r.getheader("Access-Control-Allow-Origin"))

    def test_sin_clave_o_con_clave_equivocada_no_busca(self):
        for clave in ("", "otra"):
            r, _ = self.buscar({"pregunta": "x"}, **{"X-Clave": clave})
            self.assertEqual(r.status, 403)
        self.assertEqual(self.falso.llamadas, [])

    def test_otro_origen_no_busca(self):
        r, _ = self.buscar({"pregunta": "x"}, Origin="https://atacante.ejemplo")
        self.assertEqual(r.status, 403)
        r, _ = self.buscar({"pregunta": "x"}, Origin=f"http://{self.host}")
        self.assertEqual(r.status, 200)

    def test_otro_host_no_busca(self):
        r, _ = self.buscar({"pregunta": "x"}, Host="atacante.ejemplo")
        self.assertEqual(r.status, 403)
        self.assertEqual(self.falso.llamadas, [])

    def test_solo_json(self):
        r, _ = self.buscar(b"pregunta=x", **{"Content-Type": "application/x-www-form-urlencoded"})
        self.assertEqual(r.status, 415)

    def test_limites(self):
        casos = [({"pregunta": ""}, 400), ({"pregunta": "x" * 501}, 400), ({"pregunta": "x", "corpus": "../../secretos"}, 400),
                 ({"pregunta": "x", "k": 0}, 400), ({"pregunta": "x", "k": 11}, 400), ({"pregunta": "x", "k": True}, 400),
                 (["no", "es", "objeto"], 400)]
        for cuerpo, codigo in casos:
            r, _ = self.buscar(cuerpo)
            self.assertEqual(r.status, codigo, cuerpo)
        r, _ = self.buscar(b"x" * (servidor.MAX_CUERPO + 1))
        self.assertEqual(r.status, 413)
        self.assertEqual(self.falso.llamadas, [])

    def test_un_error_interno_no_expone_detalles(self):
        def falla(*a, **k):
            raise RuntimeError("ruta secreta C:/algo")
        self.srv.buscar = falla
        r, t = self.buscar({"pregunta": "x"})
        self.assertEqual(r.status, 500)
        self.assertNotIn("secreta", t)

    def test_ruta_desconocida(self):
        r, _ = self.pedir("POST", "/api/escribir", {"x": 1}, {"Content-Type": "application/json", "X-Clave": "clave-de-prueba"})
        self.assertEqual(r.status, 404)


class ElEstadoDelIndice(Base):
    def test_la_respuesta_dice_de_cuando_es_el_indice(self):
        class Falso:
            def estado(self, corpus):
                return {"indexado": "2026-12-04T10:00:00+00:00", "pendientes": 0, "actualizando": False, "error": None}
        self.srv.actualizador = Falso()
        r, t = self.buscar({"pregunta": "x"})
        self.assertEqual(json.loads(t)["indice"]["indexado"], "2026-12-04T10:00:00+00:00")


class ElArchivoDeSesion(unittest.TestCase):
    def test_se_escribe_y_se_borra_solo_si_es_de_esta_sesion(self):
        import tempfile
        srv = servidor.Servidor(0, clave="clave-a", buscar=BuscadorFalso(), corpus=["biblioteca-oficina"])
        otro = servidor.Servidor(0, clave="clave-b", buscar=BuscadorFalso(), corpus=["biblioteca-oficina"])
        try:
            with tempfile.TemporaryDirectory() as d:
                f = Path(d) / "estado-local" / "rag-servidor.json"
                servidor.escribir_sesion(srv, f)
                self.assertEqual(json.loads(f.read_text(encoding="utf-8")), {"puerto": srv.puerto, "clave": "clave-a"})
                servidor.borrar_sesion(otro, f)
                self.assertTrue(f.exists())
                servidor.borrar_sesion(srv, f)
                self.assertFalse(f.exists())
        finally:
            srv.server_close()
            otro.server_close()

    def test_git_lo_ignora(self):
        import subprocess
        raiz = Path(__file__).resolve().parents[3]
        r = subprocess.run(["git", "check-ignore", "-q", str(servidor.ARCHIVO_SESION)], cwd=raiz)
        self.assertEqual(r.returncode, 0)


class LosCorpus(unittest.TestCase):
    def test_solo_los_activos_y_con_nombre_seguro(self):
        activos = servidor.corpus_activos()
        self.assertIn("biblioteca-oficina", activos)
        self.assertTrue(all(servidor.ID_CORPUS.match(c) for c in activos))


if __name__ == "__main__":
    unittest.main()


class RedactorFalso:
    def __init__(self, error=None):
        self.llamadas, self.error = [], error

    def __call__(self, pregunta, resultados):
        self.llamadas.append((pregunta, resultados))
        if self.error:
            raise self.error
        return {"respuesta": "Sí.", "no_se": False, "citas": [{"n": 1, "cita": resultados[0]["cita"]}], "revisar": False,
                "descartadas": 0, "modelo": "sonnet", "tokens_entrada": 900, "tokens_salida": 40, "costo_usd": 0.004, "ms": 10}


class Redactar(Base):
    def redactar(self, cuerpo, falso):
        self.srv.redactar = falso
        return self.pedir("POST", "/api/redactar", cuerpo, {"Content-Type": "application/json", "X-Clave": "clave-de-prueba"})

    def test_rehace_la_busqueda_y_pasa_lo_hallado_al_redactor(self):
        falso = RedactorFalso()
        r, texto = self.redactar({"pregunta": "¿P57?", "resultados": [{"cita": "inventada", "texto": "mentira"}]}, falso)
        self.assertEqual(r.status, 200)
        self.assertEqual(json.loads(texto)["citas"][0]["cita"], "DECISIONES.md#P57")
        self.assertEqual(len(self.falso.llamadas), 1)
        self.assertEqual(falso.llamadas[0][1][0]["cita"], "DECISIONES.md#P57")   # lo del servidor, no lo que mandó la página

    def test_si_el_buscador_no_sabe_no_llama_a_claude(self):
        self.falso.__call__ = None
        self.srv.buscar = lambda *a, **k: dict(RESPUESTA, no_se=True, resultados=[])
        falso = RedactorFalso()
        r, texto = self.redactar({"pregunta": "algo raro"}, falso)
        self.assertEqual(r.status, 200)
        self.assertTrue(json.loads(texto)["no_se"])
        self.assertEqual(falso.llamadas, [])

    def test_sin_clave_no_redacta(self):
        falso = RedactorFalso()
        self.srv.redactar = falso
        r, _ = self.pedir("POST", "/api/redactar", {"pregunta": "x"}, {"Content-Type": "application/json"})
        self.assertEqual(r.status, 403)
        self.assertEqual(falso.llamadas, [])

    def test_un_fallo_del_redactor_no_tumba_el_servidor_ni_filtra_detalles(self):
        r, texto = self.redactar({"pregunta": "x"}, RedactorFalso(error=RuntimeError("C:/ruta/secreta")))
        self.assertEqual(r.status, 502)
        self.assertNotIn("secreta", texto)
        r2, _ = self.buscar({"pregunta": "x"})
        self.assertEqual(r2.status, 200)

    def test_la_pagina_tiene_el_boton(self):
        self.assertIn("/api/redactar", servidor.PAGINA.read_text(encoding="utf-8"))
