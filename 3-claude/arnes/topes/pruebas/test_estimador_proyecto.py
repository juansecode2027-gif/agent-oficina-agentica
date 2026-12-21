"""Pruebas del estimador de proyecto (sin gastar tokens): grafos de juguete que se pueden contar a mano, los grafos reales, y el
motor de verdad con agentes simulados, para comprobar que el estimador recorre igual que el motor.

    python -I -m unittest discover -s 3-claude/arnes/topes/pruebas -v
"""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "topes"))
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

import estimador_proyecto as E  # noqa: E402
from aprobacion import Aprobador  # noqa: E402
from ejecutor import Resultado  # noqa: E402
from motor import Motor  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from topes import Presupuesto, tope_por_trabajo  # noqa: E402
from trazas import Trazas  # noqa: E402

GRAFOS = sorted((RAIZ_CLAUDE / "arnes" / "grafo").glob("*.json"))


def grafo(pasos, vueltas=3):
    return {"id": "juguete", "piso": "juguete", "vueltas_maximas": vueltas, "pasos": pasos}


def ids(r):
    return [p for p, _, _ in r["ejecutados"]]


LINEAL = grafo([{"id": "a", "agente": "x"}, {"id": "b", "agente": "y"}, {"id": "ok", "aprobacion": "Aprobar"}])

CON_REVISOR = grafo([
    {"id": "plan", "agente": "lider"},
    {"id": "hacer", "agente": "ing"},
    {"id": "extra", "agente": "ing2", "opcional": True},
    {"id": "revisar", "agente": "rev", "corrige": {"max": 3, "vuelve": {"ing": "hacer", "ing2": "extra"}, "por_defecto": "hacer"}},
    {"id": "fin", "aprobacion": "Aprobar", "si_rechaza": {"vuelve": "plan", "max": 3}},
])


class Juguete(unittest.TestCase):
    def test_sin_revisores_ni_rechazos_los_tres_escenarios_son_iguales(self):
        for esc in E.ESCENARIOS:
            self.assertEqual(ids(E.recorrer(LINEAL, esc, set())), ["a", "b"], esc)

    def test_el_minimo_no_corre_opcionales_ni_correcciones(self):
        self.assertEqual(ids(E.recorrer(CON_REVISOR, "minimo", set())), ["plan", "hacer", "revisar"])

    def test_el_tipico_suma_una_correccion_hacia_el_destino_por_defecto(self):
        r = E.recorrer(CON_REVISOR, "tipico", set())
        self.assertEqual(ids(r), ["plan", "hacer", "revisar", "hacer", "revisar"])
        self.assertEqual(r["vueltas"], 1)

    def test_el_maximo_usa_las_tres_vueltas_en_lo_mas_caro(self):
        # la vuelta más cara es el rechazo de Juanse, que reabre desde el plan: 5 pasos frente a 3 de una corrección
        r = E.recorrer(CON_REVISOR, "maximo", {"extra"})
        self.assertEqual(r["vueltas"], 3)
        self.assertEqual(len(r["ejecutados"]), 4 * 4)   # la pasada inicial más tres reaperturas completas, con el opcional

    def test_las_vueltas_se_comparten_entre_correcciones_y_rechazos(self):
        r = E.recorrer(grafo(CON_REVISOR["pasos"], vueltas=2), "maximo", {"extra"})
        self.assertLessEqual(r["vueltas"], 2)

    def test_repite_desde_destino_reabre_todo_desde_ahi(self):
        g = grafo([
            {"id": "diseno", "agente": "arq"},
            {"id": "copia", "agente": "ing"},
            {"id": "revisar", "agente": "rev", "corrige": {"max": 3, "vuelve": {"arq": "diseno"}, "por_defecto": "diseno", "repite_desde_destino": True}},
        ])
        self.assertEqual(ids(E.recorrer(g, "tipico", set())), ["diseno", "copia", "revisar", "diseno", "copia", "revisar"])

    def test_revisores_en_paralelo_son_una_sola_vuelta(self):
        g = grafo([
            {"id": "hacer", "agente": "ing"},
            {"id": "pruebas", "agente": "tester", "grupo_paralelo": "rev", "corrige": {"max": 3, "vuelve": {"ing": "hacer"}, "por_defecto": "hacer"}},
            {"id": "seguridad", "agente": "rev", "grupo_paralelo": "rev", "corrige": {"max": 3, "vuelve": {"ing": "hacer"}, "por_defecto": "hacer"}},
        ])
        r = E.recorrer(g, "tipico", set())
        self.assertEqual(ids(r), ["hacer", "pruebas", "seguridad", "hacer", "pruebas", "seguridad"])
        self.assertEqual(r["tandas"], 4)   # hacer, el par de revisores, hacer, el par otra vez

    def test_escenario_desconocido(self):
        with self.assertRaises(ValueError):
            E.recorrer(LINEAL, "optimista", set())


