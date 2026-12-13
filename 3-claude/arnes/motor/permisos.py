"""Permisos por rol: qué herramientas del catálogo lleva cada agente y qué rutas puede editar.

El ejecutor real le pasará a cada agente SOLO sus herramientas; este módulo carga los permisos, responde
si un agente puede usar una herramienta sobre una ruta y valida que las reglas del arnés se cumplan:

  1. cada herramienta asignada existe en el catálogo;
  2. quien edita código no corre pruebas, y quien corre pruebas no edita código (quien escribe nunca verifica);
  3. los roles de solo lectura y los líderes no editan código;
  4. las rutas de dos agentes que escriben no se pisan;
  5. solo quien edita tiene `guardar-cambios`;
  6. lo que ve cada agente (`ve`: encargo, copia y documentos de otros agentes) está bien escrito, y nadie edita lo que no ve (A82).

No llama a Claude ni ejecuta comandos.
"""
from __future__ import annotations

import json
import posixpath
import re
from functools import lru_cache
from pathlib import Path

from perfil import Perfil
from trazas import RAIZ_CLAUDE

CATALOGO = RAIZ_CLAUDE / "catalogo-herramientas" / "herramientas" / "herramientas.json"
CARPETA_PERMISOS = RAIZ_CLAUDE / "arnes" / "permisos-por-rol"
EDITAN = {"editar-codigo", "editar-pruebas", "editar-documentos"}
CODIGO = {"editar-codigo", "editar-pruebas"}  # lo que un rol de solo lectura, líder o diseño nunca puede tener
CORREN = {"correr-pruebas", "correr-pruebas-python", "correr-pruebas-backend"}
SIN_EDICION = {"solo-lectura", "lider", "diseno"}

# rutas de muestra para comprobar que dos agentes no pueden editar el mismo archivo
MUESTRAS = ["src/App.tsx", "src/main.tsx", "src/index.css", "src/pages/Inicio.tsx", "src/components/Boton.tsx",
            "src/components/Boton.module.css", "src/home/tokens.css", "src/stores/authStore.ts", "src/store/x.ts",
            "src/services/api.ts", "src/lib/fechas.ts", "src/contexts/Sesion.tsx", "src/hooks/useDatos.ts",
            "src/types/tipos.ts", "src/supabaseClient.ts", "src/blog/blogStore.ts", "src/blog/postService.ts",
            "src/components/Boton.test.tsx", "src/lib/fechas.test.ts", "src/test/setup.ts", "src/setupTests.ts",
            "vitest.config.ts", "index.html", "public/logo.png", "tailwind.config.js", "postcss.config.js",
            "package.json", "vite.config.ts", "tsconfig.json", ".env", "src/.env.local",
            # rutas de la fábrica de agentes (AI Engineering)
            "3-claude/rag/indexador.py", "3-claude/rag/corpus/biblioteca-oficina.json", "3-claude/rag/evals/golden-biblioteca-oficina.json",
            "3-claude/rag/pruebas/test_rag.py", "3-claude/arnes/grafo/frontend-ux.json", "3-claude/arnes/motor/motor.py",
            "3-claude/arnes/motor/trazas.py", "3-claude/arnes/motor/permisos.py", "3-claude/arnes/motor/ejecutor.py",
            "3-claude/arnes/motor/pruebas/test_motor.py", "3-claude/departamentos/frontend-ux/agentes/tester-frontend.md",
            "3-claude/departamentos/frontend-ux/orquestaciones/frontend.md", "3-claude/departamentos/frontend-ux/proceso.md",
            "3-claude/catalogo-herramientas/herramientas/herramientas.json", "3-claude/arnes/permisos-por-rol/frontend-ux.json",
            "3-claude/agentes-sdk/ejecutor.py", "3-claude/arnes/topes/frontend-ux.json", "3-claude/memoria/publicar.py",
            "3-claude/memoria/semantica/indice.md", "3-claude/arnes/versiones/v1.json", "Documentación/RAG/decisiones-rag/x.md",
            "3-claude/departamentos/ai-engineering/rubricas/evaluacion.md", "3-claude/departamentos/ai-engineering/rubricas/seguridad-costos.md",
            # rutas de un backend Node + Express sobre Supabase (estándar de hellominus.com)
            "backend/index.js", "backend/app.js", "backend/routes/properties.js", "backend/controllers/leads.js", "backend/middleware/auth.js",
            "backend/services/bookings.js", "backend/validators/lead.js", "backend/utils/fechas.js", "backend/config/cors.js",
            "backend/db/pool.js", "backend/models/lead.js", "backend/repositories/leads.js", "backend/queries/bookings.sql",
            "backend/integrations/email.js", "backend/webhooks/pagos.js", "backend/mailers/bienvenida.js",
            "backend/routes/properties.test.js", "backend/services/bookings.spec.js", "backend/test/setup.js", "backend/tests/api.test.js",
            "backend/vitest.config.js", "backend/package.json", "backend/uploads/foto.png", "backend/.env",
            "server/index.js", "server/routes/x.js", "server/tests/x.test.js", "server/db/pool.js",
            "supabase/migrations/20260901120001_foundation.sql", "supabase/seed-demo.sql", "supabase/tests/rls.sql", "supabase/config.toml"]


