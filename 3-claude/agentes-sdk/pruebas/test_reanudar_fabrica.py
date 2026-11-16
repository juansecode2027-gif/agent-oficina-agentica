"""Pruebas de `correr_fabrica.py --reanudar` y `--completar` (decisión A68 y P30), con un Claude Code de mentira: no gastan tokens."""
import contextlib
import io
import json
import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from test_correr_fabrica import OPCIONALES, Base, cf, texto_de_la_fabrica  # noqa: E402
from test_ejecutor_claude_code import ClaudeCodeFalso, hook_de, salida  # noqa: E402

from aprobacion import AprobadorFijo  # noqa: E402
from trazas import leer, tramos  # noqa: E402


class Corte(BaseException):
    """Hace de un corte del proceso (Ctrl+C, apagón): no es un error que el motor atrape."""


def paso_de(kw) -> str:
    return re.search(r"Paso `([^`]+)`", kw["input"]).group(1)


class FalsoQueSeCorta(ClaudeCodeFalso):
    """Responde como la fábrica y, al llegar al paso indicado, deja un archivo a medias en la copia y se corta."""

    def __init__(self, corta_en, texto=texto_de_la_fabrica):
        super().__init__(texto)
        self.corta_en = corta_en

    def __call__(self, argv, **kw):
        if paso_de(kw) == self.corta_en:
            self.llamadas.append((argv, kw))
            (Path(kw["cwd"]) / "a-medias.txt").write_text("trabajo sin terminar", encoding="utf-8")
            raise Corte()
        return super().__call__(argv, **kw)


class Ayudas(Base):
    def reanudar(self, falso, corrida, **kw):
        base = dict(claude_exe="claude-falso", aprobador=AprobadorFijo(True), raiz_corridas=self.raiz / "corridas", raiz_trazas=self.raiz / "trazas",
                    carpeta_solicitudes=self.raiz / "solicitudes", runner=falso, salida=self.lineas.append)
        base.update(kw)
        return cf.reanudar(corrida, **base)

    def plan(self, corrida, **kw):
        return cf.plan_de_reanudacion(corrida, raiz_corridas=self.raiz / "corridas", raiz_trazas=self.raiz / "trazas",
                                      carpeta_solicitudes=self.raiz / "solicitudes", **kw)

    def cortar(self, corrida="r1", en="linea-base", **kw):
        with self.assertRaises(Corte):
            self.correr(FalsoQueSeCorta(en), corrida=corrida, **kw)


class Reanudar(Ayudas):
    def test_una_corrida_cortada_se_retoma_sin_volver_a_pagar_lo_hecho(self):
        self.cortar(carpeta_historial=self.raiz / "historial")
        self.assertTrue(any("--reanudar r1" in l for l in self.lineas))           # dice cómo retomarla
        parcial = json.loads((self.raiz / "historial" / "r1.json").read_text(encoding="utf-8"))
        self.assertEqual((parcial["estado"], parcial["pasos_cortados"]), ("sin cerrar", [{"paso": "linea-base", "intento": 1}]))
        plan = self.plan("r1")
        self.assertEqual(plan["desde_estado"], "interrumpida")
        self.assertEqual(plan["pasos_recuperados"], ["escaneo#1", "preguntas#1", "plan#1", "diseno#1"])
        segundo = ClaudeCodeFalso(texto_de_la_fabrica)
        res = self.reanudar(segundo, "r1", carpeta_historial=self.raiz / "historial")
        self.assertEqual(res["estado"], "aprobada")
        self.assertEqual(len(segundo.llamadas), 15 - 4)                          # solo lo que faltaba (los opcionales siguen activados)
        self.assertEqual(paso_de(segundo.llamadas[0][1]), "linea-base")
        self.assertFalse((Path(res["copia"]) / "a-medias.txt").exists())          # lo que dejó a medias el paso cortado se deshizo
        self.assertEqual(sum(1 for l in self.lineas if "recuperado (0 tokens nuevos)" in l), 4)  # el avance muestra lo recuperado
        final = json.loads(Path(res["historial"]).read_text(encoding="utf-8"))
        self.assertEqual((final["estado"], final["cerrada"], len(final["pasos"]), len(final["reanudaciones"])), ("aprobada", True, 15, 1))
        self.assertEqual([f.name for f in tramos("r1", self.raiz / "trazas")], ["r1.jsonl", "r1--r1.jsonl"])

    def test_el_agente_recupera_lo_que_hicieron_los_pasos_anteriores(self):
        self.cortar()
        segundo = ClaudeCodeFalso(texto_de_la_fabrica)
        self.reanudar(segundo, "r1")
        entrada = segundo.llamadas[0][1]["input"]
        for paso in ("escaneo", "preguntas", "plan", "diseno"):                    # el contexto de los pasos recuperados viaja igual
            self.assertIn(f"- {paso} (", entrada)

    def test_una_corrida_aprobada_no_se_reanuda(self):
        self.correr(ClaudeCodeFalso(texto_de_la_fabrica), corrida="ok1")
        with self.assertRaisesRegex(cf.NoSePuedeReanudar, "ya es una decisión"):
            self.plan("ok1")

    def test_si_el_grafo_cambio_o_la_copia_no_esta_no_se_reanuda(self):
        self.cortar()
        meta = self.raiz / "corridas" / "r1" / "puntos-de-control" / "meta.json"
        datos = json.loads(meta.read_text(encoding="utf-8"))
        meta.write_text(json.dumps({**datos, "grafo": "otro"}), encoding="utf-8")
        with self.assertRaisesRegex(cf.NoSePuedeReanudar, "el grafo del piso cambió"):
            self.plan("r1")
        meta.write_text(json.dumps({**datos, "copia": str(self.raiz / "no-existe")}), encoding="utf-8")
        with self.assertRaisesRegex(cf.NoSePuedeReanudar, "la copia de trabajo ya no existe"):
            self.plan("r1")

    def test_una_corrida_sin_puntos_de_control_lo_dice(self):
        with self.assertRaisesRegex(cf.NoSePuedeReanudar, "no tiene puntos de control"):
            self.plan("no-existe")

    def test_sin_real_solo_muestra_el_plan_y_no_toca_nada(self):
        self.cortar()
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            codigo = cf.main(["--reanudar", "r1", "--raiz-corridas", str(self.raiz / "corridas"), "--raiz-trazas", str(self.raiz / "trazas")])
        self.assertEqual(codigo, 0)
        self.assertIn("Se recuperan sin gastar: 4 paso(s)", out.getvalue())
        self.assertIn("linea-base (intento 1) se cortó a medias", out.getvalue())
        self.assertEqual(len(tramos("r1", self.raiz / "trazas")), 1)              # no abrió otro tramo
        self.assertTrue((self.raiz / "corridas" / "r1" / "copia" / "a-medias.txt").exists())   # ni restauró la copia

    def test_completar_va_con_reanudar(self):
        with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
            cf.main(["--completar", "diseno"])


