"""Pruebas de los permisos por rol (catálogo de herramientas y rutas de Frontend)."""
import copy
import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from perfil import cargar_perfiles  # noqa: E402
from permisos import (PermisoInvalido, cargar_catalogo, cargar_permisos, coincide, herramientas_de,  # noqa: E402
                      puede_editar, puede_instalar, validar_permisos)
from trazas import RAIZ_CLAUDE  # noqa: E402


class PermisosFrontend(unittest.TestCase):
    def setUp(self):
        self.permisos = cargar_permisos("frontend-ux")
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "frontend-ux" / "agentes")
        self.catalogo = cargar_catalogo()

    def test_los_permisos_reales_cumplen_las_reglas(self):
        validar_permisos(self.permisos, self.perfiles, self.catalogo)

    def test_los_siete_agentes_tienen_permisos(self):
        self.assertEqual(set(self.permisos["agentes"]), set(self.perfiles))

    def test_los_patrones_de_rutas(self):
        self.assertTrue(coincide("src/App.tsx", ["src/**/*.tsx"]))
        self.assertTrue(coincide("src/a/b/C.tsx", ["src/**/*.tsx"]))
        self.assertTrue(coincide("src/components/Boton.test.tsx", ["**/*.test.tsx"]))
        self.assertFalse(coincide("src/App.ts", ["src/**/*.tsx"]))
        self.assertFalse(coincide("otra/App.tsx", ["src/**/*.tsx"]))

    def test_los_archivos_ocultos_no_pierden_el_punto(self):
        # regresión: lstrip("./") convertía ".env" en "env" y la regla de nunca tocar .env no lo veía
        self.assertTrue(coincide(".env", [".env"]))
        self.assertTrue(coincide(".git/config", [".git/**"]))
        self.assertTrue(coincide("src/.env.local", ["**/.env.*"]))
        self.assertTrue(coincide("./src/App.tsx", ["src/**/*.tsx"]))
        self.assertFalse(puede_editar(self.permisos, "ingeniero-componentes", ".env"))

    def test_cada_ingeniero_edita_solo_lo_suyo(self):
        p = self.permisos
        self.assertTrue(puede_editar(p, "ingeniero-componentes", "src/components/Boton.tsx"))
        self.assertTrue(puede_editar(p, "ingeniero-componentes", "src/pages/Inicio.tsx"))
        self.assertFalse(puede_editar(p, "ingeniero-componentes", "src/stores/authStore.ts"))
        self.assertFalse(puede_editar(p, "ingeniero-componentes", "src/contexts/Sesion.tsx"))  # es de estado y datos
        self.assertTrue(puede_editar(p, "ingeniero-estado-datos", "src/stores/authStore.ts"))
        self.assertTrue(puede_editar(p, "ingeniero-estado-datos", "src/blog/postService.ts"))
        self.assertFalse(puede_editar(p, "ingeniero-estado-datos", "src/components/Boton.tsx"))

    def test_el_tester_solo_toca_pruebas(self):
        p = self.permisos
        self.assertTrue(puede_editar(p, "tester-frontend", "src/components/Boton.test.tsx"))
        self.assertTrue(puede_editar(p, "tester-frontend", "vitest.config.ts"))
        self.assertFalse(puede_editar(p, "tester-frontend", "src/components/Boton.tsx"))
        self.assertFalse(puede_editar(p, "ingeniero-componentes", "src/components/Boton.test.tsx"))

    def test_los_que_revisan_y_coordinan_no_editan_nada(self):
        for a in ("lider-frontend", "analista-interfaz", "disenador-ux-ui", "revisor-calidad"):
            self.assertFalse(puede_editar(self.permisos, a, "src/App.tsx"), a)

    def test_nadie_toca_env_ni_git(self):
        for a in self.permisos["agentes"]:
            self.assertFalse(puede_editar(self.permisos, a, ".env"), a)
            self.assertFalse(puede_editar(self.permisos, a, "src/.env.local"), a)

    def test_solo_el_tester_corre_pruebas_y_el_revisor_compila(self):
        corren = [a for a in self.permisos["agentes"] if "correr-pruebas" in herramientas_de(self.permisos, a)]
        self.assertEqual(corren, ["tester-frontend"])
        self.assertIn("compilar", herramientas_de(self.permisos, "revisor-calidad"))
        self.assertNotIn("editar-codigo", herramientas_de(self.permisos, "revisor-calidad"))

    def test_paquetes_permitidos(self):
        p = self.permisos
        self.assertTrue(puede_instalar(p, "ingeniero-componentes", "zustand"))
        self.assertFalse(puede_instalar(p, "ingeniero-componentes", "lodash"))  # pide aprobación de Juanse
        self.assertTrue(puede_instalar(p, "tester-frontend", "vitest"))
        self.assertFalse(puede_instalar(p, "tester-frontend", "react"))
        self.assertFalse(puede_instalar(p, "revisor-calidad", "zustand"))

    def test_las_reglas_detectan_permisos_mal_dados(self):
        malos = []
        p = copy.deepcopy(self.permisos); p["agentes"]["ingeniero-componentes"]["herramientas"].append("correr-pruebas"); malos.append(p)
        p = copy.deepcopy(self.permisos); p["agentes"]["revisor-calidad"]["herramientas"].append("editar-codigo"); malos.append(p)
        p = copy.deepcopy(self.permisos); p["agentes"]["lider-frontend"]["herramientas"].append("borrar-todo"); malos.append(p)
        p = copy.deepcopy(self.permisos); p["agentes"]["analista-interfaz"]["herramientas"].append("guardar-cambios"); malos.append(p)
        p = copy.deepcopy(self.permisos); p["agentes"]["ingeniero-estado-datos"]["rutas"]["incluye"].append("src/components/**"); malos.append(p)
        p = copy.deepcopy(self.permisos); del p["agentes"]["tester-frontend"]; malos.append(p)
        for i, m in enumerate(malos):
            with self.assertRaises(PermisoInvalido, msg=f"caso {i}"):
                validar_permisos(m, self.perfiles, self.catalogo)


