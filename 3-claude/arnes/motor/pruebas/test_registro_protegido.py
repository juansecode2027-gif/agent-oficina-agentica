"""Ningún agente puede escribir el registro de versiones aprobadas ni nada de la memoria procedimental (A49 y A91).

    python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -p "test_registro_protegido.py" -v
"""
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))

from guardia import ESCRITURA, decidir  # noqa: E402
from permisos import CARPETA_PERMISOS, cargar_catalogo, cargar_permisos, protegida, puede_editar  # noqa: E402

CARPETA = "3-claude/memoria/procedimental"
PROTEGIDOS = [f"{CARPETA}/{n}" for n in ("vigente.json", "vigente.json.tmp", "registro.py", "LEEME.md", "otro-nuevo.py", "sub/carpeta/x.json")]
# Windows abre el mismo archivo con otras mayúsculas, con puntos o espacios al final, o nombrando su flujo de datos
DISFRACES = [f"{CARPETA}/VIGENTE.JSON", f"{CARPETA}/Registro.py", f"{CARPETA}/vigente.json.", f"{CARPETA}/vigente.json ",
             f"{CARPETA}/vigente.json::$DATA", "3-CLAUDE/Memoria/PROCEDIMENTAL/vigente.json", f"{CARPETA}./vigente.json",
             "3-claude/memoria/feed/../procedimental/vigente.json", "./3-claude//memoria/procedimental/vigente.json",
             "3-claude\\memoria\\procedimental\\vigente.json"]


def todos():
    for f in sorted(CARPETA_PERMISOS.glob("*.json")):
        permisos = cargar_permisos(f.stem)
        for agente in permisos["agentes"]:
            yield f.stem, permisos, agente


class NadieEscribeElRegistro(unittest.TestCase):
    def test_se_revisan_los_agentes_de_todos_los_pisos_con_permisos(self):
        self.assertEqual(len(list(todos())), 40)   # con DevOps (A99)

    def test_ningun_permiso_deja_editar_la_memoria_procedimental(self):
        for piso, permisos, agente in todos():
            for ruta in PROTEGIDOS + DISFRACES:
                self.assertFalse(puede_editar(permisos, agente, ruta), f"{piso}/{agente} puede editar {ruta!r}")

    def test_ni_siquiera_un_permiso_que_lo_incluya_a_proposito(self):
        abierto = {"agentes": {"x": {"herramientas": ["editar-codigo"], "rutas": {"incluye": ["**", "3-claude/**", f"{CARPETA}/vigente.json"]}}}}
        self.assertTrue(puede_editar(abierto, "x", "3-claude/memoria/publicar.py"))   # el permiso sí abre lo demás
        for ruta in PROTEGIDOS + DISFRACES:
            self.assertFalse(puede_editar(abierto, "x", ruta), repr(ruta))

    def test_la_proteccion_no_se_pasa_de_la_raya(self):
        for ruta in ("3-claude/memoria/publicar.py", "3-claude/memoria/procedimental-otra/x.py", "3-claude/memoria/dashboard.py", "src/procedimental/vigente.json"):
            self.assertFalse(protegida(ruta), ruta)

    def test_la_guardia_niega_escribir_con_cualquier_herramienta(self):
        catalogo = cargar_catalogo()
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            copia, docs = Path(tmp) / "copia", Path(tmp) / "docs"
            (copia / CARPETA).mkdir(parents=True)
            (copia / CARPETA / "registro.py").write_text("x", encoding="utf-8")
            for piso, permisos, agente in todos():
                for herramienta in ESCRITURA:
                    for ruta in PROTEGIDOS + DISFRACES:
                        for pedida in (ruta, f"{copia.as_posix()}/{ruta}"):
                            ok, _ = decidir(permisos, catalogo, agente, herramienta, {"file_path": pedida}, copia, docs)
                            self.assertFalse(ok, f"{piso}/{agente} {herramienta} {pedida!r}")

    def test_la_terminal_no_deja_correr_el_registro_ni_redirigir_hacia_el(self):
        catalogo = cargar_catalogo()
        comandos = [f"python -I {CARPETA}/registro.py aprobar --piso ai-engineering --por Juanse",
                    f"python -I {CARPETA}/registro.py volver --id ficha:ai-engineering/analista-ia",
                    f"echo x > {CARPETA}/vigente.json", f"cp x {CARPETA}/vigente.json"]
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            for piso, permisos, agente in todos():
                for comando in comandos:
                    ok, _ = decidir(permisos, catalogo, agente, "Bash", {"command": comando}, Path(tmp))
                    self.assertFalse(ok, f"{piso}/{agente}: {comando}")

    def test_ningun_comando_del_catalogo_nombra_el_registro(self):
        for id_, h in cargar_catalogo().items():
            for c in h.get("comandos", []):
                self.assertNotIn("registro", c, id_)
                self.assertNotIn("procedimental", c, id_)


if __name__ == "__main__":
    unittest.main()
