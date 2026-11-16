"""Estado del sistema en SQLite (un solo archivo local, sin servidor): `3-claude/db/sistema.sqlite`.

Guarda lo que cambia seguido y lo escriben varios procesos a la vez:
  - la cola de repositorios (máximo 3 activos);
  - las aprobaciones pendientes, que se pueden responder desde la oficina, el Centro de operaciones
    o la terminal: gana la primera respuesta y queda registrado desde dónde;
  - un índice de las trazas, para consultar sin leer miles de archivos.

Las TRAZAS en sí siguen siendo archivos JSONL de solo lectura (fuente de verdad). El índice se
puede borrar y reconstruir en cualquier momento desde ellos.

Alcance por piso (decisión P15): una oficina solo ve y responde lo de su piso; el Centro (alcance
None) ve y responde todo. Se aplica aquí, en el origen, no en la pantalla.
"""
from __future__ import annotations

import json
import sqlite3
import threading
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from trazas import RAIZ_CLAUDE, RAIZ_EPISODICA, es_tramo, leer, tapar_secretos

RUTA_DB = RAIZ_CLAUDE / "db" / "sistema.sqlite"
VERSION_ESQUEMA = 1
DESDE = ("terminal", "oficina", "centro")
MAX_DETALLE = 2000

_ESQUEMA = """
CREATE TABLE IF NOT EXISTS cola(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  repo TEXT NOT NULL,
  estado TEXT NOT NULL CHECK(estado IN ('espera','activo','terminado')),
  encolado TEXT NOT NULL, iniciado TEXT, terminado TEXT);
CREATE INDEX IF NOT EXISTS ix_cola_estado ON cola(estado);
CREATE TABLE IF NOT EXISTS aprobaciones(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  corrida TEXT NOT NULL, piso TEXT NOT NULL, etiqueta TEXT NOT NULL, detalle TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente','aprobada','rechazada','vencida')),
  desde TEXT, pedida TEXT NOT NULL, respondida TEXT);
CREATE INDEX IF NOT EXISTS ix_aprob_estado ON aprobaciones(estado, piso);
CREATE TABLE IF NOT EXISTS eventos(
  corrida TEXT NOT NULL, seq INTEGER NOT NULL, ts TEXT NOT NULL, tipo TEXT NOT NULL,
  piso TEXT, orquestacion TEXT, paso TEXT, agente TEXT, modelo TEXT, intento INTEGER, vuelta INTEGER,
  tokens_entrada INTEGER, tokens_salida INTEGER, estado TEXT, aprobada INTEGER, responsables TEXT,
  datos TEXT NOT NULL, PRIMARY KEY(corrida, seq));
CREATE INDEX IF NOT EXISTS ix_eventos_piso ON eventos(piso, tipo);
"""


def _ahora() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


