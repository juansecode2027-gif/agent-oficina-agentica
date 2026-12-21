"""Pruebas del juez LLM del RAG (A117) con un Claude falso: nunca gastan tokens."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import juez_rag  # noqa: E402
import redactor_rag  # noqa: E402

FRAG = [{"cita": "DECISIONES.md › A40", "texto": "El RAG no redacta; solo busca.", "vigente": True},
        {"cita": "viejo.md › X", "texto": "Regla vieja.", "vigente": False}]
RESP = {"respuesta": "No, solo busca. [1]", "resumen": "No, solo busca.", "puntos": [], "citas": [{"n": 1}], "no_se": False}


class ClaudeFalso:
    def __init__(self, entrega=None, stdout=None):
        self.entrega, self.stdout, self.llamadas = entrega, stdout, []

    def __call__(self, argv, **kw):
        self.llamadas.append((argv, kw))
        out = self.stdout if self.stdout is not None else json.dumps(
            {"type": "result", "is_error": False, "structured_output": self.entrega, "total_cost_usd": 0.05,
             "usage": {"input_tokens": 100, "cache_read_input_tokens": 5000, "output_tokens": 400},
             "modelUsage": {"claude-opus-5-5": {}}})
        return subprocess.CompletedProcess(argv, 0, out, "")


def entrega(afirmaciones, relevancia=5, veredicto="bien", no_se="no_aplica"):
    return {"afirmaciones": afirmaciones, "relevancia": relevancia, "no_se_correcto": no_se, "veredicto": veredicto,
            "explicacion": "Todo sale del fragmento 1."}


def juzgar(falso, resp=RESP, **kw):
    return juez_rag.juzgar("¿El RAG redacta?", FRAG, resp, claude_exe="claude", entorno={"PATH": "x"}, runner=falso, **kw)


class Juez(unittest.TestCase):
    def test_respuesta_respaldada_da_fidelidad_1_y_no_alucina(self):
        d = juzgar(ClaudeFalso(entrega([{"texto": "Solo busca", "respaldo": "si", "fragmentos": [1]}])))
        self.assertEqual((d["fidelidad"], d["relevancia"], d["alucina"], d["veredicto"]), (1.0, 1.0, False, "bien"))
        self.assertEqual(d["tokens_entrada"], 5100)
        self.assertEqual(d["modelo"], "opus")

    def test_parcial_vale_medio_y_sin_respaldo_alucina(self):
        d = juzgar(ClaudeFalso(entrega([{"texto": "a", "respaldo": "si", "fragmentos": [1]},
                                        {"texto": "b", "respaldo": "parcial", "fragmentos": [1]},
                                        {"texto": "c", "respaldo": "no", "fragmentos": []},
                                        {"texto": "d", "respaldo": "si", "fragmentos": [1]}], relevancia=3, veredicto="mal")))
        self.assertEqual(d["fidelidad"], 0.625)
        self.assertEqual(d["relevancia"], 0.5)
        self.assertTrue(d["alucina"])
        self.assertEqual(d["sin_respaldo"], 1)

    def test_respaldo_con_fragmento_inexistente_cuenta_como_sin_respaldo(self):
        d = juzgar(ClaudeFalso(entrega([{"texto": "a", "respaldo": "si", "fragmentos": [9, 0]}])))
        self.assertEqual(d["afirmaciones"][0]["respaldo"], "no")
        self.assertTrue(d["alucina"])

    def test_el_codigo_no_deja_bien_una_respuesta_que_inventa(self):
        d = juzgar(ClaudeFalso(entrega([{"texto": "a", "respaldo": "no", "fragmentos": []}], veredicto="bien")))
        self.assertEqual(d["veredicto"], "mal")

    def test_no_se_sin_afirmaciones_no_tiene_fidelidad(self):
        d = juzgar(ClaudeFalso(entrega([], no_se="no", veredicto="mal")), resp={**RESP, "no_se": True})
        self.assertIsNone(d["fidelidad"])
        self.assertEqual(d["no_se_correcto"], "no")

    def test_el_juez_no_puede_ser_el_modelo_del_redactor(self):
        with self.assertRaises(juez_rag.JuezFallo):
            juzgar(ClaudeFalso(entrega([])), modelo=redactor_rag.MODELO)
        self.assertNotEqual(juez_rag.MODELO, redactor_rag.MODELO)

    def test_formato_malo_falla_claro(self):
        with self.assertRaises(juez_rag.JuezFallo):
            juzgar(ClaudeFalso({"afirmaciones": []}))
        with self.assertRaises(juez_rag.JuezFallo):
            juzgar(ClaudeFalso(stdout="no es json"))

    def test_claude_sin_herramientas_aislado_y_ve_fragmentos_y_respuesta(self):
        f = ClaudeFalso(entrega([]))
        juzgar(f)
        argv, kw = f.llamadas[0]
        self.assertEqual(argv[argv.index("--model") + 1], "opus")
        self.assertEqual(argv[argv.index("--tools") + 1], "")
        self.assertIn("--strict-mcp-config", argv)
        self.assertNotIn("ANTHROPIC_API_KEY", kw["env"])
        self.assertNotIn("OFICINA AGENTICA", kw["cwd"])
        self.assertIn("[2] viejo.md › X [REEMPLAZADO]", kw["input"])
        self.assertIn("Respuesta a calificar:\nNo, solo busca. [1]", kw["input"])

    def test_huella_cambia_con_indice_redactor_o_juez(self):
        base = juez_rag.huella("abc")
        self.assertEqual(base, juez_rag.huella("abc"))
        self.assertNotEqual(base, juez_rag.huella("abd"))
        self.assertNotEqual(base, juez_rag.huella("abc", modelo_juez="otro"))
        viejo = redactor_rag.SISTEMA
        try:
            redactor_rag.SISTEMA = viejo + " cambio"
            self.assertNotEqual(base, juez_rag.huella("abc"))
        finally:
            redactor_rag.SISTEMA = viejo


class Corrida(unittest.TestCase):
    def test_no_redacta_si_el_buscador_dice_no_se_y_una_falla_no_tumba_la_corrida(self):
        trazas = []

        class T:
            def emitir(self, tipo, **c):
                trazas.append((tipo, c))

        def buscar(t):
            return {"no_se": True, "resultados": []} if t == "p2" else {"resultados": FRAG}

        def redactar(p, r):
            if p == "p3":
                raise redactor_rag.RedactorFallo("se cayó")
            return {**RESP, "modelo": "sonnet", "tokens_entrada": 10}

        juicios = []
        filas = juez_rag.corrida([{"id": "q1", "pregunta": "p1"}, {"id": "q2", "pregunta": "p2"}, {"id": "q3", "pregunta": "p3"}],
                                 buscar=buscar, redactar=redactar, corpus="c", trazas=T(),
                                 juzgar_fn=lambda p, r, x: juicios.append(p) or {"veredicto": "bien", "modelo": "opus"})
        self.assertEqual(juicios, ["p1"])
        self.assertEqual(filas[1]["motivo"], juez_rag.MOTIVO_NO_SE)
        self.assertIn("se cayó", filas[2]["motivo"])
        self.assertEqual([t for t, _ in trazas], ["redaccion", "juicio"])
        self.assertNotIn("pregunta", json.dumps([c for _, c in trazas]))   # A37: sin textos

    def test_calibrar_juzga_solo_las_malas_y_escribe_la_hoja(self):
        filas = [{"id": f"q{i:02d}", "pregunta": f"¿Pregunta {i}?", "particion": "ajuste", "resultados": FRAG,
                  "respuesta": {"respuesta": f"Son {i} cosas.", "resumen": f"Son {i} cosas.", "puntos": [{"texto": f"idea {i}", "citas": [1]}],
                                "citas": [1], "aviso": "", "no_se": False},
                  "juez": {"veredicto": "bien", "explicacion": "ok"}} for i in range(1, 13)]
        llamadas = []
        with tempfile.TemporaryDirectory() as d:
            hoja = juez_rag.calibrar(filas, carpeta=Path(d), juzgar_fn=lambda p, r, x: llamadas.append(p) or {"veredicto": "mal", "explicacion": "inventa"})
            texto = hoja.read_text(encoding="utf-8")
            clave = json.loads((Path(d) / "clave-NO-ABRIR.json").read_text(encoding="utf-8"))
        self.assertEqual(len(llamadas), 10)
        self.assertEqual(sum(1 for v in clave.values() if v["tipo"] != "real"), 10)
        self.assertNotIn("inventa", texto)          # a ciegas: sin la nota del juez
        self.assertNotIn("mezclada", texto)         # ni cuáles están malas a propósito


if __name__ == "__main__":
    unittest.main()
