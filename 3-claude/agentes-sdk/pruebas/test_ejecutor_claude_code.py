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

def version_de(*partes):
    """La versión que dice el encabezado de una rúbrica: así las pruebas no se rompen cada vez que sube."""
    ruta = RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "rubricas"
    for p in partes:
        ruta = ruta / p
    return re.search(r"^version:\s*(\S+)", ruta.read_text(encoding="utf-8"), re.M).group(1)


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

    def test_p42_claude_code_recibe_solo_el_entorno_permitido(self):
        falso = ClaudeCodeFalso()
        sesion = {"CLAUDE_CONFIG_DIR": "C:/u/.claude", "LC_ALL": "es_CO.UTF-8",
                  "COINMARKETCAP_API_KEY": "llave-de-otro-servicio", "GITHUB_TOKEN": "ghp-falso",
                  "ANTHROPIC_API_KEY": "sk-secreta", "DEVMINUS_EXTRA": "si"}
        with mock.patch.dict(os.environ, sesion):  # sin vaciar: git y la copia necesitan el PATH real
            self.ejecutor(falso).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        env = falso.llamadas[0][1]["env"]
        self.assertTrue({k.upper() for k in env} >= {"PATH", "CLAUDE_CONFIG_DIR", "LC_ALL"})
        self.assertLess(len(env), len(os.environ))  # no es todo el entorno de la sesión
        for no_va in ("COINMARKETCAP_API_KEY", "GITHUB_TOKEN", "ANTHROPIC_API_KEY", "DEVMINUS_EXTRA"):
            self.assertNotIn(no_va, env)

    def test_p42_lo_extra_se_pide_por_nombre_y_la_lista_negra_gana(self):
        sesion = {"PATH": "/bin", "DEVMINUS_EXTRA": "si", "ANTHROPIC_API_KEY": "sk-secreta"}
        env = ecc.entorno_minimo(sesion, extra=("devminus_extra", "ANTHROPIC_API_KEY"))
        self.assertEqual(env, {"PATH": "/bin", "DEVMINUS_EXTRA": "si"})  # sin mayúsculas exactas también vale

    def test_p42_en_windows_el_nombre_no_distingue_mayusculas(self):
        env = ecc.entorno_minimo({"Path": "C:/w", "SystemRoot": "C:/Windows", "anthropic_api_key": "sk"})
        self.assertEqual(env, {"Path": "C:/w", "SystemRoot": "C:/Windows"})

    def test_sin_permisos_escritos_no_corre(self):
        with self.assertRaises(EjecutorFallo):
            ecc.EjecutorClaudeCode(claude_exe="x", piso="frontend-ux", perfiles=self.perfiles, permisos=cargar_permisos("frontend-ux"),
                                   catalogo=self.catalogo, copia=self.copia, docs=self.docs, encargo="", grafo=self.grafo)


