# Piso AI Engineering y LLMOps · la fábrica de agentes

**Identificador:** `ai-engineering` (no cambia; solo el nombre visible suma «y LLMOps», decisión A77) · **Estado:** borrador, por aprobar con Juanse · **Decisión:** A39 (reemplaza a A31).

AI Engineering **construye los agentes, los loops y las orquestaciones de los demás pisos** de la oficina, y primero se construye a sí mismo. Cada agente sale completo: modelo, prompt, herramientas y permisos, loop, verificación, eventos si los necesita, mejora, trazas, evals, límites y supervisión humana. También construye el RAG de la oficina (A40) y, cuando llegue un repositorio externo, lo diagnostica y decide qué agentes, loops y RAG necesita.

## Equipo (12 agentes, una orquestación)

| Agente | Modelo | Puntos del checklist | Loops |
|---|---|---|---|
| [Líder AI Engineering y LLMOps](agentes/lider-ai-engineering.md) | Opus | Objetivo del trabajo, activación de especialistas, aprobación | 1 y 2 (su plan lo revisa Juanse) |
| [Analista de IA](agentes/analista-ia.md) | Sonnet | Diagnóstico contra M1–S5 y el mapa de piezas | 1 |
| [Arquitecto de agentes y orquestación](agentes/arquitecto-soluciones-ia.md) | Opus | O1 descomposición, O2 contratos, O5 humano en el medio, decisión de RAG, loops por agente | 1 y 2 (lo revisan el Evaluador y el Revisor); diseña los cuatro |
| [Ingeniero de modelo y costo](agentes/ingeniero-modelo-costo.md) | Sonnet | M1 elección de modelo, M3 determinismo, L4 costo y latencia | 1 y 2 |
| [Ingeniero de prompts](agentes/ingeniero-prompts.md) | Sonnet | M2 prompts por rol | 1 y 2 |
| [Ingeniero de herramientas y permisos](agentes/ingeniero-herramientas-mcp.md) | Sonnet | A3 diseño de herramientas, S1 permisos mínimos | 1 y 2 |
| [Ingeniero de arnés](agentes/ingeniero-arnes.md) | Sonnet | A1 loop y parada, A2 contexto, A4 salida estructurada, A7 alucinaciones, A8 tiempos, S2 topes | 1 y 2; construye el Loop 1 de los demás |
| [Ingeniero de orquestación](agentes/ingeniero-orquestacion.md) | Sonnet | O3 estado, O4 rutas, O6 persistencia, O7 fallos, O8 idempotencia, O9 concurrencia, S4 sandbox; Loop 3 | 1 y 2; construye el Loop 2 y el Loop 3 de los demás |
| [Ingeniero de memoria y RAG](agentes/ingeniero-memoria-rag.md) | Sonnet | A5 memoria, A6 RAG (solo si la decisión es sí) | 1 y 2 |
| [Evaluador de IA](agentes/evaluador-ia.md) | Sonnet | L2 evals y datasets, L3 regresión, rúbricas del Loop 2, línea base, indicadores del RAG | 1 y 2; construye el Loop 2 (rúbricas) de los demás |
| [Ingeniero de trazas y mejora](agentes/ingeniero-trazas-mejora.md) | Sonnet | L1 trazas, L5 monitoreo, L6 versionado, S5 auditoría; Loop 4 | 1, 2 y 4; construye el Loop 4 de los demás |
| [Revisor de seguridad y costos de IA](agentes/revisor-seguridad-costos-ia.md) | Opus | S1 a S5 y verificación de L4 | 1 y 2 (es el revisor) |

3 en Opus (Líder, Arquitecto y Revisor) y 9 en Sonnet. Todos los especialistas son opcionales: el Líder activa solo los que el trabajo necesita. Tope por trabajo: (12 + 6) × 40.000 = **720.000 tokens**.

## Qué construye cada uno para un piso

| Agente | Construye |
|---|---|
| Analista | El diagnóstico contra los 31 puntos y las 26 piezas |
| Arquitecto | El diseño del piso y las decisiones de RAG |
| Modelo y costo | Los modelos y los topes |
| Prompts | Las fichas y las reglas del piso |
| Herramientas y permisos | El catálogo y los permisos por rol |
| Arnés | El Loop 1 de cada agente y el ejecutor real |
| Orquestación | Los grafos y los loops 2 y 3 |
| Memoria y RAG | La memoria y el RAG |
| Evaluador | La línea base, las pruebas, las rúbricas y los golden sets |
| Trazas y mejora | La captura de trazas, el Loop 4 y las versiones |
| Revisor | La revisión de seguridad y costo |

## Qué salió del piso

Ingesta y troceado y búsqueda y citas se fusionaron en Memoria y RAG; automatización y documentos y multimodal pasaron a candidatos aplazados (P27); separar ingesta queda aplazado (P28). Los perfiles anteriores están en el historial de Git.

## Archivos

- [orquestaciones/ai-engineering.md](orquestaciones/ai-engineering.md): el loop del piso.
- [proceso.md](proceso.md): cómo se construye un piso, paso a paso.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.
- [rubricas/](rubricas/LEEME.md): las rúbricas del Loop 2, versionadas: con qué criterios califica cada revisor.
- [criterios-de-exito.md](criterios-de-exito.md): cuándo una corrida salió bien, con número.
- Grafo: `3-claude/arnes/grafo/ai-engineering.json` · Permisos: `3-claude/arnes/permisos-por-rol/ai-engineering.json`.

Fuente: decisión A39; replanteo del piso (2026-11-10); checklist de ingeniería agéntica; guía de loops v1.17 y mapa de piezas; teoría de evals y de RAG.
