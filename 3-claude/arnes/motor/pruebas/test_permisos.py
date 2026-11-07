"""Pruebas de los permisos por rol (catálogo de herramientas y rutas de Frontend)."""
import copy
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


if __name__ == "__main__":
    unittest.main()