def con_solicitud(argv):
    """El Arquitecto declara que le faltó algo; los demás trabajan normal."""
    lider = "lider-ai-engineering" in hook_de(argv)
    extra = {"solicitudes": [{"pedido": "acceso a la documentación oficial", "parte_pendiente": "comparar el diseño con la guía oficial"}]} \
        if "arquitecto-soluciones-ia" in hook_de(argv) else {}
    return salida({"resumen": "ok", "activar": OPCIONALES if lider else [], **extra})


class Completar(Ayudas):
    def test_completa_solo_el_paso_y_lo_que_sigue_cuando_la_solicitud_esta_aprobada(self):
        self.assertEqual(self.correr(ClaudeCodeFalso(con_solicitud), corrida="p1")["estado"], "aprobada")
        with self.assertRaisesRegex(cf.NoSePuedeReanudar, "no están aprobadas"):
            self.plan("p1", completar="diseno")
        archivo = self.raiz / "solicitudes" / "otro-acceso-a-la-documentacion-oficial.md"
        archivo.write_text(archivo.read_text(encoding="utf-8").replace("estado: pendiente", "estado: aprobada"), encoding="utf-8")
        segundo = ClaudeCodeFalso(texto_de_la_fabrica)
        res = self.reanudar(segundo, "p1", completar="diseno")
        self.assertEqual(res["estado"], "aprobada")
        self.assertEqual(paso_de(segundo.llamadas[0][1]), "diseno")
        self.assertEqual(len(segundo.llamadas), 15 - 3)                          # escaneo, preguntas y plan se recuperan
        self.assertIn("Completa la parte de tu trabajo que quedó sin hacer", segundo.llamadas[0][1]["input"])
        self.assertIn("comparar el diseño con la guía oficial", segundo.llamadas[0][1]["input"])
        self.assertNotIn("Completa la parte", segundo.llamadas[1][1]["input"])   # la indicación es solo para ese agente
        puntos = self.raiz / "corridas" / "p1" / "puntos-de-control"
        self.assertEqual(len(list(puntos.glob("reemplazados-*/*.json"))), 8)     # los puntos de después quedan guardados aparte, no se borran
        eventos = leer("p1", self.raiz / "trazas")
        rea = next(e for e in eventos if e["tipo"] == "corrida_reanudada")
        self.assertEqual(rea["desde_estado"], "completar")
        self.assertIn("completar diseno", rea["resumen"])

    def test_un_paso_sin_solicitudes_no_tiene_nada_que_completar(self):
        self.correr(ClaudeCodeFalso(texto_de_la_fabrica), corrida="p2")
        with self.assertRaisesRegex(cf.NoSePuedeReanudar, "no dejó solicitudes"):
            self.plan("p2", completar="diseno")

    def test_una_corrida_cortada_primero_se_reanuda(self):
        self.cortar(corrida="p3")
        with self.assertRaisesRegex(cf.NoSePuedeReanudar, "primero retómala"):
            self.plan("p3", completar="diseno")


if __name__ == "__main__":
    unittest.main()
