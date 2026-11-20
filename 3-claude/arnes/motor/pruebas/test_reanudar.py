"""Pruebas de las corridas recuperables (decisión A68): puntos de control, reanudar sin volver a pagar, trazas por tramos,
historial de una corrida reanudada y foto de la copia. Con agentes simulados: no gastan tokens.

    python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -p "test_reanudar.py" -v
"""
import copy
import json
import os
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

from aprobacion import AprobadorFijo  # noqa: E402
from copia import cambios, crear_copia, instantanea, restaurar  # noqa: E402
from ejecutor import EjecutorFallo, EjecutorSimulado, Resultado  # noqa: E402
from estado import Estado  # noqa: E402
from historial import resumen_de_corrida  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from puntos_control import (PuntosDeControl, Reanudacion, ReanudacionDesviada, cortar_antes_de, estado_previo,  # noqa: E402
                            pasos_sin_terminar, resultado_a_dict, resultado_de_dict)
from trazas import Trazas, buscar, es_tramo, leer, tramos  # noqa: E402

ENTORNO_GIT = {"GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
BLOQUEA = lambda resp: Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": resp}])


class Corte(BaseException):
    """Hace de un corte del proceso (como Ctrl+C o un apagón): no es un error que el motor atrape."""


class EjecutorQueSeCorta(EjecutorSimulado):
    """Trabaja como el simulado y se corta al empezar el paso indicado (la primera vez que llega a él)."""

    def __init__(self, guion=None, corta_en=None, al_ejecutar=None):
        super().__init__(guion)
        self.corta_en, self.al_ejecutar = corta_en, al_ejecutar

    def ejecutar(self, perfil, paso, intento):
        if self.al_ejecutar:
            self.al_ejecutar(paso, intento)
        if (paso["id"], intento) == self.corta_en:
            self.corta_en = None
            raise Corte()
        return super().ejecutar(perfil, paso, intento)


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)
        self.grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "recepcion-triaje.json")
        # una aprobación intermedia, para comprobar que lo que Juanse ya respondió no se le vuelve a preguntar
        i = next(i for i, p in enumerate(self.grafo["pasos"]) if p["id"] == "preguntas")
        self.grafo["pasos"].insert(i + 1, {"id": "visto", "aprobacion": "Visto bueno intermedio"})
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "agentes")
        self.puntos_dir = self.raiz / "corrida" / "puntos-de-control"

    def motor(self, ejecutor, corrida="c1", aprobador=None, pausa=None, reanudacion=None):
        trazas = Trazas.reanudar(corrida, self.grafo["piso"], self.grafo["id"], self.raiz) if reanudacion else Trazas.de_grafo(self.grafo, corrida, self.raiz)
        self.addCleanup(trazas._archivo.close)   # una corrida cortada deja su archivo abierto (en la vida real el proceso murió)
        self.aprobador = aprobador or AprobadorFijo(True)
        return Motor(self.grafo, self.perfiles, ejecutor, trazas, self.aprobador, pausa, puntos=PuntosDeControl(self.puntos_dir), reanudacion=reanudacion)

    def reanudacion(self, corrida="c1"):
        eventos = leer(corrida, self.raiz)
        return Reanudacion(PuntosDeControl(self.puntos_dir).todos(), estado_previo(eventos), pasos_sin_terminar(eventos))

    def limpia(self, guion=None, corrida="limpia"):
        """La misma corrida sin cortes, para comparar."""
        e = EjecutorSimulado(guion)
        m = Motor(self.grafo, self.perfiles, e, Trazas.de_grafo(self.grafo, corrida, self.raiz), AprobadorFijo(True))
        return m.correr(), e


