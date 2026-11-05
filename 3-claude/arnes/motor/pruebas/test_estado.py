"""Pruebas del estado en SQLite: cola, aprobaciones con alcance por piso e índice de trazas.

Correr desde la raíz del repositorio:
    python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -v
"""
import sys
import tempfile
import threading
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

from aprobacion import AprobadorEstado  # noqa: E402
from cola import Cola  # noqa: E402
from ejecutor import EjecutorSimulado, Resultado  # noqa: E402
from estado import Estado  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from trazas import Trazas  # noqa: E402


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.dir = Path(self.tmp.name)
        self.db = self.dir / "sistema.sqlite"
        self.estado = self.nuevo()

    def nuevo(self) -> Estado:
        e = Estado(self.db)
        self.addCleanup(e.close)
        return e


class ColaSqlite(Base):
    def test_maximo_tres_activos_y_persistencia(self):
        c = Cola(self.estado)
        for n in "abcd":
            c.encolar(n)
        self.assertEqual([c.iniciar_siguiente() for _ in range(4)], ["a", "b", "c", None])
        c.terminar("b")
        self.assertEqual(c.iniciar_siguiente(), "d")
        self.assertEqual(Cola(self.nuevo()).activos, ["a", "c", "d"])  # otra conexión ve lo mismo
        with self.assertRaises(ValueError):
            c.encolar("a")
        with self.assertRaises(ValueError):
            c.terminar("b")  # ya terminó

    def test_un_repositorio_terminado_puede_volver_a_la_cola(self):
        c = Cola(self.estado)
        c.encolar("a"); c.iniciar_siguiente(); c.terminar("a")
        c.encolar("a")
        self.assertEqual(c.espera, ["a"])

    def test_varios_procesos_a_la_vez_nunca_pasan_de_tres(self):
        Cola(self.estado)
        for n in range(10):
            Cola(self.estado).encolar(f"repo{n}")
        resultados, lock = [], threading.Lock()

        def pedir():
            c = Cola(self.nuevo())  # cada hilo con su propia conexión, como procesos distintos
            r = c.iniciar_siguiente()
            with lock:
                resultados.append(r)

        hilos = [threading.Thread(target=pedir) for _ in range(10)]
        [h.start() for h in hilos]; [h.join() for h in hilos]
        self.assertEqual(len([r for r in resultados if r]), 3)
        self.assertEqual(len(Cola(self.estado).activos), 3)


class Aprobaciones(Base):
    def test_gana_la_primera_respuesta_y_queda_desde_donde(self):
        id_ = self.estado.pedir_aprobacion("c1", "frontend-ux", "Aprobar Frontend", "detalle")
        self.assertTrue(self.estado.responder(id_, True, "centro"))
        self.assertFalse(self.estado.responder(id_, False, "oficina", "frontend-ux"))  # llega tarde
        fila = self.estado.aprobacion(id_)
        self.assertEqual((fila["estado"], fila["desde"]), ("aprobada", "centro"))
        self.assertEqual(self.estado.pendientes(), [])

    def test_alcance_la_oficina_solo_ve_y_responde_lo_de_su_piso(self):
        a = self.estado.pedir_aprobacion("c1", "frontend-ux", "A", "")
        b = self.estado.pedir_aprobacion("c2", "backend-apis", "B", "")
        self.assertEqual([f["id"] for f in self.estado.pendientes("frontend-ux")], [a])
        self.assertEqual([f["id"] for f in self.estado.pendientes()], [a, b])  # el Centro ve todo
        with self.assertRaises(PermissionError):
            self.estado.responder(b, True, "oficina", "frontend-ux")  # otra oficina
        self.assertEqual(self.estado.aprobacion(b)["estado"], "pendiente")  # no cambió nada
        with self.assertRaises(PermissionError):
            self.estado.responder(b, True, "oficina")  # una oficina sin piso
        with self.assertRaises(PermissionError):
            self.estado.responder(b, True, "centro", "backend-apis")  # el Centro no se hace pasar por oficina
        self.assertTrue(self.estado.responder(b, True, "centro"))

    def test_desde_invalido_y_aprobacion_inexistente(self):
        id_ = self.estado.pedir_aprobacion("c1", "x", "A")
        with self.assertRaises(ValueError):
            self.estado.responder(id_, True, "otro")
        with self.assertRaises(KeyError):
            self.estado.responder(999, True, "centro")

    def test_los_secretos_no_se_guardan(self):
        id_ = self.estado.pedir_aprobacion("c1", "x", "A", "usa password=hunter2 y sk-abcdefghijklmnop12345")
        d = self.estado.aprobacion(id_)["detalle"]
        self.assertNotIn("hunter2", d)
        self.assertNotIn("sk-abcdefghijklmnop12345", d)

    def test_el_aprobador_espera_la_primera_respuesta_de_otro_canal(self):
        ap = AprobadorEstado(self.estado, "c1", "frontend-ux", espera_max=10, intervalo=0.01)
        respuesta = {}

        def esperar():
            respuesta["ok"] = ap.pedir("Aprobar", "d")

        h = threading.Thread(target=esperar); h.start()
        for _ in range(500):
            if self.estado.pendientes("frontend-ux"):
                break
            threading.Event().wait(0.01)
        self.assertTrue(self.estado.responder(self.estado.pendientes()[0]["id"], True, "oficina", "frontend-ux"))
        h.join(5)
        self.assertTrue(respuesta["ok"])
        self.assertEqual(ap.desde, "oficina")

    def test_sin_respuesta_vence_y_cuenta_como_rechazada(self):
        ap = AprobadorEstado(self.estado, "c1", "x", espera_max=0.05, intervalo=0.01)
        self.assertFalse(ap.pedir("Aprobar", ""))
        self.assertEqual(self.estado.aprobacion(ap.ultimo_id)["estado"], "vencida")
        self.assertIsNone(ap.desde)


