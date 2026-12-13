"""Pruebas de la guardia de herramientas, con los permisos reales de AI Engineering y Frontend."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(MOTOR))

from guardia import comando_permitido, decidir, tools_sdk  # noqa: E402
from permisos import cargar_catalogo, cargar_permisos  # noqa: E402


class Guardia(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.ai = cargar_permisos("ai-engineering")
        cls.fe = cargar_permisos("frontend-ux")
        cls.cat = cargar_catalogo()

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.copia = Path(self.tmp.name) / "copia"
        self.docs = Path(self.tmp.name) / "docs"
        self.copia.mkdir()
        self.docs.mkdir()

    def d(self, agente, herramienta, entrada, permisos=None):
        return decidir(permisos or self.ai, self.cat, agente, herramienta, entrada, self.copia, self.docs)[0]

    # ----- edición por rutas
    def test_cada_constructor_edita_solo_sus_rutas(self):
        self.assertTrue(self.d("ingeniero-memoria-rag", "Edit", {"file_path": "3-claude/rag/indexador.py"}))
        self.assertTrue(self.d("ingeniero-memoria-rag", "Write", {"file_path": str(self.copia / "3-claude/rag/nuevo.py")}))
        self.assertFalse(self.d("ingeniero-memoria-rag", "Edit", {"file_path": "3-claude/arnes/motor/motor.py"}))
        self.assertFalse(self.d("ingeniero-memoria-rag", "Edit", {"file_path": "3-claude/rag/evals/golden-biblioteca-oficina.json"}))
        self.assertTrue(self.d("evaluador-ia", "Edit", {"file_path": "3-claude/rag/evals/golden-biblioteca-oficina.json"}))

    def test_quien_no_edita_no_tiene_editar(self):
        for agente in ("lider-ai-engineering", "analista-ia"):
            ok, motivo = decidir(self.ai, self.cat, agente, "Edit", {"file_path": "x.py"}, self.copia, self.docs)
            self.assertFalse(ok, agente)
            self.assertIn("no tiene la herramienta", motivo)

    def test_nunca_env_ni_git(self):
        for ruta in (".env", "src/.env.local", ".git/config"):
            self.assertFalse(self.d("ingeniero-memoria-rag", "Edit", {"file_path": ruta}), ruta)
            self.assertFalse(self.d("ingeniero-memoria-rag", "Read", {"file_path": ruta}), ruta)

    def test_lo_que_queda_fuera_de_la_copia_se_niega(self):
        otra = Path(self.tmp.name) / "otro" / "x.py"
        self.assertFalse(self.d("ingeniero-memoria-rag", "Edit", {"file_path": str(otra)}))
        self.assertFalse(self.d("ingeniero-memoria-rag", "Edit", {"file_path": "../otro/x.py"}))
        self.assertFalse(self.d("analista-ia", "Read", {"file_path": str(otra)}))
        self.assertFalse(self.d("analista-ia", "Glob", {"pattern": "../**/*.py"}))

    # ----- lectura y documentos
    def test_lee_la_copia_y_los_documentos_de_la_corrida(self):
        self.assertTrue(self.d("analista-ia", "Read", {"file_path": "3-claude/rag/indexador.py"}))
        self.assertTrue(self.d("analista-ia", "Grep", {"pattern": "def "}))
        self.assertTrue(self.d("analista-ia", "Read", {"file_path": str(self.docs / "lider-ai-engineering" / "plan.md")}))

    def test_los_documentos_de_entrada_los_lee_quien_recibe_el_encargo(self):
        """A101: `documentos/entrada/` es parte del encargo. Lo lee quien recibe el encargo, aunque su lista `documentos_de` no lo nombre;
        quien no recibe el encargo tampoco lo lee; y nadie escribe ahí."""
        rec = cargar_permisos("recepcion-triaje")
        issue = str(self.docs / "entrada" / "issue-12.md")
        self.assertTrue(self.d("analista-ia", "Read", {"file_path": issue}))                          # piso sin `ve`: como siempre
        self.assertTrue(self.d("redactor-encargo", "Read", {"file_path": issue}, rec))                # recibe el encargo; su lista solo nombra al Líder
        self.assertFalse(self.d("redactor-encargo", "Read", {"file_path": str(self.docs / "analista-repositorio" / "x.md")}, rec))
        self.assertFalse(self.d("analista-repositorio", "Read", {"file_path": issue}, rec))            # no recibe el encargo, a propósito
        self.assertFalse(self.d("analista-ia", "Write", {"file_path": issue}))
        self.assertFalse(self.d("analista-ia", "Edit", {"file_path": issue}))

    def test_cada_agente_escribe_documentos_solo_en_su_carpeta(self):
        propia = self.docs / "analista-ia" / "diagnostico-ia.md"
        ajena = self.docs / "lider-ai-engineering" / "plan.md"
        self.assertTrue(self.d("analista-ia", "Write", {"file_path": str(propia)}))
        self.assertFalse(self.d("analista-ia", "Write", {"file_path": str(ajena)}))
        self.assertFalse(self.d("analista-ia", "Write", {"file_path": str(self.copia / "3-claude/rag/indexador.py")}))

    # ----- terminal
    def test_la_terminal_solo_acepta_comandos_exactos_del_catalogo(self):
        pruebas = "python -I -m unittest discover -s 3-claude/rag/pruebas"
        self.assertTrue(self.d("evaluador-ia", "Bash", {"command": pruebas}))
        self.assertTrue(self.d("ingeniero-memoria-rag", "Bash", {"command": "python -I 3-claude/rag/indexador.py biblioteca-oficina"}))
        self.assertTrue(self.d("evaluador-ia", "Bash", {"command": "git add -A"}))
        self.assertFalse(self.d("evaluador-ia", "Bash", {"command": "git status"}))  # no tiene ver-cambios
        self.assertFalse(self.d("ingeniero-memoria-rag", "Bash", {"command": pruebas}))  # quien edita código no corre pruebas
        for malo in (pruebas + " && rm -rf /", pruebas + "; echo x", "git add -A | cat", "git add -A > salida.txt",
                     "git push origin main", "curl http://x", "python -c 'print(1)'", "git status\nrm x"):
            self.assertFalse(self.d("evaluador-ia", "Bash", {"command": malo}), malo)

    def test_el_mensaje_del_commit_acepta_texto_pero_no_inyecciones(self):
        self.assertTrue(self.d("ingeniero-arnes", "Bash", {"command": 'git commit -m "ingeniero-arnes: arnes (vuelta 1)"'}))
        self.assertFalse(self.d("ingeniero-arnes", "Bash", {"command": 'git commit -m "x$(rm -rf /)"'}))
        self.assertFalse(self.d("ingeniero-arnes", "Bash", {"command": 'git commit -m "x`rm`"'}))

    def test_paquetes_nuevos_piden_aprobacion(self):
        self.assertTrue(self.d("ingeniero-componentes", "Bash", {"command": "npm install zustand"}, self.fe))
        self.assertFalse(self.d("ingeniero-componentes", "Bash", {"command": "npm install lodash"}, self.fe))

    def test_comando_permitido_directo(self):
        ok, m = comando_permitido("npm install zustand", ["npm install <paquete>"])
        self.assertTrue(ok)
        self.assertEqual(m.group("paquete"), "zustand")
        self.assertFalse(comando_permitido("npm install a b", ["npm install <paquete>"])[0])

    # ----- Backend (A76)
    def test_backend_comandos_con_marcadores_cerrados(self):
        be = cargar_permisos("backend-apis")
        self.assertTrue(self.d("tester-backend", "Bash", {"command": "npx --no-install vitest run --root backend"}, be))
        self.assertTrue(self.d("tester-backend", "Bash", {"command": "npm --prefix server test"}, be))
        self.assertTrue(self.d("ingeniero-servicios", "Bash", {"command": "node --check backend/routes/leads.js"}, be))
        self.assertTrue(self.d("ingeniero-servicios", "Bash", {"command": "npm --prefix backend install cors"}, be))
        for malo in ("npx --no-install vitest run --root ../otro",       # la carpeta es backend o server, nada más
                     "npx vitest run --root backend",                    # sin --no-install podría descargar de internet
                     "node --check -r./malo.js",                         # un «archivo» que empieza con - cargaría y ejecutaría código
                     "node --check --require=x.js",
                     "node --check backend/a.js backend/b.js",
                     "node backend/index.js",                            # ejecutar, no
                     "npx supabase db push", "psql -h db.x.supabase.co"):
            self.assertFalse(self.d("tester-backend", "Bash", {"command": malo}, be) or self.d("ingeniero-servicios", "Bash", {"command": malo}, be), malo)
        self.assertFalse(self.d("ingeniero-servicios", "Bash", {"command": "npm --prefix backend install lodash"}, be))   # fuera de su lista
        self.assertFalse(self.d("ingeniero-servicios", "Bash", {"command": "npm --prefix backend test"}, be))            # quien escribe no corre pruebas

    # ----- lo demás
    def test_entregar_el_resultado_siempre_se_permite_a_quien_tiene_permisos(self):
        # con --json-schema Claude Code entrega por la herramienta StructuredOutput; negarla impide terminar el paso
        for agente in ("analista-ia", "lider-ai-engineering", "revisor-seguridad-costos-ia"):
            self.assertTrue(self.d(agente, "StructuredOutput", {"resumen": "x"}), agente)
        self.assertFalse(self.d("agente-que-no-existe", "StructuredOutput", {}))

    def test_lo_que_no_esta_en_el_catalogo_se_niega(self):
        for h in ("WebFetch", "WebSearch", "Task", "NotebookEdit"):
            self.assertFalse(self.d("ingeniero-memoria-rag", h, {}), h)
        self.assertFalse(self.d("agente-que-no-existe", "Read", {}))

    def test_herramientas_de_claude_code_por_agente(self):
        self.assertEqual(tools_sdk(self.cat, self.ai["agentes"]["analista-ia"]["herramientas"]), {"Read", "Glob", "Grep", "Write"})  # sin terminal
        self.assertNotIn("Edit", tools_sdk(self.cat, self.ai["agentes"]["lider-ai-engineering"]["herramientas"]))
        self.assertIn("Edit", tools_sdk(self.cat, self.ai["agentes"]["ingeniero-memoria-rag"]["herramientas"]))


    # ----- herramienta propia `buscar` (MCP): solo la pregunta; la oficina la fija el arnés
    def test_buscar_en_la_biblioteca_solo_con_la_pregunta(self):
        b = "mcp__biblioteca__buscar"
        self.assertTrue(self.d("analista-ia", b, {"pregunta": "¿quién aplica las migraciones?"}))
        self.assertTrue(self.d("lider-frontend", b, {"pregunta": "¿qué tokens usa el diseño?"}, self.fe))
        self.assertFalse(self.d("analista-ia", b, {"pregunta": "x", "oficina": "backend-apis"}))   # no puede elegir oficina
        self.assertFalse(self.d("analista-ia", b, {"pregunta": ""}))
        self.assertFalse(self.d("analista-ia", b, {"pregunta": "x" * 501}))
        sin = {"agentes": {"x": {"herramientas": ["leer-archivo"]}}}
        self.assertFalse(self.d("x", b, {"pregunta": "x"}, sin))   # quien no tiene la herramienta no la usa
        self.assertFalse(self.d("analista-ia", "mcp__otro__buscar", {"pregunta": "x"}))   # otra herramienta propia, no


class HookComoProceso(unittest.TestCase):
    """El hook real: lee la herramienta por la entrada estándar y responde con 0 (permite) o 2 (niega)."""

    def correr(self, agente, herramienta, entrada, registro):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            r = subprocess.run([sys.executable, "-I", str(MOTOR / "guardia.py"), "--piso", "ai-engineering", "--agente", agente,
                                "--copia", d, "--registro", str(registro)],
                               input=json.dumps({"tool_name": herramienta, "tool_input": entrada}), capture_output=True, text=True, encoding="utf-8")
        return r.returncode, r.stderr

    def test_permite_niega_y_deja_registro(self):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            reg = Path(d) / "g.jsonl"
            self.assertEqual(self.correr("ingeniero-memoria-rag", "Edit", {"file_path": "3-claude/rag/x.py"}, reg)[0], 0)
            codigo, error = self.correr("ingeniero-memoria-rag", "Edit", {"file_path": "3-claude/arnes/motor/motor.py"}, reg)
            self.assertEqual(codigo, 2)
            self.assertIn("Denegado por el arnés", error)
            lineas = [json.loads(x) for x in reg.read_text(encoding="utf-8").splitlines()]
            self.assertEqual([x["permitido"] for x in lineas], [True, False])

    def test_las_tildes_llegan_sin_deformarse(self):
        # Claude Code manda el JSON en UTF-8 sin escapar; antes se leía con la página de códigos de Windows
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            reg = Path(d) / "g.jsonl"
            r = subprocess.run([sys.executable, "-I", str(MOTOR / "guardia.py"), "--piso", "ai-engineering", "--agente", "analista-ia",
                                "--copia", d, "--registro", str(reg)], capture_output=True, encoding="utf-8",
                               input=json.dumps({"tool_name": "mcp__biblioteca__buscar", "tool_input": {"pregunta": "¿quién aplica las migraciones?"}}, ensure_ascii=False))
            self.assertEqual(r.returncode, 0)
            self.assertEqual(json.loads(reg.read_text(encoding="utf-8"))["objetivo"], "¿quién aplica las migraciones?")

    def test_ante_una_entrada_rota_niega(self):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            r = subprocess.run([sys.executable, "-I", str(MOTOR / "guardia.py"), "--piso", "no-existe", "--agente", "x", "--copia", d],
                               input="esto no es json", capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(r.returncode, 2)


if __name__ == "__main__":
    unittest.main()
