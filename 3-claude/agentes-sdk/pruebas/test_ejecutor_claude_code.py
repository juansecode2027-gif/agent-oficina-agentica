"""Pruebas del ejecutor con Claude Code: usan un Claude Code de mentira, no gastan tokens ni usan el plan.

    python -I -m unittest discover -s 3-claude/agentes-sdk/pruebas -v
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

SDK = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = SDK.parent
sys.path.insert(0, str(SDK))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import ejecutor_claude_code as ecc  # noqa: E402
from aprobacion import AprobadorFijo  # noqa: E402
from copia import crear_copia, retirar_copia  # noqa: E402
from ejecutor import EjecutorFallo  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from permisos import cargar_catalogo, cargar_permisos  # noqa: E402
from trazas import Trazas, leer  # noqa: E402

ENTORNO_GIT = {"GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}


def salida(entrega=None, **extra):
    base = {"type": "result", "subtype": "success", "is_error": False, "result": "", "num_turns": 3, "duration_ms": 1500,
            "total_cost_usd": 0.12, "usage": {"input_tokens": 100, "cache_creation_input_tokens": 50,
                                              "cache_read_input_tokens": 1000, "output_tokens": 30},
            "structured_output": {"resumen": "hice mi paso"} if entrega is None else entrega}
    base.update(extra)
    return json.dumps(base)


class ClaudeCodeFalso:
    """Hace de `subprocess.run`: guarda cada llamada, puede simular lo que el agente cambia y devuelve una respuesta."""

    def __init__(self, texto=None, efecto=None, codigo=0, error=None):
        self.texto, self.efecto, self.codigo, self.error = texto, efecto, codigo, error
        self.llamadas: list[tuple[list[str], dict]] = []

    def __call__(self, argv, **kw):
        self.llamadas.append((argv, kw))
        if self.error:
            raise self.error
        if self.efecto:
            self.efecto(Path(kw["cwd"]), argv)
        texto = self.texto(argv) if callable(self.texto) else (self.texto if self.texto is not None else salida())
        return types.SimpleNamespace(returncode=self.codigo, stdout=texto, stderr="")


def valor_de(argv, bandera):
    return argv[argv.index(bandera) + 1]


def hook_de(argv):
    return json.loads(valor_de(argv, "--settings"))["hooks"]["PreToolUse"][0]["hooks"][0]["command"]


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes")
        cls.permisos = cargar_permisos("ai-engineering")
        cls.catalogo = cargar_catalogo()
        cls.grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "ai-engineering.json")

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        raiz = Path(self.tmp.name)
        self.repo = raiz / "repo"
        (self.repo / "3-claude" / "rag").mkdir(parents=True)
        (self.repo / "3-claude" / "rag" / "indexador.py").write_text("x = 1\n", encoding="utf-8")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
            subprocess.run(["git", "-C", str(self.repo), *args], check=True, capture_output=True, env={**os.environ, **ENTORNO_GIT})
        self.copia = crear_copia(self.repo, raiz / "copia", "corrida/prueba")
        self.addCleanup(lambda: retirar_copia(self.copia, borrar_rama=True))
        self.docs = raiz / "docs"

    def ejecutor(self, runner, **kw):
        return ecc.EjecutorClaudeCode(claude_exe="claude-falso", piso="ai-engineering", perfiles=self.perfiles, permisos=self.permisos,
                                      catalogo=self.catalogo, copia=self.copia, docs=self.docs, encargo="Mejora el RAG",
                                      grafo=self.grafo, runner=runner, **kw)

    def paso(self, id_):
        return next(p for p in self.grafo["pasos"] if p["id"] == id_)


class Armado(Base):
    def test_la_orden_lleva_modelo_herramientas_modo_y_guardia_de_cada_agente(self):
        falso = ClaudeCodeFalso()
        with mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": "sk-secreta", "CLAUDECODE": "1"}):
            self.ejecutor(falso).ejecutar(self.perfiles["ingeniero-memoria-rag"], self.paso("memoria-rag"), 1)
        argv, kw = falso.llamadas[0]
        self.assertEqual(argv[:2], ["claude-falso", "-p"])
        self.assertEqual(valor_de(argv, "--model"), "sonnet")
        self.assertEqual(valor_de(argv, "--permission-mode"), "dontAsk")
        self.assertEqual(set(valor_de(argv, "--tools").split(",")), {"Read", "Glob", "Grep", "Write", "Edit", "Bash"})
        permitidas = argv[argv.index("--allowedTools") + 1:argv.index("--disallowedTools")]
        self.assertIn("Bash(python -I 3-claude/rag/indexador.py *)", permitidas)
        self.assertNotIn("Bash(python -I -m unittest discover -s */pruebas)", permitidas)  # quien edita no corre pruebas
        self.assertEqual(valor_de(argv, "--setting-sources"), "")  # nada de configuración personal
        self.assertIn("--no-session-persistence", argv)
        self.assertEqual(Path(kw["cwd"]), self.copia.ruta)
        self.assertNotIn("ANTHROPIC_API_KEY", kw["env"])  # usa el plan, no la API
        self.assertNotIn("CLAUDECODE", kw["env"])
        self.assertIn("Mejora el RAG", kw["input"])
        self.assertLess(sum(len(x) for x in argv), 30_000)  # cabe en la línea de comandos de Windows

    def test_el_hook_apunta_a_la_guardia_con_el_agente_y_la_copia(self):
        falso = ClaudeCodeFalso()
        self.ejecutor(falso).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        hook = hook_de(falso.llamadas[0][0])
        self.assertIn("guardia.py", hook)
        self.assertIn("--agente analista-ia", hook)
        self.assertIn(self.copia.ruta.as_posix(), hook)

    def test_quien_no_edita_ni_tiene_terminal_no_recibe_esas_herramientas(self):
        falso = ClaudeCodeFalso()
        self.ejecutor(falso).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        argv = falso.llamadas[0][0]
        self.assertEqual(set(valor_de(argv, "--tools").split(",")), {"Read", "Glob", "Grep", "Write"})
        self.assertEqual(valor_de(argv, "--model"), "sonnet")
        self.assertFalse(any(x.startswith("Bash(") for x in argv[argv.index("--allowedTools") + 1:argv.index("--disallowedTools")]))

    def test_el_lider_corre_con_opus_y_las_instrucciones_traen_su_ficha_y_las_reglas_del_piso(self):
        falso = ClaudeCodeFalso()
        self.ejecutor(falso).ejecutar(self.perfiles["lider-ai-engineering"], self.paso("plan"), 1)
        argv = falso.llamadas[0][0]
        self.assertEqual(valor_de(argv, "--model"), "opus")
        sistema = valor_de(argv, "--append-system-prompt")
        self.assertIn("Líder AI Engineering", sistema)
        self.assertIn("Reglas del piso AI Engineering", sistema)
        self.assertIn("Paso `plan`, intento 1", falso.llamadas[0][1]["input"])  # lo que cambia por paso va en el mensaje
        guardada = next((self.docs / "lider-ai-engineering").glob("instrucciones-plan-1.md")).read_text(encoding="utf-8")
        self.assertIn("Mensaje del paso", guardada)  # y queda copia en la carpeta del agente

    def test_los_doce_agentes_caben_en_la_linea_de_comandos_de_windows(self):
        ej = self.ejecutor(ClaudeCodeFalso())
        paso = self.paso("escaneo")
        tamanos = {}
        for id_, perfil in self.perfiles.items():
            orden = ej.armar(perfil, paso, 1)
            tamanos[id_] = sum(len(x) for x in orden.argv)
        self.assertEqual(len(tamanos), 12)
        self.assertLess(max(tamanos.values()), 30_000, tamanos)  # el límite de Windows es ~32.000

    def test_sin_permisos_escritos_no_corre(self):
        with self.assertRaises(EjecutorFallo):
            ecc.EjecutorClaudeCode(claude_exe="x", piso="frontend-ux", perfiles=self.perfiles, permisos=cargar_permisos("frontend-ux"),
                                   catalogo=self.catalogo, copia=self.copia, docs=self.docs, encargo="", grafo=self.grafo)


class Resultados(Base):
    def test_cuenta_tokens_nuevos_y_deja_la_lectura_de_cache_aparte(self):
        res = self.ejecutor(ClaudeCodeFalso()).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        self.assertEqual((res.tokens_entrada, res.tokens_salida), (150, 30))
        uso = next(e for e in res.eventos if e["tipo"] == "uso_claude_code")
        self.assertEqual((uso["tokens_cache_lectura"], uso["turnos"], uso["costo_estimado_usd"]), (1000, 3, 0.12))
        res2 = self.ejecutor(ClaudeCodeFalso(), contar_cache_lectura=True).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        self.assertEqual(res2.tokens_entrada, 1150)

    def test_el_documento_solo_cuenta_si_existe_en_la_carpeta_del_agente(self):
        def escribe(cwd, argv):
            (self.docs / "analista-ia").mkdir(parents=True, exist_ok=True)
            (self.docs / "analista-ia" / "diagnostico-ia.md").write_text("# hecho", encoding="utf-8")
        ok = self.ejecutor(ClaudeCodeFalso(salida({"resumen": "r", "documento": "diagnostico-ia.md"}), efecto=escribe))
        self.assertEqual(ok.ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1).documento, "diagnostico-ia.md")
        falso = self.ejecutor(ClaudeCodeFalso(salida({"resumen": "r", "documento": "inventado.md"})))
        res = falso.ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        self.assertIsNone(res.documento)
        self.assertIn("documento_no_encontrado", [e["tipo"] for e in res.eventos])

    def test_hallazgos_solo_en_revisiones_y_activar_solo_pasos_opcionales_reales(self):
        entrega = {"resumen": "r", "hallazgos": [{"gravedad": "bloquea", "responsable": "ingeniero-prompts", "descripcion": "x"}],
                   "activar": ["modelo", "paso-que-no-existe", "escaneo"]}
        lider = self.ejecutor(ClaudeCodeFalso(salida(entrega))).ejecutar(self.perfiles["lider-ai-engineering"], self.paso("plan"), 1)
        self.assertEqual(lider.hallazgos, [])           # el plan no es una revisión
        self.assertEqual(lider.activar, ["modelo"])     # solo opcionales que existen en el grafo
        rev = self.ejecutor(ClaudeCodeFalso(salida(entrega))).ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 1)
        self.assertEqual(len(rev.hallazgos), 1)

    def test_la_correccion_pedida_le_llega_al_responsable_en_su_siguiente_intento(self):
        falso = ClaudeCodeFalso()
        ej = self.ejecutor(falso)
        hallazgo = {"gravedad": "bloquea", "responsable": "ingeniero-prompts", "descripcion": "Falta citar la fuente"}
        ej.ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 1)  # sin hallazgos
        falso.texto = salida({"resumen": "r", "hallazgos": [hallazgo]})
        ej.ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 2)
        falso.texto = None
        ej.ejecutar(self.perfiles["ingeniero-prompts"], self.paso("prompts"), 2)
        texto = falso.llamadas[-1][1]["input"]
        self.assertIn("Correcciones que te pidieron los revisores", texto)
        self.assertIn("Falta citar la fuente", texto)
        self.assertIn("evaluacion (evaluador-ia)", texto)  # y ve lo que ya hicieron los pasos anteriores


class Guardias(Base):
    def test_lo_que_cambia_fuera_de_las_rutas_de_todos_se_deshace_y_lo_permitido_se_queda(self):
        def agente_se_pasa(cwd, argv):
            (cwd / "3-claude" / "rag" / "nuevo.py").write_text("ok = 1\n", encoding="utf-8")
            (cwd / "fuera-de-todo.txt").write_text("no debería existir", encoding="utf-8")
            (cwd / "3-claude" / "rag" / "__pycache__").mkdir()
            (cwd / "3-claude" / "rag" / "__pycache__" / "x.pyc").write_text("", encoding="utf-8")
        res = self.ejecutor(ClaudeCodeFalso(efecto=agente_se_pasa)).ejecutar(self.perfiles["ingeniero-memoria-rag"], self.paso("memoria-rag"), 1)
        self.assertTrue((self.copia.ruta / "3-claude" / "rag" / "nuevo.py").exists())
        self.assertFalse((self.copia.ruta / "fuera-de-todo.txt").exists())
        ev = next(e for e in res.eventos if e["tipo"] == "cambio_fuera_de_rutas_deshecho")
        self.assertEqual(ev["archivos"], ["fuera-de-todo.txt"])

    def test_lo_que_negó_la_guardia_y_lo_que_usó_queda_en_los_eventos(self):
        def escribe_registro(cwd, argv):
            ruta = re.search(r'--registro "([^"]+)"', hook_de(argv)).group(1)
            lineas = [{"agente": "analista-ia", "herramienta": "Read", "permitido": True, "motivo": "ok", "objetivo": "a.py"},
                      {"agente": "analista-ia", "herramienta": "Edit", "permitido": False, "motivo": "no tiene la herramienta Edit", "objetivo": "a.py"}]
            Path(ruta).write_text("\n".join(json.dumps(x) for x in lineas), encoding="utf-8")
        res = self.ejecutor(ClaudeCodeFalso(efecto=escribe_registro)).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        tipos = {e["tipo"]: e for e in res.eventos}
        self.assertEqual(tipos["herramienta_negada"]["herramienta"], "Edit")
        self.assertEqual(tipos["herramientas_usadas"]["usos"], {"Read": 1})
        self.assertEqual(tipos["herramientas_usadas"]["negadas"], 1)


class Fallos(Base):
    def corre(self, falso):
        return self.ejecutor(falso).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)

    def test_error_de_claude_code(self):
        with self.assertRaisesRegex(EjecutorFallo, "terminó con error"):
            self.corre(ClaudeCodeFalso(salida(is_error=True, subtype="error_during_execution", result="límite del plan")))

    def test_sin_resultado_en_el_formato_pedido(self):
        with self.assertRaisesRegex(EjecutorFallo, "formato pedido"):
            self.corre(ClaudeCodeFalso(salida(structured_output=None, result="listo, todo bien")))

    def test_salida_que_no_es_json_o_codigo_de_error_sin_salida(self):
        with self.assertRaises(EjecutorFallo):
            self.corre(ClaudeCodeFalso("esto no es json"))
        with self.assertRaisesRegex(EjecutorFallo, "código 1"):
            self.corre(ClaudeCodeFalso("", codigo=1))

    def test_tiempo_agotado_y_programa_que_no_existe(self):
        with self.assertRaisesRegex(EjecutorFallo, "se pasó de"):
            self.corre(ClaudeCodeFalso(error=subprocess.TimeoutExpired("claude", 5)))
        with self.assertRaisesRegex(EjecutorFallo, "no pude lanzar"):
            self.corre(ClaudeCodeFalso(error=FileNotFoundError("claude")))

    def test_interpretar_salida_acepta_json_dentro_del_texto_y_la_lista_de_mensajes(self):
        texto = "Listo.\n```json\n{\"resumen\": \"del texto\"}\n```"
        self.assertEqual(ecc.interpretar_salida(salida(structured_output=None, result=texto))[0]["resumen"], "del texto")
        lista = json.dumps([{"type": "assistant"}, json.loads(salida())])
        self.assertEqual(ecc.interpretar_salida(lista)[0]["resumen"], "hice mi paso")


class ConElMotor(Base):
    def test_la_fabrica_completa_corre_de_punta_a_punta_con_el_ejecutor_real_y_un_claude_falso(self):
        opcionales = sorted(p["id"] for p in self.grafo["pasos"] if p.get("opcional"))

        def texto(argv):
            lider = valor_de(argv, "--model") == "opus" and "lider-ai-engineering" in hook_de(argv)
            return salida({"resumen": "ok", "activar": opcionales if lider else []})
        falso = ClaudeCodeFalso(texto)
        trazas = Trazas.de_grafo(self.grafo, "f1", Path(self.tmp.name) / "trazas")
        motor = Motor(self.grafo, self.perfiles, self.ejecutor(falso), trazas, AprobadorFijo(True))
        res = motor.correr("repo-de-prueba")
        self.assertEqual(res.estado, "aprobada")
        self.assertEqual(len(falso.llamadas), 15)  # 8 pasos fijos + 7 opcionales que el plan activó
        eventos = leer("f1", Path(self.tmp.name) / "trazas")
        self.assertEqual(sum(e["tipo"] == "uso_claude_code" for e in eventos), 15)
        self.assertEqual(sum(e["tipo"] == "paso_terminado" for e in eventos), 15)

    def test_si_claude_code_falla_la_corrida_termina_como_fallida(self):
        trazas = Trazas.de_grafo(self.grafo, "f2", Path(self.tmp.name) / "trazas")
        motor = Motor(self.grafo, self.perfiles, self.ejecutor(ClaudeCodeFalso("", codigo=1)), trazas, AprobadorFijo(True))
        self.assertEqual(motor.correr().estado, "fallida")


if __name__ == "__main__":
    unittest.main()
