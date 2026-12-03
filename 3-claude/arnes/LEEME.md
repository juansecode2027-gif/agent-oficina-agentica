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

Los agentes llegan a estos textos con `buscar-conocimiento`: el corpus `biblioteca-oficina` del RAG incluye `Documentación/**/*.md` y `3-claude/**/*.md`. Un documento nuevo aparece ahí después de reindexar.

## 2. Las cuatro columnas a tener en cuenta

**Es una lista para revisar al diseñar. No obliga a construir nada:** lo que se construya se decide en `DECISIONES.md`, con su condición.

| Columna | Pregunta que responde | Piezas | Parte (de la fuente) |
|---|---|---|---|
| Execution Environment | ¿Dónde trabaja? | Filesystem, Sandbox, Code Interpreter | 3 |
| Context Management | ¿Cómo no se satura? | Skills, Memory, Summarization, Context offloading, Prompt caching | 4 |
| Delegation | ¿Cómo reparte el trabajo? | Planning, Subagents | 5 |
| Steering | ¿Cómo lo controlo yo? | Human-in-the-loop | sin dato |

La tabla la trajo Juanse el 2026-12-03 de una fuente externa; la columna «Parte» es la numeración de esa fuente.

## 3. Estado de cada pieza (revisado el 2026-12-03)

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
| Prompt caching | ❌ | Cambio hecho y medido, **pendiente de unirse** (PR #107); sin indicador en los dashboards | Confirmarlo con la primera corrida real |
| Planning | ✅ | El líder planea dentro de un grafo fijo | — |
| Subagents | ✅ | Cada agente es una sesión aparte; no crean otros, para controlar el gasto | — |
| Human-in-the-loop | ✅ | Aprobaciones, preguntas, pausa, revisores con tope de 3 vueltas y versiones aprobadas (A91) | — |

## 4. Al diseñar el arnés de un departamento

1. Contestar las cuatro preguntas de la sección 2, junto a los 7 puntos de A86.
2. Usar primero las piezas comunes del motor; lo propio del piso son sus permisos, su grafo y sus rúbricas.
3. Lo que falte y no se vaya a construir queda en `DECISIONES.md` como aplazado, con su condición.
