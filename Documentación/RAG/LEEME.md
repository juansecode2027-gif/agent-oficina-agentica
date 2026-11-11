# RAG

Documentación de teoría sobre la arquitectura **RAG** (generación aumentada por recuperación): cómo se construye, cómo se mide y cuándo conviene. Es contexto del proyecto, no una instrucción de construir: un RAG se construye solo si el proceso lo necesita y así lo dice `decision-rag.md`.

| Archivo | Qué es |
|---|---|
| [rag-manual-vs-frameworks.md](rag-manual-vs-frameworks.md) | Guía principal. El mismo RAG en 12 pasos, primero a mano y luego con LangChain, LangGraph y LangSmith; los **16 indicadores** (recuperación, generación, operación y usuarios), la tabla síntoma → indicador → ajuste, el proceso de evaluación, la comparación y el glosario |
| [rag-teoria.md](rag-teoria.md) | Los 14 pasos con streaming (indexing, consulta y streaming, operar), con cada uno en palabras técnicas y simples, y las métricas básicas. Es la versión corta y visual |
| [arquitectura-rag-oficina.md](arquitectura-rag-oficina.md) | **Cómo es el RAG de esta oficina**, paso por paso frente a los 14 pasos de la teoría: corpus, troceado, embeddings locales, índice SQLite, búsqueda mixta con citas, trazas y la prueba de valor. El código está en `3-claude/rag/` |
| [decisiones-rag/](decisiones-rag/) | Una decisión por proceso (`decision-rag-*.md`): si necesita RAG, por qué y con qué evidencia. Hoy: [la biblioteca de la oficina](decisiones-rag/decision-rag-biblioteca-oficina.md) (sí, construido y medido: hit rate 0,81 y ahorro del 90 %) y [los artefactos de Marketing digital](decisiones-rag/decision-rag-marketing-artefactos.md) (sí, aplazado hasta exportarlos) |

## Fuentes

- «RAG manual vs RAG con Frameworks», v1.3 del 8 de noviembre de 2026 (basada en la serie «RAG From Scratch» de LangChain). El original es un HTML en la carpeta de descargas de Juanse; no está en el proyecto.
- Artefacto «RAG de punta a punta · Con Frameworks (LangChain + LangSmith)», v1.0 del 8 de noviembre de 2026: https://claude.ai/artifact/FWbpj8mc158dD91ogUXJoG. Queda para verlo funcionando, con su espacio de embeddings en 3D.

Los dos son de **solo teoría**: se quitaron los ejemplos puntuales y el caso ficticio del artefacto. La lista de lo omitido está al final de cada `.md`.

## Quién la usa

| Agente del piso AI Engineering | Para qué |
|---|---|
| Arquitecto de soluciones de IA | Decidir si un proceso necesita RAG y escribir `decision-rag.md` |
| Ingeniero de memoria y RAG | Construirlo (a mano o con frameworks) solo si la decisión es sí |
| Evaluador de IA | Golden set, línea base y los indicadores de los grupos A y B |
| Ingeniero de trazas y mejora | Capturar cada búsqueda y los indicadores de los grupos C y D |
| Revisor de seguridad y costos de IA | Permisos por documento, inyección de instrucciones y costo por consulta |

## Cómo se relaciona con el resto del proyecto

- **Trazas** (A37): `3-claude/memoria/LEEME.md`. Las trazas de los agentes no necesitan RAG: son datos estructurados y se consultan con SQL.
- **Loops y mejora:** `Documentación/Loop y trazas/`. El ciclo de mejora del RAG (medir, cambiar una perilla, comparar) es el principio de cambiar una pieza por ciclo del Loop 4.
- **Evals:** `Documentación/Evals/evals-teoria.md`. Los 16 indicadores del RAG se pueden ubicar en sus categorías de evals.
- **Checklist:** `Documentación/AI Engineer/checklist-ingenieria-agentica-teoria.md` (A5 memoria, A6 RAG).
- **Aislamiento:** el índice y las trazas de un repositorio externo viven en ese repositorio, nunca en el de la oficina.
