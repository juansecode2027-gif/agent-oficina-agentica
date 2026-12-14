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
    def test_las_tablas_no_se_quedan_distintas_de_las_fichas(self):
        """Si cambia una ficha, el costo medido, el grafo o el historial, hay que regenerar: `estimador_gasto.py --escribir`."""
        for piso in E.PISOS:
            esperado = E.modelos_md(piso=piso)
            actual = (RAIZ_CLAUDE / "arnes" / "topes" / E.archivo_md(piso)).read_text(encoding="utf-8")
            self.assertEqual(actual.strip(), esperado.strip(), f"{E.archivo_md(piso)} está desactualizado: corre estimador_gasto.py --escribir")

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



def paso(agente, usd, ms, nombre="x"):
    return {"paso": nombre, "agente": agente, "intento": 1, "tokens": 1000, "costo_estimado_usd": usd, "duracion_ms": ms}


class TablaPorDepartamento(unittest.TestCase):
    """A65: el punto M1 (modelo, precisión, costo y latencia) para AI Engineering, Frontend y Backend."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.hist = Path(self.tmp.name)

    def corrida(self, cid, pasos, correcciones=(), piso="frontend-ux"):
        (self.hist / f"{cid}.json").write_text(json.dumps({"version": 1, "corrida": cid, "piso": piso, "inicio": "2026-11-16T10:00:00",
                                                           "pasos": pasos, "correcciones": list(correcciones)}), encoding="utf-8")

    def fila(self, filas, id_):
        return next(f for f in filas if f["id"] == id_)

    def test_los_cinco_departamentos_tienen_sus_agentes_y_modelos(self):
        cuenta = {p: (len(E.agentes(piso=p)), sum(1 for a in E.agentes(piso=p) if a["modelo"] == "opus")) for p in E.PISOS}
        self.assertEqual(cuenta, {"ai-engineering": (12, 3), "frontend-ux": (7, 1), "backend-apis": (8, 3), "datos-sql": (5, 3), "recepcion-triaje": (4, 1), "devops-cloud": (4, 2)})

    def test_sin_corridas_costo_y_latencia_salen_de_la_prueba_de_humo_y_el_acierto_sin_datos(self):
        f = self.fila(E.tabla_modelos(piso="frontend-ux", historial=self.hist), "ingeniero-componentes")
        self.assertEqual(f["costo"]["fuente"], "prueba de humo")
        self.assertEqual((f["latencia"]["fuente"], f["latencia"]["min_s"], f["latencia"]["max_s"]), ("prueba de humo", 9, 18))
        self.assertIsNone(f["acierto"]["valor"])
        self.assertEqual(f["acierto"]["motivo"], "sin datos todavía")

    def test_los_que_solo_revisan_no_se_miden_con_devoluciones(self):
        filas = E.tabla_modelos(piso="frontend-ux", historial=self.hist)
        self.assertIn("calibrar al juez", self.fila(filas, "revisor-calidad")["acierto"]["motivo"])
        self.assertIn("calibrar al juez", self.fila(filas, "tester-frontend")["acierto"]["motivo"])
        self.assertEqual(self.fila(filas, "disenador-ux-ui")["acierto"]["motivo"], "sin datos todavía")   # también hace la maqueta

    def test_con_corridas_salen_la_mediana_de_costo_y_latencia_y_el_acierto(self):
        self.corrida("c1", [paso("ingeniero-componentes", 0.10, 20_000)], [{"paso": "pruebas", "vuelta": 1, "responsables": ["ingeniero-componentes"]}])
        self.corrida("c2", [paso("ingeniero-componentes", 0.12, 30_000)])
        self.corrida("c3", [paso("ingeniero-componentes", 0.20, 70_000)])
        f = self.fila(E.tabla_modelos(piso="frontend-ux", historial=self.hist), "ingeniero-componentes")
        self.assertEqual(f["costo"], {"fuente": "corridas", "mediana_usd": 0.12, "pasos": 3})
        self.assertEqual(f["latencia"], {"fuente": "corridas", "mediana_s": 30.0, "max_s": 70.0, "pasos": 3})
        self.assertEqual(f["acierto"], {"valor": 0.667, "aceptadas": 2, "corridas": 3})

    def test_un_costo_que_falta_no_se_cuenta_como_cero(self):
        self.corrida("c1", [paso("ingeniero-componentes", None, None), paso("ingeniero-componentes", 0.3, 10_000, "y")])
        f = self.fila(E.tabla_modelos(piso="frontend-ux", historial=self.hist), "ingeniero-componentes")
        self.assertEqual((f["costo"]["mediana_usd"], f["costo"]["pasos"]), (0.3, 1))

    def test_las_corridas_de_otro_departamento_no_cuentan(self):
        self.corrida("a1", [paso("ingeniero-componentes", 9.0, 99_000)], piso="ai-engineering")
        f = self.fila(E.tabla_modelos(piso="frontend-ux", historial=self.hist), "ingeniero-componentes")
        self.assertEqual(f["costo"]["fuente"], "prueba de humo")

    def test_la_tabla_md_muestra_las_cuatro_columnas_del_checklist(self):
        self.corrida("c1", [paso("lider-frontend", 0.14, 12_500)])
        md = E.modelos_md(piso="frontend-ux", historial=self.hist)
        self.assertIn("| Costo por paso (US$) | Latencia por paso | Acierto al primer intento |", md)
        fila = next(l for l in md.splitlines() if l.startswith("| Líder Frontend |"))
        self.assertIn("0,140 (mediana de 1 pasos)", fila)
        self.assertIn("12,5 s (mediana; máx. 12,5 s)", fila)
        self.assertIn("100 % (1 de 1 corridas)", fila)
        self.assertIn("Con datos de corridas reales: 1 de 7", md)

    def test_un_solo_opus_se_llama_por_su_nombre(self):
        esc = E.escenarios(piso="frontend-ux")
        self.assertEqual([e["nombre"] for e in esc], ["Hoy", "Pasar a Sonnet: Líder Frontend"])


if __name__ == "__main__":
    unittest.main()
