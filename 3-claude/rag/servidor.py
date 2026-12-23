"""Buscador local del RAG: una página en el navegador para preguntarle a la documentación de la oficina.

Uso (desde la raíz del repositorio):
    python -I 3-claude/rag/servidor.py                 # abre en http://127.0.0.1:8787 con una clave nueva
    python -I 3-claude/rag/servidor.py --puerto 8790

Imprime un enlace con la clave de esta sesión: solo esa página puede buscar. Ctrl+C lo cierra.
Si existe el entorno de la tarjeta gráfica (`tarjeta.py`), se pasa solo a él para poder reordenar los resultados.
`--sin-tarjeta` lo evita.

Qué hace y qué no:
  - La API SOLO LEE: usa `buscador.buscar()` sobre el índice local (`3-claude/db/rag.sqlite`). No escribe documentos y
    no llama a ningún modelo de lenguaje: cero tokens y nada sale de la máquina.
  - El propio proceso mantiene el índice al día (`actualizador.py`): al arrancar y cada 10 minutos rehace, sobre una
    copia, lo que cambió en los documentos. Ninguna petición puede pedirlo. `--sin-actualizar` lo apaga.
  - Escucha solo en 127.0.0.1. Rechaza otro `Host` (protege contra DNS rebinding), otro `Origin`, peticiones sin
    la clave de la sesión y cuerpos grandes. No manda cabeceras CORS: otra página web no puede leer las respuestas.
  - Cada búsqueda deja su traza (A37) con citas y puntajes, sin el texto de la pregunta, igual que `buscador.py`.
  - La pantalla definitiva la dibuja Gemini en el dashboard; esta página es para probar el puente.
  - Pestaña «RAG Observability» (`observabilidad.py`): uso, 👍 / 👎, revisión por muestreo, fallos y documentos
    vencidos. El texto de una pregunta solo se guarda en disco si es un fallo (👎 o revisión incorrecta).
"""
from __future__ import annotations

import argparse
import hmac
import json
import re
import secrets
import sys
import threading
from datetime import datetime
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import buscador  # noqa: E402
import tarjeta  # noqa: E402
from actualizador import Actualizador  # noqa: E402
from examen_automatico import ExamenAutomatico  # noqa: E402
from dashboard_rag import CORPUS as dashboard_rag_corpus  # noqa: E402
from observabilidad import Observabilidad  # noqa: E402
from indexador import CARPETA_CORPUS, Trazas, cargar_corpus  # noqa: E402
from reordenador import reordenador_por_defecto  # noqa: E402

PAGINA = AQUI / "buscador.html"
# Para el proxy del dashboard (servidor de desarrollo de Vite): puerto y clave de la sesión. Git ignora esta carpeta.
ARCHIVO_SESION = AQUI.parent / "arnes" / "estado-local" / "rag-servidor.json"
MAX_CUERPO = 4096
MAX_PREGUNTA = 500
MAX_K = 10
RUTAS_POST = {"/api/buscar", "/api/redactar", "/api/observabilidad"}
ID_SEGURO = re.compile(r"^[a-z0-9-]{1,40}$")
ID_CORPUS = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")


def redactar_con_claude(pregunta: str, resultados: list[dict]) -> dict:
    """El botón «Redactar respuesta» (decisión A94). El redactor es un agente: vive en `agentes-sdk/` y se
    carga solo cuando alguien lo pide, para que buscar siga sin tocar Claude."""
    sys.path.insert(0, str(AQUI.parent / "agentes-sdk"))
    import redactor_rag
    return redactor_rag.redactar(pregunta, resultados)


def corpus_activos(carpeta: Path = CARPETA_CORPUS) -> list[str]:
    """Los corpus que se pueden consultar: solo los que existen como archivo y están activos."""
    salida = []
    for f in sorted(Path(carpeta).glob("*.json")):
        try:
            if json.loads(f.read_text(encoding="utf-8")).get("activo", True) and ID_CORPUS.match(f.stem):
                salida.append(f.stem)
        except (OSError, ValueError):
            continue
    return salida


class Servidor(HTTPServer):
    """Un servidor de un hilo: atiende una búsqueda a la vez (el modelo de embeddings no se comparte entre hilos)."""

    def __init__(self, puerto: int, *, clave: str | None = None, buscar=buscador.buscar, db=None,
                 corpus: list[str] | None = None, trazas: Trazas | None = None, actualizador: Actualizador | None = None,
                 observabilidad: Observabilidad | None = None, redactar=redactar_con_claude):
        super().__init__(("127.0.0.1", puerto), Manejador)
        self.puerto = self.server_address[1]
        self.clave = clave or secrets.token_urlsafe(32)
        self.buscar, self.db, self.trazas, self.actualizador = buscar, db, trazas, actualizador
        self.obs = observabilidad
        self.redactar = redactar
        self.corpus = corpus if corpus is not None else corpus_activos()
        self.hosts = {f"127.0.0.1:{self.puerto}", f"localhost:{self.puerto}"}
        self.origenes = {f"http://{h}" for h in self.hosts}
        self.lock = threading.Lock()

    def enlace(self) -> str:
        return f"http://127.0.0.1:{self.puerto}/?clave={self.clave}"


