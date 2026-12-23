"""Examen automático del RAG (P61): decide cuándo volver a medir el Dashboard 21 y lo hace solo.

Juanse eligió el 2026-12-23 dos disparadores (opciones a + b de P61):

  (a) **Cambió una perilla o el examen:** la configuración del corpus (k, candidatos, reordenador, troceo…) o los archivos
      del golden set ya no son los de la última medición.
  (b) **Medición de seguridad:** la última tiene 30 días o más (indicador 91, examen mensual).

Lo revisa el buscador (`servidor.py`) en un hilo aparte: unos minutos después de arrancar y luego una vez al día mientras
siga abierto. Así no depende del Programador de tareas de Windows ni de GitHub, que no tiene el índice ni la tarjeta gráfica.

- Código determinístico: el examen del buscador es local y **no gasta tokens**. El juez LLM no corre solo: gasta del plan.
- Un cambio de documentos no dispara el examen (pasa varias veces al día); lo cubre la medición de seguridad.
- Si el examen falla, se avisa en la consola y se reintenta al día siguiente; el buscador sigue funcionando.

    python -I 3-claude/rag/examen_automatico.py            # dice si toca medir y por qué
    python -I 3-claude/rag/examen_automatico.py --medir    # mide si toca (con el Python de ~/rag-gpu-venv)
"""
from __future__ import annotations

import argparse
import sys
import threading
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dashboard_rag  # noqa: E402
from indexador import cargar_corpus  # noqa: E402

DIAS_SEGURIDAD = 30
ESPERA_ARRANQUE = 300      # segundos: que la primera búsqueda no compita con el examen
INTERVALO = 24 * 3600      # una revisión al día mientras el buscador siga abierto


def _fecha(texto: str | None) -> datetime | None:
    try:
        return datetime.fromisoformat(str(texto)[:19])
    except (TypeError, ValueError):
        return None


def motivo_para_medir(corpus: str = dashboard_rag.CORPUS, *, ahora: datetime | None = None, historial=None,
                      configuracion: dict | None = None, huella_examen: str | None = "auto") -> str | None:
    """Por qué toca medir ahora, o None si la última medición sigue valiendo."""
    ahora = ahora or datetime.now()
    registros = dashboard_rag.leer_historial(corpus, historial or dashboard_rag.HISTORIAL)
    if not registros:
        return "no hay ninguna medición guardada"
    ultima = registros[-1]
    valores = configuracion if configuracion is not None else dashboard_rag.leer_configuracion(cargar_corpus(corpus))
    if dashboard_rag.huella_de(valores) != ultima.get("huella_configuracion"):
        cambiadas = sorted(k for k in valores if valores.get(k) != (ultima.get("configuracion") or {}).get(k))
        return "cambió una perilla" + (f" ({', '.join(cambiadas)})" if cambiadas else "")
    examen = dashboard_rag.huella_examen(corpus) if huella_examen == "auto" else huella_examen
    if ultima.get("huella_examen") and examen and examen != ultima["huella_examen"]:
        return "cambió el examen (golden set)"
    fecha = _fecha(ultima.get("fecha"))
    if fecha is None or (ahora - fecha).days >= DIAS_SEGURIDAD:
        dias = (ahora - fecha).days if fecha else None
        return f"la última medición tiene {dias} días (medición de seguridad cada {DIAS_SEGURIDAD})" if dias is not None \
            else "la última medición no tiene fecha"
    return None


class ExamenAutomatico:
    """El hilo que revisa y mide. `medir` y `motivo` se pueden reemplazar en las pruebas."""

    def __init__(self, corpus: str = dashboard_rag.CORPUS, db=None, *, espera: float = ESPERA_ARRANQUE,
                 intervalo: float = INTERVALO, motivo=motivo_para_medir, medir=None, avisar=None):
        self.corpus, self.db, self.espera, self.intervalo = corpus, db, espera, intervalo
        self._motivo = motivo
        self._medir = medir or (lambda: dashboard_rag.medir_y_publicar(self.corpus, db=self.db, avisar=self._avisar))
        self._avisar = avisar or (lambda texto: print(texto, flush=True))
        self._parar = threading.Event()
        self._hilo: threading.Thread | None = None
        self.estado: dict = {"ultima_revision": None, "motivo": None, "midiendo": False, "error": None}

    def revisar_una_vez(self) -> bool:
        """Mide si toca. Devuelve si midió."""
        self.estado["ultima_revision"] = datetime.now().isoformat(timespec="seconds")
        try:
            motivo = self._motivo(self.corpus)
        except Exception as e:  # noqa: BLE001 — una revisión fallida no tumba el buscador
            self.estado["error"] = type(e).__name__
            self._avisar(f"Examen automático: no se pudo revisar ({type(e).__name__}).")
            return False
        self.estado["motivo"] = motivo
        if not motivo:
            return False
        self._avisar(f"Examen automático del RAG: {motivo}. Midiendo en segundo plano (sin tokens)…")
        self.estado["midiendo"] = True
        try:
            self._medir()
            self.estado["error"] = None
            self._avisar("Examen automático del RAG: listo; el Dashboard 21 quedó al día.")
            return True
        except Exception as e:  # noqa: BLE001
            self.estado["error"] = type(e).__name__
            self._avisar(f"Examen automático del RAG: falló ({e}). Se reintenta mañana.")
            return False
        finally:
            self.estado["midiendo"] = False

    def iniciar(self) -> None:
        def ciclo():
            if self._parar.wait(self.espera):
                return
            while not self._parar.is_set():
                self.revisar_una_vez()
                self._parar.wait(self.intervalo)
        self._hilo = threading.Thread(target=ciclo, name="examen-automatico-rag", daemon=True)
        self._hilo.start()

    def detener(self) -> None:
        self._parar.set()


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--medir", action="store_true", help="mide ahora si toca")
    a = ap.parse_args(argv)
    motivo = motivo_para_medir()
    print(f"Toca medir: {motivo}." if motivo else "No toca medir: la última medición sigue valiendo.")
    if motivo and a.medir:
        dashboard_rag.medir_y_publicar()
    return 0


if __name__ == "__main__":
    sys.exit(main())
