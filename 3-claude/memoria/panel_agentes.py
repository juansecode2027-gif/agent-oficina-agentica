"""Datos del PANEL PARA AGENTES DEL PROYECTO (oficina de AI Engineering).

Gemini dibuja el panel; este módulo publica lo que lo alimenta: departamentos → agentes → loops,
arnés, modelo, prompt, proceso y evals. Todo sale de los archivos de Claude (fichas, grafos, permisos,
catálogo). Lo que no existe sale vacío o con estado «pendiente»: nunca se inventa.

Estados de un loop: construido | diseñado | pendiente | no-aplica.
No llama a Claude. Solo biblioteca estándar.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from perfil import cargar_perfiles

VERSION_PANEL = 1
RAIZ_CLAUDE = Path(__file__).resolve().parents[1]
COLORES = {"agente": "#7F77DD", "verificacion": "#1D9E75", "eventos": "#D4537E", "mejora": "#7A8B00",
           "persona": "#D85A30", "registro": "#378ADD", "limites": "#BA7517", "entrada": "#8a8f99"}
BOTONES = {"ai-engineering": "AI ENGINEER Y LLMOPS", "frontend-ux": "AGENTES FRONTEND"}
LOOPS = {1: ("Loop 1 · agente", "agente"), 2: ("Loop 2 · verificación", "verificacion"),
         3: ("Loop 3 · eventos", "eventos"), 4: ("Loop 4 · mejora", "mejora")}
ORDEN_SECCIONES = ["Rol", "Qué recibe", "Qué entrega", "Qué puede hacer", "Qué no puede hacer", "Cuándo escala", "Revisión", "Instrucciones"]


def ejecutor_real_existe() -> bool:
    """El ejecutor que llama a Claude Code (agentes-sdk/ejecutor_claude_code.py): lo que separa «diseñado» de «construido» en el Loop 1."""
    return (RAIZ_CLAUDE / "agentes-sdk" / "ejecutor_claude_code.py").is_file()


def _json(ruta: Path) -> dict:
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.is_file() else {}


def _secciones(texto: str) -> dict[str, str]:
    """Las secciones «## N. Título» de una ficha, por título sin número."""
    out: dict[str, str] = {}
    for p in re.split(r"^## \d+\.\s*", texto, flags=re.M)[1:]:
        titulo, _, cuerpo = p.partition("\n")
        out[titulo.strip()] = cuerpo.split("\n---\nHistorial")[0].strip()
    return out


def _lista(cuerpo: str) -> list[str]:
    return [re.sub(r"^\s*[-*]\s*", "", l).strip() for l in cuerpo.splitlines() if re.match(r"^\s*[-*]\s+", l)]


def _loops_que_lleva(texto: str) -> tuple[list[int], str]:
    m = re.search(r"\*\*Loops que lleva:\*\*\s*([^\n]+)", texto)
    if not m:
        return [], ""
    linea = m.group(1).strip()
    llevados = re.split(r"[;(]", linea)[0]
    return sorted({int(n) for n in re.findall(r"\d", llevados)}), linea


def _una_linea(cuerpo: str, n: int = 160) -> str:
    primera = next((l.strip() for l in cuerpo.splitlines() if l.strip() and not l.startswith("**")), "")
    return primera if len(primera) <= n else primera[: n - 1] + "…"


def _herramientas(permisos: dict, catalogo: dict, agente: str) -> list[dict]:
    out = []
    for i in permisos.get("agentes", {}).get(agente, {}).get("herramientas", []):
        h = catalogo.get(i, {})
        out.append({"id": i, "nombre": h.get("nombre", i), "tipo": h.get("tipo", "desconocido"), "simple": h.get("hace", "")})
    return out


def _pieza(i: str, nombre: str, forma: str, simple: str, tecnico: str) -> dict:
    return {"id": i, "nombre": nombre, "forma": forma, "simple": simple, "tecnico": tecnico}


def _paso(titulo, piezas, aristas, simple, tecnico, hecho, por_que, mejorar) -> dict:
    return {"titulo": titulo, "piezas": piezas, "aristas": aristas, "simple": simple, "tecnico": tecnico,
            "que_se_hizo": hecho, "por_que": por_que, "como_mejorar": mejorar}


def _aristas(lista: list[tuple]) -> list[dict]:
    return [{"de": x[0], "a": x[1], "punteada": len(x) > 2} for x in lista]


