"""Cada agente recibe solo las reglas del piso que le tocan (decisión A75). Sin llamar a Claude.

    python -I -m unittest discover -s 3-claude/agentes-sdk/pruebas -p "test_reglas_audiencia.py" -v
"""
import re
import sys
import unittest
from pathlib import Path

SDK = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = SDK.parent
sys.path.insert(0, str(SDK))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import ejecutor_claude_code as ecc  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from permisos import cargar_permisos  # noqa: E402
from test_ejecutor_claude_code import Base, ClaudeCodeFalso  # noqa: E402

TEXTO = """# Reglas del piso

Lo que va antes de la primera sección.

## Para todos

1. Regla común.

## Detalle {para: lider, analista}

2. Regla del detalle.

### Una subsección

3. Sigue siendo del detalle.

## Otra para todos {para: todos}

4. Regla común otra vez.
"""


class Filtro(unittest.TestCase):
    def test_lo_que_no_tiene_etiqueta_lo_reciben_todos(self):
        r = ecc.reglas_para(TEXTO, "constructor")
        for parte in ("Lo que va antes de la primera sección.", "1. Regla común.", "4. Regla común otra vez."):
            self.assertIn(parte, r)
        self.assertNotIn("2. Regla del detalle.", r)
        self.assertNotIn("3. Sigue siendo del detalle.", r)   # una subsección sigue a la sección que la contiene

    def test_una_seccion_con_etiqueta_solo_la_reciben_los_nombrados(self):
        r = ecc.reglas_para(TEXTO, "analista")
        self.assertIn("2. Regla del detalle.", r)
        self.assertIn("3. Sigue siendo del detalle.", r)
        self.assertIn("1. Regla común.", r)

    def test_la_etiqueta_no_llega_al_modelo(self):
        for agente in ("analista", "constructor"):
            self.assertNotIn("{para", ecc.reglas_para(TEXTO, agente))
        self.assertIn("## Detalle\n", ecc.reglas_para(TEXTO, "lider"))

    def test_sin_etiquetas_el_texto_no_cambia(self):
        texto = "# Reglas\n\n## Una\n\n1. A.\n\n## Otra\n\n2. B.\n"
        self.assertEqual(ecc.reglas_para(texto, "cualquiera"), texto)


class ReglasReales(unittest.TestCase):
    def test_cada_agente_nombrado_en_una_etiqueta_existe_en_su_piso(self):
        for reglas in sorted((RAIZ_CLAUDE / "departamentos").glob("*/compartidos/reglas.md")):
            ids = {f.stem for f in (reglas.parents[1] / "agentes").glob("*.md")}
            for m in re.finditer(r"^## .*\{para:\s*([^}]*)\}\s*$", reglas.read_text(encoding="utf-8"), re.M):
                for agente in (x.strip() for x in m.group(1).split(",") if x.strip()):
                    self.assertTrue(agente == "todos" or agente in ids, f"{reglas.parents[1].name}: «{agente}» no es un agente del piso")

    def test_en_ai_engineering_los_constructores_no_cargan_el_detalle(self):
        texto = (RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "compartidos" / "reglas.md").read_text(encoding="utf-8")
        constructor = ecc.reglas_para(texto, "ingeniero-prompts")
        analista = ecc.reglas_para(texto, "analista-ia")
        self.assertIn("sin reemplazarlos", constructor)          # el núcleo de la regla 15 sí lo reciben todos
        self.assertNotIn("Diagnóstico primero", constructor)
        self.assertNotIn("artefacto inyectado", constructor)
        self.assertIn("Diagnóstico primero", analista)
        self.assertIn("artefacto inyectado", analista)
        self.assertLess(len(constructor), len(analista) * 0.75)  # el recorte es real, no cosmético

    def test_ninguna_ficha_pide_abrir_el_archivo_de_reglas(self):
        for f in sorted((RAIZ_CLAUDE / "departamentos").glob("*/agentes/*.md")):
            self.assertNotIn("lee `compartidos/reglas.md`", f.read_text(encoding="utf-8"), f"{f.parent.parent.name}/{f.name}")


