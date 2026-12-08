"""Pruebas del troceado v3: sin anclas ni <br>, solape sin filas de tabla cortadas y secciones cortas juntas."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from indexador import _cola, trocear  # noqa: E402

FICHA = """# Tester

## Qué recibe
- El encargo y la copia de trabajo.

## Qué entrega
- Las pruebas y su reporte.

## Qué no puede hacer
- Aplicar migraciones.

## Cómo trabaja
""" + "\n\n".join(f"Paso {i}: revisa con calma cada caso, anota lo que falla y lo que pasa." for i in range(6))


class Marcas(unittest.TestCase):
    def test_quita_anclas_y_cambia_br(self):
        t = trocear('# T\n\n<a id="s1"></a>\n\n## S\n\n**Dónde:** [Repo] <br>La base vectorial.\n', "t.md")
        texto = " ".join(x["texto"] for x in t)
        self.assertNotIn("<a id", texto)
        self.assertNotIn("<br>", texto)
        self.assertIn("[Repo] · La base vectorial.", texto)

    def test_no_toca_el_codigo(self):
        t = trocear('# T\n\n```html\n<a id="x"></a>\nlinea<br>\n```\n', "t.md")
        self.assertIn('<a id="x"></a>', t[0]["texto"])
        self.assertIn("linea<br>", t[0]["texto"])


class SolapeYTablas(unittest.TestCase):
    def test_no_repite_filas_de_tabla(self):
        self.assertEqual(_cola("Texto.\n\n| a | b |\n|---|---|\n| 1 | una fila muy larga que no cabe entera |", 20), "")
        self.assertEqual(_cola("| a | b |\n| 1 | 2 |\n\nDespués de la tabla viene esta frase.", 200), "Después de la tabla viene esta frase.")

    def test_ningun_trozo_empieza_con_media_fila(self):
        filas = "\n".join(f"| {i} | descripción bastante larga de la fila número {i} para llenar |" for i in range(30))
        texto = "# T\n\n## S\n\nIntro corta.\n\n| N | Qué |\n|---|---|\n" + filas + "\n\nCierre del texto despues de la tabla."
        for x in trocear(texto, "t.md", 400, solape=100):
            for ln in x["texto"].split("\n"):
                if "|" in ln:
                    self.assertTrue(ln.startswith("|") and ln.endswith("|"), ln)


class SeccionesCortas(unittest.TestCase):
    def test_sin_minimo_cada_seccion_sale_sola(self):
        t = trocear(FICHA, "f.md", 900)
        self.assertIn("- Aplicar migraciones.", [x["texto"] for x in t])

    def test_con_minimo_las_cortas_se_juntan_con_su_subtitulo(self):
        t = trocear(FICHA, "f.md", 900, minimo=150)
        self.assertTrue(all(len(x["texto"]) >= 60 for x in t), [x["texto"] for x in t])
        junto = next(x for x in t if "Aplicar migraciones" in x["texto"])
        self.assertIn("**Qué recibe**", junto["texto"])
        self.assertIn("**Qué no puede hacer**", junto["texto"])
        self.assertEqual(junto["seccion"], "Tester")
        self.assertEqual(sum(x["texto"].count("Paso 3:") for x in t), 1)

    def test_la_ultima_corta_no_se_pierde(self):
        t = trocear("# T\n\n## Larga\n\n" + "palabra " * 100 + "\n\n## Fin\nTexto aparte.\n", "t.md", 900, minimo=150)
        self.assertTrue(any("Texto aparte." in x["texto"] for x in t))


if __name__ == "__main__":
    unittest.main()
