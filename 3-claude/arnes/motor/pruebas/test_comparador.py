"""Pruebas de regresión (A67): el comparador de versiones, sin gastar tokens. Corridas inventadas en un historial temporal."""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

import comparador as K  # noqa: E402
from aprobacion import AprobadorFijo  # noqa: E402
from ejecutor import EjecutorSimulado  # noqa: E402
from historial import resumen_de_corrida  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from trazas import Trazas, leer  # noqa: E402


def paso(agente, tokens, ficha="0.1.0", calidad=None, usd=0.1, falsas=0, modelo="sonnet"):
    p = {"paso": "x", "agente": agente, "modelo": modelo, "intento": 1, "tokens": tokens, "costo_estimado_usd": usd, "ficha": {"version": ficha, "estado": "borrador"}}
    if calidad is not None:
        p["calificacion"] = {"total": 4, "cumplen": [], "bloquean": 0, "completa": True, "calidad": calidad}
    if falsas:
        p["fuentes"] = {"total": 4, "verificadas": 4 - falsas, "falsas": falsas, "sin_comprobar": 0}
    return p


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.hist = Path(self.tmp.name)

    def corrida(self, cid, ficha, tokens, calidad, devoluciones=0, estado="aprobada", caso="f01", falsas=0, piso="frontend-ux", agente="lider-frontend"):
        d = {"version": 1, "corrida": cid, "piso": piso, "caso": caso, "inicio": f"2026-11-16T10:{len(list(self.hist.glob('*.json'))):02d}:00", "estado": estado,
             "vueltas": devoluciones, "tokens": tokens, "pasos": [paso(agente, tokens, ficha, calidad, falsas=falsas)],
             "correcciones": [{"paso": "x", "vuelta": i + 1, "responsables": [agente], "vuelve_a": "x"} for i in range(devoluciones)]}
        (self.hist / f"{cid}.json").write_text(json.dumps(d), encoding="utf-8")

    def comparar(self, a="0.1.0", b="0.2.0", **kw):
        c = K.leer("frontend-ux", self.hist, kw.get("caso"))
        x, y = K.agrupar(c, "lider-frontend", "ficha", a, b)
        return K.comparar(x, y, que_cambio=f"ficha {a} → {b}")

    def tres(self, version, tokens, calidad, **kw):
        for i in range(3):
            self.corrida(f"{version}-{i}", version, tokens, calidad, **kw)


