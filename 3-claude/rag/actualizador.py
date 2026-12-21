"""Mantiene al día el índice del RAG sin que nadie tenga que acordarse de reindexar.

Lo usa `servidor.py` (el buscador local). Cada cierto tiempo compara los documentos del corpus con las huellas del
índice, sin cargar ningún modelo. Si hay diferencias, rehace lo que cambió SOBRE UNA COPIA del índice y, solo si
sale bien, la cambia por la anterior: las búsquedas siguen funcionando mientras tanto y un fallo no daña nada.

    python -I 3-claude/rag/actualizador.py biblioteca-oficina            # dice qué está pendiente (solo lee)
    python -I 3-claude/rag/actualizador.py biblioteca-oficina --ahora    # actualiza si hay algo pendiente

Todo es local y no gasta tokens. La indexación la hace `indexador.py` en un proceso aparte (deja su traza, A37).
Un corpus que nunca se ha indexado no se construye solo: la primera vez tarda y se lanza a mano.
"""
from __future__ import annotations

import argparse
import hashlib
import os
import sqlite3
import subprocess
import sys
import threading
import time
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from indexador import DB_RAG, RAIZ_REPO, VERSION_TROCEADOR, archivos_del_corpus, cargar_corpus  # noqa: E402

INTERVALO = 600        # segundos entre revisiones
TOPE_INDEXAR = 3600    # segundos máximos de una indexación


class Ocupado(RuntimeError):
    """Otro proceso ya está actualizando este índice."""


def _leer(db: Path, consulta: str, args: tuple) -> list:
    if not db.is_file():
        return []
    c = sqlite3.connect(f"{db.resolve().as_uri()}?mode=ro", uri=True, timeout=10)
    try:
        return c.execute(consulta, args).fetchall()
    except sqlite3.OperationalError:
        return []
    finally:
        c.close()


def fecha_indice(corpus: str, db: Path | str | None = None) -> str | None:
    filas = _leer(Path(db or DB_RAG), "SELECT valor FROM meta WHERE clave=?", (f"indexado:{corpus}",))
    return filas[0][0] if filas else None


def pendientes(corpus: str | dict, db: Path | str | None = None, raiz: Path = RAIZ_REPO) -> dict:
    """Qué documentos difieren del índice. Misma huella que `indexador.indexar`."""
    cp = cargar_corpus(corpus)
    previos = dict(_leer(Path(db or DB_RAG), "SELECT ruta, huella FROM documentos WHERE corpus=?", (cp["id"],)))
    rutas = archivos_del_corpus(cp, raiz)
    nuevos, cambiados = [], []
    for rel in rutas:
        try:
            texto = (Path(raiz) / rel).read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        huella = hashlib.sha256((VERSION_TROCEADOR + texto).encode("utf-8")).hexdigest()
        if rel not in previos:
            nuevos.append(rel)
        elif previos[rel] != huella:
            cambiados.append(rel)
    borrados = sorted(set(previos) - set(rutas))
    return {"nuevos": nuevos, "cambiados": cambiados, "borrados": borrados,
            "total": len(nuevos) + len(cambiados) + len(borrados), "indexados": len(previos)}


