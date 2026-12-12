"""Recepción y triaje (decisión A82): lo que ve cada agente, la guardia que lo hace cumplir, la lista de pisos disponibles,
las comprobaciones de código de su rúbrica y las dos puertas del grafo. Sin llamar a Claude.

    python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -p "test_recepcion.py" -v
"""
import copy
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
from aprobacion import AprobadorFijo  # noqa: E402
from copia import crear_copia, retirar_copia  # noqa: E402
from ejecutor import EjecutorSimulado, Resultado  # noqa: E402
from guardia import decidir  # noqa: E402
from motor import Motor, cargar_grafo, validar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from permisos import PermisoInvalido, cargar_catalogo, cargar_permisos, herramientas_de, puede_editar, validar_permisos, ve  # noqa: E402
from trazas import Trazas, leer  # noqa: E402

PISO = "recepcion-triaje"
ENTORNO = {**os.environ, "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
FICHA_BUENA = """---
repositorio: tienda
version_ficha: 1
estado: propuesta
---

# Ficha de ruta · tienda

## Resumen
Mejorar la interfaz y la API de la tienda.

## Etapas
| # | Piso | Modo | Objetivo en este piso | Recibe | Entrega | Arranca cuando | Tope de tokens |
|---|---|---|---|---|---|---|---|
| 1 | frontend-ux | mejorar | Ordenar el catálogo | El encargo | Cambios + resumen aprobado | Juanse aprueba esta ficha | 520.000 |
| 2 | backend-apis | mejorar | Paginación del catálogo | Entrega de la etapa 1 | API + contrato versionado | Juanse aprueba la etapa 1 | 560.000 |

## Pisos que no participan, y por qué
- datos-sql: no hay cambios grandes de datos.

## Entregas entre pisos
- backend-apis puede cambiar el contrato que usa frontend-ux.

## Cambios al orden de la ruta
(Solo si el orden no sigue la regla 9.)
"""
ENCARGO_BUENO = """# Encargo · tienda

## Qué quiere Juanse
Que el catálogo cargue rápido.

## Por piso
### frontend-ux
- **Modo:** mejorar
- **Objetivo:** ordenar el catálogo.
### backend-apis
- **Modo:** mejorar
- **Objetivo:** paginar.

## Lo que falta saber
"""
DIAGNOSTICO_BUENO = "## Stack detectado\nReact.\n## Partes del repositorio\nInterfaz: existe.\n## Señales por piso\nfrontend-ux: sí.\n## Alertas\nNinguna.\n"


class LoQueVeCadaUno(unittest.TestCase):
    """La clave `ve` de los permisos (A82): sin ella, todo igual que antes; con ella, la regla 2 de Recepción deja de ser solo una instrucción."""

    @classmethod
    def setUpClass(cls):
        cls.permisos = cargar_permisos(PISO)
        cls.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / PISO / "agentes")

    def test_los_permisos_reales_cumplen_las_reglas_y_nadie_edita(self):
        validar_permisos(self.permisos, self.perfiles)
        self.assertEqual(set(self.permisos["agentes"]), set(self.perfiles))
        for a in self.permisos["agentes"]:
            self.assertFalse(puede_editar(self.permisos, a, "src/App.tsx"), a)
            self.assertNotIn("ver-cambios", herramientas_de(self.permisos, a), a)   # `git diff` mostraría el repositorio

    def test_la_regla_2_esta_escrita_en_los_permisos(self):
        self.assertEqual(ve(self.permisos, "analista-repositorio"), {"encargo": False, "copia": True, "documentos_de": []})
        for a in ("lider-recepcion", "redactor-encargo", "revisor-ruta"):
            self.assertFalse(ve(self.permisos, a)["copia"], a)
            self.assertTrue(ve(self.permisos, a)["encargo"], a)
        self.assertEqual(ve(self.permisos, "redactor-encargo")["documentos_de"], ["lider-recepcion"])   # ni el diagnóstico

    def test_un_piso_sin_clave_ve_lo_ve_todo_como_antes(self):
        be = cargar_permisos("backend-apis")
        self.assertEqual(ve(be, "ingeniero-servicios"), {"encargo": True, "copia": True, "documentos_de": None})

    def test_ve_mal_escrito_se_rechaza(self):
        casos = [{"copia": "no"}, {"mira": True}, {"documentos_de": ["nadie"]}, {"documentos_de": ["analista-repositorio"]}]
        for v in casos:
            p = copy.deepcopy(self.permisos)
            p["agentes"]["analista-repositorio"]["ve"] = v
            with self.assertRaises(PermisoInvalido, msg=str(v)):
                validar_permisos(p, self.perfiles)

    def test_nadie_edita_lo_que_no_ve(self):
        be, perfiles_be = cargar_permisos("backend-apis"), cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "backend-apis" / "agentes")
        be["agentes"]["ingeniero-servicios"]["ve"] = {"copia": False}
        with self.assertRaises(PermisoInvalido):
            validar_permisos(be, perfiles_be)


