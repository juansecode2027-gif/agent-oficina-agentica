"""Pruebas del lanzador de la fábrica y del tope de turnos (con un Claude Code de mentira: no gastan tokens ni usan el plan)."""
import contextlib
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SDK = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SDK))
sys.path.insert(0, str(SDK.parent / "arnes" / "motor"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import correr_fabrica as cf  # noqa: E402
import ejecutor_claude_code as ecc  # noqa: E402
from aprobacion import AprobadorFijo  # noqa: E402
from ejecutor import EjecutorFallo  # noqa: E402
from motor import cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from test_ejecutor_claude_code import ClaudeCodeFalso, hook_de, salida, valor_de  # noqa: E402

ENTORNO_GIT = {"GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
GRAFO = cargar_grafo(SDK.parent / "arnes" / "grafo" / "ai-engineering.json")
OPCIONALES = sorted(p["id"] for p in GRAFO["pasos"] if p.get("opcional"))


def repo_de_prueba(raiz: Path) -> Path:
    repo = raiz / "repo"
    repo.mkdir()
    (repo / "LEEME.md").write_text("# repo de prueba\n", encoding="utf-8")
    for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
        subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, env={**os.environ, **ENTORNO_GIT})
    return repo


def texto_de_la_fabrica(argv, **uso):
    lider = valor_de(argv, "--model") == "opus" and "lider-ai-engineering" in hook_de(argv)
    extra = {"usage": {"input_tokens": 100, "cache_creation_input_tokens": 50, "cache_read_input_tokens": 0, "output_tokens": 30, **uso}} if uso else {}
    return salida({"resumen": "ok", "activar": OPCIONALES if lider else []}, **extra)


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)
        self.repo = repo_de_prueba(self.raiz)
        self.lineas = []

    def correr(self, falso, **kw):
        base = dict(repo=self.repo, claude_exe="claude-falso", aprobador=AprobadorFijo(True), raiz_corridas=self.raiz / "corridas",
                    raiz_trazas=self.raiz / "trazas", carpeta_solicitudes=self.raiz / "solicitudes", correr_pruebas=False,
                    runner=falso, salida=self.lineas.append, sembrar=(), prueba=True)
        base.update(kw)
        return cf.correr("ai-engineering", "Mejora el RAG", **base)


class Lanzador(Base):
    def test_la_fabrica_completa_corre_por_el_lanzador_y_la_corrida_se_califica(self):
        falso = ClaudeCodeFalso(texto_de_la_fabrica)
        res = self.correr(falso, corrida="f1")
        self.assertEqual(res["estado"], "aprobada")
        self.assertEqual(len(falso.llamadas), 15)                               # 8 pasos fijos + 7 opcionales que el plan activó
        self.assertEqual(res["rama"], "corrida/f1")
        self.assertTrue((Path(res["copia"]) / "LEEME.md").is_file())             # la copia sale del repositorio
        criterios = {t["criterio"]: t for t in res["tablero"]}
        self.assertTrue(criterios["Corrida aprobada por Juanse"]["ok"])
        self.assertTrue(criterios["Vueltas de corrección"]["ok"])
        self.assertTrue(criterios["Tokens por corrida"]["ok"])
        self.assertTrue(criterios["Cambios fuera de las rutas permitidas"]["ok"])
        self.assertEqual(criterios["Revisiones aprobadas al primer intento"]["valor"], "100%")
        self.assertIsNone(criterios["Pruebas del proyecto en la copia"]["ok"])    # no se corrieron: no se finge un verde
        avance = [l for l in self.lineas if l.startswith("  →")]
        self.assertEqual(len(avance), 15)                                       # el avance se cuenta en vivo, paso a paso
        self.assertIn("lider-ai-engineering", " ".join(" ".join(c[0]) for c in falso.llamadas) + hook_de(falso.llamadas[0][0]) + " ".join(hook_de(c[0]) for c in falso.llamadas))

    def test_con_carpeta_de_historial_deja_el_resumen_limpio_y_sin_ella_no_escribe(self):
        res = self.correr(ClaudeCodeFalso(texto_de_la_fabrica), corrida="h1")
        self.assertIsNone(res["historial"])                                       # por defecto la función no escribe dentro del repo
        res = self.correr(ClaudeCodeFalso(texto_de_la_fabrica), corrida="h2", carpeta_historial=self.raiz / "historial")
        ruta = Path(res["historial"])
        self.assertEqual(ruta, self.raiz / "historial" / "h2.json")
        resumen = json.loads(ruta.read_text(encoding="utf-8"))
        self.assertEqual((resumen["corrida"], resumen["estado"], len(resumen["pasos"])), ("h2", "aprobada", 15))
        self.assertNotIn("repo", resumen["repositorio_codigo"])

    def test_si_el_historial_falla_la_corrida_no_se_pierde(self):
        bloqueo = self.raiz / "bloqueo"
        bloqueo.write_text("soy un archivo, no una carpeta", encoding="utf-8")
        res = self.correr(ClaudeCodeFalso(texto_de_la_fabrica), corrida="h3", carpeta_historial=bloqueo / "dentro")
        self.assertEqual(res["estado"], "aprobada")
        self.assertIsNone(res["historial"])
        self.assertTrue(any("No se pudo escribir el historial" in l for l in self.lineas))

    def test_reconoce_la_carpeta_temporal_del_sistema(self):
        self.assertTrue(cf.en_temporal(Path(tempfile.gettempdir()) / "algo"))
        self.assertFalse(cf.en_temporal(Path(Path.home().anchor) / "no-es-temporal-xyz"))

    def test_el_tope_por_paso_es_de_120000_y_el_de_40000_cortaria_un_paso_normal(self):
        grande = lambda argv: texto_de_la_fabrica(argv, input_tokens=45_000)         # un paso que lee código: 45 mil tokens nuevos
        self.assertEqual(self.correr(ClaudeCodeFalso(grande), corrida="g1")["estado"], "aprobada")
        res = self.correr(ClaudeCodeFalso(grande), corrida="g2", tope_paso=40_000)
        self.assertEqual(res["estado"], "tope")                                   # con el tope anterior, la corrida se detenía
        self.assertEqual(cf.TOPE_PASO, 120_000)

    def test_el_tope_de_turnos_viaja_a_cada_paso(self):
        falso = ClaudeCodeFalso(texto_de_la_fabrica)
        self.correr(falso, corrida="t1")
        self.assertTrue(all(valor_de(c[0], "--max-turns") == "30" for c in falso.llamadas))
        falso = ClaudeCodeFalso(texto_de_la_fabrica)
        self.correr(falso, corrida="t2", max_turnos=7)
        self.assertTrue(all(valor_de(c[0], "--max-turns") == "7" for c in falso.llamadas))

    def test_si_un_agente_se_pasa_de_turnos_la_corrida_termina_fallida_con_un_mensaje_claro(self):
        pasado = ClaudeCodeFalso(salida(is_error=True, subtype="error_max_turns", structured_output=None, result=None, num_turns=31))
        res = self.correr(pasado, corrida="m1")
        self.assertEqual(res["estado"], "fallida")
        self.assertIn("se pasó del tope de 30 turnos", res["detalle"])

    def test_las_solicitudes_de_la_corrida_quedan_en_la_carpeta(self):
        def negada(argv):
            return salida({"resumen": "ok", "activar": OPCIONALES if "lider-ai-engineering" in hook_de(argv) else [],
                           "solicitudes": [{"pedido": "acceso a internet", "parte_pendiente": "comparar con la documentación oficial"}]})
        res = self.correr(ClaudeCodeFalso(negada), corrida="s1")
        self.assertEqual(res["estado"], "aprobada")
        self.assertTrue(any(self.raiz.joinpath("solicitudes").glob("otro-acceso-a-internet.md")))
        self.assertTrue(any(e["tipo"] == "solicitudes_registradas" for e in res["eventos"]))


class Tablero(unittest.TestCase):
    def tablero(self, estado="aprobada", vueltas=0, tokens=100_000, eventos=(), pruebas=None):
        return {t["criterio"]: t for t in cf.tablero_de_exito(estado, vueltas, tokens, 720_000, list(eventos), GRAFO, pruebas)}

    def test_una_corrida_sana_cumple_todo(self):
        t = self.tablero(pruebas={"ok": True, "detalle": "4 de 4 grupos de pruebas en verde"})
        self.assertTrue(all(x["ok"] for x in t.values()))

    def test_cada_criterio_falla_por_su_cuenta(self):
        self.assertFalse(self.tablero(estado="escalada")["Corrida aprobada por Juanse"]["ok"])
        self.assertFalse(self.tablero(vueltas=2)["Vueltas de corrección"]["ok"])
        self.assertFalse(self.tablero(tokens=800_000)["Tokens por corrida"]["ok"])
        self.assertFalse(self.tablero(eventos=[{"tipo": "cambio_fuera_de_rutas_deshecho"}])["Cambios fuera de las rutas permitidas"]["ok"])
        self.assertFalse(self.tablero(pruebas={"ok": False, "detalle": "fallan: x"})["Pruebas del proyecto en la copia"]["ok"])

    def test_las_revisiones_al_primer_intento_se_cuentan_por_bloqueo(self):
        bloqueo = [{"tipo": "correccion", "paso": "evaluacion+seguridad-costos", "vuelta": 1}]
        self.assertEqual(self.tablero(eventos=bloqueo)["Revisiones aprobadas al primer intento"]["valor"], "0%")
        un_bloqueo = [{"tipo": "correccion", "paso": "evaluacion", "vuelta": 1}]
        t = self.tablero(eventos=un_bloqueo)["Revisiones aprobadas al primer intento"]
        self.assertEqual((t["valor"], t["ok"]), ("50%", False))


class Interfaz(unittest.TestCase):
    def test_sin_real_solo_muestra_el_plan_y_no_crea_nada(self):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            codigo = cf.main(["ai-engineering", "--encargo-de-prueba"])
        texto = buf.getvalue()
        self.assertEqual(codigo, 0)
        self.assertIn("12 agentes, 17 pasos", texto)
        self.assertIn("120.000", texto)
        self.assertIn("Sin --real no se llama a Claude Code", texto)
        self.assertIn("q01, q11, q12, q18, q27 y q29", texto)                    # el encargo de la primera prueba

    def test_un_piso_sin_permisos_no_corre(self):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            self.assertEqual(cf.main(["costos-eficiencia", "--encargo", "x"]), 2)
        self.assertIn("no se puede correr", buf.getvalue())

    def test_el_tope_de_turnos_es_un_error_con_nombre_propio(self):
        with self.assertRaisesRegex(EjecutorFallo, "tope de 12 turnos"):
            ecc.interpretar_salida(salida(is_error=True, subtype="error_max_turns", structured_output=None), 12)

    def _main(self, argv):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            codigo = cf.main(argv)
        return codigo, buf.getvalue()

    def test_sin_real_muestra_la_otra_orquestacion_y_sus_documentos(self):
        with tempfile.TemporaryDirectory() as t:
            issue = Path(t) / "issue-12.md"
            issue.write_text("500 en /login\n", encoding="utf-8")
            codigo, texto = self._main(["devops-cloud", "--orquestacion", "devops-cloud/incidentes", "--encargo", "Diagnostica el issue",
                                        "--documento", str(issue)])
        self.assertEqual(codigo, 0)
        self.assertIn("Orquestación devops-cloud/incidentes", texto)
        self.assertIn("Documentos de entrada: issue-12.md", texto)
        self.assertIn("2 agentes, 3 pasos", texto)                      # Incidentes, no Despliegue (8 pasos)
        self.assertIn("diagnostico", texto)

    def test_una_orquestacion_que_no_existe_lista_las_del_piso(self):
        codigo, texto = self._main(["devops-cloud", "--orquestacion", "devops-cloud/no-existe", "--encargo", "x"])
        self.assertEqual(codigo, 2)
        self.assertIn("devops-cloud, devops-cloud/incidentes", texto)
        codigo, _ = self._main(["devops-cloud", "--orquestacion", "ai-engineering", "--encargo", "x"])   # de otro piso: no
        self.assertEqual(codigo, 2)

    def test_un_documento_que_no_existe_no_deja_correr(self):
        codigo, texto = self._main(["devops-cloud", "--encargo", "x", "--documento", "no-existe.md"])
        self.assertEqual(codigo, 2)
        self.assertIn("no-existe.md", texto)

    def test_al_reanudar_no_se_cambia_la_orquestacion_ni_los_documentos(self):
        with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
            cf.main(["--reanudar", "fab-x", "--orquestacion", "devops-cloud/incidentes"])
        with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
            cf.main(["--reanudar", "fab-x", "--documento", "a.md"])


class Orquestaciones(Base):
    """A101: correr otra orquestación del piso (Incidentes) y pasarle documentos de entrada."""

    def setUp(self):
        super().setUp()
        self.issue = self.raiz / "issue-12.md"
        self.issue.write_text("# Incidente\nproduccion: 500 en /login desde las 10:05\n", encoding="utf-8")

    def correr_incidentes(self, **kw):
        base = dict(repo=self.repo, claude_exe="claude-falso", aprobador=AprobadorFijo(True), raiz_corridas=self.raiz / "corridas",
                    raiz_trazas=self.raiz / "trazas", carpeta_solicitudes=self.raiz / "solicitudes", correr_pruebas=False,
                    salida=self.lineas.append, sembrar=(), prueba=True, orquestacion="devops-cloud/incidentes", documentos=(self.issue,))
        base.update(kw)
        return cf.correr("devops-cloud", "Diagnostica el incidente del issue", **base)

    def test_elige_la_orquestacion_del_piso_y_sin_ella_la_que_se_llama_como_el_piso(self):
        self.assertEqual(cf.cargar_orquestacion("devops-cloud")["id"], "devops-cloud")
        self.assertEqual(cf.cargar_orquestacion("devops-cloud", "devops-cloud/incidentes")["id"], "devops-cloud/incidentes")
        with self.assertRaises(StopIteration):
            cf.cargar_orquestacion("devops-cloud", "ai-engineering")            # de otro piso: sus agentes no son estos
        self.assertIn("devops-cloud/incidentes", cf.orquestaciones_del_piso("devops-cloud"))

    def test_incidentes_corre_con_el_issue_como_documento_de_entrada(self):
        falso = ClaudeCodeFalso()
        res = self.correr_incidentes(runner=falso)
        self.assertEqual(res["estado"], "aprobada")
        self.assertEqual(len(falso.llamadas), 2)                              # diagnóstico y resumen; la aprobación es de Juanse
        self.assertTrue(res["corrida"].startswith("fab-devops-cloud-incidentes-"))
        copiado = Path(res["documentos"]) / "entrada" / "issue-12.md"
        self.assertEqual(copiado.read_text(encoding="utf-8"), self.issue.read_text(encoding="utf-8"))
        diagnostico = falso.llamadas[0][1]["input"]
        self.assertIn("`issue-12.md`", diagnostico)                          # el Diagnosticador sabe que está y dónde
        meta = json.loads((Path(res["documentos"]).parent / "puntos-de-control" / "meta.json").read_text(encoding="utf-8"))
        self.assertEqual(meta["orquestacion"], "devops-cloud/incidentes")
        self.assertEqual(meta["documentos"], ["issue-12.md"])
        evento = next(e for e in res["eventos"] if e["tipo"] == "documentos_de_entrada")
        self.assertEqual(evento["documentos"], [{"nombre": "issue-12.md", "bytes": self.issue.stat().st_size}])
        self.assertNotIn("500 en /login", json.dumps(res["eventos"], ensure_ascii=False))   # A100: en la traza, nombre y tamaño; nunca el contenido

    def test_reanudar_vuelve_a_armar_la_misma_orquestacion(self):
        res = self.correr_incidentes(runner=ClaudeCodeFalso(), corrida="inc-1")
        # con la orquestación del piso (Despliegue) la huella no coincidiría y diría «el grafo cambió»; con la guardada llega a la regla de estados
        with self.assertRaisesRegex(cf.NoSePuedeReanudar, "ya es una decisión"):
            cf.plan_de_reanudacion("inc-1", raiz_corridas=self.raiz / "corridas", raiz_trazas=self.raiz / "trazas")
        self.assertEqual(res["estado"], "aprobada")

    def test_si_falta_un_documento_no_se_crea_nada(self):
        with self.assertRaisesRegex(ValueError, "no encuentro"):
            self.correr_incidentes(runner=ClaudeCodeFalso(), corrida="inc-2", documentos=(self.raiz / "no-existe.md",))
        self.assertFalse((self.raiz / "corridas" / "inc-2" / "copia").exists())

    def test_dos_documentos_con_el_mismo_nombre_no_se_pisan(self):
        otro = self.raiz / "otra" / "issue-12.md"
        otro.parent.mkdir()
        otro.write_text("otro\n", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "se llaman igual"):
            cf.copiar_documentos(self.raiz / "docs", (self.issue, otro))

    def test_las_plantillas_del_piso_llegan_como_entrada_y_no_a_la_copia(self):
        falso = ClaudeCodeFalso()
        res = self.correr_incidentes(runner=falso)
        plantillas = Path(res["documentos"]) / "entrada" / "plantillas"
        origen = cf.RAIZ_CLAUDE / "departamentos" / "devops-cloud" / "plantillas"
        for rel in ("LEEME.md", "ops/parametros.yaml", ".github/workflows/publicar.yml", "ops/desplegar.sh"):
            copiado = (plantillas / rel).read_bytes()
            self.assertEqual(copiado, (origen / rel).read_bytes().replace(b"\r\n", b"\n"), rel)
            self.assertNotIn(b"\r\n", copiado, rel)                         # bash en Linux no corre un script con CRLF
        self.assertFalse((Path(res["copia"]) / "ops").exists())                # la copia es del proyecto: el kit lo adapta el Ingeniero
        self.assertIn("Las plantillas de tu piso", falso.llamadas[0][1]["input"])
        evento = next(e for e in res["eventos"] if e["tipo"] == "plantillas_del_piso")
        self.assertEqual(evento["archivos"], sum(1 for f in origen.rglob("*") if f.is_file()))
        self.assertNotIn("<<URL_PRODUCCION>>", json.dumps(res["eventos"], ensure_ascii=False))   # en la traza, cuántos y cuánto pesan

    def test_un_piso_sin_plantillas_no_recibe_nada(self):
        self.assertIsNone(cf.copiar_plantillas("frontend-ux", self.raiz / "docs"))
        self.assertFalse((self.raiz / "docs").exists())

    def test_un_documento_llamado_plantillas_no_se_mezcla_con_el_kit(self):
        (self.raiz / "docs" / "entrada").mkdir(parents=True)
        (self.raiz / "docs" / "entrada" / "plantillas").write_text("x", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "choca"):
            cf.copiar_plantillas("devops-cloud", self.raiz / "docs")


FICHA_DEVOPS = """formato: parametros-oficina
version: 1
piso: devops-cloud
proyecto: crm-ventas
plataforma:
  publicacion: vercel
  rama_principal: main
  herramientas:
    node: "20"
entornos:
  produccion:
    url: "https://crm.example.com"
recorridos_criticos: ops/recorridos.txt
aprobacion:
  produccion: juanse
secretos:
  - VERCEL_TOKEN
  - SUPABASE_DB_URL
"""


class ObraExterna(Base):
    """A103 y A104: dónde vive la copia de un proyecto externo, su ficha de parámetros y la revisión de lo que dejan los agentes."""

    def correr_devops(self, **kw):
        base = dict(repo=self.repo, claude_exe="claude-falso", aprobador=AprobadorFijo(True), raiz_corridas=self.raiz / "corridas",
                    raiz_trazas=self.raiz / "trazas", carpeta_solicitudes=self.raiz / "solicitudes", correr_pruebas=False,
                    salida=self.lineas.append, sembrar=(), prueba=True, orquestacion="devops-cloud/incidentes")
        base.update(kw)
        return cf.correr("devops-cloud", "Diagnostica el incidente", **base)

    def ficha(self, texto=FICHA_DEVOPS):
        f = self.raiz / "parametros.yaml"
        f.write_text(texto, encoding="utf-8")
        return f

    def test_la_oficina_es_la_oficina_y_lo_demas_es_externo(self):
        self.assertFalse(cf.es_externo(cf.RAIZ_REPO))
        self.assertTrue(cf.es_externo(self.repo))
        self.assertEqual((cf.proyecto_de(cf.RAIZ_REPO), cf.proyecto_de(self.repo)), ("oficina", "repo"))

    def test_la_copia_de_un_externo_va_dentro_del_proyecto_nunca_en_la_oficina(self):
        base = self.raiz / "corridas" / "c1"
        self.assertEqual(cf.ruta_de_copia(cf.RAIZ_REPO, base, "c1"), base / "copia")
        self.assertEqual(cf.ruta_de_copia(self.repo, base, "c1"), self.repo.resolve() / ".obra" / "c1")
        self.assertEqual(cf.ruta_de_copia(self.repo, base, "c1", junto_al_proyecto=False), base / "copia")
        with self.assertRaisesRegex(ValueError, "dentro de la oficina"):
            cf.ruta_de_copia(self.repo, base, "c1", raiz_copias=cf.RAIZ_CLAUDE / "arnes" / "estado-local")
        with self.assertRaisesRegex(ValueError, "dentro de la oficina"):
            cf.ruta_de_copia(self.repo, cf.RAIZ_CLAUDE / "arnes" / "estado-local" / "corridas" / "c1", "c1", junto_al_proyecto=False)

    def test_la_copia_dentro_del_proyecto_no_ensucia_su_git(self):
        self.assertTrue(cf.excluir_obra(self.repo))
        self.assertFalse(cf.excluir_obra(self.repo))   # no la repite
        (self.repo / ".obra" / "c1").mkdir(parents=True)
        (self.repo / ".obra" / "c1" / "x.txt").write_text("x", encoding="utf-8")
        estado = subprocess.run(["git", "-C", str(self.repo), "status", "--porcelain"], capture_output=True, text=True).stdout
        self.assertNotIn(".obra", estado)

    def test_la_corrida_lleva_el_nombre_del_proyecto_y_se_encuentra_por_el(self):
        grafo = cf.cargar_orquestacion("devops-cloud")
        self.assertTrue(cf.nombre_de_corrida(grafo, "crm-ventas").endswith("-crm-ventas"))
        self.assertNotIn("oficina", cf.nombre_de_corrida(grafo, "oficina"))
        res = self.correr_devops(runner=ClaudeCodeFalso(), corrida="obra-1", raiz_copias=self.raiz / "copias")
        self.assertEqual(Path(res["copia"]), self.raiz / "copias" / "obra-1")
        self.assertEqual(cf.corridas_del_proyecto("repo", self.raiz / "corridas"), ["obra-1"])
        self.assertEqual(cf.corridas_del_proyecto("otro", self.raiz / "corridas"), [])

    def test_una_ficha_incompleta_no_deja_empezar_ni_crea_nada(self):
        with self.assertRaisesRegex(ValueError, "aprobacion.produccion"):
            self.correr_devops(runner=ClaudeCodeFalso(), corrida="obra-2",
                               parametros=self.ficha(FICHA_DEVOPS.replace("aprobacion:\n  produccion: juanse\n", "")))
        self.assertFalse((self.raiz / "corridas" / "obra-2").exists())

    def test_la_ficha_llega_a_los_agentes_y_a_la_traza_van_solo_nombres(self):
        res = self.correr_devops(runner=ClaudeCodeFalso(), corrida="obra-3", parametros=self.ficha())
        self.assertTrue((Path(res["documentos"]) / "entrada" / "parametros.yaml").is_file())
        evento = next(e for e in res["eventos"] if e["tipo"] == "parametros_revisados")
        self.assertTrue(evento["ok"])
        self.assertIn("entornos.produccion.url", evento["claves"])
        self.assertNotIn("crm.example.com", json.dumps(res["eventos"], ensure_ascii=False))
        meta = json.loads((Path(res["documentos"]).parent / "puntos-de-control" / "meta.json").read_text(encoding="utf-8"))
        self.assertEqual((meta["proyecto"], meta["parametros"]), ("repo", "parametros.yaml"))

    def test_al_cerrar_se_revisan_los_documentos_de_los_agentes(self):
        res = self.correr_devops(runner=ClaudeCodeFalso(), corrida="obra-4")
        informe = json.loads((Path(res["documentos"]) / "revision-documentos.json").read_text(encoding="utf-8"))
        self.assertEqual(informe, res["revision_documentos"])
        self.assertGreater(informe["revisados"], 0)
        self.assertTrue(any(l.startswith("Documentos revisados") for l in self.lineas))


FICHA_BACKEND = """formato: parametros-oficina
version: 1
piso: backend-apis
proyecto: crm-ventas
stack:
  perfil: supabase-express
api:
  contrato: backend/contrato.yaml
autenticacion:
  tipo: ninguna
"""


class FormularioDeBackend(Base):
    """A106: el formulario de Backend trae copias de solo lectura de DevOps, que se rellenan solas y se comparan antes de gastar."""

    def correr_backend(self, **kw):
        base = dict(repo=self.repo, claude_exe="claude-falso", aprobador=AprobadorFijo(True), raiz_corridas=self.raiz / "corridas",
                    raiz_trazas=self.raiz / "trazas", carpeta_solicitudes=self.raiz / "solicitudes", correr_pruebas=False,
                    salida=self.lineas.append, sembrar=(), prueba=True)
        base.update(kw)
        return cf.correr("backend-apis", "Revisa la API", **base)

    def fichas(self, backend=FICHA_BACKEND, devops=FICHA_DEVOPS.replace("  publicacion: vercel", "  publicacion: vercel\n  base_de_datos: supabase")):
        b, d = self.raiz / "parametros-backend.yaml", self.raiz / "parametros-devops.yaml"
        b.write_text(backend, encoding="utf-8")
        d.write_text(devops, encoding="utf-8")
        return b, d

    def test_sin_la_ficha_de_devops_no_arranca_y_no_crea_nada(self):
        b, _ = self.fichas()
        with self.assertRaisesRegex(ValueError, "--parametros-fuente"):
            self.correr_backend(runner=ClaudeCodeFalso(), corrida="b-1", parametros=b)
        self.assertFalse((self.raiz / "corridas" / "b-1").exists())

    def test_una_copia_tocada_a_mano_detiene_la_obra_antes_de_gastar(self):
        b, d = self.fichas(FICHA_BACKEND + "desde_devops:\n  base_de_datos: otra-cosa\n")
        with self.assertRaisesRegex(ValueError, "desde_devops.base_de_datos no coincide|desde_devops.base_de_datos` no coincide"):
            self.correr_backend(runner=ClaudeCodeFalso(), corrida="b-2", parametros=b, parametros_fuente=d)
        self.assertFalse((self.raiz / "corridas" / "b-2").exists())

    def test_la_copia_llega_rellena_a_los_agentes_y_el_original_no_se_toca(self):
        b, d = self.fichas()
        antes = b.read_text(encoding="utf-8")
        res = self.correr_backend(runner=ClaudeCodeFalso(), corrida="b-3", parametros=b, parametros_fuente=d)
        entregada = (Path(res["documentos"]) / "entrada" / "parametros-backend.yaml").read_text(encoding="utf-8")
        self.assertIn('base_de_datos: "supabase"', entregada)
        self.assertIn('node: "20"', entregada)
        self.assertEqual(b.read_text(encoding="utf-8"), antes)
        meta = json.loads((Path(res["documentos"]).parent / "puntos-de-control" / "meta.json").read_text(encoding="utf-8"))
        self.assertEqual(meta["parametros_fuente"], "parametros-devops.yaml")
        evento = next(e for e in res["eventos"] if e["tipo"] == "parametros_revisados")
        self.assertIn("stack.framework", evento["del_perfil"])
        self.assertNotIn("supabase", json.dumps(evento, ensure_ascii=False).replace("SUPABASE", ""))


class EstimadoAntesDeCorrer(unittest.TestCase):
    """A112: el lanzador muestra cuánto podría gastar la corrida y, en una corrida real, pregunta antes de gastar."""

    def test_muestra_minimo_tipico_y_maximo(self):
        g = cargar_grafo(cf.RAIZ_CLAUDE / "arnes" / "grafo" / "backend-apis.json")
        lineas = []
        self.assertTrue(cf.mostrar_estimado(g, cargar_perfiles(cf.RAIZ_CLAUDE / "departamentos" / "backend-apis" / "agentes"), lineas.append))
        self.assertIn("mínimo", lineas[0])
        self.assertIn("máximo 560.000", lineas[0])   # el freno de Backend: (8 + 6) × 40.000

    def test_si_no_puede_estimar_lo_dice_y_no_frena(self):
        lineas = []
        self.assertFalse(cf.mostrar_estimado({"id": "x", "piso": "x", "pasos": [{"id": "a", "agente": "nadie"}]}, {}, lineas.append))
        self.assertIn("No se pudo estimar", lineas[0])

    def test_solo_un_si_explicito_deja_seguir(self):
        for r, esperado in (("s", True), ("sí", True), ("", False), ("n", False), ("tal vez", False)):
            self.assertEqual(cf.confirmar_gasto(lambda _: r), esperado, r)


class PronosticoGuardado(unittest.TestCase):
    """A114: el pronóstico queda en la traza antes de correr, y si no se puede calcular la corrida sigue."""

    class Trazas:
        def __init__(self):
            self.eventos = []

        def emitir(self, tipo, **campos):
            self.eventos.append({"tipo": tipo, **campos})

    def test_queda_en_la_traza_con_los_tres_tamanos(self):
        g = cargar_grafo(cf.RAIZ_CLAUDE / "arnes" / "grafo" / "backend-apis.json")
        t = self.Trazas()
        p = cf.guardar_pronostico(t, g, cargar_perfiles(cf.RAIZ_CLAUDE / "departamentos" / "backend-apis" / "agentes"), lambda *_: None)
        self.assertEqual(t.eventos[0]["tipo"], "pronostico")
        self.assertEqual(set(t.eventos[0]["por_tamano"]), {"pequeno", "mediano", "grande"})
        self.assertEqual(p["orquestacion"], "backend-apis")

    def test_si_no_se_puede_calcular_avisa_y_no_frena(self):
        t, lineas = self.Trazas(), []
        self.assertIsNone(cf.guardar_pronostico(t, {"id": "x", "piso": "x", "pasos": [{"id": "a", "agente": "nadie"}]}, {}, lineas.append))
        self.assertEqual(t.eventos, [])
        self.assertIn("No se pudo guardar el pronóstico", lineas[0])


if __name__ == "__main__":
    unittest.main()