def _loop1(a: dict, mejora: str) -> dict:
    herr = ", ".join(h["id"] for h in a["arnes"]["herramientas"]) or "las que defina su permiso"
    tope = a["modelo"]["tope_por_llamada"]
    recibe = "; ".join(a["recibe"]) or "su encargo"
    entrega = "; ".join(a["entrega"]) or "su entrega"
    piezas = [
        _pieza("tarea", "Encargo", "caja", "Lo que le pasan para trabajar.", "Entrada del paso en el grafo: " + recibe),
        _pieza("prompt", "Prompt", "caja", "Sus reglas: quién es y qué no puede hacer.", "Ficha del agente, secciones 1 a 9; instrucciones numeradas."),
        _pieza("modelo", "Modelo (" + a["modelo"]["familia"] + ")", "esfera", "El cerebro: decide si necesita una herramienta o ya puede entregar.", "LLM con tool calling; tope de %d tokens por llamada." % tope),
        _pieza("herramientas", "Herramientas", "caja", "Sus manos: solo las que su permiso le deja usar.", "Permiso por rol: " + herr),
        _pieza("entrega", "Entrega", "caja", "El borrador que pasaría al revisor.", entrega),
        _pieza("limites", "Límites", "caja", "Frenos para que no gire sin fin ni gaste de más.", "Tope por llamada %d; vueltas máximas %d; el trabajo tiene su propio tope." % (tope, a["arnes"]["vueltas_maximas"])),
        _pieza("registro", "Traza", "cilindro", "Cuaderno de todo lo que hizo.", "JSONL por corrida, siempre encendida (A37)."),
    ]
    aristas = [("tarea", "modelo"), ("prompt", "modelo"), ("modelo", "herramientas"), ("herramientas", "modelo"),
               ("modelo", "entrega"), ("limites", "modelo", True), ("modelo", "registro", True)]
    pasos = [
        _paso("Llega el encargo", ["tarea", "prompt", "modelo"], ["tarea>modelo", "prompt>modelo"],
              "El agente recibe lo que necesita y sus reglas.", "Contexto = prompt + encargo + definiciones de herramientas.",
              "Recibe: " + recibe + ".", "Lo que no está en el prompt ni en lo que recibe, no existe para el modelo.",
              "Revisar si el encargo trae todo lo que la ficha dice que recibe."),
        _paso("El modelo pide un dato", ["modelo", "herramientas"], ["modelo>herramientas", "herramientas>modelo"],
              "Si le falta algo, usa una herramienta permitida y lee el resultado.", "Respuesta con tool_calls; el resultado vuelve como observación y el ciclo sigue.",
              "Herramientas disponibles: " + herr + ".", "Cada herramienta es un permiso: dar de más es riesgo, dar de menos lo frena.",
              "Quitar las herramientas que nunca usa en las trazas (cuando existan)."),
        _paso("Entrega el borrador", ["modelo", "entrega", "limites"], ["modelo>entrega"],
              "Cuando ya tiene lo que necesita, entrega sin pedir más herramientas.", "Condición de parada: respuesta sin tool_calls.",
              "Entrega: " + entrega + ".", "Nada va directo a Juanse: primero lo mira otro agente.", mejora),
        _paso("Todo queda en la traza", ["modelo", "registro"], ["modelo>registro"],
              "Cada llamada y cada herramienta queda anotada.", "Evento por llamada con tokens, tope y responsable.",
              "Se escribe la traza de la corrida.", "Sin trazas no hay evals ni mejora (Loop 4).", "Anotar en la traza el motivo de cada herramienta pedida."),
    ]
    real = ejecutor_real_existe()
    return {"n": 1, "nombre": LOOPS[1][0], "color": COLORES["agente"], "estado": "construido" if real else "diseñado",
            "por_que_estado": ("La ficha, los permisos, el motor y el ejecutor real (Claude Code) están hechos; el ejecutor se probó con un paso mínimo por agente. Falta la primera corrida completa."
                               if real else "La ficha, los permisos y el motor están hechos y probados con agentes simulados; falta el ejecutor real que llame a Claude."),
            "piezas": piezas, "aristas": _aristas(aristas), "pasos": pasos}


