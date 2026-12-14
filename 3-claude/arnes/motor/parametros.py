r"""Ficha de parámetros de un proyecto (decisión A104, pendiente 3 de A100).

Es lo único que un proyecto le entrega a la oficina antes de una obra: un YAML por departamento, dentro del propio
repositorio del proyecto (el de DevOps es `ops/parametros.yaml`). Todos llevan el mismo encabezado (`formato`, `version`,
`piso`, `proyecto`); cada piso dice qué campos son obligatorios y cuáles son opcionales, con su valor por defecto.

`revisar()` se corre antes de gastar un solo token: si falta un obligatorio, la corrida no empieza. Nunca devuelve
valores, solo nombres de campos: lo que sale de aquí puede ir a la traza.

La oficina no instala PyYAML, así que se lee un YAML sencillo: mapas con sangría de espacios, listas con `- ` de valores
sueltos, textos con o sin comillas, números, `true`/`false`/`null` y comentarios con `#`. Lo que no entra en eso se
rechaza con su número de línea, en vez de leerlo mal.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

FORMATO = "parametros-oficina"
VERSIONES = {1}
COMUNES = ("formato", "version", "piso", "proyecto")
MARCADOR = re.compile(r"<<(?:[^<>\s]|[^<>\s][^<>\n]{0,58}[^<>\s])>>")   # el mismo de las plantillas (comprobaciones OP4)

# Por piso: obligatorios (ruta con puntos) y opcionales con su valor por defecto. Un piso que no está aquí solo revisa el encabezado.
OBLIGATORIOS: dict[str, tuple[str, ...]] = {
    "devops-cloud": ("plataforma.publicacion", "plataforma.rama_principal", "plataforma.herramientas.node", "entornos.produccion.url",
                     "recorridos_criticos", "aprobacion.produccion", "secretos"),
}
OPCIONALES: dict[str, dict[str, object]] = {
    "devops-cloud": {
        "plataforma.base_de_datos": "ninguna", "plataforma.herramientas.vercel_cli": None, "plataforma.herramientas.supabase_cli": None,
        "entornos.pruebas.url": None, "respaldos.antes_de_migrar": True, "respaldos.conservar_dias": 14,
        "vuelta_atras.automatica": True, "vuelta_atras.maximo_minutos": 10, "vigilancia.cron": "*/15 * * * *",
        "vigilancia.intentos_antes_de_alertar": 2, "alertas.canal": "issue", "alertas.etiqueta": "incidente",
    },
}
# A104: si la obra entrega agentes propios del proyecto, cada uno nace con un tope de gasto mensual que fija el proyecto.
COMUNES_OPCIONALES: dict[str, object] = {"agentes_del_proyecto": False, "gasto.tope_mensual_usd": None}


class FormatoNoSoportado(ValueError):
    """El archivo usa algo de YAML que esta lectura sencilla no entiende."""


@dataclass
class Revision:
    piso: str
    ok: bool
    faltan: list[str] = field(default_factory=list)          # obligatorios ausentes o vacíos
    errores: list[str] = field(default_factory=list)         # encabezado, marcadores, tope, lectura
    desconocidos: list[str] = field(default_factory=list)    # campos que el piso no conoce (aviso, no bloquea)
    por_defecto: list[str] = field(default_factory=list)     # opcionales ausentes: se usa su valor por defecto
    claves: list[str] = field(default_factory=list)          # los campos que trae, sin sus valores

    def para_traza(self) -> dict:
        return {"piso": self.piso, "ok": self.ok, "faltan": self.faltan, "errores": self.errores, "desconocidos": self.desconocidos,
                "por_defecto": self.por_defecto, "claves": self.claves}

    def explicar(self) -> str:
        partes = ([f"faltan: {', '.join(self.faltan)}"] if self.faltan else []) + self.errores
        return "; ".join(partes) if partes else f"completa ({len(self.claves)} campos)"


# ---------- lectura de un YAML sencillo ----------
def _sin_comentario(linea: str) -> str:
    dentro = None
    for i, c in enumerate(linea):
        if c in "\"'" and dentro in (None, c):
            dentro = None if dentro else c
        elif c == "#" and dentro is None and (i == 0 or linea[i - 1] in " \t"):
            return linea[:i].rstrip()
    return linea.rstrip()


def _escalar(texto: str, n: int):
    t = texto.strip()
    if len(t) >= 2 and t[0] == t[-1] and t[0] in "\"'":
        return t[1:-1]
    if t[:1] in ("[", "{", "&", "*", "!", "|", ">"):
        raise FormatoNoSoportado(f"línea {n}: «{t[:1]}» no se admite en la ficha de parámetros; escribe el valor como texto o como lista con guiones")
    if t in ("", "null", "~"):
        return None
    if t in ("true", "false"):
        return t == "true"
    if re.fullmatch(r"-?\d+", t):
        return int(t)
    if re.fullmatch(r"-?\d+\.\d+", t):
        return float(t)
    return t


def leer_yaml(texto: str) -> dict:
    """Lee el YAML sencillo de la ficha. Lanza FormatoNoSoportado con el número de línea si encuentra algo que no entiende."""
    raiz: dict = {}
    pila: list[tuple[int, object]] = [(-1, raiz)]   # (sangría, contenedor)
    pendiente: tuple[int, dict, str] | None = None   # clave sin valor: su contenido viene en las líneas siguientes
    for n, cruda in enumerate(texto.splitlines(), 1):
        if "\t" in cruda[: len(cruda) - len(cruda.lstrip())]:
            raise FormatoNoSoportado(f"línea {n}: sangría con tabulación; usa espacios")
        linea = _sin_comentario(cruda)
        if not linea.strip() or linea.strip() in ("---", "..."):
            continue
        sangria = len(linea) - len(linea.lstrip(" "))
        cuerpo = linea.strip()
        if pendiente is not None:
            s_padre, padre, clave = pendiente
            pendiente = None
            if sangria > s_padre:
                padre[clave] = [] if cuerpo.startswith("- ") or cuerpo == "-" else {}
                pila.append((sangria, padre[clave]))
            else:
                padre[clave] = None
        while len(pila) > 1 and sangria < pila[-1][0]:
            pila.pop()
        s_actual, actual = pila[-1]
        if sangria != s_actual and s_actual != -1:
            raise FormatoNoSoportado(f"línea {n}: la sangría no coincide con la de las líneas anteriores")
        if s_actual == -1:
            if sangria != 0:
                raise FormatoNoSoportado(f"línea {n}: el primer nivel no lleva sangría")
            pila[-1] = (0, raiz)
            actual = raiz
        if cuerpo.startswith("- ") or cuerpo == "-":
            if not isinstance(actual, list):
                raise FormatoNoSoportado(f"línea {n}: un guion fuera de una lista")
            valor = cuerpo[1:].strip()
            if re.match(r"^[A-Za-z_][\w-]*\s*:(\s|$)", valor):
                raise FormatoNoSoportado(f"línea {n}: listas de mapas no se admiten; usa una lista de valores sueltos")
            actual.append(_escalar(valor, n))
            continue
        m = re.match(r"^([A-Za-z_][\w-]*)\s*:(?:\s+(.*))?$", cuerpo)
        if not m or not isinstance(actual, dict):
            raise FormatoNoSoportado(f"línea {n}: se esperaba «clave: valor»")
        clave, valor = m.group(1), m.group(2)
        if clave in actual:
            raise FormatoNoSoportado(f"línea {n}: «{clave}» aparece dos veces")
        if valor is None or valor.strip() == "":
            actual[clave] = None
            pendiente = (sangria, actual, clave)
        else:
            actual[clave] = _escalar(valor, n)
    return raiz


# ---------- revisión ----------
def _hojas(d: dict, prefijo: str = "") -> dict[str, object]:
    out: dict[str, object] = {}
    for k, v in d.items():
        ruta = f"{prefijo}{k}"
        if isinstance(v, dict) and v:
            out.update(_hojas(v, ruta + "."))
        else:
            out[ruta] = v
    return out


def _vacio(v) -> bool:
    return v is None or (isinstance(v, (str, list, dict)) and len(v) == 0)


def revisar(texto: str, piso: str) -> Revision:
    """Revisa la ficha de `piso`. `ok` es False si falta un obligatorio, el encabezado no corresponde, quedan marcadores de
    las plantillas o la obra trae agentes sin tope de gasto. Ningún mensaje incluye un valor de la ficha."""
    rev = Revision(piso=piso, ok=False)
    try:
        datos = leer_yaml(texto)
    except FormatoNoSoportado as e:
        rev.errores.append(f"no se pudo leer: {e}")
        return rev
    hojas = _hojas(datos)
    rev.claves = sorted(hojas)
    if datos.get("formato") != FORMATO:
        rev.errores.append(f"`formato` tiene que ser `{FORMATO}`")
    if datos.get("version") not in VERSIONES:
        rev.errores.append(f"`version` tiene que ser una de: {', '.join(map(str, sorted(VERSIONES)))}")
    if datos.get("piso") != piso:
        rev.errores.append(f"`piso` no es `{piso}`: esta ficha es de otro departamento")
    obligatorios = ("proyecto",) + OBLIGATORIOS.get(piso, ())
    rev.faltan = [c for c in obligatorios if _vacio(hojas.get(c))]
    opcionales = {**COMUNES_OPCIONALES, **OPCIONALES.get(piso, {})}
    rev.por_defecto = sorted(c for c in opcionales if c not in hojas)
    conocidos = set(COMUNES) | set(obligatorios) | set(opcionales)
    if piso in OBLIGATORIOS:   # un piso sin formato propio no sabe qué campos son suyos: no avisa de desconocidos
        rev.desconocidos = sorted(c for c in hojas if c not in conocidos)
    con_marcador = sorted(c for c, v in hojas.items() if isinstance(v, str) and MARCADOR.search(v)) + \
        sorted(c for c, v in hojas.items() if isinstance(v, list) and any(isinstance(x, str) and MARCADOR.search(x) for x in v))
    if con_marcador or MARCADOR.search(texto):
        rev.errores.append("quedan marcadores `<<…>>` de la plantilla" + (f" en: {', '.join(con_marcador)}" if con_marcador else ""))
    if hojas.get("agentes_del_proyecto") is True:
        tope = hojas.get("gasto.tope_mensual_usd")
        if isinstance(tope, bool) or not isinstance(tope, (int, float)) or tope <= 0:
            rev.errores.append("la obra trae agentes del proyecto y falta `gasto.tope_mensual_usd` (un número mayor que cero, A104)")
    rev.ok = not rev.faltan and not rev.errores
    return rev


def revisar_archivo(ruta: str | Path, piso: str) -> Revision:
    f = Path(ruta)
    if not f.is_file():
        rev = Revision(piso=piso, ok=False)
        rev.errores.append(f"no encuentro la ficha de parámetros: {f.name}")
        return rev
    return revisar(f.read_text(encoding="utf-8", errors="replace"), piso)
