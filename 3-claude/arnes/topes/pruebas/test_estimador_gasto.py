"""Pruebas del estimador de gasto y de la tabla de modelos (sin gastar tokens).

    python -I -m unittest discover -s 3-claude/arnes/topes/pruebas -v
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "topes"))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import estimador_gasto as E  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402

FICHAS = RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes"


class Costos(unittest.TestCase):
    def test_los_agentes_son_las_fichas_y_trae_el_orden_del_grafo(self):
        lista = E.agentes()
        self.assertEqual({a["id"] for a in lista}, set(cargar_perfiles(FICHAS)))
        self.assertEqual(lista[0]["id"], "analista-ia")        # el primer paso del grafo
        self.assertEqual(len({a["id"] for a in lista}), len(lista))

    def test_el_recorrido_de_hoy_suma_un_paso_por_agente(self):
        lista, costos = E.agentes(), E.costos_por_paso()
        opus = sum(1 for a in lista if a["modelo"] == "opus")
        sonnet = sum(1 for a in lista if a["modelo"] == "sonnet")
        self.assertEqual((opus, sonnet), (3, 9))
        self.assertEqual(E.costo_recorrido(lista, {}, costos, "bajo"), round(3 * 0.15 + 9 * 0.05, 4))
        self.assertEqual(E.costo_recorrido(lista, {}, costos, "medio"), round(3 * 0.15 + 9 * 0.065, 4))
        self.assertEqual(E.costo_recorrido(lista, {}, costos, "alto"), round(3 * 0.15 + 9 * 0.08, 4))

    def test_pasar_los_opus_a_sonnet_baja_lo_que_se_dijo(self):
        todos = next(e for e in E.escenarios() if e["nombre"].startswith("Pasar los 3 Opus"))
        self.assertEqual(todos["reduccion"], {"bajo": -33.3, "medio": -24.6, "alto": -17.9})
        uno = next(e for e in E.escenarios() if e["nombre"].endswith("Revisor de seguridad y costos de IA") and e["nombre"].count(",") == 0)
        self.assertEqual(uno["reduccion"]["medio"], -8.2)

    def test_hoy_no_cambia_nada_y_va_primero(self):
        esc = E.escenarios()
        self.assertEqual((esc[0]["nombre"], esc[0]["reduccion"]), ("Hoy", {"bajo": 0.0, "medio": 0.0, "alto": 0.0}))
        self.assertEqual(len(esc), 1 + 7)                       # las 7 combinaciones no vacías de 3 agentes
        medios = [e["reduccion"]["medio"] for e in esc[1:]]
        self.assertEqual(medios, sorted(medios))                # de la que más ahorra a la que menos

    def test_una_meta_dice_que_cambios_la_alcanzan_y_si_aguantan_el_peor_caso(self):
        r = E.para_meta(porcentaje=20)
        self.assertEqual([e["nombre"] for e in r], ["Pasar los 3 Opus a Sonnet"])
        self.assertFalse(r[0]["peor_caso_alcanza"])             # −17,9 % en el caso pesimista no llega a 20
        self.assertTrue(E.para_meta(porcentaje=10)[0]["peor_caso_alcanza"])
        self.assertEqual(E.para_meta(porcentaje=50), [])

    def test_un_modelo_sin_costo_medido_no_se_inventa(self):
        lista = [{"id": "a", "modelo": "haiku"}, {"id": "b", "modelo": "sonnet"}]
        costos = {"sonnet": {"bajo": 0.05, "medio": 0.065, "alto": 0.08}}
        self.assertIsNone(E.costo_recorrido(lista, {}, costos, "medio"))
        self.assertEqual(E.costo_recorrido(lista, {"a": "sonnet"}, costos, "medio"), 0.13)


class TablaDeModelos(unittest.TestCase):
    def test_modelos_md_no_se_queda_distinto_de_las_fichas(self):
        """Si cambia una ficha, el costo medido o el grafo, hay que regenerar el archivo: `estimador_gasto.py --escribir`."""
        esperado = E.modelos_md()
        actual = (RAIZ_CLAUDE / "arnes" / "topes" / "modelos.md").read_text(encoding="utf-8")
        self.assertEqual(actual.strip(), esperado.strip(), "modelos.md está desactualizado: corre estimador_gasto.py --escribir")

    def test_cada_agente_aparece_con_su_modelo_su_tope_y_su_evidencia_pendiente(self):
        md = E.modelos_md()
        for a in E.agentes():
            fila = next(l for l in md.splitlines() if l.startswith(f"| {a['nombre']} |"))
            self.assertIn(a["modelo"].capitalize(), fila)
            self.assertIn("40.000", fila)
            self.assertIn("pendiente: experimento E01", fila)

    def test_los_decimales_y_las_comas_del_texto_no_se_dañan(self):
        md = E.modelos_md()
        self.assertIn("0,05 a 0,08", md)
        self.assertIn("≈ 0,15", md)
        self.assertNotIn("0.05", md)
        self.assertIn("(diseño, plan, seguridad), así que", md)

    def test_con_evidencia_la_fila_la_muestra(self):
        ev = {"revisor-seguridad-costos-ia": {"fecha": "2026-11-20", "resumen": "Sonnet empata en calidad"}}
        fila = next(l for l in E.modelos_md(evidencia=ev).splitlines() if l.startswith("| Revisor de seguridad"))
        self.assertIn("Sonnet empata en calidad (2026-11-20)", fila)
        self.assertNotIn("pendiente", fila)

    def test_el_archivo_de_evidencia_se_lee_si_existe(self):
        with tempfile.TemporaryDirectory() as tmp:
            raiz = Path(tmp)
            for sub in ("departamentos/ai-engineering/agentes", "arnes/topes", "arnes/grafo", "memoria/panel"):
                (raiz / sub).mkdir(parents=True)
            for f in FICHAS.glob("*.md"):
                (raiz / "departamentos/ai-engineering/agentes" / f.name).write_text(f.read_text(encoding="utf-8"), encoding="utf-8")
            (raiz / "memoria/panel/mediciones-fabrica.json").write_text(
                (RAIZ_CLAUDE / "memoria/panel/mediciones-fabrica.json").read_text(encoding="utf-8"), encoding="utf-8")
            (raiz / "arnes/topes/evidencia-modelos.json").write_text(json.dumps({"lider-ai-engineering": {"fecha": "2026-11-21", "resumen": "Sigue en Opus"}}), encoding="utf-8")
            self.assertIn("Sigue en Opus (2026-11-21)", E.modelos_md(raiz))


if __name__ == "__main__":
    unittest.main()
