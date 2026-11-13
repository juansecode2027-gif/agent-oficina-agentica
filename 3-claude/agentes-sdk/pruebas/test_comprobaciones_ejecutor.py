"""El ejecutor deja que el código decida los criterios de código y que el juez califique el resto (A54). Con un Claude Code de mentira."""
import json
import sys
import unittest
from pathlib import Path

SDK = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SDK))
sys.path.insert(0, str(SDK.parent / "arnes" / "motor"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from test_ejecutor_claude_code import Base, ClaudeCodeFalso, salida  # noqa: E402

SECRETO = "sk-ant-api03-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
IDS_SEGURIDAD = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "C1", "C2", "C3"]


class CodigoYJuez(Base):
    def revisar(self, criterios, *, agente="revisor-seguridad-costos-ia", paso="seguridad-costos", pruebas=None, enfoque=None):
        falso = ClaudeCodeFalso(salida({"resumen": "revisé", "criterios": criterios}))
        res = self.ejecutor(falso, pruebas=pruebas, enfoque=enfoque).ejecutar(self.perfiles[agente], self.paso(paso), 1)
        cal = next(e for e in res.eventos if e["tipo"] == "calificacion_rubrica")
        return falso, res, cal

    def todos_cumplen(self, ids):
        return [{"id": i, "cumple": True} for i in ids]

    def test_un_secreto_lo_encuentra_el_codigo_aunque_el_juez_diga_que_cumple(self):
        (self.copia.ruta / "3-claude" / "rag").mkdir(parents=True, exist_ok=True)
        (self.copia.ruta / "3-claude" / "rag" / "config.py").write_text(f'CLAVE = "{SECRETO}"\n', encoding="utf-8")
        falso, res, cal = self.revisar(self.todos_cumplen(IDS_SEGURIDAD))
        self.assertIn("S3:bloquea", cal["no_cumplen"])                      # mandó el código, no el «cumple» del juez
        self.assertIn("S3", cal["por_codigo"])
        h = next(h for h in res.hallazgos if h["descripcion"].startswith("[código] S3"))
        self.assertEqual((h["gravedad"], h["responsable"]), ("bloquea", "arquitecto-soluciones-ia"))      # la rúbrica dice «El autor del cambio»: sin id, va al diseño (su regla)
        self.assertIn("3-claude/rag/config.py", h["descripcion"])
        self.assertNotIn(SECRETO, h["descripcion"])
        self.assertNotIn(SECRETO, json.dumps(res.eventos))
        self.assertGreaterEqual(cal["bloquean"], 1)

    def test_el_juez_recibe_lo_que_decidio_el_codigo_y_lo_que_no_se_pudo_comprobar(self):
        falso, _, cal = self.revisar(self.todos_cumplen(IDS_SEGURIDAD))
        entrada = falso.llamadas[0][1]["input"]
        self.assertIn("Criterios que ya comprobó el código", entrada)
        self.assertIn("S3: CUMPLE", entrada)
        self.assertIn("S5: CUMPLE", entrada)
        self.assertIn("NO se pudieron comprobar", entrada)
        self.assertIn("C1:", entrada.split("NO se pudieron comprobar")[1])    # este repo de prueba no tiene los archivos de topes
        self.assertEqual(cal["sin_comprobar_por_codigo"], ["C1"])
        self.assertIn("C1", cal["cumplen"])                                    # ese lo calificó el juez

    def test_si_el_juez_repite_un_criterio_de_codigo_se_descarta_su_version(self):
        crit = self.todos_cumplen(IDS_SEGURIDAD) + [{"id": "S3", "cumple": False, "gravedad": "bloquea"}]
        _, _, cal = self.revisar(crit)
        self.assertIn("S3", cal["cumplen"])                                    # el código dijo cumple (no hay secretos); el juez no pesa
        self.assertEqual(cal["bloquean"], 0)

    def test_la_evidencia_del_codigo_queda_en_la_carpeta_del_agente(self):
        self.revisar(self.todos_cumplen(IDS_SEGURIDAD))
        f = self.docs / "revisor-seguridad-costos-ia" / "comprobaciones-seguridad-costos-1.json"
        datos = json.loads(f.read_text(encoding="utf-8"))
        self.assertEqual(set(datos), {"S3", "S5", "C1"})
        self.assertTrue(datos["S3"]["cumple"])
        self.assertIsNone(datos["C1"]["cumple"])

    def test_las_pruebas_las_corre_el_codigo_cuando_hay_quien_las_corra(self):
        llamadas = []

        def pruebas(ruta):
            llamadas.append(Path(ruta))
            return {"ok": False, "detalle": "fallan: motor"}
        _, res, cal = self.revisar(self.todos_cumplen([f"E{i}" for i in range(1, 9)]), agente="evaluador-ia", paso="evaluacion", pruebas=pruebas)
        self.assertEqual(llamadas, [self.copia.ruta])
        self.assertIn("E3:bloquea", cal["no_cumplen"])
        self.assertTrue(any(h["descripcion"] == "[código] E3: fallan: motor" for h in res.hallazgos))

    def test_sin_quien_corra_las_pruebas_las_califica_el_juez_y_se_dice(self):
        falso, _, cal = self.revisar(self.todos_cumplen([f"E{i}" for i in range(1, 9)]), agente="evaluador-ia", paso="evaluacion")
        self.assertIn("E3", cal["sin_comprobar_por_codigo"])
        self.assertIn("E3", cal["cumplen"])
        self.assertIn("NO se pudieron comprobar", falso.llamadas[0][1]["input"])

    def test_con_enfoque_los_basicos_de_codigo_tambien_los_decide_el_codigo(self):
        ids = ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "T1", "T2", "T3", "T4", "T5", "T6"]
        _, _, cal = self.revisar(self.todos_cumplen(ids), agente="evaluador-ia", paso="evaluacion", enfoque="tokens",
                                 pruebas=lambda ruta: {"ok": True, "detalle": "4 de 4 grupos en verde"})
        self.assertEqual(set(cal["por_codigo"]), {"B2"})                        # B3, B5 y B7 esperan a que trabaje alguien; T* son del juez
        self.assertEqual(set(cal["sin_comprobar_por_codigo"]), {"B3", "B5", "B7"})

    def test_un_paso_que_no_revisa_no_corre_comprobaciones(self):
        falso = ClaudeCodeFalso()
        res = self.ejecutor(falso).ejecutar(self.perfiles["arquitecto-soluciones-ia"], self.paso("diseno"), 1)
        self.assertNotIn("Criterios que ya comprobó", falso.llamadas[0][1]["input"])
        self.assertFalse([e for e in res.eventos if e["tipo"] == "calificacion_rubrica"])


if __name__ == "__main__":
    unittest.main()