class GrafosReales(unittest.TestCase):
    def test_minimo_tipico_y_maximo_en_orden_en_todos_los_grafos(self):
        for f in GRAFOS:
            g = json.loads(f.read_text(encoding="utf-8"))
            perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / g["piso"] / "agentes")
            for tam in E.TAMANOS:
                e = E.estimar_orquestacion(g, perfiles, tam, historial=Path(tempfile.gettempdir()) / "sin-historial-estimador")
                with self.subTest(grafo=f.name, tamano=tam):
                    self.assertLessEqual(e["minimo"]["pasos"], e["tipico"]["pasos"])
                    self.assertLessEqual(e["tipico"]["pasos"], e["maximo"]["pasos"])
                    self.assertLessEqual(e["minimo"]["tokens"], e["tipico"]["tokens"])
                    self.assertLessEqual(e["tipico"]["tokens"], e["maximo"]["tokens_con_freno"])
                    self.assertLessEqual(e["maximo"]["vueltas"], g.get("vueltas_maximas", 3))
                    self.assertEqual(e["freno"], tope_por_trabajo(e["agentes"]))
                    self.assertLessEqual(e["maximo"]["tokens_con_freno"], e["freno"])

    def test_la_ruta_suma_sus_departamentos(self):
        est = E.estimar_ruta(["recepcion-triaje", "backend-apis"], historial=Path(tempfile.gettempdir()) / "sin-historial-estimador")
        for esc in E.ESCENARIOS:
            self.assertEqual(est["total"][esc]["tokens"], sum(f[esc]["tokens"] for f in est["filas"]))

    def test_otra_orquestacion_del_piso_con_barra(self):
        self.assertEqual(E.cargar_grafo("devops-cloud/incidentes")["id"], "devops-cloud/incidentes")
        with self.assertRaises(ValueError):
            E.cargar_grafo("no-existe")

    def test_el_router_decide_cuantos_opcionales_hay_en_el_tipico(self):
        g = E.cargar_grafo("ai-engineering")
        self.assertEqual(len(E.opcionales_para(g, "tipico", "pequeno")), 2)   # reglas-router.json: pequeño 2, mediano 4
        self.assertEqual(len(E.opcionales_para(g, "tipico", "mediano")), 4)
        self.assertEqual(E.opcionales_para(g, "maximo", "pequeno"), {p["id"] for p in g["pasos"] if p.get("opcional")})

    def test_los_reintentos_multiplican_el_maximo(self):
        sin = E.estimar_ruta(["recepcion-triaje"])["filas"][0]["maximo"]["tokens"]
        con = E.estimar_ruta(["recepcion-triaje"], reintentos=1)["filas"][0]["maximo"]["tokens"]
        self.assertEqual(con, 2 * sin)

    def test_el_historial_real_reemplaza_la_prueba_de_humo(self):
        with tempfile.TemporaryDirectory() as d:
            corrida = {"version": 1, "corrida": "r1", "piso": "recepcion-triaje", "orquestacion": "recepcion-triaje", "cerrada": True,
                       "tokens": 90_000, "pasos": [{"agente": "analista-repositorio", "tokens": 30_000}]}
            Path(d, "r1.json").write_text(json.dumps(corrida), encoding="utf-8")
            prueba = dict(corrida, corrida="r2", prueba=True, pasos=[{"agente": "analista-repositorio", "tokens": 1}])
            Path(d, "r2.json").write_text(json.dumps(prueba), encoding="utf-8")   # una corrida de prueba no cuenta (A91)
            f = E.estimar_ruta(["recepcion-triaje"], historial=Path(d))["filas"][0]
            self.assertIn("1 corridas reales", f["base"])
            self.assertEqual(f["real"], {"corridas": 1, "tokens_mediana": 90_000})

    def test_la_salida_de_texto_y_json(self):
        salida = io.StringIO()
        with contextlib.redirect_stdout(salida):
            self.assertEqual(E.main(["--ruta", "recepcion-triaje", "--json"]), 0)
            self.assertEqual(E.main(["--ruta", "no-existe"]), 2)
        self.assertIn('"tokens_con_freno"', salida.getvalue())
        self.assertIn("No se puede estimar", salida.getvalue())


