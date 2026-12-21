"""Pruebas de la calibración del juez LLM (A117): todo determinístico, sin tokens."""
import json
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import calibracion_juez as cal  # noqa: E402

FRAG = [{"cita": "a.md › A", "texto": "Máximo 3 vueltas."}, {"cita": "b.md › B", "texto": "Otra cosa."}]


def resp(resumen, puntos=()):
    return {"resumen": resumen, "puntos": [{"texto": p, "citas": [1]} for p in puntos], "citas": [1], "aviso": "", "no_se": False,
            "respuesta": resumen}


class Preguntas(unittest.TestCase):
    def test_47_con_respuesta_y_30_de_calibracion_solo_de_ajuste(self):
        qs = cal.preguntas_con_respuesta()
        self.assertEqual(len(qs), 47)
        self.assertEqual(sum(1 for q in qs if q["particion"] == "validacion"), 15)
        elegidas = cal.elegir_calibracion(qs)
        self.assertEqual(len(elegidas), 30)
        self.assertTrue(all(q["particion"] == "ajuste" for q in elegidas))
        self.assertEqual(elegidas, cal.elegir_calibracion(list(reversed(qs))))   # fija: no depende del orden


class Malas(unittest.TestCase):
    def test_contradicha_cambia_la_cifra_o_el_si_no(self):
        self.assertEqual(cal.malograr(resp("Máximo 3 vueltas."), resp("x"), "contradicha")["respuesta"]["resumen"], "Máximo 6 vueltas.")
        self.assertEqual(cal.malograr(resp("No, solo busca."), resp("x"), "contradicha")["respuesta"]["resumen"], "Sí, solo busca.")

    def test_contradicha_sin_que_cambiar_cae_en_mezclada(self):
        m = cal.malograr(resp("Lo decide Juanse."), resp("Otra", ["idea ajena"]), "contradicha")
        self.assertEqual(m["tipo"], "mezclada")
        self.assertEqual(m["respuesta"]["puntos"][-1]["texto"], "idea ajena")
        self.assertIn("• idea ajena [1]", m["respuesta"]["respuesta"])

    def test_ajena_reemplaza_la_respuesta(self):
        m = cal.malograr(resp("Lo mío", ["a"]), resp("Lo de otra pregunta", ["b"]), "ajena")
        self.assertEqual((m["respuesta"]["resumen"], m["respuesta"]["puntos"][0]["texto"]), ("Lo de otra pregunta", "b"))

    def test_items_30_con_10_malas_sin_repetir_pregunta(self):
        filas = [{"id": f"q{i:02d}", "pregunta": f"p{i}", "particion": "ajuste", "resultados": FRAG,
                  "respuesta": resp(f"Son {i}.", [f"idea {i}"]), "juez": {"veredicto": "bien"}} for i in range(40)]
        filas.append({"id": "q99", "pregunta": "p", "resultados": [], "respuesta": None})   # «no sé» del buscador: no entra
        items = cal.items_calibracion(filas)
        self.assertEqual(len(items), 30)
        self.assertEqual(sum(1 for it in items if it["tipo"] != "real"), 10)
        self.assertEqual(len({it["id_caso"] for it in items}), 30)
        self.assertTrue(all(it["juez"] is None for it in items if it["tipo"] != "real"))
        self.assertEqual([it["anon"] for it in items][:2], ["c01", "c02"])


class HojaYConcordancia(unittest.TestCase):
    def _hoja(self, d):
        items = [{"anon": f"c0{i}", "id_caso": f"q{i}", "pregunta": f"p{i}", "resultados": FRAG, "respuesta": resp(f"r{i}"),
                  "tipo": "real" if i < 3 else "mezclada", "juez": {"veredicto": "bien" if i < 3 else "mal", "explicacion": "secreto"}}
                 for i in range(1, 5)]
        return cal.escribir_calibracion(items, Path(d))

    def test_la_hoja_no_muestra_la_nota_ni_el_tipo(self):
        with tempfile.TemporaryDirectory() as d:
            texto = self._hoja(d).read_text(encoding="utf-8")
        self.assertNotIn("secreto", texto)
        self.assertNotIn("mezclada", texto)
        self.assertEqual(texto.count("- [ ] bien"), 4)
        self.assertIn("[1] a.md › A", texto)

    def test_concordancia_porcentaje_kappa_y_malas_detectadas(self):
        with tempfile.TemporaryDirectory() as d:
            hoja = self._hoja(d)
            t = hoja.read_text(encoding="utf-8")
            marcas = iter(["bien", "mal", "mal", "mal"])   # c02 en desacuerdo con el juez
            partes = t.split("- [ ] bien\n- [ ] mal")
            t = partes[0] + "".join(("- [x] bien\n- [ ] mal" if next(marcas) == "bien" else "- [ ] bien\n- [x] mal") + p for p in partes[1:])
            hoja.write_text(t.replace("Nota (opcional): ", "Nota (opcional): dudosa", 1), encoding="utf-8")
            humano = cal.leer_hoja(hoja)
            clave = json.loads((Path(d) / "clave-NO-ABRIR.json").read_text(encoding="utf-8"))
        self.assertEqual(humano["c01"], {"veredicto": "bien", "nota": "dudosa"})
        r = cal.concordancia(humano, clave)
        self.assertEqual((r["calificadas"], r["coinciden"], r["concordancia"]), (4, 3, 0.75))
        self.assertFalse(r["supera_umbral"])
        self.assertEqual(r["kappa"], 0.5)
        self.assertEqual((r["malas_a_proposito"], r["malas_que_el_juez_detecto"], r["malas_que_juanse_detecto"]), (2, 2, 2))
        self.assertEqual(r["desacuerdos"][0]["anon"], "c02")

    def test_dos_marcas_cuenta_como_sin_calificar(self):
        with tempfile.TemporaryDirectory() as d:
            hoja = self._hoja(d)
            hoja.write_text(hoja.read_text(encoding="utf-8").replace("- [ ] bien\n- [ ] mal", "- [x] bien\n- [x] mal", 1), encoding="utf-8")
            self.assertIsNone(cal.leer_hoja(hoja)["c01"]["veredicto"])


