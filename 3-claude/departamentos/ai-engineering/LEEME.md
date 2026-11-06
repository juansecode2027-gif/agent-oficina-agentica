# Piso AI Engineering

**Identificador:** `ai-engineering` (no cambia) · **Nombre en la torre:** AI Engineering · **Estado:** borrador, por aprobar con Juanse.

Recibe repositorios que usan o necesitan inteligencia artificial: modelos de lenguaje, búsqueda en documentos (RAG), agentes y herramientas MCP, automatización de sistemas sin API y lectura de documentos.

## Equipo (13 agentes, una orquestación)

| Agente | Modelo | Rol |
|---|---|---|
| [Líder AI Engineering](agentes/lider-ai-engineering.md) | Opus | Líder |
| [Analista de IA](agentes/analista-ia.md) | Sonnet | Solo lectura |
| [Arquitecto de soluciones de IA](agentes/arquitecto-soluciones-ia.md) | Opus | Diseño |
| [Evaluador de IA](agentes/evaluador-ia.md) | Sonnet | Evaluación |
| [Revisor de seguridad y costos de IA](agentes/revisor-seguridad-costos-ia.md) | Opus | Solo lectura |
| [Ingeniero de modelo y costo](agentes/ingeniero-modelo-costo.md) | Sonnet | Escritura de código |
| [Ingeniero de prompts](agentes/ingeniero-prompts.md) | Sonnet | Escritura de código |
| [Ingeniero de ingesta y troceado](agentes/ingeniero-ingesta-troceado.md) | Sonnet | Escritura de código |
| [Ingeniero de búsqueda y citas](agentes/ingeniero-busqueda-citas.md) | Sonnet | Escritura de código |
| [Ingeniero de herramientas MCP](agentes/ingeniero-herramientas-mcp.md) | Sonnet | Escritura de código |
| [Ingeniero de agentes](agentes/ingeniero-agentes.md) | Sonnet | Escritura de código |
| [Ingeniero de automatización](agentes/ingeniero-automatizacion.md) | Sonnet | Escritura de código (opcional) |
| [Ingeniero de documentos y multimodal](agentes/ingeniero-documentos-multimodal.md) | Sonnet | Escritura de código (opcional) |

3 en Opus (líder, arquitecto y revisor de seguridad) y 10 en Sonnet. Tope por trabajo: (13 + 6) × 40.000 = 760.000 tokens.

## Por qué una sola orquestación (opción B, decisión A31)

La decisión A10 dividía el piso en tres células (LLM y prompts, RAG, y agentes y MCP), cada una con su líder. Con la regla que se aplicó después a Backend (A11 y A16), «las células solo se justifican si los datos no se pueden mezclar», queda **una sola orquestación con un solo líder**, pero se mantiene la división fina de especialistas de A10. Las células quedan como candidato aplazado (P24) para cuando lleguen varios repositorios de IA al mismo tiempo.

**Todos los especialistas son opcionales:** el Líder activa en su plan solo los que el trabajo necesita. Un repositorio sin búsqueda en documentos no gasta en los ingenieros de RAG.

## Qué no está en este piso

- **Vigilancia en producción (LLMOps):** el Ingeniero de observabilidad de IA está en el piso **Producción (LLMOps)** (decisión A14).
- **Pruebas de código normal** (por ejemplo Jest): van al piso QA y pruebas. Aquí solo van las evaluaciones propias de la IA.
- **El arnés y el grafo del edificio:** hacen funcionar a los agentes de DevMinus y viven en `3-claude/arnes/`. Los agentes que este piso construye son parte del código de cada repositorio.

## De dónde recibe y a quién entrega

- **Recibe** por el arnés del proyecto: la copia de trabajo y la ficha de ruta.
- **Entrega** al arnés: el resumen para la aprobación de Juanse con el antes y el después medidos y, una vez aprobado, el paso a Producción.

## Archivos

- [orquestaciones/ai-engineering.md](orquestaciones/ai-engineering.md): el loop del piso.
- [proceso.md](proceso.md): los pasos de un trabajo de IA frente a lo que cubre el equipo.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.
- Grafo para el motor: `3-claude/arnes/grafo/ai-engineering.json`.

Fuente: planeación v1.9, sección 7.7; arnés v1.1, sección 5; decisiones A10, A14 y A31.