class Guardia(unittest.TestCase):
    """La guardia niega leer lo que el agente no ve. Rutas absolutas, como las manda Claude Code."""

    @classmethod
    def setUpClass(cls):
        cls.permisos, cls.catalogo = cargar_permisos(PISO), cargar_catalogo()

    def setUp(self):
        t = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(t.cleanup)
        self.copia, self.docs = Path(t.name) / "copia", Path(t.name) / "docs"
        (self.copia / "src").mkdir(parents=True)
        for a in ("lider-recepcion", "analista-repositorio", "redactor-encargo", "revisor-ruta"):
            (self.docs / a).mkdir(parents=True)

    def lee(self, agente, ruta=None, herramienta="Read"):
        entrada = {"file_path": str(ruta)} if ruta is not None and herramienta == "Read" else ({"path": str(ruta)} if ruta is not None else {"pattern": "**/*"})
        return decidir(self.permisos, self.catalogo, agente, herramienta, entrada, self.copia, self.docs)[0]

    def test_el_analista_lee_el_repositorio_y_solo_sus_documentos(self):
        self.assertTrue(self.lee("analista-repositorio", self.copia / "src" / "App.tsx"))
        self.assertTrue(self.lee("analista-repositorio", None, "Glob"))
        self.assertTrue(self.lee("analista-repositorio", self.docs / "analista-repositorio" / "diagnostico-recepcion.md"))
        self.assertFalse(self.lee("analista-repositorio", self.docs / "redactor-encargo" / "encargo.md"))
        self.assertFalse(self.lee("analista-repositorio", self.docs / "lider-recepcion" / "instrucciones-entrada-1.md"))   # ahí va el encargo

    def test_el_redactor_no_ve_el_repositorio_ni_el_diagnostico(self):
        self.assertFalse(self.lee("redactor-encargo", self.copia / "src" / "App.tsx"))
        self.assertFalse(self.lee("redactor-encargo", None, "Glob"))                     # sin ruta se buscaría en la copia
        self.assertFalse(self.lee("redactor-encargo", self.copia, "Grep"))
        self.assertFalse(self.lee("redactor-encargo", self.docs / "analista-repositorio" / "diagnostico-recepcion.md"))
        self.assertTrue(self.lee("redactor-encargo", self.docs / "lider-recepcion" / "ficha-de-ruta.md"))
        self.assertTrue(self.lee("redactor-encargo", self.docs / "redactor-encargo" / "encargo.md"))

    def test_el_lider_y_el_revisor_leen_los_documentos_pero_no_la_copia(self):
        for a in ("lider-recepcion", "revisor-ruta"):
            self.assertFalse(self.lee(a, self.copia / "src" / "App.tsx"), a)
            self.assertTrue(self.lee(a, self.docs / "analista-repositorio" / "diagnostico-recepcion.md"), a)
            self.assertFalse(self.lee(a, self.docs, "Glob"), a)                          # la raíz de los documentos tampoco: hay que decir de quién

    def test_en_un_piso_sin_ve_nada_cambia(self):
        be = cargar_permisos("backend-apis")
        self.assertTrue(decidir(be, self.catalogo, "revisor-seguridad-rendimiento", "Read", {"file_path": str(self.docs / "x" / "y.md")}, self.copia, self.docs)[0])
        self.assertTrue(decidir(be, self.catalogo, "revisor-seguridad-rendimiento", "Glob", {"pattern": "**/*"}, self.copia, self.docs)[0])


