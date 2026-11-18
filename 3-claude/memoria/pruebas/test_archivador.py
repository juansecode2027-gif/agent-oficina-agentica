"""Pruebas del panel del Archivador General (decisión A34; contrato `2-contrato/archivador.md`). Sin llamar a Claude.

    python -I -m unittest discover -s 3-claude/memoria/pruebas -p "test_archivador.py" -v
"""
import json
import os
import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

REAL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REAL / "memoria"))
sys.path.insert(0, str(REAL / "arnes" / "motor"))

import archivador as A  # noqa: E402
from aprobacion import AprobadorFijo  # noqa: E402
from ejecutor import EjecutorSimulado, Resultado  # noqa: E402
from motor import Motor, cargar_grafo  # noqa: E402
from perfil import cargar_perfiles  # noqa: E402
from trazas import Trazas, leer  # noqa: E402

ESQUEMA = REAL.parent / "2-contrato" / "archivador.schema.json"
VALIDADOR = Path(__file__).resolve().parent / "_validar_esquema.py"
AHORA = datetime(2026, 11, 18, 12, 0, tzinfo=timezone.utc).astimezone()


def ev(corrida, seq, tipo, **campos):
    return {"corrida": corrida, "seq": seq, "ts": f"2026-11-18T16:{seq:02d}:00.000+00:00", "tipo": tipo, **campos}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.corridas = Path(self.tmp.name) / "corridas"
        self.trazas = Path(self.tmp.name) / "trazas"
        self.corridas.mkdir()

    def traza(self, corrida, piso, eventos, orq=None):
        d = self.trazas / "crudas" / piso / (orq or "principal")
        d.mkdir(parents=True, exist_ok=True)
        (d / f"{corrida}.jsonl").write_text("\n".join(json.dumps(e, ensure_ascii=False) for e in eventos) + "\n", encoding="utf-8")

    def doc(self, corrida, agente, nombre, texto="x"):
        f = self.corridas / corrida / "documentos" / agente / nombre
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(texto, encoding="utf-8")
        return f

    def feed(self):
        return A.panel(REAL, self.corridas, self.trazas, ahora=AHORA)

    def corrida_con(self, corrida, piso, terminal, extra=(), entrega=("analista-backend", "diagnostico", "diagnostico.md")):
        agente, paso, doc = entrega
        base = [ev(corrida, 1, "corrida_iniciada", piso=piso, orquestacion=piso),
                ev(corrida, 2, "paso_iniciado", paso=paso, agente=agente),
                ev(corrida, 3, "paso_terminado", paso=paso, agente=agente, documento=doc)]
        self.traza(corrida, piso, base + list(extra) + ([ev(corrida, 90, "corrida_terminada", estado=terminal)] if terminal else []), piso)
        self.doc(corrida, agente, doc)


class Estados(Base):
    def test_cada_estado_final_de_la_traza_pasa_tal_cual(self):
        for i, est in enumerate(["aprobada", "rechazada", "escalada", "tope", "fallida", "pausada"]):
            self.corrida_con(f"c{i}", "backend-apis", est)
        por = {c["id"]: c["estado"] for c in self.feed()["corridas"]}
        self.assertEqual(por, {"c0": "aprobada", "c1": "rechazada", "c2": "escalada", "c3": "tope", "c4": "fallida", "c5": "pausada"})

    def test_un_estado_final_que_el_contrato_no_conoce_se_muestra_como_fallida(self):
        self.corrida_con("c0", "backend-apis", "estado-raro")
        self.assertEqual(self.feed()["corridas"][0]["estado"], "fallida")

    def test_aprobacion_pedida_sin_respuesta_espera_a_juanse_y_trae_la_puerta(self):
        self.corrida_con("c0", "backend-apis", None, [ev("c0", 4, "aprobacion_pedida", etiqueta="Aprobar migraciones")])
        c = self.feed()["corridas"][0]
        self.assertEqual(c["estado"], "espera_aprobacion")
        self.assertEqual(c["accion"], {"tipo": "ir_al_tablero", "corrida": "c0", "etiqueta": "Aprobar migraciones"})

    def test_aprobacion_ya_respondida_deja_la_corrida_en_curso_y_sin_atajo(self):
        self.corrida_con("c0", "backend-apis", None, [ev("c0", 4, "aprobacion_pedida", etiqueta="P"), ev("c0", 5, "aprobacion_respondida", etiqueta="P", aprobada=True)])
        c = self.feed()["corridas"][0]
        self.assertEqual((c["estado"], c["accion"]), ("en_curso", None))

    def test_una_segunda_puerta_pedida_despues_de_responder_la_primera_vuelve_a_esperar(self):
        self.corrida_con("c0", "backend-apis", None, [ev("c0", 4, "aprobacion_pedida", etiqueta="A"), ev("c0", 5, "aprobacion_respondida", etiqueta="A"),
                                                     ev("c0", 6, "aprobacion_pedida", etiqueta="B")])
        c = self.feed()["corridas"][0]
        self.assertEqual((c["estado"], c["accion"]["etiqueta"]), ("espera_aprobacion", "B"))

    def test_sin_traza_el_estado_es_sin_traza_y_se_sigue_listando(self):
        self.doc("huerfana", "agente-x", "algo.md")
        f = self.feed()
        self.assertEqual(f["corridas"][0]["estado"], "sin_traza")
        self.assertEqual(f["archivos"][0]["clase"], "interno")


