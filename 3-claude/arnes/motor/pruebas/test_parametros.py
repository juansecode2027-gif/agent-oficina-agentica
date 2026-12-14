"""Ficha de parámetros (A104): el lector de YAML sencillo y la revisión que corre el lanzador antes de gastar."""
import sys
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

import parametros as P  # noqa: E402

PLANTILLA = RAIZ_CLAUDE / "departamentos" / "devops-cloud" / "plantillas" / "ops" / "parametros.yaml"
FICHA = """formato: parametros-oficina
version: 1
piso: devops-cloud
proyecto: "crm-ventas"   # un comentario
plataforma:
  publicacion: vercel
  rama_principal: main
  herramientas:
    node: "20"
entornos:
  produccion:
    url: "https://crm.example.com/#inicio"
recorridos_criticos: ops/recorridos.txt
aprobacion:
  produccion: juanse
secretos:
  - VERCEL_TOKEN
  - SUPABASE_DB_URL
"""


class Lector(unittest.TestCase):
    def test_lee_mapas_listas_numeros_y_comentarios(self):
        d = P.leer_yaml(FICHA + "respaldos:\n  conservar_dias: 14\n  antes_de_migrar: true\ngasto:\n  tope_mensual_usd: 12.5\n")
        self.assertEqual(d["proyecto"], "crm-ventas")
        self.assertEqual(d["plataforma"]["herramientas"]["node"], "20")
        self.assertEqual(d["entornos"]["produccion"]["url"], "https://crm.example.com/#inicio")   # un # dentro de comillas no es comentario
        self.assertEqual(d["secretos"], ["VERCEL_TOKEN", "SUPABASE_DB_URL"])
        self.assertEqual((d["respaldos"]["conservar_dias"], d["respaldos"]["antes_de_migrar"], d["gasto"]["tope_mensual_usd"]), (14, True, 12.5))

    def test_una_clave_sin_valor_ni_hijos_queda_vacia(self):
        self.assertEqual(P.leer_yaml("a:\nb: 1\n"), {"a": None, "b": 1})

    def test_rechaza_lo_que_no_entiende_con_su_linea(self):
        for texto, pista in (("a: [1, 2]\n", "línea 1"), ("a:\n\tb: 1\n", "tabulación"), ("a: 1\na: 2\n", "dos veces"),
                             ("a:\n  - b: 1\n", "listas de mapas"), ("a:\n    b: 1\n  c: 2\n", "sangría")):
            with self.assertRaisesRegex(P.FormatoNoSoportado, pista, msg=texto):
                P.leer_yaml(texto)

    def test_la_plantilla_real_se_lee(self):
        d = P.leer_yaml(PLANTILLA.read_text(encoding="utf-8"))
        self.assertEqual((d["formato"], d["piso"], d["version"]), ("parametros-oficina", "devops-cloud", 1))


class Revision(unittest.TestCase):
    def test_una_ficha_completa_pasa_y_usa_los_valores_por_defecto(self):
        r = P.revisar(FICHA, "devops-cloud")
        self.assertTrue(r.ok, r.explicar())
        self.assertIn("respaldos.conservar_dias", r.por_defecto)
        self.assertEqual(r.desconocidos, [])

    def test_si_falta_un_obligatorio_no_pasa_y_no_muestra_valores(self):
        r = P.revisar(FICHA.replace("aprobacion:\n  produccion: juanse\n", ""), "devops-cloud")
        self.assertFalse(r.ok)
        self.assertEqual(r.faltan, ["aprobacion.produccion"])
        self.assertNotIn("crm.example.com", str(r.para_traza()))      # a la traza van nombres de campos, nunca valores

    def test_un_obligatorio_vacio_cuenta_como_ausente(self):
        self.assertIn("secretos", P.revisar(FICHA.replace("  - VERCEL_TOKEN\n  - SUPABASE_DB_URL\n", ""), "devops-cloud").faltan)

    def test_el_encabezado_tiene_que_ser_de_este_piso(self):
        r = P.revisar(FICHA.replace("piso: devops-cloud", "piso: backend-apis"), "devops-cloud")
        self.assertFalse(r.ok)
        self.assertIn("otro departamento", r.explicar())
        self.assertIn("`formato`", P.revisar(FICHA.replace("formato: parametros-oficina\n", ""), "devops-cloud").explicar())

    def test_la_plantilla_sin_rellenar_no_pasa_por_sus_marcadores(self):
        r = P.revisar(PLANTILLA.read_text(encoding="utf-8"), "devops-cloud")
        self.assertFalse(r.ok)
        self.assertIn("marcadores", r.explicar())

    def test_con_agentes_del_proyecto_el_tope_es_obligatorio(self):
        con = FICHA + "agentes_del_proyecto: true\n"
        self.assertIn("tope_mensual_usd", P.revisar(con, "devops-cloud").explicar())
        self.assertIn("tope_mensual_usd", P.revisar(con + "gasto:\n  tope_mensual_usd: ninguno\n", "devops-cloud").explicar())
        self.assertTrue(P.revisar(con + "gasto:\n  tope_mensual_usd: 30\n", "devops-cloud").ok)

    def test_un_campo_que_el_piso_no_conoce_avisa_sin_bloquear(self):
        r = P.revisar(FICHA + "vigilancia:\n  crom: x\n", "devops-cloud")
        self.assertTrue(r.ok)
        self.assertEqual(r.desconocidos, ["vigilancia.crom"])

    def test_un_piso_sin_formato_propio_solo_revisa_el_encabezado(self):
        ficha = "formato: parametros-oficina\nversion: 1\npiso: backend-apis\nproyecto: crm\nlo-que-sea: 1\n"
        r = P.revisar(ficha, "backend-apis")
        self.assertTrue(r.ok, r.explicar())
        self.assertEqual(r.desconocidos, [])

    def test_un_archivo_que_no_existe_no_pasa(self):
        r = P.revisar_archivo(RAIZ_CLAUDE / "no-existe.yaml", "devops-cloud")
        self.assertFalse(r.ok)
        self.assertIn("no encuentro", r.explicar())


if __name__ == "__main__":
    unittest.main()
