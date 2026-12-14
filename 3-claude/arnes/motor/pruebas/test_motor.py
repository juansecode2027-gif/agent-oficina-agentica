"""Pruebas del motor con agentes simulados (no gastan tokens).

Correr desde la raíz del repositorio:
    python -m unittest discover -s 3-claude/arnes/motor/pruebas -v
"""
import os
import stat
import sys
import tempfile
import unittest
from pathlib import Path

MOTOR = Path(__file__).resolve().parents[1]
RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(MOTOR))

from aprobacion import AprobadorFijo  # noqa: E402
from ejecutor import EjecutorFallo, EjecutorSimulado, Resultado  # noqa: E402
from motor import GrafoInvalido, Motor, cargar_grafo, validar_grafo  # noqa: E402
from perfil import PerfilInvalido, cargar_perfil, cargar_perfiles  # noqa: E402
from topes import Presupuesto, TopeExcedido, tope_por_trabajo  # noqa: E402
from trazas import Trazas, TrazaCerrada, anotar, leer, tapar_secretos  # noqa: E402

BLOQUEA = lambda resp: Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": resp}])


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)
        self.grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "recepcion-triaje.json")
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "agentes")

    def motor(self, guion=None, aprueba=True, pausa=None, presupuesto=None, corrida="c1"):
        self.ejecutor = EjecutorSimulado(guion)
        self.trazas = Trazas.de_grafo(self.grafo, corrida, self.raiz)
        self.aprobador = AprobadorFijo(aprueba)
        return Motor(self.grafo, self.perfiles, self.ejecutor, self.trazas, self.aprobador, pausa, presupuesto)


class PerfilesReales(unittest.TestCase):
    def test_todos_los_perfiles_de_todos_los_pisos_son_validos(self):
        total = 0
        for carpeta in (RAIZ_CLAUDE / "departamentos").glob("*/agentes"):
            perfiles = cargar_perfiles(carpeta)
            total += len(perfiles)
            for p in perfiles.values():
                self.assertEqual(p.tope_tokens_por_llamada, 40_000)
        self.assertEqual(total, 53)  # recepción 4 + frontend 7 + backend 8 + datos 5 + marketing digital 13 + AI Engineering 12 (A39) + DevOps 4 (A98)

    def test_modelo_invalido_se_rechaza(self):
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "x.md"
            f.write_text("---\nid: x\nrol: lider\nmodelo: gpt\n---\n", encoding="utf-8")
            with self.assertRaises(PerfilInvalido):
                cargar_perfil(f)


class GrafosReales(unittest.TestCase):
    def test_todos_los_grafos_son_validos_contra_los_perfiles_de_su_piso(self):
        grafos = sorted((RAIZ_CLAUDE / "arnes" / "grafo").glob("*.json"))
        self.assertGreaterEqual(len(grafos), 3)
        for f in grafos:
            g = cargar_grafo(f)
            validar_grafo(g, cargar_perfiles(RAIZ_CLAUDE / "departamentos" / g["piso"] / "agentes"))
            self.assertTrue(f.stem == g["piso"] or f.stem == g["id"].replace("/", "--"), f.name)


class MarketingDigital(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "marketing-digital" / "agentes")

    def correr(self, orq, guion=None, aprueba=True, corrida="m1"):
        g = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / f"marketing-digital--{orq}.json")
        self.ejecutor = EjecutorSimulado(guion)
        self.trazas = Trazas.de_grafo(g, corrida, self.raiz)
        self.aprobador = AprobadorFijo(aprueba)
        return Motor(g, self.perfiles, self.ejecutor, self.trazas, self.aprobador).correr("tema-de-prueba")

    def test_libros_de_punta_a_punta_con_la_aprobacion_de_juanse(self):
        r = self.correr("libros")
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual(self.aprobador.pedidas, ["Aprobar el libro"])
        pasos = [p for (p, _, _) in self.ejecutor.llamadas]
        self.assertEqual(pasos, ["encargo", "curaduria", "plano", "redaccion", "edicion", "cumplimiento", "paquete"])
        self.assertTrue((self.raiz / "crudas" / "marketing-digital" / "libros" / "m1.jsonl").exists())

    def test_si_cumplimiento_culpa_al_plano_vuelve_al_arquitecto(self):
        malo = Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": "arquitecto-libros"}])
        r = self.correr("libros", {("cumplimiento", 1): malo})
        self.assertEqual(r.estado, "aprobada")
        pasos = [p for (p, _, _) in self.ejecutor.llamadas]
        self.assertEqual(pasos.count("plano"), 2)
        self.assertEqual(pasos.count("cumplimiento"), 2)
        self.assertEqual(pasos.count("curaduria"), 1)

    def test_videos_no_publica_si_juanse_no_aprueba(self):
        r = self.correr("videos", aprueba=False)
        self.assertEqual(r.estado, "rechazada")
        pasos = [p for (p, _, _) in self.ejecutor.llamadas]
        self.assertNotIn("publicacion", pasos)
        self.assertNotIn("analisis", pasos)
        self.assertEqual(pasos[-1], "revision-video")

    def test_un_guion_que_no_se_corrige_en_tres_vueltas_escala(self):
        malo = Resultado(tokens_entrada=100, tokens_salida=100, hallazgos=[{"gravedad": "bloquea", "responsable": "guionista"}])
        r = self.correr("videos", {("revision-guion", i): malo for i in (1, 2, 3, 4)})
        self.assertEqual(r.estado, "escalada")
        self.assertEqual(self.aprobador.pedidas, [])


