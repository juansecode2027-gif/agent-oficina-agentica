"""La tabla única de nombres visibles (decisión A78): todos los que muestran un nombre leen la misma tabla. Sin llamar a Claude.

    python -I -m unittest discover -s 3-claude/memoria/pruebas -p "test_nombres.py" -v
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

REAL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REAL / "memoria"))
sys.path.insert(0, str(REAL / "arnes" / "motor"))
sys.path.insert(0, str(REAL / "arnes" / "topes"))

import archivador as A  # noqa: E402
import dashboard as D  # noqa: E402
import estimador_gasto as G  # noqa: E402
import nombres as N  # noqa: E402
import panel_agentes as P  # noqa: E402


class Tabla(unittest.TestCase):
    def test_cada_departamento_de_la_torre_esta_en_la_tabla(self):
        carpetas = {d.name for d in (REAL / "departamentos").iterdir() if d.is_dir() and not d.name.startswith("_")}
        self.assertEqual(carpetas, set(N.oficinas()), "un departamento sin nombre en la tabla (o un nombre sin carpeta)")

    def test_los_ids_y_los_botones_no_se_repiten(self):
        ofis = N.oficinas()
        recorridos = [o["id"] for e in N.cargar()["edificios"] for o in e["oficinas"]]
        self.assertEqual(len(recorridos), len(set(recorridos)))
        botones = [o["boton"] for o in ofis.values()]
        self.assertEqual(len(botones), len(set(botones)))

    def test_el_orden_de_la_torre_nombra_solo_departamentos_que_existen(self):
        self.assertEqual(set(N.orden_torre()), set(N.oficinas()))
        self.assertEqual(len(N.orden_torre()), len(set(N.orden_torre())))

    def test_los_nombres_de_AI_Engineering_y_DevOps_dicen_donde_esta_el_LLMOps(self):    # A77
        self.assertEqual(N.nombre_de("ai-engineering"), "AI Engineering y LLMOps")
        self.assertEqual(N.nombre_de("devops-cloud"), "DevOps y LLMOps de producción")
        self.assertEqual(N.oficinas()["ai-engineering"]["edificio"]["nombre"], "AI Engineer y LLMOps")

    def test_el_boton_de_backend_tiene_nombre_propio(self):
        self.assertEqual(N.boton_de("backend-apis"), "AGENTES BACKEND")
        self.assertEqual(N.boton_de("frontend-ux"), "AGENTES FRONTEND")

    def test_un_piso_que_la_tabla_no_conoce_sale_legible_y_no_rompe(self):
        self.assertEqual(N.nombre_de("piso-nuevo"), "Piso Nuevo")
        self.assertEqual(N.boton_de("piso-nuevo"), "AGENTES PISO NUEVO")

    def test_los_identificadores_no_cambian(self):
        # A77: el nombre visible cambia, el id no
        self.assertTrue({"ai-engineering", "devops-cloud", "frontend-ux", "backend-apis", "datos-sql"} <= set(N.oficinas()))

    def test_se_puede_leer_otra_tabla(self):
        with tempfile.TemporaryDirectory() as t:
            ruta = Path(t) / "n.json"
            ruta.write_text(json.dumps({"orden_torre": ["x"], "edificios": [{"id": "e", "nombre": "Edificio", "oficinas": [{"id": "x", "nombre": "Equis"}]}]}), encoding="utf-8")
            self.assertEqual(N.nombre_de("x", ruta), "Equis")
            self.assertEqual(N.boton_de("x", ruta), "AGENTES EQUIS")        # sin `boton`, se arma con el nombre
            self.assertEqual(N.edificios(ruta), {"e": "Edificio"})


class TodosLeenLaMisma(unittest.TestCase):
    """Si alguien vuelve a escribir un nombre a mano en uno de estos lugares, esta clase lo atrapa."""

    def test_el_dashboard(self):
        self.assertEqual(dict(D.DEPARTAMENTOS), {p: N.nombre_de(p) for p in N.orden_torre()})
        self.assertEqual(D.NOMBRES_PISO["ai-engineering"], N.nombre_de("ai-engineering"))

    def test_la_tabla_de_modelos(self):
        for piso, nombre in G.PISOS.items():
            self.assertEqual(nombre, N.nombre_de(piso))

    def test_el_panel_de_agentes_con_el_nombre_y_el_boton_de_la_tabla(self):
        deptos = {d["id"]: d for d in P.panel(REAL)["departamentos"]}
        self.assertIn("backend-apis", deptos)
        for piso, d in deptos.items():
            self.assertEqual((d["nombre"], d["boton"]), (N.nombre_de(piso), N.boton_de(piso)), piso)

    def test_el_archivador(self):
        edif_de, nombres_ofi, nombres_edif = A._grupos(None)
        for piso, o in N.oficinas().items():
            self.assertEqual(nombres_ofi[piso], o["nombre"])
            self.assertEqual(edif_de[piso], (o["edificio"]["id"], o["edificio"]["nombre"]))
        self.assertEqual(nombres_edif, N.edificios())


if __name__ == "__main__":
    unittest.main()
