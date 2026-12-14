"""Ejecutor real con Claude Code (`claude -p`), usando la sesión del plan de Juanse. Corre todo en la máquina local.

Cumple la misma interfaz que `EjecutorSimulado` (`ejecutar(perfil, paso, intento) -> Resultado`): el motor no
cambia. Cuando se use el SDK (`claude_agent_sdk`), irá en un archivo hermano con la misma interfaz y se cambia
solo el ejecutor que se le pasa al motor.

Cada paso es un `claude -p` aparte, dentro de la copia de trabajo de la corrida, con:
  - el modelo de la ficha (opus o sonnet);
  - la ficha del agente y las reglas del piso como instrucciones;
  - SOLO las herramientas de su permiso (`--tools`) y modo `dontAsk` (lo que no está permitido se niega);
  - la guardia (`guardia.py`) como hook `PreToolUse`: decide cada uso por rutas y comandos exactos;
  - la configuración personal desactivada, para que no se cuele nada ajeno a la corrida;
  - al final, una revisión determinística: todo lo que cambió fuera de las rutas de cualquier agente se deshace.

Sin `ANTHROPIC_API_KEY` en el entorno del hijo: así Claude Code usa la sesión del plan, no la API. Llama a Claude,
por eso es un agente y vive aquí y no en `scripts/`.
"""
from __future__ import annotations

import glob
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import threading
from dataclasses import dataclass
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ_CLAUDE / "arnes" / "motor"))
sys.path.insert(0, str(RAIZ_CLAUDE / "memoria" / "procedimental"))

from comprobaciones import Contexto, comprobar  # noqa: E402
from copia import Copia, cambios, revertir  # noqa: E402
from ejecutor import EjecutorFallo, Resultado  # noqa: E402
from guardia import tools_mcp, tools_sdk  # noqa: E402
from perfil import Perfil  # noqa: E402
from registro import sin_encabezado  # noqa: E402
from verificador_fuentes import resumen as resumen_fuentes, verificar as verificar_fuentes  # noqa: E402
from permisos import ENTRADA, coincide, puede_editar, ve, ve_documentos_de  # noqa: E402

MAX_SISTEMA = 24_000
IGNORADOS = ["**/__pycache__/**", "**/*.pyc", "**/node_modules/**"]
QUITAR_DEL_ENTORNO = ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SSE_PORT")
# P42 (punto S6 del arnés): Claude Code recibe SOLO estas variables, no todo el entorno de la sesión.
# Así no le llegan llaves de otros servicios que Juanse tenga en su sesión. Lo que haga falta de más se
# pasa con `entorno_extra` (nombre por nombre, a la vista). QUITAR_DEL_ENTORNO gana siempre.
ENTORNO_PERMITIDO = frozenset({
    # sistema y rutas (Windows)
    "PATH", "PATHEXT", "SYSTEMROOT", "SYSTEMDRIVE", "WINDIR", "COMSPEC", "OS",
    "PROGRAMFILES", "PROGRAMFILES(X86)", "PROGRAMW6432", "PROGRAMDATA",
    "COMMONPROGRAMFILES", "COMMONPROGRAMFILES(X86)", "COMMONPROGRAMW6432",
    "PROCESSOR_ARCHITECTURE", "NUMBER_OF_PROCESSORS",
    # usuario, carpetas y temporales (dónde están las credenciales de Claude Code)
    "USERPROFILE", "HOMEDRIVE", "HOMEPATH", "APPDATA", "LOCALAPPDATA", "USERNAME", "COMPUTERNAME",
    "TEMP", "TMP", "HOME", "USER", "LOGNAME", "SHELL", "TMPDIR",
    # idioma y terminal
    "LANG", "LANGUAGE", "TERM", "PYTHONIOENCODING", "PYTHONUTF8",
    # red de la empresa (proxy y certificados), si existen
    "HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE", "REQUESTS_CA_BUNDLE",
    # Claude Code: qué cuenta usa y dónde está Git Bash en Windows
    "CLAUDE_CONFIG_DIR", "CLAUDE_CODE_GIT_BASH_PATH",
})
PREFIJOS_PERMITIDOS = ("LC_", "XDG_")


def entorno_minimo(origen: dict[str, str] | None = None, extra: tuple[str, ...] | list[str] = ()) -> dict[str, str]:
    """El entorno que recibe Claude Code: solo lo permitido, nunca lo de QUITAR_DEL_ENTORNO (P42)."""
    origen = os.environ if origen is None else origen
    permitidas = ENTORNO_PERMITIDO | {e.upper() for e in extra}
    quitar = {q.upper() for q in QUITAR_DEL_ENTORNO}
    return {k: v for k, v in origen.items()
            if k.upper() not in quitar and (k.upper() in permitidas or k.upper().startswith(PREFIJOS_PERMITIDOS))}