class ResumenYFrecuencia(unittest.TestCase):
    def test_resumen_de_los_tres_indicadores(self):
        filas = [{"id": "q1", "respuesta": {"tokens_entrada": 100, "costo_usd": 0.02}, "juez": {"fidelidad": 1.0, "relevancia": 1.0, "alucina": False, "veredicto": "bien", "tokens_entrada": 200, "costo_usd": 0.05}},
                 {"id": "q2", "respuesta": {}, "juez": {"fidelidad": 0.5, "relevancia": 0.5, "alucina": True, "veredicto": "mal"}},
                 {"id": "q3", "respuesta": None, "juez": None, "motivo": cal.MOTIVO_NO_SE},
                 {"id": "q4", "respuesta": None, "juez": None, "motivo": "RedactorFallo: x"}]
        r = cal.resumir(filas)
        self.assertEqual((r["fidelidad_67"], r["relevancia_69"], r["alucinacion_75"]), (0.75, 0.75, 0.5))
        self.assertEqual((r["juzgadas"], r["no_se_del_buscador"], len(r["fallos"])), (2, 1, 1))
        self.assertEqual((r["tokens_entrada"], r["costo_usd"]), (300, 0.07))

    def test_guardar_y_cuando_hay_que_volver_a_correr(self):
        from datetime import datetime
        with tempfile.TemporaryDirectory() as d:
            cal.guardar_corrida([{"id": "q1", "resultados": FRAG, "juez": None}], corpus="c", huella="h1", modelo_juez="opus",
                                modelo_redactor="sonnet", carpeta=Path(d), ahora=datetime(2026, 12, 21, 10, 0))
            ultima = cal.ultima_corrida("c", Path(d))
        self.assertEqual(ultima["filas"][0]["citas"], ["a.md › A", "b.md › B"])
        self.assertNotIn("resultados", ultima["filas"][0])
        self.assertIsNone(cal.hay_que_correr(ultima, "h1", date(2026, 12, 30)))
        self.assertIn("viejo", cal.hay_que_correr(ultima, "h2", date(2026, 12, 22)))
        self.assertIn("30 días", cal.hay_que_correr(ultima, "h1", date(2027, 1, 20)))
        self.assertEqual(cal.hay_que_correr(None, "h1"), "nunca se ha corrido")

    def test_estimacion_con_la_redaccion_medida(self):
        e = cal.estimar(47, 10, {"tokens_entrada": 5030, "tokens_salida": 602, "costo_usd": 0.025, "ms": 8600, "muestras": 5})
        self.assertEqual((e["paso1"]["tokens_entrada"], e["paso1"]["tokens_salida"], e["paso1"]["costo_usd"]), (236410, 28294, 1.18))
        self.assertEqual(e["juez"]["juicios"], 57)
        self.assertIn("mediana de 5 redacciones reales", cal.texto_estimacion(e))

    def test_redaccion_medida_lee_las_trazas(self):
        with tempfile.TemporaryDirectory() as d:
            lineas = [{"tipo": "redaccion", "tokens_entrada": n, "tokens_salida": 10, "costo_usd": 0.01, "ms": 1000} for n in (100, 300, 200)]
            (Path(d) / "rag-servidor-1.jsonl").write_text("\n".join(json.dumps(x) for x in lineas) + "\nbasura\n", encoding="utf-8")
            r = cal.redaccion_medida(Path(d))
        self.assertEqual((r["tokens_entrada"], r["muestras"]), (200, 3))
        self.assertEqual(cal.redaccion_medida(Path("no-existe"))["muestras"], 0)


if __name__ == "__main__":
    unittest.main()