class HerramientaBuscar(Base):
    def test_cada_agente_recibe_buscar_con_la_oficina_de_su_piso(self):
        falso = ClaudeCodeFalso()
        self.ejecutor(falso).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        argv = falso.llamadas[0][0]
        mcp = json.loads(valor_de(argv, "--mcp-config"))["mcpServers"]["biblioteca"]
        self.assertEqual(mcp["args"][-2:], ["--oficina", "ai-engineering"])   # la pone el arnés, no el agente
        self.assertTrue(mcp["args"][1].endswith("3-claude/rag/herramienta_buscar.py"))
        self.assertIn("--strict-mcp-config", argv)   # ningún otro servidor MCP
        permitidas = argv[argv.index("--allowedTools") + 1:argv.index("--disallowedTools")]
        self.assertIn("mcp__biblioteca__buscar", permitidas)
        self.assertNotIn("mcp__biblioteca__buscar", valor_de(argv, "--tools"))   # --tools es solo para las de fábrica
        self.assertIn("herramienta `buscar`", valor_de(argv, "--append-system-prompt"))

    def test_sin_la_herramienta_no_hay_servidor_mcp(self):
        permisos = json.loads(json.dumps(self.permisos))
        permisos["agentes"]["analista-ia"]["herramientas"].remove("buscar-conocimiento")
        falso = ClaudeCodeFalso()
        ecc.EjecutorClaudeCode(claude_exe="claude-falso", piso="ai-engineering", perfiles=self.perfiles, permisos=permisos,
                               catalogo=self.catalogo, copia=self.copia, docs=self.docs, encargo="Mejora el RAG",
                               grafo=self.grafo, runner=falso).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        argv = falso.llamadas[0][0]
        self.assertNotIn("--mcp-config", argv)
        self.assertNotIn("herramienta `buscar`", valor_de(argv, "--append-system-prompt"))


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
        fichas = [e for e in eventos if e["tipo"] == "ficha_aplicada"]   # la traza sabe qué versión de la ficha corrió cada paso
        self.assertEqual(len(fichas), 15)
        self.assertTrue(all(e.get("agente") in self.perfiles and e.get("version") and e.get("paso") for e in fichas))
        self.assertEqual({e["agente"] for e in fichas}, {e["agente"] for e in eventos if e["tipo"] == "paso_terminado"})
        # los dos revisores dejan su calificación en la traza; este claude falso no devuelve criterios, y eso queda a la vista: nada «sin calificar» se toma por cumplido
        cal = [e for e in eventos if e["tipo"] == "calificacion_rubrica"]
        self.assertEqual(sorted(e["rubrica"] for e in cal), ["evaluacion", "seguridad-costos"])
        # lo que no decide el código y el juez no devolvió queda «sin calificar»; lo que decide el código queda calificado por código (A54)
        for e in cal:
            self.assertTrue(e.get("agente") and e.get("paso") and e["completa"] is False, e)
            self.assertFalse(set(e["por_codigo"]) & set(e["sin_calificar"]), e)
            decididos = set(e["cumplen"]) | {x.split(":")[0] for x in e["no_cumplen"]}
            self.assertEqual(decididos, set(e["por_codigo"]), e)               # el único que calificó fue el código
            self.assertEqual(len(e["sin_calificar"]) + len(decididos), e["total"], e)

    def test_si_claude_code_falla_la_corrida_termina_como_fallida(self):
        trazas = Trazas.de_grafo(self.grafo, "f2", Path(self.tmp.name) / "trazas")
        motor = Motor(self.grafo, self.perfiles, self.ejecutor(ClaudeCodeFalso("", codigo=1)), trazas, AprobadorFijo(True))
        self.assertEqual(motor.correr().estado, "fallida")


