"""Pruebas de los datos de los tres monitores del hangar de Memoria (sin gastar tokens).

    python -I -m unittest discover -s 3-claude/memoria/pruebas -v
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ_CLAUDE / "memoria"))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import publicar  # noqa: E402
from aprobacion import AprobadorFijo  # noqa: E402
from ejecutor import EjecutorSimulado, Resultado  # noqa: E402
from estado import Estado  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from trazas import Trazas, anotar  # noqa: E402


class Semantica(unittest.TestCase):
    def test_solo_md_de_este_proyecto_y_sin_ruido(self):
        with tempfile.TemporaryDirectory() as d:
            r = Path(d)
            (r / "CLAUDE.md").write_text("# Reglas\n\nTexto con password=hunter2 dentro.\n", encoding="utf-8")
            (r / "Documentación").mkdir()
            (r / "Documentación" / "plan.md").write_text("> Versión en Markdown de `Documentación/plan.html`, para agentes.\n\n# Plan\n\nResumen del plan.\n", encoding="utf-8")
            (r / "1-gemini" / "visual" / "app" / "node_modules" / "x").mkdir(parents=True)
            (r / "1-gemini" / "visual" / "app" / "node_modules" / "x" / "README.md").write_text("# ajeno\n", encoding="utf-8")
            (r / "3-claude" / "departamentos" / "frontend-ux" / "agentes").mkdir(parents=True)
            (r / "3-claude" / "departamentos" / "frontend-ux" / "agentes" / "lider.md").write_text("# perfil\n", encoding="utf-8")
            (r / "3-claude" / "memoria").mkdir(parents=True)
            (r / "3-claude" / "memoria" / "_VACIA.md").write_text("x", encoding="utf-8")
            (r / "3-claude" / "memoria" / "LEEME.md").write_text("# Memoria\n\nTres tipos.\n", encoding="utf-8")
            s = publicar.semantica(r)
            rutas = {a["ruta"] for a in s["archivos"]}
            self.assertEqual(rutas, {"CLAUDE.md", "Documentación/plan.md", "3-claude/memoria/LEEME.md"})
            por = {a["ruta"]: a for a in s["archivos"]}
            self.assertEqual(por["Documentación/plan.md"]["derivado_de_html"], "Documentación/plan.html")
            self.assertEqual(por["Documentación/plan.md"]["titulo"], "Plan")
            self.assertEqual(por["CLAUDE.md"]["zona"], "raiz")
            self.assertNotIn("hunter2", json.dumps(s))
            self.assertEqual(s["por_zona"], {"raiz": 1, "Documentación": 1, "3-claude": 1})

    def test_en_el_repositorio_real_no_entra_lo_procedimental_ni_los_marcadores(self):
        s = publicar.semantica()
        rutas = [a["ruta"] for a in s["archivos"]]
        self.assertIn("DECISIONES.md", rutas)
        self.assertFalse([r for r in rutas if r.startswith("3-claude/departamentos/")])
        self.assertFalse([r for r in rutas if r.endswith("_VACIA.md") or "node_modules" in r])


class Procedimental(unittest.TestCase):
    def test_pisos_construidos_y_por_construir(self):
        p = publicar.procedimental()
        pisos = {x["piso"]: x for x in p["pisos"]}
        self.assertEqual({k: v["agentes_total"] for k, v in pisos.items() if v["agentes_total"]},
                         {"recepcion-triaje": 4, "frontend-ux": 7, "backend-apis": 8, "datos-sql": 5})
        self.assertEqual(p["agentes_total"], 24)
        self.assertEqual(pisos["devops-cloud"]["estado"], "sin construir")
        self.assertEqual(pisos["backend-apis"]["por_modelo"], {"opus": 3, "sonnet": 5})
        self.assertEqual(pisos["recepcion-triaje"]["grafo"], "3-claude/arnes/grafo/recepcion-triaje.json")
        self.assertEqual([o["id"] for o in pisos["backend-apis"]["orquestaciones"]], ["backend-apis"])
        self.assertTrue(all(a["estado"] == "borrador" for a in pisos["frontend-ux"]["agentes"]))


class Episodica(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name) / "episodica"
        self.estado = Estado(Path(self.tmp.name) / "s.sqlite")
        self.addCleanup(self.estado.close)
        grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "recepcion-triaje.json")
        perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "agentes")
        mala = {("revision", 1): Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": "lider-recepcion"}])}
        for corrida, repo, guion in [("c1", "tienda", {}), ("c2", "blog password=hunter2", mala)]:
            Motor(grafo, perfiles, EjecutorSimulado(guion), Trazas.de_grafo(grafo, corrida, self.raiz), AprobadorFijo(True)).correr(repo)
            self.estado.indexar(corrida, self.raiz)
        anotar("c2", 18, "mal", "motivo", self.raiz)  # 18 = la segunda vez que el líder hizo la programación

    def feed(self, alcance=None):
        return publicar.episodica(self.estado, alcance=alcance, raiz_episodica=self.raiz)

    def test_organizada_por_oficina_y_orquestacion(self):
        f = self.feed()
        pisos = {p["piso"]: p for p in f["pisos"]}
        rec = pisos["recepcion-triaje"]["orquestaciones"][0]
        self.assertEqual(rec["orquestacion"], "recepcion-triaje")
        self.assertEqual(rec["totales"]["corridas"], 2)
        self.assertEqual(rec["totales"]["estados"], {"aprobada": 2})
        por_corrida = {c["corrida"]: c for c in rec["corridas"]}
        self.assertEqual(por_corrida["c2"]["vueltas"], 1)
        self.assertEqual(por_corrida["c2"]["anotaciones"], {"bien": 0, "mal": 1})
        self.assertIn("lider-recepcion", por_corrida["c1"]["agentes"])
        self.assertGreater(por_corrida["c1"]["tokens"], 0)
        # las oficinas sin trazas también aparecen, con sus orquestaciones vacías
        self.assertEqual(pisos["backend-apis"]["orquestaciones"][0]["totales"]["corridas"], 0)
        self.assertNotIn("hunter2", json.dumps(f))

    def test_cada_orquestacion_trae_la_vista_por_agente(self):
        pisos = {p["piso"]: p for p in self.feed()["pisos"]}
        rec = pisos["recepcion-triaje"]["orquestaciones"][0]
        ag = {a["agente"]: a for a in rec["agentes"]}
        self.assertEqual(set(ag), {"lider-recepcion", "analista-repositorio", "redactor-encargo", "revisor-ruta"})
        self.assertEqual(ag["lider-recepcion"]["modelo"], "opus")
        self.assertEqual(ag["lider-recepcion"]["llamadas"], 9)  # 4 pasos en c1 y 5 en c2 (uno se repite por la corrección)
        self.assertEqual(ag["lider-recepcion"]["correcciones"], 1)
        self.assertEqual(ag["lider-recepcion"]["anotaciones"], {"bien": 0, "mal": 1})
        self.assertEqual(ag["analista-repositorio"]["llamadas"], 2)
        self.assertEqual(ag["analista-repositorio"]["correcciones"], 0)
        # los agentes de oficinas sin trazas aparecen en cero, cada uno en su orquestación
        fe = pisos["frontend-ux"]["orquestaciones"][0]
        self.assertEqual(len(fe["agentes"]), 7)
        self.assertTrue(all(a["llamadas"] == 0 for a in fe["agentes"]))

    def test_las_trazas_de_un_agente_no_se_mezclan_con_las_de_otro_ni_otra_oficina(self):
        ev = publicar.trazas_de_agente(self.estado, "recepcion-triaje", "analista-repositorio")
        self.assertTrue(ev and all(e["agente"] == "analista-repositorio" for e in ev))
        propias = publicar.trazas_de_agente(self.estado, "recepcion-triaje", "lider-recepcion", "recepcion-triaje")
        self.assertEqual(propias[0]["piso"], "recepcion-triaje")
        with self.assertRaises(PermissionError):
            publicar.trazas_de_agente(self.estado, "recepcion-triaje", "lider-recepcion", "frontend-ux")
        self.assertEqual(publicar.trazas_de_agente(self.estado, "frontend-ux", "lider-frontend"), [])

    def test_cada_corrida_dice_donde_esta_guardada(self):
        pisos = {p["piso"]: p for p in self.feed()["pisos"]}
        rec = pisos["recepcion-triaje"]["orquestaciones"][0]
        self.assertEqual({c["archivo"] for c in rec["corridas"]},
                         {"crudas/recepcion-triaje/principal/c1.jsonl", "crudas/recepcion-triaje/principal/c2.jsonl"})

    def test_una_oficina_solo_recibe_lo_suyo(self):
        f = self.feed("recepcion-triaje")
        self.assertEqual([p["piso"] for p in f["pisos"]], ["recepcion-triaje"])
        self.assertEqual(self.feed("backend-apis")["pisos"][0]["totales"]["corridas"], 0)

    def test_abrir_una_traza_respeta_el_alcance(self):
        self.assertGreater(len(publicar.traza(self.estado, "c1")), 10)  # el hangar de Memoria
        self.assertGreater(len(publicar.traza(self.estado, "c1", "recepcion-triaje")), 10)
        with self.assertRaises(PermissionError):
            publicar.traza(self.estado, "c1", "frontend-ux")
        with self.assertRaises(KeyError):
            publicar.traza(self.estado, "no-existe")

    def test_publicar_escribe_los_tres_monitores_y_la_oficina_solo_el_suyo(self):
        salida = Path(self.tmp.name) / "feed"
        ind = publicar.publicar(salida, self.estado, raiz_episodica=self.raiz)
        self.assertEqual([m["id"] for m in ind["monitores"]], ["semantica", "episodica", "procedimental"])
        for n in ("indice", "semantica", "episodica", "procedimental"):
            self.assertIn("version", json.loads((salida / f"{n}.json").read_text(encoding="utf-8")))
        sal2 = Path(self.tmp.name) / "oficina"
        ind2 = publicar.publicar(sal2, self.estado, "recepcion-triaje", raiz_episodica=self.raiz)
        self.assertEqual([m["id"] for m in ind2["monitores"]], ["episodica"])
        self.assertFalse((sal2 / "semantica.json").exists())


if __name__ == "__main__":
    unittest.main()
