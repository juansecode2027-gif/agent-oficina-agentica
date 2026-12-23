"""Pruebas del informe del modo análisis (A118): determinístico, sin tokens, con carpetas de mentira."""
import json
import sys
import tempfile
import unittest
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import informe_analisis as ia  # noqa: E402


def escribir(carpeta: Path, nombre: str, datos) -> None:
    (carpeta / nombre).write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")


def examen(fecha, fallan=()):
    ids = ["q01", "q02", "q03"]
    return {"fecha": fecha, "detalle": [{"id": i, "pregunta": f"¿{i}?", "acierta": i not in fallan, "citas": ["docs/otro.md#X"]} for i in ids]}


def tablero(fecha, valor, falladas=None, umbral=0.42, docs="d1"):
    t = {"fecha": fecha, "configuracion": {"busqueda.umbral_coseno": umbral, "busqueda.k": 8}, "huella_documentos": docs,
         "kpis": {"acierto-8": valor}}
    if falladas is not None:
        t["falladas"] = falladas
    return t


def traza(carpeta: Path, nombre: str, ts: str, entrada=4000, salida=1000):
    linea = {"corrida": nombre[:-6], "seq": 1, "ts": ts, "tipo": "redaccion", "tokens_entrada": entrada,
             "tokens_salida": salida, "costo_usd": 0.02, "ms": 5000}
    with (carpeta / nombre).open("a", encoding="utf-8") as f:
        f.write(json.dumps(linea) + "\n")