class Solicitudes(Base):
    """Lo que se le niega a un agente no frena su paso: sale como solicitud, con lo que quedó sin hacer."""

    def corre(self, lineas_guardia, entrega=None, agente="ingeniero-prompts", paso="prompts"):
        def escribe_registro(cwd, argv):
            ruta = re.search(r'--registro "([^"]+)"', hook_de(argv)).group(1)
            Path(ruta).write_text("\n".join(json.dumps(x) for x in lineas_guardia), encoding="utf-8")
        ej = self.ejecutor(ClaudeCodeFalso(salida(entrega or {"resumen": "r"}), efecto=escribe_registro))
        return ej.ejecutar(self.perfiles[agente], self.paso(paso), 1).solicitudes

    def test_cada_negativa_de_la_guardia_se_vuelve_solicitud_con_su_tipo_y_la_ruta_relativa(self):
        fuera = str(self.copia.ruta / "src" / "otro.py").replace("/", "\\")        # como llega en Windows
        sol = self.corre([
            {"herramienta": "Write", "permitido": False, "motivo": "ingeniero-prompts no puede editar src/otro.py", "objetivo": fuera},
            {"herramienta": "Bash", "permitido": False, "motivo": "el paquete lodash pide la aprobación de Juanse", "objetivo": "npm install lodash"},
            {"herramienta": "Bash", "permitido": False, "motivo": "comando fuera del catálogo", "objetivo": "npm run lint"},
            {"herramienta": "WebFetch", "permitido": False, "motivo": "WebFetch no está en el catálogo", "objetivo": ""},
            {"herramienta": "Read", "permitido": True, "motivo": "ok", "objetivo": "x"}])
        self.assertEqual([(s["tipo"], s["pedido"]) for s in sol],
                         [("ruta", "src/otro.py"), ("paquete", "npm install lodash"), ("comando", "npm run lint"), ("herramienta", "WebFetch")])
        self.assertTrue(all(s["origen"] == "guardia" and s["agente"] == "ingeniero-prompts" and s["paso"] == "prompts" for s in sol))

    def test_lo_que_el_agente_dice_que_le_faltaba_se_suma_y_explica_la_parte_que_quedo_sin_hacer(self):
        entrega = {"resumen": "r", "solicitudes": [{"pedido": "acceso a la documentación de LangChain", "para_que": "revisar el patrón",
                                                     "parte_pendiente": "comparar mi diseño con el patrón oficial"}]}
        sol = self.corre([{"herramienta": "WebFetch", "permitido": False, "motivo": "WebFetch no está en el catálogo", "objetivo": ""}], entrega)
        guardia = next(s for s in sol if s["origen"] == "guardia")
        agente = next(s for s in sol if s["origen"] == "agente")
        self.assertEqual(guardia["parte_pendiente"], "comparar mi diseño con el patrón oficial")   # el hecho lleva la explicación
        self.assertEqual(agente["pedido"], "acceso a la documentación de LangChain")
        self.assertEqual(agente["para_que"], "revisar el patrón")

    def test_la_misma_negativa_repetida_es_una_sola_solicitud(self):
        x = {"herramienta": "Bash", "permitido": False, "motivo": "comando fuera del catálogo", "objetivo": "npm run lint"}
        self.assertEqual(len(self.corre([x, x, x])), 1)

    def test_sin_negativas_no_hay_solicitudes(self):
        self.assertEqual(self.corre([{"herramienta": "Read", "permitido": True, "motivo": "ok", "objetivo": "a"}]), [])

    def test_al_agente_se_le_dice_que_no_se_detenga_y_que_deje_la_solicitud(self):
        falso = ClaudeCodeFalso()
        self.ejecutor(falso).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        argv = falso.llamadas[0][0]
        sistema = valor_de(argv, "--append-system-prompt")
        self.assertIn("no te detengas", sistema)
        self.assertIn("parte_pendiente", sistema)
        self.assertIn("solicitudes", json.loads(valor_de(argv, "--json-schema"))["properties"])