class PermisoInvalido(ValueError):
    pass


# El registro de lo aprobado (A49 y A91). Ningún permiso la puede abrir: solo la cambia Juanse.
PROTEGIDA = ("3-claude", "memoria", "procedimental")


def _como_windows(ruta: str) -> list[str]:
    """Los nombres de una ruta como los compara Windows: sin distinguir mayúsculas, sin los puntos o espacios del final de cada uno y
    sin lo que sigue a «:» (flujos de datos)."""
    return [x.split(":")[0].rstrip(" .").casefold() for x in posixpath.normpath(ruta.replace("\\", "/")).split("/")]


ENV_EJEMPLO = ".env.example"   # la lista de nombres de variables, sin valores (A97): la única variante que sí se lee y se escribe


def prohibida(ruta: str) -> bool:
    """¿Es un `.env` (o `.env.algo`) o algo dentro de `.git`? Nadie los lee ni los escribe, se escriban como se escriban.
    La excepción es exactamente `.env.example` (A99): solo lleva nombres; que no traiga valores lo comprueban la rúbrica y la revisión."""
    partes = _como_windows(ruta)
    nombre = partes[-1]
    return (nombre == ".env" or (nombre.startswith(".env.") and nombre != ENV_EJEMPLO)) or ".git" in partes


def protegida(ruta: str) -> bool:
    """¿La ruta cae en la memoria procedimental? Se compara como la lee Windows: así `VIGENTE.JSON` o `vigente.json.` no la esquivan."""
    return tuple(_como_windows(ruta)[:len(PROTEGIDA)]) == PROTEGIDA


@lru_cache(maxsize=None)
def _regex(patron: str) -> re.Pattern:
    """Convierte un patrón de rutas (**, *, ?) en una expresión regular de ruta completa."""
    i, out = 0, ""
    while i < len(patron):
        if patron.startswith("**/", i):
            out += "(?:.*/)?"; i += 3
        elif patron.startswith("**", i):
            out += ".*"; i += 2
        elif patron[i] == "*":
            out += "[^/]*"; i += 1
        elif patron[i] == "?":
            out += "[^/]"; i += 1
        else:
            out += re.escape(patron[i]); i += 1
    return re.compile(out + r"\Z")


def coincide(ruta: str, patrones: list[str]) -> bool:
    ruta = ruta.replace("\\", "/")
    while ruta.startswith("./"):  # no usar lstrip("./"): se comería el punto de .env y .git
        ruta = ruta[2:]
    ruta = ruta.lstrip("/")
    return any(_regex(p).match(ruta) for p in patrones)


def cargar_catalogo(ruta: Path = CATALOGO) -> dict[str, dict]:
    datos = json.loads(Path(ruta).read_text(encoding="utf-8"))
    return {h["id"]: h for h in datos["herramientas"]}


def cargar_permisos(piso: str, carpeta: Path = CARPETA_PERMISOS) -> dict:
    return json.loads((Path(carpeta) / f"{piso}.json").read_text(encoding="utf-8"))


def herramientas_de(permisos: dict, agente: str) -> list[str]:
    return list(permisos["agentes"][agente]["herramientas"])


def puede_editar(permisos: dict, agente: str, ruta: str) -> bool:
    """¿Puede este agente editar esa ruta? Nunca `.env` ni `.git`."""
    a = permisos["agentes"].get(agente)
    r = ruta.replace("\\", "/")
    if not a or not EDITAN & set(a["herramientas"]) or "rutas" not in a:
        return False
    if prohibida(r) or protegida(r):
        return False
    return coincide(r, a["rutas"].get("incluye", [])) and not coincide(r, a["rutas"].get("excluye", []))