def _loop2(a: dict) -> dict:
    rev = ", ".join(a["revisado_por"]) or "no tiene revisor agente en el grafo; lo revisa Juanse en la aprobación"
    v = a["arnes"]["vueltas_maximas"]
    piezas = [
        _pieza("entrega", "Entrega", "caja", "El borrador del Loop 1.", "Salida del agente que escribe."),
        _pieza("rubrica", "Rúbrica", "caja", "La lista de chequeo de calidad.", "Criterios verificables del piso."),
        _pieza("revisor", "Revisor", "octaedro", "Otro agente que califica, nunca el que escribió.", "Revisan: " + rev + ". Regla: quien escribe nunca verifica."),
        _pieza("decision", "Decisión", "rombo", "Aprueba, corrige o escala.", "corrige/vuelve, máximo %d vueltas." % v),
        _pieza("persona", "Persona", "cilindro", "Juanse decide cuando hace falta.", "Aprobación humana antes de aplicar (regla del proyecto)."),
    ]
    aristas = [("entrega", "revisor"), ("rubrica", "revisor"), ("revisor", "decision"), ("decision", "persona"), ("decision", "entrega", True)]
    pasos = [
        _paso("El revisor califica", ["entrega", "rubrica", "revisor"], ["entrega>revisor", "rubrica>revisor"],
              "Otro agente compara la entrega con la lista de chequeo.", "Revisión con rúbrica; veredicto aprueba o corrige con motivo.",
              "Revisan este trabajo: " + rev + ".", "Quien escribe no puede revisarse a sí mismo.", "Convertir cada criterio de la ficha en una casilla medible."),
        _paso("Corregir o seguir", ["revisor", "decision"], ["revisor>decision", "decision>entrega"],
              "Si falla, vuelve al agente que lo hizo con una nota concreta.", "Arista de corrección con tope de %d vueltas." % v,
              "El grafo define a quién vuelve cada falla.", "Sin tope, un desacuerdo giraría para siempre.", "Contar cuántas entregas pasan a la primera cuando haya corridas reales."),
        _paso("Aprobación de Juanse", ["decision", "persona"], ["decision>persona"],
              "Nada se aplica sin que Juanse lo apruebe.", "Puerta de aprobación; si rechaza, el trabajo se reabre desde el paso indicado.",
              "El trabajo queda esperando su visto bueno.", "Es una regla del proyecto, no una opción.", "Medir cuántos rechazos hay y en qué paso para afinar la rúbrica."),
    ]
    return {"n": 2, "nombre": LOOPS[2][0], "color": COLORES["verificacion"], "estado": "diseñado",
            "por_que_estado": ("El motor aplica correcciones y aprobación y el ejecutor real le entrega a cada revisor su rúbrica cuando el piso tiene una; falta medir las rúbricas con una corrida real."
                               if ejecutor_real_existe() else "El motor ya aplica correcciones y aprobación (probado con agentes simulados); falta el ejecutor real y medir las rúbricas con corridas reales."),
            "piezas": piezas, "aristas": _aristas(aristas), "pasos": pasos}


def _loop_sin_construir(n: int, estado: str, por_que: str) -> dict:
    return {"n": n, "nombre": LOOPS[n][0], "color": COLORES[LOOPS[n][1]], "estado": estado, "por_que_estado": por_que,
            "piezas": [], "aristas": [], "pasos": []}


def _agente(perfil, permisos: dict, catalogo: dict, extra: dict, pasos_de: dict, vueltas: int, revisores: set) -> dict:
    texto = perfil.ruta.read_text(encoding="utf-8")
    sec = _secciones(texto)
    nums, linea = _loops_que_lleva(texto)
    ex = extra.get("agentes", {}).get(perfil.id, {})
    herr = _herramientas(permisos, catalogo, perfil.id)
    a = {
        "id": perfil.id, "nombre": perfil.nombre,
        "funcion": ex.get("funcion") or _una_linea(sec.get("Rol", "")),
        "rol": perfil.rol, "pasos": pasos_de.get(perfil.id, []),
        "modelo": {"familia": perfil.modelo, "tope_por_llamada": perfil.tope_tokens_por_llamada,
                   "por_que": extra.get("modelo_por_que", {}).get(perfil.modelo, "")},
        "recibe": _lista(sec.get("Qué recibe", "")), "entrega": _lista(sec.get("Qué entrega", "")),
        "puede": _lista(sec.get("Qué puede hacer", "")), "no_puede": _lista(sec.get("Qué no puede hacer", "")),
        "revisado_por": sorted(revisores - {perfil.id}),
        "revision": sec.get("Revisión", ""),
        "escala_cuando": _lista(sec.get("Cuándo escala", "")),
        "arnes": {"herramientas": herr,
                  "rutas": permisos.get("agentes", {}).get(perfil.id, {}).get("rutas", {"incluye": [], "excluye": []}),
                  "topes": {"por_llamada": perfil.tope_tokens_por_llamada},
                  "vueltas_maximas": vueltas,
                  "trazas": {"encendidas": True, "donde": "3-claude/memoria/episodica/ (decisión A37)"},
                  "memoria": {"rag": ["biblioteca-oficina"] if any(h["id"] == "buscar-conocimiento" for h in herr) else []}},
        "prompt": [{"titulo": t, "texto": sec[t]} for t in ORDEN_SECCIONES if t in sec],
        "evals": {"indicadores": []}, "metricas": None, "loops_declarados": linea,
    }
    mejora = ex.get("mejora", "Todavía no hay una mejora anotada para este agente.")
    loops = []
    for n in (1, 2, 3, 4):
        if not nums:
            loops.append(_loop_sin_construir(n, "pendiente", "La ficha de este agente todavía no declara sus loops."))
        elif n not in nums:
            loops.append(_loop_sin_construir(n, "no-aplica", "La ficha de este agente no declara este loop."))
        elif n == 1:
            loops.append(_loop1(a, mejora))
        elif n == 2:
            loops.append(_loop2(a))
        elif n == 3:
            loops.append(_loop_sin_construir(3, "pendiente", "Ningún disparador por evento está construido: hoy las corridas se lanzan a mano."))
        else:
            loops.append(_loop_sin_construir(4, "pendiente", "Hace falta un volumen de trazas de corridas reales antes de analizar y proponer cambios."))
    a["loops"] = loops
    return a