class Rubricas(Base):
    """Un revisor califica con una rúbrica escrita y versionada, y la traza guarda qué versión usó."""

    def test_el_revisor_recibe_la_rubrica_de_su_paso_con_su_version_y_la_traza_la_anota(self):
        falso = ClaudeCodeFalso()
        res = self.ejecutor(falso).ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 1)
        entrada = falso.llamadas[0][1]["input"]
        self.assertIn(f"Rúbrica contra la que calificas (`evaluacion`, versión {version_de('evaluacion.md')})", entrada)
        self.assertIn("E1", entrada)
        self.assertIn("Califica con estos criterios y con ningún otro", entrada)
        self.assertNotIn("estado: borrador", entrada)                          # el encabezado de la rúbrica no se le entrega
        evento = next(e for e in res.eventos if e["tipo"] == "rubrica_aplicada")
        self.assertEqual((evento["rubrica"], evento["version"]), ("evaluacion", version_de("evaluacion.md")))

    def test_el_revisor_de_seguridad_recibe_la_suya(self):
        falso = ClaudeCodeFalso()
        res = self.ejecutor(falso).ejecutar(self.perfiles["revisor-seguridad-costos-ia"], self.paso("seguridad-costos"), 1)
        entrada = falso.llamadas[0][1]["input"]
        self.assertIn(f"(`seguridad-costos`, versión {version_de('seguridad-costos.md')})", entrada)
        self.assertIn("S4", entrada)
        self.assertIn("C1", entrada)
        self.assertEqual([e["rubrica"] for e in res.eventos if e["tipo"] == "rubrica_aplicada"], ["seguridad-costos"])

    def test_un_paso_que_no_revisa_no_recibe_rubrica(self):
        falso = ClaudeCodeFalso()
        res = self.ejecutor(falso).ejecutar(self.perfiles["lider-ai-engineering"], self.paso("plan"), 1)
        self.assertNotIn("Rúbrica", falso.llamadas[0][1]["input"])
        self.assertNotIn("rubrica_aplicada", [e["tipo"] for e in res.eventos])

    def test_cada_paso_de_revision_del_grafo_tiene_su_rubrica(self):
        revisiones = [p["id"] for p in self.grafo["pasos"] if p.get("corrige")]
        self.assertEqual(sorted(revisiones), ["evaluacion", "seguridad-costos"])
        for paso in revisiones:
            self.assertTrue((RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "rubricas" / f"{paso}.md").is_file(), paso)

    def test_las_rubricas_estan_bien_formadas_versionadas_y_con_responsables_que_existen(self):
        carpeta = RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "rubricas"
        archivos = [f for f in sorted(carpeta.glob("*.md")) if f.name != "LEEME.md"]
        self.assertEqual(len(archivos), 2)
        for f in archivos:
            texto = f.read_text(encoding="utf-8")
            m = re.match(r"\A---\n(.*?)\n---\n", texto, re.S)
            meta = dict(l.split(": ", 1) for l in m.group(1).splitlines())
            self.assertEqual((meta["id"], meta["paso"]), (f.stem, f.stem), f.name)
            self.assertIn(meta["revisor"], self.perfiles, f.name)
            self.assertRegex(meta["version"], r"^\d+\.\d+\.\d+$", f.name)
            self.assertIn(meta["estado"], ("borrador", "vigente"), f.name)
            historial = texto.split("## Historial")[1]
            self.assertIn(f"**{meta['version']}**", historial, f"{f.name}: la versión vigente no está en su historial")
            ids = []
            for linea in texto.splitlines():
                if re.match(r"^\| [A-Z]{1,2}\d+ \|", linea):
                    celdas = [c.strip() for c in linea.strip("|").split("|")]
                    self.assertEqual(len(celdas), 6, linea)
                    ids.append(celdas[0])
                    self.assertIn(celdas[3], ("código", "juez"), f"{f.name} {celdas[0]}: falta quién lo comprueba")
                    self.assertTrue(any(g in celdas[4] for g in ("bloquea", "importante", "sugerencia")), f"{f.name} {celdas[0]}: sin gravedad")
                    for ref in re.findall(r"`([a-z\-]+)`", celdas[5]):
                        self.assertIn(ref, self.perfiles, f"{f.name} {celdas[0]}: el responsable {ref} no existe")
            self.assertEqual(len(ids), len(set(ids)), f"{f.name}: ids repetidos")
            self.assertGreaterEqual(len(ids), 8, f.name)

    def test_el_evaluador_puede_editar_las_rubricas_y_nadie_mas(self):
        from permisos import puede_editar
        ruta = "3-claude/departamentos/ai-engineering/rubricas/evaluacion.md"
        quienes = [a for a in self.permisos["agentes"] if puede_editar(self.permisos, a, ruta)]
        self.assertEqual(quienes, ["evaluador-ia"])


