"""A106: el formulario de Backend: perfil de stack y datos compartidos con DevOps (la fuente), como copia de solo lectura."""
import sys
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

import parametros as P  # noqa: E402

PLANTILLA = RAIZ_CLAUDE / "departamentos" / "backend-apis" / "plantillas" / "parametros.yaml"

DEVOPS = """formato: parametros-oficina
version: 1
piso: devops-cloud
proyecto: crm-ventas
plataforma:
  publicacion: vercel
  base_de_datos: supabase
  rama_principal: main
  herramientas:
    node: "20"
entornos:
  produccion:
    url: "https://crm.example.com"
recorridos_criticos: ops/recorridos.txt
aprobacion:
  produccion: juanse
secretos:
  - VERCEL_TOKEN
  - SUPABASE_DB_URL
"""

BACKEND = """formato: parametros-oficina
version: 1
piso: backend-apis
proyecto: crm-ventas
stack:
  perfil: supabase-express
api:
  contrato: backend/contrato.yaml
autenticacion:
  tipo: ninguna
"""

BACKEND_OTRO = """formato: parametros-oficina
version: 1
piso: backend-apis
proyecto: crm-ventas
stack:
  perfil: otro
  lenguaje: python
  framework: fastapi
rutas:
  migraciones: db/migraciones
api:
  contrato: openapi.yaml
autenticacion:
  tipo: otra
secretos:
  - DATABASE_URL
"""


def revisar(texto=BACKEND, fuente=DEVOPS):
    return P.revisar(texto, "backend-apis", fuente)


class PerfilDeStack(unittest.TestCase):
    def test_con_el_perfil_de_supabase_solo_se_pregunta_lo_que_el_stack_no_decide(self):
        rev = revisar()
        self.assertTrue(rev.ok, rev.explicar())
        self.assertEqual(rev.faltan, [])
        self.assertEqual(rev.del_perfil, ["rutas.migraciones", "secretos", "stack.framework", "stack.lenguaje"])
        self.assertIn("api.version", rev.por_defecto)

    def test_con_perfil_otro_vuelve_a_ser_obligatorio_lo_que_el_perfil_traia(self):
        rev = revisar(BACKEND.replace("supabase-express", "otro"))
        self.assertFalse(rev.ok)
        self.assertEqual(sorted(rev.faltan), ["rutas.migraciones", "secretos", "stack.framework", "stack.lenguaje"])

    def test_un_proyecto_con_otro_stack_pasa_si_lo_escribe_todo(self):
        rev = revisar(BACKEND_OTRO)
        self.assertTrue(rev.ok, rev.explicar())
        self.assertEqual(rev.del_perfil, [])

    def test_un_perfil_que_no_existe_o_una_autenticacion_rara_no_pasan_y_el_error_no_dice_el_valor(self):
        rev = revisar(BACKEND.replace("supabase-express", "mongo-secreto"))
        self.assertFalse(rev.ok)
        self.assertTrue(any("stack.perfil" in e for e in rev.errores))
        self.assertNotIn("mongo-secreto", rev.explicar())
        rev = revisar(BACKEND.replace("tipo: ninguna", "tipo: magia"))
        self.assertTrue(any("autenticacion.tipo" in e for e in rev.errores))

    def test_el_perfil_de_supabase_no_admite_otro_tipo_de_acceso(self):
        rev = revisar(BACKEND.replace("tipo: ninguna", "tipo: otra"))
        self.assertFalse(rev.ok)
        self.assertTrue(any("perfil es de Supabase" in e for e in rev.errores))

    def test_lo_obligatorio_de_siempre_sigue_siendo_obligatorio(self):
        rev = revisar(BACKEND.replace("api:\n  contrato: backend/contrato.yaml\n", ""))
        self.assertEqual(rev.faltan, ["api.contrato"])

    def test_la_traza_lleva_nombres_nunca_valores(self):
        t = str(revisar().para_traza())
        self.assertIn("del_perfil", t)
        self.assertNotIn("backend/contrato.yaml", t)
        self.assertNotIn("express", t.replace("stack.framework", ""))


