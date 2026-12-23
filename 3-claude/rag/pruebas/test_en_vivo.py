"""Pruebas del grupo «D · En vivo»: latencia p50/p95, alertas por umbral y evals en línea apagado."""
import json
import random
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import en_vivo  # noqa: E402
from observabilidad import Observabilidad  # noqa: E402
from test_observabilidad import CON_PASOS, REDACCION, SECRETA, Reloj  # noqa: E402

REGLAS = [{"id": "calidad", "indicador": "calidad_pct", "op": "<", "umbral": 90},
          {"id": "latencia", "indicador": "latencia_p95_ms", "op": ">", "umbral": 5000},
          {"id": "fidelidad", "indicador": "fidelidad_real", "op": "<", "umbral": 0.85},
          {"id": "rota", "indicador": "no-existe", "op": ">", "umbral": 1}]


class Piezas(unittest.TestCase):
    def test_percentil_por_rango_mas_cercano(self):
        v = list(range(1, 101))
        self.assertEqual((en_vivo.percentil(v, 50), en_vivo.percentil(v, 95)), (50, 95))
        self.assertIsNone(en_vivo.percentil([None], 95))

    def test_latencia_por_paso_y_total_con_redaccion(self):
        uso = [{"ms": 400, "ms_buscar": 150, "ms_reordenar": 250}, {"ms": 600, "ms_buscar": 200, "ms_reordenar": 400}]
        reds = [{"ms": 4000, "ms_busqueda": 400}, {"ms": 6000, "ms_busqueda": 600}]
        lat = en_vivo.latencia(uso, reds)
        pasos = {p["paso"]: p for p in lat["pasos"]}
        self.assertEqual((pasos["buscar"]["p95"], pasos["redactar"]["p50"], lat["total"]["p95"], lat["paso_mas_lento"]),
                         (200, 4000, 6600, "redactar"))

    def test_las_alertas_comparan_con_el_umbral_y_sin_dato_no_disparan(self):
        salud = {"calidad": {"principal": {"aciertos": 30, "total": 32}}, "uso": {"busquedas": 0, "no_se": 0}}
        lat = {"total": {"p95": 6100}}
        a = en_vivo.alertas(salud, lat, None, REGLAS)
        estados = {r["id"]: r["estado"] for r in a["reglas"]}
        self.assertEqual(estados, {"calidad": "en-orden", "latencia": "disparada", "fidelidad": "sin-datos"})   # la rota se ignora
        self.assertEqual(a["disparadas"], 1)

    def test_evals_en_linea_apagado_dice_lo_que_falta(self):
        with tempfile.TemporaryDirectory() as t:
            feed = Path(t)
            (feed / "rag-analisis.json").write_text(json.dumps({"combinaciones": [{"id": "juez", "detalle": {"disponible": False, "faltan": 30}}]}), encoding="utf-8")
            e = en_vivo.evals_en_linea({"evals_en_linea": {"permiso": False, "muestra_pct": 10}}, 20, 0.05, feed)
        req = {r["id"]: r for r in e["requisitos"]}
        self.assertFalse(e["activo"])
        self.assertEqual((req["hoja"]["detalle"], req["concordancia"]["cumple"], req["permiso"]["cumple"], req["muestreo"]["cumple"]),
                         ("te faltan 30", None, False, False))
        self.assertEqual((e["costo_semana_usd"], e["faltan"]), (0.1, 4))

    def test_sin_corrida_del_juez_no_se_inventa_el_costo(self):
        with tempfile.TemporaryDirectory() as t:
            self.assertIsNone(en_vivo.costo_por_juicio(Path(t)))
            e = en_vivo.evals_en_linea({}, 5, None, Path(t))
        self.assertIsNone(e["costo_semana_usd"])
        self.assertIn("primera corrida", e["requisitos"][2]["detalle"])


class EnLaSalud(unittest.TestCase):
    def test_la_salud_trae_latencia_alertas_y_evals_sin_textos_en_disco(self):
        with tempfile.TemporaryDirectory() as t:
            base = Path(t)
            (base / "res").mkdir()
            cfg = base / "en-vivo.json"
            cfg.write_text(json.dumps({"alertas": REGLAS}), encoding="utf-8")
            obs = Observabilidad(carpeta=base / "obs", resultados=base / "res", db=base / "x.sqlite", reloj=Reloj(),
                                 azar=random.Random(1), config_en_vivo=cfg, feed=base / "feed")
            obs.registrar_busqueda("c", SECRETA, CON_PASOS)
            obs.registrar_redaccion("c", SECRETA, REDACCION)
            s = obs.salud()
            disco = "".join(f.read_text(encoding="utf-8") for f in (base / "obs").glob("*"))
        self.assertEqual(s["latencia"]["total"]["p95"], 5320.0)
        self.assertEqual({r["id"]: r["estado"] for r in s["alertas"]["reglas"]}["latencia"], "disparada")
        self.assertFalse(s["evals_en_linea"]["activo"])
        self.assertNotIn(SECRETA, disco)


if __name__ == "__main__":
    unittest.main()
