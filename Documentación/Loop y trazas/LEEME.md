# Loop y trazas

Documentación de teoría sobre los **cuatro loops** de un agente y sobre las **trazas** que los hacen medibles. Es contexto del proyecto: explica el lenguaje (Loop 1 al Loop 4, trazas, graders, hill climbing) que usan el arnés, los evals y el monitor del loop.

| Archivo | Qué es |
|---|---|
| [guia-agent-loop-v1.17-2026-11-07.md](guia-agent-loop-v1.17-2026-11-07.md) | La guía en Markdown, para que los agentes la lean con menos tokens |
| [guia-agent-loop-v1.17-2026-11-07.html](guia-agent-loop-v1.17-2026-11-07.html) | La misma guía con su formato original, para leerla en el navegador |
| [mapa-de-piezas-de-los-loops.md](mapa-de-piezas-de-los-loops.md) | Mapa de las 26 piezas de los cuatro loops (más 14 complementarias), sus conexiones y qué loop manda sobre cuál, para escanear repositorios externos |

## Qué trae la guía

| Loop | Qué es | Parte de la guía |
|---|---|---|
| **Loop 1** | El agente: pensar, usar una herramienta, leer el resultado y repetir | Parte I |
| **Loop 2** | La verificación: un revisor califica cada intento y decide aprobar, reintentar o escalar | Parte II |
| **Loop 3** | Los eventos: el agente arranca solo cuando ocurre algo en los sistemas donde se trabaja | Parte III |
| **Loop 4** | La mejora automática (hill climbing): las trazas muestran qué falla y se mejora lo que rodea al modelo | Parte IV |

Además: indicadores y cómo leerlos, medir con LangSmith y sin LangSmith, el método para bajar el costo y, desde la v1.17, **la supervisión humana en cada loop** (sección 29) y **poner todo junto** (sección 30: etapas de construcción, lista de verificación y reglas).

## Mapa de piezas (para repositorios externos)

`mapa-de-piezas-de-los-loops.md` es la versión de solo teoría del artefacto «El loop del agente en 3D» (https://claude.ai/artifact/XfBKpxE5HpEhqTUAxTN6FT). Lista cada pieza de los cuatro loops, su término técnico y **qué buscar en un repositorio**, más las conexiones entre piezas. El Analista de IA lo usa como plano: marca qué piezas existen en el repositorio que llega y cuáles faltan, y de ahí sale qué loops lleva cada agente. El artefacto original queda para verlo en 3D; no se copia su caso de negocio.

## Versión de solo teoría

Se quitaron los ejemplos puntuales del documento original (el caso de un negocio concreto y los siete ejemplos con cifras; en la v1.17, también las columnas de ejemplo de la Parte VII) y se dejó la teoría y los ejemplos generales. La lista de lo que se omitió está al final del `.md`. El original con ejemplos no está en el proyecto.

## Cómo se relaciona con el resto del proyecto

- **Trazas siempre encendidas** (decisión A37): ver `3-claude/memoria/LEEME.md`, sección «Configuración de las trazas».
- **Evals:** `Documentación/Evals/evals-teoria.md` usa el mismo lenguaje (Loop 1 y Loop 2, graders, first-pass).
- **Arnés y motor:** `3-claude/arnes/motor/LEEME.md`.
- **Aprobación humana:** la sección 29 de la guía alimenta los puntos humanos del checklist (O5) y las aprobaciones del Loop 4.