ESQUEMA_RESULTADO = {
    "type": "object",
    "properties": {
        "resumen": {"type": "string", "description": "Qué hiciste, en una o dos frases."},
        "documento": {"type": ["string", "null"], "description": "Nombre del archivo que dejaste en tu carpeta de documentos."},
        "hallazgos": {"type": "array", "items": {"type": "object", "properties": {
            "gravedad": {"type": "string", "enum": ["bloquea", "importante", "sugerencia"]},
            "responsable": {"type": "string"}, "descripcion": {"type": "string"}},
            "required": ["gravedad", "responsable", "descripcion"]}},
        "criterios": {"type": "array", "description": "Solo si revisas: TODOS los criterios de la rúbrica, uno por id, con si se cumple.",
                      "items": {"type": "object", "properties": {
                          "id": {"type": "string", "description": "El id del criterio, por ejemplo E1 o S3."},
                          "cumple": {"type": "boolean"},
                          "gravedad": {"type": "string", "enum": ["bloquea", "importante", "sugerencia"]}},
                          "required": ["id", "cumple"]}},
        "preguntas": {"type": "array", "items": {"type": "string"}},
        "activar": {"type": "array", "items": {"type": "string"}, "description": "Pasos opcionales que hacen falta, del más importante al menos importante."},
        "fuentes": {"type": "array", "description": "De dónde sale cada cifra, archivo, decisión o cita que afirmas en tu resumen.", "items": {"type": "object", "properties": {
            "afirmacion": {"type": "string", "description": "Lo que afirmas, en una frase corta."},
            "tipo": {"type": "string", "enum": ["archivo", "cifra", "decision", "cita"]},
            "referencia": {"type": "string", "description": "archivo: la ruta · cifra: el archivo JSON de la medición · decision: el id (A47) · cita: ruta#sección"},
            "contiene": {"type": "string", "description": "Opcional: un texto que debe aparecer en el archivo o la decisión."},
            "clave": {"type": "string", "description": "Solo para cifra: la ruta dentro del JSON, por ejemplo A_recuperacion.hit_rate_at_k."},
            "valor": {"type": "string", "description": "Solo para cifra: el valor que afirmas."}},
            "required": ["afirmacion", "tipo", "referencia"]}},
        "tamano": {"type": "string", "enum": ["pequeno", "mediano", "grande"], "description": "Solo si mides el tamaño del encargo."},
        "solicitudes": {"type": "array", "items": {"type": "object", "properties": {
            "pedido": {"type": "string", "description": "Qué necesitabas: herramienta, comando, paquete o ruta."},
            "para_que": {"type": "string"},
            "parte_pendiente": {"type": "string", "description": "Qué parte de tu trabajo quedó sin hacer por no tenerlo."}},
            "required": ["pedido"]}},
    },
    "required": ["resumen"],
}


def descubrir_claude() -> str:
    """Dónde está Claude Code: la variable DEVMINUS_CLAUDE_EXE, el PATH o la extensión de VS Code."""
    if os.environ.get("DEVMINUS_CLAUDE_EXE"):
        return os.environ["DEVMINUS_CLAUDE_EXE"]
    if shutil.which("claude"):
        return shutil.which("claude")  # type: ignore[return-value]
    pats = sorted(glob.glob(str(Path.home() / ".vscode" / "extensions" / "anthropic.claude-code-*" / "resources" / "native-binary" / "claude*")))
    if pats:
        return pats[-1]
    raise EjecutorFallo("no encuentro Claude Code: instálalo o define DEVMINUS_CLAUDE_EXE con su ruta")


@dataclass
class Orden:
    argv: list[str]
    entrada: str
    env: dict[str, str]
    cwd: Path
    registro: Path
    docs_agente: Path
    rubrica: tuple[str, str, str] | None = None   # (nombre, versión, texto) de la rúbrica del paso, si es una revisión
    automaticos: dict | None = None               # lo que el código ya decidió de esa rúbrica (A54): id -> {cumple, evidencia, gravedad, responsable}


def _json_de_texto(texto: str) -> dict | None:
    texto = texto.strip()
    m = re.search(r"```(?:json)?\s*(\{.*\})\s*```", texto, re.S)
    for candidato in ([m.group(1)] if m else []) + [texto]:
        try:
            v = json.loads(candidato)
            return v if isinstance(v, dict) else None
        except ValueError:
            continue
    return None


def interpretar_salida(salida: str, max_turnos: int | None = None) -> tuple[dict, dict]:
    """(entrega, meta): lo que el agente entregó y lo que Claude Code informó (uso, turnos, tiempo)."""
    try:
        obj = json.loads(salida)
    except ValueError:
        raise EjecutorFallo("Claude Code no devolvió un JSON entendible") from None
    if isinstance(obj, list):  # algunas versiones devuelven la lista de mensajes: el último es el resultado
        obj = next((x for x in reversed(obj) if isinstance(x, dict) and x.get("type") == "result"), {})
    if obj.get("subtype") == "error_max_turns":  # confirmado con Claude Code 2.1.322: subtype error_max_turns, terminal_reason max_turns
        raise EjecutorFallo(f"el agente se pasó del tope de {max_turnos} turnos sin entregar" if max_turnos else "el agente se pasó del tope de turnos sin entregar")
    if obj.get("is_error"):
        raise EjecutorFallo(f"Claude Code terminó con error ({obj.get('subtype', '?')}): {str(obj.get('result', ''))[:300]}")
    entrega = obj.get("structured_output") if isinstance(obj.get("structured_output"), dict) else _json_de_texto(str(obj.get("result", "")))
    if not entrega or "resumen" not in entrega:
        raise EjecutorFallo("el agente no entregó su resultado en el formato pedido")
    return entrega, obj


def enfoques_disponibles(piso: str, raiz_claude: Path = RAIZ_CLAUDE) -> list[str]:
    """Los enfoques de rúbrica que tiene un piso: una carpeta por enfoque en `rubricas/enfoques/` (decisión A53)."""
    base = Path(raiz_claude) / "departamentos" / piso / "rubricas" / "enfoques"
    return sorted(p.name for p in base.iterdir() if p.is_dir()) if base.is_dir() else []


def ids_de_rubrica(texto: str) -> list[str]:
    """Los ids de los criterios de una rúbrica: las filas de sus tablas (E1, S3, C2…)."""
    return re.findall(r"^\| ([A-Z]{1,2}\d+) \|", texto, re.M)