class IndiceDeTrazas(Base):
    def correr(self, corrida, guion=None):
        grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "recepcion-triaje.json")
        perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "agentes")
        ap = AprobadorEstado(self.estado, corrida, "recepcion-triaje", espera_max=10, intervalo=0.01)
        raiz = self.dir / "episodica"
        motor = Motor(grafo, perfiles, EjecutorSimulado(guion), Trazas.de_grafo(grafo, corrida, raiz), ap)

        def responder():
            for _ in range(1000):
                p = self.estado.pendientes("recepcion-triaje")
                if p:
                    self.estado.responder(p[0]["id"], True, "centro")
                    return
                threading.Event().wait(0.01)

        h = threading.Thread(target=responder); h.start()
        r = motor.correr("repo")
        h.join(5)
        return r, raiz

    def test_el_motor_pide_la_aprobacion_por_el_estado_y_registra_desde(self):
        r, raiz = self.correr("c1")
        self.assertEqual(r.estado, "aprobada")
        from trazas import leer
        resp = [e for e in leer("c1", raiz) if e["tipo"] == "aprobacion_respondida"][0]
        self.assertEqual(resp["desde"], "centro")

    def test_indexar_consultar_y_reconstruir(self):
        mala = Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": "lider-recepcion"}])
        _, raiz = self.correr("c1", {("revision", 1): mala})
        n = self.estado.indexar("c1", raiz)
        self.assertGreater(n, 10)
        self.assertEqual(self.estado.indexar("c1", raiz), n)  # repetir no duplica
        tokens = {f["piso"]: f["tokens"] for f in self.estado.tokens_por_piso()}
        self.assertGreater(tokens["recepcion-triaje"], 0)
        self.assertEqual(self.estado.correcciones_por_responsable()[0],
                         {"piso": "recepcion-triaje", "agente": "lider-recepcion", "correcciones": 1})
        self.assertEqual(self.estado.corridas_por_estado(), [{"piso": "recepcion-triaje", "estado": "aprobada", "corridas": 1}])
        # el índice es descartable: se rehace desde los archivos
        with self.estado.tx() as c:
            c.execute("DELETE FROM eventos")
        self.assertEqual(self.estado.tokens_por_piso(), [])
        self.assertEqual(self.estado.reconstruir_indice(raiz), n)

    def test_esquema_de_una_version_mas_nueva_se_rechaza(self):
        self.estado._con.execute("PRAGMA user_version=99")
        with self.assertRaises(RuntimeError):
            Estado(self.db)


if __name__ == "__main__":
    unittest.main()
