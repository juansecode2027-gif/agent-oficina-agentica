"""Pruebas de la herramienta `buscar` de los agentes (herramienta_buscar.py): protocolo MCP, oficina fijada por el arnés
y buscador apagado. Usan el servidor real con un buscador falso: sin modelos ni índice."""
import io
import json
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path

RAG = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAG))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import herramienta_buscar as hb  # noqa: E402
import servidor  # noqa: E402
from test_servidor import BuscadorFalso  # noqa: E402


def llamada(pregunta, ident=7, **args):
    return {"jsonrpc": "2.0", "id": ident, "method": "tools/call",
            "params": {"name": "buscar", "arguments": {"pregunta": pregunta, **args}}}


class ConServidor(unittest.TestCase):
    def setUp(self):
        self.falso = BuscadorFalso()
        self.srv = servidor.Servidor(0, clave="clave-de-prueba", buscar=self.falso, corpus=["biblioteca-oficina"])
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.sesion = Path(self.tmp.name) / "rag-servidor.json"
        self.sesion.write_text(json.dumps({"puerto": self.srv.puerto, "clave": "clave-de-prueba"}), encoding="utf-8")

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()
        self.tmp.cleanup()

    def test_la_oficina_la_pone_el_arnes_y_el_agente_no_puede_cambiarla(self):
        r = hb.atender(llamada("¿quién aplica las migraciones?", oficina="ai-engineering"), "backend-apis", "biblioteca-oficina", self.sesion)
        self.assertFalse(r["result"]["isError"])
        corpus, pregunta, k, kw = self.falso.llamadas[0]
        self.assertEqual(kw["oficina"], "backend-apis")   # la del arnés, no la que mandó el agente
        self.assertEqual(pregunta, "¿quién aplica las migraciones?")

    def test_devuelve_la_cita_y_el_texto_sin_puntajes(self):
        texto = hb.atender(llamada("x"), "datos-sql", "biblioteca-oficina", self.sesion)["result"]["content"][0]["text"]
        self.assertIn("`DECISIONES.md#P57`", texto)
        self.assertIn("vigente", texto)
        self.assertNotIn("puntaje", texto)

    def test_el_servidor_rechaza_una_oficina_mal_formada(self):
        with self.assertRaises(hb.BuscadorApagado):
            hb.preguntar("x", "../otra", "biblioteca-oficina", self.sesion)
        self.assertEqual(self.falso.llamadas, [])


class SinServidor(unittest.TestCase):
    def test_buscador_apagado_es_un_error_legible(self):
        r = hb.atender(llamada("x"), "backend-apis", "biblioteca-oficina", Path(tempfile.gettempdir()) / "no-existe-sesion.json")
        self.assertTrue(r["result"]["isError"])
        self.assertIn("solicitudes", r["result"]["content"][0]["text"])

    def test_pregunta_vacia_o_larga_no_busca(self):
        for p in ("", "  ", "x" * 501):
            r = hb.atender(llamada(p), "backend-apis", "biblioteca-oficina")
            self.assertTrue(r["result"]["isError"])

    def test_no_se_y_reemplazada(self):
        self.assertTrue(hb.formatear({"no_se": True, "motivo": "sin fuente"}).startswith("No sé: sin fuente"))
        t = hb.formatear({"no_se": False, "resultados": [{"cita": "a.md#b", "texto": "t", "vigente": False}]})
        self.assertIn("REEMPLAZADA", t)

    def test_protocolo_por_entrada_y_salida_estandar(self):
        mensajes = [{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}},
                    {"jsonrpc": "2.0", "method": "notifications/initialized"},
                    {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
                    {"jsonrpc": "2.0", "id": 3, "method": "otra/cosa"}]
        p = subprocess.run([sys.executable, "-I", str(RAG / "herramienta_buscar.py"), "--oficina", "backend-apis"],
                           input="\n".join(json.dumps(m) for m in mensajes) + "\n", capture_output=True, text=True,
                           encoding="utf-8", timeout=30)
        respuestas = [json.loads(x) for x in p.stdout.splitlines()]
        self.assertEqual([r["id"] for r in respuestas], [1, 2, 3])   # la notificación no se responde
        self.assertEqual(respuestas[0]["result"]["protocolVersion"], "2025-06-18")
        herramienta = respuestas[1]["result"]["tools"][0]
        self.assertEqual(herramienta["name"], "buscar")
        self.assertEqual(list(herramienta["inputSchema"]["properties"]), ["pregunta"])   # no hay campo de oficina
        self.assertIn("error", respuestas[2])

    def test_oficina_invalida_no_arranca(self):
        self.assertEqual(hb.main(["--oficina", "Otra Cosa"], io.StringIO(""), io.StringIO()), 2)


if __name__ == "__main__":
    unittest.main()
