# Piso Recepción y triaje

**Identificador:** `recepcion-triaje` (no cambia) · **Nombre en la torre:** Recepción y triaje · **Familia:** Entrada · **Estado:** borrador, por aprobar con Juanse.

Es la puerta de la torre y el primer piso desde abajo (decisión A13). Aquí llega cada repositorio, se entiende qué hay que hacer y se **programa el recorrido** por los pisos. Planteamiento 2 elegido por Juanse el 2026-11-04 (decisión A17).

## Qué hace

1. Recibe el repositorio, tus instrucciones y, si quieres, un artefacto adjunto, por el **panel de chat** del piso.
2. Analiza el repositorio y, por separado, convierte lo tuyo en un **encargo**: el prompt de trabajo de cada piso.
3. Te pregunta solo lo que falta, como máximo 2 preguntas por ronda, y espera tu respuesta antes de decidir la ruta.
4. Propone la **ficha de ruta**: qué pisos recorre el repositorio (solo los que existen), en qué orden, si cada uno **mejora** lo que hay o **empieza de cero**, qué recibe y entrega cada uno y su tope. Lo que hace falta y no existe queda como pendiente de construir.
5. Cuando la apruebas, el arnés del proyecto ejecuta la ruta piso por piso. Ningún piso arranca sin que tú hayas aprobado el anterior. Si la rechazas, la ruta se vuelve a armar (hasta 3 veces).

## Equipo (4 agentes, una orquestación)

| Agente | Modelo | Rol | Ve |
|---|---|---|---|
| [Líder de recepción](agentes/lider-recepcion.md) | Opus | Líder orquestador | Todo, en resumen |
| [Analista de repositorio](agentes/analista-repositorio.md) | Sonnet | Solo lectura | Solo el repositorio |
| [Redactor de encargo](agentes/redactor-encargo.md) | Sonnet | Diseño (documentos) | Solo tus instrucciones y tus adjuntos |
| [Revisor de ruta](agentes/revisor-ruta.md) | Sonnet | Solo lectura | Diagnóstico, encargo y ficha |

Orquestación: [orquestaciones/recepcion.md](orquestaciones/recepcion.md). El Analista y el Redactor trabajan **en paralelo y con datos separados**: cada uno trabaja con su propio material y no se mezclan, para mantener el contexto separado y barato. **El arnés lo hace cumplir** (decisión A82): la clave `ve` de [los permisos del piso](../../arnes/permisos-por-rol/recepcion-triaje.json) dice qué ve cada uno, el ejecutor no le pasa el encargo al Analista y la guardia niega leer la copia a los otros tres.

## Arnés (decisión A82)

- **Permisos:** [`recepcion-triaje.json`](../../arnes/permisos-por-rol/recepcion-triaje.json). Nadie edita: todos leen y escriben documentos.
- **Rúbrica:** [rubricas/revision.md](rubricas/LEEME.md), 18 criterios; la ficha se revisa casi toda por código.
- **Router:** en sombra; no hay nada que recortar y nadie baja de modelo.
- **Pisos disponibles:** [compartidos/pisos-disponibles.md](compartidos/pisos-disponibles.md), la lista de lo que se puede programar, con su tope. Una prueba la mantiene igual a lo que existe.

## De dónde recibe y a quién entrega

- **Recibe** de Juanse, por el panel: el repositorio conectado (el arnés hace la copia de trabajo), las instrucciones y los adjuntos.
- **Entrega** al arnés del proyecto: la ficha de ruta aprobada y el encargo, con una sección para cada piso. El arnés lanza la primera etapa.

## Archivos

- [proceso.md](proceso.md): los pasos de la recepción y su estado.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.
- [compartidos/ficha-de-ruta.md](compartidos/ficha-de-ruta.md): el formato de la ficha y cómo se programan las etapas.
- [compartidos/encargo.md](compartidos/encargo.md): el formato del encargo.
- [compartidos/pisos-disponibles.md](compartidos/pisos-disponibles.md): qué pisos se pueden programar hoy, con su tope.

## No construido todavía

**Puerta B, proyectos que nacen de una idea o un artefacto sin repositorio** (candidato aplazado P13). Hoy el Redactor de encargo ya convierte un artefacto en encargo, pero se necesita un repositorio, aunque sea vacío.

Fuente: conversación del 2026-11-04 (planteamiento 2); planeación v1.9, secciones 6.3 y 7.2; arnés v1.1, secciones 3 y 11.
