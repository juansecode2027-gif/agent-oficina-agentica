"""Pruebas del redactor del Chat RAG con un Claude falso: nunca gastan tokens."""
import json
import subprocess
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import redactor_rag  # noqa: E402

FRAG = [{"cita": "DECISIONES.md › A40", "texto": "El RAG no redacta.", "vigente": True},
        {"cita": "viejo.md › X", "texto": "Regla vieja.", "vigente": False}]


class ClaudeFalso:
    def __init__(self, salida=None, stdout=None, error=None):
        self.salida, self.stdout, self.error, self.llamadas = salida, stdout, error, []

    def __call__(self, argv, **kw):
        self.llamadas.append((argv, kw))
        if self.error:
            raise self.error
        out = self.stdout if self.stdout is not None else json.dumps(self.salida)
        return subprocess.CompletedProcess(argv, 0, out, "")


def resultado(entrega, **extra):
    if isinstance(entrega, dict):
        entrega = {"puntos": [], "aviso": "", **entrega}
    return {"type": "result", "is_error": False, "structured_output": entrega, "total_cost_usd": 0.01,
            "usage": {"input_tokens": 10, "cache_read_input_tokens": 990, "output_tokens": 50},
            "modelUsage": {"claude-sonnet-5-5": {}}, **extra}


def correr(falso, frag=FRAG):
    return redactor_rag.redactar("¿El RAG redacta?", frag, claude_exe="claude", entorno={"PATH": "x"}, runner=falso)


class Redactor(unittest.TestCase):
    def test_respuesta_con_citas_mapeadas_y_costo(self):
        f = ClaudeFalso(resultado({"resumen": " No, solo busca. ", "citas": [1, 1], "no_se": False}))
        d = correr(f)
        self.assertEqual(d["respuesta"], "No, solo busca.")
        self.assertEqual(d["citas"], [{"n": 1, "cita": "DECISIONES.md › A40"}])
        self.assertEqual(d["tokens_entrada"], 1000)
        self.assertEqual(d["costo_usd"], 0.01)
        self.assertFalse(d["revisar"])

    def test_citas_inventadas_se_descartan_y_se_marca_revisar(self):
        d = correr(ClaudeFalso(resultado({"resumen": "Sí.", "citas": [7, 0, True], "no_se": False})))
        self.assertEqual(d["citas"], [])
        self.assertEqual(d["descartadas"], 3)
        self.assertTrue(d["revisar"])

    def test_forma_fija_con_puntos_y_aviso(self):
        d = correr(ClaudeFalso(resultado({"resumen": "Faltan dos cosas.", "citas": [], "no_se": False, "aviso": "Puede estar viejo.",
                                          "puntos": [{"texto": "Preguntas", "citas": [2, 9]}, {"texto": "Examen", "citas": [1]}]})))
        self.assertEqual(d["puntos"][0], {"texto": "Preguntas", "citas": [2]})
        self.assertEqual([c["n"] for c in d["citas"]], [1, 2])
        self.assertEqual(d["descartadas"], 1)
        self.assertEqual(d["respuesta"], "Faltan dos cosas.\n\n• Preguntas [2]\n• Examen [1]\n\nOjo: Puede estar viejo.")

    def test_cada_fragmento_va_con_su_fecha(self):
        frag = [{"cita": "docs/lista_v1.2_2026-12-08.md#X", "texto": "a"}, {"cita": "b.md#Y", "texto": "b", "fecha": "2026-11-01"},
                {"cita": "c.md#2020-01-01", "texto": "c"}]
        m = redactor_rag.mensaje("p", frag)
        self.assertIn("[1] docs/lista_v1.2_2026-12-08.md#X (fecha: 2026-12-08)", m)
        self.assertIn("[2] b.md#Y (fecha: 2026-11-01)", m)
        self.assertIn("[3] c.md#2020-01-01\n", m)

    def test_claude_sin_herramientas_aislado_y_sin_clave_de_api(self):
        f = ClaudeFalso(resultado({"resumen": "x", "citas": [1], "no_se": False}))
        correr(f)
        argv, kw = f.llamadas[0]
        self.assertEqual(argv[argv.index("--tools") + 1], "")
        self.assertIn("--strict-mcp-config", argv)
        self.assertIn("--no-session-persistence", argv)
        self.assertNotIn("ANTHROPIC_API_KEY", kw["env"])
        self.assertNotIn("OFICINA AGENTICA", kw["cwd"])
        self.assertIn("[2] viejo.md › X [REEMPLAZADO]", kw["input"])

    def test_entorno_por_defecto_quita_la_clave(self):
        import ejecutor_claude_code
        self.assertNotIn("ANTHROPIC_API_KEY", ejecutor_claude_code.entorno_minimo({"ANTHROPIC_API_KEY": "s", "PATH": "x"}))

    def test_errores_claros(self):
        casos = [ClaudeFalso(stdout="no es json"), ClaudeFalso(resultado(None)),
                 ClaudeFalso({"type": "result", "is_error": True, "subtype": "error_max_turns"}),
                 ClaudeFalso(error=subprocess.TimeoutExpired("claude", 1)), ClaudeFalso(error=FileNotFoundError("x"))]
        for f in casos:
            with self.assertRaises(redactor_rag.RedactorFallo):
                correr(f)
        with self.assertRaises(redactor_rag.RedactorFallo):
            correr(ClaudeFalso(), frag=[])


if __name__ == "__main__":
    unittest.main()