class FichaEnLaTraza(Base):
    """Cada paso anota qué versión de la ficha (el prompt) corrió: sin eso no se pueden comparar prompts entre corridas."""

    def test_cada_paso_anota_la_version_y_el_estado_de_la_ficha_del_agente(self):
        res = self.ejecutor(ClaudeCodeFalso()).ejecutar(self.perfiles["lider-ai-engineering"], self.paso("plan"), 1)
        ev = [e for e in res.eventos if e["tipo"] == "ficha_aplicada"]
        self.assertEqual(len(ev), 1)
        perfil = self.perfiles["lider-ai-engineering"]
        self.assertEqual((ev[0]["version"], ev[0]["estado_ficha"]), (perfil.version, perfil.estado))
        self.assertRegex(ev[0]["version"], r"^\d+\.\d+\.\d+$")
        self.assertEqual(ev[0]["estado_ficha"], "borrador")

    def test_un_revisor_anota_su_ficha_y_ademas_su_rubrica(self):
        res = self.ejecutor(ClaudeCodeFalso()).ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 1)
        self.assertEqual(sorted(e["tipo"] for e in res.eventos if e["tipo"] in ("ficha_aplicada", "rubrica_aplicada")), ["ficha_aplicada", "rubrica_aplicada"])

    def test_la_traza_nunca_lleva_el_texto_de_la_ficha(self):
        res = self.ejecutor(ClaudeCodeFalso()).ejecutar(self.perfiles["analista-ia"], self.paso("escaneo"), 1)
        ev = next(e for e in res.eventos if e["tipo"] == "ficha_aplicada")
        self.assertEqual(set(ev), {"tipo", "version", "estado_ficha"})   # el motor agrega paso y agente; nunca hay contenido

    def test_el_perfil_lee_la_version_y_el_estado_de_su_ficha(self):
        from perfil import cargar_perfil
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "agente-x.md"
            f.write_text("---\nid: agente-x\nrol: lectura\nmodelo: sonnet\nversion: 3.1.4\nestado: vigente\n---\n# X\n", encoding="utf-8")
            pf = cargar_perfil(f)
            self.assertEqual((pf.version, pf.estado), ("3.1.4", "vigente"))
            g = Path(tmp) / "agente-y.md"
            g.write_text("---\nid: agente-y\nrol: lectura\nmodelo: sonnet\n---\n# Y\n", encoding="utf-8")
            self.assertEqual(cargar_perfil(g).version, "sin versión")