def _orquestaciones(grafos: list[dict]) -> tuple[list[dict], dict[str, list[str]], dict[str, set]]:
    """Pasos para dibujar, paso de cada agente y quién revisa a quién (según los `corrige` del grafo)."""
    orqs, pasos_de, revisores = [], {}, {}
    for g in grafos:
        pasos = []
        for p in g["pasos"]:
            ag = p.get("agente")
            if ag:
                pasos_de.setdefault(ag, []).append(p["id"])
            vuelve = []
            c = p.get("corrige")
            if c:
                for responsable in c.get("vuelve", {}):
                    revisores.setdefault(responsable, set()).add(ag)
                destinos = set(c.get("vuelve", {}).values()) | ({c["por_defecto"]} if c.get("por_defecto") else set())
                vuelve += [{"destino": d, "cuando": "corrige"} for d in sorted(destinos)]
            if p.get("si_rechaza"):
                vuelve.append({"destino": p["si_rechaza"]["vuelve"], "cuando": "rechaza"})
            pasos.append({"id": p["id"], "nombre": p.get("aprobacion") or p["id"],
                          "tipo": "aprobacion" if p.get("aprobacion") else ("revision" if c else "paso"),
                          "agentes": [ag] if ag else [], "opcional": bool(p.get("opcional")),
                          "grupo_paralelo": p.get("grupo_paralelo"), "vuelve_a": vuelve})
        orqs.append({"id": g["id"], "nombre": g["id"], "fuente": g.get("fuente"), "pasos": pasos})
    return orqs, pasos_de, revisores


def panel(raiz_claude: Path, alcance: str | None = None) -> dict:
    """Departamentos y agentes para el panel. Un departamento sin fichas sale con `agentes: []`."""
    from motor import cargar_grafo
    base = raiz_claude / "departamentos"
    catalogo = {h["id"]: h for h in _json(raiz_claude / "catalogo-herramientas" / "herramientas" / "herramientas.json").get("herramientas", [])}
    extra = _json(raiz_claude / "memoria" / "panel" / "agentes-ai-engineering.json")
    carpeta_grafos = raiz_claude / "arnes" / "grafo"
    todos = [cargar_grafo(f) for f in sorted(carpeta_grafos.glob("*.json"))] if carpeta_grafos.is_dir() else []
    deptos = []
    for d in sorted(p for p in base.iterdir() if p.is_dir() and not p.name.startswith("_")):
        if alcance and d.name != alcance:
            continue
        carpeta = d / "agentes"
        perfiles = cargar_perfiles(carpeta) if carpeta.is_dir() and any(carpeta.glob("*.md")) else {}
        grafos = [g for g in todos if g.get("piso") == d.name]
        orqs, pasos_de, revisores = _orquestaciones(grafos)
        permisos = _json(raiz_claude / "arnes" / "permisos-por-rol" / f"{d.name}.json")
        vueltas = grafos[0].get("vueltas_maximas", 3) if grafos else 3
        agentes = [_agente(perfiles[i], permisos, catalogo, extra if d.name == "ai-engineering" else {}, pasos_de, vueltas, revisores.get(i, set())) for i in sorted(perfiles)]
        orden = [ag for o in orqs[:1] for s in o["pasos"] for ag in s["agentes"]]
        agentes.sort(key=lambda a: (orden.index(a["id"]) if a["id"] in orden else 999, a["id"]))
        deptos.append({"id": d.name, "nombre": d.name.replace("-", " ").title(),
                       "boton": BOTONES.get(d.name, "AGENTES " + d.name.replace("-", " ").upper()),
                       "orquestaciones": orqs, "agentes": agentes})
    return {"ejemplo": False, "colores": COLORES, "departamentos": deptos, "repositorios": []}