class Veredicto(Base):
    def test_mejoro_si_ahorra_tokens_sin_bajar_la_calidad(self):
        self.tres("0.1.0", 100_000, 85.0)
        self.tres("0.2.0", 80_000, 85.0)
        r = self.comparar()
        self.assertEqual((r["veredicto"], r["evidencia"]), ("mejoró", "suficiente"))
        self.assertEqual(r["diferencias"]["tokens_pct"], -20.0)
        self.assertIn("tokens bajaron 20,0 %".replace(",", "."), " ".join(r["motivos"]).replace(",", "."))

    def test_empeoro_si_la_calidad_baja_mas_de_la_tolerancia_aunque_ahorre(self):
        self.tres("0.1.0", 100_000, 88.0)
        self.tres("0.2.0", 70_000, 80.0)
        r = self.comparar()
        self.assertEqual(r["veredicto"], "empeoró")
        self.assertTrue(any("calidad bajó" in m for m in r["motivos"]))

    def test_una_caida_dentro_de_la_tolerancia_no_cuenta(self):
        self.tres("0.1.0", 100_000, 85.0)
        self.tres("0.2.0", 100_000, 84.5)
        self.assertEqual(self.comparar()["veredicto"], "igual")

    def test_empeoro_si_suben_las_devoluciones(self):
        self.tres("0.1.0", 100_000, 85.0, devoluciones=0)
        self.tres("0.2.0", 70_000, 85.0, devoluciones=1)
        r = self.comparar()
        self.assertEqual(r["veredicto"], "empeoró")
        self.assertTrue(any("devoluciones" in m for m in r["motivos"]))

    def test_empeoro_si_aparecen_fuentes_falsas(self):
        self.tres("0.1.0", 100_000, 85.0)
        self.tres("0.2.0", 90_000, 85.0, falsas=1)
        self.assertEqual(self.comparar()["veredicto"], "empeoró")

    def test_empeoro_si_baja_la_parte_de_corridas_aprobadas(self):
        self.tres("0.1.0", 100_000, 85.0)
        self.corrida("n0", "0.2.0", 80_000, 90.0)
        self.corrida("n1", "0.2.0", 80_000, 90.0)
        self.corrida("n2", "0.2.0", 80_000, 90.0, estado="escalada")
        r = self.comparar()
        self.assertEqual(r["veredicto"], "empeoró")
        self.assertTrue(any("aprobadas" in m for m in r["motivos"]))

    def test_mejoro_si_sube_la_calidad_aunque_los_tokens_no_cambien(self):
        self.tres("0.1.0", 100_000, 80.0)
        self.tres("0.2.0", 100_000, 84.0)
        self.assertEqual(self.comparar()["veredicto"], "mejoró")

    def test_igual_si_nada_supera_las_tolerancias(self):
        self.tres("0.1.0", 100_000, 85.0)
        self.tres("0.2.0", 98_000, 85.0)
        r = self.comparar()
        self.assertEqual(r["veredicto"], "igual")
        self.assertEqual(r["motivos"], ["ninguna diferencia supera las tolerancias"])

    def test_poca_evidencia_con_menos_de_tres_corridas_por_lado(self):
        self.corrida("a0", "0.1.0", 100_000, 85.0)
        self.corrida("b0", "0.2.0", 70_000, 85.0)
        r = self.comparar()
        self.assertEqual((r["veredicto"], r["evidencia"]), ("mejoró", "poca"))

    def test_sin_corridas_de_un_lado_dice_sin_datos_y_no_inventa(self):
        self.tres("0.1.0", 100_000, 85.0)
        r = self.comparar()
        self.assertEqual((r["veredicto"], r["diferencias"]), ("sin datos", {}))
        self.assertIn("faltan corridas", r["motivos"][0])

    def test_sin_calificacion_la_calidad_no_se_compara_y_se_dice(self):
        self.tres("0.1.0", 100_000, None)
        self.tres("0.2.0", 80_000, None)
        r = self.comparar()
        self.assertEqual(r["veredicto"], "mejoró")
        self.assertIsNone(r["diferencias"]["calidad"])
        self.assertTrue(any("no se pudo comparar" in m for m in r["motivos"]))

    def test_un_costo_que_falta_deja_el_total_en_nulo_no_en_cero(self):
        self.tres("0.1.0", 100_000, 85.0)
        for i in range(3):
            d = {"version": 1, "corrida": f"n{i}", "piso": "frontend-ux", "caso": "f01", "inicio": f"2026-11-17T10:0{i}:00", "estado": "aprobada", "vueltas": 0,
                 "tokens": 80_000, "pasos": [paso("lider-frontend", 80_000, "0.2.0", 85.0, usd=None)], "correcciones": []}
            (self.hist / f"n{i}.json").write_text(json.dumps(d), encoding="utf-8")
        r = self.comparar()
        self.assertIsNone(r["b"]["costo_usd"])
        self.assertIsNone(r["diferencias"]["costo_usd"])


class Agrupar(Base):
    def test_agrupa_por_la_version_del_agente_y_no_mezcla_casos_ni_pisos(self):
        self.tres("0.1.0", 100_000, 85.0)
        self.tres("0.2.0", 80_000, 85.0)
        self.corrida("otro-caso", "0.2.0", 1, 1.0, caso="f02")
        self.corrida("otro-piso", "0.2.0", 1, 1.0, piso="backend-apis")
        c = K.leer("frontend-ux", self.hist, "f01")
        a, b = K.agrupar(c, "lider-frontend", "ficha", "0.1.0", "0.2.0")
        self.assertEqual((len(a), len(b)), (3, 3))
        self.assertEqual(len(K.leer("frontend-ux", self.hist)), 7)        # sin caso, entran todas las del piso

    def test_se_puede_comparar_por_modelo(self):
        for i, (m, t) in enumerate((("opus", 100_000),) * 3 + (("sonnet", 90_000),) * 3):
            d = {"version": 1, "corrida": f"m{i}", "piso": "frontend-ux", "caso": "f01", "inicio": f"2026-11-16T10:0{i}:00", "estado": "aprobada", "vueltas": 0,
                 "tokens": t, "pasos": [paso("lider-frontend", t, "0.1.0", 85.0, modelo=m)], "correcciones": []}
            (self.hist / f"m{i}.json").write_text(json.dumps(d), encoding="utf-8")
        a, b = K.agrupar(K.leer("frontend-ux", self.hist), "lider-frontend", "modelo", "opus", "sonnet")
        self.assertEqual((len(a), len(b)), (3, 3))
        self.assertEqual(K.comparar(a, b)["veredicto"], "mejoró")

    def test_un_archivo_danado_no_tumba_la_lectura(self):
        self.tres("0.1.0", 100_000, 85.0)
        (self.hist / "roto.json").write_text("{no es json", encoding="utf-8")
        self.assertEqual(len(K.leer("frontend-ux", self.hist)), 3)

    def test_por_ids_toma_exactamente_esas_corridas(self):
        self.tres("0.1.0", 100_000, 85.0)
        a, b = K.por_ids(K.leer("frontend-ux", self.hist), ["0.1.0-0"], ["0.1.0-1", "0.1.0-2"])
        self.assertEqual((len(a), len(b)), (1, 2))


