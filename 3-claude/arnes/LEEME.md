# Arnés · de dónde sale su contexto

Puerta de entrada para quien diseñe o cambie el arnés de un agente o de un departamento. **Si algo no coincide con el código, manda el código.**

## 1. Fuentes

| Qué | Dónde | Qué aporta |
|---|---|---|
| Diseño | `Documentación/Planeación del proyecto/v1.1_2026-11-03_arnes-compartido-oficina-devminus.md` | Los tres niveles del arnés, células, permisos por rol, versiones y seguridad |
| Barreras | `Documentación/Planeación Visual Agente de inteligencia artificial/harness-guardrails_v3_2026-11-01.md` | Guardrails dentro del arnés |
| Conceptos | `Documentación/AI Engineer/agente-listado-v1.0-2026-11-11.md` | La lista de conceptos de un agente, con los del arnés |
| Estado | `Documentación/Estado de construcción/checklists-agentes-y-arnes_2026-11-21.md` | Qué está construido (foto de esa fecha) |
| Decisiones | `DECISIONES.md` | Lo aceptado y lo aplazado; P57 resume las columnas de abajo |
| Lo construido | `motor/`, `grafo/`, `permisos-por-rol/`, `topes/` (cada una con su `LEEME.md` cuando lo tiene) y `../agentes-sdk/` | El arnés real |

Los agentes llegan a estos textos con `buscar-conocimiento` (la herramienta `buscar`, con la oficina fijada por el arnés; ver `3-claude/rag/LEEME.md`): el corpus `biblioteca-oficina` del RAG incluye `Documentación/**/*.md` y `3-claude/**/*.md`. Un documento nuevo aparece ahí después de reindexar.

## 2. Las cuatro columnas a tener en cuenta

**Es una lista para revisar al diseñar. No obliga a construir nada:** lo que se construya se decide en `DECISIONES.md`, con su condición.

| Columna | Pregunta que responde | Piezas | Parte (de la fuente) |
|---|---|---|---|
| Execution Environment | ¿Dónde trabaja? | Filesystem, Sandbox, Code Interpreter | 3 |
| Context Management | ¿Cómo no se satura? | Skills, Memory, Summarization, Context offloading, Prompt caching | 4 |
| Delegation | ¿Cómo reparte el trabajo? | Planning, Subagents | 5 |
| Steering | ¿Cómo lo controlo yo? | Human-in-the-loop | sin dato |

La tabla la trajo Juanse el 2026-12-03 de una fuente externa; la columna «Parte» es la numeración de esa fuente.

## 3. ¿Se necesita cada pieza?

Revisión del 2026-12-04, pedida por Juanse: lo que importa es si la pieza se necesita y se adapta a este proyecto, no solo si ya está construida. Es para tenerlo en cuenta al hablar del arnés y al construirlo; no obliga a construir. El ahorro de la caché es una estimación, sin confirmar con una corrida real.