class Reanudar(Base):
    def test_una_corrida_cortada_sigue_desde_el_corte_sin_repetir_ni_pagar_lo_hecho(self):
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(corta_en=("ruta", 1))).correr()
        self.assertEqual(estado_previo(leer("c1", self.raiz)), "interrumpida")
        self.assertEqual(pasos_sin_terminar(leer("c1", self.raiz)), [{"paso": "ruta", "intento": 1}])   # empezó y nunca terminó
        segundo = EjecutorSimulado()
        r = self.motor(segundo, reanudacion=self.reanudacion()).correr()
        self.assertEqual(r.estado, "aprobada")
        # solo se pagó lo que faltaba: ruta en adelante
        self.assertEqual([c[0] for c in segundo.llamadas], ["ruta", "programacion", "encargo-por-piso", "revision"])
        # la aprobación intermedia que Juanse ya dio no se le vuelve a pedir; la final sí
        self.assertEqual(self.aprobador.pedidas, ["Aprobar la ficha de ruta"])
        limpia, _ = self.limpia()
        self.assertEqual((r.tokens, r.vueltas), (limpia.tokens, limpia.vueltas))   # el presupuesto se rehízo con lo recuperado

    def test_la_traza_queda_en_dos_tramos_con_numeracion_continua_y_dice_desde_donde_se_retomo(self):
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(corta_en=("programacion", 1))).correr()
        self.motor(EjecutorSimulado(), reanudacion=self.reanudacion()).correr()
        archivos = tramos("c1", self.raiz)
        self.assertEqual([f.name for f in archivos], ["c1.jsonl", "c1--r1.jsonl"])
        self.assertFalse(os.stat(archivos[0]).st_mode & stat.S_IWRITE)            # el primer tramo quedó de solo lectura
        eventos = leer("c1", self.raiz)
        self.assertEqual([e["seq"] for e in eventos], list(range(1, len(eventos) + 1)))
        rea = [e for e in eventos if e["tipo"] == "corrida_reanudada"]
        self.assertEqual(len(rea), 1)
        self.assertEqual((rea[0]["desde_estado"], rea[0]["pasos_recuperados"], rea[0]["aprobaciones_recuperadas"]), ("interrumpida", 5, 1))
        self.assertEqual(rea[0]["pasos_cortados"], [{"paso": "programacion", "intento": 1}])
        # lo recuperado no se escribió dos veces
        self.assertEqual(sum(1 for e in eventos if e["tipo"] == "paso_terminado" and e["paso"] == "entrada"), 1)
        self.assertEqual(sum(1 for e in eventos if e["tipo"] == "corrida_iniciada"), 1)

    def test_un_grupo_en_paralelo_cortado_a_medias_se_repite_entero(self):
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(corta_en=("encargo", 1))).correr()
        self.assertEqual([p["tipo"] for p in PuntosDeControl(self.puntos_dir).todos()], ["grupo"])   # solo «entrada»
        segundo = EjecutorSimulado()
        self.assertEqual(self.motor(segundo, reanudacion=self.reanudacion()).correr().estado, "aprobada")
        self.assertEqual(sorted(c[0] for c in segundo.llamadas[:2]), ["analisis", "encargo"])

    def test_las_correcciones_y_las_vueltas_se_reconstruyen_igual(self):
        guion = {("revision", 1): BLOQUEA("lider-recepcion")}
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(guion, corta_en=("programacion", 2))).correr()
        segundo = EjecutorSimulado(guion)
        r = self.motor(segundo, reanudacion=self.reanudacion()).correr()
        self.assertEqual([c[:3:2] for c in segundo.llamadas], [("programacion", 2), ("revision", 2)])   # siguió en la vuelta 1, intento 2
        limpia, _ = self.limpia(guion)
        self.assertEqual((r.estado, r.vueltas, r.tokens), (limpia.estado, limpia.vueltas, limpia.tokens))

    def test_una_corrida_pausada_se_retoma_cuando_se_quita_la_pausa(self):
        pausa = self.raiz / "PAUSA"
        poner = lambda paso, intento: pausa.write_text("x") if paso["id"] == "preguntas" else None
        r = self.motor(EjecutorQueSeCorta(al_ejecutar=poner), pausa=pausa).correr()
        self.assertEqual(r.estado, "pausada")
        pausa.unlink()
        segundo = EjecutorSimulado()
        r2 = self.motor(segundo, pausa=pausa, reanudacion=self.reanudacion()).correr()
        self.assertEqual(r2.estado, "aprobada")
        self.assertNotIn("preguntas", [c[0] for c in segundo.llamadas])
        eventos = leer("c1", self.raiz)
        self.assertEqual(next(e for e in eventos if e["tipo"] == "corrida_reanudada")["desde_estado"], "pausada")
        self.assertEqual(estado_previo(eventos), "aprobada")                      # manda el último cierre

    def test_una_corrida_fallida_se_retoma_repitiendo_el_paso_que_fallo(self):
        class Falla(EjecutorSimulado):
            def ejecutar(s, perfil, paso, intento):
                if paso["id"] == "ruta":
                    raise EjecutorFallo("Claude Code se pasó del tiempo")
                return super().ejecutar(perfil, paso, intento)
        self.assertEqual(self.motor(Falla()).correr().estado, "fallida")
        segundo = EjecutorSimulado()
        self.assertEqual(self.motor(segundo, reanudacion=self.reanudacion()).correr().estado, "aprobada")
        self.assertEqual(segundo.llamadas[0][:3:2], ("ruta", 1))

    def test_si_algo_cambio_entre_el_corte_y_la_reanudacion_no_se_mezclan_dos_corridas(self):
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(corta_en=("ruta", 1))).correr()
        rea = self.reanudacion()
        rea.puntos[0] = copy.deepcopy(rea.puntos[0])
        rea.puntos[0]["pasos"][0]["paso"] = "otro"
        with self.assertRaises(ReanudacionDesviada):
            self.motor(EjecutorSimulado(), reanudacion=rea).correr()

    def test_una_aprobacion_distinta_a_la_guardada_tambien_se_detecta(self):
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(corta_en=("ruta", 1))).correr()
        rea = self.reanudacion()
        for p in rea.puntos:
            if p["tipo"] == "aprobacion":
                p["etiqueta"] = "Otra cosa"
        with self.assertRaises(ReanudacionDesviada):
            self.motor(EjecutorSimulado(), reanudacion=rea).correr()

    def test_el_resultado_completo_viaja_por_el_punto_de_control(self):
        r = Resultado(1, 2, "res", "d.md", [{"gravedad": "bloquea", "responsable": "x"}], ["¿?"], ["op"], "mediano", [{"tipo": "t"}],
                      [{"tipo": "ruta", "pedido": "a"}])
        self.assertEqual(resultado_de_dict(json.loads(json.dumps(resultado_a_dict(r)))), r)

    def test_el_ejecutor_rehace_su_memoria_con_lo_recuperado(self):
        class ConMemoria(EjecutorSimulado):
            def __init__(s):
                super().__init__()
                s.recuperados = []

            def recuperar(s, perfil, paso, intento, res):
                s.recuperados.append((paso["id"], intento))
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(corta_en=("revision", 1))).correr()
        e = ConMemoria()
        self.motor(e, reanudacion=self.reanudacion()).correr()
        self.assertEqual([x[0] for x in e.recuperados], ["entrada", "analisis", "encargo", "preguntas", "ruta", "programacion", "encargo-por-piso"])


