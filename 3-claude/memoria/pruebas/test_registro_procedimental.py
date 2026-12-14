"""Pruebas del registro de la memoria procedimental (carpetas temporales, sin gastar tokens)."""
import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

REAL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REAL / "memoria" / "procedimental"))

import registro as R  # noqa: E402

FICHA = "---\nid: analista-ia\nnombre: A\nrol: solo-lectura\nmodelo: sonnet\nversion: 0.2.1\nestado: borrador\n---\n# A\n"
RUBRICA = "---\nid: evaluacion\nversion: 1.0.0\nestado: borrador\n---\n# R\n"


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.rc = Path(self.tmp.name) / "3-claude"
        d = self.rc / "departamentos" / "piso-x"
        (d / "agentes").mkdir(parents=True)
        (d / "rubricas").mkdir()
        (d / "agentes" / "analista-ia.md").write_text(FICHA, encoding="utf-8")
        (d / "rubricas" / "evaluacion.md").write_text(RUBRICA, encoding="utf-8")
        (d / "rubricas" / "LEEME.md").write_text("# sin encabezado\n", encoding="utf-8")
        (self.rc / "departamentos" / "_plantilla" / "agentes").mkdir(parents=True)
        (self.rc / "departamentos" / "_plantilla" / "agentes" / "x.md").write_text(FICHA, encoding="utf-8")
        (self.rc / "arnes" / "grafo").mkdir(parents=True)
        (self.rc / "arnes" / "grafo" / "piso-x.json").write_text(json.dumps({"id": "piso-x", "piso": "piso-x", "version": "0.1.0", "version_arnes": "1.1", "pasos": []}, indent=2), encoding="utf-8")
        self.vig = Path(self.tmp.name) / "vigente.json"
        self.git("init", "-q", "-b", "main")
        for clave, valor in (("user.name", "prueba"), ("user.email", "prueba@ejemplo.invalid"), ("core.autocrlf", "false"), ("core.hooksPath", "sin-ganchos")):
            self.git("config", clave, valor)
        self.commit()

    def git(self, *args):
        return subprocess.run(["git", "-C", self.tmp.name, *args], check=True, capture_output=True).stdout.decode("utf-8")

    def commit(self):
        self.git("add", "-A", "--", "3-claude")
        self.git("commit", "-q", "--allow-empty", "-m", "estado")

    def escribir(self, ruta, texto, commit=True):
        f = self.rc / ruta
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(texto, encoding="utf-8")
        if commit:
            self.commit()

    def aprobar(self, **kw):
        if "claves" not in kw:
            kw.setdefault("piso", "piso-x")
        return R.aprobar(kw.pop("claves", None), "Juanse", raiz_claude=self.rc, ruta=self.vig, hoy=date(2026, 11, 20), **kw)

    def faltan(self):
        return {x["clave"]: x for x in R.pendientes(raiz_claude=self.rc, ruta=self.vig)}


class Inventario(Base):
    def test_encuentra_fichas_rubricas_y_grafos_y_deja_fuera_plantilla_y_leeme(self):
        inv = R.inventario(self.rc)
        self.assertEqual(sorted(inv), ["ficha:piso-x/analista-ia", "grafo:piso-x/piso-x", "rubrica:piso-x/evaluacion"])
        self.assertEqual((inv["ficha:piso-x/analista-ia"]["version"], inv["grafo:piso-x/piso-x"]["version"]), ("0.2.1", "0.1.0"))

    def test_el_hash_de_la_rubrica_es_el_mismo_que_anota_la_traza(self):
        esperado = hashlib.sha256(RUBRICA.encode("utf-8")).hexdigest()[:12]   # así lo calcula ejecutor_claude_code
        self.assertEqual(R.inventario(self.rc)["rubrica:piso-x/evaluacion"]["sha"], esperado)

    def test_el_inventario_real_del_proyecto_se_puede_leer(self):
        inv = R.inventario(REAL)
        self.assertTrue(any(k.startswith("ficha:ai-engineering/") for k in inv))
        self.assertIn("rubrica:ai-engineering/evaluacion", inv)