class DatosCompartidos(unittest.TestCase):
    def test_sin_la_ficha_de_devops_no_se_puede_revisar(self):
        rev = revisar(fuente=None)
        self.assertFalse(rev.ok)
        self.assertTrue(any("--parametros-fuente" in e for e in rev.errores))

    def test_si_la_ficha_de_devops_esta_incompleta_no_se_confia_en_nada(self):
        rev = revisar(fuente=DEVOPS.replace("aprobacion:\n  produccion: juanse\n", ""))
        self.assertFalse(rev.ok)
        self.assertTrue(any("la fuente" in e and "no está completa" in e for e in rev.errores))

    def test_la_copia_que_coincide_pasa_y_vacia_tambien(self):
        copia = BACKEND + 'desde_devops:\n  base_de_datos: supabase\n  node: "20"\n'
        self.assertTrue(revisar(copia).ok)
        self.assertTrue(revisar(BACKEND + "desde_devops:\n  base_de_datos: null\n").ok)

    def test_si_alguien_toco_la_copia_a_mano_se_detiene_sin_decir_los_valores(self):
        rev = revisar(BACKEND + 'desde_devops:\n  base_de_datos: postgres-inventada\n  node: "20"\n')
        self.assertFalse(rev.ok)
        self.assertEqual(len(rev.errores), 1)
        self.assertIn("desde_devops.base_de_datos", rev.errores[0])
        self.assertIn("se cambia allá", rev.errores[0])
        self.assertNotIn("postgres-inventada", rev.explicar())
        self.assertNotIn("supabase", rev.explicar().replace("Supabase", ""))

    def test_el_perfil_de_supabase_exige_que_devops_declare_supabase(self):
        rev = revisar(fuente=DEVOPS.replace("base_de_datos: supabase", "base_de_datos: otra-base"))
        self.assertFalse(rev.ok)
        self.assertTrue(any("perfil `supabase-express`" in e for e in rev.errores))
        # y con perfil «otro» ya no lo exige
        self.assertTrue(revisar(BACKEND_OTRO, DEVOPS.replace("base_de_datos: supabase", "base_de_datos: otra-base")).ok)

    def test_si_devops_no_dice_la_base_vale_su_valor_por_defecto_y_el_perfil_no_pasa(self):
        rev = revisar(fuente=DEVOPS.replace("  base_de_datos: supabase\n", ""))
        self.assertFalse(rev.ok)

    def test_la_oficina_rellena_la_copia_desde_devops_y_el_resultado_pasa(self):
        lleno = P.rellenar_copias(BACKEND + "desde_devops:\n  base_de_datos: null\n", DEVOPS, "backend-apis")
        self.assertIn('base_de_datos: "supabase"', lleno)
        self.assertIn('node: "20"', lleno)
        self.assertEqual(lleno.count("desde_devops:"), 1)
        self.assertTrue(revisar(lleno).ok)
        self.assertEqual(P.rellenar_copias(lleno, DEVOPS, "backend-apis"), lleno)   # rellenar dos veces da lo mismo

    def test_rellenar_conserva_lo_que_viene_despues_del_bloque(self):
        texto = BACKEND + "desde_devops:\n  base_de_datos: null\n# nota\ncache: redis\n"
        lleno = P.rellenar_copias(texto, DEVOPS, "backend-apis")
        self.assertIn("cache: redis", lleno)
        self.assertEqual(lleno.count("desde_devops:"), 1)

    def test_rellenar_no_toca_una_ficha_sin_datos_compartidos(self):
        self.assertEqual(P.rellenar_copias(DEVOPS, DEVOPS, "devops-cloud"), DEVOPS)

    def test_devops_no_cambia_y_sigue_sin_necesitar_fuente(self):
        self.assertTrue(P.revisar(DEVOPS, "devops-cloud").ok)


