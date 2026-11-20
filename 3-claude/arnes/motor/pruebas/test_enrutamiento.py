"""A destinos de corrección completos: un hallazgo siempre vuelve a quien lo causó, no a otro agente por defecto.

Si el responsable de un criterio no está en `corrige.vuelve` de su paso, el motor lo manda a `por_defecto`: lo corregiría otro agente, que a veces ni
siquiera puede editar esas rutas (el Ingeniero de servicios no toca las pruebas), y el loop terminaría escalando sin arreglar nada.

    python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -p "test_enrutamiento.py" -v
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

import comprobaciones as C  # noqa: E402
from aprobacion import AprobadorFijo  # noqa: E402
from ejecutor import EjecutorSimulado, Resultado  # noqa: E402
from motor import Motor, cargar_grafo, validar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from trazas import Trazas  # noqa: E402

PISOS = ("backend-apis", "frontend-ux", "datos-sql", "recepcion-triaje")


def rubrica_del_paso(piso: str, paso: str) -> Path:
    return RAIZ_CLAUDE / "departamentos" / piso / "rubricas" / f"{paso}.md"


class CadaResponsableTieneAdondeVolver(unittest.TestCase):
    def test_los_responsables_de_las_rubricas_estan_en_el_vuelve_de_su_paso(self):
        revisados = 0
        for piso in PISOS:
            grafo = json.loads((RAIZ_CLAUDE / "arnes" / "grafo" / f"{piso}.json").read_text(encoding="utf-8"))
            for paso in (p for p in grafo["pasos"] if p.get("corrige")):
                rubrica = rubrica_del_paso(piso, paso["id"])
                if not rubrica.is_file():
                    continue
                responsables = {c["responsable"] for c in C.criterios_de_rubrica(rubrica.read_text(encoding="utf-8")).values()}
                faltan = responsables - set(paso["corrige"]["vuelve"])
                self.assertFalse(faltan, f"{piso}/{paso['id']}: sin vuelta para {sorted(faltan)}; caerían en «{paso['corrige'].get('por_defecto')}»")
                revisados += 1
        self.assertGreaterEqual(revisados, 8)      # backend 2, frontend 3, datos 2 y recepción 1

    def test_los_destinos_de_vuelta_existen_y_los_grafos_siguen_siendo_validos(self):
        for piso in PISOS:
            grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / f"{piso}.json")
            validar_grafo(grafo, cargar_perfiles(RAIZ_CLAUDE / "departamentos" / piso / "agentes"))


class Corrida(unittest.TestCase):
    """Con el motor y agentes de mentira: quién vuelve a trabajar cuando un revisor devuelve un hallazgo."""

    def correr(self, piso: str, paso: str, responsable: str):
        grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / f"{piso}.json")
        perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / piso / "agentes")
        hallazgo = Resultado(tokens_entrada=100, tokens_salida=100, resumen="falla", hallazgos=[{"gravedad": "bloquea", "responsable": responsable}])
        ejecutor = EjecutorSimulado({(paso, 1): hallazgo})
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            res = Motor(grafo, perfiles, ejecutor, Trazas.de_grafo(grafo, "c1", Path(tmp)), AprobadorFijo(True)).correr(repo="repo-x")
        veces = {}
        for p, _, _ in ejecutor.llamadas:
            veces[p] = veces.get(p, 0) + 1
        return res, veces

    def test_backend_el_tester_corrige_sus_propias_pruebas_una_sola_vez(self):
        res, veces = self.correr("backend-apis", "pruebas", "tester-backend")
        self.assertEqual(res.estado, "aprobada")
        self.assertEqual(veces["pruebas"], 2)          # la primera y la corrección: no tres (el destino y el revisor son el mismo paso)
        self.assertEqual(veces["servicios"], 1)        # el Ingeniero de servicios no vuelve: no puede editar pruebas

    def test_backend_el_analista_corrige_su_diagnostico(self):
        res, veces = self.correr("backend-apis", "revision", "analista-backend")
        self.assertEqual(res.estado, "aprobada")
        self.assertEqual(veces["diagnostico"], 2)
        self.assertEqual(veces["servicios"], 1)

    def test_frontend_el_tester_corrige_sus_propias_pruebas_una_sola_vez(self):
        res, veces = self.correr("frontend-ux", "pruebas", "tester-frontend")
        self.assertEqual(res.estado, "aprobada")
        self.assertEqual(veces["pruebas"], 2)
        self.assertEqual(veces["componentes"], 1)

    def test_frontend_el_analista_corrige_su_diagnostico_y_estado_vuelve_a_estado(self):
        res, veces = self.correr("frontend-ux", "calidad", "analista-interfaz")
        self.assertEqual((res.estado, veces["diagnostico"], veces["componentes"]), ("aprobada", 2, 1))
        res, veces = self.correr("frontend-ux", "revision-diseno", "ingeniero-estado-datos")
        # `estado` es opcional y el plan no lo activó: se omitió la primera vez y el hallazgo del revisor lo activa, así que corre una vez
        self.assertEqual((res.estado, veces["estado"]), ("aprobada", 1))
        self.assertEqual(veces["componentes"], 1)

    def test_datos_el_analista_corrige_su_diagnostico(self):
        res, veces = self.correr("datos-sql", "revision-copia", "analista-datos")
        self.assertEqual(res.estado, "aprobada")
        self.assertEqual(veces["diagnostico"], 2)
        self.assertEqual(veces["migracion-copia"], 2)    # repite desde el destino: el diagnóstico pudo cambiar lo que sigue


if __name__ == "__main__":
    unittest.main()
