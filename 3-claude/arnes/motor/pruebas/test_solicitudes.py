"""Pruebas del registro de solicitudes: lo que un agente necesitó y no tenía."""
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(MOTOR))

from solicitudes import _leer, id_de, registrar, texto_aprobacion  # noqa: E402


def pedido(**kw):
    base = {"tipo": "paquete", "pedido": "lodash", "agente": "ingeniero-prompts", "paso": "prompts", "origen": "guardia",
            "motivo": "el paquete lodash pide la aprobación de Juanse", "para_que": "ordenar los ejemplos",
            "parte_pendiente": "formatear los ejemplos de las fichas"}
    base.update(kw)
    return base


class Registro(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.carpeta = Path(self.tmp.name) / "solicitudes"

    def test_crea_un_archivo_con_la_parte_del_trabajo_que_quedo_sin_hacer(self):
        (ruta,) = registrar([pedido()], self.carpeta, "c1", hoy="2026-11-11")
        self.assertEqual(ruta.name, "paquete-lodash.md")
        d = _leer(ruta)
        self.assertEqual((d["meta"]["veces"], d["meta"]["estado"], d["meta"]["primera"]), ("1", "pendiente", "2026-11-11"))
        self.assertEqual(len(d["filas"]), 1)
        self.assertIn("formatear los ejemplos de las fichas", d["partes"][0])
        self.assertIn("ingeniero-prompts", d["partes"][0])
        self.assertIn("ordenar los ejemplos", d["para_que"][0])

    def test_la_segunda_vez_suma_el_contador_y_no_pisa_lo_que_juanse_escribio(self):
        (ruta,) = registrar([pedido()], self.carpeta, "c1", hoy="2026-11-11")
        texto = ruta.read_text(encoding="utf-8").replace("estado: pendiente", "estado: aprobada")
        texto = texto.replace("Pendiente. Juanse decide en la aprobación: aprobar (se añade al catálogo y a los permisos), rechazar o aplazar.",
                              "Aprobada el 2026-11-12: se añade al catálogo.")
        ruta.write_text(texto, encoding="utf-8")
        registrar([pedido(agente="ingeniero-arnes", paso="arnes", parte_pendiente="ordenar el arnés")], self.carpeta, "c2", hoy="2026-11-13")
        d = _leer(ruta)
        self.assertEqual((d["meta"]["veces"], d["meta"]["ultima"], d["meta"]["primera"]), ("2", "2026-11-13", "2026-11-11"))
        self.assertEqual(d["meta"]["pedida_por"], "ingeniero-prompts, ingeniero-arnes")
        self.assertEqual(d["meta"]["estado"], "aprobada")                      # la decisión de Juanse se respeta
        self.assertIn("Aprobada el 2026-11-12", d["decision"])
        self.assertEqual(len(d["filas"]), 2)
        self.assertEqual(len(d["partes"]), 2)

    def test_el_mismo_pedido_en_la_misma_corrida_del_mismo_agente_no_duplica_las_partes(self):
        registrar([pedido(), pedido()], self.carpeta, "c1", hoy="2026-11-11")
        d = _leer(self.carpeta / "paquete-lodash.md")
        self.assertEqual(d["meta"]["veces"], "2")
        self.assertEqual(len(d["partes"]), 1)

    def test_pedidos_distintos_son_archivos_distintos_y_el_nombre_es_seguro(self):
        archivos = registrar([pedido(), pedido(tipo="comando", pedido="../x; rm -rf /"), pedido(tipo="ruta", pedido="")],
                             self.carpeta, "c1", hoy="2026-11-11")
        self.assertEqual(len(archivos), 2)                                     # el pedido vacío se ignora
        for a in archivos:
            self.assertEqual(a.parent, self.carpeta)
            self.assertRegex(a.name, r"^[a-z0-9\-]+\.md$")
        self.assertEqual(id_de("comando", "../x; rm -rf /"), "comando-x-rm-rf")

    def test_un_agente_que_no_explico_deja_constancia_de_eso(self):
        (ruta,) = registrar([pedido(para_que="", parte_pendiente="")], self.carpeta, "c1", hoy="2026-11-11")
        self.assertIn("(el agente no lo explicó)", ruta.read_text(encoding="utf-8"))

    def test_el_texto_de_la_aprobacion_agrupa_y_dice_que_quedo_sin_hacer(self):
        t = texto_aprobacion([pedido(), pedido(agente="ingeniero-arnes", paso="arnes", parte_pendiente="ordenar el arnés"),
                              pedido(tipo="comando", pedido="npm run lint", agente="evaluador-ia", paso="evaluacion", parte_pendiente="")])
        self.assertIn("Solicitudes de herramientas o permisos (2)", t)
        self.assertIn("[paquete] lodash · lo pidió ingeniero-prompts (paso prompts), ingeniero-arnes (paso arnes)", t)
        self.assertIn("quedó sin hacer: formatear los ejemplos de las fichas; ordenar el arnés", t)
        self.assertIn("[comando] npm run lint", t)
        self.assertEqual(texto_aprobacion([]), "")


if __name__ == "__main__":
    unittest.main()