def ve(permisos: dict, agente: str) -> dict:
    """Qué ve un agente (decisión A82). Con la clave opcional `ve` de su permiso:
      - `encargo` (por defecto sí): si recibe el encargo de Juanse en su mensaje;
      - `copia` (por defecto sí): si puede leer la copia del repositorio; si no, trabaja desde su carpeta de documentos;
      - `documentos_de` (por defecto todos, `None`): de qué otros agentes puede leer documentos y ver resúmenes; los suyos, siempre.
    Sin la clave `ve` el agente ve todo, como antes: los pisos que no la declaran no cambian."""
    v = permisos.get("agentes", {}).get(agente, {}).get("ve") or {}
    return {"encargo": v.get("encargo", True), "copia": v.get("copia", True), "documentos_de": v.get("documentos_de")}


ENTRADA = "entrada"   # `documentos/entrada/`: lo que Juanse le pasa a una corrida con `--documento` (A101). Ningún agente se llama así


def ve_documentos_de(permisos: dict, agente: str, otro: str) -> bool:
    """¿Puede `agente` leer los documentos (y ver el resumen) de `otro`? Los suyos, siempre.
    Los de entrada (`otro == ENTRADA`) son parte del encargo: los lee quien recibe el encargo, aunque su lista `documentos_de` no los nombre."""
    if otro == ENTRADA:
        return ve(permisos, agente)["encargo"]
    lista = ve(permisos, agente)["documentos_de"]
    return otro == agente or lista is None or otro in lista


def puede_instalar(permisos: dict, agente: str, paquete: str) -> bool:
    """Los paquetes fuera de la lista del agente piden la aprobación de Juanse (aquí responde False)."""
    a = permisos["agentes"].get(agente, {})
    return "instalar-dependencias" in a.get("herramientas", []) and paquete in a.get("paquetes", [])


def validar_permisos(permisos: dict, perfiles: dict[str, Perfil], catalogo: dict[str, dict] | None = None) -> None:
    catalogo = catalogo if catalogo is not None else cargar_catalogo()
    agentes = permisos["agentes"]
    faltan = set(perfiles) - set(agentes)
    if faltan:
        raise PermisoInvalido(f"agentes sin permisos: {sorted(faltan)}")
    for nombre, a in agentes.items():
        if nombre not in perfiles:
            raise PermisoInvalido(f"permiso para '{nombre}', que no tiene perfil en el piso")
        hs = set(a["herramientas"])
        for h in hs:
            if h not in catalogo:
                raise PermisoInvalido(f"{nombre}: la herramienta '{h}' no está en el catálogo")
        if "editar-codigo" in hs and hs & CORREN:
            raise PermisoInvalido(f"{nombre}: quien edita código no corre pruebas (quien escribe nunca verifica)")
        if perfiles[nombre].rol in SIN_EDICION and hs & CODIGO:
            raise PermisoInvalido(f"{nombre}: el rol {perfiles[nombre].rol} no edita código")
        if "guardar-cambios" in hs and not hs & EDITAN:
            raise PermisoInvalido(f"{nombre}: guardar-cambios solo para quien edita")
        if hs & EDITAN and not a.get("rutas", {}).get("incluye"):
            raise PermisoInvalido(f"{nombre}: edita pero no tiene rutas asignadas")
        if "ve" in a:   # A82: qué ve el agente
            v = a["ve"]
            if not isinstance(v, dict) or set(v) - {"encargo", "copia", "documentos_de"}:
                raise PermisoInvalido(f"{nombre}: «ve» solo admite encargo, copia y documentos_de")
            if any(k in v and not isinstance(v[k], bool) for k in ("encargo", "copia")):
                raise PermisoInvalido(f"{nombre}: «ve.encargo» y «ve.copia» son verdadero o falso")
            otros = v.get("documentos_de")
            if otros is not None and (not isinstance(otros, list) or set(otros) - set(agentes) or nombre in otros):
                raise PermisoInvalido(f"{nombre}: «ve.documentos_de» nombra solo a otros agentes del piso")
            if v.get("copia") is False and hs & EDITAN:
                raise PermisoInvalido(f"{nombre}: no puede editar la copia si no la ve")
    for ruta in MUESTRAS:
        dueños = [n for n in agentes if puede_editar(permisos, n, ruta)]
        if len(dueños) > 1:
            raise PermisoInvalido(f"la ruta {ruta} la pueden editar varios agentes: {dueños}")