class ElEncabezadoDeVersionNoLlegaAlAgente(Base):
    """A91: las reglas del piso llevan número de versión en un encabezado que es del registro, no del agente."""

    def test_todas_las_reglas_tienen_numero_de_version(self):
        archivos = sorted((RAIZ_CLAUDE / "departamentos").glob("*/compartidos/reglas.md"))
        self.assertEqual(len(archivos), 7)   # con DevOps (A98)
        for f in archivos:
            self.assertRegex(f.read_text(encoding="utf-8"), r"\A---\nid: reglas\nversion: \d+\.\d+\.\d+\n", f.parts[-3])

    def test_quitar_el_encabezado_deja_las_reglas_desde_su_titulo(self):
        for f in sorted((RAIZ_CLAUDE / "departamentos").glob("*/compartidos/reglas.md")):
            limpio = ecc.sin_encabezado(f.read_text(encoding="utf-8"))
            self.assertTrue(limpio.startswith("# Reglas del piso"), f.parts[-3])
            self.assertNotIn("\nid: reglas\n", limpio)

    def test_un_texto_sin_encabezado_o_con_una_linea_de_guiones_no_se_recorta(self):
        for texto in ("# Reglas\n\nUna.\n", "# Reglas\n\n---\n\nversion: 9\n\n---\n"):
            self.assertEqual(ecc.sin_encabezado(texto), texto)

    def test_las_instrucciones_reales_de_cada_agente_no_traen_el_encabezado(self):
        vistos = 0
        for permisos in sorted((RAIZ_CLAUDE / "arnes" / "permisos-por-rol").glob("*.json")):
            piso = permisos.stem
            perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / piso / "agentes")
            e = self.ejecutor(ClaudeCodeFalso())
            e.piso, e.perfiles, e.permisos = piso, perfiles, cargar_permisos(piso)
            for perfil in perfiles.values():
                sistema = e._sistema(perfil)
                reglas = sistema.split("# Reglas del piso\n", 1)[1]
                self.assertTrue(reglas.startswith("# Reglas del piso"), f"{piso}/{perfil.id}: {reglas[:60]!r}")
                self.assertNotIn("id: reglas", sistema, f"{piso}/{perfil.id}")
                vistos += 1
        self.assertEqual(vistos, 40)   # los 6 pisos con permisos


class ElEncabezadoDeLosCompartidosNoLlegaAlAgente(Base):
    def test_todos_los_documentos_compartidos_tienen_numero_de_version(self):
        archivos = [f for f in sorted((RAIZ_CLAUDE / "departamentos").glob("*/compartidos/*.md")) if f.name != "reglas.md" and not f.name.startswith("_")]
        self.assertEqual(len(archivos), 5)   # con montaje-inicial.md de DevOps (A98)
        for f in archivos:
            self.assertRegex(f.read_text(encoding="utf-8"), rf"\A---\nid: {f.stem}\nversion: \d+\.\d+\.\d+\n", f.name)

    def test_las_instrucciones_reciben_el_documento_sin_su_encabezado(self):
        vistos = set()
        for permisos in sorted((RAIZ_CLAUDE / "arnes" / "permisos-por-rol").glob("*.json")):
            e = self.ejecutor(ClaudeCodeFalso())
            e.piso = permisos.stem
            for perfil in cargar_perfiles(RAIZ_CLAUDE / "departamentos" / e.piso / "agentes").values():
                for bloque in e._compartidos_de(perfil.ruta.read_text(encoding="utf-8")):
                    encabezado, cuerpo = bloque.strip("\n").split("\n", 1)
                    self.assertTrue(cuerpo.startswith("# "), f"{perfil.id}: {cuerpo[:50]!r}")
                    self.assertNotRegex(cuerpo, r"(?m)^version: ")
                    vistos.add(encabezado)
        self.assertEqual(len(vistos), 5, vistos)   # con montaje-inicial.md del Líder DevOps (A99)


class EnElPromptDelAgente(Base):
    def test_el_ejecutor_le_da_a_cada_agente_solo_lo_suyo(self):
        e = self.ejecutor(ClaudeCodeFalso())
        constructor = e._sistema(self.perfiles["ingeniero-prompts"])
        lider = e._sistema(self.perfiles["lider-ai-engineering"])
        self.assertIn("# Reglas del piso", constructor)
        self.assertNotIn("Diagnóstico primero", constructor)
        self.assertIn("Diagnóstico primero", lider)
        self.assertNotIn("{para", lider)


if __name__ == "__main__":
    unittest.main()
