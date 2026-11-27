"""Pruebas del dashboard 19 · Buenas prácticas LLMOps (sin gastar tokens).

    python -I -m unittest discover -s 3-claude/memoria/pruebas -p "test_buenas_practicas.py" -v
"""
import copy
import json
import sys
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

REAL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REAL / "memoria"))

import buenas_practicas as BP  # noqa: E402

HOY = date(2026, 11, 26)
EJEMPLO_AIENG = REAL.parent / "2-contrato" / "datos-ejemplo" / "dashboard" / "ai-engineering" / "practicas.ejemplo.json"


class Fuente(unittest.TestCase):
    def setUp(self):
        self.f = BP.cargar()

    def test_catalogo_completo_y_sin_ejemplos_ajenos(self):
        self.assertEqual(len(self.f["practicas"]), 63)
        self.assertEqual(len(self.f["familias"]), 10)
        texto = json.dumps(self.f, ensure_ascii=False).lower()
        for ajeno in ("langsmith", "langgraph", "1581", "slack", "constructora", "inmobiliaria"):
            self.assertNotIn(ajeno, texto, ajeno)

    def test_cada_practica_trae_su_explicacion(self):
        for p in self.f["practicas"]:
            ex = p["explicacion"]
            self.assertEqual(set(ex), {"tecnica", "sencilla", "si_se_cumple", "si_no_se_cumple", "como_se_hace"}, p["n"])
            self.assertTrue(all(len(ex[k]) > 20 for k in ("tecnica", "sencilla", "si_se_cumple", "si_no_se_cumple")), p["n"])
            self.assertTrue(2 <= len(ex["como_se_hace"]) <= 3, p["n"])
            self.assertTrue(any("(" in paso for paso in ex["como_se_hace"]), p["n"])   # al menos un término técnico
        self.assertEqual(BP.general(self.f, HOY)["bloques"]["catalogo"][0]["explicacion"], self.f["practicas"][0]["explicacion"])

    def test_cada_evaluacion_cubre_las_63(self):
        for dep, ev in self.f["evaluaciones"].items():
            self.assertEqual(sorted(map(int, ev["practicas"])), list(range(1, 64)), dep)
            for r in ev["practicas"].values():
                self.assertIn(r["estado"], BP.ESTADOS)


class AIEngineering(unittest.TestCase):
    def setUp(self):
        self.f = BP.cargar()
        self.e = BP.evaluar(self.f, "ai-engineering", HOY)

    def test_cifras_de_la_clasificacion_del_25(self):
        self.assertEqual(self.e["resumen"], {"cumple": 26, "parcial": 20, "falla": 12, "no-aplica": 5})
        self.assertAlmostEqual(self.e["cumplimiento"], 0.445, places=3)
        self.assertEqual(self.e["obligatorias_en_falla"], [40, 59])
        self.assertEqual(self.e["obligatorias"]["total"], 17)
        self.assertEqual(self.e["estado_global"], "rojo")
        self.assertEqual(self.e["frescura"]["id"], "al-dia")

    def test_familias_suman_63(self):
        self.assertEqual(sum(x["total"] for x in self.e["familias"]), 63)
        confiab = next(x for x in self.e["familias"] if x["corto"] == "Confiabilidad")
        self.assertEqual(confiab["total"], 6)

    def test_replica_igual_al_ejemplo_del_atlas(self):
        r = BP.ai_engineering(self.f, HOY)
        ej = json.loads(EJEMPLO_AIENG.read_text(encoding="utf-8"))
        self.assertEqual([k["valor"] for k in r["kpis"]], [k["valor"] for k in ej["kpis"]])
        self.assertEqual(r["bloques"][0]["contenido"]["resumen"], ej["bloques"][0]["contenido"]["resumen"])
        self.assertEqual([(p["n"], p["estado"], p["familia"], p["langfuse_ayuda"]) for p in r["bloques"][1]["contenido"]["practicas"]],
                         [(p["n"], p["estado"], p["familia"], p["langfuse_ayuda"]) for p in ej["bloques"][1]["contenido"]["practicas"]])
        self.assertEqual([b["id"] for b in r["bloques"]], [b["id"] for b in ej["bloques"]])