class Aprobacion(Base):
    def test_sin_registro_nada_esta_aprobado(self):
        est = R.estado(R.inventario(self.rc), R.cargar_vigente(self.vig))
        self.assertEqual(set(est.values()), {"sin aprobar"})

    def test_aprobar_una_cosa_deja_solo_esa_vigente_y_anota_quien_y_cuando(self):
        self.assertEqual(self.aprobar(claves=["ficha:piso-x/analista-ia"]), ["ficha:piso-x/analista-ia"])
        vig = R.cargar_vigente(self.vig)
        self.assertEqual((vig["ficha:piso-x/analista-ia"]["aprobado_por"], vig["ficha:piso-x/analista-ia"]["fecha"]), ("Juanse", "2026-11-20"))
        est = R.estado(R.inventario(self.rc), vig)
        self.assertEqual(est["ficha:piso-x/analista-ia"], "vigente")
        self.assertEqual(est["rubrica:piso-x/evaluacion"], "sin aprobar")

    def test_si_el_texto_cambia_despues_de_aprobar_aparece_como_cambiado(self):
        self.aprobar()
        self.escribir("departamentos/piso-x/agentes/analista-ia.md", FICHA + "una línea más\n")
        est = R.estado(R.inventario(self.rc), R.cargar_vigente(self.vig))
        self.assertEqual(est["ficha:piso-x/analista-ia"], "cambiado")
        self.assertEqual(est["rubrica:piso-x/evaluacion"], "vigente")

    def test_lo_que_se_borra_sale_retirado_y_se_retira_uno_por_uno(self):
        self.aprobar()
        (self.rc / "departamentos/piso-x/rubricas/evaluacion.md").unlink()
        self.assertEqual(R.estado(R.inventario(self.rc), R.cargar_vigente(self.vig))["rubrica:piso-x/evaluacion"], "retirado")
        self.assertEqual(self.aprobar(), [])                                     # retirar no va en bloque
        self.aprobar(claves=["rubrica:piso-x/evaluacion"])
        self.assertNotIn("rubrica:piso-x/evaluacion", R.cargar_vigente(self.vig))
        retirada = R.cargar_registro(self.vig)["retirados"]["rubrica:piso-x/evaluacion"]
        self.assertEqual((retirada["retirado_por"], len(retirada["historial"])), ("Juanse", 1))   # el historial no se pierde

    def test_exige_quien_aprueba_y_rechaza_claves_que_no_existen(self):
        with self.assertRaises(ValueError):
            R.aprobar(["ficha:piso-x/analista-ia"], "  ", raiz_claude=self.rc, ruta=self.vig)
        with self.assertRaises(KeyError):
            self.aprobar(claves=["ficha:piso-x/fantasma"])
        self.assertFalse(self.vig.exists())      # un intento fallido no deja nada escrito

    def test_aprobar_no_edita_las_fichas(self):
        antes = (self.rc / "departamentos/piso-x/agentes/analista-ia.md").read_bytes()
        self.aprobar()
        self.assertEqual((self.rc / "departamentos/piso-x/agentes/analista-ia.md").read_bytes(), antes)


class UsoDeLaCorrida(Base):
    RESUMEN = {"pasos": [{"agente": "analista-ia", "ficha": {"version": "0.2.1", "estado": "borrador"}},
                         {"agente": "evaluador-ia", "rubrica": {"nombre": "evaluacion", "version": "1.0.0", "sha": None}}]}

    def resumen(self):
        r = json.loads(json.dumps(self.RESUMEN))
        r["pasos"][1]["rubrica"]["sha"] = R.inventario(self.rc)["rubrica:piso-x/evaluacion"]["sha"]
        return r

    def test_sin_aprobar_la_corrida_no_cuenta_como_aprobada(self):
        u = R.uso_de_la_corrida(self.resumen(), {})
        self.assertEqual((u["fichas"], u["rubricas"], u["todo_aprobado"]), ({"analista-ia": "sin aprobar"}, {"evaluacion": "sin aprobar"}, False))

    def test_con_todo_aprobado_la_corrida_usa_lo_vigente(self):
        self.aprobar()
        self.assertTrue(R.uso_de_la_corrida(self.resumen(), R.cargar_vigente(self.vig))["todo_aprobado"])

    def test_una_ficha_con_otra_version_se_marca(self):
        self.aprobar()
        r = self.resumen()
        r["pasos"][0]["ficha"]["version"] = "0.1.0"
        u = R.uso_de_la_corrida(r, R.cargar_vigente(self.vig))
        self.assertEqual(u["fichas"]["analista-ia"], "otra versión")
        self.assertFalse(u["todo_aprobado"])