class CalificacionEnLaTraza(Base):
    """Lo que el revisor dijo de CADA criterio queda en la traza, para poder calcular la calidad y distinguir «cumple» de «no se revisó»."""
    IDS_EVALUACION = ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9"]

    def revisar(self, criterios, hallazgos=()):
        falso = ClaudeCodeFalso(salida({"resumen": "revisé", "hallazgos": list(hallazgos), "criterios": criterios}))
        res = self.ejecutor(falso).ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 1)
        return falso, res, [e for e in res.eventos if e["tipo"] == "calificacion_rubrica"]

    def test_las_rubricas_reales_tienen_sus_ids(self):
        from ejecutor_claude_code import ids_de_rubrica
        carpeta = RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "rubricas"
        self.assertEqual(ids_de_rubrica((carpeta / "evaluacion.md").read_text(encoding="utf-8")), self.IDS_EVALUACION)
        self.assertEqual(ids_de_rubrica((carpeta / "seguridad-costos.md").read_text(encoding="utf-8")),
                         ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "C1", "C2", "C3"])

    def test_calificacion_completa_dice_quien_cumple_quien_no_y_con_que_gravedad(self):
        crit = [{"id": i, "cumple": i != "E5"} for i in self.IDS_EVALUACION]
        crit[4]["gravedad"] = "bloquea"
        _, _, ev = self.revisar(crit, [{"gravedad": "bloquea", "responsable": "ingeniero-arnes", "descripcion": "E5: se salió de su ruta"}])
        self.assertEqual(len(ev), 1)
        e = ev[0]
        self.assertEqual((e["rubrica"], e["version"], e["total"]), ("evaluacion", version_de("evaluacion.md"), 9))
        self.assertEqual(e["cumplen"], ["E1", "E2", "E3", "E4", "E6", "E7", "E8", "E9"])
        self.assertEqual(e["no_cumplen"], ["E5:bloquea"])
        self.assertEqual((e["sin_calificar"], e["ids_desconocidos"], e["bloquean"], e["hallazgos_que_bloquean"], e["completa"]), ([], [], 1, 1, True))

    def test_todo_cumple_no_es_lo_mismo_que_no_se_reviso(self):
        _, _, ev = self.revisar([{"id": i, "cumple": True} for i in self.IDS_EVALUACION])
        self.assertEqual((len(ev[0]["cumplen"]), ev[0]["no_cumplen"], ev[0]["completa"]), (9, [], True))
        _, _, ev = self.revisar([])   # el revisor no devolvió criterios: antes esto parecía «todo bien»
        self.assertEqual((ev[0]["cumplen"], ev[0]["sin_calificar"], ev[0]["completa"]), ([], self.IDS_EVALUACION, False))

    def test_los_criterios_que_el_revisor_omite_quedan_marcados_sin_calificar(self):
        _, _, ev = self.revisar([{"id": "E1", "cumple": True}, {"id": "E2", "cumple": True}, {"id": "E3", "cumple": False, "gravedad": "bloquea"}])
        e = ev[0]
        self.assertEqual((e["cumplen"], e["no_cumplen"], e["sin_calificar"]), (["E1", "E2"], ["E3:bloquea"], ["E4", "E5", "E6", "E7", "E8", "E9"]))
        self.assertFalse(e["completa"])

    def test_ids_inventados_se_anotan_pero_no_cuentan_y_un_id_repetido_cuenta_una_vez(self):
        crit = [{"id": i, "cumple": True} for i in self.IDS_EVALUACION] + [{"id": "Z9", "cumple": True}, {"id": "E1", "cumple": False}]
        _, _, ev = self.revisar(crit)
        e = ev[0]
        self.assertEqual((e["ids_desconocidos"], e["total"], len(e["cumplen"]), e["no_cumplen"]), (["Z9"], 9, 9, []))   # el primero que declara E1 manda

    def test_un_criterio_que_no_cumple_sin_gravedad_lo_dice(self):
        crit = [{"id": i, "cumple": True} for i in self.IDS_EVALUACION[1:]] + [{"id": "E1", "cumple": False}]
        _, _, ev = self.revisar(crit)
        self.assertEqual((ev[0]["no_cumplen"], ev[0]["bloquean"]), (["E1:sin gravedad"], 0))

    def test_el_revisor_de_seguridad_califica_sus_once_criterios(self):
        ids = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "C1", "C2", "C3"]
        falso = ClaudeCodeFalso(salida({"resumen": "ok", "criterios": [{"id": i, "cumple": True} for i in ids]}))
        res = self.ejecutor(falso).ejecutar(self.perfiles["revisor-seguridad-costos-ia"], self.paso("seguridad-costos"), 1)
        e = next(x for x in res.eventos if x["tipo"] == "calificacion_rubrica")
        self.assertEqual((e["rubrica"], e["total"], len(e["cumplen"]), e["completa"]), ("seguridad-costos", 11, 11, True))

    def test_un_paso_que_no_revisa_no_genera_calificacion(self):
        res = self.ejecutor(ClaudeCodeFalso(salida({"resumen": "ok", "criterios": [{"id": "E1", "cumple": True}]}))).ejecutar(self.perfiles["lider-ai-engineering"], self.paso("plan"), 1)
        self.assertNotIn("calificacion_rubrica", [e["tipo"] for e in res.eventos])

    def test_el_revisor_recibe_la_orden_de_devolver_todos_los_criterios_y_el_esquema_la_acepta(self):
        import json as _json
        falso, _, _ = self.revisar([])
        entrada = falso.llamadas[0][1]["input"]
        self.assertIn("TODOS los criterios de la rúbrica", entrada)
        esquema = _json.loads(valor_de(falso.llamadas[0][0], "--json-schema"))
        self.assertEqual(esquema["properties"]["criterios"]["items"]["required"], ["id", "cumple"])

    def test_la_rubrica_aplicada_lleva_el_hash_de_su_texto(self):
        import hashlib
        _, res, _ = self.revisar([])
        e = next(x for x in res.eventos if x["tipo"] == "rubrica_aplicada")
        texto = (RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "rubricas" / "evaluacion.md").read_text(encoding="utf-8")
        self.assertEqual(e["sha"], hashlib.sha256(texto.encode("utf-8")).hexdigest()[:12])

    def test_la_calificacion_no_lleva_texto_solo_ids_y_cantidades(self):
        crit = [{"id": "E1", "cumple": False, "gravedad": "bloquea"}]
        _, _, ev = self.revisar(crit, [{"gravedad": "bloquea", "responsable": "ingeniero-arnes", "descripcion": "texto largo con la evidencia"}])
        self.assertNotIn("texto largo", repr(ev[0]))
        self.assertTrue(set(ev[0]) <= {"tipo", "rubrica", "version", "total", "cumplen", "no_cumplen", "sin_calificar", "ids_desconocidos", "bloquean", "hallazgos_que_bloquean", "completa", "por_codigo", "sin_comprobar_por_codigo"})


if __name__ == "__main__":
    unittest.main()