class RevisoresEnParalelo(unittest.TestCase):
    """Dos revisores que corren al mismo tiempo (como el Tester y el Revisor de Frontend y Backend)."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "agentes")
        corrige = {"max": 3, "vuelve": {"redactor-encargo": "hacer"}, "por_defecto": "hacer"}
        self.grafo = {"id": "prueba-paralelo", "piso": "recepcion-triaje", "vueltas_maximas": 3, "pasos": [
            {"id": "hacer", "agente": "redactor-encargo"},
            {"id": "rev1", "agente": "analista-repositorio", "grupo_paralelo": "rev", "corrige": corrige},
            {"id": "rev2", "agente": "revisor-ruta", "grupo_paralelo": "rev", "corrige": corrige},
            {"id": "aprobacion", "aprobacion": "Aprobar"}]}

    def correr(self, guion, corrida="p1"):
        self.ejecutor = EjecutorSimulado(guion)
        self.trazas = Trazas.de_grafo(self.grafo, corrida, self.raiz)
        self.aprobador = AprobadorFijo(True)
        r = Motor(self.grafo, self.perfiles, self.ejecutor, self.trazas, self.aprobador).correr()
        return r, [p for (p, _, _) in self.ejecutor.llamadas]

    def test_si_los_dos_revisores_bloquean_se_atienden_los_dos_en_una_sola_vuelta(self):
        guion = {("rev1", 1): BLOQUEA("redactor-encargo"), ("rev2", 1): BLOQUEA("redactor-encargo")}
        r, pasos = self.correr(guion)
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual(r.vueltas, 1)  # una sola vuelta, no una por revisor
        self.assertEqual(pasos.count("hacer"), 2)  # el responsable trabaja una vez más, no dos
        self.assertEqual((pasos.count("rev1"), pasos.count("rev2")), (2, 2))  # y los dos revisores vuelven a revisar
        ev = [e for e in leer("p1", self.raiz) if e["tipo"] == "correccion"]
        self.assertEqual(len(ev), 1)
        self.assertEqual(ev[0]["paso"], "rev1+rev2")

    def test_si_solo_bloquea_el_segundo_tambien_vuelve_a_correr_el_primero(self):
        r, pasos = self.correr({("rev2", 1): BLOQUEA("redactor-encargo")})
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual((pasos.count("rev1"), pasos.count("rev2")), (2, 2))  # el primero había dado el visto bueno antes de la corrección

    def test_el_hallazgo_del_segundo_revisor_ya_no_se_pierde(self):
        # antes de la corrección, el motor se detenía en el primero y el segundo nunca llegaba a corregirse
        guion = {("rev1", 1): BLOQUEA("redactor-encargo"), ("rev2", 1): BLOQUEA("redactor-encargo"), ("rev2", 2): BLOQUEA("redactor-encargo")}
        r, pasos = self.correr(guion)
        self.assertEqual(r.vueltas, 2)  # el bloqueo que quedaba del segundo se atendió en su propia vuelta
        self.assertEqual(r.estado, "aprobada")

    def test_tres_vueltas_se_aceptan_y_a_la_cuarta_escala(self):
        guion = {(rev, i): BLOQUEA("redactor-encargo") for rev in ("rev1", "rev2") for i in (1, 2, 3, 4)}
        r, _ = self.correr(guion)
        self.assertEqual(r.estado, "escalada")
        self.assertEqual(r.vueltas, 4)
        self.assertEqual(self.aprobador.pedidas, [])


class FlujoNormal(Base):
    def test_recepcion_completa_sin_fallas(self):
        r = self.motor().correr("repo")
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual(r.vueltas, 0)
        self.assertEqual(self.aprobador.pedidas, ["Aprobar la ficha de ruta"])
        pasos = [p for (p, _, _) in self.ejecutor.llamadas]
        self.assertEqual(sorted(pasos[1:3]), ["analisis", "encargo"])  # el paralelo corre junto
        self.assertEqual(pasos[0], "entrada")
        self.assertEqual(pasos[-1], "revision")

    def test_la_traza_queda_completa_y_de_solo_lectura(self):
        self.motor().correr("repo")
        ev = leer("c1", self.raiz)
        tipos = [e["tipo"] for e in ev]
        self.assertEqual(tipos[0], "corrida_iniciada")
        self.assertEqual(tipos[-1], "corrida_terminada")
        self.assertEqual([e["seq"] for e in ev], list(range(1, len(ev) + 1)))
        with self.assertRaises(TrazaCerrada):
            self.trazas.emitir("otro")
        ruta = self.raiz / "crudas" / "recepcion-triaje" / "principal" / "c1.jsonl"
        self.assertFalse(os.stat(ruta).st_mode & stat.S_IWRITE)

    def test_rechazar_la_ficha_vuelve_a_armar_la_ruta_y_al_cuarto_rechazo_escala(self):
        # A82: rechazar la ficha no mata la corrida; vuelve a `ruta` (hasta 3 veces) y al cuarto rechazo escala a Juanse
        r = self.motor(aprueba=False).correr()
        self.assertEqual(r.estado, "escalada")
        pasos = [p for (p, _, _) in self.ejecutor.llamadas]
        self.assertEqual((pasos.count("ruta"), pasos.count("entrada")), (4, 1))


class Correcciones(Base):
    def test_una_vuelta_de_correccion_vuelve_solo_al_responsable(self):
        r = self.motor({("revision", 1): BLOQUEA("lider-recepcion")}).correr()
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual(r.vueltas, 1)
        pasos = [p for (p, _, _) in self.ejecutor.llamadas]
        self.assertEqual(pasos.count("programacion"), 2)
        self.assertEqual(pasos.count("revision"), 2)
        self.assertEqual(pasos.count("analisis"), 1)  # lo que no falló no se repite
        self.assertEqual(pasos.count("encargo"), 1)

    def test_si_el_responsable_es_el_redactor_vuelve_al_encargo_por_piso(self):
        self.motor({("revision", 1): BLOQUEA("redactor-encargo")}).correr()
        pasos = [p for (p, _, _) in self.ejecutor.llamadas]
        self.assertEqual(pasos.count("encargo-por-piso"), 2)   # A82: corrige «Por piso», no el borrador
        self.assertEqual(pasos.count("encargo"), 1)
        self.assertEqual(pasos.count("programacion"), 1)

    def test_tres_vueltas_se_aceptan_y_a_la_cuarta_escala(self):
        guion3 = {("revision", i): BLOQUEA("lider-recepcion") for i in (1, 2, 3)}
        self.assertEqual(self.motor(guion3, corrida="a").correr().estado, "aprobada")  # 3 vueltas bloquean y la 4.ª revisión pasa
        guion4 = {("revision", i): BLOQUEA("lider-recepcion") for i in (1, 2, 3, 4)}
        r = self.motor(guion4, corrida="b").correr()
        self.assertEqual(r.estado, "escalada")
        self.assertEqual(r.vueltas, 4)
        self.assertEqual(self.aprobador.pedidas, [])  # nunca llegó a pedir aprobación

    def test_el_grafo_no_acepta_mas_de_tres_vueltas(self):
        self.grafo["pasos"][-2]["corrige"]["max"] = 5
        with self.assertRaises(GrafoInvalido):
            validar_grafo(self.grafo, self.perfiles)


class TopesYPausa(Base):
    def test_tope_por_llamada(self):
        gordo = Resultado(tokens_entrada=30_000, tokens_salida=20_000)
        r = self.motor({("entrada", 1): gordo}).correr()
        self.assertEqual(r.estado, "tope")
        self.assertIn("tope_excedido", [e["tipo"] for e in leer("c1", self.raiz)])

    def test_tope_por_trabajo(self):
        r = self.motor(presupuesto=Presupuesto(tope_trabajo=2_500)).correr()
        self.assertEqual(r.estado, "tope")

    def test_formula_del_tope_por_trabajo(self):
        self.assertEqual(tope_por_trabajo(4), 400_000)  # Recepción
        self.assertEqual(tope_por_trabajo(7), 520_000)  # Frontend
        self.assertEqual(tope_por_trabajo(8), 560_000)  # Backend
        self.assertEqual(tope_por_trabajo(5), 440_000)  # Datos
        with self.assertRaises(TopeExcedido):
            Presupuesto(100).registrar("x", 200, 40_000)

    def test_el_interruptor_de_pausa_frena_la_corrida(self):
        pausa = self.raiz / "PAUSA"
        pausa.write_text("", encoding="utf-8")
        r = self.motor(pausa=pausa).correr()
        self.assertEqual(r.estado, "pausada")
        self.assertEqual(self.ejecutor.llamadas, [])


class AprobacionPrevia(Base):
    def test_aprobacion_antes_de_un_paso_es_obligatoria(self):
        self.grafo["pasos"][5]["aprobacion_antes"] = "Aprobar migración"
        m = self.motor(aprueba=False)
        self.assertEqual(m.correr().estado, "rechazada")
        self.assertNotIn("programacion", [p for (p, _, _) in self.ejecutor.llamadas])


class OrdenDeLasTrazas(Base):
    def test_cada_traza_va_a_su_oficina_y_orquestacion(self):
        self.motor(corrida="a1").correr()
        self.assertTrue((self.raiz / "crudas" / "recepcion-triaje" / "principal" / "a1.jsonl").exists())
        self.assertEqual([p.name for p in (self.raiz / "crudas").iterdir()], ["recepcion-triaje"])  # nada suelto en la raíz
        Trazas("b1", "datos-sql", "datos-sql/etl-calidad", self.raiz).cerrar()
        self.assertTrue((self.raiz / "crudas" / "datos-sql" / "etl-calidad" / "b1.jsonl").exists())
        Trazas("b2", "backend-apis", "backend-apis", self.raiz).cerrar()
        self.assertTrue((self.raiz / "crudas" / "backend-apis" / "principal" / "b2.jsonl").exists())

    def test_la_misma_corrida_no_puede_estar_en_dos_oficinas(self):
        Trazas("dup", "frontend-ux", "frontend-ux", self.raiz).cerrar()
        with self.assertRaises(FileExistsError):
            Trazas("dup", "backend-apis", "backend-apis", self.raiz)

    def test_la_traza_debe_ser_de_la_oficina_del_grafo(self):
        ajena = Trazas("mal", "frontend-ux", "frontend-ux", self.raiz)
        self.addCleanup(ajena.cerrar)
        with self.assertRaises(ValueError):
            Motor(self.grafo, self.perfiles, EjecutorSimulado(), ajena, AprobadorFijo(True))

    def test_los_nombres_de_carpeta_son_seguros(self):
        for piso, orq in [("../x", "x"), ("x", "x/../y"), ("", "x"), ("a b", "a b")]:
            with self.assertRaises(ValueError):
                Trazas("ok", piso, orq, self.raiz)

    def test_el_trabajo_y_las_anotaciones_siguen_el_mismo_orden(self):
        self.motor(corrida="a2").correr()
        anotar("a2", 1, "bien", "ok", self.raiz)
        base = self.raiz / "trabajo" / "recepcion-triaje" / "principal"
        self.assertTrue((base / "a2.jsonl").exists())
        self.assertTrue((base / "a2.anotaciones.jsonl").exists())


class TrazasSeguras(unittest.TestCase):
    def test_tapa_secretos_conocidos(self):
        t = tapar_secretos("usa sk-abcdefghijklmnop12345 y password=hunter2 y token: abc123 y ghp_" + "a" * 30)
        for malo in ("sk-abcdefghijklmnop12345", "hunter2", "abc123", "ghp_aaaa"):
            self.assertNotIn(malo, t)
        self.assertIn("[SECRETO]", t)

    def test_el_resumen_se_corta_y_las_crudas_no_se_sobrescriben(self):
        with tempfile.TemporaryDirectory() as d:
            t = Trazas("x1", "oficina", "oficina", Path(d))
            e = t.emitir("prueba", resumen="a" * 1000)
            t.cerrar()
            self.assertEqual(len(e["resumen"]), 280)
            with self.assertRaises(FileExistsError):
                Trazas("x1", "oficina", "oficina", Path(d))
            with self.assertRaises(ValueError):
                Trazas("../malo", "oficina", "oficina", Path(d))

    def test_anotar_crea_la_capa_de_trabajo_sin_tocar_la_cruda(self):
        with tempfile.TemporaryDirectory() as d:
            raiz = Path(d)
            t = Trazas("x2", "oficina", "oficina", raiz)
            t.emitir("paso_terminado", agente="a")
            t.cerrar()
            antes = (raiz / "crudas" / "oficina" / "principal" / "x2.jsonl").read_text(encoding="utf-8")
            nota = anotar("x2", 1, "mal", "se equivocó de piso, password=abc", raiz)
            self.assertNotIn("abc", nota["motivo"])
            self.assertEqual(antes, (raiz / "crudas" / "oficina" / "principal" / "x2.jsonl").read_text(encoding="utf-8"))
            self.assertTrue((raiz / "trabajo" / "oficina" / "principal" / "x2.anotaciones.jsonl").exists())
            with self.assertRaises(ValueError):
                anotar("x2", 99, "bien", "no existe", raiz)


class PuertasYPasosEspeciales(unittest.TestCase):
    """Rechazo que reabre el trabajo, puerta de preguntas y pasos opcionales (Frontend, Backend y Datos)."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "recepcion-triaje" / "agentes")

    def correr(self, pasos, guion=None, respuestas=True, corrida="e1"):
        grafo = {"id": "prueba-especial", "piso": "recepcion-triaje", "vueltas_maximas": 3, "pasos": pasos}
        self.ejecutor = EjecutorSimulado(guion or {})
        self.aprobador = AprobadorFijo(respuestas)
        r = Motor(grafo, self.perfiles, self.ejecutor, Trazas.de_grafo(grafo, corrida, self.raiz), self.aprobador).correr()
        return r, [p for (p, _, _) in self.ejecutor.llamadas]

    def test_el_rechazo_reabre_desde_el_plan_y_cuenta_como_vuelta(self):
        pasos = [{"id": "plan", "agente": "lider-recepcion"}, {"id": "hacer", "agente": "redactor-encargo"},
                 {"id": "aprobacion", "aprobacion": "Aprobar", "si_rechaza": {"vuelve": "plan", "max": 3}}]
        r, llamadas = self.correr(pasos, respuestas=[False, True])
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual(r.vueltas, 1)
        self.assertEqual(llamadas, ["plan", "hacer", "plan", "hacer"])
        self.assertEqual([e["tipo"] for e in leer("e1", self.raiz) if e["tipo"] == "rechazo_reabre"], ["rechazo_reabre"])

    def test_a_la_cuarta_vez_que_rechaza_escala(self):
        pasos = [{"id": "plan", "agente": "lider-recepcion"},
                 {"id": "aprobacion", "aprobacion": "Aprobar", "si_rechaza": {"vuelve": "plan"}}]
        r, llamadas = self.correr(pasos, respuestas=[False, False, False, False, True])
        self.assertEqual(r.estado, "escalada")
        self.assertEqual(r.vueltas, 4)
        self.assertEqual(llamadas.count("plan"), 4)

    def test_sin_si_rechaza_el_rechazo_termina_la_corrida(self):
        pasos = [{"id": "plan", "agente": "lider-recepcion"}, {"id": "aprobacion", "aprobacion": "Aprobar"}]
        r, _ = self.correr(pasos, respuestas=False)
        self.assertEqual(r.estado, "rechazada")

    def test_la_puerta_de_preguntas_solo_se_detiene_si_hay_preguntas(self):
        pasos = [{"id": "plan", "agente": "lider-recepcion"}, {"id": "preguntas", "aprobacion": "Responder", "si_preguntas": True},
                 {"id": "hacer", "agente": "redactor-encargo"}]
        r, _ = self.correr(pasos)
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual(self.aprobador.pedidas, [])  # sin dudas no molesta a Juanse
        self.assertIn("puerta_omitida", [e["tipo"] for e in leer("e1", self.raiz)])
        con_dudas = {("plan", 1): Resultado(tokens_entrada=50, tokens_salida=50, preguntas=["¿Qué base de datos usan?"])}
        r, _ = self.correr(pasos, guion=con_dudas, corrida="e2")
        self.assertEqual(self.aprobador.pedidas, ["Responder"])

    def test_las_preguntas_se_vacian_despues_de_responderlas(self):
        pasos = [{"id": "plan", "agente": "lider-recepcion"}, {"id": "p1", "aprobacion": "Responder 1", "si_preguntas": True},
                 {"id": "p2", "aprobacion": "Responder 2", "si_preguntas": True}]
        guion = {("plan", 1): Resultado(tokens_entrada=50, tokens_salida=50, preguntas=["x"])}
        self.correr(pasos, guion=guion)
        self.assertEqual(self.aprobador.pedidas, ["Responder 1"])

    def test_el_paso_opcional_solo_corre_si_el_lider_lo_activa(self):
        pasos = [{"id": "plan", "agente": "lider-recepcion"}, {"id": "extra", "agente": "redactor-encargo", "opcional": True},
                 {"id": "cierre", "agente": "lider-recepcion"}]
        _, llamadas = self.correr(pasos)
        self.assertEqual(llamadas, ["plan", "cierre"])
        activa = {("plan", 1): Resultado(tokens_entrada=50, tokens_salida=50, activar=["extra"])}
        _, llamadas = self.correr(pasos, guion=activa, corrida="e2")
        self.assertEqual(llamadas, ["plan", "extra", "cierre"])

    def test_repite_desde_destino_reabre_todo_lo_que_sigue_incluida_la_puerta(self):
        corrige = {"max": 3, "vuelve": {"lider-recepcion": "diseno"}, "por_defecto": "diseno", "repite_desde_destino": True}
        pasos = [{"id": "diseno", "agente": "lider-recepcion"}, {"id": "copia", "agente": "redactor-encargo"},
                 {"id": "rev", "agente": "revisor-ruta", "corrige": corrige}, {"id": "puerta", "aprobacion": "Aprobar migrar"}]
        r, llamadas = self.correr(pasos, guion={("rev", 1): BLOQUEA("lider-recepcion")}, respuestas=[True, True])
        self.assertEqual(r.estado, "aprobada")
        self.assertEqual(llamadas, ["diseno", "copia", "rev", "diseno", "copia", "rev"])  # sin la marca, la copia no se repetiría
        self.assertEqual(self.aprobador.pedidas, ["Aprobar migrar"])  # y la puerta se pide una sola vez, al final

    def test_el_opcional_no_activado_no_pide_su_aprobacion_previa(self):
        pasos = [{"id": "plan", "agente": "lider-recepcion"},
                 {"id": "auto", "agente": "redactor-encargo", "opcional": True, "aprobacion_antes": "Aprobar automatizar"}]
        self.correr(pasos)
        self.assertEqual(self.aprobador.pedidas, [])
        activa = {("plan", 1): Resultado(tokens_entrada=50, tokens_salida=50, activar=["auto"])}
        _, llamadas = self.correr(pasos, guion=activa, corrida="e2")
        self.assertEqual(self.aprobador.pedidas, ["Aprobar automatizar"])
        self.assertEqual(llamadas, ["plan", "auto"])

    def test_una_correccion_hacia_un_opcional_no_activado_lo_activa(self):
        corrige = {"max": 3, "vuelve": {"redactor-encargo": "extra"}, "por_defecto": "extra"}
        pasos = [{"id": "plan", "agente": "lider-recepcion"}, {"id": "extra", "agente": "redactor-encargo", "opcional": True},
                 {"id": "rev", "agente": "revisor-ruta", "corrige": corrige}]
        r, llamadas = self.correr(pasos, guion={("rev", 1): BLOQUEA("redactor-encargo")})
        self.assertEqual(llamadas, ["plan", "rev", "extra", "rev"])  # el revisor pidió su trabajo: ya no se omite
        self.assertEqual(r.estado, "aprobada")

    def test_el_motor_no_corre_sin_trazas(self):
        pasos = [{"id": "plan", "agente": "lider-recepcion"}]
        grafo = {"id": "prueba-especial", "piso": "recepcion-triaje", "vueltas_maximas": 3, "pasos": pasos}
        with self.assertRaises(ValueError):
            Motor(grafo, self.perfiles, EjecutorSimulado({}), None, AprobadorFijo(True))
        with self.assertRaises(TypeError):
            Motor(grafo, self.perfiles, EjecutorSimulado({}), aprobador=AprobadorFijo(True))  # ni siquiera sin pasar el argumento

    def test_un_grafo_con_rechazo_hacia_adelante_es_invalido(self):
        pasos = [{"id": "aprobacion", "aprobacion": "A", "si_rechaza": {"vuelve": "plan"}}, {"id": "plan", "agente": "lider-recepcion"}]
        with self.assertRaises(GrafoInvalido):
            validar_grafo({"id": "x", "piso": "recepcion-triaje", "pasos": pasos}, self.perfiles)

    def test_las_marcas_solo_van_donde_corresponde(self):
        malos = [[{"id": "a", "agente": "lider-recepcion", "si_preguntas": True}],
                 [{"id": "a", "aprobacion": "A", "opcional": True}],
                 [{"id": "a", "agente": "lider-recepcion", "si_rechaza": {"vuelve": "a"}}]]
        for pasos in malos:
            with self.assertRaises(GrafoInvalido):
                validar_grafo({"id": "x", "piso": "recepcion-triaje", "pasos": pasos}, self.perfiles)