class PisosDisponibles(unittest.TestCase):
    def test_la_lista_del_lider_coincide_con_lo_que_existe(self):
        texto = (RAIZ_CLAUDE / "departamentos" / PISO / "compartidos" / "pisos-disponibles.md").read_text(encoding="utf-8")
        disponibles = C._seccion(texto, "Disponibles")
        filas = {m.group(1): int(m.group(2).replace(".", "")) for m in re.finditer(r"^\| \d+ \| `([\w\-]+)` \|.*\| ([\d.]+) \|$", disponibles, re.M)}
        self.assertEqual(filas, C.pisos_disponibles(), "pisos-disponibles.md no coincide con los pisos que tienen equipo, grafo y tope")

    def test_marketing_y_recepcion_no_se_programan_y_los_pisos_sin_equipo_tampoco(self):
        d = C.pisos_disponibles()
        self.assertFalse({"marketing-digital", "recepcion-triaje", "costos-eficiencia"} & set(d))
        self.assertEqual(set(d), {"frontend-ux", "datos-sql", "backend-apis", "ai-engineering", "devops-cloud"})

    def test_los_topes_salen_de_cada_orquestacion(self):
        self.assertEqual(C.pisos_disponibles(), {"frontend-ux": 520_000, "datos-sql": 440_000, "backend-apis": 560_000, "ai-engineering": 720_000,
                                                 "devops-cloud": 360_000})


