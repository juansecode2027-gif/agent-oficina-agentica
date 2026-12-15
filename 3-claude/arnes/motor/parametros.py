r"""Ficha de parámetros de un proyecto (decisión A104, pendiente 3 de A100).

Es lo único que un proyecto le entrega a la oficina antes de una obra (y es un formulario por departamento, A106): un YAML por departamento, dentro del propio
repositorio del proyecto (el de DevOps es `ops/parametros.yaml`). Todos llevan el mismo encabezado (`formato`, `version`,
`piso`, `proyecto`); cada piso dice qué campos son obligatorios y cuáles son opcionales, con su valor por defecto.

`revisar()` se corre antes de gastar un solo token: si falta un obligatorio, la corrida no empieza. Nunca devuelve
valores, solo nombres de campos: lo que sale de aquí puede ir a la traza.

Dos mecanismos para que el formulario de un piso no pregunte lo que ya se sabe (A106):

* **Perfil de stack:** un valor (`stack.perfil: supabase-express`) trae los campos que ese stack ya decide. Con `otro`, esos campos
  vuelven a ser obligatorios.
* **Datos compartidos:** un dato vive una sola vez, en el formulario de su dueño (la fuente; hoy DevOps). El de otro piso lo trae en
  un bloque `desde_devops`, que es una copia de solo lectura: `revisar(..., fuente=...)` comprueba que coincida y, si alguien la tocó
  a mano, la revisión no pasa; `rellenar_copias()` la rellena sola desde la fuente.

La oficina no instala PyYAML, así que se lee un YAML sencillo: mapas con sangría de espacios, listas con `- ` de valores
sueltos, textos con o sin comillas, números, `true`/`false`/`null` y comentarios con `#`. Lo que no entra en eso se
rechaza con su número de línea, en vez de leerlo mal.
"""
from __future__ import annotations