class PermisosAIEngineering(unittest.TestCase):
    """La fábrica de agentes (A39): cada uno edita solo sus rutas y quien escribe no verifica."""

    def setUp(self):
        self.permisos = cargar_permisos("ai-engineering")
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes")

    def test_los_permisos_reales_cumplen_las_reglas(self):
        validar_permisos(self.permisos, self.perfiles, cargar_catalogo())

    def test_doce_agentes(self):
        self.assertEqual(len(self.perfiles), 12)
        self.assertEqual(set(self.permisos["agentes"]), set(self.perfiles))

    def test_cada_constructor_edita_lo_suyo(self):
        p = self.permisos
        self.assertTrue(puede_editar(p, "ingeniero-memoria-rag", "3-claude/rag/indexador.py"))
        self.assertFalse(puede_editar(p, "ingeniero-memoria-rag", "3-claude/rag/evals/golden-biblioteca-oficina.json"))
        self.assertTrue(puede_editar(p, "evaluador-ia", "3-claude/rag/evals/golden-biblioteca-oficina.json"))
        self.assertTrue(puede_editar(p, "evaluador-ia", "3-claude/rag/pruebas/test_rag.py"))
        self.assertTrue(puede_editar(p, "ingeniero-orquestacion", "3-claude/arnes/grafo/frontend-ux.json"))
        self.assertFalse(puede_editar(p, "ingeniero-orquestacion", "3-claude/arnes/motor/trazas.py"))
        self.assertTrue(puede_editar(p, "ingeniero-trazas-mejora", "3-claude/arnes/motor/trazas.py"))
        self.assertTrue(puede_editar(p, "ingeniero-prompts", "3-claude/departamentos/frontend-ux/agentes/tester-frontend.md"))
        self.assertTrue(puede_editar(p, "arquitecto-soluciones-ia", "Documentación/RAG/decisiones-rag/x.md"))
        self.assertFalse(puede_editar(p, "arquitecto-soluciones-ia", "3-claude/rag/indexador.py"))

    def test_los_que_revisan_y_coordinan_no_editan(self):
        for a in ("lider-ai-engineering", "analista-ia", "revisor-seguridad-costos-ia"):
            self.assertFalse(puede_editar(self.permisos, a, "3-claude/rag/indexador.py"), a)

    def test_solo_el_evaluador_corre_pruebas(self):
        corren = [a for a in self.permisos["agentes"] if "correr-pruebas-python" in herramientas_de(self.permisos, a)]
        self.assertEqual(corren, ["evaluador-ia"])

    def test_todos_consultan_la_biblioteca(self):
        self.assertTrue(all("buscar-conocimiento" in herramientas_de(self.permisos, a) for a in self.permisos["agentes"]))