def calificacion(rubrica: tuple[str, str, str], criterios: list | None, hallazgos: list[dict]) -> dict:
    """El evento de traza con lo que el revisor dijo de cada criterio. Solo ids, sí o no y totales.

    Distingue tres cosas que una lista de hallazgos vacía mezcla: cumple (`cumplen`), no cumple (`no_cumplen`, con su gravedad)
    y **no se revisó** (`sin_calificar`: el revisor no nombró el criterio). Un criterio que el revisor repite se cuenta una vez, el primero.
    """
    esperados = ids_de_rubrica(rubrica[2])
    dados: dict[str, dict] = {}
    for c in criterios or []:
        if isinstance(c, dict) and str(c.get("id", "")).strip():
            dados.setdefault(str(c["id"]).strip(), c)
    no_cumplen = [i for i in esperados if i in dados and dados[i].get("cumple") is not True]
    sin_calificar = [i for i in esperados if i not in dados]
    return {"tipo": "calificacion_rubrica", "rubrica": rubrica[0], "version": rubrica[1], "total": len(esperados),
            "cumplen": [i for i in esperados if i in dados and dados[i].get("cumple") is True],
            "no_cumplen": [f"{i}:{dados[i].get('gravedad') or 'sin gravedad'}" for i in no_cumplen],
            "sin_calificar": sin_calificar, "ids_desconocidos": sorted(set(dados) - set(esperados)),
            "bloquean": sum(1 for i in no_cumplen if dados[i].get("gravedad") == "bloquea"),
            "hallazgos_que_bloquean": sum(1 for h in hallazgos if h.get("gravedad") == "bloquea"),
            "completa": not sin_calificar}


_PARA = re.compile(r"\s*\{para:\s*([^}]*)\}\s*$")


def reglas_para(texto: str, agente: str) -> str:
    """Las reglas del piso que le tocan a un agente (decisión A75). Una sección `## Título {para: id-1, id-2}` solo la reciben
    esos agentes; sin etiqueta, o con `todos`, la reciben todos. Lo que va antes de la primera sección siempre llega.
    La etiqueta se quita antes de pasarle el texto al modelo. Así hay un solo archivo de reglas por piso y cada agente lee lo suyo."""
    salida, incluir = [], True
    for linea in texto.split("\n"):
        if linea.startswith("## "):
            m = _PARA.search(linea)
            if m:
                destinatarios = {x.strip() for x in m.group(1).split(",") if x.strip()}
                incluir = "todos" in destinatarios or agente in destinatarios
                linea = linea[:m.start()].rstrip()
            else:
                incluir = True
        if incluir:
            salida.append(linea)
    return "\n".join(salida)