class EjecutorReal(Base):
    """Lo que el motor hace con lo que trae un ejecutor real: eventos propios y fallos."""

    def test_los_eventos_del_ejecutor_quedan_en_la_traza_con_su_paso_y_agente(self):
        evento = {"tipo": "herramienta_negada", "herramienta": "Edit", "objetivo": "x.py", "resumen": "fuera de rutas"}
        m = self.motor({("analisis", 1): Resultado(tokens_entrada=10, tokens_salida=10, eventos=[evento])})
        m.correr()
        negados = [e for e in leer("c1", self.raiz) if e["tipo"] == "herramienta_negada"]
        self.assertEqual(len(negados), 1)
        self.assertEqual((negados[0]["paso"], negados[0]["herramienta"]), ("analisis", "Edit"))
        self.assertIn("agente", negados[0])

    def test_un_fallo_del_ejecutor_termina_la_corrida_como_fallida_y_no_se_inventa_nada(self):
        class Roto(EjecutorSimulado):
            def ejecutar(self, perfil, paso, intento):
                if paso["id"] == "analisis":
                    raise EjecutorFallo("Claude Code salió con código 1")
                return super().ejecutar(perfil, paso, intento)
        m = self.motor()
        m.ejecutor = Roto()
        res = m.correr()
        self.assertEqual(res.estado, "fallida")
        tipos = [e["tipo"] for e in leer("c1", self.raiz)]
        self.assertIn("paso_fallido", tipos)
        self.assertEqual(tipos[-1], "corrida_terminada")


