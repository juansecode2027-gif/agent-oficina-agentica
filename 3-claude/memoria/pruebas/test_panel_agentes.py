"""Pruebas de los datos del panel de agentes (sin gastar tokens).

    python -I -m unittest discover -s 3-claude/memoria/pruebas -v
"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ_CLAUDE / "memoria"))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import panel_agentes  # noqa: E402
import publicar  # noqa: E402
from estado import Estado  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402

ESTADOS = {"construido", "diseñado", "pendiente", "no-aplica"}


class PanelReal(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.datos = panel_agentes.panel(RAIZ_CLAUDE)
        cls.ai = next(d for d in cls.datos["departamentos"] if d["id"] == "ai-engineering")

    def test_los_agentes_del_panel_son_las_fichas(self):
        fichas = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes")
        self.assertEqual({a["id"] for a in self.ai["agentes"]}, set(fichas))
        self.assertEqual(self.ai["boton"], "AI ENGINEER Y LLMOPS")

    def test_cada_agente_trae_cuatro_loops_con_estado_valido(self):
        for a in self.ai["agentes"]:
            self.assertEqual([l["n"] for l in a["loops"]], [1, 2, 3, 4], a["id"])
            for l in a["loops"]:
                self.assertIn(l["estado"], ESTADOS, a["id"])
                self.assertTrue(l["por_que_estado"], a["id"])

    def test_no_finge_loops_que_no_corren(self):
        """«construido» solo se dice del Loop 1 y solo si el ejecutor real existe; los demás loops nunca se fingen."""
        for a in self.ai["agentes"]:
            for l in a["loops"]:
                if l["n"] == 1 and panel_agentes.ejecutor_real_existe():
                    continue
                self.assertNotEqual(l["estado"], "construido", f"{a['id']}: loop {l['n']} no tiene con qué correr")

    def test_el_loop_1_pasa_a_construido_solo_cuando_el_ejecutor_real_existe(self):
        esperado = "construido" if (RAIZ_CLAUDE / "agentes-sdk" / "ejecutor_claude_code.py").is_file() else "diseñado"
        for a in self.ai["agentes"]:
            self.assertEqual(next(l for l in a["loops"] if l["n"] == 1)["estado"], esperado, a["id"])

    def test_los_pasos_traen_los_cinco_textos_y_solo_piezas_que_existen(self):
        for a in self.ai["agentes"]:
            for l in a["loops"]:
                ids = {p["id"] for p in l["piezas"]}
                pares = {f"{x['de']}>{x['a']}" for x in l["aristas"]}
                for p in l["pasos"]:
                    for k in ("simple", "tecnico", "que_se_hizo", "por_que", "como_mejorar"):
                        self.assertTrue(p[k], f"{a['id']} {l['n']} {k}")
                    self.assertTrue(set(p["piezas"]) <= ids, a["id"])
                    self.assertTrue(set(p["aristas"]) <= pares, a["id"])

    def test_el_arnes_sale_de_los_permisos(self):
        rag = next(a for a in self.ai["agentes"] if a["id"] == "ingeniero-memoria-rag")
        self.assertIn("indexar-rag", [h["id"] for h in rag["arnes"]["herramientas"]])
        self.assertIn("3-claude/rag/**", rag["arnes"]["rutas"]["incluye"])
        self.assertEqual(rag["arnes"]["memoria"]["rag"], ["biblioteca-oficina"])
        self.assertEqual(rag["modelo"]["tope_por_llamada"], 40000)

    def test_los_revisores_salen_del_grafo(self):
        rag = next(a for a in self.ai["agentes"] if a["id"] == "ingeniero-memoria-rag")
        self.assertEqual(rag["revisado_por"], ["evaluador-ia", "revisor-seguridad-costos-ia"])

    def test_solo_el_loop_4_de_trazas_y_mejora_queda_pendiente(self):
        pend = [(a["id"], l["n"]) for a in self.ai["agentes"] for l in a["loops"] if l["estado"] == "pendiente"]
        self.assertEqual(pend, [("ingeniero-trazas-mejora", 4)])

    def test_un_piso_sin_fichas_sale_vacio(self):
        vacios = [d for d in self.datos["departamentos"] if not d["agentes"]]
        self.assertTrue(vacios)
        self.assertTrue(all(d["orquestaciones"] == [] or d["agentes"] == [] for d in vacios))

    def test_los_repositorios_empiezan_vacios_y_no_son_ejemplo(self):
        self.assertEqual(self.datos["repositorios"], [])
        self.assertFalse(self.datos["ejemplo"])

    def test_no_se_cuela_nada_secreto(self):
        texto = json.dumps(self.datos, ensure_ascii=False).lower()
        for s in ("api_key", "password=", "sk-ant", "secret="):
            self.assertNotIn(s, texto)


class PanelPublicado(unittest.TestCase):
    def test_publicar_incluye_el_monitor_y_el_alcance_lo_filtra(self):
        with tempfile.TemporaryDirectory() as d:
            estado = Estado(Path(d) / "e.sqlite")
            try:
                ind = publicar.publicar(Path(d) / "todo", estado)
                self.assertIn("panel-agentes", [m["id"] for m in ind["monitores"]])
                ind2 = publicar.publicar(Path(d) / "ai", estado, alcance="ai-engineering")
                self.assertIn("panel-agentes", [m["id"] for m in ind2["monitores"]])
            finally:
                estado.close()
            j = json.loads((Path(d) / "ai" / "panel-agentes.json").read_text(encoding="utf-8"))
            self.assertEqual([x["id"] for x in j["departamentos"]], ["ai-engineering"])
            self.assertEqual(j["version"], 1)

    def test_publicar_corre_en_modo_aislado_como_dice_su_uso(self):
        # `python -I` no agrega la carpeta del script al path: publicar.py debe encontrar a panel_agentes por sí mismo
        with tempfile.TemporaryDirectory() as d:
            r = subprocess.run([sys.executable, "-I", str(RAIZ_CLAUDE / "memoria" / "publicar.py"), "--ejemplo", d],
                               capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(r.returncode, 0, r.stderr)


if __name__ == "__main__":
    unittest.main()