import json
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
OBLIGATORIOS["backend-apis"] = ("stack.perfil", "autenticacion.tipo", "api.contrato")
OPCIONALES["backend-apis"] = {
    "rutas.codigo": "detectar", "api.estilo": "rest", "api.version": "v1", "rendimiento.tiempo_maximo_ms": 500, "limites.por_minuto": None,
    "colas": "ninguna", "cache": "ninguna", "registros.formato": "json",
}
# Perfiles de stack (A106): por piso, el campo que lo elige, y por perfil lo que ese stack ya decide. Lo que el perfil trae no se pregunta;
# con `otro` (el proyecto ya usa otra cosa y se respeta, regla 15 del piso) hay que escribirlo todo.
CAMPO_PERFIL: dict[str, str] = {"backend-apis": "stack.perfil"}
PERFIL_LIBRE = "otro"
PERFILES: dict[str, dict[str, dict[str, object]]] = {
    "backend-apis": {
        "supabase-express": {
            "stack.lenguaje": "typescript", "stack.framework": "express", "rutas.migraciones": "supabase/migrations",
            # SUPABASE_DB_URL no va aquí: es del flujo de publicación (aplica las migraciones) y su dueño es DevOps (A108)
            "secretos": ["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"],
        },
    },
}
# Lo que un perfil trae y, sin perfil (`otro`), pasa a ser obligatorio.
DEL_PERFIL: dict[str, tuple[str, ...]] = {"backend-apis": ("stack.lenguaje", "stack.framework", "rutas.migraciones", "secretos")}
# Con qué perfil es coherente cada valor que viene de la fuente: `supabase-express` pide que DevOps declare Supabase.
PERFIL_PIDE_FUENTE: dict[str, dict[str, dict[str, object]]] = {
    "backend-apis": {"supabase-express": {"base_de_datos": "supabase"}},
}
# Valores permitidos: nombre del campo → los que se aceptan (el error nombra el campo, nunca el valor).
VALORES: dict[str, dict[str, tuple]] = {
    "backend-apis": {"stack.perfil": ("supabase-express", PERFIL_LIBRE), "autenticacion.tipo": ("ninguna", "supabase-auth", "otra"),
                     "api.estilo": ("rest", "graphql")},
}
# Datos compartidos (A106): el bloque `desde_<fuente>` de la ficha del piso son copias de solo lectura de la ficha del dueño.
# piso → (piso fuente, {campo de la copia: campo de la fuente})
BLOQUE_COPIA = "desde_devops"
COPIAS: dict[str, tuple[str, dict[str, str]]] = {
    "backend-apis": ("devops-cloud", {"base_de_datos": "plataforma.base_de_datos", "node": "plataforma.herramientas.node"}),
}
# Cobertura (A108): si un campo tiene cierto valor, una lista tiene que traer cierto nombre. Con Supabase, el flujo de publicación
# aplica las migraciones con SUPABASE_DB_URL: si DevOps no la lista, la publicación no podría migrar.
COBERTURA: dict[str, tuple[tuple[str, object, str, str], ...]] = {
    "devops-cloud": (("plataforma.base_de_datos", "supabase", "secretos", "SUPABASE_DB_URL"),),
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
    del_perfil: list[str] = field(default_factory=list)      # campos que no se pidieron porque los trae el perfil de stack (A106)

    def para_traza(self) -> dict:
        return {"piso": self.piso, "ok": self.ok, "faltan": self.faltan, "errores": self.errores, "desconocidos": self.desconocidos,
                "por_defecto": self.por_defecto, "claves": self.claves, "del_perfil": self.del_perfil}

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


def revisar(texto: str, piso: str, fuente: str | None = None) -> Revision:
    """Revisa la ficha de `piso`. `ok` es False si falta un obligatorio, el encabezado no corresponde, quedan marcadores de
    las plantillas, la obra trae agentes sin tope de gasto, un valor no es de los permitidos o una copia de solo lectura no
    coincide con su fuente. `fuente` es el texto de la ficha dueña de los datos compartidos (DevOps). Ningún mensaje incluye un valor."""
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
    campo_perfil = CAMPO_PERFIL.get(piso)
    perfil = hojas.get(campo_perfil) if campo_perfil else None
    perfil_conocido = campo_perfil is not None and perfil in PERFILES.get(piso, {})
    pedidos_al_perfil = DEL_PERFIL.get(piso, ())
    if campo_perfil is not None and not perfil_conocido:
        obligatorios += pedidos_al_perfil   # sin un perfil que los traiga («otro» o ninguno), hay que escribirlos
    elif perfil_conocido:
        rev.del_perfil = sorted(c for c in pedidos_al_perfil if _vacio(hojas.get(c)))
    rev.faltan = [c for c in obligatorios if _vacio(hojas.get(c))]
    opcionales = {**COMUNES_OPCIONALES, **OPCIONALES.get(piso, {})}
    rev.por_defecto = sorted(c for c in opcionales if c not in hojas)
    copias = COPIAS.get(piso)
    campos_copia = {f"{BLOQUE_COPIA}.{c}" for c in copias[1]} if copias else set()
    conocidos = set(COMUNES) | set(obligatorios) | set(opcionales) | set(pedidos_al_perfil) | campos_copia
    if piso in OBLIGATORIOS:   # un piso sin formato propio no sabe qué campos son suyos: no avisa de desconocidos
        rev.desconocidos = sorted(c for c in hojas if c not in conocidos)
    for campo, permitidos in VALORES.get(piso, {}).items():
        if not _vacio(hojas.get(campo)) and hojas[campo] not in permitidos:
            rev.errores.append(f"`{campo}` tiene un valor que el piso no admite (admite: {', '.join(map(str, permitidos))})")
    if perfil_conocido and hojas.get("autenticacion.tipo") == "otra":
        rev.errores.append("`autenticacion.tipo` es `otra` pero el perfil es de Supabase; si el proyecto usa otro acceso, el perfil es `otro`")
    con_marcador = sorted(c for c, v in hojas.items() if isinstance(v, str) and MARCADOR.search(v)) + \
        sorted(c for c, v in hojas.items() if isinstance(v, list) and any(isinstance(x, str) and MARCADOR.search(x) for x in v))
    if con_marcador or MARCADOR.search(texto):
        rev.errores.append("quedan marcadores `<<…>>` de la plantilla" + (f" en: {', '.join(con_marcador)}" if con_marcador else ""))
    if hojas.get("agentes_del_proyecto") is True:
        tope = hojas.get("gasto.tope_mensual_usd")
        if isinstance(tope, bool) or not isinstance(tope, (int, float)) or tope <= 0:
            rev.errores.append("la obra trae agentes del proyecto y falta `gasto.tope_mensual_usd` (un número mayor que cero, A104)")
    for campo, valor, lista, nombre in COBERTURA.get(piso, ()):
        if hojas.get(campo) == valor and nombre not in (hojas.get(lista) or []):
            rev.errores.append(f"`{campo}` es `{valor}` y falta `{nombre}` en `{lista}`: sin ese nombre no se pueden aplicar las migraciones (A108)")
    if copias:
        rev.errores += _revisar_copias(hojas, piso, copias, fuente, perfil if perfil_conocido else None)
    rev.ok = not rev.faltan and not rev.errores
    return rev


def _valores_de_la_fuente(fuente: str, piso_fuente: str, mapa: dict[str, str]) -> tuple[dict[str, object], list[str]]:
    """Lee los datos compartidos de la ficha fuente. Si la fuente no sirve, no se puede confiar en nada que venga de ella."""
    rev = revisar(fuente, piso_fuente)
    if not rev.ok:
        return {}, [f"la ficha de {piso_fuente} (la fuente de los datos compartidos) no está completa: {rev.explicar()}"]
    opc = OPCIONALES.get(piso_fuente, {})
    hojas = _hojas(leer_yaml(fuente))
    return {c: hojas.get(origen, opc.get(origen)) for c, origen in mapa.items()}, []


def _secretos_del_piso(hojas: dict, piso: str, perfil: str | None) -> list[str]:
    """Los nombres de secretos que usa el piso: los que escribe la ficha o, si no escribe ninguno, los que trae su perfil."""
    propios = hojas.get("secretos")
    if not _vacio(propios):
        return list(propios) if isinstance(propios, list) else [propios]
    return list(PERFILES.get(piso, {}).get(perfil or "", {}).get("secretos", []))


def _revisar_copias(hojas: dict, piso: str, copias: tuple[str, dict[str, str]], fuente: str | None, perfil: str | None) -> list[str]:
    piso_fuente, mapa = copias
    if fuente is None:
        return [f"falta la ficha de {piso_fuente} (`--parametros-fuente`): de ahí salen los datos compartidos, que se escriben una sola vez"]
    valores, errores = _valores_de_la_fuente(fuente, piso_fuente, mapa)
    if errores:
        return errores
    for campo, esperado in valores.items():
        puesto = hojas.get(f"{BLOQUE_COPIA}.{campo}")
        if not _vacio(puesto) and puesto != esperado:
            errores.append(f"`{BLOQUE_COPIA}.{campo}` no coincide con la ficha de {piso_fuente}: es una copia de solo lectura; se cambia allá, no aquí")
    # A108: cada nombre de secreto tiene un solo dueño. Si el mismo nombre está en las dos fichas, se para (el nombre no es secreto).
    de_la_fuente = _hojas(leer_yaml(fuente)).get("secretos") or []
    repetidos = sorted(set(_secretos_del_piso(hojas, piso, perfil)) & set(de_la_fuente if isinstance(de_la_fuente, list) else [de_la_fuente]))
    if repetidos:
        errores.append(f"estos nombres de secretos están en esta ficha y en la de {piso_fuente}: {', '.join(repetidos)}; "
                       f"cada nombre tiene un solo dueño (A108): déjalo solo en una")
    for campo, pedido in PERFIL_PIDE_FUENTE.get(piso, {}).get(perfil or "", {}).items():
        if valores.get(campo) != pedido:
            errores.append(f"el perfil `{perfil}` pide que la ficha de {piso_fuente} declare `{mapa[campo]}` con el valor del perfil, y no es así")
    return errores


def _valor_yaml(v) -> str:
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return str(v)
    return json.dumps(str(v), ensure_ascii=False)


def rellenar_copias(texto: str, fuente: str, piso: str) -> str:
    """Devuelve la ficha de `piso` con el bloque `desde_<fuente>` rellenado desde la ficha fuente (nadie lo escribe a mano). Si la
    ficha no tiene datos compartidos o la fuente no sirve, la devuelve igual. El bloque va al final y sustituye al que hubiera."""
    copias = COPIAS.get(piso)
    if not copias:
        return texto
    valores, errores = _valores_de_la_fuente(fuente, copias[0], copias[1])
    if errores:
        return texto
    lineas, salida, dentro = texto.splitlines(), [], False
    for linea in lineas:
        if re.match(rf"^{BLOQUE_COPIA}\s*:", linea):
            dentro = True
            continue
        if dentro and (not linea.strip() or linea[0] in " \t"):
            continue
        dentro = False
        salida.append(linea)
    while salida and not salida[-1].strip():
        salida.pop()
    bloque = [f"{BLOQUE_COPIA}:                          # copia de solo lectura de la ficha de {copias[0]}; la oficina la rellena, no se edita"]
    bloque += [f"  {c}: {_valor_yaml(v)}" for c, v in valores.items()]
    return "\n".join(salida + [""] + bloque) + "\n"


def revisar_archivo(ruta: str | Path, piso: str, fuente: str | Path | None = None) -> Revision:
    f = Path(ruta)
    if not f.is_file():
        rev = Revision(piso=piso, ok=False)
        rev.errores.append(f"no encuentro la ficha de parámetros: {f.name}")
        return rev
    texto_fuente = None
    if fuente is not None:
        g = Path(fuente)
        if not g.is_file():
            rev = Revision(piso=piso, ok=False)
            rev.errores.append(f"no encuentro la ficha fuente de los datos compartidos: {g.name}")
            return rev
        texto_fuente = g.read_text(encoding="utf-8", errors="replace")
    return revisar(f.read_text(encoding="utf-8", errors="replace"), piso, texto_fuente)
