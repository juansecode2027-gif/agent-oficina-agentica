# Contrato del widget de decisiones (v1, borrador)

**Estado: BORRADOR para aprobación de los dueños.** Redactado el 2026-11-11 en la rama `humano/contrato-widget-decisiones`.

Este contrato es **lo único que el widget de la oficina y el motor se dicen**. Sirve para todo lo que sea hablar entre Juanse y el sistema: aprobaciones, preguntas de los agentes, solicitudes de herramientas, la elección del enfoque de rúbricas de un repositorio y mensajes escritos a mano.

Archivos: [`decisiones.schema.json`](decisiones.schema.json) (la forma exacta) y [`datos-ejemplo/decisiones.ejemplo.json`](datos-ejemplo/decisiones.ejemplo.json) (datos para que lo visual funcione solo).

## Quién habla con quién

| Tramo | Medio | ¿Existe hoy? |
|---|---|---|
| Agente → motor | El resultado JSON de su paso: los campos `preguntas` y `solicitudes`, y un campo nuevo `decisiones` con la forma de este contrato | Parcial (preguntas y solicitudes sí; `decisiones` por construir) |
| Motor ↔ almacén | SQLite `3-claude/db/sistema.sqlite`: la tabla de aprobaciones se generaliza a `decisiones` | Parcial |
| Almacén ↔ widget | **Puente local** HTTP en `127.0.0.1` (Python estándar, en `3-claude/backend/`) | No. Propuesto (P31) |
| Widget sin puente (hoy) | Lee `datos-ejemplo/decisiones.ejemplo.json`; el cliente simulado de `2-contrato/cliente/` | Sí, con este contrato |

**Los agentes nunca hablan con la pantalla.** Piden por su resultado; el motor registra, y cuando Juanse responde, el motor entrega la respuesta al agente. Así el widget no puede ejecutar nada: solo contesta preguntas.

## Lo que el widget lee y escribe

| Operación | Dirección | Forma |
|---|---|---|
| Leer la bandeja | puente → widget | Documento raíz: `pendientes`, `avisos`, `historial` (se consulta cada 2 s o llega por evento) |
| Responder una decisión | widget → puente | `respuesta` |
| Escribir a mano | widget → puente | `mensaje` |

## Tipos de decisión

| `tipo` | El widget dibuja | Respuesta |
|---|---|---|
| `una` | Tarjetas grandes, se elige una | `opciones: ["<id>"]` |
| `varias` | Tarjetas que se marcan, con `minimo` y `maximo` | `opciones: ["<id>", …]` |
| `si-no` | Dos botones: aprobar y rechazar | `opciones: ["si"]` o `["no"]` |
| `texto` | Caja de texto | `texto: "…"` |

`permite_otra` agrega un campo de texto propio a `una` o `varias`. La opción marcada `recomendada` se destaca y muestra su `evidencia`; **nunca viene preseleccionada**: Juanse siempre elige.

## Categorías

`rubrica` (el enfoque con que se mejora un repositorio), `aprobacion`, `solicitud-herramienta`, `pregunta` y `otro`. La categoría decide el icono y el color del widget, no cambia cómo funciona.

## Reglas

1. **El motor asigna el id** (`dec-0007`). El agente no lo inventa.
2. **La primera respuesta válida gana**, venga de la oficina, del Centro de operaciones o de la terminal. Las siguientes se ignoran y se avisa. Es lo que ya hace el motor con las aprobaciones.
3. **Alcance por piso (P15):** una oficina solo ve y responde lo de su piso; el Centro ve todo. Se aplica en el puente, no en la pantalla.
4. **Nunca se asume un sí.** Si una decisión vence, `si_vence` es `rechazar` o `dejar-sin-hacer`; no existe «aprobar». Esto cuida la regla de aprobación humana del proyecto.
5. `bloquea: true` hace que el motor espere; `false` registra la respuesta y el trabajo sigue (por ejemplo, una solicitud de herramienta que no frena la corrida).
6. Los textos de `contexto`, `detalle`, `efecto` y `evidencia` los escribe un agente: el widget los muestra **como texto**, nunca como HTML, y el motor tapa secretos antes de publicarlos.
7. Un `mensaje` va al líder del piso (o al agente de `para`) **por el motor**, que lo entrega en el siguiente paso. Nunca directo a un agente.
8. Los ids de pisos y de agentes son por función (`ai-engineering`, `analista-ia`) y no cambian.

## Seguridad del puente (cuando se construya)

- Solo escucha en `127.0.0.1`, nunca en la red.
- Cada sesión usa un token al azar que el widget manda en un encabezado; así una página web cualquiera abierta en el navegador no puede mandar respuestas.
- Registra cada respuesta en la traza (quién, desde dónde, cuándo).

## Qué queda por construir

Del lado de Claude (rama `claude/`): el campo `decisiones` en el resultado de los agentes, la tabla en SQLite, el puente local y el cliente simulado/real. Del lado de Gemini: el widget (prompt en `prompts-gemini/`). Las rúbricas v2.0.0 y el enfoque del Analista de IA son aparte y están en `DECISIONES.md`.

## Versión

`version: 1`. Todo cambio del esquema sube el número y se aprueba por pull request.
