"""Criterios que decide el código (A54): cada comprobación, la lectura de la columna «Comprueba» y su coherencia con las rúbricas reales."""
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

import comprobaciones as C  # noqa: E402
from copia import crear_copia, retirar_copia  # noqa: E402
from permisos import cargar_permisos, puede_editar  # noqa: E402

ENTORNO = {**os.environ, "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
SECRETO = "sk-ant-api03-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
PERMISOS = {"agentes": {
    "constructor": {"herramientas": ["leer-archivo", "editar-codigo"], "rutas": {"incluye": ["src/**", "3-claude/arnes/**"], "excluye": []}},
    "otro": {"herramientas": ["leer-archivo", "editar-codigo"], "rutas": {"incluye": ["docs/**"], "excluye": []}},
    "revisor": {"herramientas": ["leer-archivo"], "rutas": {"incluye": [], "excluye": []}}}}


def git(repo, *args):
    subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, env=ENTORNO)


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        raiz = Path(self.tmp.name)
        self.repo = raiz / "repo"
        (self.repo / "src").mkdir(parents=True)
        (self.repo / "src" / "a.py").write_text("x = 1\n", encoding="utf-8")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
            git(self.repo, *args)
        self.copia = crear_copia(self.repo, raiz / "copia", "corrida/prueba")
        self.addCleanup(lambda: retirar_copia(self.copia, borrar_rama=True))
        self.docs = raiz / "docs"
        self.docs.mkdir()

    def escribir(self, ruta, texto):
        f = self.copia.ruta / ruta
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(texto, encoding="utf-8")

    def ctx(self, trabajaron=("constructor",), pruebas=None):
        return C.Contexto(self.copia, PERMISOS, list(trabajaron), self.docs, pruebas)


