# 3-claude — todo lo que se hace desde Claude

**Aquí trabaja solo Claude (Claude Code). Gemini no edita en esta carpeta.**

## Qué va aquí

Toda la lógica de Minus y los agentes:

| Carpeta | Qué contiene |
|---|---|
| `backend/` | Orquestador (cola de máximo 3 repos), eventos, aprobaciones, conexión con repos, preguntas de stack y costos |
| `arnes/` | El arnés compartido: versiones, perfiles, permisos por rol, topes y grafo |
| `catalogo-herramientas/` | Las herramientas que los repos pueden usar; si no está en el catálogo, no se usa |
| `departamentos/` | Un equipo de agentes por piso. Hoy se prepara el esqueleto de seis; los demás están en `_pendientes/` |
| `db/` | Base de datos del sistema. Vacía hasta decidir dónde se guarda el estado |
| `agentes-sdk/` | Scripts Python con `claude_agent_sdk` que corren localmente |

`agentes-sdk/` está aquí y no en la raíz, como pide la plantilla del laboratorio. Es una excepción decidida el 2026-11-01 para que todo lo hecho con Claude quede en una sola carpeta. Está registrada en `CLAUDE.md` y en `DECISIONES.md`.

## Qué no va aquí

- Nada visual: eso es de `1-gemini/`.
- Cambios al contrato: se hacen en una rama `humano/` con aprobación de los dueños.

## Cómo se conecta con el resto

Los agentes emiten eventos con el formato de `2-contrato/`. La parte visual los escucha y los dibuja.

El arnés debe **hablar solo por el contrato y no depender del modelo**: así sus reglas (permisos, topes de costo, cola, interruptor de emergencia) valdrán igual si algún día hay agentes de otra herramienta.

## Reglas de trabajo

- Rama de trabajo: `claude/<tema>`. Commits con la etiqueta `[claude]`.
- Quien escribe nunca es quien revisa; los agentes que solo revisan, solo leen.
- Máximo 3 vueltas en cada loop de corrección antes de escalar al dueño.
- Las llaves nunca se escriben en el código ni en documentos compartidos.
- El detalle de cada departamento está en `Documentación/Planeación del proyecto/`, secciones 7 y 8 de la planeación v1.9, y en el arnés compartido v1.1. Para el arnés de hoy, `arnes/LEEME.md`.
