"""Lee el encabezado de un perfil de agente (archivo markdown con frontmatter simple).

Solo toma lo que el motor necesita: id, rol, modelo y tope de tokens. El resto del
perfil (instrucciones, permisos en texto) lo usa el ejecutor real, no el motor.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

MODELOS = {"opus", "sonnet", "haiku"}
TOPE_POR_DEFECTO = 40_000  # tokens por llamada a un agente (decisión A15)


class PerfilInvalido(ValueError):
    pass


@dataclass(frozen=True)
class Perfil:
    id: str
    nombre: str
    rol: str
    modelo: str
    tope_tokens_por_llamada: int
    orquestaciones: tuple[str, ...]
    ruta: Path
    version: str = "sin versión"   # la de su ficha: la traza la anota para poder comparar prompts
    estado: str = ""               # borrador o vigente


def _lista(valor: str) -> tuple[str, ...]:
    valor = valor.strip()
    if valor.startswith("[") and valor.endswith("]"):
        valor = valor[1:-1]
    return tuple(x.strip() for x in valor.split(",") if x.strip())


def cargar_perfil(ruta: Path) -> Perfil:
    texto = Path(ruta).read_text(encoding="utf-8")
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n", texto, flags=re.S)
    if not m:
        raise PerfilInvalido(f"{ruta}: no tiene encabezado")
    datos: dict[str, str] = {}
    for linea in m.group(1).splitlines():
        if ":" in linea:
            clave, valor = linea.split(":", 1)
            datos[clave.strip()] = valor.strip()
    for obligatorio in ("id", "rol", "modelo"):
        if not datos.get(obligatorio):
            raise PerfilInvalido(f"{ruta}: falta '{obligatorio}'")
    if datos["modelo"] not in MODELOS:
        raise PerfilInvalido(f"{ruta}: modelo '{datos['modelo']}' no es opus, sonnet ni haiku")
    if datos["id"] != Path(ruta).stem:
        raise PerfilInvalido(f"{ruta}: el id '{datos['id']}' debe ser el nombre del archivo")
    return Perfil(
        id=datos["id"],
        nombre=datos.get("nombre", datos["id"]),
        rol=datos["rol"],
        modelo=datos["modelo"],
        tope_tokens_por_llamada=int(datos.get("tope_tokens_por_llamada", TOPE_POR_DEFECTO)),
        orquestaciones=_lista(datos.get("orquestaciones", "")),
        ruta=Path(ruta),
        version=datos.get("version") or "sin versión",
        estado=datos.get("estado", ""),
    )


def cargar_perfiles(carpeta_agentes: Path) -> dict[str, Perfil]:
    perfiles = {}
    for archivo in sorted(Path(carpeta_agentes).glob("*.md")):
        if archivo.name.startswith("_"):  # marcadores como _VACIA.md no son agentes
            continue
        p = cargar_perfil(archivo)
        perfiles[p.id] = p
    return perfiles