class Pendientes(unittest.TestCase):
    """Lo que un agente pregunta o necesita después de la puerta de preguntas no frena la corrida ni se pierde:
    llega a Juanse junto con la aprobación final."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.raiz = Path(self.tmp.name)
        self.grafo = cargar_grafo(RAIZ_CLAUDE / "arnes" / "grafo" / "ai-engineering.json")
        self.perfiles = cargar_perfiles(RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes")
        self.opcionales = [p["id"] for p in self.grafo["pasos"] if p.get("opcional")]
        self.carpeta = self.raiz / "solicitudes"

    def correr(self, guion, aprueba=True, ejecutor=None):
        guion = {("plan", 1): Resultado(tokens_entrada=10, tokens_salida=10, activar=self.opcionales), **guion}
        self.vistas = []
        vistas = self.vistas

        class Capturador(AprobadorFijo):
            def pedir(self, etiqueta, detalle=""):
                vistas.append((etiqueta, detalle))
                return super().pedir(etiqueta, detalle)
        ejecutor = ejecutor(guion) if ejecutor else EjecutorSimulado(guion)
        self.trazas = Trazas.de_grafo(self.grafo, "p1", self.raiz)
        m = Motor(self.grafo, self.perfiles, ejecutor, self.trazas, Capturador(aprueba), carpeta_solicitudes=self.carpeta)
        return m.correr(), m

    def tipos(self):
        return [e["tipo"] for e in leer("p1", self.raiz)]

    def test_una_pregunta_tardia_no_se_pierde_llega_en_la_aprobacion_final(self):
        res, m = self.correr({("memoria-rag", 1): Resultado(preguntas=["¿Qué documentos entran al corpus?"])})
        self.assertEqual(res.estado, "aprobada")                                # no frenó la corrida
        etiqueta, detalle = self.vistas[-1]
        self.assertIn("Aprobar el trabajo", etiqueta)
        self.assertIn("¿Qué documentos entran al corpus?", detalle)
        self.assertIn("sin responder", detalle)
        self.assertIn("preguntas_en_aprobacion", self.tipos())
        self.assertEqual(m._preguntas, [])

    def test_una_pregunta_de_antes_de_la_puerta_se_responde_en_la_puerta_y_no_se_repite(self):
        res, m = self.correr({("preguntas", 1): Resultado(preguntas=["¿Qué piso construimos?"])})
        self.assertEqual(res.estado, "aprobada")
        self.assertIn("¿Qué piso construimos?", self.vistas[0][1])
        self.assertNotIn("¿Qué piso construimos?", self.vistas[-1][1])
        self.assertNotIn("preguntas_en_aprobacion", self.tipos())

    def test_las_solicitudes_llegan_a_la_aprobacion_final_con_la_parte_que_quedo_sin_hacer_y_se_guardan(self):
        sol = {"tipo": "paquete", "pedido": "lodash", "origen": "guardia", "motivo": "pide aprobación",
               "parte_pendiente": "formatear los ejemplos de las fichas", "para_que": "ordenar ejemplos"}
        res, m = self.correr({("prompts", 1): Resultado(solicitudes=[sol])})
        self.assertEqual(res.estado, "aprobada")                                # no frenó la corrida
        detalle = self.vistas[-1][1]
        self.assertIn("lodash", detalle)
        self.assertIn("ingeniero-prompts (paso prompts)", detalle)               # el motor completa quién y en qué paso
        self.assertIn("formatear los ejemplos de las fichas", detalle)
        archivo = self.carpeta / "paquete-lodash.md"
        self.assertTrue(archivo.is_file())
        self.assertIn("formatear los ejemplos de las fichas", archivo.read_text(encoding="utf-8"))
        tipos = self.tipos()
        self.assertIn("solicitudes_en_aprobacion", tipos)
        self.assertIn("solicitudes_registradas", tipos)

    def test_las_solicitudes_se_guardan_aunque_la_corrida_termine_sin_aprobarse(self):
        sol = {"tipo": "comando", "pedido": "npm run lint", "origen": "guardia"}
        res, _ = self.correr({("evaluacion", 1): Resultado(solicitudes=[sol])}, aprueba=False)
        self.assertEqual(res.estado, "escalada")                                # Juanse rechazó 3 veces
        self.assertTrue((self.carpeta / "comando-npm-run-lint.md").is_file())

    def test_si_la_corrida_se_corta_las_preguntas_que_nadie_vio_quedan_anotadas_en_la_traza(self):
        class Roto(EjecutorSimulado):
            def ejecutar(self, perfil, paso, intento):
                if paso["id"] == "linea-base":
                    raise EjecutorFallo("Claude Code salió con código 1")
                return super().ejecutar(perfil, paso, intento)
        res, _ = self.correr({("diseno", 1): Resultado(preguntas=["¿Qué framework usamos?"])}, ejecutor=Roto)
        self.assertEqual(res.estado, "fallida")
        ev = [e for e in leer("p1", self.raiz) if e["tipo"] == "preguntas_sin_mostrar"]
        self.assertEqual(len(ev), 1)
        self.assertEqual(ev[0]["cantidad"], 1)
        self.assertNotIn("framework", str(ev[0]))                                # las trazas llevan cantidades, no contenido

    def test_la_ficha_del_lider_junta_las_preguntas_de_todo_el_piso_en_una_ronda(self):
        ficha = (RAIZ_CLAUDE / "departamentos" / "ai-engineering" / "agentes" / "lider-ai-engineering.md").read_text(encoding="utf-8")
        for marca in ("alcance del encargo", "modelos, proveedores o herramientas", "framework o patrón", "presupuesto de costo",
                      "herramientas o servidores", "corpus nuevo", "evento despierta", "trazas de un repositorio externo",
                      "casos de prueba", "datos pueden salir", "una sola ronda"):
            self.assertIn(marca, ficha, marca)


if __name__ == "__main__":
    unittest.main()