class GastoComparado(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.t = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def test_uso_real_no_cuenta_las_redacciones_del_juez(self):
        traza(self.t, "rag-servidor-20261209-aaa.jsonl", "2026-12-09T10:00:00+00:00")           # uso real
        traza(self.t, "rag-servidor-20261209-aaa.jsonl", "2026-12-09T10:05:00+00:00")           # uso real
        traza(self.t, "rag-juez-20261221-bbb.jsonl", "2026-12-21T23:00:00+00:00", 9000, 9000)   # del juez
        r = ia.redacciones_reales(self.t, hoy=datetime(2026, 12, 22).date())
        self.assertEqual((r["respuestas"], r["tokens"]), (2, 10000))

    def test_uso_real_solo_cuenta_los_ultimos_30_dias(self):
        traza(self.t, "rag-servidor-20261101-aaa.jsonl", "2026-11-01T10:00:00+00:00")
        traza(self.t, "rag-servidor-20261215-bbb.jsonl", "2026-12-15T10:00:00+00:00")
        r = ia.redacciones_reales(self.t, hoy=datetime(2026, 12, 22).date())
        self.assertEqual(r["respuestas"], 1)

    def test_sin_trazas_dice_cero_y_no_inventa_la_comparacion(self):
        c = ia.combinacion_gasto({"uso": {"busquedas": 3}}, self.t, trazas=self.t, hoy=datetime(2026, 12, 22).date())
        self.assertEqual(c["cifras"][0]["valor"], "0 tokens")
        self.assertEqual(c["cifras"][2]["valor"], "—")   # sin uso ni corrida del juez no hay «veces»
        self.assertEqual([f[0] for f in c["tabla"]["filas"]], ["Buscar", "Redactar una respuesta", "Juzgar una respuesta"])


class Combinaciones(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def test_sin_nada_todo_dice_sin_datos_y_no_inventa(self):
        d = ia.generar(self.c, salud=None, ahora=datetime(2026, 12, 21, 12, 0))
        estados = {c["id"]: c["estado"] for c in d["combinaciones"]}
        self.assertEqual(estados["juez"], "sin-datos")
        self.assertEqual(estados["calidad"], "sin-datos")
        self.assertEqual(estados["nose"], "sin-datos")
        self.assertEqual(estados["cambio"], "sin-datos")
        self.assertEqual([c["n"] for c in d["combinaciones"]], [1, 2, 3, 4, 5])
        for c in d["combinaciones"]:   # cada una dice qué se compara y por qué
            self.assertTrue(c["compara"] and c["porque_compara"] and c["pregunta"])
            self.assertIn(" vs ", c["tecnico"])

    def test_calidad_lista_las_falladas_con_lo_esperado_y_lo_que_trajo(self):
        escribir(self.c, "2026-12-04-a-mixto.json", examen("2026-12-04T10:00", fallan=("q02",)))
        c = ia.combinacion_calidad(self.c)
        self.assertEqual(c["estado"], "atencion")
        self.assertEqual(c["cifras"][0]["valor"], "2 / 3")
        self.assertEqual(c["tabla"]["filas"][0][0], "q02")
        self.assertIn("trajo otro.md", c["tabla"]["filas"][0][2])

    def test_cambio_que_rompe_una_pregunta_pide_atencion_aunque_suba(self):
        escribir(self.c, "a-tablero.json", tablero("2026-12-15T10:00", 90.0, falladas=["q01"]))
        escribir(self.c, "b-tablero.json", tablero("2026-12-15T11:00", 92.5, falladas=["q03"], umbral=0.45))
        c = ia.combinacion_cambio(self.c)
        self.assertEqual(c["estado"], "atencion")
        self.assertEqual(c["cifras"][2]["valor"], "+2,5 pts")
        filas = {f[0]: f[2] for f in c["tabla"]["filas"]}
        self.assertEqual(filas["busqueda.umbral_coseno"], "0.42 → 0.45")
        self.assertEqual(filas["q03"], "acierta → falla")
        self.assertEqual(filas["q01"], "falla → acierta")
        self.assertIn("q03", c["sugerencia"])

    def test_cambio_que_baja_sugiere_deshacer(self):
        escribir(self.c, "a-tablero.json", tablero("2026-12-15T10:00", 93.6, falladas=[]))
        escribir(self.c, "b-tablero.json", tablero("2026-12-15T11:00", 91.0, falladas=[]))
        c = ia.combinacion_cambio(self.c)
        self.assertEqual((c["estado"], c["sugerencia"]), ("atencion", "deshacer: el examen bajó."))
        self.assertEqual(c["cifras"][0]["valor"], "93,6 %")

    def test_cambio_sin_falladas_guardadas_lo_avisa_en_vez_de_adivinar(self):
        escribir(self.c, "a-tablero.json", tablero("2026-12-15T10:00", 93.6))
        escribir(self.c, "b-tablero.json", tablero("2026-12-15T11:00", 93.6, docs="d2"))
        c = ia.combinacion_cambio(self.c)
        textos = " ".join(f[2] for f in c["tabla"]["filas"])
        self.assertIn("no guardan qué preguntas fallaron", textos)
        self.assertIn("cambiaron los documentos", textos)
        self.assertEqual(c["estado"], "ok")

    def test_nose_con_bandeja_pide_atencion(self):
        salud = {"uso": {"busquedas": 6, "no_se": 3}, "no_se_revisar": {"lista": [{"fecha": "2026-12-20T10:00", "pregunta": "¿x?", "tipo": "umbral"}],
                                                                       "clasificados": {"bien": 2, "falta": 0, "debio": 1}, "documentos_faltantes": []}}
        c = ia.combinacion_nose(salud)
        self.assertEqual((c["estado"], c["cifras"][0]["valor"], c["cifras"][1]["valor"]), ("atencion", "1", "3 de 6"))
        self.assertEqual(c["tabla"]["filas"][0], ["2026-12-20", "¿x?", "umbral"])

    def test_juez_a_ciegas_no_muestra_nada_del_juez_hasta_terminar(self):
        import calibracion_juez as cal
        cal.guardar_corrida([], corpus=ia.CORPUS, huella="h", modelo_juez="opus", modelo_redactor="sonnet", carpeta=self.c,
                            ahora=datetime(2026, 12, 21, 19, 6))
        carpeta = self.c / f"2026-12-21-1906-{ia.CORPUS}-calibracion"
        items = [{"anon": f"c0{i}", "id_caso": f"q{i}", "pregunta": "p", "resultados": [{"cita": "a", "texto": "t"}],
                  "respuesta": {"respuesta": "r", "citas": [1]}, "tipo": "real" if i < 3 else "ajena",
                  "juez": {"veredicto": "bien" if i < 3 else "mal", "explicacion": "SECRETO"}} for i in range(1, 5)]
        hoja = cal.escribir_calibracion(items, carpeta)
        c = ia.combinacion_juez(self.c)
        self.assertEqual((c["estado"], c["cifras"][0]["valor"]), ("pendiente", "0 / 4"))
        self.assertEqual((c["cifras"][1]["etiqueta"], c["cifras"][1]["valor"]), ("Calificadas por el juez", "4 / 4"))
        self.assertNotIn("SECRETO", json.dumps(c, ensure_ascii=False))
        for palabra in ('"bien"', '"mal"'):   # cuántas calificó el juez, nunca cómo
            self.assertNotIn(palabra, json.dumps(c["cifras"], ensure_ascii=False))
        marcas = iter(["bien", "bien", "mal", "bien"])   # c04: Juanse dice bien, el juez mal
        t = hoja.read_text(encoding="utf-8").split("- [ ] bien\n- [ ] mal")
        hoja.write_text(t[0] + "".join(("- [x] bien\n- [ ] mal" if next(marcas) == "bien" else "- [ ] bien\n- [x] mal") + x for x in t[1:]), encoding="utf-8")
        c = ia.combinacion_juez(self.c)
        self.assertEqual((c["estado"], c["cifras"][0]["valor"]), ("atencion", "75 %"))
        self.assertEqual(c["tabla"]["filas"][0][0], "c04")

    def test_detalle_tu_vs_juez_solo_al_terminar_y_nunca_queda_uno_viejo(self):
        import calibracion_juez as cal
        filas = [{"id": f"q{i}", "pregunta": f"¿p{i}?", "respuesta": {"resumen": "Son 10 minutos.", "puntos": [], "respuesta": "r"},
                  "juez": {"veredicto": "bien", "explicacion": "ok", "fidelidad": 1.0, "relevancia": 0.75, "alucina": False,
                           "sin_respaldo": 0, "no_se_correcto": None, "tokens_entrada": 1, "tokens_salida": 1, "costo_usd": 0.0,
                           "afirmaciones": [{"texto": "frase", "respaldo": "si", "fragmentos": [1]}]}} for i in range(1, 4)]
        cal.guardar_corrida(filas, corpus=ia.CORPUS, huella="h", modelo_juez="opus", modelo_redactor="sonnet", carpeta=self.c,
                            ahora=datetime(2026, 12, 21, 19, 6))
        carpeta = self.c / f"2026-12-21-1906-{ia.CORPUS}-calibracion"
        items = [{"anon": f"c0{i}", "id_caso": f"q{i}", "pregunta": f"¿p{i}?", "resultados": [{"cita": "a", "texto": "t"}],
                  "respuesta": {"respuesta": "r", "resumen": "Son 99 minutos." if i == 3 else "Son 10 minutos.", "citas": [1]},
                  "tipo": "real" if i < 3 else "contradicha",
                  "juez": {"veredicto": "bien", "explicacion": "SECRETO"} if i < 3 else
                          {"veredicto": "mal", "explicacion": "SECRETO", "afirmaciones": [{"texto": "x", "respaldo": "no", "fragmentos": []}],
                           "fidelidad": 0.0, "relevancia": 1.0}} for i in range(1, 4)]
        hoja = cal.escribir_calibracion(items, carpeta)
        salida = self.c / "feed"
        salida.mkdir()
        (salida / "rag-juez-detalle.json").write_text("{}", encoding="utf-8")     # uno viejo que no debe quedar
        d = ia.generar(self.c, salud=None, ahora=datetime(2026, 12, 22, 12, 0))
        self.assertIsNone(d["detalle_juez"])
        self.assertEqual(d["combinaciones"][0]["detalle"], {"disponible": False, "faltan": 3})
        ia.escribir(d, salida)
        self.assertFalse((salida / "rag-juez-detalle.json").exists())
        self.assertNotIn("SECRETO", (salida / "rag-analisis.json").read_text(encoding="utf-8"))
        t = hoja.read_text(encoding="utf-8").split("- [ ] bien\n- [ ] mal")
        marcas = iter(["bien", "mal", "mal"])          # c02: tú mal, juez bien
        hoja.write_text(t[0] + "".join(("- [x] bien\n- [ ] mal" if next(marcas) == "bien" else "- [ ] bien\n- [x] mal") + x for x in t[1:]), encoding="utf-8")
        d = ia.generar(self.c, salud=None, ahora=datetime(2026, 12, 22, 12, 0))
        det = d["detalle_juez"]
        self.assertEqual(d["combinaciones"][0]["detalle"], {"disponible": True, "faltan": 0})
        self.assertEqual(det["resumen"]["matriz"], {"bien_bien": 1, "bien_mal": 0, "mal_bien": 1, "mal_mal": 1})
        self.assertEqual((det["resumen"]["porcentaje"], det["resumen"]["meta"]), (66.7, 85.0))  # en porcentaje, no fracción
        por = {x["anon"]: x for x in det["items"]}
        self.assertEqual(por["c01"]["juez"]["afirmaciones"][0]["respaldo"], "si")       # real: sale de la corrida
        self.assertEqual(por["c01"]["juez"]["relevancia_1a5"], 4)
        self.assertEqual(por["c03"]["juez"]["afirmaciones"][0]["respaldo"], "no")       # mala: sale de la clave nueva
        self.assertEqual(por["c03"]["trampa"]["antes"], "Son 10 minutos.")
        self.assertEqual(por["c03"]["trampa"]["despues"], "Son 99 minutos.")
        self.assertFalse(por["c02"]["coinciden"])
        ia.escribir(d, salida)
        self.assertTrue((salida / "rag-juez-detalle.json").exists())
        self.assertNotIn("detalle_juez", (salida / "rag-analisis.json").read_text(encoding="utf-8"))

    def test_markdown_y_json_en_la_carpeta_del_feed(self):
        d = ia.generar(self.c, salud=None, ahora=datetime(2026, 12, 21, 12, 0))
        archivos = ia.escribir(d, self.c / "feed")
        self.assertEqual([f.name for f in archivos], ["rag-analisis.json", "rag-analisis.md"])
        md = archivos[1].read_text(encoding="utf-8")
        self.assertIn("## 4 · Probar si un cambio mejoró el buscador (baseline vs candidate)", md)
        self.assertIn("**Qué se compara:**", md)
        self.assertEqual(json.loads(archivos[0].read_text(encoding="utf-8"))["version"], ia.VERSION)


if __name__ == "__main__":
    unittest.main()