class Comprobaciones(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(t.cleanup)
        raiz = Path(t.name)
        repo = raiz / "repo"
        (repo / "src").mkdir(parents=True)
        (repo / "src" / "App.tsx").write_text("export default 1\n", encoding="utf-8")
        for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "base"]):
            subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, env=ENTORNO)
        self.copia = crear_copia(repo, raiz / "copia", "corrida/rec")
        self.addCleanup(lambda: retirar_copia(self.copia, borrar_rama=True))
        self.docs = raiz / "docs"
        self.doc("lider-recepcion", "ficha-de-ruta.md", FICHA_BUENA)
        self.doc("redactor-encargo", "encargo.md", ENCARGO_BUENO)
        self.doc("analista-repositorio", "diagnostico-recepcion.md", DIAGNOSTICO_BUENO)

    def doc(self, agente, nombre, texto):
        (self.docs / agente).mkdir(parents=True, exist_ok=True)
        (self.docs / agente / nombre).write_text(texto, encoding="utf-8")

    def ctx(self, trabajaron=("lider-recepcion", "analista-repositorio", "redactor-encargo")):
        return C.Contexto(self.copia, cargar_permisos(PISO), list(trabajaron), self.docs)

    def ficha(self, viejo, nuevo):
        self.doc("lider-recepcion", "ficha-de-ruta.md", FICHA_BUENA.replace(viejo, nuevo))

    def test_una_ficha_y_un_encargo_bien_hechos_pasan_todo(self):
        r = C.comprobar((RAIZ_CLAUDE / "departamentos" / PISO / "rubricas" / "revision.md").read_text(encoding="utf-8"), self.ctx())
        self.assertEqual(sorted(r), ["A1", "A10", "A11", "A8", "F1", "F2", "F3", "F4", "F5", "F6"])
        self.assertEqual({i: x["cumple"] for i, x in r.items() if x["cumple"] is not True}, {})

    def test_sin_ficha_todavia_no_se_califica_y_sin_documento_falla(self):
        self.assertIsNone(C.ficha_con_formato(self.ctx(("analista-repositorio",))).cumple)
        (self.docs / "lider-recepcion" / "ficha-de-ruta.md").unlink()
        self.assertFalse(C.ficha_con_formato(self.ctx()).cumple)

    def test_f1_formato(self):
        self.ficha("| # | Piso | Modo |", "| # | Piso |")
        self.assertFalse(C.ficha_con_formato(self.ctx()).cumple)
        self.ficha("## Entregas entre pisos", "## Otra cosa")
        v = C.ficha_con_formato(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("Entregas entre pisos", v.evidencia)

    def test_f2_un_piso_que_no_existe_o_marketing_no_se_programan(self):
        self.ficha("| 2 | backend-apis |", "| 2 | costos-eficiencia |")
        v = C.ruta_con_pisos_disponibles(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("costos-eficiencia", v.evidencia)
        self.ficha("| 2 | backend-apis |", "| 2 | `marketing-digital` |")
        self.assertFalse(C.ruta_con_pisos_disponibles(self.ctx()).cumple)

    def test_f3_el_orden_se_cambia_solo_con_razon(self):
        al_reves = FICHA_BUENA.replace("| 1 | frontend-ux |", "| 1 | XX |").replace("| 2 | backend-apis |", "| 2 | frontend-ux |").replace("| 1 | XX |", "| 1 | backend-apis |")
        self.doc("lider-recepcion", "ficha-de-ruta.md", al_reves)
        self.assertFalse(C.ruta_en_orden(self.ctx()).cumple)
        self.doc("lider-recepcion", "ficha-de-ruta.md", al_reves.replace("(Solo si el orden no sigue la regla 9.)", "Backend va primero porque la interfaz depende de la API nueva."))
        self.assertTrue(C.ruta_en_orden(self.ctx()).cumple)

    def test_f4_cada_etapa_arranca_con_la_aprobacion_de_la_anterior(self):
        self.ficha("Juanse aprueba la etapa 1", "Cuando termine Frontend")
        v = C.arranque_con_aprobacion(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("etapa 2", v.evidencia)
        self.ficha("Juanse aprueba esta ficha", "Juanse aprueba la etapa 0")
        self.assertFalse(C.arranque_con_aprobacion(self.ctx()).cumple)

    def test_f5_el_tope_es_el_del_piso(self):
        self.ficha("| 560.000 |", "| 680.000 |")                                          # el número inventado del formato viejo
        v = C.topes_del_piso(self.ctx())
        self.assertFalse(v.cumple)
        self.assertIn("backend-apis", v.evidencia)

    def test_f6_modo_y_recibe(self):
        self.ficha("| 2 | backend-apis | mejorar |", "| 2 | backend-apis | reemplazar |")
        self.assertFalse(C.modo_y_recibe(self.ctx()).cumple)
        self.ficha("| Entrega de la etapa 1 |", "| … |")
        self.assertFalse(C.modo_y_recibe(self.ctx()).cumple)
        self.ficha("| 2 | backend-apis | mejorar |", "| 2 | backend-apis | desde cero |")
        self.doc("redactor-encargo", "encargo.md", ENCARGO_BUENO.replace("### backend-apis\n- **Modo:** mejorar", "### backend-apis\n- **Modo:** desde cero"))
        self.assertTrue(C.modo_y_recibe(self.ctx()).cumple)
        self.assertTrue(C.encargo_por_piso(self.ctx()).cumple)

    def test_a1_una_seccion_por_piso_con_el_modo_de_la_ficha(self):
        self.doc("redactor-encargo", "encargo.md", ENCARGO_BUENO.replace("### backend-apis\n- **Modo:** mejorar\n- **Objetivo:** paginar.\n", ""))
        v = C.encargo_por_piso(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("redactor-encargo",))
        self.doc("redactor-encargo", "encargo.md", ENCARGO_BUENO.replace("## Lo que falta saber", "### datos-sql\n- **Modo:** mejorar\n\n## Lo que falta saber"))
        self.assertIn("sobran", C.encargo_por_piso(self.ctx()).evidencia)
        self.doc("redactor-encargo", "encargo.md", ENCARGO_BUENO.replace("### frontend-ux\n- **Modo:** mejorar", "### frontend-ux\n- **Modo:** desde cero"))
        self.assertIn("frontend-ux", C.encargo_por_piso(self.ctx()).evidencia)

    def test_a8_diagnostico_completo(self):
        self.doc("analista-repositorio", "diagnostico-recepcion.md", "## Stack detectado\nReact.\n")
        v = C.diagnostico_recepcion(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("analista-repositorio",))

    def test_a10_recepcion_no_toca_el_repositorio(self):
        self.assertTrue(C.copia_intacta(self.ctx()).cumple)
        (self.copia.ruta / "src" / "App.tsx").write_text("cambiado\n", encoding="utf-8")
        self.assertFalse(C.copia_intacta(self.ctx()).cumple)

    def test_a11_un_secreto_en_un_documento_falla_sin_mostrar_su_valor(self):
        self.doc("analista-repositorio", "diagnostico-recepcion.md", DIAGNOSTICO_BUENO + "\nclave: sk-ant-api03-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789\n")
        v = C.documentos_sin_secretos(self.ctx())
        self.assertFalse(v.cumple)
        self.assertEqual(v.responsables, ("analista-repositorio",))
        self.assertNotIn("ABCDEFGHIJ", v.evidencia)


class Grafo(unittest.TestCase):
    """Las dos puertas que faltaban (A82): las preguntas se responden antes de decidir la ruta, y rechazar la ficha vuelve a armarla."""

    G = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / f"{PISO}.json")
    P = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / PISO / "agentes")

    def correr(self, guion, aprobador):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
            ej = EjecutorSimulado(guion)
            r = Motor(self.G, self.P, ej, Trazas.de_grafo(self.G, "r1", Path(t)), aprobador).correr(repo="tienda")
            return r, [p for p, _, _ in ej.llamadas], leer("r1", Path(t))

    def test_el_grafo_es_valido(self):
        validar_grafo(self.G, self.P)

    def test_las_preguntas_se_responden_antes_de_decidir_la_ruta(self):
        con_pregunta = {("preguntas", 1): Resultado(resumen="falta saber", preguntas=["¿Se publica al terminar?"])}
        aprobador = AprobadorFijo(True)
        r, pasos, eventos = self.correr(con_pregunta, aprobador)
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual(aprobador.pedidas[0], "Responder las preguntas de Recepción")
        pedida = next(i for i, e in enumerate(eventos) if e["tipo"] == "aprobacion_pedida")
        ruta = next(i for i, e in enumerate(eventos) if e["tipo"] == "paso_iniciado" and e.get("paso") == "ruta")
        self.assertLess(pedida, ruta)

    def test_sin_preguntas_la_puerta_se_salta(self):
        aprobador = AprobadorFijo(True)
        self.correr({}, aprobador)
        self.assertEqual(aprobador.pedidas, ["Aprobar la ficha de ruta"])

    def test_rechazar_la_ficha_una_vez_vuelve_a_armar_la_ruta(self):
        r, pasos, _ = self.correr({}, AprobadorFijo([False, True]))
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual((pasos.count("ruta"), pasos.count("programacion"), pasos.count("encargo-por-piso"), pasos.count("analisis")), (2, 2, 2, 1))

    def test_el_redactor_cierra_por_piso_despues_de_la_programacion(self):
        _, pasos, _ = self.correr({}, AprobadorFijo(True))
        self.assertLess(pasos.index("programacion"), pasos.index("encargo-por-piso"))
        self.assertLess(pasos.index("encargo-por-piso"), pasos.index("revision"))


if __name__ == "__main__":
    unittest.main()
