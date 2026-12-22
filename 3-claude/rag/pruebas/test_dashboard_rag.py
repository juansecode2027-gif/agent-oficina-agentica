"""Pruebas del generador de datos del «21 · Dashboard RAG Documentación» (piezas puras, sin índice ni modelos)."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import dashboard_rag as d  # noqa: E402

CHECKLIST = """Resultado: hay 2 construidos antes de tiempo (permisos, N.º 23 y 37).

### 1. Definición y alcance

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 1 | Caso de uso | Todos | Definido | Crítica | Sí | ❌ Falta KPI de negocio |
| 4 | Glosario | SQL | Términos | Alta | No | No se tiene en cuenta: es de RAG SQL |

### 2. Preparar los datos

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 23 | Metadata por chunk | Documentos | 100% | Crítica | Sí | ✅ Documento y sección |
| 6 | Matriz de permisos | Todos | Quién ve qué | Crítica | Sí | 🔒 Falta identificar datos sensibles |
| 91 | Ciclo mensual | Todos | Evaluación mensual | Alta | Sí | 🕓 Más adelante |
| 99 | Algo que no aplica | Todos | x | Alta | Sí | ➖ No aplica |
"""


class Indicadores(unittest.TestCase):
    def test_solo_cuentan_las_filas_si_y_se_leen_los_estados(self):
        filas, adelantados = d.leer_indicadores(CHECKLIST)
        self.assertEqual([f["n"] for f in filas], [1, 23, 6, 91, 99])
        self.assertEqual([f["familia"] for f in filas], [1, 2, 2, 2, 2])
        self.assertEqual([f["estado"] for f in filas], ["pendiente", "cumplido", "antes-de-cliente", "puede-esperar", "no-aplica"])
        self.assertEqual(adelantados, {23, 37})
        self.assertTrue(filas[1]["adelantado"])
        self.assertEqual(filas[0]["detalle"], "Falta KPI de negocio")


class Tabla(unittest.TestCase):
    def test_cada_indicador_lleva_su_explicacion_y_el_que_falta_queda_vacio(self):
        filas, _ = d.leer_indicadores(CHECKLIST)
        d.explicar(filas)
        por_n = {f["n"]: f["explicacion"] for f in filas}
        self.assertEqual(set(por_n[1]), set(d.CAMPOS_EXPLICACION))
        self.assertIsNone(por_n[99])  # no está en el glosario: no se inventa

    def test_el_glosario_explica_todos_los_indicadores_del_checklist_vigente(self):
        chk = d.checklist_vigente()
        if chk is None:
            self.skipTest("no hay checklist vigente")
        filas, _ = d.leer_indicadores(chk.read_text(encoding="utf-8"))
        d.explicar(filas)
        sin = [f["n"] for f in filas if not f["explicacion"] or not all(f["explicacion"][c].strip() for c in d.CAMPOS_EXPLICACION)]
        self.assertEqual(sin, [], "indicadores sin explicación completa en glosario-indicadores-rag.json")

    def test_una_fila_por_pregunta_y_el_veredicto_sale_del_codigo(self):
        con = [({"id": "q01", "pregunta": "a", "categoria": "regla", "fuentes": [{"archivo": "A.md", "contiene": "x"}]}, {"acierta": True, "citas": ["A.md#1"]}, False),
               ({"id": "q02", "pregunta": "b", "categoria": "decision", "fuentes": [{"archivo": "B.md", "contiene": "y"}]}, {"acierta": False, "citas": []}, True)]
        sin = [{"id": "s01", "pregunta": "c", "no_se": True}, {"id": "s02", "pregunta": "d", "no_se": False}]
        filas = d.filas_de_tabla(con, sin, "2026-12-09T10:00")
        self.assertEqual(len(filas), 4)
        self.assertEqual([f["veredicto_final"] for f in filas], ["correcto", "incorrecto", "correcto", "incorrecto"])
        self.assertEqual([f["donde_fallo"] for f in filas], [None, "busqueda", None, "busqueda"])
        self.assertEqual(filas[1]["origen"], "chat")
        self.assertTrue(all(f["tipo_de_calificador"] == "codigo" and f["veredicto_juez"] is None and f["revision_humana"] is None for f in filas))
        self.assertEqual(set(filas[0]) - set(d.COLUMNAS), set())

    def test_las_fases_sin_medir_salen_vacias_nunca_calificadas(self):
        filas = d.filas_pendientes(None)
        self.assertEqual({f["fase_del_pipeline"][:1] for f in filas}, {"7", "8", "1"})
        self.assertTrue(all(f["veredicto_final"] is None and f["estrato"] == "sin medir" for f in filas))
        self.assertTrue(all(set(f) == set(d.COLUMNAS) for f in filas))


class Golden(unittest.TestCase):
    def test_cuenta_las_preguntas_y_no_inventa_las_reales(self):
        with tempfile.TemporaryDirectory() as t:
            carpeta = Path(t)
            def guardar(nombre, preguntas):
                (carpeta / f"golden-x{nombre}.json").write_text(json.dumps({"preguntas": preguntas}), encoding="utf-8")
            guardar("", [{"id": "q1", "pregunta": "a", "categoria": "regla", "fuentes": [{"archivo": "A.md", "contiene": "x"}]}])
            guardar("-chat", [{"id": "c1", "pregunta": "b", "categoria": "lista", "fuentes": [{"archivo": "B.md", "contiene": "y"}]}])
            guardar("-sin-respuesta", [{"id": "s1", "pregunta": "c", "tipo": "fuera"}])
            g = d.leer_golden("x", carpeta)
        self.assertEqual((g["resumen"]["con_respuesta"], g["resumen"]["sin_respuesta"], g["resumen"]["del_chat"]), (2, 1, 1))
        self.assertIsNone(g["resumen"]["reales_de_juanse"])
        self.assertEqual([f["fuentes"] for f in g["filas"]], [["A.md"], ["B.md"], []])


def registro(fecha, **cambios):
    cfg = {p[0]: 1 for p in d.PERILLAS}
    cfg.update(cambios.pop("cfg", {}))
    return {"fecha": fecha, "configuracion": cfg, "huella_documentos": cambios.pop("docs", "aaa"), "kpis": cambios}


class Configuracion(unittest.TestCase):
    def test_la_lista_de_perillas_sale_del_corpus_sin_inventar(self):
        v = d.leer_configuracion({"busqueda": {"k": 8}})
        self.assertEqual(v["busqueda.k"], 8)
        self.assertIsNone(v["busqueda.umbral_coseno"])
        self.assertEqual(v["troceador"], d.VERSION_TROCEADOR)

    def test_sin_historial_no_hay_anterior_ni_efecto(self):
        t = d.tabla_configuracion({p[0]: 1 for p in d.PERILLAS}, "aaa", {}, [], "2026-12-09T10:00:00")
        self.assertTrue(all(f["valor_anterior"] is None and f["efecto"] is None for f in t["filas"]))
        self.assertIsNone(t["medicion_anterior"])

    def test_una_sola_perilla_se_atribuye_con_su_efecto(self):
        antes = registro("2026-12-01T10:00:00", **{"acierto-5": 80.0, "no-se": 70.0})
        ahora = registro("2026-12-02T10:00:00", cfg={"busqueda.k": 8}, **{"acierto-5": 83.0, "no-se": 70.0})
        t = d.tabla_configuracion(ahora["configuracion"], "aaa", ahora["kpis"], [antes], ahora["fecha"])
        f = {x["id"]: x for x in t["filas"]}["busqueda.k"]
        self.assertEqual((f["valor_anterior"], f["cambio_el"]), (1, "2026-12-02"))
        self.assertEqual(f["efecto"], {"acierto_5": 3.0, "no_se": 0.0, "atribuible": True, "motivo": None})
        self.assertIsNone({x["id"]: x for x in t["filas"]}["busqueda.rrf_k"]["efecto"])

    def test_varias_perillas_o_documentos_distintos_no_se_atribuyen(self):
        antes = registro("2026-12-01T10:00:00", **{"acierto-5": 80.0})
        dos = registro("2026-12-02T10:00:00", cfg={"busqueda.k": 8, "reorden.activo": 0}, **{"acierto-5": 85.0})
        t = d.tabla_configuracion(dos["configuracion"], "aaa", dos["kpis"], [antes], dos["fecha"])
        e = {x["id"]: x for x in t["filas"]}["busqueda.k"]["efecto"]
        self.assertFalse(e["atribuible"])
        self.assertIn("2 perillas", e["motivo"])
        una = registro("2026-12-02T10:00:00", cfg={"busqueda.k": 8}, docs="bbb", **{"acierto-5": 85.0})
        t = d.tabla_configuracion(una["configuracion"], "bbb", una["kpis"], [antes], una["fecha"])
        self.assertIn("documentos", {x["id"]: x for x in t["filas"]}["busqueda.k"]["efecto"]["motivo"])

    def test_se_guarda_una_medicion_con_fecha_sin_las_filas(self):
        datos = {"generado": "2026-12-09T11:55:12", "corpus": "x", "version_indice": "v", "kpis": [{"id": "acierto-5", "valor": 83.0}],
                 "bloques": {"configuracion": {"valores": {"busqueda.k": 8}, "huella": "h", "huella_documentos": "hd"},
                             "tabla": {"filas": [{"id_caso": "q02", "veredicto_final": "incorrecto"}, {"id_caso": "q01", "veredicto_final": "correcto"},
                                                 {"id_caso": None, "veredicto_final": None}]}}}
        with tempfile.TemporaryDirectory() as t:
            ruta = d.guardar_medicion(datos, Path(t))
            self.assertEqual(ruta.name, "2026-12-09-115512-x-tablero.json")
            r = json.loads(ruta.read_text(encoding="utf-8"))
            self.assertEqual(d.leer_historial("x", Path(t))[0]["kpis"], {"acierto-5": 83.0})
        self.assertEqual(r["configuracion"], {"busqueda.k": 8})
        self.assertNotIn("filas", r)
        self.assertEqual(r["falladas"], ["q02"])   # el modo análisis (A118) compara mediciones pregunta por pregunta


if __name__ == "__main__":
    unittest.main()
