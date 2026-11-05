# Piso Recepción y triaje

**Identificador:** `recepcion-triaje` (no cambia) · **Nombre en la torre:** Recepción y triaje · **Familia:** Entrada · **Estado:** borrador, por aprobar con Juanse.

Es la puerta de la torre y el primer piso desde abajo (decisión A13). Aquí llega cada repositorio, se entiende qué hay que hacer y se **programa el recorrido** por los pisos. Planteamiento 2 elegido por Juanse el 2026-11-04 (decisión A17).

## Qué hace

1. Recibe el repositorio, tus instrucciones y, si quieres, un artefacto adjunto, por el **panel de chat** del piso.
2. Analiza el repositorio y, por separado, convierte lo tuyo en un **encargo**: el prompt de trabajo de cada piso.
3. Te pregunta por el chat solo lo que falta, como máximo 2 preguntas por ronda.
4. Propone la **ficha de ruta**: qué pisos recorre el repositorio, en qué orden y qué entrega cada uno.
5. Cuando la apruebas, el arnés del proyecto ejecuta la ruta piso por piso. Ningún piso arranca sin que tú hayas aprobado el anterior.

## Equipo (4 agentes, una orquestación)

| Agente | Modelo | Rol | Ve |
|---|---|---|---|
| [Líder de recepción](agentes/lider-recepcion.md) | Opus | Líder orquestador | Todo, en resumen |
| [Analista de repositorio](agentes/analista-repositorio.md) | Sonnet | Solo lectura | Solo el repositorio (no confiable) |
| [Redactor de encargo](agentes/redactor-encargo.md) | Sonnet | Diseño (documentos) | Solo tus instrucciones y tus adjuntos |
| [Revisor de ruta](agentes/revisor-ruta.md) | Sonnet | Solo lectura | Diagnóstico, encargo y ficha |

Orquestación: [orquestaciones/recepcion.md](orquestaciones/recepcion.md). El Analista y el Redactor trabajan **en paralelo y con datos separados**: el repositorio es no confiable y tus instrucciones sí son de confianza, así que no se mezclan.

## De dónde recibe y a quién entrega

- **Recibe** de Juanse, por el panel: el repositorio conectado (el arnés hace la copia de trabajo), las instrucciones y los adjuntos.
- **Entrega** al arnés del proyecto: la ficha de ruta aprobada y el encargo, con una sección para cada piso. El arnés lanza la primera etapa.

## Archivos

- [proceso.md](proceso.md): los pasos de la recepción y su estado.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.
- [compartidos/ficha-de-ruta.md](compartidos/ficha-de-ruta.md): el formato de la ficha y cómo se programan las etapas.
- [compartidos/encargo.md](compartidos/encargo.md): el formato del encargo.

## No construido todavía

**Puerta B, proyectos que nacen de una idea o un artefacto sin repositorio** (candidato aplazado P13). Hoy el Redactor de encargo ya convierte un artefacto en encargo, pero se necesita un repositorio, aunque sea vacío.

Fuente: conversación del 2026-11-04 (planteamiento 2); planeación v1.9, secciones 6.3 y 7.2; arnés v1.1, secciones 3 y 11.