class RubricasPorEnfoque(Base):
    def setUp(self):
        super().setUp()
        d = self.rc / "departamentos" / "piso-x" / "rubricas" / "enfoques" / "tokens"
        d.mkdir(parents=True)
        (d / "evaluacion.md").write_text("---\nid: tokens--evaluacion\nenfoque: tokens\nversion: 2.0.0\nestado: borrador\n---\n# R2\n", encoding="utf-8")
        (d.parent / "LEEME.md").write_text("# sin encabezado\n", encoding="utf-8")
        self.commit()

    def test_la_rubrica_del_enfoque_entra_al_inventario_con_su_nombre_y_sin_pisar_la_base(self):
        inv = R.inventario(self.rc)
        self.assertIn("rubrica:piso-x/tokens/evaluacion", inv)
        self.assertIn("rubrica:piso-x/evaluacion", inv)
        self.assertEqual((inv["rubrica:piso-x/tokens/evaluacion"]["version"], inv["rubrica:piso-x/evaluacion"]["version"]), ("2.0.0", "1.0.0"))
        self.assertNotIn("rubrica:piso-x/LEEME", inv)

    def test_la_corrida_cruza_cada_rubrica_por_su_nombre_exacto(self):
        self.aprobar(claves=["rubrica:piso-x/tokens/evaluacion"])
        vig = R.cargar_vigente(self.vig)
        sha = R.inventario(self.rc)["rubrica:piso-x/tokens/evaluacion"]["sha"]
        con_enfoque = {"pasos": [{"agente": "evaluador-ia", "rubrica": {"nombre": "tokens/evaluacion", "version": "2.0.0", "sha": sha}}]}
        base = {"pasos": [{"agente": "evaluador-ia", "rubrica": {"nombre": "evaluacion", "version": "1.0.0", "sha": "x"}}]}
        self.assertEqual(R.uso_de_la_corrida(con_enfoque, vig)["rubricas"], {"tokens/evaluacion": "vigente"})
        self.assertEqual(R.uso_de_la_corrida(base, vig)["rubricas"], {"evaluacion": "sin aprobar"})   # la base no se confunde con la del enfoque


REGLAS = "---\nid: reglas\nversion: 0.1.0\nestado: borrador\n---\n# Reglas del piso X\n\n## Seguridad\n\n1. Nada de secretos.\n"
PERMISOS = {"piso": "piso-x", "version": "0.1.0", "estado": "borrador",
            "agentes": {"analista-ia": {"herramientas": ["leer-archivo", "editar-codigo"], "por_que": "Analiza el encargo.", "rutas": {"incluye": ["src/**"]}}}}
FICHA_ID, RUBRICA_ID = "ficha:piso-x/analista-ia", "rubrica:piso-x/evaluacion"
REGLAS_ID, PERMISOS_ID, GRAFO_ID = "reglas:piso-x/reglas", "permisos:piso-x/permisos", "grafo:piso-x/piso-x"
RUTA_FICHA = "departamentos/piso-x/agentes/analista-ia.md"
RUTA_REGLAS = "departamentos/piso-x/compartidos/reglas.md"
RUTA_PERMISOS = "arnes/permisos-por-rol/piso-x.json"


class PisoCompleto(Base):
    def setUp(self):
        super().setUp()
        self.escribir(RUTA_REGLAS, REGLAS, commit=False)
        self.escribir(RUTA_PERMISOS, json.dumps(PERMISOS, indent=2))

    def ficha(self, version, extra="", modelo="sonnet"):
        texto = FICHA.replace("0.2.1", version).replace("modelo: sonnet", f"modelo: {modelo}") + extra
        self.escribir(RUTA_FICHA, texto)
        return texto