class PermisosBackend(unittest.TestCase):
    """A76: Node + Express sobre Supabase, con la forma de hellominus.com (`backend/` o `server/`, migraciones en `supabase/migrations/`)."""

    def setUp(self):
        self.permisos = cargar_permisos("backend-apis")
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "backend-apis" / "agentes")

    def test_los_permisos_reales_cumplen_las_reglas(self):
        validar_permisos(self.permisos, self.perfiles)

    def test_los_ocho_agentes_tienen_permisos(self):
        self.assertEqual(set(self.permisos["agentes"]), set(self.perfiles))
        self.assertEqual(len(self.perfiles), 8)

    def test_cada_ingeniero_edita_solo_lo_suyo(self):
        p = self.permisos
        dueno = {"backend/routes/leads.js": "ingeniero-servicios", "server/middleware/auth.js": "ingeniero-servicios",
                 "supabase/migrations/20261118000001_notas.sql": "ingeniero-persistencia", "backend/repositories/leads.js": "ingeniero-persistencia",
                 "backend/integrations/email.js": "ingeniero-integraciones", "backend/webhooks/pagos.js": "ingeniero-integraciones",
                 "backend/routes/leads.test.js": "tester-backend", "supabase/tests/rls.sql": "tester-backend"}
        for ruta, quien in dueno.items():
            self.assertEqual([a for a in p["agentes"] if puede_editar(p, a, ruta)], [quien], ruta)

    def test_nadie_edita_lo_que_no_es_codigo_de_un_dueno(self):
        for ruta in ("backend/.env", "backend/package.json", "backend/uploads/foto.png", "supabase/config.toml", ".env"):
            self.assertEqual([a for a in self.permisos["agentes"] if puede_editar(self.permisos, a, ruta)], [], ruta)

    def test_los_que_revisan_coordinan_o_disenan_no_editan(self):
        for a in ("lider-backend", "analista-backend", "arquitecto-api", "revisor-seguridad-rendimiento"):
            self.assertFalse(set(herramientas_de(self.permisos, a)) & {"editar-codigo", "editar-pruebas", "guardar-cambios"}, a)

    def test_solo_el_tester_corre_pruebas(self):
        corren = [a for a in self.permisos["agentes"] if "correr-pruebas-backend" in herramientas_de(self.permisos, a)]
        self.assertEqual(corren, ["tester-backend"])

    def test_nadie_tiene_con_que_aplicar_una_migracion(self):
        catalogo = cargar_catalogo()
        comandos = [c for a in self.permisos["agentes"] for h in herramientas_de(self.permisos, a) for c in catalogo[h].get("comandos", [])]
        for prohibido in ("supabase", "psql", "db push", "db reset", "migrate"):
            self.assertFalse([c for c in comandos if prohibido in c], prohibido)

    def test_paquetes_del_stack(self):
        self.assertTrue(puede_instalar(self.permisos, "ingeniero-servicios", "express"))
        self.assertTrue(puede_instalar(self.permisos, "ingeniero-persistencia", "pg"))
        self.assertTrue(puede_instalar(self.permisos, "tester-backend", "supertest"))
        self.assertFalse(puede_instalar(self.permisos, "ingeniero-servicios", "pg"))      # cada uno lo de su especialidad
        self.assertFalse(puede_instalar(self.permisos, "ingeniero-servicios", "lodash"))  # fuera de la lista: pide aprobación

    def test_cada_ficha_lista_exactamente_las_herramientas_de_su_permiso(self):
        """La línea «Herramientas del arnés» de la ficha no se puede desfasar del permiso: el agente lee la ficha, el arnés aplica el permiso."""
        catalogo = cargar_catalogo()
        for agente, perfil in self.perfiles.items():
            texto = perfil.ruta.read_text(encoding="utf-8")
            m = re.search(r"^- \*\*Herramientas del arnés:\*\* (.+?) \(ver `3-claude/arnes/permisos-por-rol/backend-apis\.json`\)\.$", texto, re.M)
            self.assertIsNotNone(m, f"{agente}: falta la línea «Herramientas del arnés»")
            esperadas = [catalogo[h]["nombre"].lower() for h in herramientas_de(self.permisos, agente)]
            self.assertEqual(m.group(1).split(", "), esperadas, agente)


