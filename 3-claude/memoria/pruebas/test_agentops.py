"""Pruebas del dashboard 20 · AgentOps y su conexión con el 19 (sin gastar tokens).

    python -I -m unittest discover -s 3-claude/memoria/pruebas -p "test_agentops.py" -v
"""
import copy
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

REAL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REAL / "memoria"))

import agentops as A  # noqa: E402
import buenas_practicas as BP  # noqa: E402

HOY = date(2026, 11, 27)
IGUAL = {1: 23, 2: 25, 3: 40, 4: 43, 6: 44, 8: 21, 11: 38, 16: 59}
RELACIONADA = {5: [44], 7: [43, 47], 10: [42, 48], 12: [33], 14: [57]}


class Fuente(unittest.TestCase):
    def setUp(self):
        self.f, self.l = A.cargar(), BP.cargar()

    def test_16_practicas_en_5_familias(self):
        self.assertEqual([p["n"] for p in self.f["practicas"]], list(range(1, 17)))
        fams = {x["id"] for x in self.f["familias"]}
        self.assertEqual(len(fams), 5)
        self.assertTrue(all(p["familia"] in fams for p in self.f["practicas"]))

    def test_cruce_aprobado(self):
        v = {p["n"]: p["vinculo_llmops"] for p in self.f["practicas"]}
        self.assertEqual({n: x["llmops"][0] for n, x in v.items() if x["tipo"] == "igual"}, IGUAL)
        self.assertEqual({n: x["llmops"] for n, x in v.items() if x["tipo"] == "relacionada"}, RELACIONADA)
        self.assertEqual(sorted(n for n, x in v.items() if x["tipo"] == "solo-agentops"), [9, 13, 15])
        existentes = {p["n"] for p in self.l["practicas"]}
        self.assertTrue(all(n in existentes for x in v.values() for n in x["llmops"]))

    def test_correcciones_4_y_15(self):
        p = {x["n"]: x for x in self.f["practicas"]}
        self.assertEqual((p[4]["indicador"]["meta"], p[4]["indicador_secundario"]["meta"]), (0, 2))
        self.assertIn("1 %", p[15]["indicador"]["regla"])
        self.assertIn("fallan", p[15]["indicador"]["medicion"])

    def test_sin_contexto_ajeno(self):
        import json, re
        txt = json.dumps(self.f, ensure_ascii=False)
        self.assertIsNone(re.search(r"(?i)\berp\b|\bcrm\b|constructora|correo|\bpedidos\b|\bcliente\b(?! del modelo)", txt))


class Conexion(unittest.TestCase):
    """Lo que cambia en LLMOps se ve en AgentOps, y la seña aparece en los dos lados."""

    def setUp(self):
        self.f, self.l = A.cargar(), BP.cargar()

    def _filas(self, l):
        return {x["n"]: x for x in A.evaluar(self.f, l, "ai-engineering", HOY)["practicas"]}

    def test_iguales_heredan_el_estado_de_llmops(self):
        llm = {x["n"]: x for x in BP.evaluar(self.l, "ai-engineering", HOY)["practicas"]}
        for n, m in IGUAL.items():
            pr = self._filas(self.l)[n]["practica"]
            self.assertEqual((pr["estado"], pr["detalle"], pr["fuente"], pr["llmops_n"]), (llm[m]["estado"], llm[m]["detalle"], "llmops", m))

    def test_cambiar_llmops_cambia_agentops(self):
        l = copy.deepcopy(self.l)
        l["evaluaciones"]["ai-engineering"]["practicas"]["40"]["estado"] = "cumple"
        self.assertEqual(self._filas(self.l)[3]["practica"]["estado"], "falla")
        self.assertEqual(self._filas(l)[3]["practica"]["estado"], "cumple")

    def test_relacionadas_no_heredan(self):
        for n in RELACIONADA:
            self.assertEqual(self._filas(self.l)[n]["practica"]["estado"], "sin-evaluar")

    def test_sena_en_los_dos_lados(self):
        f = self._filas(self.l)
        self.assertEqual(f[1]["vinculo_llmops"]["etiqueta"], "También en LLMOps · N° 23")
        self.assertEqual(f[9]["vinculo_llmops"]["etiqueta"], "Solo AgentOps")
        cat = {c["n"]: c for c in BP.general(self.l, HOY)["bloques"]["catalogo"]}
        self.assertEqual(cat[23]["agentops"]["etiqueta"], "También en AgentOps · N° 1")
        self.assertEqual(cat[44]["agentops"]["relacionadas"], [5])
        self.assertEqual(cat[33]["agentops"]["tipo"], "relacionada")
        self.assertIsNone(cat[1]["agentops"])
        rep = BP.ai_engineering(self.l, HOY)["bloques"][1]["contenido"]["practicas"]
        self.assertEqual(next(x for x in rep if x["n"] == 23)["agentops"]["agentops"], [1])


class ConstruidaNoEsMedida(unittest.TestCase):
    def setUp(self):
        self.f, self.l = A.cargar(), BP.cargar()

    def test_sin_mediciones_todo_sin_medir_y_sin_puntaje(self):
        e = A.evaluar(self.f, self.l, "ai-engineering", HOY)
        self.assertTrue(all(x["indicador"]["estado"] == "sin-medir" for x in e["practicas"]))
        self.assertEqual((e["indicadores_medidos"], e["puntaje_indicadores"]), (0, None))
        uno = next(x for x in e["practicas"] if x["n"] == 1)
        self.assertEqual(uno["lectura"], "Construida · Sin medir todavía")

    def test_medicion_se_juzga_con_meta_y_margen(self):
        f = copy.deepcopy(self.f)
        f["mediciones"] = {"ai-engineering": {"2": {"valor": 97, "fecha": "2026-11-26"}, "1": {"valor": 100, "fecha": "2026-11-01"}}}
        e = {x["n"]: x for x in A.evaluar(f, self.l, "ai-engineering", HOY)["practicas"]}
        self.assertEqual(e[2]["indicador"]["estado"], "advertencia")   # meta 100, margen 95
        self.assertEqual(e[1]["indicador"]["estado"], "vencido")       # 26 días
        self.assertEqual(e[2]["practica"]["estado"], "cumple")         # la práctica no cambia por la medición


class General(unittest.TestCase):
    def test_ocho_departamentos_solo_ai_engineering_con_datos(self):
        g = A.general(hoy=HOY)
        deps = g["bloques"]["departamentos"]
        self.assertEqual(len(deps), 8)
        self.assertEqual([d["id"] for d in deps if d["estado"] == "con-datos"], ["ai-engineering"])
        self.assertTrue(all(d["construidas"] is None for d in deps if d["estado"] == "sin-datos"))

    def test_kpis_del_general_iguales_a_ai_engineering(self):
        self.assertEqual([k["valor"] for k in A.general(hoy=HOY)["kpis"]], [k["valor"] for k in A.ai_engineering(hoy=HOY)["kpis"]])


class Publicar(unittest.TestCase):
    def test_escribe_los_dos_archivos(self):
        with tempfile.TemporaryDirectory() as t:
            rutas = A.publicar(Path(t), hoy=HOY)
            self.assertEqual(sorted(p.relative_to(t).as_posix() for p in rutas), ["ai-engineering/agentops.json", "oficina-ai/agentops.json"])


if __name__ == "__main__":
    unittest.main()