class ReglasYPermisos(PisoCompleto):
    def test_las_reglas_del_piso_y_los_permisos_entran_en_el_registro(self):
        inv = R.inventario(self.rc)
        self.assertEqual((inv[REGLAS_ID]["version"], inv[PERMISOS_ID]["version"]), ("0.1.0", "0.1.0"))

    def test_unas_reglas_sin_numero_no_se_pueden_aprobar(self):
        self.escribir(RUTA_REGLAS, "# Reglas\n")
        self.assertIn("x.y.z", self.faltan()[REGLAS_ID]["error"])
        with self.assertRaisesRegex(ValueError, "x.y.z"):
            self.aprobar(claves=[REGLAS_ID])
        self.assertNotIn(REGLAS_ID, self.aprobar())                    # en bloque se aprueba lo demás y esto queda fuera

    def test_en_el_repositorio_real_estan_los_siete_pisos_y_todo_lleva_numero(self):
        inv = R.inventario(REAL)
        self.assertEqual(sum(1 for v in inv.values() if v["tipo"] == "reglas"), 7)
        self.assertEqual(sum(1 for v in inv.values() if v["tipo"] == "permisos"), 5)   # Marketing y DevOps todavía no tienen
        self.assertEqual(sorted(k for k, v in inv.items() if v["tipo"] == "compartido"), [
            "compartido:backend-apis/frontera-con-datos", "compartido:devops-cloud/montaje-inicial", "compartido:recepcion-triaje/encargo",
            "compartido:recepcion-triaje/ficha-de-ruta", "compartido:recepcion-triaje/pisos-disponibles"])   # sin los marcadores de carpeta vacía
        self.assertEqual(len({v["piso"] for v in inv.values()}), 7)
        self.assertEqual([k for k, v in inv.items() if R.numero(v["version"]) is None], [])


class SubirElNumero(PisoCompleto):
    def test_en_el_repositorio_ningun_texto_aprobado_cambio_sin_subir_su_numero(self):
        """El candado de A91: si esto falla, sube el número del archivo que se nombra (no edites el registro)."""
        malos = [f"{x['clave']}: {x['error']}" for x in R.pendientes() if x["error"]]
        self.assertEqual(malos, [])

    def test_cambiar_un_texto_aprobado_sin_subir_el_numero_es_un_error(self):
        self.aprobar()
        self.ficha("0.2.1", "otra instrucción\n")
        self.assertIn("sin subir el número", self.faltan()[FICHA_ID]["error"])
        with self.assertRaisesRegex(ValueError, "sin subir el número"):
            self.aprobar(claves=[FICHA_ID])

    def test_bajar_el_numero_tambien_es_un_error(self):
        self.aprobar()
        self.ficha("0.1.9", "otra\n")
        self.assertIn("sin subir el número", self.faltan()[FICHA_ID]["error"])

    def test_la_clase_del_cambio_sale_del_numero(self):
        self.assertEqual([R.clase_de_cambio("0.2.1", v) for v in ("0.2.2", "0.3.0", "1.0.0")], ["redacción", "comportamiento", "contrato"])


class EnBloqueOUnoPorUno(PisoCompleto):
    def test_la_primera_aprobacion_del_piso_va_completa_y_en_bloque(self):
        self.assertTrue(all(x["bloque"] for x in self.faltan().values()))
        self.assertEqual(sorted(self.aprobar()), sorted([FICHA_ID, RUBRICA_ID, REGLAS_ID, PERMISOS_ID, GRAFO_ID]))
        self.assertEqual(self.faltan(), {})
        self.assertIn("piso-x", R.cargar_registro(self.vig)["pisos_aprobados"])

    def test_un_arreglo_de_redaccion_va_en_bloque(self):
        self.aprobar()
        self.ficha("0.2.2", "coma\n")
        self.assertEqual(self.aprobar(), [FICHA_ID])

    def test_un_cambio_de_comportamiento_o_de_contrato_no_va_en_bloque(self):
        self.aprobar()
        for version in ("0.3.0", "1.0.0"):
            self.ficha(version, f"cambio {version}\n")
            self.assertEqual(self.aprobar(), [])
        self.assertEqual(self.aprobar(claves=[FICHA_ID]), [FICHA_ID])

    def test_dos_cambios_de_comportamiento_a_la_vez_se_rechazan_sin_escribir_nada(self):
        self.aprobar()
        self.ficha("0.3.0", "a\n")
        self.escribir("departamentos/piso-x/rubricas/evaluacion.md", RUBRICA.replace("1.0.0", "1.1.0"))
        antes = self.vig.read_bytes()
        with self.assertRaisesRegex(ValueError, "uno por uno"):
            self.aprobar(claves=[FICHA_ID, RUBRICA_ID])
        self.assertEqual(self.vig.read_bytes(), antes)

    def test_un_cambio_de_modelo_disfrazado_de_arreglo_va_uno_por_uno(self):
        self.aprobar()
        self.ficha("0.2.2", modelo="opus")
        self.assertFalse(self.faltan()[FICHA_ID]["bloque"])

    def test_los_permisos_siempre_van_uno_por_uno_despues_de_la_primera_vez(self):
        self.aprobar()
        self.escribir(RUTA_PERMISOS, json.dumps({**PERMISOS, "version": "0.1.1"}, indent=2))
        self.assertFalse(self.faltan()[PERMISOS_ID]["bloque"])

    def test_un_agente_nuevo_en_un_piso_ya_aprobado_va_uno_por_uno(self):
        self.aprobar()
        self.escribir("departamentos/piso-x/agentes/nuevo.md", FICHA.replace("analista-ia", "nuevo"))
        self.assertEqual((self.faltan()["ficha:piso-x/nuevo"]["clase"], self.aprobar()), ("nuevo", []))

    def test_claves_o_piso_pero_no_las_dos_ni_ninguna(self):
        for kw in ({"claves": [FICHA_ID], "piso": "piso-x"}, {"piso": None}):
            with self.assertRaises(ValueError):
                self.aprobar(**kw)
        with self.assertRaises(KeyError):
            self.aprobar(piso="piso-fantasma")