class _Candado:
    """Candado de archivo que el sistema suelta solo si el proceso muere."""

    def __init__(self, ruta: Path):
        self.ruta = ruta

    def __enter__(self):
        self.f = open(self.ruta, "a+b")
        try:
            if os.name == "nt":
                import msvcrt
                self.f.seek(0)
                msvcrt.locking(self.f.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(self.f.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            self.f.close()
            raise Ocupado("otro proceso está actualizando el índice") from None
        return self

    def __exit__(self, *exc):
        try:
            if os.name == "nt":
                import msvcrt
                self.f.seek(0)
                msvcrt.locking(self.f.fileno(), msvcrt.LK_UNLCK, 1)
        finally:
            self.f.close()


def _copiar(origen: Path, destino: Path) -> None:
    a, b = sqlite3.connect(origen), sqlite3.connect(destino)
    try:
        a.backup(b)
    finally:
        a.close()
        b.close()


def _reemplazar(nuevo: Path, destino: Path, intentos: int = 40, espera: float = 0.5) -> None:
    """En Windows no se puede reemplazar un archivo mientras alguien lo lee: se reintenta."""
    for i in range(intentos):
        try:
            os.replace(nuevo, destino)
            return
        except PermissionError:
            if i == intentos - 1:
                raise
            time.sleep(espera)


def actualizar(corpus: str, db: Path | str | None = None, correr=None) -> None:
    """Indexa lo que cambió sobre una copia y la pone en lugar del índice. Si falla, el índice anterior queda igual."""
    db = Path(db or DB_RAG)
    copia = db.with_name(f"{db.stem}.actualizando.sqlite")
    with _Candado(db.with_name(f"{db.stem}.actualizando.lock")):
        copia.unlink(missing_ok=True)
        try:
            _copiar(db, copia)
            (correr or _indexar_aparte)(corpus, copia)
            _reemplazar(copia, db)
        finally:
            copia.unlink(missing_ok=True)


def _indexar_aparte(corpus: str, db: Path) -> None:
    r = subprocess.run([sys.executable, "-I", str(AQUI / "indexador.py"), corpus, "--db", str(db)],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=TOPE_INDEXAR)
    if r.returncode != 0:
        ultima = ((r.stderr or r.stdout or "").strip().splitlines() or ["sin detalle"])[-1]
        raise RuntimeError(f"el indexador terminó con código {r.returncode}: {ultima[:200]}")


class Actualizador:
    """Revisa los corpus cada `intervalo` segundos en un hilo aparte y guarda en qué estado está cada índice."""

    def __init__(self, corpus: list[str], db: Path | str | None = None, raiz: Path = RAIZ_REPO, intervalo: float = INTERVALO,
                 actualizar=actualizar, avisar=None):
        self.corpus, self.db, self.raiz, self.intervalo = list(corpus), Path(db or DB_RAG), raiz, intervalo
        self._actualizar = actualizar
        self._avisar = avisar or (lambda texto: print(texto, flush=True))
        self._estado: dict[str, dict] = {}
        self._lock = threading.Lock()
        self._parar = threading.Event()
        self._hilo: threading.Thread | None = None
        self._manual: threading.Thread | None = None

    def estado(self, corpus: str) -> dict:
        with self._lock:
            return dict(self._estado.get(corpus) or {"indexado": fecha_indice(corpus, self.db), "pendientes": None, "actualizando": False, "error": None})

    def estados(self) -> dict[str, dict]:
        return {c: self.estado(c) for c in self.corpus}

    def revisar_ahora(self) -> bool:
        """Revisa ya, sin esperar al ciclo (botón «Reindexar ahora» del dashboard). Corre en un hilo aparte y solo
        rehace lo que cambió; si ya hay una revisión pedida en curso, no lanza otra. Si coincide con el ciclo, el
        candado del índice hace que una de las dos espere su turno (Ocupado). Devuelve si la lanzó."""
        with self._lock:
            if self._manual is not None and self._manual.is_alive():
                return False
            self._manual = threading.Thread(target=self.revisar_una_vez, name="actualizador-rag-ahora", daemon=True)
            self._manual.start()
            return True

    def _poner(self, corpus: str, **cambio) -> None:
        with self._lock:
            base = self._estado.get(corpus) or {"indexado": None, "pendientes": None, "actualizando": False, "error": None}
            self._estado[corpus] = {**base, **cambio}

    def revisar_una_vez(self) -> None:
        for corpus in self.corpus:
            try:
                p = pendientes(corpus, self.db, self.raiz)
                self._poner(corpus, indexado=fecha_indice(corpus, self.db), pendientes=p["total"], error=None)
                if not p["total"] or not p["indexados"]:
                    continue
                self._poner(corpus, actualizando=True)
                self._avisar(f"Índice «{corpus}»: {p['total']} documentos cambiaron; actualizando en segundo plano…")
                try:
                    self._actualizar(corpus, self.db)
                finally:
                    self._poner(corpus, actualizando=False)
                self._poner(corpus, indexado=fecha_indice(corpus, self.db), pendientes=pendientes(corpus, self.db, self.raiz)["total"])
                self._avisar(f"Índice «{corpus}» actualizado.")
            except Ocupado as e:
                self._avisar(f"Índice «{corpus}»: {e}.")
            except Exception as e:  # noqa: BLE001 — un fallo no puede tumbar el buscador
                self._poner(corpus, actualizando=False, error=type(e).__name__)
                self._avisar(f"Índice «{corpus}»: no se pudo actualizar ({e}). Se sigue con el anterior.")

    def iniciar(self) -> None:
        def ciclo():
            while not self._parar.is_set():
                self.revisar_una_vez()
                self._parar.wait(self.intervalo)
        self._hilo = threading.Thread(target=ciclo, name="actualizador-rag", daemon=True)
        self._hilo.start()

    def detener(self) -> None:
        self._parar.set()


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("corpus")
    ap.add_argument("--db")
    ap.add_argument("--ahora", action="store_true", help="actualiza si hay algo pendiente")
    a = ap.parse_args(argv)
    p = pendientes(a.corpus, a.db)
    print(f"Índice de «{a.corpus}»: {fecha_indice(a.corpus, a.db) or 'nunca'} · {len(p['nuevos'])} nuevos, "
          f"{len(p['cambiados'])} cambiados, {len(p['borrados'])} borrados")
    if a.ahora and p["total"]:
        if not p["indexados"]:
            print("Nunca se ha indexado: la primera vez se lanza con indexador.py"); return 1
        actualizar(a.corpus, a.db)
        print("Actualizado.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
