"""Datos del panel del ARCHIVADOR GENERAL (decisión A34; contrato en `2-contrato/archivador.md`).

Recorre las carpetas de corridas (`<raíz>/<corrida>/documentos/<agente>/<archivo>`) SIN moverlas ni abrirlas: solo lee nombres,
tamaños y fechas, más la traza de cada corrida para saber su oficina, su estado y qué archivos son entregables.

  entregable  la traza lo nombra como el documento de un paso (`paso_terminado.documento`)
  interno     todo lo demás (instrucciones, salidas crudas, registros de la guardia)

El estado de un archivo es el de su corrida. Nunca se lee el contenido de un documento: puede traer datos de los repositorios.
No llama a Claude. Solo biblioteca estándar.
"""
from __future__ import annotations

import hashlib
import json
import os
from datetime import datetime
from pathlib import Path

RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
GRUPOS = RAIZ_CLAUDE / "archivador" / "grupos.json"
MAX_ARCHIVOS = 2000
SIN_GRUPO = ("sin-grupo", "Sin grupo")

ESTADOS = [
    ("espera_aprobacion", "Espera tu visto bueno", "atencion", "ambar"),
    ("en_curso", "En curso", "atencion", "ambar"),
    ("pausada", "Pausada", "atencion", "ambar"),
    ("aprobada", "Aprobada", "bien", "verde"),
    ("rechazada", "Rechazada", "problema", "rojo"),
    ("escalada", "Escalada a Juanse", "problema", "rojo"),
    ("tope", "Sin presupuesto de tokens", "problema", "rojo"),
    ("fallida", "Fallida", "problema", "rojo"),
    ("sin_traza", "Sin traza", "desconocido", "gris"),
]
GRUPO_DE = {i: g for i, _, g, _ in ESTADOS}
URGENCIA = ["problema", "atencion", "bien", "desconocido"]   # el más urgente manda en el color de un nodo


def raiz_corridas_por_defecto() -> Path:
    """La misma que usa el lanzador (`correr_fabrica.py`): OFICINA_RAIZ_CORRIDAS o `arnes/estado-local/corridas`."""
    return Path(os.environ.get("OFICINA_RAIZ_CORRIDAS") or RAIZ_CLAUDE / "arnes" / "estado-local" / "corridas")


def _grupos(ruta: Path) -> tuple[dict[str, tuple[str, str]], dict[str, str], dict[str, str]]:
    """(oficina → (id, nombre del edificio)), nombres de oficinas y nombres de edificios."""
    datos = json.loads(Path(ruta).read_text(encoding="utf-8")) if Path(ruta).is_file() else {"edificios": []}
    edif_de, nombres_ofi, nombres_edif = {}, {}, {}
    for e in datos["edificios"]:
        nombres_edif[e["id"]] = e["nombre"]
        for o in e["oficinas"]:
            edif_de[o["id"]] = (e["id"], e["nombre"])
            nombres_ofi[o["id"]] = o["nombre"]
    return edif_de, nombres_ofi, nombres_edif


def _nombres_agentes(raiz_claude: Path) -> dict[str, str]:
    """Nombre visible de cada agente, de sus fichas. Sin ficha, el filtro usa el id."""
    from perfil import cargar_perfiles
    nombres: dict[str, str] = {}
    for carpeta in sorted((raiz_claude / "departamentos").glob("*/agentes")):
        try:
            nombres.update({k: p.nombre for k, p in cargar_perfiles(carpeta).items()})
        except Exception:   # una ficha rota no debe tumbar el panel
            continue
    return nombres


def _iso(ts: float) -> str:
    return datetime.fromtimestamp(ts).astimezone().isoformat(timespec="seconds")


def _estado(eventos: list[dict]) -> tuple[str, str | None]:
    """(estado, etiqueta de la puerta que espera). Un estado final que el contrato no lista se muestra como «fallida»: así se mira."""
    fin = next((e for e in reversed(eventos) if e["tipo"] == "corrida_terminada"), None)
    if fin:
        e = fin.get("estado")
        return (e if e in GRUPO_DE and e not in ("espera_aprobacion", "en_curso", "sin_traza") else "fallida"), None
    pedidas = [e for e in eventos if e["tipo"] == "aprobacion_pedida"]
    if pedidas:
        ultima = pedidas[-1]
        if not any(e["tipo"] == "aprobacion_respondida" and e["seq"] > ultima["seq"] for e in eventos):
            return "espera_aprobacion", ultima.get("etiqueta")
    return "en_curso", None


def _leer_traza(corrida: str, raiz_trazas: Path | None) -> list[dict] | None:
    from trazas import leer
    try:
        return leer(corrida, raiz_trazas)
    except FileNotFoundError:
        return None


def _piso(corrida: Path, eventos: list[dict] | None) -> str | None:
    if eventos:
        ini = next((e for e in eventos if e["tipo"] == "corrida_iniciada"), None)
        if ini and ini.get("piso"):
            return ini["piso"]
    meta = corrida / "puntos-de-control" / "meta.json"
    if meta.is_file():
        try:
            return json.loads(meta.read_text(encoding="utf-8")).get("piso")
        except (OSError, ValueError):
            return None
    return None


def _peor(grupos: list[str]) -> str:
    return min(grupos, key=URGENCIA.index) if grupos else "desconocido"