class Utilidades(unittest.TestCase):
    def test_estado_previo(self):
        ev = lambda *tipos: [{"tipo": t, **({"estado": "pausada"} if t == "corrida_terminada" else {})} for t in tipos]
        self.assertEqual(estado_previo(ev("corrida_iniciada", "paso_iniciado")), "interrumpida")
        self.assertEqual(estado_previo(ev("corrida_iniciada", "corrida_terminada")), "pausada")
        self.assertEqual(estado_previo(ev("corrida_terminada", "corrida_reanudada", "paso_iniciado")), "interrumpida")

    def test_pasos_sin_terminar_cuenta_por_paso_e_intento(self):
        ev = [{"tipo": "paso_iniciado", "paso": "a", "intento": 1}, {"tipo": "paso_terminado", "paso": "a", "intento": 1},
              {"tipo": "paso_iniciado", "paso": "b", "intento": 1}, {"tipo": "paso_iniciado", "paso": "c", "intento": 1}]
        self.assertEqual(pasos_sin_terminar(ev), [{"paso": "b", "intento": 1}, {"paso": "c", "intento": 1}])

    def test_cortar_antes_de_la_ultima_vez_que_corrio_el_paso(self):
        g = lambda n, *pasos: {"tipo": "grupo", "n": n, "pasos": [{"paso": p} for p in pasos]}
        puntos = [g(1, "a"), g(2, "b"), {"tipo": "aprobacion", "n": 3}, g(4, "b"), g(5, "c")]
        antes, punto = cortar_antes_de(puntos, "b")
        self.assertEqual(([p["n"] for p in antes], punto["n"]), ([1, 2, 3], 4))
        with self.assertRaises(ValueError):
            cortar_antes_de(puntos, "z")

    def test_los_numeros_de_los_puntos_siguen_al_abrir_otra_vez_la_carpeta(self):
        with tempfile.TemporaryDirectory() as t:
            p = PuntosDeControl(Path(t))
            p.guardar_aprobacion("x", True, None, "terminal")
            PuntosDeControl(Path(t)).guardar_aprobacion("y", False, "no", "terminal")
            self.assertEqual([(x["n"], x["etiqueta"]) for x in PuntosDeControl(Path(t)).todos()], [(1, "x"), (2, "y")])