class Estado:
    def __init__(self, ruta: Path | None = None):
        self.ruta = Path(ruta or RUTA_DB)
        self.ruta.parent.mkdir(parents=True, exist_ok=True)
        # isolation_level=None: las transacciones las manejamos nosotros con BEGIN IMMEDIATE
        self._con = sqlite3.connect(self.ruta, timeout=30, isolation_level=None, check_same_thread=False)
        self._con.row_factory = sqlite3.Row
        self._lock = threading.RLock()
        self._con.execute("PRAGMA journal_mode=WAL")
        self._con.execute("PRAGMA synchronous=NORMAL")
        actual = self._con.execute("PRAGMA user_version").fetchone()[0]
        if actual > VERSION_ESQUEMA:
            self._con.close()  # no dejar el archivo bloqueado si no vamos a usarlo
            raise RuntimeError(f"la base tiene el esquema {actual}, más nuevo que el que conoce este código ({VERSION_ESQUEMA})")
        self._con.executescript(_ESQUEMA)
        self._con.execute(f"PRAGMA user_version={VERSION_ESQUEMA}")

    def close(self) -> None:
        with self._lock:
            self._con.close()

    @contextmanager
    def tx(self):
        """Transacción que toma el candado de escritura desde el inicio (atómica entre procesos)."""
        with self._lock:
            self._con.execute("BEGIN IMMEDIATE")
            try:
                yield self._con
            except BaseException:
                self._con.execute("ROLLBACK")
                raise
            else:
                self._con.execute("COMMIT")

    def _filas(self, sql: str, params: tuple = ()) -> list[dict]:
        with self._lock:
            return [dict(r) for r in self._con.execute(sql, params).fetchall()]

    # ---------- aprobaciones ----------
    def pedir_aprobacion(self, corrida: str, piso: str, etiqueta: str, detalle: str = "") -> int:
        with self.tx() as c:
            cur = c.execute(
                "INSERT INTO aprobaciones(corrida,piso,etiqueta,detalle,pedida) VALUES(?,?,?,?,?)",
                (corrida, piso, tapar_secretos(etiqueta)[:200], tapar_secretos(detalle)[:MAX_DETALLE], _ahora()))
            return cur.lastrowid

    def aprobacion(self, id: int) -> dict | None:
        filas = self._filas("SELECT * FROM aprobaciones WHERE id=?", (id,))
        return filas[0] if filas else None

    def pendientes(self, alcance: str | None = None) -> list[dict]:
        """Aprobaciones sin responder. alcance=None es el Centro (todas); un piso es la oficina de ese piso."""
        if alcance is None:
            return self._filas("SELECT * FROM aprobaciones WHERE estado='pendiente' ORDER BY id")
        return self._filas("SELECT * FROM aprobaciones WHERE estado='pendiente' AND piso=? ORDER BY id", (alcance,))

    def responder(self, id: int, aprobada: bool, desde: str, alcance: str | None = None) -> bool:
        """Responde una aprobación. Devuelve True si esta respuesta fue la primera (la que vale).

        - desde: 'terminal', 'oficina' o 'centro'.
        - alcance: None para el Centro y la terminal; el piso de la oficina que responde.
        """
        if desde not in DESDE:
            raise ValueError(f"'desde' debe ser uno de {DESDE}")
        if desde == "oficina" and not alcance:
            raise PermissionError("una respuesta de oficina necesita el piso de esa oficina")
        if desde == "centro" and alcance:
            raise PermissionError("el Centro de operaciones no se limita a un piso")
        with self.tx() as c:
            fila = c.execute("SELECT piso FROM aprobaciones WHERE id=?", (id,)).fetchone()
            if fila is None:
                raise KeyError(f"no existe la aprobación {id}")
            if alcance and fila["piso"] != alcance:
                raise PermissionError(f"la oficina {alcance} no puede responder aprobaciones del piso {fila['piso']}")
            cur = c.execute("UPDATE aprobaciones SET estado=?, desde=?, respondida=? WHERE id=? AND estado='pendiente'",
                            ("aprobada" if aprobada else "rechazada", desde, _ahora(), id))
            return cur.rowcount == 1

    def vencer(self, id: int) -> None:
        with self.tx() as c:
            c.execute("UPDATE aprobaciones SET estado='vencida', respondida=? WHERE id=? AND estado='pendiente'", (_ahora(), id))

    # ---------- índice de trazas ----------
    def indexar(self, corrida: str, raiz: Path | None = None) -> int:
        """Lee la traza cruda y la copia al índice (se puede repetir sin duplicar)."""
        eventos = leer(corrida, raiz or RAIZ_EPISODICA)
        with self.tx() as c:
            c.execute("DELETE FROM eventos WHERE corrida=?", (corrida,))
            for e in eventos:
                c.execute(
                    "INSERT INTO eventos VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                    (e["corrida"], e["seq"], e["ts"], e["tipo"], e.get("piso"), e.get("orquestacion"), e.get("paso"),
                     e.get("agente"), e.get("modelo"), e.get("intento"), e.get("vuelta"), e.get("tokens_entrada"),
                     e.get("tokens_salida"), e.get("estado"),
                     None if "aprobada" not in e else int(bool(e["aprobada"])),
                     json.dumps(e["responsables"], ensure_ascii=False) if "responsables" in e else None,
                     json.dumps(e, ensure_ascii=False)))
        return len(eventos)

    def reconstruir_indice(self, raiz: Path | None = None) -> int:
        """Borra el índice y lo rehace desde todas las trazas crudas."""
        base = Path(raiz or RAIZ_EPISODICA) / "crudas"
        with self.tx() as c:
            c.execute("DELETE FROM eventos")
        # los tramos de una corrida reanudada (`--r1`) no son corridas: entran con la suya
        return sum(self.indexar(f.stem, raiz) for f in sorted(base.rglob("*.jsonl")) if not es_tramo(f.stem))

    # ---------- consultas útiles ----------
    def tokens_por_piso(self) -> list[dict]:
        return self._filas(
            "SELECT piso, SUM(COALESCE(tokens_entrada,0)+COALESCE(tokens_salida,0)) AS tokens, COUNT(DISTINCT corrida) AS corridas "
            "FROM eventos WHERE tipo='paso_terminado' GROUP BY piso ORDER BY tokens DESC")

    def tokens_por_agente(self, piso: str | None = None) -> list[dict]:
        filtro, params = ("AND piso=?", (piso,)) if piso else ("", ())
        return self._filas(
            "SELECT piso, agente, modelo, SUM(COALESCE(tokens_entrada,0)+COALESCE(tokens_salida,0)) AS tokens, COUNT(*) AS llamadas "
            f"FROM eventos WHERE tipo='paso_terminado' {filtro} GROUP BY piso, agente, modelo ORDER BY tokens DESC", params)

    def correcciones_por_responsable(self) -> list[dict]:
        """Quién tuvo que corregir más: cuenta las vueltas de corrección por agente responsable."""
        cuenta: dict[tuple[str, str], int] = {}
        for f in self._filas("SELECT piso, responsables FROM eventos WHERE tipo='correccion' AND responsables IS NOT NULL"):
            for r in json.loads(f["responsables"]):
                cuenta[(f["piso"], r)] = cuenta.get((f["piso"], r), 0) + 1
        return [{"piso": p, "agente": a, "correcciones": n} for (p, a), n in sorted(cuenta.items(), key=lambda x: -x[1])]

    def corridas_por_estado(self) -> list[dict]:
        return self._filas("SELECT piso, estado, COUNT(*) AS corridas FROM eventos WHERE tipo='corrida_terminada' GROUP BY piso, estado ORDER BY piso")
