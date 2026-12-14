r"""Verificador de fuentes: comprueba contra datos reales lo que un agente afirma (control de alucinaciones, punto A7).

Un modelo a veces inventa con seguridad. La defensa tiene cuatro partes (checklist A7):
  1. se le pide responder solo con datos de herramientas o documentos;
  2. su resultado trae un campo `fuentes`: cada cifra, archivo, decisión o cita que afirma, con su referencia;
  3. **el código verifica cada fuente contra el sistema de registro** (este módulo), sin llamar a Claude;
  4. «no sé» o «supuesto» es una respuesta permitida: afirmar sin fuente es lo que no se permite.

Una fuente es {"afirmacion", "tipo", "referencia", y según el tipo "contiene", "clave", "valor"}:
  - `archivo`:  `referencia` es una ruta de la copia de trabajo. Existe, y si trae `contiene`, ese texto aparece en el archivo.
  - `cifra`:    `referencia` es un archivo JSON (por ejemplo una medición), `clave` la ruta dentro de él (`A_recuperacion.hit_rate_at_k`)
                y `valor` lo que el agente dice que vale. Se compara con lo que dice el archivo.
  - `decision`: `referencia` es el id de una decisión (`A47`) de `DECISIONES.md`. Existe y no está reemplazada (tachada).
  - `cita`:     `referencia` es `ruta#sección`, como las que devuelve el RAG. El archivo existe y esa sección también.

Cada fuente sale **verificada** (True), **falsa** (False: la fuente no existe o no dice lo que el agente dice) o **sin comprobar** (None: no se pudo decidir,
por ejemplo un archivo demasiado grande). Una fuente sin comprobar nunca se cuenta como verificada.

Límite honesto: verifica lo que el agente **cita**. Lo que afirma sin citar no lo ve el código; eso lo mira el juez (criterio E7 de las rúbricas).
"""
from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path

TIPOS = ("archivo", "cifra", "decision", "cita")
MAX_FUENTES = 30
MAX_BYTES = 2_000_000


@dataclass
class Veredicto:
    ok: bool | None
    motivo: str


def _plano(s: str) -> str:
    """Minúsculas, sin tildes y con los espacios juntos: para buscar un texto aunque cambie el formato."""
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode("ascii").lower()
    return re.sub(r"\s+", " ", s)


def _resolver(ref: str, raices: list[Path]) -> Path | None:
    """La ruta dentro de alguna raíz permitida; nunca fuera de ellas (una referencia con `..` no sale de la copia)."""
    ref = str(ref).strip().replace("\\", "/")
    if not ref or ref.startswith("/") or re.match(r"^[A-Za-z]:", ref):
        return None
    for raiz in raices:
        base = Path(raiz).resolve()
        candidato = (base / ref).resolve()
        try:
            candidato.relative_to(base)
        except ValueError:
            continue
        if candidato.is_file():
            return candidato
    return None


def _leer(ruta: Path) -> str | None:
    if ruta.stat().st_size > MAX_BYTES:
        return None
    try:
        return ruta.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        return None


def numero(texto) -> tuple[float, bool] | None:
    """(valor, traía %) de un número escrito a la colombiana o a la inglesa: «78,1 %», «0,781», «1.402.000», «$ 3,78», «0.781»."""
    if isinstance(texto, bool):
        return None
    if isinstance(texto, (int, float)):
        return float(texto), False
    t = str(texto).strip()
    porcentaje = "%" in t
    t = re.sub(r"[^\d,.\-]", "", t)
    if not t or not re.search(r"\d", t):
        return None
    if "," in t and "." in t:
        t = t.replace(".", "").replace(",", ".") if t.rfind(",") > t.rfind(".") else t.replace(",", "")
    elif "," in t:
        t = t.replace(",", ".") if t.count(",") == 1 else t.replace(",", "")
    elif re.fullmatch(r"-?[1-9]\d{0,2}(\.\d{3})+", t):    # «1.402.000» son miles; «0.781» es un decimal
        t = t.replace(".", "")
    try:
        return float(t), porcentaje
    except ValueError:
        return None