# ---------------------------------------------------------------- contra el motor de verdad
class Guionado:
    """Agentes de mentira: activan todos los opcionales y bloquean como diga la política. 1.000 tokens por paso."""

    def __init__(self, grafo, bloquear):
        self.opcionales = [p["id"] for p in grafo["pasos"] if p.get("opcional")]
        self.bloquear, self.llamadas = bloquear, []

    def ejecutar(self, perfil, paso, intento):
        self.llamadas.append(paso["id"])
        res = Resultado(tokens_entrada=500, tokens_salida=500, activar=list(self.opcionales) if len(self.llamadas) == 1 else [])
        responsables = self.bloquear(paso, intento)
        if responsables:
            res.hallazgos = [{"gravedad": "bloquea", "responsable": r} for r in responsables]
        return res


class RechazaSiPuede(Aprobador):
    def __init__(self, grafo, rechazar: bool):
        self.con_vuelta = {p["aprobacion"] for p in grafo["pasos"] if p.get("si_rechaza")}
        self.rechazar = rechazar

    def pedir(self, etiqueta, detalle):
        return not (self.rechazar and etiqueta in self.con_vuelta)


class ComoElMotor(unittest.TestCase):
    def correr_motor(self, g, bloquear, rechazar=False):
        with tempfile.TemporaryDirectory() as d:
            perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / g["piso"] / "agentes")
            ej = Guionado(g, bloquear)
            Motor(g, perfiles, ej, Trazas.de_grafo(g, "c1", Path(d)), RechazaSiPuede(g, rechazar),
                  presupuesto=Presupuesto(10**9)).correr()
            return sorted(ej.llamadas)   # los grupos en paralelo corren a la vez: el orden dentro del grupo varía

    def test_sin_fallos_el_motor_corre_lo_mismo_que_el_estimador(self):
        for f in GRAFOS:
            g = json.loads(f.read_text(encoding="utf-8"))
            with self.subTest(grafo=f.name):
                todos = {p["id"] for p in g["pasos"] if p.get("opcional")}
                self.assertEqual(self.correr_motor(g, lambda p, i: None), sorted(ids(E.recorrer(g, "minimo", todos))))

    def test_una_correccion_hacia_el_destino_por_defecto_como_el_tipico(self):
        for f in GRAFOS:
            g = json.loads(f.read_text(encoding="utf-8"))
            revisores = [p for p in g["pasos"] if p.get("corrige")]
            if not revisores:
                continue
            primero = revisores[0].get("grupo_paralelo") or revisores[0]["id"]
            # bloquea solo el primer revisor del primer grupo de revisión, una vez, con un responsable desconocido: va al destino por defecto
            bloquear = lambda p, i: ["nadie"] if p["id"] == revisores[0]["id"] and i == 1 else None
            todos = {p["id"] for p in g["pasos"] if p.get("opcional")}
            with self.subTest(grafo=f.name, grupo=primero):
                self.assertEqual(self.correr_motor(g, bloquear), sorted(ids(E.recorrer(g, "tipico", todos))))

    def test_el_maximo_nunca_queda_por_debajo_de_fallar_siempre(self):
        for f in GRAFOS:
            g = json.loads(f.read_text(encoding="utf-8"))
            todos = {p["id"] for p in g["pasos"] if p.get("opcional")}
            siempre = lambda p, i: list(p["corrige"].get("vuelve", {})) or ["nadie"] if p.get("corrige") else None
            for rechazar in (False, True):
                with self.subTest(grafo=f.name, rechazar=rechazar):
                    motor = self.correr_motor(g, siempre, rechazar)
                    self.assertGreaterEqual(len(E.recorrer(g, "maximo", todos)["ejecutados"]), len(motor))


if __name__ == "__main__":
    unittest.main()