class HistorialYPuntoDeGit(PisoCompleto):
    def test_cada_aprobacion_guarda_el_commit_y_se_suma_al_historial(self):
        self.aprobar()
        primero = R.cargar_vigente(self.vig)[FICHA_ID]["commit"]
        self.ficha("0.3.0", "nueva\n")
        self.aprobar(claves=[FICHA_ID], nota="segunda")
        item = R.cargar_vigente(self.vig)[FICHA_ID]
        self.assertEqual([h["version"] for h in item["historial"]], ["0.2.1", "0.3.0"])
        self.assertEqual((item["historial"][0]["commit"], item["version"], item["nota"]), (primero, "0.3.0", "segunda"))
        self.assertEqual(item["commit"], self.git("rev-parse", "HEAD").strip())

    def test_no_se_aprueba_un_texto_que_no_esta_en_un_commit(self):
        self.escribir(RUTA_FICHA, FICHA + "sin guardar\n", commit=False)
        with self.assertRaisesRegex(ValueError, "sin commit"):
            self.aprobar()
        self.assertFalse(self.vig.exists())


class VolverAtras(PisoCompleto):
    def dos_versiones(self):
        self.aprobar()
        self.ficha("0.3.0", "esta empeora\n")
        self.aprobar(claves=[FICHA_ID])

    def volver(self, **kw):
        return R.volver(kw.pop("clave", FICHA_ID), raiz_claude=self.rc, ruta=self.vig, hoy=date(2026, 11, 26), **kw)

    def en_la_rama(self, r):
        return self.git("show", f"{r['rama']}:3-claude/{r['ruta']}")

    def test_recupera_la_version_anterior_en_una_rama_aparte_con_numero_nuevo(self):
        self.dos_versiones()
        antes = ((self.rc / RUTA_FICHA).read_bytes(), self.vig.read_bytes(), self.git("rev-parse", "HEAD"))
        r = self.volver()
        self.assertEqual((r["version"], r["revierte_a"], r["rama"]), ("0.4.0", "0.2.1", "claude/volver-ficha-piso-x-analista-ia-0.4.0"))
        self.assertEqual(self.en_la_rama(r), FICHA.replace("version: 0.2.1\n", "version: 0.4.0\nrevierte_a: 0.2.1\n"))
        self.assertIn("revierte a 0.2.1", self.git("log", "-1", "--format=%s", r["rama"]))
        # no toca la carpeta de trabajo, ni el registro, ni la rama en la que estabas
        self.assertEqual(((self.rc / RUTA_FICHA).read_bytes(), self.vig.read_bytes(), self.git("rev-parse", "HEAD")), antes)
        self.assertEqual(len(self.git("worktree", "list").strip().splitlines()), 1)

    def test_lo_recuperado_se_aprueba_aparte_y_queda_anotado_que_revierte(self):
        self.dos_versiones()
        r = self.volver()
        self.git("merge", "-q", r["rama"])
        self.assertFalse(self.faltan()[FICHA_ID]["bloque"])
        self.aprobar(claves=[FICHA_ID])
        item = R.cargar_vigente(self.vig)[FICHA_ID]
        self.assertEqual((item["version"], item["revierte_a"], len(item["historial"])), ("0.4.0", "0.2.1", 3))

    def test_con_un_cambio_sin_aprobar_vuelve_a_la_ultima_aprobada(self):
        self.dos_versiones()
        self.ficha("0.5.0", "sin aprobar\n")
        r = self.volver()
        self.assertEqual((r["revierte_a"], r["version"]), ("0.3.0", "0.6.0"))

    def test_se_puede_pedir_una_version_concreta(self):
        self.dos_versiones()
        self.assertEqual(self.volver(a="0.2.1")["revierte_a"], "0.2.1")
        with self.assertRaisesRegex(ValueError, "no hay una versión aprobada 9.9.9"):
            self.volver(a="9.9.9")

    def test_los_permisos_vuelven_como_json_valido(self):
        self.aprobar()
        self.escribir(RUTA_PERMISOS, json.dumps({**PERMISOS, "version": "0.2.0", "extra": "más permiso"}, indent=2))
        self.aprobar(claves=[PERMISOS_ID])
        datos = json.loads(self.en_la_rama(self.volver(clave=PERMISOS_ID)))
        self.assertEqual((datos["version"], datos["revierte_a"], "extra" in datos), ("0.3.0", "0.1.0", False))

    def test_una_rubrica_recuperada_lo_anota_en_su_historial(self):
        ruta = "departamentos/piso-x/rubricas/evaluacion.md"
        self.escribir(ruta, RUBRICA + "\n## Historial\n\n- **1.0.0**: primera.\n")
        self.aprobar()
        self.escribir(ruta, RUBRICA.replace("1.0.0", "1.1.0") + "\n## Historial\n\n- **1.1.0**: peor.\n")
        self.aprobar(claves=[RUBRICA_ID])
        texto = self.en_la_rama(self.volver(clave=RUBRICA_ID))
        self.assertIn("- **1.2.0** (2026-11-26): revierte a 1.0.0.", texto)

    def test_sin_una_version_anterior_no_hace_nada(self):
        self.aprobar()
        with self.assertRaisesRegex(ValueError, "anterior"):
            self.volver()
        with self.assertRaises(KeyError):
            R.volver("ficha:piso-x/fantasma", raiz_claude=self.rc, ruta=self.vig)
        self.assertNotIn("volver", self.git("branch", "--list"))


