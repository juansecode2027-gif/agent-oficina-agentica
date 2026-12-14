r"""Las reglas de A103 para lo que nuestros agentes dejan en la oficina, en todos los departamentos.

El trabajo de los agentes (diagnósticos, planes, reportes, hallazgos) se queda en la oficina para mejorarlos. Antes de
guardarlo, al cerrar cada corrida, se revisa todo `documentos/`:

1. **Nunca secretos ni datos personales.** Lo que parece una llave, una contraseña o un correo se tapa en el propio
   documento (`[SECRETO]`, `[CORREO]`). El informe dice en qué archivo y qué tipo, nunca el valor.
2. **Citar, no copiar.** En una obra sobre un proyecto externo, un bloque de código de más de `MAX_LINEAS_BLOQUE` líneas
   en un documento es un aviso: el análisis tiene que decir archivo y línea, no pegar el código del proyecto. No se borra
   (puede ser legítimo); queda en el informe para revisarlo.
3. **Ordenado por proyecto** lo resuelve el lanzador (`proyecto` en el meta de cada corrida).

Las plantillas del piso (`entrada/plantillas/`) son de la oficina y no se revisan.
"""
from __future__ import annotations

import re
from pathlib import Path

from comprobaciones import PATRONES_SECRETOS

CORREO = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b")
# Correos que no son de nadie: dominios de ejemplo y las direcciones automáticas de GitHub y de la firma de los commits.
CORREO_SIN_DUENO = re.compile(r"@(?:example\.(?:com|org|net)|anthropic\.com|users\.noreply\.github\.com)$", re.I)
EXT_TEXTO = {".md", ".txt", ".json", ".jsonl", ".yaml", ".yml", ".csv", ".log", ".html"}
MAX_LINEAS_BLOQUE = 30
BLOQUE = re.compile(r"^(```|~~~)[^\n]*\n(.*?)^\1\s*$", re.M | re.S)


def _archivos(docs: Path) -> list[Path]:
    if not docs.is_dir():
        return []
    return [f for f in sorted(docs.rglob("*"))
            if f.is_file() and f.suffix.lower() in EXT_TEXTO and "plantillas" not in f.relative_to(docs).parts[:2]]


def _tapar(texto: str) -> tuple[str, list[str], int]:
    nombres = [n for n, p in PATRONES_SECRETOS if p.search(texto)]
    for _, p in PATRONES_SECRETOS:
        texto = p.sub("[SECRETO]", texto)
    correos = 0

    def correo(m):
        nonlocal correos
        if CORREO_SIN_DUENO.search(m.group(0)):
            return m.group(0)
        correos += 1
        return "[CORREO]"

    return CORREO.sub(correo, texto), nombres, correos


def revisar_documentos(docs: Path, *, externo: bool, tapar: bool = True) -> dict:
    """Revisa (y con `tapar`, corrige) los documentos de una corrida. Devuelve un informe sin valores:
    {"revisados", "secretos": {archivo: [tipos]}, "correos": {archivo: n}, "bloques_largos": {archivo: líneas}, "tapados": [archivos]}."""
    informe: dict = {"revisados": 0, "secretos": {}, "correos": {}, "bloques_largos": {}, "tapados": []}
    for f in _archivos(Path(docs)):
        rel = f.relative_to(docs).as_posix()
        texto = f.read_text(encoding="utf-8", errors="replace")
        informe["revisados"] += 1
        limpio, nombres, correos = _tapar(texto)
        if nombres:
            informe["secretos"][rel] = nombres
        if correos:
            informe["correos"][rel] = correos
        if tapar and limpio != texto:
            f.write_text(limpio, encoding="utf-8")
            informe["tapados"].append(rel)
        if externo:
            largo = max((m.group(2).count("\n") for m in BLOQUE.finditer(texto)), default=0)
            if largo > MAX_LINEAS_BLOQUE:
                informe["bloques_largos"][rel] = largo
    return informe


def resumir(informe: dict) -> str:
    partes = []
    if informe["secretos"]:
        partes.append(f"tapé posibles secretos en {len(informe['secretos'])} documento(s)")
    if informe["correos"]:
        partes.append(f"tapé {sum(informe['correos'].values())} correo(s) en {len(informe['correos'])} documento(s)")
    if informe["bloques_largos"]:
        partes.append(f"{len(informe['bloques_largos'])} documento(s) copian bloques largos de código (citar archivo y línea, no copiar)")
    return (f"Documentos revisados ({informe['revisados']}): " + ("; ".join(partes) if partes else "sin secretos, correos ni copias largas"))
