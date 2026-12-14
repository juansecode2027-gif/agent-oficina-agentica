"""Lo que recibe cada agente según la clave `ve` de su permiso, y los documentos compartidos que llegan en el contexto (decisión A82).
Usa un Claude Code de mentira: no gasta tokens ni usa el plan.

    python -I -m unittest discover -s 3-claude/agentes-sdk/pruebas -p "test_ve_ejecutor.py" -v
"""
import json
import os
import subprocess
import sys
import tempfile
import types
import unittest
from pathlib import Path

SDK = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = SDK.parent
sys.path.insert(0, str(SDK))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import ejecutor_claude_code as ecc  # noqa: E402
from copia import crear_copia, retirar_copia  # noqa: E402
from motor import cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from permisos import cargar_catalogo, cargar_permisos  # noqa: E402

ENTORNO_GIT = {"GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
ENCARGO = "Mejora el catálogo de la tienda: que cargue en menos de 2 segundos."


class Falso:
    """Hace de `subprocess.run`: guarda cada llamada y responde que el agente terminó su paso."""

    def __init__(self):
        self.llamadas = []

    def __call__(self, argv, **kw):
        self.llamadas.append((argv, kw))
        salida = {"type": "result", "subtype": "success", "is_error": False, "result": "", "num_turns": 2, "duration_ms": 900,
                  "total_cost_usd": 0.01, "usage": {"input_tokens": 10, "output_tokens": 5},
                  "structured_output": {"resumen": "hice mi paso con datos del repositorio"}}
        return types.SimpleNamespace(returncode=0, stdout=json.dumps(salida), stderr="")


class Base(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(t.cleanup)
        raiz = Path(t.name)
        repo = raiz / "repo"
        (repo / "src").mkdir(parents=True)
        (repo / "src" / "App.tsx").write_text("export default 1\n", encoding="utf-8")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
            subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, env={**os.environ, **ENTORNO_GIT})
        self.copia = crear_copia(repo, raiz / "copia", "corrida/ve")
        self.addCleanup(lambda: retirar_copia(self.copia, borrar_rama=True))
        self.docs = raiz / "docs"

    def ejecutor(self, piso, runner):
        return ecc.EjecutorClaudeCode(claude_exe="claude-falso", piso=piso, perfiles=cargar_perfiles(RAIZ_CLAUDE / "departamentos" / piso / "agentes"),
                                      permisos=cargar_permisos(piso), catalogo=cargar_catalogo(), copia=self.copia, docs=self.docs,
                                      encargo=ENCARGO, grafo=cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / f"{piso}.json"), runner=runner)


class Recepcion(Base):
    def correr_hasta(self, *pasos):
        """Corre esos pasos en orden con el mismo ejecutor (así se arma el historial) y devuelve {paso: (argv, kw)}."""
        falso = Falso()
        e = self.ejecutor("recepcion-triaje", falso)
        grafo = {p["id"]: p for p in e.grafo["pasos"]}
        for p in pasos:
            e.ejecutar(e.perfiles[grafo[p]["agente"]], grafo[p], 1)
        return {p: falso.llamadas[i] for i, p in enumerate(pasos)}

    def test_el_analista_no_recibe_el_encargo_ni_los_resumenes_de_los_demas(self):
        r = self.correr_hasta("entrada", "analisis")
        argv, kw = r["analisis"]
        self.assertNotIn(ENCARGO, kw["input"])
        self.assertNotIn("Encargo de Juanse", kw["input"])
        self.assertNotIn("entrada (lider-recepcion)", kw["input"])      # el resumen del Líder puede repetir lo que pidió Juanse
        self.assertEqual(Path(kw["cwd"]), self.copia.ruta)             # él sí trabaja en la copia
        self.assertIn("No recibes el encargo de Juanse", kw["input"])   # P57: lo que cambia por corrida va en el mensaje del paso

    def test_el_redactor_no_arranca_en_la_copia_ni_ve_el_resumen_del_analista(self):
        r = self.correr_hasta("entrada", "analisis", "programacion", "encargo-por-piso")
        argv, kw = r["encargo-por-piso"]
        self.assertEqual(Path(kw["cwd"]), self.docs / "redactor-encargo")
        self.assertIn(ENCARGO, kw["input"])
        self.assertIn("programacion (lider-recepcion)", kw["input"])   # la ficha del Líder sí
        self.assertNotIn("analisis (analista-repositorio)", kw["input"])
        sistema = argv[argv.index("--append-system-prompt") + 1]
        self.assertIn("No trabajas con el repositorio", kw["input"])   # P57: lo que cambia por corrida va en el mensaje del paso
        self.assertIn("Documento compartido: `compartidos/encargo.md`", sistema)

    def test_el_lider_recibe_los_formatos_y_la_lista_de_pisos_en_su_contexto(self):
        argv, kw = self.correr_hasta("entrada")["entrada"]
        sistema = argv[argv.index("--append-system-prompt") + 1]
        for doc in ("ficha-de-ruta.md", "encargo.md", "pisos-disponibles.md"):
            self.assertIn(f"Documento compartido: `compartidos/{doc}`", sistema)
        self.assertIn("frontend-ux", sistema)
        self.assertEqual(Path(kw["cwd"]), self.docs / "lider-recepcion")