| Pieza | ¿Se necesita? | Por qué | Para qué |
|---|---|---|---|
| Filesystem (copia aparte por corrida) | Sí | Sin ella, un agente que se equivoca daña el proyecto real | Que nada toque tu código hasta que apruebes |
| Sandbox (contenedor aislado) | Sí, antes del primer cliente. Para tus repositorios, no | El repositorio de un cliente puede ejecutar código ajeno al instalar dependencias. Los tuyos son de confianza (A32) | Proteger tu computador en el objetivo 2 |
| Code Interpreter (compilar y correr pruebas) | Sí | Un agente que escribe código sin probarlo entrega cosas rotas | Que el agente compruebe su trabajo antes de entregarlo |
| Skills | No, por ahora | Las fichas ya cumplen ese papel. Solo ahorrarían si hubiera instrucciones que se usan a veces y se cargan siempre | Bajar tokens, si una medición lo justifica |
| Memory: documentos (RAG) | Sí | Los agentes tienen que diseñar con las reglas vigentes y citarlas | Que no inventen reglas ni usen decisiones viejas |
| Memory: versiones aprobadas | Sí | Sin ella no sabes qué versión de cada agente corrió | Volver atrás si una versión empeora, y que no corra nada sin tu aprobación |
| Memory: trazas de corridas | Sí | Es la única forma de medir costo, calidad y dónde falla | Toda la optimización: sin trazas no hay datos |
| Summarization (resumen propio) | No, por ahora | Cada paso es una sesión nueva y corta, y Claude Code ya resume si una se alarga | Solo si una corrida real muestra pasos cerca del tope |
| Context offloading (documentos entre agentes) | Sí | Pasar todo de un agente a otro dispara los tokens y mezcla información | Que cada agente lea solo lo suyo: menos gasto y menos errores |
| Prompt caching | Útil, no imprescindible | Ahorra entre 5 y 10 % estimado; ya está hecho y no cuesta mantenerlo | Abaratar las repeticiones del mismo agente |
| Planning (el líder planea) | Sí | Sin plan, los agentes trabajan sin orden ni criterio de terminado | Repartir el encargo y saber cuándo está listo |
| Subagents (un agente por rol) | Sí, en flujo fijo | Quien escribe no puede revisarse a sí mismo. Agentes que crean otros agentes harían impredecible el gasto | Separar roles con el gasto bajo control |
| Human-in-the-loop | Sí, lo más importante | Es la regla central: nada se aplica sin la aprobación de Juanse | Que Juanse decida lo que entra |

**Resumen:** 9 se necesitan, 1 solo antes de trabajar con clientes (sandbox), 2 no hacen falta por ahora (skills y resumen propio) y 1 es útil pero no imprescindible (caché, que ya existe). Son 13 filas porque la memoria va en tres.

## 4. Estado de cada pieza (revisado el 2026-12-03)

✅ construido · ❌ a medias · ⬜ sin construir

| Pieza | Estado | Qué hay hoy | Cuándo volver a mirarla (P57) |
|---|---|---|---|
| Filesystem | ✅ | Cada corrida trabaja en una copia aparte con su rama (`motor/copia.py`) | — |
| Sandbox | ❌ | Guardia, permisos por rol y entorno mínimo; sin contenedor aislado | **Obligatorio antes del primer repositorio de cliente** |
| Code Interpreter | ✅ | Herramientas de compilar y correr pruebas del catálogo | — |
| Skills | ❌ | La ficha, las reglas del piso y los documentos compartidos; sin skills de Claude Code | Tras medir la caché: si las instrucciones fijas son el 30 % o más de la entrada, prioridad alta |
| Memory | ❌ | RAG y registro de versiones; la memoria de corridas no tiene corridas reales | Se llena con la primera corrida real |
| Summarization | ⬜ | Solo lo que hace Claude Code por dentro | Si una corrida real muestra pasos cerca del tope por llamada |
| Context offloading | ✅ | Cada agente deja documentos y el siguiente lee solo los suyos | — |
| Prompt caching | ❌ | Cambio hecho, medido y unido (PR #107); sin indicador en los dashboards | Confirmarlo con la primera corrida real |
| Planning | ✅ | El líder planea dentro de un grafo fijo | — |
| Subagents | ✅ | Cada agente es una sesión aparte; no crean otros, para controlar el gasto | — |
| Human-in-the-loop | ✅ | Aprobaciones, preguntas, pausa, revisores con tope de 3 vueltas y versiones aprobadas (A91) | — |

## 5. Al diseñar el arnés de un departamento

1. Contestar las cuatro preguntas de la sección 2, junto a los 7 puntos de A86, y revisar en la sección 3 si cada pieza se necesita en ese departamento.
2. Usar primero las piezas comunes del motor; lo propio del piso son sus permisos, su grafo y sus rúbricas.
3. Lo que falte y no se vaya a construir queda en `DECISIONES.md` como aplazado, con su condición.