class Archivos(Base):
    def test_solo_el_documento_que_la_traza_nombra_es_entregable(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        self.doc("c0", "analista-backend", "instrucciones-diagnostico-1.md")
        self.doc("c0", "otro-agente", "diagnostico.md")   # mismo nombre, otro agente: no es el que entregó el paso
        clases = {(a["agente"], a["nombre"]): a["clase"] for a in self.feed()["archivos"]}
        self.assertEqual(clases[("analista-backend", "diagnostico.md")], "entregable")
        self.assertEqual(clases[("analista-backend", "instrucciones-diagnostico-1.md")], "interno")
        self.assertEqual(clases[("otro-agente", "diagnostico.md")], "interno")

    def test_el_entregable_apunta_al_evento_de_la_traza(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        a = next(a for a in self.feed()["archivos"] if a["clase"] == "entregable")
        self.assertEqual((a["paso"], a["traza"]), ("diagnostico", {"corrida": "c0", "seq": 3}))

    def test_devuelto_si_el_paso_se_corrigio(self):
        self.corrida_con("c0", "backend-apis", "aprobada", [ev("c0", 5, "correccion", paso="revision", vuelta=1, responsables=["x"], vuelve_a=["diagnostico"])])
        self.assertTrue(next(a for a in self.feed()["archivos"] if a["clase"] == "entregable")["devuelto"])

    def test_no_devuelto_si_la_correccion_fue_de_otro_paso(self):
        self.corrida_con("c0", "backend-apis", "aprobada", [ev("c0", 5, "correccion", paso="revision", vuelta=1, responsables=["x"], vuelve_a=["contrato"])])
        self.assertFalse(next(a for a in self.feed()["archivos"] if a["clase"] == "entregable")["devuelto"])

    def test_la_ruta_es_relativa_y_con_barras_normales(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        for a in self.feed()["archivos"]:
            self.assertEqual(a["ruta"], f"c0/documentos/{a['agente']}/{a['nombre']}")
            self.assertNotIn("\\", a["ruta"])
            self.assertFalse(Path(a["ruta"]).is_absolute())

    def test_nunca_se_lee_el_contenido_de_un_documento(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        self.doc("c0", "analista-backend", "secreto.md", "CLAVE-SECRETA-123")
        self.assertNotIn("CLAVE-SECRETA-123", json.dumps(self.feed(), ensure_ascii=False))

    def test_el_id_es_estable_entre_publicaciones(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        self.assertEqual([a["id"] for a in self.feed()["archivos"]], [a["id"] for a in self.feed()["archivos"]])

    def test_los_mas_recientes_van_primero(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        viejo = self.doc("c0", "analista-backend", "viejo.md")
        os.utime(viejo, (1_700_000_000, 1_700_000_000))
        nombres = [a["nombre"] for a in self.feed()["archivos"]]
        self.assertEqual(nombres[-1], "viejo.md")

    def test_pasado_el_limite_se_recorta_y_se_avisa(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        for i in range(5):
            self.doc("c0", "analista-backend", f"x{i}.md")
        viejo, A.MAX_ARCHIVOS = A.MAX_ARCHIVOS, 3
        self.addCleanup(setattr, A, "MAX_ARCHIVOS", viejo)
        f = self.feed()
        self.assertTrue(f["truncado"])
        self.assertEqual(len(f["archivos"]), 3)
        self.assertEqual(f["resumen"]["archivos"], 6)   # el resumen cuenta todo, la lista solo los más recientes


class ResumenYArbol(Base):
    def test_resumen_cuenta_lo_que_hay(self):
        self.corrida_con("c0", "backend-apis", None, [ev("c0", 4, "aprobacion_pedida", etiqueta="P")])
        self.corrida_con("c1", "frontend-ux", "escalada", entrega=("tester-frontend", "pruebas", "informe.md"))
        self.doc("c1", "tester-frontend", "salida-pruebas-1.json", "{}")
        r = self.feed()["resumen"]
        self.assertEqual((r["corridas"], r["entregables"], r["internos"], r["esperan_aprobacion"], r["con_problema"]), (2, 2, 1, 1, 1))
        self.assertEqual(r["bytes"], 4)   # "x" + "x" + "{}"

    def test_hoy_cuenta_solo_entregables_de_hoy(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        os.utime(self.corridas / "c0" / "documentos" / "analista-backend" / "diagnostico.md", (1_700_000_000, 1_700_000_000))
        self.assertEqual(self.feed()["resumen"]["hoy"], 0)

    def test_el_edificio_sale_de_la_tabla_de_grupos(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        self.corrida_con("c1", "ai-engineering", "aprobada", entrega=("analista-ia", "escaneo", "escaneo.md"))
        edif = {a["oficina"]: a["edificio"] for a in self.feed()["archivos"]}
        self.assertEqual(edif, {"backend-apis": "full-stack", "ai-engineering": "ai-engineer"})

    def test_una_oficina_que_la_tabla_no_conoce_va_a_sin_grupo_y_no_se_pierde(self):
        self.corrida_con("c0", "piso-nuevo", "aprobada")
        f = self.feed()
        self.assertEqual(f["archivos"][0]["edificio"], "sin-grupo")
        self.assertEqual(f["arbol"][0]["nombre"], "Sin grupo")

    def test_el_nodo_toma_el_color_del_estado_mas_urgente(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        self.corrida_con("c1", "backend-apis", "fallida", entrega=("analista-backend", "otro", "otro.md"))
        self.corrida_con("c2", "backend-apis", None, [ev("c2", 4, "aprobacion_pedida", etiqueta="P")], entrega=("analista-backend", "otro", "otro2.md"))
        edificio = self.feed()["arbol"][0]
        self.assertEqual(edificio["grupo_estado"], "problema")
        self.assertEqual(edificio["archivos"], 3)
        self.assertEqual([h["grupo_estado"] for h in edificio["hijos"][0]["hijos"]], ["bien", "problema", "atencion"])

    def test_el_agente_se_muestra_con_el_nombre_de_su_ficha(self):
        self.corrida_con("c0", "backend-apis", "aprobada")
        ag = {a["id"]: a["nombre"] for a in self.feed()["filtros"]["agentes"]}
        self.assertEqual(ag["analista-backend"], cargar_perfiles(REAL / "departamentos" / "backend-apis" / "agentes")["analista-backend"].nombre)

    def test_sin_corridas_el_panel_sale_vacio_y_valido(self):
        f = self.feed()
        self.assertEqual((f["archivos"], f["corridas"], f["arbol"]), ([], [], []))
        self.assertEqual(f["resumen"]["archivos"], 0)

    def test_una_raiz_que_no_existe_no_rompe(self):
        f = A.panel(REAL, Path(self.tmp.name) / "no-existe", self.trazas, ahora=AHORA)
        self.assertEqual(f["archivos"], [])


class ConElMotorReal(Base):
    """La traza que escribe el motor de verdad (no una armada a mano) se lee bien."""

    def test_una_corrida_simulada_con_una_correccion(self):
        grafo = cargar_grafo(REAL / "arnes" / "grafo" / "recepcion-triaje.json")
        perfiles = cargar_perfiles(REAL / "departamentos" / "recepcion-triaje" / "agentes")
        mala = {("revision", 1): Resultado(tokens_entrada=300, tokens_salida=200, hallazgos=[{"gravedad": "bloquea", "responsable": "lider-recepcion"}])}
        c = Motor(grafo, perfiles, EjecutorSimulado(mala, tokens_por_paso=1500), Trazas.de_grafo(grafo, "sim-001", self.trazas), AprobadorFijo(True)).correr("repo-ficticio")
        for e in leer("sim-001", self.trazas):
            if e["tipo"] == "paso_terminado" and e.get("documento"):
                self.doc("sim-001", e["agente"], e["documento"])
        self.doc("sim-001", "lider-recepcion", "instrucciones-1.md")
        f = self.feed()
        self.assertEqual(f["corridas"][0]["estado"], c.estado)
        self.assertEqual(f["corridas"][0]["oficina"], "recepcion-triaje")
        self.assertEqual(f["archivos"][0]["edificio"], "sede")
        self.assertTrue(any(a["clase"] == "entregable" for a in f["archivos"]))
        self.assertTrue(any(a["clase"] == "interno" for a in f["archivos"]))
        self.assertTrue(all(a["traza"] for a in f["archivos"] if a["clase"] == "entregable"))


@unittest.skipUnless(ESQUEMA.is_file(), "el contrato (2-contrato/archivador.schema.json) todavía no está en esta rama")
class ContraElContrato(Base):
    def validar(self, feed):
        import subprocess
        dato = Path(self.tmp.name) / "feed.json"
        dato.write_text(json.dumps({"version": 1, "generado": "2026-11-18T12:00:00-05:00", **feed}, ensure_ascii=False), encoding="utf-8")
        r = subprocess.run([sys.executable, "-I", str(VALIDADOR), str(ESQUEMA), str(dato)], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_el_panel_con_datos_cumple_el_esquema(self):
        self.corrida_con("c0", "backend-apis", None, [ev("c0", 4, "aprobacion_pedida", etiqueta="P")])
        self.corrida_con("c1", "frontend-ux", "escalada", [ev("c1", 5, "correccion", paso="x", vuelta=1, responsables=[], vuelve_a=["pruebas"])],
                         entrega=("tester-frontend", "pruebas", "informe.md"))
        self.doc("huerfana", "agente-x", "algo.md")
        self.validar(self.feed())

    def test_el_panel_vacio_cumple_el_esquema(self):
        self.validar(self.feed())


if __name__ == "__main__":
    unittest.main()
