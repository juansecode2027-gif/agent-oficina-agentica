"""El candado de versiones del lanzador (A91), con un Claude Code de mentira: no gasta tokens.

Usa registros de aprobación temporales: nunca lee ni escribe el `vigente.json` del proyecto.

    python -I -m unittest discover -s 3-claude/agentes-sdk/pruebas -p "test_candado_versiones.py" -v
"""
import contextlib
import io
import json
import unittest
from pathlib import Path
from unittest import mock

from test_correr_fabrica import cf, texto_de_la_fabrica
from test_ejecutor_claude_code import RAIZ_CLAUDE, ClaudeCodeFalso
from test_reanudar_fabrica import Ayudas, Corte

import comparador  # noqa: E402  (el lanzador ya puso el motor en la ruta)
import registro  # noqa: E402
import router_informe  # noqa: E402

PISO = "ai-engineering"


class Candado(Ayudas):
    def setUp(self):
        super().setUp()
        self.vig = self.raiz / "vigente.json"

    def aprobado(self, menos: str | None = None) -> Path:
        """Un registro temporal con todo el piso aprobado (salvo `menos`), anotando la huella real de cada archivo."""
        items = {k: {"version": v["version"], "sha": v["sha"], "ruta": v["ruta"], "historial": []}
                 for k, v in registro.inventario(RAIZ_CLAUDE).items() if v["piso"] == PISO and k != menos}
        self.vig.write_text(json.dumps({"version": 1, "items": items, "pisos_aprobados": {}}), encoding="utf-8")
        return self.vig

    def real(self, falso, **kw):
        return self.correr(falso, **{"prueba": False, "registro_vigente": self.vig, "carpeta_historial": self.raiz / "historial", **kw})

    def resumen(self, corrida):
        return json.loads((self.raiz / "historial" / f"{corrida}.json").read_text(encoding="utf-8"))


class AlCorrer(Candado):
    def test_por_defecto_el_candado_esta_puesto(self):
        import inspect
        for funcion in (cf.correr, cf.reanudar):
            self.assertIs(inspect.signature(funcion).parameters["prueba"].default, False)

    def test_sin_aprobar_nada_no_empieza_no_gasta_y_no_crea_nada(self):
        falso = ClaudeCodeFalso(texto_de_la_fabrica)
        with self.assertRaises(cf.SinAprobar) as e:
            self.real(falso, corrida="n1")
        self.assertEqual(falso.llamadas, [])
        self.assertFalse((self.raiz / "corridas").exists())
        self.assertFalse((self.raiz / "trazas").exists())
        claves = {x["clave"] for x in e.exception.faltan}
        self.assertTrue({"ficha:ai-engineering/analista-ia", "reglas:ai-engineering/reglas", "permisos:ai-engineering/permisos",
                         "grafo:ai-engineering/ai-engineering", "rubrica:ai-engineering/evaluacion"} <= claves)
        self.assertTrue(all(x["piso"] == PISO for x in e.exception.faltan))

    def test_basta_una_sola_cosa_sin_aprobar(self):
        self.aprobado(menos="reglas:ai-engineering/reglas")
        with self.assertRaises(cf.SinAprobar) as e:
            self.real(ClaudeCodeFalso(texto_de_la_fabrica), corrida="n2")
        self.assertEqual([x["clave"] for x in e.exception.faltan], ["reglas:ai-engineering/reglas"])

    def test_con_el_piso_aprobado_corre_y_cuenta_para_comparar(self):
        self.aprobado()
        res = self.real(ClaudeCodeFalso(texto_de_la_fabrica), corrida="a1", caso="f01")
        self.assertEqual(res["estado"], "aprobada")
        r = self.resumen("a1")
        self.assertEqual((r["prueba"], r["sin_aprobar"], r["piso"]), (False, [], PISO))
        self.assertEqual([c["corrida"] for c in comparador.leer(PISO, self.raiz / "historial")], ["a1"])

    def test_una_prueba_corre_sin_aprobar_queda_marcada_y_no_cuenta(self):
        res = self.real(ClaudeCodeFalso(texto_de_la_fabrica), corrida="p1", prueba=True, caso="f01")
        self.assertEqual(res["estado"], "aprobada")
        r = self.resumen("p1")
        self.assertTrue(r["prueba"])
        self.assertIn("ficha:ai-engineering/analista-ia", r["sin_aprobar"])
        self.assertTrue(any("con versiones sin aprobar" in x for x in self.lineas))
        self.assertEqual(comparador.leer(PISO, self.raiz / "historial"), [])
        self.assertEqual(router_informe.leer_historial(self.raiz / "historial", PISO), [])

    def test_una_prueba_con_todo_aprobado_tampoco_cuenta(self):
        self.aprobado()
        self.real(ClaudeCodeFalso(texto_de_la_fabrica), corrida="p2", prueba=True)
        self.assertEqual((self.resumen("p2")["prueba"], self.resumen("p2")["sin_aprobar"]), (True, []))
        self.assertEqual(comparador.leer(PISO, self.raiz / "historial"), [])