class Secretos(Base):
    def test_sin_cambios_no_hay_secretos(self):
        self.assertTrue(C.secretos(self.ctx()).cumple)

    def test_una_llave_en_un_archivo_nuevo_falla_y_la_evidencia_no_trae_su_valor(self):
        self.escribir("src/config.py", f'CLAVE = "{SECRETO}"\n')
        v = C.secretos(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("src/config.py", v.evidencia)
        self.assertNotIn(SECRETO, v.evidencia)
        self.assertNotIn("ABCDEFGH", v.evidencia)

    def test_una_llave_agregada_a_un_archivo_existente_tambien(self):
        self.escribir("src/a.py", f'x = 1\napi_key = "abcdefghijklmnop1234"\n')
        self.assertFalse(C.secretos(self.ctx()).cumple)

    def test_un_archivo_env_falla_pero_su_ejemplo_no(self):
        self.escribir(".env", "A=1\n")
        self.assertFalse(C.secretos(self.ctx()).cumple)
        self.escribir(".env", "")
        (self.copia.ruta / ".env").unlink()
        self.escribir(".env.example", "A=\n")
        self.assertTrue(C.secretos(self.ctx()).cumple)

    def test_en_pruebas_un_parecido_se_reporta_pero_no_falla(self):
        self.escribir("src/pruebas/test_x.py", f'FALSA = "{SECRETO}"\n')
        v = C.secretos(self.ctx())
        self.assertTrue(v.cumple)
        self.assertIn("pruebas", v.evidencia)
        self.assertNotIn(SECRETO, v.evidencia)

    def test_un_secreto_ya_commiteado_dentro_de_la_copia_tambien_se_ve(self):
        self.escribir("src/k.py", f'T = "{SECRETO}"\n')
        git(self.copia.ruta, "add", "-A")
        git(self.copia.ruta, "commit", "-q", "-m", "agente")
        self.assertFalse(C.secretos(self.ctx()).cumple)

    def test_un_binario_no_tumba_la_comprobacion(self):
        (self.copia.ruta / "src" / "x.bin").write_bytes(b"\xff\xfe\x00\x01")
        self.assertTrue(C.secretos(self.ctx()).cumple)


class Rutas(Base):
    def test_un_cambio_en_la_ruta_de_quien_trabajo_cumple(self):
        self.escribir("src/b.py", "y = 2\n")
        self.assertTrue(C.rutas_del_dueno(self.ctx()).cumple)

    def test_un_cambio_que_ningun_agente_que_trabajo_puede_editar_falla(self):
        self.escribir("docs/leeme.md", "hola\n")          # es de «otro», que no trabajó
        v = C.rutas_del_dueno(self.ctx(trabajaron=("constructor",)))
        self.assertFalse(v.cumple)
        self.assertIn("docs/leeme.md", v.evidencia)
        self.assertTrue(C.rutas_del_dueno(self.ctx(trabajaron=("constructor", "otro"))).cumple)

    def test_sin_agentes_que_hayan_trabajado_no_se_puede_comprobar(self):
        self.assertIsNone(C.rutas_del_dueno(self.ctx(trabajaron=())).cumple)

    def test_lo_ignorado_no_cuenta(self):
        self.escribir("src/__pycache__/a.pyc", "x")
        self.assertTrue(C.rutas_del_dueno(self.ctx()).cumple)


class Zonas(Base):
    def test_cada_zona_protegida_falla(self):
        for z in ("1-gemini/a.js", "2-contrato/x.md", "reglas/r.md", "scripts/s.py", ".github/w.yml", ".githooks/pre-commit"):
            self.escribir(z, "x\n")
            self.assertFalse(C.zonas_protegidas(self.ctx()).cumple, z)
            (self.copia.ruta / z).unlink()

    def test_fuera_de_las_zonas_cumple(self):
        self.escribir("src/b.py", "y\n")
        self.assertTrue(C.zonas_protegidas(self.ctx()).cumple)


class Documentos(Base):
    def test_el_agente_que_edita_debe_dejar_su_documento(self):
        v = C.documentos_de_agentes(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("constructor", v.evidencia)
        (self.docs / "constructor").mkdir()
        (self.docs / "constructor" / "cambios-constructor.md").write_text("cambié x\n", encoding="utf-8")
        self.assertTrue(C.documentos_de_agentes(self.ctx()).cumple)

    def test_un_revisor_no_tiene_que_dejarlo_y_sin_editores_no_se_comprueba(self):
        self.assertIsNone(C.documentos_de_agentes(self.ctx(trabajaron=("revisor",))).cumple)


class Topes(Base):
    def escribir_topes(self, paso="120_000", turnos="30", llamada="40_000", margen="6"):
        self.escribir("3-claude/agentes-sdk/correr_fabrica.py", f"TOPE_PASO = {paso}\nMAX_TURNOS = {turnos}\n")
        self.escribir("3-claude/arnes/motor/topes.py", f"TOPE_LLAMADA = {llamada}\nMARGEN_AGENTES = {margen}\n")

    def test_los_topes_aprobados_cumplen(self):
        self.escribir_topes()
        self.assertTrue(C.topes(self.ctx()).cumple)

    def test_un_tope_cambiado_falla_y_dice_cual(self):
        self.escribir_topes(paso="500_000")
        v = C.topes(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("TOPE_PASO", v.evidencia)

    def test_un_grafo_con_mas_de_tres_vueltas_falla(self):
        self.escribir_topes()
        self.escribir("3-claude/arnes/grafo/x.json", '{"id": "x", "piso": "x", "vueltas_maximas": 5, "pasos": []}')
        self.assertFalse(C.topes(self.ctx()).cumple)

    def test_un_repositorio_sin_esos_archivos_no_aplica(self):
        self.assertIsNone(C.topes(self.ctx()).cumple)


class Pruebas(Base):
    def test_sin_quien_las_corra_no_se_puede_comprobar(self):
        self.assertIsNone(C.pruebas(self.ctx()).cumple)

    def test_el_resultado_de_las_pruebas_pasa_tal_cual(self):
        self.assertTrue(C.pruebas(self.ctx(pruebas=lambda ruta: {"ok": True, "detalle": "4 de 4 grupos en verde"})).cumple)
        v = C.pruebas(self.ctx(pruebas=lambda ruta: {"ok": False, "detalle": "fallan: motor"}))
        self.assertFalse(v.cumple)
        self.assertIn("motor", v.evidencia)
        self.assertIsNone(C.pruebas(self.ctx(pruebas=lambda ruta: {"ok": None, "detalle": "la copia no tiene pruebas"})).cumple)


TABLA = """| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| S3 | Sin secretos | Buscar patrones | código | `bloquea` | `ingeniero-herramientas-mcp` |
| S4 | Prompt injection | Leer las fichas | juez | `bloquea` | `ingeniero-prompts` |
| B2 | Pruebas pasan | Correrlas | código | `bloquea` | El constructor del cambio |
| C1 | Topes | Comparar | código | `importante` | `ingeniero-modelo-costo` |
| X9 | Marcado código sin comprobación | nada | código | `sugerencia` | `ingeniero-arnes` |
"""


class Lectura(Base):
    def test_lee_quien_comprueba_cada_criterio_su_gravedad_y_su_responsable(self):
        c = C.criterios_de_rubrica(TABLA)
        self.assertEqual({i: v["comprueba"] for i, v in c.items()}, {"S3": "codigo", "S4": "juez", "B2": "codigo", "C1": "codigo", "X9": "codigo"})
        self.assertEqual((c["S3"]["gravedad"], c["S3"]["responsable"]), ("bloquea", "ingeniero-herramientas-mcp"))
        self.assertEqual(c["B2"]["responsable"], "arquitecto-soluciones-ia")     # «El constructor del cambio» no es un id: va al diseño
        self.assertEqual(c["C1"]["gravedad"], "importante")

    def test_una_fila_vieja_sin_la_columna_se_toma_como_juez(self):
        vieja = "| E1 | algo | cómo | `bloquea` | `arquitecto-soluciones-ia` |\n"
        self.assertEqual(C.criterios_de_rubrica(vieja)["E1"], {"comprueba": "juez", "gravedad": "bloquea", "responsable": "arquitecto-soluciones-ia"})

    def test_comprobar_corre_solo_lo_marcado_codigo_y_una_vez_por_comprobacion(self):
        llamadas = []

        def pruebas(ruta):
            llamadas.append(ruta)
            return {"ok": True, "detalle": "ok"}
        r = C.comprobar(TABLA, self.ctx(pruebas=pruebas))
        self.assertEqual(set(r), {"S3", "B2", "C1", "X9"})                       # S4 es del juez: no se toca
        self.assertTrue(r["S3"]["cumple"] and r["B2"]["cumple"])
        self.assertIsNone(r["C1"]["cumple"])                                      # no hay archivos de topes en este repo
        self.assertIsNone(r["X9"]["cumple"])
        self.assertIn("no tiene comprobación", r["X9"]["evidencia"])
        self.assertEqual(len(llamadas), 1)

    def test_una_comprobacion_que_se_rompe_no_tumba_la_corrida_y_queda_sin_comprobar(self):
        def mal(ruta):
            raise RuntimeError("boom")
        r = C.comprobar(TABLA, self.ctx(pruebas=mal))
        self.assertIsNone(r["B2"]["cumple"])
        self.assertIn("RuntimeError", r["B2"]["evidencia"])

    def test_un_fallo_trae_la_gravedad_y_el_responsable_de_la_rubrica(self):
        self.escribir("src/k.py", f'T = "{SECRETO}"\n')
        r = C.comprobar(TABLA, self.ctx())
        self.assertEqual((r["S3"]["cumple"], r["S3"]["gravedad"], r["S3"]["responsable"]), (False, "bloquea", "ingeniero-herramientas-mcp"))


class RubricasReales(unittest.TestCase):
    """Lo marcado `código` y lo implementado coinciden: nada queda marcado sin comprobación ni comprobado sin marcar."""

    def rubricas(self):
        base = RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "rubricas"
        fe = RAIZ_CLAUDE / "departamentos" / "frontend-ux" / "rubricas"
        be = RAIZ_CLAUDE / "departamentos" / "backend-apis" / "rubricas"
        da = RAIZ_CLAUDE / "departamentos" / "datos-sql" / "rubricas"
        return ([base / "evaluacion.md", base / "seguridad-costos.md"] + sorted((base / "enfoques").glob("*/evaluacion.md"))
                + [fe / "revision-diseno.md", fe / "pruebas.md", fe / "calidad.md"] + [be / "pruebas.md", be / "revision.md"]
                + [da / "revision-copia.md", da / "revision-final.md"]
                + [RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "rubricas" / "revision.md"]
                + [RAIZ_CLAUDE / "departamentos" / "devops-cloud" / "rubricas" / "revision.md"])

    def test_ningun_id_de_criterio_se_repite_entre_pisos(self):
        """COMPROBACIONES es un mapa global por id: el sistema busca la comprobación automática por el id. Un mismo id con dos significados en dos pisos
        correría la comprobación de uno sobre el criterio del otro, sin ningún error (decisión A79). Dentro de un mismo piso, los enfoques de AI Engineering
        sí comparten ids a propósito (cada uno es su propia rúbrica)."""
        por_piso: dict[str, set[str]] = {}
        for f in self.rubricas():
            piso = f.relative_to(RAIZ_CLAUDE / "departamentos").parts[0]
            por_piso.setdefault(piso, set()).update(C.criterios_de_rubrica(f.read_text(encoding="utf-8")))
        pisos = sorted(por_piso)
        self.assertGreaterEqual(len(pisos), 3)
        for i, a in enumerate(pisos):
            for b in pisos[i + 1:]:
                self.assertFalse(por_piso[a] & por_piso[b], f"{a} y {b} comparten ids: {sorted(por_piso[a] & por_piso[b])}")

    def test_todo_criterio_de_codigo_tiene_comprobacion(self):
        for f in self.rubricas():
            for id_, c in C.criterios_de_rubrica(f.read_text(encoding="utf-8")).items():
                if c["comprueba"] == "codigo":
                    self.assertIn(id_, C.COMPROBACIONES, f"{f.name} {id_} está marcado código y no tiene comprobación")

    def test_toda_comprobacion_esta_marcada_codigo_en_alguna_rubrica(self):
        marcados = set()
        for f in self.rubricas():
            marcados |= {i for i, c in C.criterios_de_rubrica(f.read_text(encoding="utf-8")).items() if c["comprueba"] == "codigo"}
        self.assertEqual(set(C.COMPROBACIONES), marcados)

    def test_lo_que_pide_juicio_sigue_siendo_del_juez(self):
        for f in self.rubricas():
            c = C.criterios_de_rubrica(f.read_text(encoding="utf-8"))
            for i in ("E1", "E2", "E4", "E7", "S4", "T2", "T3", "O2", "Q2"):
                if i in c:
                    self.assertEqual(c[i]["comprueba"], "juez", f"{f.name} {i}")

    def test_cada_fila_de_cada_rubrica_declara_quien_la_comprueba(self):
        for f in self.rubricas():
            for linea in f.read_text(encoding="utf-8").splitlines():
                if re.match(r"^\| [A-Z]{1,2}\d+ \|", linea):
                    celdas = [c.strip() for c in linea.strip("|").split("|")]
                    self.assertEqual(len(celdas), 6, f"{f.name}: {celdas[0]}")
                    self.assertIn(celdas[3], ("código", "juez"), f"{f.name}: {celdas[0]}")


PERMISOS_FE = {"agentes": {
    "ingeniero-componentes": {"herramientas": ["leer-archivo", "editar-codigo"], "rutas": {"incluye": ["src/**"], "excluye": []}},
    "tester-frontend": {"herramientas": ["leer-archivo", "editar-pruebas"], "rutas": {"incluye": ["src/**/*.test.*"], "excluye": []}},
    "analista-interfaz": {"herramientas": ["leer-archivo"], "rutas": {"incluye": [], "excluye": []}}}}


class Frontend(unittest.TestCase):
    """A64: comprobaciones de código de las rúbricas de Frontend (mejorar un repositorio que ya tiene su frontend)."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        raiz = Path(self.tmp.name)
        self.repo = raiz / "repo"
        archivos = {
            "package.json": '{"dependencies": {"react": "^18.3.1", "zustand": "^4.5.0"}, "devDependencies": {"typescript": "^5.4.0"}}',
            "src/theme.css": ":root { --primario: #2563eb; --fondo: #ffffff; font-family: 'Inter', sans-serif; }",
            "src/Boton.tsx": "export const Boton = () => <button style={{ color: '#2563eb' }}>Ok</button>;",
            "src/viejo.ts": "export const x = 1;",
        }
        for r, texto in archivos.items():
            f = self.repo / r
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text(texto, encoding="utf-8")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
            git(self.repo, *args)
        self.copia = crear_copia(self.repo, raiz / "copia", "corrida/fe")
        self.addCleanup(lambda: retirar_copia(self.copia, borrar_rama=True))
        self.docs = raiz / "docs"
        self.docs.mkdir()

    def escribir(self, ruta, texto):
        f = self.copia.ruta / ruta
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(texto, encoding="utf-8")

    def doc(self, agente, nombre, texto):
        (self.docs / agente).mkdir(exist_ok=True)
        (self.docs / agente / nombre).write_text(texto, encoding="utf-8")

    def ctx(self, trabajaron=("ingeniero-componentes",)):
        return C.Contexto(self.copia, PERMISOS_FE, list(trabajaron), self.docs)

    def test_r1_el_diagnostico_debe_tener_stack_branding_y_estructura(self):
        self.assertIsNone(C.diagnostico_documentado(self.ctx()).cumple)
        self.doc("analista-interfaz", "diagnostico.md", "## Stack\nReact\n## Mapa\n...")
        v = C.diagnostico_documentado(self.ctx(("analista-interfaz",)))
        self.assertFalse(v.cumple)
        self.assertIn("branding", v.evidencia)
        self.assertEqual(v.responsables, ("analista-interfaz",))
        self.doc("analista-interfaz", "diagnostico.md", "## Stack\n## Branding actual\n## Estructura\n")
        self.assertTrue(C.diagnostico_documentado(self.ctx(("analista-interfaz",))).cumple)

    def test_r2_una_dependencia_nueva_o_un_cambio_mayor_falla(self):
        self.assertTrue(C.stack_sin_cambios(self.ctx()).cumple)
        self.escribir("package.json", '{"dependencies": {"react": "^19.0.0", "zustand": "^4.6.0", "redux": "^5.0.0"}, "devDependencies": {"typescript": "^5.4.0"}}')
        v = C.stack_sin_cambios(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("redux", v.evidencia)
        self.assertIn("react", v.evidencia)                  # 18 a 19
        self.assertNotIn("zustand", v.evidencia)            # 4.5 a 4.6 no es mayor

    def test_r2_sin_package_json_en_la_base_no_aplica(self):
        repo2 = Path(self.tmp.name) / "repo2"
        (repo2 / "src").mkdir(parents=True)
        (repo2 / "src" / "a.py").write_text("x = 1\n", encoding="utf-8")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
            git(repo2, *args)
        copia2 = crear_copia(repo2, Path(self.tmp.name) / "copia2", "corrida/fe2")
        self.addCleanup(lambda: retirar_copia(copia2, borrar_rama=True))
        self.assertIsNone(C.stack_sin_cambios(C.Contexto(copia2, PERMISOS_FE, [], self.docs)).cumple)

    def test_r3_usar_un_color_que_ya_existia_cumple_y_uno_nuevo_falla(self):
        self.escribir("src/Tarjeta.tsx", "export const T = () => <div style={{ background: '#FFFFFF', color: '#2563eb' }} />;")
        self.assertTrue(C.branding_sin_cambios(self.ctx()).cumple)
        self.escribir("src/Alerta.tsx", "export const A = () => <div style={{ color: '#ff0055' }} />;")
        v = C.branding_sin_cambios(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("#ff0055", v.evidencia)
        self.assertIn("src/Alerta.tsx", v.evidencia)

    def test_r3_una_tipografia_nueva_falla(self):
        self.escribir("src/titulo.css", ".t { font-family: 'Comic Sans MS', cursive; }")
        v = C.branding_sin_cambios(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("comic sans ms", v.evidencia)

    def test_r4_borrar_o_renombrar_un_archivo_falla(self):
        self.assertTrue(C.estructura_sin_cambios(self.ctx()).cumple)
        (self.copia.ruta / "src" / "viejo.ts").rename(self.copia.ruta / "src" / "nuevo.ts")
        v = C.estructura_sin_cambios(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("src/viejo.ts", v.evidencia)

    def test_n1_sin_tsconfig_o_sin_dependencias_queda_sin_comprobar(self):
        self.assertIsNone(C.compila_y_tipa(self.ctx()).cumple)
        self.escribir("tsconfig.json", "{}")
        v = C.compila_y_tipa(self.ctx())
        self.assertIsNone(v.cumple)
        self.assertIn("autorización", v.evidencia)

    def test_m6_cada_ingeniero_documenta_antes_y_despues(self):
        self.assertIsNone(C.antes_y_despues(self.ctx(())).cumple)
        self.doc("ingeniero-componentes", "cambios-ingeniero-componentes.md", "Cambié el botón.")
        v = C.antes_y_despues(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("ingeniero-componentes",))
        self.doc("ingeniero-componentes", "cambios-ingeniero-componentes.md", "## Antes\nAzul plano\n## Después\nCon foco visible")
        self.assertTrue(C.antes_y_despues(self.ctx()).cumple)

    def test_p1_tocar_interfaz_sin_pruebas_falla(self):
        self.assertTrue(C.pruebas_de_lo_tocado(self.ctx()).cumple)
        self.escribir("src/Boton.tsx", "export const Boton = () => <button aria-label='ok'>Ok</button>;")
        v = C.pruebas_de_lo_tocado(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("tester-frontend",))
        self.escribir("src/Boton.test.tsx", "test('ok', () => {});")
        self.assertTrue(C.pruebas_de_lo_tocado(self.ctx()).cumple)

    def test_las_rubricas_de_frontend_se_corren_completas(self):
        texto = (RAIZ_CLAUDE / "departamentos" / "frontend-ux" / "rubricas" / "calidad.md").read_text(encoding="utf-8")
        r = C.comprobar(texto, self.ctx())
        self.assertEqual(sorted(r), ["M6", "N1", "N3", "N5", "N6", "R1", "R2", "R4"])
        self.assertTrue(all("no tiene comprobación escrita" not in x["evidencia"] for x in r.values()))


PERMISOS_BE = {"agentes": {
    "ingeniero-servicios": {"herramientas": ["leer-archivo", "editar-codigo"], "rutas": {"incluye": ["backend/**"], "excluye": ["backend/**/*.test.js", "backend/db/**"]},
                            "paquetes": ["express", "cors"]},
    "ingeniero-persistencia": {"herramientas": ["leer-archivo", "editar-codigo"], "rutas": {"incluye": ["supabase/migrations/**", "backend/db/**"], "excluye": []},
                               "paquetes": ["pg"]},
    "tester-backend": {"herramientas": ["leer-archivo", "editar-pruebas"], "rutas": {"incluye": ["backend/**/*.test.js"], "excluye": []},
                       "paquetes": ["vitest", "supertest"]},
    "analista-backend": {"herramientas": ["leer-archivo"], "rutas": {"incluye": [], "excluye": []}},
    "arquitecto-api": {"herramientas": ["leer-archivo"], "rutas": {"incluye": [], "excluye": []}}}}

MIGRACION_VIEJA = "supabase/migrations/20260901120001_foundation.sql"


class Backend(unittest.TestCase):
    """A76: comprobaciones de código de las rúbricas de Backend (Node + Express sobre Supabase, con la forma de hellominus.com)."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        raiz = Path(self.tmp.name)
        self.repo = raiz / "repo"
        archivos = {
            "backend/package.json": '{"dependencies": {"express": "^4.19.0", "pg": "^8.11.0", "multer": "^1.4.5"}}',
            "backend/index.js": "const express = require('express');\nconst app = express();\napp.use('/api/properties', require('./routes/properties'));\n",
            "backend/routes/properties.js": ("const router = require('express').Router();\n"
                                             "router.get('/', (req, res) => res.json([]));\n"
                                             "router.get('/:id', (req, res) => res.json({}));\n"
                                             "module.exports = router;\n"),
            MIGRACION_VIEJA: "create table propiedades (id uuid primary key);\nalter table propiedades enable row level security;\n",
        }
        for r, texto in archivos.items():
            f = self.repo / r
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text(texto, encoding="utf-8")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
            git(self.repo, *args)
        self.copia = crear_copia(self.repo, raiz / "copia", "corrida/be")
        self.addCleanup(lambda: retirar_copia(self.copia, borrar_rama=True))
        self.docs = raiz / "docs"
        self.docs.mkdir()

    def escribir(self, ruta, texto):
        f = self.copia.ruta / ruta
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(texto, encoding="utf-8")

    def doc(self, agente, nombre, texto):
        (self.docs / agente).mkdir(exist_ok=True)
        (self.docs / agente / nombre).write_text(texto, encoding="utf-8")

    def ctx(self, trabajaron=("ingeniero-servicios",)):
        return C.Contexto(self.copia, PERMISOS_BE, list(trabajaron), self.docs)

    def migracion(self, nombre, sql):
        self.escribir(f"supabase/migrations/{nombre}", sql)

    # ----- pruebas (U)
    def test_u2_tocar_el_backend_sin_pruebas_falla(self):
        self.assertTrue(C.pruebas_de_endpoints(self.ctx()).cumple)
        self.escribir("backend/routes/leads.js", "const router = require('express').Router();\nmodule.exports = router;\n")
        v = C.pruebas_de_endpoints(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("tester-backend",))
        self.escribir("backend/routes/leads.test.js", "test('ok', () => {});\n")
        self.assertTrue(C.pruebas_de_endpoints(self.ctx()).cumple)

    def test_u5_una_prueba_que_apunta_a_algo_real_falla_sin_mostrar_el_valor(self):
        self.escribir("backend/tests/api.test.js", "const url = 'postgres://postgres:clave@localhost:5432/pruebas';\n")
        self.assertTrue(C.pruebas_sin_datos_reales(self.ctx()).cumple)        # una base local está bien
        self.escribir("backend/tests/remoto.test.js", "const url = 'postgresql://u:secreta@db.abcdefghijklmnop.supabase.co:5432/postgres';\n")
        v = C.pruebas_sin_datos_reales(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("backend/tests/remoto.test.js", v.evidencia)
        self.assertNotIn("secreta", v.evidencia)
        self.assertNotIn("abcdefghijklmnop", v.evidencia)

    # ----- contrato (K)
    def test_k1_el_diagnostico_debe_tener_stack_endpoints_esquema_y_autenticacion(self):
        self.assertIsNone(C.diagnostico_backend(self.ctx()).cumple)
        self.doc("analista-backend", "diagnostico.md", "## Stack\nExpress\n## Endpoints\n...")
        v = C.diagnostico_backend(self.ctx(("analista-backend",)))
        self.assertFalse(v.cumple)
        self.assertIn("esquema", v.evidencia)
        self.assertIn("autenticacion", v.evidencia)
        self.doc("analista-backend", "diagnostico.md", "## Stack\n## Endpoints existentes\n## Esquema y migraciones\n## Autenticación\nJWT\n")
        self.assertTrue(C.diagnostico_backend(self.ctx(("analista-backend",))).cumple)

    FICHA_DEVOPS = ("formato: parametros-oficina\nversion: 1\npiso: devops-cloud\nproyecto: crm\nplataforma:\n  publicacion: vercel\n"
                    "  base_de_datos: supabase\n  rama_principal: main\n  herramientas:\n    node: \"20\"\nentornos:\n  produccion:\n"
                    "    url: \"https://crm.example.com\"\nrecorridos_criticos: ops/recorridos.txt\naprobacion:\n  produccion: juanse\n"
                    "secretos:\n  - VERCEL_TOKEN\n  - SUPABASE_DB_URL\n")
    FICHA_BACKEND = ("formato: parametros-oficina\nversion: 1\npiso: backend-apis\nproyecto: crm\nstack:\n  perfil: supabase-express\n"
                     "api:\n  contrato: backend/contrato.yaml\nautenticacion:\n  tipo: ninguna\n")

    def test_k5_si_no_se_toco_el_formulario_no_aplica(self):
        v = C.formulario_backend(self.ctx())
        self.assertTrue(v.cumple)
        self.assertIn("no tocó", v.evidencia)

    def test_k5_un_formulario_completo_que_coincide_con_devops_pasa(self):
        self.escribir("ops/parametros.yaml", self.FICHA_DEVOPS)
        self.escribir("ops/parametros-backend.yaml", self.FICHA_BACKEND + 'desde_devops:\n  base_de_datos: "supabase"\n  node: "20"\n')
        v = C.formulario_backend(self.ctx())
        self.assertTrue(v.cumple, v.evidencia)
        self.assertIn("coincide", v.evidencia)

    def test_k5_un_formulario_incompleto_bloquea_y_vuelve_al_ingeniero(self):
        self.escribir("ops/parametros.yaml", self.FICHA_DEVOPS)
        self.escribir("ops/parametros-backend.yaml", self.FICHA_BACKEND.replace("api:\n  contrato: backend/contrato.yaml\n", ""))
        v = C.formulario_backend(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("api.contrato", v.evidencia)
        self.assertEqual(v.responsables, ("ingeniero-servicios",))

    def test_k5_una_copia_de_devops_tocada_a_mano_bloquea_sin_mostrar_el_valor(self):
        self.escribir("ops/parametros.yaml", self.FICHA_DEVOPS)
        self.escribir("ops/parametros-backend.yaml", self.FICHA_BACKEND + "desde_devops:\n  base_de_datos: mysql-inventada\n")
        v = C.formulario_backend(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("desde_devops.base_de_datos", v.evidencia)
        self.assertNotIn("mysql-inventada", v.evidencia)

    def test_k5_con_marcadores_sin_reemplazar_bloquea(self):
        self.escribir("ops/parametros.yaml", self.FICHA_DEVOPS)
        self.escribir("ops/parametros-backend.yaml", self.FICHA_BACKEND.replace("backend/contrato.yaml", '"<<RUTA_DEL_CONTRATO>>"'))
        v = C.formulario_backend(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("marcadores", v.evidencia)

    def test_k5_sin_la_ficha_de_devops_queda_para_el_juez(self):
        self.escribir("ops/parametros-backend.yaml", self.FICHA_BACKEND)
        v = C.formulario_backend(self.ctx())
        self.assertIsNone(v.cumple)
        self.assertIn("ops/parametros.yaml", v.evidencia)

    def test_k5_esta_registrada_y_el_ingeniero_de_servicios_solo_puede_escribir_ese_archivo_de_ops(self):
        self.assertIs(C.COMPROBACIONES["K5"], C.formulario_backend)
        reales = json.loads((RAIZ_CLAUDE / "arnes" / "permisos-por-rol" / "backend-apis.json").read_text(encoding="utf-8"))
        self.assertTrue(puede_editar(reales, "ingeniero-servicios", "ops/parametros-backend.yaml"))
        self.assertFalse(puede_editar(reales, "ingeniero-servicios", "ops/parametros.yaml"))
        self.assertFalse(puede_editar(reales, "ingeniero-servicios", "ops/desplegar.sh"))
        for otro in ("analista-backend", "lider-backend", "ingeniero-persistencia"):
            self.assertFalse(puede_editar(reales, otro, "ops/parametros-backend.yaml"), otro)

    def test_k2_una_ruta_nueva_debe_estar_en_el_contrato(self):
        self.escribir("backend/routes/leads.js", "const router = require('express').Router();\nrouter.post('/leads/:id/notas', h);\n")
        v = C.endpoints_en_contrato(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("arquitecto-api",))                 # sin contrato, el responsable es el Arquitecto
        self.doc("arquitecto-api", "contrato-api.md", "# Contrato v1.1\n| POST | /api/leads/{id}/notas | 201 |\n")
        self.assertTrue(C.endpoints_en_contrato(self.ctx()).cumple)            # `:id` y `{id}` son lo mismo; el prefijo /api lo pone el montaje
        self.escribir("backend/routes/extra.js", "router.delete('/leads/:id', h);\n")
        v = C.endpoints_en_contrato(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("DELETE /leads/:id", v.evidencia)

    def test_k3_quitar_una_ruta_que_existia_falla(self):
        self.assertTrue(C.endpoints_existentes(self.ctx()).cumple)
        self.escribir("backend/routes/properties.js", "const router = require('express').Router();\nrouter.get('/', (req, res) => res.json([]));\nmodule.exports = router;\n")
        v = C.endpoints_existentes(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("GET /:id", v.evidencia)

    def test_k3_mover_una_ruta_de_lugar_sin_cambiarla_cumple(self):
        self.escribir("backend/routes/properties.js", "const router = require('express').Router();\n// reordenado\nrouter.get('/:id', (req, res) => res.json({}));\n"
                      "router.get('/', (req, res) => res.json([]));\nmodule.exports = router;\n")
        self.assertTrue(C.endpoints_existentes(self.ctx()).cumple)

    # ----- migraciones (D)
    def test_d1_una_migracion_que_borra_datos_debe_estar_anotada(self):
        self.migracion("20261118000001_tabla.sql", "create table notas (id uuid);\n-- Revertir:\n-- drop table notas;\n")
        self.assertTrue(C.migraciones_destructivas_marcadas(self.ctx()).cumple)   # el DROP comentado del bloque Revertir no cuenta
        self.migracion("20261118000002_limpieza.sql", "delete from notas where vieja;\nalter table notas drop column texto;\n-- Revertir: no se puede\n")
        v = C.migraciones_destructivas_marcadas(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("20261118000002_limpieza.sql", v.evidencia)
        self.assertIn("DELETE", v.evidencia)
        self.doc("ingeniero-persistencia", "cambios-ingeniero-persistencia.md", "- 20261118000002_limpieza.sql: BORRA datos (notas viejas).\n")
        self.assertTrue(C.migraciones_destructivas_marcadas(self.ctx()).cumple)
        self.assertEqual(sorted(C.migraciones_que_borran(self.ctx())), ["supabase/migrations/20261118000002_limpieza.sql"])

    def test_d2_cada_migracion_dice_como_revertirse(self):
        self.assertTrue(C.migraciones_reversibles(self.ctx()).cumple)
        self.migracion("20261118000001_a.sql", "create table a (id int);\n")
        self.assertFalse(C.migraciones_reversibles(self.ctx()).cumple)
        self.migracion("20261118000001_a.sql", "create table a (id int);\n-- Revertir:\n-- drop table a;\n")
        self.assertTrue(C.migraciones_reversibles(self.ctx()).cumple)
        self.migracion("20261118000002_b.sql", "create table b (id int);\n")
        self.migracion("20261118000002_b.down.sql", "drop table b;\n")             # el archivo hermano también vale
        self.assertTrue(C.migraciones_reversibles(self.ctx()).cumple)

    def test_d2_un_marcador_vacio_o_seguido_de_sql_sin_comentar_no_cuenta(self):
        self.migracion("20261118000001_a.sql", "-- Revertir:\ncreate table a (id int);\n")
        self.assertFalse(C.migraciones_reversibles(self.ctx()).cumple)

    def test_d3_editar_una_migracion_vieja_falla(self):
        self.assertTrue(C.migraciones_viejas_intactas(self.ctx()).cumple)
        self.escribir(MIGRACION_VIEJA, "create table propiedades (id uuid primary key, precio int);\n")
        v = C.migraciones_viejas_intactas(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn(MIGRACION_VIEJA, v.evidencia)

    def test_d4_toda_tabla_nueva_activa_rls(self):
        self.migracion("20261118000001_a.sql", 'create table if not exists public."notas" (id uuid);\ncreate table etiquetas (id uuid);\n'
                                                "alter table public.notas enable row level security;\n")
        v = C.rls_en_tablas_nuevas(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("etiquetas", v.evidencia)
        self.assertNotIn("notas", v.evidencia)
        self.migracion("20261118000002_b.sql", "alter table only etiquetas enable row level security;\n")
        self.assertTrue(C.rls_en_tablas_nuevas(self.ctx()).cumple)

    # ----- seguridad (V)
    def test_v3_sql_armado_con_valores_falla(self):
        self.escribir("backend/db/leads.js", "const r = await pool.query('select * from leads where id = $1', [id]);\n")
        self.assertTrue(C.sql_parametrizado(self.ctx()).cumple)
        self.escribir("backend/db/malo.js", "await pool.query(`select * from leads where email = '${email}'`);\n"
                                            "await pool.query('select * from leads where id = ' + id);\n")
        v = C.sql_parametrizado(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("backend/db/malo.js (2 línea(s))", v.evidencia)
        self.assertNotIn("email", v.evidencia)

    # ----- general (G)
    def test_g5_solo_se_aceptan_paquetes_de_la_lista_permitida(self):
        self.assertTrue(C.dependencias_backend_sin_cambios(self.ctx()).cumple)
        self.escribir("backend/package.json", '{"dependencies": {"express": "^4.19.0", "pg": "^8.11.0", "multer": "^1.4.5", "cors": "^2.8.5"}}')
        self.assertTrue(C.dependencias_backend_sin_cambios(self.ctx()).cumple)    # cors está en la lista del ingeniero que trabajó
        self.escribir("backend/package.json", '{"dependencies": {"express": "^5.0.0", "pg": "^8.11.0", "lodash": "^4.17.21"}}')
        v = C.dependencias_backend_sin_cambios(self.ctx())
        self.assertFalse(v.cumple)
        for x in ("lodash", "multer", "express"):                               # nueva sin aprobar, quitada y cambio de versión mayor
            self.assertIn(x, v.evidencia)

    def test_g5_un_paquete_permitido_a_quien_no_trabajo_no_cuenta(self):
        self.escribir("backend/package.json", '{"dependencies": {"express": "^4.19.0", "pg": "^8.11.0", "multer": "^1.4.5"}, "devDependencies": {"vitest": "^2.0.0"}}')
        self.assertFalse(C.dependencias_backend_sin_cambios(self.ctx()).cumple)
        self.assertTrue(C.dependencias_backend_sin_cambios(self.ctx(("ingeniero-servicios", "tester-backend"))).cumple)

    @unittest.skipUnless(__import__("shutil").which("node"), "Node no está instalado")
    def test_g6_la_sintaxis_se_lee_sin_ejecutar_el_codigo(self):
        self.escribir("backend/routes/bien.js", "require('fs').writeFileSync('EJECUTADO', 'x');\nmodule.exports = {};\n")
        self.assertTrue(C.sintaxis_js(self.ctx()).cumple)
        self.assertFalse((self.copia.ruta / "EJECUTADO").exists())              # `node --check` no corre el archivo
        self.escribir("backend/routes/mal.js", "function ( {\n")
        v = C.sintaxis_js(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("backend/routes/mal.js", v.evidencia)

    def test_las_rubricas_de_backend_se_corren_completas(self):
        base = RAIZ_CLAUDE / "departamentos" / "backend-apis" / "rubricas"
        r = C.comprobar((base / "revision.md").read_text(encoding="utf-8"), self.ctx())
        self.assertEqual(sorted(r), ["D1", "D2", "D3", "D4", "G1", "G2", "G3", "G4", "G5", "G6", "K1", "K2", "K3", "K5", "V1", "V3"])
        p = C.comprobar((base / "pruebas.md").read_text(encoding="utf-8"), self.ctx())
        self.assertEqual(sorted(p), ["U1", "U2", "U5"])
        self.assertTrue(all("no tiene comprobación escrita" not in x["evidencia"] for x in {**r, **p}.values()))


class Datos(unittest.TestCase):
    """A80: comprobaciones de código de las rúbricas de Datos. Los agentes escriben migraciones, reversiones y consultas de verificación; nunca las aplican."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        raiz = Path(self.tmp.name)
        self.repo = raiz / "repo"
        archivos = {
            "backend/index.js": "const express = require('express');\n",
            MIGRACION_VIEJA: "create table propiedades (id uuid primary key, zona text);\nalter table propiedades enable row level security;\n",
        }
        for r, texto in archivos.items():
            f = self.repo / r
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text(texto, encoding="utf-8")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
            git(self.repo, *args)
        self.copia = crear_copia(self.repo, raiz / "copia", "corrida/datos")
        self.addCleanup(lambda: retirar_copia(self.copia, borrar_rama=True))
        self.docs = raiz / "docs"
        self.docs.mkdir()
        self.permisos = cargar_permisos("datos-sql")

    def escribir(self, ruta, texto):
        f = self.copia.ruta / ruta
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(texto, encoding="utf-8")

    def doc(self, agente, nombre, texto):
        (self.docs / agente).mkdir(exist_ok=True)
        (self.docs / agente / nombre).write_text(texto, encoding="utf-8")

    def ctx(self, trabajaron=("ingeniero-migracion-datos",)):
        return C.Contexto(self.copia, self.permisos, list(trabajaron), self.docs)

    def migracion(self, nombre, sql):
        self.escribir(f"supabase/migrations/{nombre}", sql)

    def test_y1_el_diagnostico_debe_tener_motor_tablas_relaciones_y_problemas(self):
        self.assertIsNone(C.diagnostico_datos(self.ctx()).cumple)
        self.assertFalse(C.diagnostico_datos(self.ctx(("analista-datos",))).cumple)       # trabajó y no dejó el documento
        self.doc("analista-datos", "diagnostico-datos.md", "## Motor\nPostgreSQL\n## Tablas y tamaños\n...")
        v = C.diagnostico_datos(self.ctx(("analista-datos",)))
        self.assertFalse(v.cumple)
        self.assertIn("relaciones", v.evidencia)
        self.assertIn("problemas", v.evidencia)
        self.doc("analista-datos", "diagnostico-datos.md", "## Motor\n## Tablas\n## Relaciones\n## Problemas por impacto\nduplicados\n")
        self.assertTrue(C.diagnostico_datos(self.ctx(("analista-datos",))).cumple)

    def test_i1_i2_cada_migracion_se_revierte_y_las_viejas_no_se_tocan(self):
        self.migracion("20261119000001_zona.sql", "alter table propiedades add column barrio text;\n")
        self.assertFalse(C.migraciones_reversibles(self.ctx()).cumple)
        self.escribir("supabase/migrations/20261119000001_zona.down.sql", "alter table propiedades drop column barrio;\n")
        self.assertTrue(C.migraciones_reversibles(self.ctx()).cumple)
        self.assertTrue(C.migraciones_viejas_intactas(self.ctx()).cumple)
        self.escribir(MIGRACION_VIEJA, "-- editada\n")
        self.assertFalse(C.migraciones_viejas_intactas(self.ctx()).cumple)

    def test_i3_las_migraciones_nuevas_traen_conteos_antes_y_despues(self):
        self.assertTrue(C.conteos_antes_y_despues(self.ctx()).cumple)                    # sin migraciones nuevas no hay nada que contar
        self.migracion("20261119000001_zona.sql", "alter table propiedades add column barrio text;\n-- Revertir: alter table propiedades drop column barrio;\n")
        v = C.conteos_antes_y_despues(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("ingeniero-migracion-datos",))
        self.escribir("supabase/verificacion/zona.sql", "select 1;\n")
        v = C.conteos_antes_y_despues(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("no cuentan filas", v.evidencia)
        self.escribir("supabase/verificacion/zona.sql", "select count(*) from propiedades;\n")
        self.assertTrue(C.conteos_antes_y_despues(self.ctx()).cumple)

    def test_i5_lo_que_borra_o_cambia_datos_debe_estar_anotado_para_la_puerta(self):
        self.migracion("20261119000001_limpieza.sql", "delete from propiedades where zona is null;\n-- Revertir: no se puede\n")
        v = C.datos_destructivos_marcados(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("20261119000001_limpieza.sql", v.evidencia)
        self.doc("ingeniero-migracion-datos", "cambios-ingeniero-migracion-datos.md", "## 20261119000001_limpieza.sql\nBorra propiedades sin zona.\n")
        self.assertTrue(C.datos_destructivos_marcados(self.ctx()).cumple)

    def test_i6_ningun_delete_ni_update_va_sin_where(self):
        self.migracion("20261119000001_a.sql", "update propiedades set zona = 'centro';\n-- Revertir: nada\n")
        v = C.cambios_con_filtro(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("20261119000001_a.sql", v.evidencia)
        self.migracion("20261119000001_a.sql", "update propiedades set zona = 'centro' where zona is null;\n-- Revertir: nada\n")
        self.assertTrue(C.cambios_con_filtro(self.ctx()).cumple)
        self.migracion("20261119000002_b.sql", "delete from propiedades;\n-- Revertir: nada\n")
        self.assertFalse(C.cambios_con_filtro(self.ctx()).cumple)

    def test_i6_lo_comentado_y_el_upsert_no_cuentan(self):
        self.migracion("20261119000001_a.sql", "-- delete from propiedades;\n/* update propiedades set zona = 'x'; */\n"
                       "insert into propiedades (id) values (1) on conflict (id) do update set zona = 'y' where propiedades.zona is null;\n"
                       "insert into propiedades (id, zona) values (2, 'z') on conflict (id) do update set zona = excluded.zona;\n")
        self.assertTrue(C.cambios_con_filtro(self.ctx()).cumple)

    def test_j2_una_conexion_real_falla_sin_mostrar_el_valor(self):
        self.escribir("supabase/verificacion/local.sql", "-- postgres://postgres:clave@localhost:5432/pruebas\nselect count(*) from propiedades;\n")
        self.assertTrue(C.sin_conexiones_reales(self.ctx()).cumple)                       # una base local está bien
        self.escribir("supabase/verificacion/remoto.sql", "-- postgresql://u:secreta@db.abcdefghijklmnop.supabase.co:5432/postgres\n")
        v = C.sin_conexiones_reales(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("supabase/verificacion/remoto.sql", v.evidencia)
        self.assertNotIn("secreta", v.evidencia)
        self.assertNotIn("abcdefghijklmnop", v.evidencia)

    def test_j3_y_z1_rls_en_tablas_nuevas_y_cada_cambio_en_su_ruta(self):
        self.migracion("20261119000001_notas.sql", "create table notas (id uuid primary key);\n")
        self.assertFalse(C.rls_en_tablas_nuevas(self.ctx()).cumple)
        self.migracion("20261119000001_notas.sql", "create table notas (id uuid primary key);\nalter table notas enable row level security;\n")
        self.assertTrue(C.rls_en_tablas_nuevas(self.ctx()).cumple)
        self.assertTrue(C.rutas_del_dueno(self.ctx()).cumple)                              # migraciones: del Ingeniero
        self.escribir("backend/routes/notas.js", "module.exports = {};\n")                 # el código de la aplicación no es de Datos
        v = C.rutas_del_dueno(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("backend/routes/notas.js", v.evidencia)

    def test_i1_no_se_puede_a_secas_no_basta_hay_que_decir_como_volver_con_el_respaldo(self):
        self.migracion("20261119000001_limpieza.sql", "delete from propiedades where zona is null;\n-- Revertir: no se puede\n")
        v = C.reversion_datos(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("ingeniero-migracion-datos",))
        self.migracion("20261119000001_limpieza.sql", "delete from propiedades where zona is null;\n-- Revertir: no se puede con SQL;\n"
                       "-- restaurar la tabla propiedades desde el respaldo del paso 1 del guion\n")
        self.assertTrue(C.reversion_datos(self.ctx()).cumple)
        self.migracion("20261119000002_zona.sql", "alter table propiedades add column barrio text;\n")     # sin reversión: falla como D2
        self.assertFalse(C.reversion_datos(self.ctx()).cumple)
        self.escribir("supabase/migrations/20261119000002_zona.down.sql", "alter table propiedades drop column barrio;\n")
        self.assertTrue(C.reversion_datos(self.ctx()).cumple)

    def test_i3_cada_tabla_que_ya_existia_y_se_toca_tiene_su_conteo(self):
        self.migracion("20261119000001_a.sql", "create table notas (id uuid primary key);\nalter table notas enable row level security;\n"
                       "update public.propiedades set zona = 'centro' where zona is null;\ndelete from historial where viejo;\n-- Revertir: respaldo\n")
        self.escribir("supabase/verificacion/conteos.sql", "select count(*) from propiedades;\n")
        v = C.conteos_antes_y_despues(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("historial", v.evidencia)
        self.assertNotIn("notas", v.evidencia)                                                # la tabla nueva no tiene «antes»
        self.escribir("supabase/verificacion/conteos.sql", "select count(*) from public.propiedades;\nselect count(*) from historial;\n")
        self.assertTrue(C.conteos_antes_y_despues(self.ctx()).cumple)
        self.escribir("supabase/verificacion/conteos.sql", "select count(*) from propiedades;\n-- select count(*) from historial;\n")
        self.assertFalse(C.conteos_antes_y_despues(self.ctx()).cumple)                       # un conteo comentado no cuenta

    def test_cada_responsable_de_las_rubricas_de_datos_tiene_a_donde_volver(self):
        """Un hallazgo cuyo responsable no está en `corrige.vuelve` cae en `por_defecto`: lo corregiría otro agente (pasaba con el diagnóstico, Y1)."""
        import json
        grafo = json.loads((RAIZ_CLAUDE / "arnes" / "grafo" / "datos-sql.json").read_text(encoding="utf-8"))
        for paso in (p for p in grafo["pasos"] if p.get("corrige")):
            rubrica = RAIZ_CLAUDE / "departamentos" / "datos-sql" / "rubricas" / f"{paso['id']}.md"
            responsables = {c["responsable"] for c in C.criterios_de_rubrica(rubrica.read_text(encoding="utf-8")).values()}
            self.assertLessEqual(responsables, set(paso["corrige"]["vuelve"]), paso["id"])

    def test_las_rubricas_de_datos_se_corren_completas(self):
        base = RAIZ_CLAUDE / "departamentos" / "datos-sql" / "rubricas"
        copia = C.comprobar((base / "revision-copia.md").read_text(encoding="utf-8"), self.ctx())
        self.assertEqual(sorted(copia), ["I1", "I2", "I3", "I5", "I6", "J1", "J2", "J3", "Y1", "Z1", "Z2", "Z3", "Z4"])
        final = C.comprobar((base / "revision-final.md").read_text(encoding="utf-8"), self.ctx())
        self.assertEqual(sorted(final), ["I1", "I2", "I3", "I5", "I6", "J1", "J2", "J3", "Z1", "Z2", "Z4"])
        self.assertTrue(all("no tiene comprobación escrita" not in x["evidencia"] for x in {**copia, **final}.values()))


PERMISOS_DEVOPS = {"agentes": {
    "ingeniero-plataforma": {"herramientas": ["leer-archivo", "editar-codigo"],
                             "rutas": {"incluye": [".github/workflows/**", "ops/**", "vercel.json", ".env.example", ".gitignore"], "excluye": []}},
    "lider-devops": {"herramientas": ["leer-archivo", "escribir-documento"]}}}
FLUJO_BUENO = """name: ci
on:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  probar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./.github/acciones/local
      - run: npm ci && npm test
"""


class DevOps(Base):
    """A98: comprobaciones de código de la rúbrica `revision` del piso devops-cloud."""

    def setUp(self):
        super().setUp()
        self.escribir(".gitignore", "node_modules\n.env\n")
        git(self.copia.ruta, "add", "-A")
        git(self.copia.ruta, "commit", "-q", "-m", "gitignore")

    def ctx(self, trabajaron=("ingeniero-plataforma",), pruebas=None):
        return C.Contexto(self.copia, PERMISOS_DEVOPS, list(trabajaron), self.docs, pruebas)

    def test_un_env_real_falla_y_el_ejemplo_no(self):
        self.escribir(".env.example", "API_URL=\n")
        self.assertTrue(C.env_ignorado(self.ctx()).cumple)
        self.escribir(".env.production", "API_URL=https://x\n")
        v = C.env_ignorado(self.ctx())
        self.assertFalse(v.cumple)
        self.assertNotIn("https://x", v.evidencia)

    def test_sin_env_en_gitignore_falla(self):
        self.escribir(".gitignore", "node_modules\n")
        self.assertFalse(C.env_ignorado(self.ctx()).cumple)

    def test_cada_variable_del_codigo_esta_en_el_ejemplo(self):
        self.escribir("src/api.ts", "const u = import.meta.env.VITE_API_URL; const m = import.meta.env.MODE;\n")
        self.escribir("api/x.js", "const k = process.env.SUPABASE_SERVICE_ROLE_KEY; const n = process.env['RESEND_KEY'];\n")
        v = C.env_example_completo(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("no hay `.env.example`", v.evidencia)
        self.escribir(".env.example", "VITE_API_URL=\nSUPABASE_SERVICE_ROLE_KEY=\n")
        v = C.env_example_completo(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("RESEND_KEY", v.evidencia)
        self.assertNotIn("MODE", v.evidencia)                          # la pone Vite: no se pide
        self.escribir(".env.example", "VITE_API_URL=http://localhost:3000\nSUPABASE_SERVICE_ROLE_KEY=<tu-llave>\nRESEND_KEY=  # para el correo\n")
        self.assertTrue(C.env_example_completo(self.ctx()).cumple)

    def test_un_valor_que_parece_real_falla_sin_mostrarse(self):
        self.escribir(".env.example", "RESEND_KEY=re_9f8a7b6c5d4e3f2a1b0c\nPUERTO=3000\nACTIVO=true\n")
        v = C.env_example_completo(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("RESEND_KEY", v.evidencia)
        self.assertNotIn("re_9f8a", v.evidencia)
        self.assertNotIn("PUERTO", v.evidencia)

    def test_sin_variables_ni_ejemplo_cumple(self):
        self.assertTrue(C.env_example_completo(self.ctx()).cumple)

    def test_un_flujo_bien_hecho_pasa_las_tres_comprobaciones(self):
        self.escribir(".github/workflows/ci.yml", FLUJO_BUENO)
        self.escribir("vercel.json", '{"framework": "vite"}\n')
        for fn in (C.configuracion_legible, C.flujos_con_permisos, C.acciones_con_version):
            self.assertTrue(fn(self.ctx()).cumple, fn.__name__)

    def test_json_roto_tabulaciones_o_sin_jobs_fallan(self):
        self.escribir("vercel.json", '{"framework": }\n')
        self.assertIn("vercel.json", C.configuracion_legible(self.ctx()).evidencia)
        self.escribir("vercel.json", "{}\n")
        self.escribir(".github/workflows/ci.yml", "on: push\nsteps:\n\t- run: x\n")
        v = C.configuracion_legible(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("tabulaciones", v.evidencia)
        self.assertIn("jobs", v.evidencia)

    def test_flujo_sin_permisos_o_con_write_all_falla(self):
        self.escribir(".github/workflows/ci.yml", FLUJO_BUENO.replace("permissions:\n  contents: read\n", ""))
        self.assertFalse(C.flujos_con_permisos(self.ctx()).cumple)
        self.escribir(".github/workflows/ci.yml", FLUJO_BUENO.replace("permissions:\n  contents: read\n", "permissions: write-all\n"))
        self.assertIn("write-all", C.flujos_con_permisos(self.ctx()).evidencia)

    def test_acciones_en_una_rama_o_sin_version_fallan(self):
        self.escribir(".github/workflows/ci.yml", FLUJO_BUENO.replace("actions/checkout@v4", "actions/checkout@main") + "      - uses: actions/setup-node\n")
        v = C.acciones_con_version(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("checkout@main", v.evidencia)
        self.assertIn("setup-node", v.evidencia)

    def test_sin_flujos_tocados_no_hay_nada_que_fallar(self):
        for fn in (C.configuracion_legible, C.flujos_con_permisos, C.acciones_con_version):
            self.assertTrue(fn(self.ctx()).cumple, fn.__name__)

    def test_el_plan_necesita_sus_cinco_secciones(self):
        self.assertFalse(C.plan_con_secciones(self.ctx()).cumple)
        (self.docs / "lider-devops").mkdir()
        plan = self.docs / "lider-devops" / "plan-despliegue.md"
        plan.write_text("# Plan\n## Migraciones\n## Pruebas\n## Producción\n", encoding="utf-8")
        v = C.plan_con_secciones(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("vuelta atras", v.evidencia)
        self.assertEqual(v.responsables, ("lider-devops",))
        plan.write_text("# Plan\n## Migraciones\n## Pruebas\n## Vuelta atrás\n## Producción\n## Riesgos\n", encoding="utf-8")
        self.assertTrue(C.plan_con_secciones(self.ctx()).cumple)

    def test_el_ingeniero_solo_toca_sus_rutas(self):
        self.escribir(".github/workflows/ci.yml", FLUJO_BUENO)
        self.escribir(".env.example", "A=\n")
        self.assertTrue(C.rutas_del_dueno(self.ctx()).cumple)
        self.escribir("package.json", "{}\n")
        self.assertIn("package.json", C.rutas_del_dueno(self.ctx()).evidencia)

    def test_la_rubrica_real_corre_completa_sin_huecos(self):
        texto = (RAIZ_CLAUDE / "departamentos" / "devops-cloud" / "rubricas" / "revision.md").read_text(encoding="utf-8")
        r = C.comprobar(texto, self.ctx())
        self.assertEqual(sorted(r), ["CF1", "CF2", "CF3", "CF4", "CF5", "CF6", "GD1", "GD2", "OP1", "OP2", "OP3", "OP4", "OP5", "PD1"])
        self.assertTrue(all("no tiene comprobación escrita" not in x["evidencia"] for x in r.values()))
        self.assertEqual((r["PD1"]["responsable"], r["CF3"]["gravedad"], r["CF6"]["gravedad"]), ("lider-devops", "bloquea", "importante"))
        self.assertEqual((r["OP1"]["gravedad"], r["OP3"]["gravedad"], r["OP4"]["responsable"]), ("bloquea", "importante", "ingeniero-plataforma"))


KIT = RAIZ_CLAUDE / "departamentos" / "devops-cloud" / "plantillas"
RELLENO = {"RAMA_PRINCIPAL": "main", "DIAS_RESPALDO": "14", "MINUTOS_MAXIMOS": "10", "INTENTOS": "2", "CRON_VIGILANCIA": "*/15 * * * *",
           "COMANDO_INSTALAR": "npm ci", "COMANDO_COMPILAR": "npm run build", "COMANDO_PRUEBAS": "npm test", "CODIGO": "200",
           "RUTA_CRITICA": "/precios", "URL_PRODUCCION": "https://crm.example.com", "URL_PRUEBAS": "https://pruebas.example.com"}


class KitDeOperacion(Base):
    """A101: comprobaciones del kit de operación sobre las plantillas reales del piso."""

    def setUp(self):
        super().setUp()
        self.escribir(".gitignore", "node_modules\n.env\n")
        git(self.copia.ruta, "add", "-A")
        git(self.copia.ruta, "commit", "-q", "-m", "gitignore")

    ctx = DevOps.ctx

    def poner_kit(self, rellenar=True):
        archivos = [f for f in KIT.rglob("*") if f.is_file() and f.name != "LEEME.md"]
        self.assertGreaterEqual(len(archivos), 9)
        for f in archivos:
            texto = f.read_text(encoding="utf-8")
            if rellenar:
                texto = C.MARCADOR.sub(lambda m: RELLENO.get(m.group(0)[2:-2], "relleno"), texto)
            destino = self.copia.ruta / f.relative_to(KIT)
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_bytes(texto.encode("utf-8"))      # con LF, como lo entrega el lanzador (`write_text` en Windows pondría CRLF)

    def cambiar(self, ruta, antes, despues):
        f = self.copia.ruta / ruta
        texto = f.read_text(encoding="utf-8")
        self.assertIn(antes, texto)
        f.write_text(texto.replace(antes, despues), encoding="utf-8")

    def test_el_kit_relleno_pasa_todas_sus_comprobaciones(self):
        self.poner_kit()
        for fn in (C.produccion_con_ensayo, C.produccion_verificada_y_reversible, C.una_alerta_por_problema, C.parametros_completos,
                   C.scripts_con_ensayo, C.configuracion_legible, C.flujos_con_permisos, C.acciones_con_version, C.rutas_del_dueno, C.secretos):
            v = fn(self.ctx())
            self.assertTrue(v.cumple, f"{fn.__name__}: {v.evidencia}")
        self.assertIn("1 trabajo(s)", C.produccion_con_ensayo(self.ctx()).evidencia)   # solo `produccion` publica allí

    def test_el_kit_sin_rellenar_falla_por_sus_marcadores(self):
        self.poner_kit(rellenar=False)
        v = C.parametros_completos(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("ops/parametros.yaml", v.evidencia)
        self.assertIn("publicar.yml", v.evidencia)

    def test_sin_parametros_o_con_claves_de_menos_falla(self):
        self.poner_kit()
        self.cambiar("ops/parametros.yaml", "vuelta_atras:", "volver:")              # opcional (A104): falta, pero tiene valor por defecto
        self.assertTrue(C.parametros_completos(self.ctx()).cumple)
        self.cambiar("ops/parametros.yaml", "aprobacion:", "aprobado:")
        self.assertIn("aprobacion.produccion", C.parametros_completos(self.ctx()).evidencia)
        (self.copia.ruta / "ops" / "parametros.yaml").unlink()
        self.assertIn("falta `ops/parametros.yaml`", C.parametros_completos(self.ctx()).evidencia)

    def test_produccion_sin_aprobacion_o_sin_ensayo_falla(self):
        self.poner_kit()
        self.cambiar(".github/workflows/publicar.yml", "    environment: produccion   #", "    #")
        self.assertIn("entorno `produccion`", C.produccion_con_ensayo(self.ctx()).evidencia)
        self.poner_kit()
        self.cambiar(".github/workflows/publicar.yml", "    needs: ensayo\n", "    needs: [pruebas]\n")
        v = C.produccion_con_ensayo(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("ensayo", v.evidencia)

    def test_el_ensayo_cuenta_aunque_este_varios_trabajos_atras(self):
        self.poner_kit()
        self.cambiar(".github/workflows/publicar.yml", "    needs: ensayo\n", "    needs:\n      - entorno-pruebas\n      - ensayo\n")
        self.assertTrue(C.produccion_con_ensayo(self.ctx()).cumple)

    def test_produccion_sin_vuelta_atras_automatica_falla(self):
        self.poner_kit()
        self.cambiar(".github/workflows/publicar.yml", "if: failure() && steps.verificar.outcome == 'failure'", "if: steps.verificar.outcome == 'failure'")
        v = C.produccion_verificada_y_reversible(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("vuelve atrás", v.evidencia)

    def test_un_vercel_prod_a_mano_tambien_se_revisa(self):
        self.escribir(".github/workflows/rapido.yml", FLUJO_BUENO + "      - run: npx vercel@39 deploy --prod --token x\n")
        self.assertFalse(C.produccion_con_ensayo(self.ctx()).cumple)
        self.assertFalse(C.produccion_verificada_y_reversible(self.ctx()).cumple)

    def test_volver_atras_a_mano_no_cuenta_como_publicar(self):
        self.escribir(".github/workflows/volver-atras.yml", (KIT / ".github" / "workflows" / "volver-atras.yml").read_text(encoding="utf-8"))
        self.assertIn("ningún flujo tocado publica", C.produccion_con_ensayo(self.ctx()).evidencia)

    def test_vigilancia_que_se_pisa_o_abre_un_issue_por_revision_falla(self):
        self.poner_kit()
        self.cambiar(".github/workflows/vigilar.yml", "concurrency:", "# concurrency:")
        self.assertIn("concurrency", C.una_alerta_por_problema(self.ctx()).evidencia)
        self.poner_kit()
        self.cambiar("ops/alertar.sh", "gh issue list", "gh issue view")
        self.assertIn("ops/alertar.sh", C.una_alerta_por_problema(self.ctx()).evidencia)

    def test_un_script_sin_freno_o_sin_ensayo_falla(self):
        self.escribir("ops/migrar.sh", "#!/usr/bin/env bash\nnpx supabase db push\n")
        v = C.scripts_con_ensayo(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("set -euo pipefail", v.evidencia)
        self.assertIn("--ensayo", v.evidencia)
        (self.copia.ruta / "ops" / "migrar.sh").write_bytes(b"#!/usr/bin/env bash\r\nset -euo pipefail\r\n# --ensayo\r\n")
        git(self.copia.ruta, "config", "core.autocrlf", "false")          # así Git lo guardaría con CRLF
        v = C.scripts_con_ensayo(self.ctx())
        self.assertEqual(v.evidencia, "ops/migrar.sh: termina sus líneas con CRLF (bash en Linux no lo corre)")
        git(self.copia.ruta, "config", "core.autocrlf", "true")           # Git lo pasa a LF al hacer el commit
        self.assertTrue(C.scripts_con_ensayo(self.ctx()).cumple)

    def test_un_heredoc_no_cuenta_como_marcador(self):
        self.assertIsNone(C.MARCADOR.search("cat <<EOF >> salida.md\nhola\nEOF\n"))
        self.assertIsNotNone(C.MARCADOR.search('url: "<<URL_PRODUCCION>>"'))

    def test_un_script_que_no_se_puede_leer_falla_si_hay_bash(self):
        if not C.shutil.which("bash") or C._bash_dice_error("if true; then echo x\n") is None:
            self.skipTest("no hay un bash que revise la sintaxis")
        self.escribir("ops/roto.sh", "#!/usr/bin/env bash\nset -euo pipefail\n# --ensayo\nif true; then echo x\n")
        self.assertIn("bash dice", C.scripts_con_ensayo(self.ctx()).evidencia)


if __name__ == "__main__":
    unittest.main()