class Resumen(PisoCompleto):
    def resumen(self):
        return R.resumen("piso-x", raiz_claude=self.rc, ruta=self.vig)

    def test_la_primera_vez_muestra_los_agentes_y_aparte_permisos_y_reglas(self):
        texto = self.resumen()
        agentes, aparte = texto.split("## ⚠ Permisos y reglas")
        self.assertIn("| analista-ia | Analiza el encargo. | sonnet | leer-archivo, editar-codigo |", agentes)
        self.assertIn("src/**", aparte)
        self.assertIn("- Seguridad", aparte)
        self.assertNotIn("src/**", agentes)

    def test_despues_de_aprobar_un_cambio_de_permiso_se_ve_como_diferencia(self):
        self.aprobar()
        self.assertIn("Nada pendiente", self.resumen())
        cambiado = json.loads(json.dumps(PERMISOS))
        cambiado["version"] = "0.2.0"
        cambiado["agentes"]["analista-ia"]["rutas"]["incluye"].append("backend/**")
        self.escribir(RUTA_PERMISOS, json.dumps(cambiado, indent=2))
        aparte = self.resumen().split("## ⚠ Permisos y reglas")[1]
        self.assertIn("```diff", aparte)
        self.assertRegex(aparte, r'\n\+\s+"backend/\*\*"')

    def test_el_resumen_no_escribe_nada_y_un_piso_inventado_falla(self):
        self.resumen()
        self.assertFalse(self.vig.exists())
        with self.assertRaises(KeyError):
            R.resumen("piso-fantasma", raiz_claude=self.rc, ruta=self.vig)

    def test_los_seis_pisos_reales_tienen_resumen(self):
        for piso in sorted({v["piso"] for v in R.inventario(REAL).values()}):
            self.assertIn("## ⚠ Permisos y reglas", R.resumen(piso, ruta=self.vig), piso)


if __name__ == "__main__":
    unittest.main()
