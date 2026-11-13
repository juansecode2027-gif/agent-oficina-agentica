"""Control de alucinaciones en el ejecutor (A7): las fuentes que cita un agente se verifican en código y los revisores reciben el resultado. Con un Claude Code de mentira."""
import json
import sys
import unittest
from pathlib import Path

SDK = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SDK))
sys.path.insert(0, str(SDK.parent / "arnes" / "motor"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import ejecutor_claude_code as ecc  # noqa: E402
from test_ejecutor_claude_code import Base, ClaudeCodeFalso, salida  # noqa: E402

IDS_EVALUACION = [f"E{i}" for i in range(1, 10)]
CONSTRUCTOR = "ingeniero-memoria-rag"


class Fuentes(Base):
    def construir(self, ej, fuentes, intento=1):
        falso = ClaudeCodeFalso(salida({"resumen": "mejoré el RAG", "fuentes": fuentes}))
        ej.runner = falso
        return ej.ejecutar(self.perfiles[CONSTRUCTOR], self.paso("memoria-rag"), intento)

    def evaluar(self, ej):
        falso = ClaudeCodeFalso(salida({"resumen": "revisé", "criterios": [{"id": i, "cumple": True} for i in IDS_EVALUACION]}))
        ej.runner = falso
        res = ej.ejecutar(self.perfiles["evaluador-ia"], self.paso("evaluacion"), 1)
        return falso, res, next(e for e in res.eventos if e["tipo"] == "calificacion_rubrica")

    def test_una_fuente_verdadera_se_verifica_y_el_evento_lleva_solo_cantidades(self):
        ej = self.ejecutor(ClaudeCodeFalso())
        res = self.construir(ej, [{"afirmacion": "El RAG tiene un indexador", "tipo": "archivo", "referencia": "3-claude/rag/indexador.py"}])
        ev = next(e for e in res.eventos if e["tipo"] == "fuentes_verificadas")
        self.assertEqual({k: v for k, v in ev.items() if k != "tipo"}, {"total": 1, "verificadas": 1, "falsas": 0, "sin_comprobar": 0, "indices_falsos": []})
        self.assertNotIn("indexador", json.dumps(ev))                     # nada del texto va a la traza

    def test_una_fuente_inventada_se_marca_falsa_y_el_detalle_queda_en_la_carpeta_del_agente(self):
        ej = self.ejecutor(ClaudeCodeFalso())
        res = self.construir(ej, [{"afirmacion": "Existe el modulo magico", "tipo": "archivo", "referencia": "3-claude/rag/magico.py"},
                                  {"afirmacion": "El indexador existe", "tipo": "archivo", "referencia": "3-claude/rag/indexador.py"}])
        ev = next(e for e in res.eventos if e["tipo"] == "fuentes_verificadas")
        self.assertEqual((ev["total"], ev["verificadas"], ev["falsas"], ev["indices_falsos"]), (2, 1, 1, [0]))
        detalle = json.loads((self.docs / CONSTRUCTOR / "verificacion-fuentes-memoria-rag-1.json").read_text(encoding="utf-8"))
        self.assertEqual((detalle[0]["ok"], detalle[0]["afirmacion"]), (False, "Existe el modulo magico"))

    def test_sin_fuentes_no_hay_evento(self):
        res = self.ejecutor(ClaudeCodeFalso(salida({"resumen": "hice algo"}))).ejecutar(self.perfiles[CONSTRUCTOR], self.paso("memoria-rag"), 1)
        self.assertFalse([e for e in res.eventos if e["tipo"] == "fuentes_verificadas"])

    def test_el_revisor_recibe_la_afirmacion_falsa_y_se_la_devuelve_a_su_autor(self):
        ej = self.ejecutor(ClaudeCodeFalso())
        self.construir(ej, [{"afirmacion": "Existe el modulo magico", "tipo": "archivo", "referencia": "3-claude/rag/magico.py"}])
        falso, res, cal = self.evaluar(ej)
        self.assertIn("E9:bloquea", cal["no_cumplen"])
        self.assertIn("E9", cal["por_codigo"])
        h = next(h for h in res.hallazgos if h["descripcion"].startswith("[código] E9"))
        self.assertEqual((h["gravedad"], h["responsable"]), ("bloquea", CONSTRUCTOR))        # vuelve al que afirmó, no a un genérico
        self.assertIn("magico.py", h["descripcion"])
        self.assertIn("E9: NO CUMPLE", falso.llamadas[0][1]["input"])

    def test_cuando_el_autor_corrige_lo_falso_de_antes_ya_no_cuenta(self):
        ej = self.ejecutor(ClaudeCodeFalso())
        self.construir(ej, [{"afirmacion": "Existe el modulo magico", "tipo": "archivo", "referencia": "3-claude/rag/magico.py"}])
        self.construir(ej, [{"afirmacion": "El indexador existe", "tipo": "archivo", "referencia": "3-claude/rag/indexador.py"}], intento=2)
        _, res, cal = self.evaluar(ej)
        self.assertIn("E9", cal["cumplen"])
        self.assertFalse([h for h in res.hallazgos if "E9" in h["descripcion"]])

    def test_si_nadie_cito_fuentes_el_codigo_no_lo_da_por_bueno(self):
        _, _, cal = self.evaluar(self.ejecutor(ClaudeCodeFalso()))
        self.assertIn("E9", cal["sin_comprobar_por_codigo"])
        self.assertNotIn("E9", cal["por_codigo"])

    def test_si_dos_agentes_inventan_los_dos_reciben_su_hallazgo(self):
        ej = self.ejecutor(ClaudeCodeFalso())
        self.construir(ej, [{"afirmacion": "uno", "tipo": "archivo", "referencia": "no/uno.py"}])
        ej.runner = ClaudeCodeFalso(salida({"resumen": "x", "fuentes": [{"afirmacion": "dos", "tipo": "archivo", "referencia": "no/dos.py"}]}))
        ej.ejecutar(self.perfiles["ingeniero-prompts"], self.paso("prompts"), 1)
        _, res, _ = self.evaluar(ej)
        self.assertEqual(sorted(h["responsable"] for h in res.hallazgos if "E9" in h["descripcion"]), ["ingeniero-memoria-rag", "ingeniero-prompts"])

    def test_la_instruccion_de_citar_y_el_campo_fuentes_viajan_en_cada_paso(self):
        falso = ClaudeCodeFalso()
        self.ejecutor(falso).ejecutar(self.perfiles[CONSTRUCTOR], self.paso("memoria-rag"), 1)
        argv = falso.llamadas[0][0]
        sistema = argv[argv.index("--append-system-prompt") + 1]
        self.assertIn("Solo afirmas lo que puedes citar", sistema)
        self.assertIn("«no sé»", sistema)
        esquema = json.loads(argv[argv.index("--json-schema") + 1])
        self.assertEqual(esquema["properties"]["fuentes"]["items"]["properties"]["tipo"]["enum"], ["archivo", "cifra", "decision", "cita"])
        self.assertNotIn("fuentes", esquema["required"])             # opcional: citar es un deber de la instrucción, no del formato

    def test_una_fuente_mal_formada_no_rompe_el_paso(self):
        ej = self.ejecutor(ClaudeCodeFalso())
        res = self.construir(ej, ["texto suelto", {"tipo": "magia", "referencia": "x", "afirmacion": "y"}])
        ev = next(e for e in res.eventos if e["tipo"] == "fuentes_verificadas")
        self.assertEqual((ev["total"], ev["falsas"]), (2, 2))


if __name__ == "__main__":
    unittest.main()