class DocumentosDeEntrada(Base):
    """A101: lo que Juanse adjunta con `--documento` queda en `documentos/entrada/` y se le anuncia solo a quien recibe el encargo."""

    def setUp(self):
        super().setUp()
        (self.docs / "entrada").mkdir(parents=True)
        (self.docs / "entrada" / "issue-12.md").write_text("# Incidente\nproduccion: 500 en /login desde las 10:05\n", encoding="utf-8")

    def test_quien_recibe_el_encargo_sabe_que_hay_documentos_y_donde(self):
        falso = Falso()
        e = self.ejecutor("backend-apis", falso)
        paso = next(p for p in e.grafo["pasos"] if p["id"] == "servicios")
        e.ejecutar(e.perfiles["ingeniero-servicios"], paso, 1)
        entrada = falso.llamadas[0][1]["input"]
        self.assertIn("Juanse adjuntó al encargo", entrada)
        self.assertIn("`issue-12.md`", entrada)
        self.assertIn((self.docs / "entrada").as_posix(), entrada)
        self.assertNotIn("500 en /login", entrada)   # se anuncia el archivo, no se pega su contenido

    def test_quien_no_recibe_el_encargo_no_se_entera(self):
        falso = Falso()
        e = self.ejecutor("recepcion-triaje", falso)
        grafo = {p["id"]: p for p in e.grafo["pasos"]}
        for p in ("entrada", "analisis"):
            e.ejecutar(e.perfiles[grafo[p]["agente"]], grafo[p], 1)
        self.assertIn("Juanse adjuntó al encargo", falso.llamadas[0][1]["input"])   # el Líder sí
        self.assertNotIn("issue-12.md", falso.llamadas[1][1]["input"])              # el analista no recibe el encargo

    def test_sin_documentos_no_aparece_la_linea(self):
        (self.docs / "entrada" / "issue-12.md").unlink()
        falso = Falso()
        e = self.ejecutor("backend-apis", falso)
        paso = next(p for p in e.grafo["pasos"] if p["id"] == "servicios")
        e.ejecutar(e.perfiles["ingeniero-servicios"], paso, 1)
        self.assertNotIn("Juanse adjuntó al encargo", falso.llamadas[0][1]["input"])


class TodosLosPisos(Base):
    def test_ningun_agente_pasa_el_tamano_maximo_del_contexto(self):
        """Los documentos compartidos que nombra la ficha ahora llegan en el contexto: nadie puede pasar de MAX_SISTEMA (la línea de comandos de Windows)."""
        pisos = sorted(p.stem for p in (RAIZ_CLAUDE / "arnes" / "permisos-por-rol").glob("*.json"))
        self.assertGreaterEqual(len(pisos), 5)
        for piso in pisos:
            e = self.ejecutor(piso, Falso())
            for agente, perfil in e.perfiles.items():
                self.assertLess(len(e._sistema(perfil)), ecc.MAX_SISTEMA, f"{piso}/{agente}")

    def test_las_instrucciones_fijas_no_cambian_de_una_corrida_a_otra(self):
        """P57: si algo de la corrida entra en las instrucciones fijas, el modelo no puede leerlas de la caché."""
        falso = Falso()
        e = self.ejecutor("backend-apis", falso)
        perfil = e.perfiles["ingeniero-servicios"]
        primera = e._sistema(perfil)
        self.assertNotIn(self.docs.as_posix(), primera)
        e.docs = self.docs / "otra-corrida"
        self.assertEqual(e._sistema(perfil), primera)
        paso = next(p for p in e.grafo["pasos"] if p["id"] == "servicios")
        e.ejecutar(perfil, paso, 1)
        argv, kw = falso.llamadas[0]
        self.assertIn("--exclude-dynamic-system-prompt-sections", argv)
        self.assertTrue(kw["input"].startswith("# Dónde trabajas"))

    def test_un_piso_sin_ve_recibe_lo_de_siempre(self):
        falso = Falso()
        e = self.ejecutor("backend-apis", falso)
        paso = next(p for p in e.grafo["pasos"] if p["id"] == "servicios")
        e.ejecutar(e.perfiles["ingeniero-servicios"], paso, 1)
        argv, kw = falso.llamadas[0]
        self.assertIn(ENCARGO, kw["input"])
        self.assertEqual(Path(kw["cwd"]), self.copia.ruta)
        self.assertIn("Tu directorio de trabajo es la copia de la corrida", kw["input"])   # P57: lo que cambia por corrida va en el mensaje del paso


if __name__ == "__main__":
    unittest.main()