class Manejador(BaseHTTPRequestHandler):
    server: Servidor
    server_version = "buscador-local"
    sys_version = ""

    # ---------- respuestas ----------
    def _cabeceras(self, codigo: int, tipo: str, largo: int, nonce: str | None = None) -> None:
        self.send_response(codigo)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(largo))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        politica = "default-src 'none'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
        if nonce:
            politica += f"; script-src 'nonce-{nonce}'; style-src 'nonce-{nonce}'"
        self.send_header("Content-Security-Policy", politica)
        self.end_headers()

    def _json(self, codigo: int, datos: dict) -> None:
        cuerpo = json.dumps(datos, ensure_ascii=False).encode("utf-8")
        self._cabeceras(codigo, "application/json; charset=utf-8", len(cuerpo))
        self.wfile.write(cuerpo)

    def _drenar(self) -> None:
        """Lee y descarta el cuerpo que aún no se leyó: si se responde sin leerlo, Windows puede cortar la conexión
        antes de que quien preguntó reciba el error."""
        if self.command != "POST" or self._leido:
            return
        self._leido = True
        try:
            resto = min(int(self.headers.get("Content-Length", "0")), 65536)
        except ValueError:
            return
        if resto > 0:
            self.rfile.read(resto)

    def _error(self, codigo: int, motivo: str) -> None:
        self._drenar()
        self._json(codigo, {"error": motivo})

    def log_message(self, formato, *args):  # nunca escribe la clave ni la pregunta en la consola
        sys.stderr.write(f"{self.command} {urlsplit(self.path).path} -> {args[1] if len(args) > 1 else ''}\n")

    # ---------- controles comunes ----------
    def _host_valido(self) -> bool:
        return self.headers.get("Host", "") in self.server.hosts

    def _clave_valida(self, dada: str | None) -> bool:
        return bool(dada) and hmac.compare_digest(dada.encode("utf-8"), self.server.clave.encode("utf-8"))

    # ---------- GET: la página ----------
    def do_GET(self):
        if not self._host_valido():
            return self._error(403, "host no permitido")
        partes = urlsplit(self.path)
        if partes.path != "/":
            return self._error(404, "no existe")
        if not self._clave_valida(parse_qs(partes.query).get("clave", [None])[0]):
            return self._error(403, "falta la clave de esta sesión: abre el enlace que imprimió el servidor")
        nonce = secrets.token_urlsafe(16)
        html = PAGINA.read_text(encoding="utf-8")
        datos = json.dumps({"clave": self.server.clave, "corpus": self.server.corpus}, ensure_ascii=False)
        html = html.replace("__NONCE__", nonce).replace("__DATOS__", datos.replace("<", "\\u003c"))
        cuerpo = html.encode("utf-8")
        self._cabeceras(200, "text/html; charset=utf-8", len(cuerpo), nonce)
        self.wfile.write(cuerpo)

    # ---------- POST: la búsqueda ----------
    _leido = False

    def do_POST(self):
        self._leido = False
        if not self._host_valido():
            return self._error(403, "host no permitido")
        origen = self.headers.get("Origin")
        if origen is not None and origen not in self.server.origenes:
            return self._error(403, "origen no permitido")
        ruta = urlsplit(self.path).path
        if ruta not in RUTAS_POST or (ruta == "/api/observabilidad" and self.server.obs is None):
            return self._error(404, "no existe")
        if not self._clave_valida(self.headers.get("X-Clave")):
            return self._error(403, "clave inválida")
        if not self.headers.get("Content-Type", "").startswith("application/json"):
            return self._error(415, "se espera JSON")
        try:
            largo = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self._error(400, "largo inválido")
        if largo <= 0 or largo > MAX_CUERPO:
            return self._error(413, "petición demasiado grande o vacía")
        try:
            self._leido = True
            pedido = json.loads(self.rfile.read(largo).decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            return self._error(400, "JSON inválido")
        if not isinstance(pedido, dict):
            return self._error(400, "JSON inválido")
        if ruta == "/api/observabilidad":
            return self._observabilidad(pedido)
        pregunta = pedido.get("pregunta")
        if not isinstance(pregunta, str) or not pregunta.strip():
            return self._error(400, "escribe una pregunta")
        if len(pregunta) > MAX_PREGUNTA:
            return self._error(400, f"la pregunta pasa de {MAX_PREGUNTA} caracteres")
        corpus = pedido.get("corpus") or (self.server.corpus[0] if self.server.corpus else None)
        if corpus not in self.server.corpus:
            return self._error(400, "corpus no disponible")
        k = pedido.get("k")
        if k is not None and (not isinstance(k, int) or isinstance(k, bool) or not 1 <= k <= MAX_K):
            return self._error(400, f"k va de 1 a {MAX_K}")
        oficina = pedido.get("oficina")   # la pone el arnés para un agente (herramienta_buscar.py); la página no la manda y ve todo
        if oficina is not None and not (isinstance(oficina, str) and ID_SEGURO.match(oficina)):
            return self._error(400, "oficina inválida")
        with self.server.lock:
            try:
                r = self.server.buscar(corpus, pregunta.strip(), k, oficina=oficina, db=self.server.db, trazas=self.server.trazas)
            except Exception as e:  # noqa: BLE001 — no se expone el detalle interno a la página
                sys.stderr.write(f"error al buscar: {type(e).__name__}\n")
                return self._error(500, "no se pudo buscar; revisa la consola del servidor")
        if ruta == "/api/redactar":
            return self._redactar(corpus, pregunta.strip(), r)
        if self.server.actualizador is not None:
            r = {**r, "indice": self.server.actualizador.estado(corpus)}
        if self.server.obs is not None:
            r = {**r, "busqueda_id": self.server.obs.registrar_busqueda(corpus, pregunta.strip(), r, oficina=oficina)}
        self._json(200, r)

    def _redactar(self, corpus: str, pregunta: str, r: dict):
        """Rehace la búsqueda en el servidor (no se confía en fragmentos que mande la página) y le pasa lo hallado al
        redactor. Si el buscador ya dijo «no sé», no se llama a Claude: cero tokens."""
        resultados = r.get("resultados") or []
        if r.get("no_se") or not resultados:
            return self._json(200, {"no_se": True, "respuesta": "No encontré fragmentos que respondan esto; no gasté tokens.",
                                    "citas": [], "costo_usd": 0})
        try:
            d = self.server.redactar(pregunta, resultados)
        except Exception as e:  # noqa: BLE001 — el motivo del redactor es seguro de mostrar; lo demás, no
            motivo = str(e) if type(e).__name__ == "RedactorFallo" else "falló el redactor; revisa la consola del servidor"
            sys.stderr.write(f"error al redactar: {type(e).__name__}\n")
            return self._error(502, motivo)
        if self.server.trazas is not None:   # sin el texto de la pregunta ni de la respuesta (A37: solo lo que se mide)
            self.server.trazas.emitir("redaccion", corpus=corpus, modelo=d.get("modelo"), no_se=d.get("no_se"),
                                      citas=len(d.get("citas") or []), revisar=d.get("revisar"),
                                      tokens_entrada=d.get("tokens_entrada"), tokens_salida=d.get("tokens_salida"),
                                      costo_usd=d.get("costo_usd"), ms=d.get("ms"))
        if self.server.obs is not None:
            try:
                self.server.obs.registrar_redaccion(corpus, pregunta, d)
            except Exception as e:  # noqa: BLE001 — anotar la traza nunca tumba la respuesta
                sys.stderr.write(f"aviso: no se anotó la redacción en las trazas ({type(e).__name__})\n")
        self._json(200, d)

    def _observabilidad(self, pedido: dict):
        accion, obs = pedido.get("accion"), self.server.obs
        ident = pedido.get("id")
        if accion in ("indice", "actualizar_indice"):
            return self._indice(accion)
        if accion in ("opinar", "revisar", "fallo", "no_se") and not (isinstance(ident, str) and ID_SEGURO.match(ident)):
            return self._error(400, "falta un id válido")
        try:
            with self.server.lock:
                if accion == "salud":
                    return self._json(200, obs.salud())
                if accion == "opinar":
                    obs.opinar(ident, pedido.get("voto"))
                elif accion == "revisar":
                    if not isinstance(pedido.get("correcta"), bool):
                        return self._error(400, "«correcta» es verdadero o falso")
                    obs.revisar(ident, pedido["correcta"])
                elif accion == "no_se":
                    obs.clasificar_no_se(ident, pedido.get("categoria"))
                elif accion == "fallo":
                    obs.mover_fallo(ident, pedido.get("estado"))
                else:
                    return self._error(400, "acción desconocida")
                return self._json(200, {"ok": True, "salud": obs.salud()})
        except KeyError as e:
            return self._error(404, str(e.args[0]) if e.args else "no existe")
        except ValueError as e:
            return self._error(409, str(e))
        except OSError as e:
            sys.stderr.write(f"error al guardar la observabilidad: {type(e).__name__}\n")
            return self._error(500, "no se pudo guardar; revisa la consola del servidor")


    def _indice(self, accion: str):
        """Estado del índice de cada corpus y, con «actualizar_indice», una revisión ya (solo lo que cambió)."""
        act = self.server.actualizador
        if act is None:
            return self._error(409, "este servidor no mantiene el índice al día")
        lanzada = act.revisar_ahora() if accion == "actualizar_indice" else False
        return self._json(200, {"ok": True, "lanzada": lanzada, "indices": act.estados()})


def escribir_sesion(srv: Servidor, archivo: Path = ARCHIVO_SESION) -> Path:
    """Deja puerto y clave para el proxy del dashboard. Solo lo lee un proceso local; se borra al cerrar."""
    archivo.parent.mkdir(parents=True, exist_ok=True)
    archivo.write_text(json.dumps({"puerto": srv.puerto, "clave": srv.clave}), encoding="utf-8")
    return archivo


def borrar_sesion(srv: Servidor, archivo: Path = ARCHIVO_SESION) -> None:
    """Borra el archivo solo si sigue siendo de esta sesión (otro servidor pudo reemplazarlo)."""
    try:
        if json.loads(archivo.read_text(encoding="utf-8")).get("clave") == srv.clave:
            archivo.unlink()
    except (OSError, ValueError):
        pass


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--puerto", type=int, default=8787)
    ap.add_argument("--db", help="ruta del índice (por defecto 3-claude/db/rag.sqlite)")
    ap.add_argument("--sin-actualizar", action="store_true", help="no mantener el índice al día solo")
    ap.add_argument("--sin-tarjeta", action="store_true", help="no pasar al entorno de la tarjeta gráfica")
    ap.add_argument("--sin-examen", action="store_true", help="no correr el examen automático del RAG (P61)")
    a = ap.parse_args(argv)
    if not (1024 <= a.puerto <= 65535):
        print("el puerto va de 1024 a 65535"); return 2
    if argv is None and not a.sin_tarjeta and (otro := tarjeta.python_con_tarjeta()) is not None:
        print("Usando el entorno de la tarjeta gráfica…", flush=True)
        return tarjeta.relanzar(otro, str(Path(__file__).resolve()), sys.argv[1:])
    trazas = Trazas(f"rag-servidor-{datetime.now():%Y%m%d-%H%M%S%f}", "ai-engineering", "rag")
    try:
        srv = Servidor(a.puerto, db=a.db, trazas=trazas, observabilidad=Observabilidad(db=a.db))
    except OSError as e:
        trazas.cerrar()
        print(f"no pude abrir el puerto {a.puerto}: {e}"); return 1
    if not srv.corpus:
        print("no hay corpus activos en 3-claude/rag/corpus/"); srv.server_close(); trazas.cerrar(); return 1
    print("Cargando el modelo de búsqueda (la primera vez tarda unos segundos)…", flush=True)
    try:
        buscador.buscar(srv.corpus[0], "prueba de arranque", 1, db=a.db)
        reordena = False
        for c in srv.corpus:  # cargarlo ahora: la primera pregunta no debe pasar del límite de espera del dashboard
            if (reo := reordenador_por_defecto(cargar_corpus(c))) is not None:
                reo.puntuar("prueba", ["arranque"])
                reordena = True
        print("Reordenador encendido." if reordena else "Sin reordenador: los resultados salen en el orden de la búsqueda.", flush=True)
    except Exception as e:  # noqa: BLE001
        print(f"aviso: el arranque de prueba falló ({type(e).__name__}); se intentará en la primera búsqueda")
    escribir_sesion(srv)
    if not a.sin_actualizar:
        srv.actualizador = Actualizador(srv.corpus, db=a.db)
        srv.actualizador.iniciar()
    examen = None
    if not a.sin_examen and dashboard_rag_corpus in srv.corpus:
        # P61: si cambió una perilla o el examen, o la última medición tiene 30 días, mide solo (sin tokens)
        examen = ExamenAutomatico(dashboard_rag_corpus, db=a.db)
        examen.iniciar()
    print(f"\nBuscador listo. Abre este enlace en tu navegador (incluye la clave de esta sesión):\n\n  {srv.enlace()}\n")
    print("Ctrl+C para cerrar.", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        if srv.actualizador is not None:
            srv.actualizador.detener()
        if examen is not None:
            examen.detener()
        srv.server_close()
        borrar_sesion(srv)
        trazas.cerrar()
    return 0


if __name__ == "__main__":
    sys.exit(main())