class General(unittest.TestCase):
    def setUp(self):
        self.f = BP.cargar()
        self.g = BP.general(self.f, HOY)

    def test_todas_las_columnas_de_la_tabla(self):
        filas = self.g["bloques"]["evaluaciones"]["ai-engineering"]["practicas"]
        for f in filas:
            for c in ("como_se_comprueba", "estado", "fecha_revision", "frescura", "evidencia", "excepcion", "ultimo_cambio"):
                self.assertIn(c, f)
            if f["estado"] == "no-aplica":
                self.assertIsNone(f["frescura"])
            else:
                self.assertEqual(f["frescura"]["id"], "al-dia")
        d = self.g["bloques"]["departamentos"]
        self.assertEqual(d[0]["advertencias"], 30)          # 20 parciales + 10 fallas no obligatorias
        self.assertIsNone(d[0]["variacion_puntos"])         # una sola medición
        self.assertIsNone(d[0]["commit"])                   # la clasificación manual no tiene commit
        self.assertEqual(set(d[0]), set(d[1]) | {"obligatorias"})

    def test_ocho_departamentos_y_solo_ai_engineering_medido(self):
        deps = self.g["bloques"]["departamentos"]
        self.assertEqual(len(deps), 8)
        self.assertEqual([d["id"] for d in deps if d["estado"] == "medido"], ["ai-engineering"])
        for d in deps[1:]:
            self.assertEqual(d["estado_global"], "sin-datos")
            self.assertIsNone(d["cumplimiento"])          # nunca cero ni verde

    def test_el_general_y_la_replica_dicen_lo_mismo(self):
        fila = self.g["bloques"]["departamentos"][0]
        e = BP.evaluar(self.f, "ai-engineering", HOY)
        self.assertEqual(fila["cumplimiento"], e["cumplimiento"])
        self.assertEqual(fila["resumen"], e["resumen"])
        self.assertEqual(self.g["bloques"]["evaluaciones"]["ai-engineering"]["practicas"], e["practicas"])

    def test_kpis_y_alertas(self):
        k = {x["id"]: x for x in self.g["kpis"]}
        self.assertEqual(k["departamentos-medidos"]["valor"], 1)
        self.assertEqual(k["departamentos-en-rojo"]["valor"], 1)
        self.assertEqual(k["obligatorias-en-falla"]["valor"], 2)
        self.assertEqual([a["practica"] for a in self.g["bloques"]["alertas"] if a["tipo"] == "falla"], [40, 59])

    def test_sin_ninguna_evaluacion_todo_sin_datos(self):
        f = copy.deepcopy(self.f)
        f["evaluaciones"] = {}
        g = BP.general(f, HOY)
        self.assertEqual(g["estado_datos"], "sin-datos")
        self.assertTrue(all(k["valor"] is None for k in g["kpis"][1:]))
        self.assertEqual(BP.ai_engineering(f, HOY)["estado_datos"], "sin-datos")


class Reglas(unittest.TestCase):
    def setUp(self):
        self.f = copy.deepcopy(BP.cargar())
        self.ev = self.f["evaluaciones"]["ai-engineering"]

    def test_dato_vencido_no_cuenta(self):
        e = BP.evaluar(self.f, "ai-engineering", date(2026, 11, 25) + timedelta(days=31))
        self.assertEqual(e["frescura"]["id"], "vencido")
        self.assertIsNone(e["cumplimiento"])
        self.assertEqual(e["estado_global"], "rojo")

    def test_manual_vencida_pasa_a_pendiente(self):
        e = BP.evaluar(self.f, "ai-engineering", date(2026, 11, 25) + timedelta(days=31))
        manual = [n for n, r in self.ev["practicas"].items() if r["como_se_comprueba"] == "manual" and r["estado"] in ("cumple", "parcial")]
        self.assertEqual(e["pendientes"], len(manual))

    def test_excepcion_vigente_no_cuenta_y_vencida_vuelve(self):
        self.ev["excepciones"] = [{"n": 40, "razon": "prueba", "responsable": "Juanse", "vence": "2026-11-30"}]
        e = BP.evaluar(self.f, "ai-engineering", HOY)
        self.assertEqual(e["obligatorias_en_falla"], [59])
        self.assertEqual(e["excepciones_por_vencer"], 1)
        self.ev["excepciones"][0]["vence"] = "2026-11-20"
        self.assertEqual(BP.evaluar(self.f, "ai-engineering", HOY)["obligatorias_en_falla"], [40, 59])

    def test_todo_cumple_es_verde(self):
        for r in self.ev["practicas"].values():
            if r["estado"] != "no-aplica":
                r["estado"] = "cumple"
        e = BP.evaluar(self.f, "ai-engineering", HOY)
        self.assertEqual((e["estado_global"], e["cumplimiento"]), ("verde", 1.0))


class Publicar(unittest.TestCase):
    def test_escribe_los_dos_archivos(self):
        with tempfile.TemporaryDirectory() as t:
            rutas = BP.publicar(Path(t), hoy=HOY)
            self.assertEqual(sorted(p.relative_to(t).as_posix() for p in rutas),
                             ["ai-engineering/practicas.json", "oficina-ai/buenas-practicas.json"])


if __name__ == "__main__":
    unittest.main()