class SecretosConUnSoloDueno(unittest.TestCase):
    """A108: cada nombre de secreto tiene un solo dueño, y DevOps con Supabase lista la llave de las migraciones."""

    def test_el_perfil_de_supabase_ya_no_trae_la_url_de_la_base(self):
        secretos = P.PERFILES["backend-apis"]["supabase-express"]["secretos"]
        self.assertNotIn("SUPABASE_DB_URL", secretos)
        self.assertIn("SUPABASE_SERVICE_ROLE_KEY", secretos)

    def test_devops_con_supabase_sin_la_url_de_la_base_no_pasa(self):
        rev = P.revisar(DEVOPS.replace("  - SUPABASE_DB_URL\n", ""), "devops-cloud")
        self.assertFalse(rev.ok)
        self.assertTrue(any("SUPABASE_DB_URL" in e and "migraciones" in e for e in rev.errores))
        self.assertTrue(P.revisar(DEVOPS, "devops-cloud").ok)

    def test_devops_sin_supabase_no_necesita_la_url_de_la_base(self):
        sin = DEVOPS.replace("  base_de_datos: supabase\n", "").replace("  - SUPABASE_DB_URL\n", "")
        self.assertTrue(P.revisar(sin, "devops-cloud").ok)

    def test_un_nombre_repetido_en_las_dos_fichas_detiene_la_obra(self):
        rev = revisar(BACKEND_OTRO.replace("  - DATABASE_URL\n", "  - DATABASE_URL\n  - VERCEL_TOKEN\n"),
                      DEVOPS.replace("base_de_datos: supabase", "base_de_datos: otra-base").replace("  - SUPABASE_DB_URL\n", ""))
        self.assertFalse(rev.ok)
        self.assertTrue(any("VERCEL_TOKEN" in e and "un solo dueño" in e for e in rev.errores))

    def test_el_perfil_cuenta_como_lista_de_secretos_del_piso(self):
        # el perfil trae SUPABASE_SERVICE_ROLE_KEY; si DevOps también la lista, es un nombre repetido
        rev = revisar(fuente=DEVOPS.replace("  - VERCEL_TOKEN\n", "  - VERCEL_TOKEN\n  - SUPABASE_SERVICE_ROLE_KEY\n"))
        self.assertFalse(rev.ok)
        self.assertTrue(any("SUPABASE_SERVICE_ROLE_KEY" in e for e in rev.errores))

    def test_sin_nombres_repetidos_pasa(self):
        self.assertTrue(revisar().ok)


class Plantilla(unittest.TestCase):
    def test_la_plantilla_sin_llenar_no_pasa_y_dice_que_faltan_los_marcadores(self):
        rev = P.revisar(PLANTILLA.read_text(encoding="utf-8"), "backend-apis", DEVOPS)
        self.assertFalse(rev.ok)
        self.assertTrue(any("marcadores" in e for e in rev.errores))
        self.assertEqual(rev.desconocidos, [])

    def test_la_plantilla_llena_con_lo_minimo_pasa_con_la_copia_rellena(self):
        t = PLANTILLA.read_text(encoding="utf-8")
        t = (t.replace("<<NOMBRE_DEL_PROYECTO>>", "crm-ventas").replace("<<supabase-express u otro>>", "supabase-express")
              .replace("<<RUTA_DEL_CONTRATO>>", "backend/contrato.yaml").replace("<<ninguna o supabase-auth>>", "ninguna"))
        rev = P.revisar(P.rellenar_copias(t, DEVOPS, "backend-apis"), "backend-apis", DEVOPS)
        self.assertTrue(rev.ok, rev.explicar())
        self.assertEqual(rev.desconocidos, [])


if __name__ == "__main__":
    unittest.main()