class PermisosDatos(unittest.TestCase):
    """A80: Datos escribe migraciones, reversiones y consultas de verificación; nunca las aplica (igual que Backend)."""

    def setUp(self):
        self.permisos = cargar_permisos("datos-sql")
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "datos-sql" / "agentes")

    def test_los_permisos_reales_cumplen_las_reglas(self):
        validar_permisos(self.permisos, self.perfiles)

    def test_los_cinco_agentes_tienen_permisos(self):
        self.assertEqual(set(self.permisos["agentes"]), set(self.perfiles))
        self.assertEqual(len(self.perfiles), 5)

    def test_solo_el_ingeniero_edita_y_solo_lo_suyo(self):
        editan = [a for a in self.permisos["agentes"] if "editar-codigo" in herramientas_de(self.permisos, a)]
        self.assertEqual(editan, ["ingeniero-migracion-datos"])
        for ruta in ("supabase/migrations/20261119000001_zona.sql", "supabase/migrations/20261119000001_zona.down.sql",
                     "supabase/verificacion/zona.sql", "supabase/seed.sql"):
            self.assertTrue(puede_editar(self.permisos, "ingeniero-migracion-datos", ruta), ruta)
        for ruta in ("backend/routes/leads.js", "supabase/tests/rls.sql", "supabase/config.toml", "backend/.env", ".env", "package.json"):
            self.assertFalse(puede_editar(self.permisos, "ingeniero-migracion-datos", ruta), ruta)

    def test_los_que_coordinan_disenan_diagnostican_o_revisan_no_editan(self):
        for a in ("lider-datos", "analista-datos", "arquitecto-datos", "revisor-rendimiento-seguridad-datos"):
            self.assertFalse(puede_editar(self.permisos, a, "supabase/migrations/20261119000001_zona.sql"), a)

    def test_nadie_tiene_con_que_ejecutar_ni_instalar(self):
        sueltos = {"correr-pruebas", "correr-pruebas-backend", "correr-pruebas-python", "compilar", "instalar-dependencias", "comprobar-sintaxis", "comprobar-tipos"}
        for a in self.permisos["agentes"]:
            self.assertFalse(sueltos & set(herramientas_de(self.permisos, a)), a)
            self.assertFalse(puede_instalar(self.permisos, a, "pg"), a)

    def test_todos_consultan_la_biblioteca(self):
        self.assertTrue(all("buscar-conocimiento" in herramientas_de(self.permisos, a) for a in self.permisos["agentes"]))

    def test_cada_ficha_lista_exactamente_las_herramientas_de_su_permiso(self):
        """La línea «Herramientas del arnés» de la ficha no se puede desfasar del permiso: el agente lee la ficha, el arnés aplica el permiso."""
        catalogo = cargar_catalogo()
        for agente, perfil in self.perfiles.items():
            texto = perfil.ruta.read_text(encoding="utf-8")
            m = re.search(r"^- \*\*Herramientas del arnés:\*\* (.+?) \(ver `3-claude/arnes/permisos-por-rol/datos-sql\.json`\)\.$", texto, re.M)
            self.assertIsNotNone(m, f"{agente}: falta la línea «Herramientas del arnés»")
            esperadas = [catalogo[h]["nombre"].lower() for h in herramientas_de(self.permisos, agente)]
            self.assertEqual(m.group(1).split(", "), esperadas, agente)


if __name__ == "__main__":
    unittest.main()