class Reporte(Base):
    def test_el_reporte_md_dice_el_veredicto_las_cifras_y_que_no_aplica_nada(self):
        self.tres("0.1.0", 100_000, 85.0)
        self.tres("0.2.0", 80_000, 85.0)
        md = K.reporte_md(self.comparar(), "frontend-ux")
        self.assertIn("✅ Mejoró", md)
        self.assertIn("| Tokens | 100.000 | 80.000 | −20,0 % |".replace("−", "-"), md.replace("−", "-"))
        self.assertIn("lider-frontend", md)
        self.assertIn("no aplica nada", md)

    def test_sin_datos_el_reporte_no_trae_tablas_inventadas(self):
        md = K.reporte_md(K.comparar([], []), "frontend-ux")
        self.assertIn("Sin datos", md)
        self.assertNotIn("| Tokens |", md)

    def test_la_linea_de_comandos_escribe_json_y_md(self):
        self.tres("0.1.0", 100_000, 85.0)
        self.tres("0.2.0", 80_000, 85.0)
        salida = Path(self.tmp.name) / "out"
        K.SALIDA = salida
        with contextlib.redirect_stdout(io.StringIO()):
            K.main(["--piso", "frontend-ux", "--caso", "f01", "--agente", "lider-frontend", "--a", "0.1.0", "--b", "0.2.0", "--historial", str(self.hist), "--escribir"])
        archivos = sorted(p.suffix for p in (salida / "frontend-ux").iterdir())
        self.assertEqual(archivos, [".json", ".md"])
        j = json.loads(next((salida / "frontend-ux").glob("*.json")).read_text(encoding="utf-8"))
        self.assertEqual((j["veredicto"], j["caso"], j["piso"]), ("mejoró", "f01", "frontend-ux"))


class DeLaTrazaAlComparador(unittest.TestCase):
    """Que el caso viaje desde el lanzador hasta el historial: sin eso no hay con qué agrupar."""

    def test_el_caso_queda_en_la_traza_y_en_el_historial(self):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
            g = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "frontend-ux.json")
            p = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "frontend-ux" / "agentes")
            trazas = Trazas.de_grafo(g, "r1", Path(t))
            Motor(g, p, EjecutorSimulado(), trazas, AprobadorFijo(True)).correr(repo="repo-x", caso="f01")
            self.assertEqual(resumen_de_corrida(leer("r1", Path(t)))["caso"], "f01")
            trazas2 = Trazas.de_grafo(g, "r2", Path(t))
            Motor(g, p, EjecutorSimulado(), trazas2, AprobadorFijo(True)).correr(repo="repo-x")
            self.assertIsNone(resumen_de_corrida(leer("r2", Path(t)))["caso"])


class VersionesDeLasFichas(unittest.TestCase):
    def test_las_corridas_reales_anotan_la_version_de_la_ficha_que_se_compara(self):
        """El comparador agrupa por `ficha.version`; el historial la trae desde A47. Si un día deja de venir, esta prueba lo dice."""
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
            g = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "frontend-ux.json")
            p = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "frontend-ux" / "agentes")
            Motor(g, p, EjecutorSimulado(), Trazas.de_grafo(g, "v1", Path(t)), AprobadorFijo(True)).correr(repo="r")
            resumen = resumen_de_corrida(leer("v1", Path(t)))
            self.assertIn(K.version_en(resumen, "lider-frontend", "ficha"), (None, p["lider-frontend"].version))


if __name__ == "__main__":
    unittest.main()
