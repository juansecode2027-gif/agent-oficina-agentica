"""Pruebas del historial de corridas: el resumen limpio que se guarda en Git (sin gastar tokens)."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(MOTOR))

import historial as H  # noqa: E402

SECRETO = "sk-ant-api03-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"


def traza():
    def ev(t, **k):
        return {"tipo": t, "corrida": "c1", "piso": "ai-engineering", "orquestacion": "ai-engineering", "ts": "2026-11-16T10:00:00", **k}
    return [
        ev("corrida_iniciada", repositorio="mi-repo-privado-del-cliente"),
        ev("paso_iniciado", paso="plan", agente="lider"),
        ev("paso_terminado", paso="plan", agente="lider", modelo="opus", intento=1, vuelta=0, tokens_entrada=1000, tokens_salida=200,
           resumen=f"Plan con la llave {SECRETO} y datos del cliente", documento="salida-plan-1.json"),
        ev("uso_claude_code", paso="plan", agente="lider", turnos=3, duracion_ms=4000, costo_estimado_usd=0.15, tokens_cache_lectura=50),
        ev("ficha_aplicada", paso="plan", agente="lider", version="0.2.1", estado_ficha="borrador"),
        ev("paso_terminado", paso="eval", agente="evaluador", modelo="sonnet", intento=1, vuelta=0, tokens_entrada=500, tokens_salida=100, resumen="ok"),
        ev("rubrica_aplicada", paso="eval", agente="evaluador", rubrica="evaluacion", version="1.0.0", sha="abc12345"),
        ev("calificacion_rubrica", paso="eval", agente="evaluador", rubrica="evaluacion", total=4, cumplen=["E1", "E2", "E3"], no_cumplen=["E4:bloquea"],
           sin_calificar=[], ids_desconocidos=[], bloquean=1, hallazgos_que_bloquean=1, completa=True,
           evidencia="texto que no debe salir"),
        ev("correccion", paso="eval", vuelta=1, responsables=["lider"], vuelve_a=["plan"]),
        ev("aprobacion_respondida", etiqueta="final", aprobada=True, desde="terminal"),
        ev("corrida_terminada", estado="aprobada", vueltas=1, tokens=1800),
    ]


class Resumen(unittest.TestCase):
    def test_une_a_cada_paso_su_costo_su_ficha_su_rubrica_y_su_calificacion(self):
        r = H.resumen_de_corrida(traza())
        self.assertEqual((r["corrida"], r["estado"], r["vueltas"], r["tokens"]), ("c1", "aprobada", 1, 1800))
        plan, ev = r["pasos"]
        self.assertEqual((plan["modelo"], plan["tokens"], plan["turnos"], plan["costo_estimado_usd"]), ("opus", 1200, 3, 0.15))
        self.assertEqual(plan["ficha"], {"version": "0.2.1", "estado": "borrador"})
        self.assertEqual(ev["rubrica"], {"nombre": "evaluacion", "enfoque": None, "version": "1.0.0", "sha": "abc12345"})
        self.assertEqual(ev["calificacion"]["calidad"], 75.0)
        self.assertEqual(ev["calificacion"]["no_cumplen"], ["E4:bloquea"])
        self.assertEqual(r["correcciones"][0]["vuelve_a"], ["plan"])
        self.assertEqual(r["aprobaciones"], [{"etiqueta": "final", "aprobada": True, "desde": "terminal"}])

    def test_el_enfoque_de_la_rubrica_queda_en_el_resumen(self):
        t = traza()
        for e in t:
            if e["tipo"] == "rubrica_aplicada":
                e.update(rubrica="tokens/evaluacion", enfoque="tokens", version="2.0.0")
        r = H.resumen_de_corrida(t)["pasos"][1]["rubrica"]
        self.assertEqual((r["nombre"], r["enfoque"], r["version"]), ("tokens/evaluacion", "tokens", "2.0.0"))
        self.assertIsNone(H.resumen_de_corrida(traza())["pasos"][1]["rubrica"]["enfoque"])    # sin enfoque, nulo

    def test_lo_que_decidio_el_codigo_queda_en_el_resumen(self):
        t = traza()
        for e in t:
            if e["tipo"] == "calificacion_rubrica":
                e.update(por_codigo=["E3", "E5"], sin_comprobar_por_codigo=["E6"])
        c = H.resumen_de_corrida(t)["pasos"][1]["calificacion"]
        self.assertEqual((c["por_codigo"], c["sin_comprobar_por_codigo"]), (["E3", "E5"], ["E6"]))
        self.assertEqual(H.resumen_de_corrida(traza())["pasos"][1]["calificacion"]["por_codigo"], [])

    def test_sin_calificacion_completa_no_hay_calidad(self):
        t = traza()
        for e in t:
            if e["tipo"] == "calificacion_rubrica":
                e.update(completa=False, sin_calificar=["E4"])
        self.assertIsNone(H.resumen_de_corrida(t)["pasos"][1]["calificacion"]["calidad"])

    def test_no_lleva_texto_ni_nombres_ni_llaves(self):
        texto = json.dumps(H.resumen_de_corrida(traza()), ensure_ascii=False)
        for prohibido in (SECRETO, "mi-repo-privado-del-cliente", "datos del cliente", "salida-plan-1.json", "texto que no debe salir"):
            self.assertNotIn(prohibido, texto)

    def test_el_repositorio_se_reconoce_por_un_codigo_estable(self):
        a, b = H.resumen_de_corrida(traza()), H.resumen_de_corrida(traza())
        self.assertEqual(a["repositorio_codigo"], b["repositorio_codigo"])
        self.assertEqual(len(a["repositorio_codigo"]), 8)
        self.assertIsNone(H.codigo_corto(None))

    def test_una_traza_vacia_se_rechaza_y_una_sin_cerrar_se_dice(self):
        with self.assertRaises(ValueError):
            H.resumen_de_corrida([])
        self.assertEqual(H.resumen_de_corrida(traza()[:3])["estado"], "sin cerrar")


class Exportar(unittest.TestCase):
    def test_el_nombre_de_la_corrida_no_puede_salirse_de_la_carpeta(self):
        for malo in ("../x", "a/b", "a b", ""):
            with self.assertRaises(ValueError):
                H.exportar(malo, carpeta=Path(tempfile.gettempdir()))

    def test_escribe_un_json_por_corrida_y_se_puede_repetir(self):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            from trazas import Trazas
            raiz = Path(tmp) / "trazas"
            t = Trazas.de_grafo({"piso": "ai-engineering", "id": "ai-engineering", "pasos": []}, "c9", raiz)
            t.emitir("corrida_iniciada", repositorio="x")
            t.emitir("corrida_terminada", estado="aprobada", vueltas=0, tokens=5)
            destino = Path(tmp) / "historial"
            ruta = H.exportar("c9", raiz, destino)
            H.exportar("c9", raiz, destino)
            self.assertEqual(ruta, destino / "c9.json")
            self.assertEqual(json.loads(ruta.read_text(encoding="utf-8"))["estado"], "aprobada")
            self.assertEqual(len(list(destino.iterdir())), 1)


if __name__ == "__main__":
    unittest.main()
