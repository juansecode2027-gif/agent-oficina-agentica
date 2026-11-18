# 2-contrato — el único punto de encuentro

**Estado: BORRADOR PENDIENTE DE APROBACIÓN. Todavía no hay contrato.**

Esta carpeta es lo único que Gemini y Claude comparten. Ninguna de las dos herramientas la cambia sola: todo cambio se hace con aprobación de los dueños.

## Qué va aquí

| Archivo o carpeta | Qué es | Estado |
|---|---|---|
| `estructura-edificio.json` | Pisos, departamentos y puestos, con identificadores por función | Por escribir. Los pisos de la sección 6.11 de la planeación son una propuesta por confirmar |
| `eventos.schema.json` | Formato fijo de cada evento: los de la sección 6.6 y los de costos y herramientas | Por escribir |
| `decisiones.md` y `decisiones.schema.json` | Contrato del widget de decisiones: pedidos, respuestas, avisos y mensajes entre Juanse y el sistema | Borrador v1 (2026-11-11), pendiente de aprobación |
| `datos-ejemplo/decisiones.ejemplo.json` | Bandeja de ejemplo para construir el widget sin motor | Borrador v1 |
| `datos-ejemplo/paneles-proyecto.ejemplo.json` | Datos del Tablero del proyecto: la fábrica (objetivo 1) y los repositorios (objetivo 2), cada uno con Agentes, Arnés, LLM, LLMOps y Evals | Borrador v1 (2026-11-11) |
| `dashboard.md` y `datos-ejemplo/dashboard/` | Contrato del dashboard: alcances (Oficina Artificial Intelligence y Proyectos), las 7 rutas (Inicio, Agentes, Loops, Arnés, LLM/LLMOps, Evals, Costos), el formato de cada sección y un ejemplo de cada una | Borrador v1 (2026-11-12), decisión A51 |
| `archivador.md`, `archivador.schema.json` y `datos-ejemplo/archivador.ejemplo.json` | Contrato del panel del Archivador General: los documentos que producen los agentes, con su estado, su árbol edificio → oficina → corrida y el atajo al Tablero. Solo lectura y sin contenido de los documentos | Borrador v1 (2026-11-18), decisión A34 |
| `cliente/` | Librería con versión simulada y versión real | Por escribir (la redacta Claude) |
| `datos-ejemplo/` | Eventos simulados para que lo visual funcione solo | Por escribir |
| `prompts-gemini/` | Prompts para Gemini, redactados por Claude y aprobados por el dueño | Por escribir |
| `VERSION` | Número de versión del contrato; sube con cada cambio | Por crear con el primer contrato |

## Cómo se cambia

1. Se pide el cambio y se explica por qué hace falta.
2. Se redacta en una rama `humano/contrato-<tema>`. Claude puede ayudar a redactarlo, pero **no** en una rama `claude/`.
3. Los dueños aprueban el pull request.
4. Se sube la versión, y cada lado implementa lo suyo.

Los identificadores de pisos, departamentos y puestos se fijan **antes** de generar nada y no cambian después.