class EjecutorClaudeCode:
    def __init__(self, *, claude_exe: str, piso: str, perfiles: dict[str, Perfil], permisos: dict, catalogo: dict[str, dict],
                 copia: Copia, docs: Path, encargo: str, grafo: dict, raiz_claude: Path = RAIZ_CLAUDE,
                 python: str = sys.executable, timeout: int = 1200, runner=subprocess.run,
                 contar_cache_lectura: bool = False, setting_sources: str = "", max_turnos: int = 30, enfoque: str | None = None, pruebas=None,
                 entorno_extra: tuple[str, ...] = ()):
        faltan = set(perfiles) - set(permisos.get("agentes", {}))
        if faltan:  # sin permisos escritos no se corre: es la regla, no un descuido
            raise EjecutorFallo(f"faltan permisos por rol para: {sorted(faltan)}")
        self.claude_exe, self.piso, self.perfiles, self.permisos, self.catalogo = claude_exe, piso, perfiles, permisos, catalogo
        self.copia, self.docs, self.encargo, self.grafo = copia, Path(docs), encargo, grafo
        self.raiz_claude, self.python, self.timeout, self.runner = raiz_claude, python, timeout, runner
        self.contar_cache_lectura, self.setting_sources = contar_cache_lectura, setting_sources
        self.entorno_extra = tuple(entorno_extra)  # P42: variables de más, una por una
        self.max_turnos = max_turnos  # tope de vueltas de ReAct por paso (concepto 13); la prueba de humo usó 5
        self._lock = threading.Lock()
        self._historial: list[dict] = []
        self._pendientes: dict[str, list[dict]] = {}
        self._afirmaciones: list[dict] = []   # lo que el código verificó de las fuentes de cada agente: solo el último intento de cada paso (A7)
        self._opcionales = {p["id"] for p in grafo["pasos"] if p.get("opcional")}
        self.pruebas = pruebas   # quién corre las pruebas de la copia (criterios de código); None = esos criterios los califica el juez
        self.enfoque = enfoque   # el enfoque de rúbrica del encargo (repositorios externos); None = la rúbrica base del piso
        if enfoque and enfoque not in enfoques_disponibles(piso, self.raiz_claude):
            raise EjecutorFallo(f"el enfoque «{enfoque}» no existe en {piso}; hay: {enfoques_disponibles(piso, self.raiz_claude)}")

    # ---------- armado ----------
    def _herramientas(self, agente: str) -> list[str]:
        return list(self.permisos["agentes"][agente]["herramientas"])

    def _reglas_bash(self, agente: str) -> list[str]:
        cmds = [c for h in self._herramientas(agente) if "Bash" in str(self.catalogo.get(h, {}).get("sdk", ""))
                for c in self.catalogo[h].get("comandos", [])]
        return [f"Bash({re.sub(r'<[a-z_]+>', '*', c)})" for c in cmds]

    def _mcp(self, agente: str) -> dict | None:
        """Las herramientas propias (MCP) de este agente, lanzadas con la oficina de su piso: el agente no la elige.
        Devuelve la configuración para `--mcp-config`, o None si no tiene ninguna."""
        servidores = {}
        for entrada in tools_mcp(self.catalogo, self._herramientas(agente)).values():
            programa = (self.raiz_claude.parent / entrada["mcp"]["programa"]).as_posix()
            servidores[entrada["mcp"]["servidor"]] = {"command": Path(self.python).as_posix(),
                                                      "args": ["-I", programa, "--oficina", self.piso]}
        return {"mcpServers": servidores} if servidores else None

    def _compartidos_de(self, ficha: str) -> list[str]:
        """Los documentos de `compartidos/` que la ficha nombra (menos `reglas.md`, que va aparte), con su texto (A82).
        Viven fuera de la copia y de la carpeta de documentos, así que la guardia no deja leerlos: llegan en el contexto, como las reglas (A75)."""
        carpeta = self.raiz_claude / "departamentos" / self.piso / "compartidos"
        salida = []
        for nombre in dict.fromkeys(re.findall(r"compartidos/([\w\-]+\.md)", ficha)):
            f = carpeta / nombre
            if nombre != "reglas.md" and f.is_file():
                salida.append(f"\n# Documento compartido: `compartidos/{nombre}`\n" + sin_encabezado(f.read_text(encoding="utf-8")))
        return salida

    def _sistema(self, perfil: Perfil) -> str:
        """Lo que no cambia de un paso a otro ni de una corrida a otra, para que se lea de la caché del modelo (P57):
        primero lo igual para todos los agentes, después lo del piso y al final la ficha. Nada de rutas ni identificadores
        de la corrida: eso va en el mensaje del paso."""
        reglas = self.raiz_claude / "departamentos" / self.piso / "compartidos" / "reglas.md"
        ficha = perfil.ruta.read_text(encoding="utf-8")
        return "\n".join([
            "# Cómo trabajas",
            "- Cada herramienta que uses pasa por una guardia que niega lo que no está en tu permiso. Si algo se niega, no insistas: "
            "sigue con lo que sí puedes y cuéntalo en tu resumen.",
            "- Nunca leas ni escribas archivos `.env`. Nunca pegues secretos en documentos o resultados.",
            *(["- Antes de suponer una regla, una decisión o cómo se hace algo en la oficina, pregúntale a la herramienta `buscar` "
               "(la biblioteca de la oficina). Usa la cita que devuelve en `fuentes` con tipo `cita`. Si responde «no sé», no lo supongas."]
              if tools_mcp(self.catalogo, self._herramientas(perfil.id)) else []),
            "\n# Cómo terminas\nTu última respuesta es SOLO el resultado en el formato pedido: `resumen`, `documento` (nombre del archivo "
            "que dejaste en tu carpeta), `hallazgos` (solo si revisas), `preguntas` (lo que le falta saber a Juanse), `activar`, `fuentes` y `solicitudes`.",
            "\n# Solo afirmas lo que puedes citar\nResponde solo con datos que leíste en un archivo, una medición o una herramienta, nunca de memoria. "
            "Cada cifra, archivo, decisión o cita que afirmes en tu `resumen` va en `fuentes`, con su referencia: un programa la comprueba contra los datos reales, "
            "y una fuente que no existe o no dice lo que afirmas se cuenta como dato inventado y devuelve tu trabajo. "
            "Si no tienes la fuente, no lo afirmes como un hecho: escribe «no sé» o «supuesto» en el resumen. Decir «no sé» está permitido; inventar no.",
            "\n# Si te falta algo\nSi se te niega una herramienta, un comando, un paquete o una ruta, o te falta algo necesario: no te detengas ni busques rodeos. "
            "Sigue con lo que sí puedes hacer y decláralo en `solicitudes`: `pedido` (qué necesitabas), `para_que` y `parte_pendiente` "
            "(qué parte de tu trabajo quedó sin hacer por eso). Si una duda te impide decidir, déjala en `preguntas`, sigue con tu mejor suposición y dila en el resumen.",
            "\n# Reglas del piso\n" + (reglas_para(sin_encabezado(reglas.read_text(encoding="utf-8")), perfil.id) if reglas.is_file() else "(el piso no tiene reglas compartidas)"),
            *self._compartidos_de(ficha),
            f"\n# Eres {perfil.nombre} (`{perfil.id}`), del piso {self.piso}",
            "Esta es tu ficha. Es tu rol y tus límites; no hagas nada fuera de ella.\n",
            ficha,
        ])

    def _lugar(self, agente: str) -> str:
        """Lo que cambia en cada corrida (las carpetas): va al principio del mensaje del paso."""
        return "\n".join(["# Dónde trabajas", *self._donde_trabajas(agente, self.docs / agente)])

    def _donde_trabajas(self, agente: str, docs_agente: Path) -> list[str]:
        """Dónde trabaja y qué ve, según la clave `ve` de su permiso (A82). Sin `ve`, lo de siempre: la copia y los documentos de todos."""
        mira = ve(self.permisos, agente)
        lineas = []
        if mira["copia"]:
            lineas.append("- Tu directorio de trabajo es la copia de la corrida. No salgas de ella. Los repositorios originales no se tocan.")
        else:
            lineas.append("- No trabajas con el repositorio: a propósito, la guardia te niega leer la copia. Tu directorio de trabajo es tu carpeta de documentos.")
        lineas.append(f"- Tus documentos de entrega (y solo ellos) van en `{docs_agente.as_posix()}/`.")
        otros = mira["documentos_de"]
        if otros is None:
            lineas.append(f"- Lo que dejaron los pasos anteriores está en `{self.docs.as_posix()}/<agente>/` (solo lectura).")
        elif otros:
            lineas.append("- De los pasos anteriores solo puedes leer los documentos de: " + ", ".join(f"`{self.docs.as_posix()}/{o}/`" for o in otros)
                          + " (solo lectura). Los demás te los niega la guardia, a propósito.")
        else:
            lineas.append("- No lees documentos de otros agentes: trabajas solo con lo tuyo, a propósito.")
        if not mira["encargo"]:
            lineas.append("- No recibes el encargo de Juanse, a propósito: tu trabajo no depende de lo que él pidió. No lo busques.")
        else:
            entrada = self.docs / ENTRADA
            nombres = sorted(f.name for f in entrada.iterdir() if f.is_file()) if entrada.is_dir() else []
            if nombres:   # A101: lo que Juanse adjuntó al encargo (por ejemplo, el texto de un issue)
                lineas.append(f"- Juanse adjuntó al encargo estos documentos, en `{entrada.as_posix()}/` (solo lectura): "
                              + ", ".join(f"`{n}`" for n in nombres) + ". Léelos antes de empezar.")
            plantillas = entrada / "plantillas"
            if plantillas.is_dir():   # A101: el kit de operación del piso, que el lanzador copia en cada corrida
                lineas.append(f"- Las plantillas de tu piso están en `{plantillas.as_posix()}/` (solo lectura; empieza por su `LEEME.md`). "
                              "Se adaptan dentro de la copia, nunca se editan allí.")
        return lineas

    def _tarea(self, paso: dict, intento: int, historial: list[dict], correcciones: list[dict], rubrica: tuple | None = None,
               automaticos: dict | None = None) -> str:
        """Lo que cambia en cada paso: el encargo, el paso, las correcciones pedidas y lo que ya se hizo.
        Con la clave `ve` del permiso (A82), quien no ve el encargo no lo recibe, y del historial solo ve a los agentes cuyos documentos puede leer."""
        agente = paso.get("agente", "")
        mira = ve(self.permisos, agente)
        historial = [h for h in historial if ve_documentos_de(self.permisos, agente, h.get("agente", ""))]
        partes = ([f"Encargo de Juanse:\n{self.encargo}"] if mira["encargo"] else []) + [
                  f"\n# Este paso\nPaso `{paso['id']}`, intento {intento}. Hazlo según tu ficha y entrega el resultado."]
        if paso.get("corrige"):
            partes.append("Es un paso de REVISIÓN: no corrijas nada tú. Devuelve `hallazgos` con gravedad `bloquea`, `importante` o "
                          "`sugerencia`, y en `responsable` el id del agente que debe corregir cada uno. Si todo está bien, `hallazgos` va vacío. "
                          "Devuelve además `criterios`: TODOS los criterios de la rúbrica, uno por id, con `cumple` verdadero o falso (y su `gravedad` si no cumple). "
                          "Uno que no puedas comprobar va con `cumple` falso y un hallazgo que lo diga; no lo omitas.")
        if rubrica:
            cuerpo = re.sub(r"\A---\n.*?\n---\n", "", rubrica[2], flags=re.S).strip()
            partes.append(f"\n## Rúbrica contra la que calificas (`{rubrica[0]}`, versión {rubrica[1]})\n"
                          "Califica con estos criterios y con ningún otro. Cada hallazgo cita el id del criterio que no se cumple y su evidencia.\n\n" + cuerpo)
        if automaticos:
            decididos = {i: a for i, a in automaticos.items() if a["cumple"] is not None}
            if decididos:
                partes.append("\n## Criterios que ya comprobó el código (no los recalifiques ni los devuelvas en `criterios`)\n" + "\n".join(
                    f"- {i}: {'CUMPLE' if a['cumple'] else 'NO CUMPLE'} · {a['evidencia']}" for i, a in decididos.items()))
            pendientes = [i for i, a in automaticos.items() if a["cumple"] is None]
            if pendientes:
                partes.append("\n## Criterios de código que NO se pudieron comprobar (califícalos tú, con evidencia)\n" + "\n".join(
                    f"- {i}: {automaticos[i]['evidencia']}" for i in pendientes))
        if self._opcionales:
            partes.append(f"Pasos opcionales que puedes activar en `activar` si el plan los necesita, del más importante al menos importante: {sorted(self._opcionales)}.")
        if paso.get("mide_tamano"):
            partes.append("Mides el TAMAÑO del encargo: devuelve `tamano` = `pequeno` (un cambio acotado, pocos archivos, sin rediseño), "
                          "`mediano` (varias piezas del mismo sistema) o `grande` (rediseño o varias partes del sistema). Explica en el resumen por qué. "
                          "Con eso se decide qué modelo y cuántos pasos opcionales hacen falta.")
        if correcciones:
            partes.append("\n## Correcciones que te pidieron los revisores (atiéndelas primero)")
            partes += [f"- [{h.get('gravedad')}] {h.get('descripcion', '')}" for h in correcciones]
        if historial:
            partes.append("\n## Lo que ya hicieron los pasos anteriores")
            partes += [f"- {h['paso']} ({h['agente']}): {h['resumen']}" + (f" → `{h['documento']}`" if h.get("documento") else "")
                       for h in historial]
        return "\n".join(partes)

    def _rubrica(self, paso: dict) -> tuple[str, str, str] | None:
        """La rúbrica de un paso de revisión. Se llama como el paso para que se encuentre sola:
        con enfoque, `rubricas/enfoques/<enfoque>/<paso>.md` (nombre `<enfoque>/<paso>`); si el enfoque no tiene rúbrica para ese paso
        (por ejemplo `seguridad-costos`, que es común) o no hay enfoque, `rubricas/<paso>.md`."""
        if not paso.get("corrige"):
            return None
        base = self.raiz_claude / "departamentos" / self.piso / "rubricas"
        candidatas = [(base / "enfoques" / self.enfoque / f"{paso['id']}.md", f"{self.enfoque}/{paso['id']}")] if self.enfoque else []
        candidatas.append((base / f"{paso['id']}.md", paso["id"]))
        for ruta, nombre in candidatas:
            if ruta.is_file():
                texto = ruta.read_text(encoding="utf-8")
                m = re.search(r"^version:\s*(\S+)", texto, re.M)
                return nombre, (m.group(1) if m else "sin versión"), texto
        return None

    def armar(self, perfil: Perfil, paso: dict, intento: int) -> Orden:
        tools = sorted(tools_sdk(self.catalogo, self._herramientas(perfil.id)))
        docs_agente = self.docs / perfil.id
        docs_agente.mkdir(parents=True, exist_ok=True)
        registro = docs_agente / f"guardia-{paso['id']}-{intento}.jsonl"
        with self._lock:
            historial = list(self._historial)
            correcciones = self._pendientes.pop(perfil.id, [])
        sistema = self._sistema(perfil)
        if len(sistema) > MAX_SISTEMA:  # Windows limita la línea de comandos a unos 32.000 caracteres
            raise EjecutorFallo(f"la ficha y las reglas de {perfil.id} pasan de {MAX_SISTEMA} caracteres: no caben en la línea de comandos")
        rubrica = self._rubrica(paso)
        automaticos = comprobar(rubrica[2], Contexto(self.copia, self.permisos, sorted({h["agente"] for h in historial}), self.docs, self.pruebas, afirmaciones=list(self._afirmaciones))) if rubrica else None
        if automaticos:   # la evidencia queda en la carpeta del agente, para revisarla sin volver a correr nada
            (docs_agente / f"comprobaciones-{paso['id']}-{intento}.json").write_text(json.dumps(automaticos, ensure_ascii=False, indent=1), encoding="utf-8")
        entrada = self._lugar(perfil.id) + "\n\n" + self._tarea(paso, intento, historial, correcciones, rubrica, automaticos)
        # copia de lo enviado, para la carpeta del agente en el Archivador: qué se le pidió exactamente en este paso
        (docs_agente / f"instrucciones-{paso['id']}-{intento}.md").write_text(
            sistema + "\n\n---\n# Mensaje del paso\n" + entrada, encoding="utf-8")
        guardia = (self.raiz_claude / "arnes" / "motor" / "guardia.py").as_posix()
        hook = (f'"{Path(self.python).as_posix()}" -I "{guardia}" --piso {self.piso} --agente {perfil.id} '
                f'--copia "{self.copia.ruta.as_posix()}" --docs "{self.docs.as_posix()}" --registro "{registro.as_posix()}"')
        ajustes = {"hooks": {"PreToolUse": [{"matcher": "*", "hooks": [{"type": "command", "command": hook}]}]}}
        permitidas = [t for t in tools if t != "Bash"] + self._reglas_bash(perfil.id) + sorted(tools_mcp(self.catalogo, self._herramientas(perfil.id)))
        mcp = self._mcp(perfil.id)
        argv = [self.claude_exe, "-p", "--output-format", "json", "--model", perfil.modelo, "--max-turns", str(self.max_turnos),
                "--tools", ",".join(tools), "--permission-mode", "dontAsk",
                "--allowedTools", *permitidas,
                "--disallowedTools", "WebFetch", "WebSearch", "Bash(git push*)",
                "--setting-sources", self.setting_sources, "--settings", json.dumps(ajustes),
                "--append-system-prompt", sistema,
                "--add-dir", self.docs.as_posix(),
                "--json-schema", json.dumps(ESQUEMA_RESULTADO),
                *(["--mcp-config", json.dumps(mcp)] if mcp else []),
                "--no-session-persistence",
                "--disable-slash-commands", "--strict-mcp-config",
                "--exclude-dynamic-system-prompt-sections"]  # P57: la carpeta y el estado de git van en el mensaje, no en lo cacheado
        env = entorno_minimo(extra=self.entorno_extra)  # P42: solo lo permitido
        cwd = self.copia.ruta if ve(self.permisos, perfil.id)["copia"] else docs_agente   # A82: quien no ve la copia no arranca dentro de ella
        return Orden(argv, entrada, env, cwd, registro, docs_agente, rubrica, automaticos)

    # ---------- ejecución ----------
    def ejecutar(self, perfil: Perfil, paso: dict, intento: int) -> Resultado:
        orden = self.armar(perfil, paso, intento)
        try:
            r = self.runner(orden.argv, input=orden.entrada, capture_output=True, text=True, encoding="utf-8",
                            cwd=str(orden.cwd), env=orden.env, timeout=self.timeout)
        except subprocess.TimeoutExpired:
            raise EjecutorFallo(f"{perfil.id} se pasó de {self.timeout} s en el paso {paso['id']}") from None
        except OSError as e:
            raise EjecutorFallo(f"no pude lanzar Claude Code: {e}") from None
        if r.returncode != 0 and not (r.stdout or "").strip():
            raise EjecutorFallo(f"Claude Code salió con código {r.returncode}: {(r.stderr or '').strip()[:300]}")
        # la salida cruda queda en la carpeta del agente: sirve para diagnosticar sin volver a gastar
        (orden.docs_agente / f"salida-{paso['id']}-{intento}.json").write_text(r.stdout or "", encoding="utf-8")
        entrega, meta = interpretar_salida(r.stdout, self.max_turnos)

        eventos = self._eventos_de_la_guardia(orden.registro)
        # qué versión de la ficha (el prompt del agente) corrió este paso: sin esto no se pueden comparar prompts
        eventos.append({"tipo": "ficha_aplicada", "version": perfil.version, "estado_ficha": perfil.estado})   # el motor agrega paso y agente
        if orden.rubrica:  # qué versión de la rúbrica calificó esta corrida: así un resultado se lee con la vara de ese momento
            eventos.append({"tipo": "rubrica_aplicada", "rubrica": orden.rubrica[0], "enfoque": orden.rubrica[0].split("/")[0] if "/" in orden.rubrica[0] else None,
                            "version": orden.rubrica[1], "sha": hashlib.sha256(orden.rubrica[2].encode("utf-8")).hexdigest()[:12]})
        eventos += self._revisar_cambios(perfil)
        uso = meta.get("usage") or {}
        nuevos_in = int(uso.get("input_tokens", 0)) + int(uso.get("cache_creation_input_tokens", 0))
        leidos = int(uso.get("cache_read_input_tokens", 0))
        eventos.append({"tipo": "uso_claude_code", "turnos": meta.get("num_turns"), "duracion_ms": meta.get("duration_ms"),
                        "tokens_cache_lectura": leidos, "costo_estimado_usd": meta.get("total_cost_usd"),
                        "modelo_pedido": perfil.modelo,
                        "modelos_usados": sorted((meta.get("modelUsage") or meta.get("model_usage") or {}).keys()),
                        "sesion": meta.get("session_id")})
        solicitudes = self._solicitudes(orden.registro, perfil, paso, entrega)
        # control de alucinaciones (A7): cada fuente que el agente citó se comprueba contra los datos reales, en código
        fuentes = entrega.get("fuentes") if isinstance(entrega.get("fuentes"), list) else []
        raices = [self.copia.ruta, self.docs]
        if tools_mcp(self.catalogo, self._herramientas(perfil.id)):   # las citas de `buscar` apuntan a la biblioteca de la oficina
            raices.append(self.raiz_claude.parent)
        veri = verificar_fuentes(fuentes, raices) if fuentes else []
        if veri:
            eventos.append({"tipo": "fuentes_verificadas", **resumen_fuentes(veri)})   # solo cantidades e índices; el motor agrega paso y agente
            (orden.docs_agente / f"verificacion-fuentes-{paso['id']}-{intento}.json").write_text(json.dumps(
                [{**v, "afirmacion": fuentes[v["i"]].get("afirmacion") if isinstance(fuentes[v["i"]], dict) else None} for v in veri], ensure_ascii=False, indent=1), encoding="utf-8")
        with self._lock:   # el último intento reemplaza al anterior: si el agente corrigió, lo falso de antes ya no cuenta
            self._afirmaciones = [a for a in self._afirmaciones if (a["paso"], a["agente"]) != (paso["id"], perfil.id)]
            if veri:
                self._afirmaciones.append({"paso": paso["id"], "agente": perfil.id, **{k: v for k, v in resumen_fuentes(veri).items() if k != "indices_falsos"},
                                           "falsas": [{"i": v["i"], "tipo": v["tipo"], "motivo": v["motivo"]} for v in veri if v["ok"] is False]})
        hallazgos = [h for h in entrega.get("hallazgos", []) if paso.get("corrige")]
        if paso.get("corrige") and orden.rubrica:   # criterio por criterio: con esto se puede calcular la calidad y distinguir «cumple» de «no se revisó»
            # lo que decidió el código manda sobre lo que diga el juez, y lo que falla abre su corrección como cualquier hallazgo (A54)
            decididos = {i: a for i, a in (orden.automaticos or {}).items() if a["cumple"] is not None}
            criterios = [c for c in (entrega.get("criterios") or []) if not (isinstance(c, dict) and str(c.get("id", "")).strip() in decididos)]
            criterios += [{"id": i, "cumple": a["cumple"], **({} if a["cumple"] else {"gravedad": a["gravedad"]})} for i, a in decididos.items()]
            hallazgos += [{"gravedad": a["gravedad"], "responsable": r, "descripcion": f"[código] {i}: {a['evidencia']}"}
                          for i, a in decididos.items() if a["cumple"] is False for r in (a.get("responsables") or [a["responsable"]])]
            ev = calificacion(orden.rubrica, criterios, hallazgos)
            ev["por_codigo"] = sorted(decididos)
            ev["sin_comprobar_por_codigo"] = sorted(i for i, a in (orden.automaticos or {}).items() if a["cumple"] is None)
            eventos.append(ev)
        documento = entrega.get("documento")
        if documento and not (orden.docs_agente / documento).is_file():
            eventos.append({"tipo": "documento_no_encontrado", "resumen": f"el agente dijo {documento} pero no existe en su carpeta"})
            documento = None
        activar = [a for a in entrega.get("activar", []) if a in self._opcionales]
        res = Resultado(tokens_entrada=nuevos_in + (leidos if self.contar_cache_lectura else 0),
                        tokens_salida=int(uso.get("output_tokens", 0)), resumen=str(entrega["resumen"]), documento=documento,
                        hallazgos=hallazgos, preguntas=[str(p) for p in entrega.get("preguntas", [])], activar=activar,
                        tamano=entrega.get("tamano") if paso.get("mide_tamano") and entrega.get("tamano") in ("pequeno", "mediano", "grande") else None,
                        eventos=eventos, solicitudes=solicitudes)
        with self._lock:
            self._historial.append({"paso": paso["id"], "agente": perfil.id, "resumen": res.resumen, "documento": documento})
            for h in hallazgos:
                self._pendientes.setdefault(h.get("responsable", ""), []).append(h)
        return res

    def recuperar(self, perfil: Perfil, paso: dict, intento: int, res: Resultado) -> None:
        """Rehace la memoria del ejecutor con un paso guardado antes del corte, SIN llamar a Claude (reanudar, A68):
        lo que ya hicieron los pasos anteriores, las correcciones pendientes de cada agente y las fuentes ya verificadas."""
        archivo = self.docs / perfil.id / f"verificacion-fuentes-{paso['id']}-{intento}.json"
        veri = json.loads(archivo.read_text(encoding="utf-8")) if archivo.is_file() else []
        with self._lock:
            self._pendientes.pop(perfil.id, None)   # al empezar, el paso se llevó sus correcciones (como en armar)
            self._afirmaciones = [a for a in self._afirmaciones if (a["paso"], a["agente"]) != (paso["id"], perfil.id)]
            if veri:
                self._afirmaciones.append({"paso": paso["id"], "agente": perfil.id, **{k: v for k, v in resumen_fuentes(veri).items() if k != "indices_falsos"},
                                           "falsas": [{"i": v["i"], "tipo": v["tipo"], "motivo": v["motivo"]} for v in veri if v["ok"] is False]})
            self._historial.append({"paso": paso["id"], "agente": perfil.id, "resumen": res.resumen, "documento": res.documento})
            for h in res.hallazgos:
                self._pendientes.setdefault(h.get("responsable", ""), []).append(h)

    def agregar_pendiente(self, agente: str, descripcion: str) -> None:
        """Una indicación para el próximo paso de ese agente (completar lo que quedó sin hacer, P30)."""
        with self._lock:
            self._pendientes.setdefault(agente, []).append({"gravedad": "importante", "responsable": agente, "descripcion": descripcion})

    def _tipo_y_pedido(self, x: dict) -> tuple[str, str]:
        herramienta, motivo = x.get("herramienta", ""), str(x.get("motivo", ""))
        objetivo = str(x.get("objetivo", "")).replace("\\", "/")
        for base in (self.copia.ruta.as_posix() + "/", self.docs.as_posix() + "/"):
            objetivo = objetivo.replace(base, "")
        if herramienta in ("Edit", "Write", "MultiEdit", "Read", "Glob", "Grep"):
            return "ruta", objetivo or herramienta
        if herramienta == "Bash":
            return ("paquete" if "paquete" in motivo else "comando"), objetivo
        return "herramienta", herramienta

    def _solicitudes(self, registro: Path, perfil: Perfil, paso: dict, entrega: dict) -> list[dict]:
        """Lo que se le negó al agente (hechos de la guardia) y lo que él dice que necesitaba. El trabajo sigue sin eso;
        queda anotado qué parte del trabajo se quedó sin hacer, para completarla cuando Juanse decida."""
        declaradas = [s for s in entrega.get("solicitudes", []) if str(s.get("pedido", "")).strip()]
        junta = lambda campo: " | ".join(dict.fromkeys(str(s.get(campo, "")).strip() for s in declaradas if str(s.get(campo, "")).strip()))
        parte, para = junta("parte_pendiente"), junta("para_que")
        base = {"paso": paso["id"], "agente": perfil.id}
        salida, vistos = [], set()
        if registro.is_file():
            for linea in registro.read_text(encoding="utf-8").splitlines():
                x = json.loads(linea) if linea.strip() else None
                if not x or x.get("permitido"):
                    continue
                tipo, pedido = self._tipo_y_pedido(x)
                if (tipo, pedido) not in vistos:
                    vistos.add((tipo, pedido))
                    salida.append({**base, "tipo": tipo, "pedido": pedido, "motivo": x.get("motivo", ""), "origen": "guardia",
                                   "para_que": para, "parte_pendiente": parte})
        for s in declaradas:
            salida.append({**base, "tipo": "otro", "pedido": str(s["pedido"]).strip(), "motivo": "lo declaró el agente", "origen": "agente",
                           "para_que": str(s.get("para_que", "")).strip(), "parte_pendiente": str(s.get("parte_pendiente", "")).strip()})
        return salida

    def _eventos_de_la_guardia(self, registro: Path) -> list[dict]:
        if not registro.is_file():
            return []
        lineas = [json.loads(x) for x in registro.read_text(encoding="utf-8").splitlines() if x.strip()]
        negadas = [x for x in lineas if not x.get("permitido")]
        ev = [{"tipo": "herramienta_negada", "herramienta": x["herramienta"], "objetivo": x.get("objetivo"), "resumen": x.get("motivo")}
              for x in negadas[:20]]
        usos: dict[str, int] = {}
        for x in lineas:
            if x.get("permitido"):
                usos[x["herramienta"]] = usos.get(x["herramienta"], 0) + 1
        if usos or negadas:
            ev.append({"tipo": "herramientas_usadas", "usos": usos, "negadas": len(negadas)})
        return ev

    def _revisar_cambios(self, perfil: Perfil) -> list[dict]:
        """Regla de oro, verificada con Git y no con la palabra del agente: lo que cambió fuera de las rutas de
        TODOS los agentes del piso se deshace. (Varios agentes pueden trabajar a la vez en la copia, por eso no se
        atribuye por agente aquí: la guardia ya lo hizo antes, uso por uso.)"""
        fuera = []
        for _estado, ruta in cambios(self.copia):
            if coincide(ruta, IGNORADOS):
                continue
            if not any(puede_editar(self.permisos, a, ruta) for a in self.permisos["agentes"]):
                fuera.append(ruta)
        if not fuera:
            return []
        revertir(self.copia, fuera)
        return [{"tipo": "cambio_fuera_de_rutas_deshecho", "agente_en_turno": perfil.id, "archivos": fuera[:20],
                 "resumen": f"{len(fuera)} archivo(s) cambiaron fuera de las rutas permitidas y se deshicieron"}]