def panel(raiz_claude: Path = RAIZ_CLAUDE, raiz_corridas: Path | None = None, raiz_trazas: Path | None = None,
          ahora: datetime | None = None, grupos: Path | None = None) -> dict:
    raiz_corridas = Path(raiz_corridas) if raiz_corridas else raiz_corridas_por_defecto()
    hoy = (ahora or datetime.now().astimezone()).date()
    edif_de, nombres_ofi, nombres_edif = _grupos(grupos or raiz_claude / "archivador" / "grupos.json")
    nombres_ag = _nombres_agentes(raiz_claude)

    corridas, archivos = [], []
    for carpeta in sorted(p for p in raiz_corridas.iterdir() if p.is_dir() and (p / "documentos").is_dir()) if raiz_corridas.is_dir() else []:
        eventos = _leer_traza(carpeta.name, raiz_trazas)
        piso = _piso(carpeta, eventos) or "desconocida"
        edif_id, _ = edif_de.get(piso, SIN_GRUPO)
        nombres_edif.setdefault(edif_id, SIN_GRUPO[1])
        nombres_ofi.setdefault(piso, piso)
        estado, etiqueta = _estado(eventos) if eventos else ("sin_traza", None)
        ini = next((e for e in eventos or [] if e["tipo"] == "corrida_iniciada"), None)
        fin = next((e for e in reversed(eventos or []) if e["tipo"] == "corrida_terminada"), None)
        orquestacion = (ini or {}).get("orquestacion")
        # lo que la traza dice que entregó cada agente, y los pasos que tuvieron que corregirse
        entrega = {}
        for e in eventos or []:
            if e["tipo"] == "paso_terminado" and e.get("documento"):
                entrega[(e["agente"], Path(str(e["documento"])).name)] = (e["paso"], e["seq"])
        devueltos = {p for e in eventos or [] if e["tipo"] == "correccion" for p in e.get("vuelve_a") or []}
        propios = []
        for f in sorted(p for p in (carpeta / "documentos").rglob("*") if p.is_file() and not p.is_symlink()):
            rel = f.relative_to(carpeta / "documentos")
            agente = rel.parts[0]
            paso, seq = entrega.get((agente, f.name), (None, None))
            st = f.stat()
            propios.append({
                "id": hashlib.sha256(f"{carpeta.name}/{rel.as_posix()}".encode()).hexdigest()[:12],
                "nombre": f.name, "tipo": f.suffix.lstrip(".").lower(), "clase": "entregable" if seq else "interno", "bytes": st.st_size,
                "modificado": _iso(st.st_mtime), "ruta": f"{carpeta.name}/documentos/{rel.as_posix()}", "corrida": carpeta.name,
                "edificio": edif_id, "oficina": piso, "orquestacion": orquestacion, "agente": agente, "paso": paso, "estado": estado,
                "devuelto": bool(paso and paso in devueltos), "traza": {"corrida": carpeta.name, "seq": seq} if seq else None})
        archivos += propios
        corridas.append({"id": carpeta.name, "edificio": edif_id, "oficina": piso, "orquestacion": orquestacion, "estado": estado,
                         "inicio": (ini or {}).get("ts"), "fin": (fin or {}).get("ts"),
                         "archivos": sum(1 for a in propios if a["clase"] == "entregable"),
                         "accion": {"tipo": "ir_al_tablero", "corrida": carpeta.name, "etiqueta": etiqueta} if estado == "espera_aprobacion" else None})

    archivos.sort(key=lambda a: a["modificado"], reverse=True)
    entregables = [a for a in archivos if a["clase"] == "entregable"]
    arbol = []
    for eid in sorted({c["edificio"] for c in corridas}, key=lambda i: (i == SIN_GRUPO[0], list(nombres_edif).index(i) if i in nombres_edif else 99)):
        ofis = []
        for oid in sorted({c["oficina"] for c in corridas if c["edificio"] == eid}):
            hijos = [{"id": c["id"], "nombre": c["id"], "nivel": "corrida", "archivos": c["archivos"], "grupo_estado": GRUPO_DE[c["estado"]], "hijos": []}
                     for c in corridas if c["oficina"] == oid and c["edificio"] == eid]
            ofis.append({"id": oid, "nombre": nombres_ofi[oid], "nivel": "oficina", "archivos": sum(h["archivos"] for h in hijos),
                         "grupo_estado": _peor([h["grupo_estado"] for h in hijos]), "hijos": hijos})
        arbol.append({"id": eid, "nombre": nombres_edif[eid], "nivel": "edificio", "archivos": sum(o["archivos"] for o in ofis),
                      "grupo_estado": _peor([o["grupo_estado"] for o in ofis]), "hijos": ofis})

    usados = lambda campo: sorted({a[campo] for a in archivos})
    return {
        "ejemplo": False, "raiz": str(raiz_corridas), "truncado": len(archivos) > MAX_ARCHIVOS,
        "resumen": {"archivos": len(archivos), "entregables": len(entregables), "internos": len(archivos) - len(entregables),
                    "hoy": sum(1 for a in entregables if datetime.fromisoformat(a["modificado"]).date() == hoy),
                    "esperan_aprobacion": sum(1 for c in corridas if c["estado"] == "espera_aprobacion"),
                    "con_problema": sum(1 for c in corridas if GRUPO_DE[c["estado"]] == "problema"),
                    "devueltos": sum(1 for a in entregables if a["devuelto"]), "corridas": len(corridas), "bytes": sum(a["bytes"] for a in archivos)},
        "filtros": {"edificios": [{"id": i, "nombre": nombres_edif[i]} for i in sorted({c["edificio"] for c in corridas})],
                    "oficinas": [{"id": i, "nombre": nombres_ofi[i]} for i in sorted({c["oficina"] for c in corridas})],
                    "agentes": [{"id": i, "nombre": nombres_ag.get(i, i)} for i in usados("agente")],
                    "tipos": usados("tipo"),
                    "estados": [{"id": i, "nombre": n, "grupo": g, "color": c} for i, n, g, c in ESTADOS]},
        "arbol": arbol, "corridas": corridas, "archivos": archivos[:MAX_ARCHIVOS],
    }