def _iguales(dicho, real, tolerancia: float = 0.005) -> bool:
    """El agente dice `dicho` y el archivo dice `real`. Un porcentaje se compara como porcentaje o como fracción, y se tolera un 0,5 % de error relativo."""
    d, r = numero(dicho), numero(real)
    if d is None or r is None:
        return _plano(str(dicho)) == _plano(str(real))
    (dv, dp), (rv, _) = d, r
    candidatos = {dv}
    if dp or (rv <= 1 and dv > 1):
        candidatos.add(dv / 100)
    if rv > 1 and dv <= 1 and dp is False:
        candidatos.add(dv * 100)
    return any(abs(c - rv) <= max(abs(rv) * tolerancia, 0.0005) for c in candidatos)


def _por_clave(datos, clave: str):
    actual = datos
    for parte in str(clave).split("."):
        if isinstance(actual, list) and parte.lstrip("-").isdigit() and -len(actual) <= int(parte) < len(actual):
            actual = actual[int(parte)]
        elif isinstance(actual, dict) and parte in actual:
            actual = actual[parte]
        else:
            raise KeyError(parte)
    return actual


def _archivo(f: dict, raices: list[Path]) -> Veredicto:
    ruta = _resolver(f.get("referencia", ""), raices)
    if ruta is None:
        return Veredicto(False, f"el archivo «{f.get('referencia', '')}» no existe en la copia")
    if f.get("contiene"):
        texto = _leer(ruta)
        if texto is None:
            return Veredicto(None, "el archivo es binario o demasiado grande para buscar dentro")
        if _plano(str(f["contiene"])) not in _plano(texto):
            return Veredicto(False, f"«{f['referencia']}» existe, pero no contiene el texto citado")
    return Veredicto(True, "el archivo existe" + (" y contiene lo citado" if f.get("contiene") else ""))


def _cifra(f: dict, raices: list[Path]) -> Veredicto:
    ruta = _resolver(f.get("referencia", ""), raices)
    if ruta is None:
        return Veredicto(False, f"el archivo de la medición «{f.get('referencia', '')}» no existe en la copia")
    if "clave" not in f or "valor" not in f:
        return Veredicto(False, "una cifra necesita `clave` y `valor` para poder comprobarse")
    texto = _leer(ruta)
    if texto is None:
        return Veredicto(None, "el archivo es demasiado grande para leerlo")
    try:
        real = _por_clave(json.loads(texto), f["clave"])
    except ValueError:
        return Veredicto(False, f"«{f['referencia']}» no es un JSON válido")
    except KeyError:
        return Veredicto(False, f"la clave «{f['clave']}» no existe en «{f['referencia']}»")
    if isinstance(real, (dict, list)):
        return Veredicto(False, f"la clave «{f['clave']}» no es un valor, es un grupo")
    return Veredicto(True, "la cifra coincide con el archivo") if _iguales(f["valor"], real) else \
        Veredicto(False, f"el agente dice {f['valor']} y «{f['referencia']}» dice {real} en «{f['clave']}»")


def _decision(f: dict, raices: list[Path]) -> Veredicto:
    ruta = _resolver("DECISIONES.md", raices)
    if ruta is None:
        return Veredicto(None, "no hay DECISIONES.md en la copia")
    texto = _leer(ruta) or ""
    id_ = str(f.get("referencia", "")).strip()
    fila = next((l for l in texto.splitlines() if re.match(rf"^\|\s*~*\s*{re.escape(id_)}\s*~*\s*\|", l)), None)
    if not id_ or fila is None:
        return Veredicto(False, f"la decisión «{id_}» no existe en DECISIONES.md")
    if re.match(r"^\|\s*~~", fila):
        return Veredicto(False, f"la decisión «{id_}» está reemplazada (tachada)")
    if f.get("contiene") and _plano(str(f["contiene"])) not in _plano(fila):
        return Veredicto(False, f"la decisión «{id_}» existe, pero no dice lo citado")
    return Veredicto(True, "la decisión existe y está vigente")