class TramosYHistorial(Base):
    def test_un_tramo_no_es_una_corrida_y_el_indice_lo_junta_con_la_suya(self):
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(corta_en=("ruta", 1))).correr()
        self.motor(EjecutorSimulado(), reanudacion=self.reanudacion()).correr()
        self.assertTrue(es_tramo("c1--r1"))
        self.assertFalse(es_tramo("c1"))
        self.assertEqual(buscar("c1", self.raiz).name, "c1.jsonl")
        est = Estado(self.raiz / "estado.sqlite")
        self.addCleanup(est.close)
        self.assertEqual(est.reconstruir_indice(self.raiz), len(leer("c1", self.raiz)))
        self.assertEqual({f["corrida"] for f in est._filas("SELECT DISTINCT corrida FROM eventos")}, {"c1"})

    def test_reanudar_sin_traza_previa_no_se_puede(self):
        with self.assertRaises(FileNotFoundError):
            Trazas.reanudar("nada", "recepcion-triaje", "recepcion-triaje", self.raiz)

    def test_el_historial_de_una_corrida_reanudada_suma_todo_y_anota_el_corte(self):
        with self.assertRaises(Corte):
            self.motor(EjecutorQueSeCorta(corta_en=("ruta", 1))).correr()
        parcial = resumen_de_corrida(leer("c1", self.raiz))
        self.assertEqual((parcial["estado"], parcial["cerrada"]), ("sin cerrar", False))
        self.assertEqual(parcial["pasos_cortados"], [{"paso": "ruta", "intento": 1}])
        r = self.motor(EjecutorSimulado(), reanudacion=self.reanudacion()).correr()
        h = resumen_de_corrida(leer("c1", self.raiz))
        self.assertEqual((h["estado"], h["cerrada"], h["tokens"]), ("aprobada", True, r.tokens))
        self.assertEqual(len(h["reanudaciones"]), 1)
        self.assertEqual(h["pasos_cortados"], [{"paso": "ruta", "intento": 1}])
        self.assertEqual(len(h["pasos"]), 8)                                       # cada paso con agente una vez, aunque hubo dos tramos
        self.assertNotIn("corrida_reanudada", h["otros_eventos"])


def git(carpeta, *args):
    return subprocess.run(["git", "-C", str(carpeta), *args], check=True, capture_output=True, text=True, env={**os.environ, **ENTORNO_GIT}).stdout


class FotoDeLaCopia(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        repo = Path(self.tmp.name) / "repo"
        repo.mkdir()
        git(repo, "init", "-q", "-b", "main")
        (repo / "a.txt").write_text("uno\n", encoding="utf-8")
        (repo / "b.txt").write_text("dos\n", encoding="utf-8")
        (repo / ".gitignore").write_text("indice.sqlite\n", encoding="utf-8")
        git(repo, "add", "-A")
        git(repo, "commit", "-q", "-m", "base")
        self.copia = crear_copia(repo, Path(self.tmp.name) / "copia", "corrida/x")
        (self.copia.ruta / "indice.sqlite").write_text("sembrado", encoding="utf-8")

    def estado(self):
        return {p.relative_to(self.copia.ruta).as_posix(): p.read_text(encoding="utf-8") for p in sorted(self.copia.ruta.rglob("*"))
                if p.is_file() and ".git" not in p.parts}

    def test_restaurar_deshace_lo_que_un_paso_dejo_a_medias(self):
        # lo que hizo el paso que sí terminó: editó, creó y borró
        (self.copia.ruta / "a.txt").write_text("uno editado\n", encoding="utf-8")
        (self.copia.ruta / "nuevo.txt").write_text("nuevo\n", encoding="utf-8")
        (self.copia.ruta / "b.txt").unlink()
        foto = instantanea(self.copia, "x/0001")
        esperado = self.estado()
        # el paso que se cortó a medias: más cambios, uno guardado con commit y un archivo nuevo
        (self.copia.ruta / "a.txt").write_text("a medias\n", encoding="utf-8")
        (self.copia.ruta / "basura.txt").write_text("x\n", encoding="utf-8")
        git(self.copia.ruta, "add", "-A")
        git(self.copia.ruta, "commit", "-q", "-m", "el agente hizo commit")
        (self.copia.ruta / "otra.txt").write_text("y\n", encoding="utf-8")
        restaurar(self.copia, foto)
        self.assertEqual(self.estado(), esperado)
        self.assertEqual(self.estado()["indice.sqlite"], "sembrado")               # lo ignorado no se toca
        self.assertEqual(git(self.copia.ruta, "rev-parse", "HEAD").strip(), foto["head"])
        self.assertEqual(sorted(r for _, r in cambios(self.copia)), ["a.txt", "b.txt", "nuevo.txt"])

    def test_la_foto_no_mueve_la_rama_ni_el_indice_y_queda_guardada(self):
        (self.copia.ruta / "a.txt").write_text("cambio\n", encoding="utf-8")
        antes = git(self.copia.ruta, "status", "--porcelain")
        foto = instantanea(self.copia, "x/0002")
        self.assertEqual(git(self.copia.ruta, "status", "--porcelain"), antes)
        self.assertEqual(git(self.copia.ruta, "rev-parse", "HEAD").strip(), foto["head"])
        self.assertEqual(git(self.copia.ruta, "rev-parse", "refs/puntos-de-control/x/0002").strip(), foto["foto"])

    def test_restaurar_a_la_base_deja_la_copia_limpia(self):
        (self.copia.ruta / "a.txt").write_text("cambio\n", encoding="utf-8")
        (self.copia.ruta / "nuevo.txt").write_text("n\n", encoding="utf-8")
        restaurar(self.copia, {"head": self.copia.base, "foto": self.copia.base})
        self.assertEqual(cambios(self.copia), [])


if __name__ == "__main__":
    unittest.main()