class DocumentosCompartidos(Candado):
    def test_un_documento_compartido_sin_aprobar_tambien_detiene_la_corrida(self):
        clave = "compartido:recepcion-triaje/encargo"
        items = {k: {"version": v["version"], "sha": v["sha"], "ruta": v["ruta"], "historial": []}
                 for k, v in registro.inventario(RAIZ_CLAUDE).items() if v["piso"] == "recepcion-triaje" and k != clave}
        self.vig.write_text(json.dumps({"version": 1, "items": items, "pisos_aprobados": {}}), encoding="utf-8")
        with self.assertRaises(cf.SinAprobar) as e:
            cf.comprobar_versiones("recepcion-triaje", False, self.vig)
        self.assertEqual([x["clave"] for x in e.exception.faltan], [clave])


class AlReanudar(Candado):
    def cortada(self, corrida, **kw):
        with self.assertRaises(Corte):
            self.cortar_en(corrida, **kw)

    def cortar_en(self, corrida, **kw):
        from test_reanudar_fabrica import FalsoQueSeCorta
        self.real(FalsoQueSeCorta("linea-base"), corrida=corrida, **kw)

    def fotografia(self):
        base = self.raiz / "corridas"
        return {f.relative_to(base).as_posix(): f.read_bytes() for f in base.rglob("*")
                if f.is_file() and ("puntos-de-control" in f.parts or f.name == "a-medias.txt")}

    def sigue(self, corrida, falso, **kw):
        return self.reanudar(falso, corrida, **{"registro_vigente": self.vig, "carpeta_historial": self.raiz / "historial", **kw})

    def test_reanudar_con_algo_que_dejo_de_estar_aprobado_se_detiene_sin_tocar_nada(self):
        self.aprobado()
        self.cortada("r1")
        self.aprobado(menos="permisos:ai-engineering/permisos")
        antes = self.fotografia()
        self.assertIn("a-medias.txt", " ".join(antes))
        falso = ClaudeCodeFalso(texto_de_la_fabrica)
        with self.assertRaises(cf.SinAprobar):
            self.sigue("r1", falso)
        self.assertEqual((falso.llamadas, self.fotografia()), ([], antes))

    def test_reanudar_con_todo_aprobado_sigue_y_sigue_siendo_real(self):
        self.aprobado()
        self.cortada("r2")
        self.assertEqual(self.sigue("r2", ClaudeCodeFalso(texto_de_la_fabrica))["estado"], "aprobada")
        self.assertFalse(self.resumen("r2")["prueba"])

    def test_una_prueba_reanudada_nunca_se_vuelve_real(self):
        self.cortada("r3", prueba=True)
        self.aprobado()                                                    # aunque ya todo esté aprobado
        self.sigue("r3", ClaudeCodeFalso(texto_de_la_fabrica))
        self.assertTrue(self.resumen("r3")["prueba"])

    def test_reanudar_una_real_como_prueba_la_marca_para_siempre(self):
        self.aprobado()
        self.cortada("r4")
        self.vig.unlink()
        self.sigue("r4", ClaudeCodeFalso(texto_de_la_fabrica), prueba=True)
        self.assertTrue(self.resumen("r4")["prueba"])
        meta = json.loads((self.raiz / "corridas" / "r4" / "puntos-de-control" / "meta.json").read_text(encoding="utf-8"))
        self.assertTrue(meta["prueba"])

    def test_renumerar_el_grafo_no_cuenta_como_cambiar_el_proceso(self):
        grafo = {"id": "x", "piso": "x", "version_arnes": "1.1", "pasos": [{"id": "a"}]}
        self.assertEqual(cf.huella_grafo(grafo), cf.huella_grafo({**grafo, "version": "0.2.0", "revierte_a": "0.1.0"}))
        self.assertNotEqual(cf.huella_grafo(grafo), cf.huella_grafo({**grafo, "pasos": []}))


class PorLaTerminal(Candado):
    def lanzar(self, *args):
        salida = io.StringIO()
        # Sin terminal de verdad: en Windows, stdin nulo responde isatty()=True y la
        # pregunta de gasto se quedaría esperando (EOFError). La prueba es del candado.
        with contextlib.redirect_stdout(salida), mock.patch.object(registro, "VIGENTE", self.vig), \
                mock.patch.object(cf.sys.stdin, "isatty", return_value=False):
            codigo = cf.main(list(args))
        return codigo, salida.getvalue()

    def test_una_corrida_real_sin_aprobar_sale_con_la_lista_de_lo_que_falta(self):
        codigo, texto = self.lanzar(PISO, "--encargo", "x", "--real", "--raiz-trazas", str(self.raiz / "t"),
                                    "--raiz-corridas", str(self.raiz / "c"), "--permitir-temporal")
        self.assertEqual(codigo, 2)
        self.assertIn("Falta aprobar en ai-engineering", texto)
        self.assertIn("permisos:ai-engineering/permisos", texto)
        self.assertFalse((self.raiz / "c").exists())

    def test_sin_real_avisa_lo_que_falta_y_no_corre(self):
        codigo, texto = self.lanzar(PISO, "--encargo", "x")
        self.assertEqual(codigo, 0)
        self.assertIn("Falta aprobar en ai-engineering", texto)


if __name__ == "__main__":
    unittest.main()