def _cita(f: dict, raices: list[Path]) -> Veredicto:
    ref = str(f.get("referencia", ""))
    archivo, _, seccion = ref.partition("#")
    ruta = _resolver(archivo, raices)
    if ruta is None:
        return Veredicto(False, f"el archivo de la cita «{archivo}» no existe en la copia")
    if not seccion:
        return Veredicto(True, "el archivo existe (la cita no trae sección)")
    texto = _leer(ruta)
    if texto is None:
        return Veredicto(None, "el archivo es binario o demasiado grande para buscar la sección")
    buscada = _plano(seccion)
    encabezados = [_plano(l.lstrip("#").strip()) for l in texto.splitlines() if l.lstrip().startswith("#")]
    filas = [_plano(l) for l in texto.splitlines() if re.match(r"^\|\s*[A-Z]{1,2}\d+\s*\|", l)]    # decisiones y criterios: `A47`, `E1`
    # El RAG cita la sección con sus títulos padres: «Reglas del piso Datos › Trabajo». Cada título de la ruta tiene que
    # existir; se comparan sin espacios porque el troceador quita marcas entre palabras («7.5 Departamento» → «7.5Departamento»).
    junto = [e.replace(" ", "") for e in encabezados]
    partes = [_plano(p).replace(" ", "") for p in seccion.split("›") if p.strip()]   # se separa antes: _plano borra el «›»
    ruta_ok = len(partes) > 1 and all(any(p in e for e in junto) for p in partes)
    ok = ruta_ok or any(buscada in e for e in encabezados) or any(re.match(rf"^\|\s*{re.escape(buscada)}\s*\|", fl) for fl in filas)
    return Veredicto(True, "el archivo y la sección existen") if ok else Veredicto(False, f"«{archivo}» existe, pero no tiene la sección «{seccion}»")


COMPROBADORES = {"archivo": _archivo, "cifra": _cifra, "decision": _decision, "cita": _cita}


def verificar(fuentes, raices: list[Path]) -> list[dict]:
    """Verifica cada fuente. Devuelve, en el mismo orden: {"i", "tipo", "ok" (True | False | None), "motivo"}.
    Una fuente mal formada, de un tipo desconocido o que rompe el comprobador sale **falsa** o sin comprobar, nunca verificada."""
    if not isinstance(fuentes, list):
        return []
    out = []
    for i, f in enumerate(fuentes[:MAX_FUENTES]):
        if not isinstance(f, dict):
            out.append({"i": i, "tipo": None, "ok": False, "motivo": "la fuente no tiene el formato pedido"})
            continue
        tipo = f.get("tipo")
        fn = COMPROBADORES.get(tipo)
        if fn is None:
            out.append({"i": i, "tipo": tipo, "ok": False, "motivo": f"tipo de fuente desconocido: {tipo!r} (los válidos: {', '.join(TIPOS)})"})
            continue
        try:
            v = fn(f, raices)
        except Exception as e:  # noqa: BLE001 — un comprobador roto no tumba la corrida: la fuente queda sin comprobar
            v = Veredicto(None, f"no se pudo comprobar ({type(e).__name__})")
        out.append({"i": i, "tipo": tipo, "ok": v.ok, "motivo": v.motivo})
    return out


def resumen(resultados: list[dict]) -> dict:
    """Solo cantidades e índices: es lo que va a la traza (nunca el texto de la afirmación)."""
    return {"total": len(resultados), "verificadas": sum(1 for r in resultados if r["ok"] is True),
            "falsas": sum(1 for r in resultados if r["ok"] is False), "sin_comprobar": sum(1 for r in resultados if r["ok"] is None),
            "indices_falsos": [r["i"] for r in resultados if r["ok"] is False]}
