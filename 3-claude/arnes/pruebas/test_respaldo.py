"""Pruebas del respaldo mensual (carpetas temporales, sin tocar datos reales)."""
import sqlite3
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

ARNES = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ARNES))

import respaldo as R  # noqa: E402


class Respaldo(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(self.tmp.cleanup)
        self.t = Path(self.tmp.name)
        self.rc = self.t / "3-claude"
        (self.rc / "memoria/episodica/crudas").mkdir(parents=True)
        (self.rc / "memoria/episodica/crudas/c1.jsonl").write_text("{}\n", encoding="utf-8")
        (self.rc / "arnes/estado-local/corridas/c1").mkdir(parents=True)
        (self.rc / "arnes/estado-local/corridas/c1/salida.json").write_text('{"a":1}', encoding="utf-8")
        (self.rc / "db").mkdir()
        con = sqlite3.connect(self.rc / "db/oficina.sqlite")
        con.execute("create table t(x)")
        con.execute("insert into t values (7)")
        con.commit()
        con.close()
        self.disco = self.t / "disco"
        self.disco.mkdir()

    def hacer(self):
        return R.respaldar(self.disco, raiz_claude=self.rc, hoy=date(2026, 12, 1))

    def test_copia_lo_local_y_el_manifiesto_lo_verifica(self):
        c = self.hacer()
        self.assertEqual(c.name, "oficina-respaldo-2026-12-01")
        self.assertTrue((c / "episodica/crudas/c1.jsonl").is_file())
        self.assertTrue((c / "estado-local/corridas/c1/salida.json").is_file())
        con = sqlite3.connect(c / "db/oficina.sqlite")
        self.assertEqual(con.execute("select x from t").fetchone(), (7,))
        con.close()
        self.assertTrue(R.verificar(c)["ok"])

    def test_detecta_faltantes_cambios_y_sobrantes(self):
        c = self.hacer()
        (c / "episodica/crudas/c1.jsonl").write_text("otro", encoding="utf-8")
        (c / "estado-local/corridas/c1/salida.json").unlink()
        (c / "extra.txt").write_text("x", encoding="utf-8")
        r = R.verificar(c)
        self.assertFalse(r["ok"])
        self.assertEqual((r["cambiados"], r["faltan"], r["sobran"]),
                         (["episodica/crudas/c1.jsonl"], ["estado-local/corridas/c1/salida.json"], ["extra.txt"]))

    def test_nunca_sobrescribe_un_respaldo_existente(self):
        self.hacer()
        with self.assertRaises(FileExistsError):
            self.hacer()

    def test_respeta_la_raiz_externa_de_las_trazas(self):
        ext = self.t / "externas"
        (ext / "crudas").mkdir(parents=True)
        (ext / "crudas/z.jsonl").write_text("{}", encoding="utf-8")
        c = R.respaldar(self.disco, raiz_claude=self.rc, raiz_episodica=ext, hoy=date(2026, 12, 2))
        self.assertTrue((c / "episodica/crudas/z.jsonl").is_file())
        self.assertFalse((c / "episodica/crudas/c1.jsonl").exists())


if __name__ == "__main__":
    unittest.main()
