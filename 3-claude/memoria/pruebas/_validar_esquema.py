"""Validador mínimo de JSON Schema con la biblioteca estándar (no hay `jsonschema` instalado). Lo usa test_archivador.py.

    python -I _validar_esquema.py <esquema.json> <datos.json>

Entiende solo lo que usan nuestros contratos: type, required, additionalProperties, properties, items, enum, const, minimum, $ref y oneOf."""
import json
import sys


TIPOS = {"object": dict, "array": list, "string": str, "boolean": bool, "null": type(None)}


def tipo_ok(v, t):
    if t == "integer":
        return isinstance(v, int) and not isinstance(v, bool)
    if t == "number":
        return isinstance(v, (int, float)) and not isinstance(v, bool)
    return isinstance(v, TIPOS[t])


def val(v, s, raiz, ruta, errores):
    if "$ref" in s:
        s = {**raiz["$defs"][s["$ref"].split("/")[-1]], **{k: x for k, x in s.items() if k != "$ref"}}
    if "oneOf" in s:
        ok = [i for i, o in enumerate(s["oneOf"]) if not val(v, o, raiz, ruta, [])]
        if len(ok) != 1:
            errores.append(f"{ruta}: oneOf coincide con {len(ok)}")
        return errores
    if "type" in s:
        ts = s["type"] if isinstance(s["type"], list) else [s["type"]]
        if not any(tipo_ok(v, t) for t in ts):
            errores.append(f"{ruta}: tipo {type(v).__name__} no es {ts}")
            return errores
    if "const" in s and v != s["const"]:
        errores.append(f"{ruta}: no es {s['const']}")
    if "enum" in s and v not in s["enum"]:
        errores.append(f"{ruta}: {v!r} no está en enum")
    if "minimum" in s and isinstance(v, (int, float)) and v < s["minimum"]:
        errores.append(f"{ruta}: menor que {s['minimum']}")
    if isinstance(v, dict):
        for r in s.get("required", []):
            if r not in v:
                errores.append(f"{ruta}: falta {r}")
        props = s.get("properties", {})
        for k, x in v.items():
            if k in props:
                val(x, props[k], raiz, f"{ruta}.{k}", errores)
            elif s.get("additionalProperties") is False:
                errores.append(f"{ruta}: sobra {k}")
    if isinstance(v, list) and "items" in s:
        for i, x in enumerate(v):
            val(x, s["items"], raiz, f"{ruta}[{i}]", errores)
    return errores


schema = json.load(open(sys.argv[1], encoding="utf-8"))
dato = json.load(open(sys.argv[2], encoding="utf-8"))
e = val(dato, schema, schema, "$", [])
print("\n".join(e) if e else "valida OK")
sys.exit(1 if e else 0)
