# 2-contrato — el único punto de encuentro

**Estado: BORRADOR PENDIENTE DE APROBACIÓN. Todavía no hay contrato.**

Esta carpeta es lo único que Gemini y Claude comparten. Ninguna de las dos herramientas la cambia sola: todo cambio se hace con aprobación de los dueños.

## Qué va aquí

| Archivo o carpeta | Qué es | Estado |
|---|---|---|
| `estructura-edificio.json` | Pisos, departamentos y puestos, con identificadores por función | Por escribir. Los pisos de la sección 6.11 de la planeación son una propuesta por confirmar |
| `eventos.schema.json` | Formato fijo de cada evento: los de la sección 6.6 y los de costos y herramientas | Por escribir |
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
