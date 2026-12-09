"""Pruebas del verificador de fuentes (A7): cada tipo de fuente contra datos reales, sin gastar tokens."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(MOTOR))

import verificador_fuentes as V  # noqa: E402

DECISIONES = """# Decisiones
| # | Decisión |
|---|---|
| A47 | **Modelo por agente: tabla generada.** El estimador suma un paso mínimo por agente |
| ~~A12~~ | ~~Decisión vieja~~ reemplazada por A47 |
"""
LEEME = "# Motor\n\n## Reglas que hace cumplir\nTres vueltas máximas.\n\n## Router (decisión A50)\nDecide el modelo.\n"
MEDICION = {"A_recuperacion": {"hit_rate_at_k": 0.781, "mrr": 0.62}, "C_operacion": {"ahorro_de_tokens": 0.903, "tokens_por_consulta": 1402000}, "detalle": [{"id": "q01", "acierta": False}]}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name) / "copia"
        (self.raiz / "3-claude" / "arnes" / "motor").mkdir(parents=True)
        (self.raiz / "DECISIONES.md").write_text(DECISIONES, encoding="utf-8")
        (self.raiz / "3-claude/arnes/motor/LEEME.md").write_text(LEEME, encoding="utf-8")
        (self.raiz / "medicion.json").write_text(json.dumps(MEDICION), encoding="utf-8")

    def uno(self, **fuente):
        fuente.setdefault("afirmacion", "algo que dije")
        return V.verificar([fuente], [self.raiz])[0]


class Archivos(Base):
    def test_un_archivo_que_existe_se_verifica(self):
        self.assertTrue(self.uno(tipo="archivo", referencia="3-claude/arnes/motor/LEEME.md")["ok"])

    def test_un_archivo_inventado_es_falso(self):
        r = self.uno(tipo="archivo", referencia="3-claude/arnes/motor/no-existe.py")
        self.assertIs(r["ok"], False)
        self.assertIn("no existe", r["motivo"])

    def test_contiene_se_busca_sin_importar_tildes_mayusculas_ni_espacios(self):
        self.assertTrue(self.uno(tipo="archivo", referencia="3-claude/arnes/motor/LEEME.md", contiene="TRES   vueltas máximas")["ok"])
        r = self.uno(tipo="archivo", referencia="3-claude/arnes/motor/LEEME.md", contiene="cinco vueltas")
        self.assertIs(r["ok"], False)
        self.assertIn("no contiene", r["motivo"])

    def test_una_referencia_no_puede_salirse_de_la_copia(self):
        fuera = Path(self.tmp.name) / "secreto.txt"
        fuera.write_text("no deberías verme", encoding="utf-8")
        for ref in ("../secreto.txt", "..\\secreto.txt", str(fuera), "/etc/passwd", "C:/Windows/win.ini"):
            self.assertIs(self.uno(tipo="archivo", referencia=ref)["ok"], False, ref)

    def test_un_archivo_enorme_queda_sin_comprobar_y_no_verificado(self):
        (self.raiz / "grande.md").write_bytes(b"x" * (V.MAX_BYTES + 1))
        self.assertIsNone(self.uno(tipo="archivo", referencia="grande.md", contiene="x")["ok"])


class Cifras(Base):
    def cifra(self, valor, clave="A_recuperacion.hit_rate_at_k", ref="medicion.json"):
        return self.uno(tipo="cifra", referencia=ref, clave=clave, valor=valor)

    def test_la_cifra_correcta_en_cualquier_formato_se_verifica(self):
        for v in ("0,781", "0.781", "78,1 %", "78.1%", 0.781, "0,7812"):
            self.assertTrue(self.cifra(v)["ok"], v)

    def test_una_cifra_inventada_es_falsa_y_dice_las_dos(self):
        r = self.cifra("0,85")
        self.assertIs(r["ok"], False)
        self.assertIn("0,85", r["motivo"])
        self.assertIn("0.781", r["motivo"])

    def test_miles_con_punto_y_pesos(self):
        self.assertTrue(self.cifra("1.402.000", clave="C_operacion.tokens_por_consulta")["ok"])
        self.assertFalse(self.cifra("1.402", clave="C_operacion.tokens_por_consulta")["ok"])
        self.assertTrue(self.cifra("90,3 %", clave="C_operacion.ahorro_de_tokens")["ok"])

    def test_clave_inexistente_archivo_inexistente_y_grupo_son_falsos(self):
        self.assertIs(self.cifra("1", clave="A_recuperacion.inventada")["ok"], False)
        self.assertIs(self.cifra("1", ref="otra.json")["ok"], False)
        self.assertIs(self.cifra("1", clave="A_recuperacion")["ok"], False)

    def test_se_puede_apuntar_dentro_de_una_lista_y_comparar_textos(self):
        self.assertTrue(self.cifra("q01", clave="detalle.0.id")["ok"])
        self.assertFalse(self.cifra("q99", clave="detalle.0.id")["ok"])

    def test_una_cifra_sin_clave_o_sin_valor_no_se_puede_dar_por_buena(self):
        self.assertIs(self.uno(tipo="cifra", referencia="medicion.json")["ok"], False)

    def test_json_dañado(self):
        (self.raiz / "roto.json").write_text("{no es json", encoding="utf-8")
        self.assertIs(self.cifra("1", ref="roto.json")["ok"], False)

    def test_numero_entiende_los_formatos(self):
        self.assertEqual(V.numero("$ 3,78"), (3.78, False))
        self.assertEqual(V.numero("81,0 %"), (81.0, True))
        self.assertEqual(V.numero("1.402.000"), (1402000.0, False))
        self.assertEqual(V.numero("0.781"), (0.781, False))
        self.assertIsNone(V.numero("sin datos"))
        self.assertIsNone(V.numero(True))


class Decisiones(Base):
    def test_una_decision_vigente_se_verifica(self):
        self.assertTrue(self.uno(tipo="decision", referencia="A47")["ok"])
        self.assertTrue(self.uno(tipo="decision", referencia="A47", contiene="estimador suma")["ok"])

    def test_una_decision_que_no_existe_o_esta_tachada_es_falsa(self):
        self.assertIs(self.uno(tipo="decision", referencia="A99")["ok"], False)
        r = self.uno(tipo="decision", referencia="A12")
        self.assertIs(r["ok"], False)
        self.assertIn("reemplazada", r["motivo"])

    def test_la_decision_existe_pero_no_dice_lo_citado(self):
        self.assertIs(self.uno(tipo="decision", referencia="A47", contiene="activar el router")["ok"], False)


class Citas(Base):
    def test_archivo_y_seccion_existentes(self):
        self.assertTrue(self.uno(tipo="cita", referencia="3-claude/arnes/motor/LEEME.md#Router")["ok"])
        self.assertTrue(self.uno(tipo="cita", referencia="3-claude/arnes/motor/LEEME.md")["ok"])

    def test_una_seccion_inventada_o_un_archivo_inventado_son_falsos(self):
        self.assertIs(self.uno(tipo="cita", referencia="3-claude/arnes/motor/LEEME.md#Seccion inventada")["ok"], False)
        self.assertIs(self.uno(tipo="cita", referencia="nada/no.md#Router")["ok"], False)

    def test_la_cita_del_rag_con_sus_titulos_padres(self):
        # el RAG cita «archivo#Padre › Hijo»: cada título de la ruta tiene que existir
        (self.raiz / "reglas.md").write_text("# Reglas del piso Datos\n\n## Seguridad\n\n## Trabajo\n\nTexto.\n", encoding="utf-8")
        ref = "reglas.md#Reglas del piso Datos › Trabajo"
        self.assertTrue(self.uno(tipo="cita", referencia=ref)["ok"])
        self.assertIs(self.uno(tipo="cita", referencia=ref.replace("Trabajo", "Sección inventada"))["ok"], False)

    def test_una_cita_a_una_decision_se_reconoce_por_su_id(self):
        self.assertTrue(self.uno(tipo="cita", referencia="DECISIONES.md#A47")["ok"])


class Robustez(Base):
    def test_tipo_desconocido_o_formato_malo_nunca_se_verifica(self):
        self.assertIs(V.verificar([{"tipo": "magia", "referencia": "x"}], [self.raiz])[0]["ok"], False)
        self.assertIs(V.verificar(["texto suelto"], [self.raiz])[0]["ok"], False)
        self.assertEqual(V.verificar("no es una lista", [self.raiz]), [])
        self.assertEqual(V.verificar(None, [self.raiz]), [])

    def test_hay_un_tope_de_fuentes(self):
        muchas = [{"tipo": "archivo", "referencia": "DECISIONES.md"}] * (V.MAX_FUENTES + 20)
        self.assertEqual(len(V.verificar(muchas, [self.raiz])), V.MAX_FUENTES)

    def test_el_resumen_lleva_solo_cantidades_e_indices(self):
        r = V.verificar([{"tipo": "archivo", "referencia": "DECISIONES.md", "afirmacion": "texto privado"},
                         {"tipo": "archivo", "referencia": "nada.md", "afirmacion": "otro texto"},
                         {"tipo": "archivo", "referencia": "grande-inexistente.md", "afirmacion": "tres"}], [self.raiz])
        res = V.resumen(r)
        self.assertEqual(res, {"total": 3, "verificadas": 1, "falsas": 2, "sin_comprobar": 0, "indices_falsos": [1, 2]})
        self.assertNotIn("texto", json.dumps(res))

    def test_varias_raices_se_buscan_en_orden(self):
        otra = Path(self.tmp.name) / "docs"
        (otra / "agente").mkdir(parents=True)
        (otra / "agente" / "cambios.md").write_text("hice x", encoding="utf-8")
        self.assertTrue(V.verificar([{"tipo": "archivo", "referencia": "agente/cambios.md"}], [self.raiz, otra])[0]["ok"])


if __name__ == "__main__":
    unittest.main()
