# Arquitectura del RAG de la oficina

> Cómo está construido el RAG de este proyecto, paso por paso frente a los 14 pasos de `rag-teoria.md`. La teoría explica cómo se hace un RAG en general; este documento explica **cómo lo hacemos nosotros** y por qué. El código vive en `3-claude/rag/`.

## En una frase

Un buscador local sobre los documentos de la oficina que devuelve fragmentos con su cita, para que los agentes diseñen con las reglas vigentes sin cargar toda la documentación en su contexto.

## Los corpus

Cada corpus tiene su índice propio y no se mezcla con los otros.

| Corpus | Qué entra | Quién lo consulta | Estado |
|---|---|---|---|
| `biblioteca-oficina` | Los `.md` de `Documentación/`, `DECISIONES.md`, `CLAUDE.md`, los `LEEME` y todas las fichas, reglas y orquestaciones de `3-claude/` | Todas las oficinas | Activo |
| `marketing-artefactos` | Los artefactos de Juanse, exportados a `.md`, para la fábrica de libros | Solo Marketing digital | Pendiente de exportar |
| Un corpus por repositorio externo | Lo que decida su `decision-rag.md` | Los agentes que trabajan ese repositorio | Vive en ese repositorio, nunca aquí |

## Los 14 pasos, en este proyecto

| # | Paso de la teoría | Cómo lo hacemos | Por qué así |
|---|---|---|---|
| 1 | Preparar el entorno | Python con `sentence-transformers`; trazas siempre encendidas (A37) | Sin claves de API: todo es local |
| 2 | Cargar los documentos | Solo `.md` del corpus; se excluyen HTML, `.env`, trazas, `1-gemini/` y lo archivado | La regla del proyecto: el contexto se lee de los `.md` |
| 3 | Dividir en trozos | Por sección (encabezados), con su ruta de títulos; sin cortar tablas ni código; máximo 900 caracteres (desde la afinación del 13 de noviembre, A56). En `DECISIONES.md`, **una decisión por trozo** | La unidad de sentido es la sección; una decisión se cita por su número |
| 4 | Embeddings | Modelo local `BAAI/bge-m3`, multilingüe | Los datos no salen de la máquina; entiende bien el español |
| 5 | Guardar en el almacén vectorial | `3-claude/db/rag.sqlite`: trozos, búsqueda de texto (FTS5) y vectores | El mismo motor que el resto del estado; reconstruible y fuera de Git |
| 6 | La pregunta | La hace un agente con la herramienta `buscar-conocimiento` | Es una herramienta más del catálogo, de solo lectura |
| 7 | Vectorizar la pregunta | Con el mismo modelo del índice; si el modelo cambió, no se mezclan | Vectores de modelos distintos no se comparan |
| 8 | Recuperar los top-k | Búsqueda por texto (BM25) y por significado (coseno), unidas con Reciprocal Rank Fusion | El texto acierta en nombres exactos (A31, `si_rechaza`); el significado, en preguntas dichas con otras palabras |
| 9 | Reordenar | No por ahora | Se agrega si los indicadores lo piden: una perilla por ciclo |
| 10 | Armar el contexto | El agente recibe los trozos con cita, tipo, oficina, fecha y vigencia | Puede citar y saber si una regla sigue vigente |
| 11 | Generar | Lo hace el agente que preguntó, no el buscador | El buscador no inventa: solo trae fuentes |
| 12 | Mostrar con citas | Cada afirmación lleva su `archivo#sección`; sin fuente, «no sé» | El Revisor puede comprobar cada cita |
| 13 | Registrar la traza | Un evento por indexación, búsqueda y evaluación, en `memoria/episodica/crudas/ai-engineering/rag/` | A37, y alimenta el Loop 4 |
| 14 | Evaluar y cerrar el ciclo | Golden set en `3-claude/rag/evals/`, indicadores de recuperación y operación, resultados con fecha | Para comparar versiones y aplicar la prueba de valor |

## Lo que agregamos y la teoría no trae

1. **Vigencia.** Cada trozo sabe si su decisión sigue vigente. Una decisión tachada en `DECISIONES.md` (por ejemplo A10, ajustada por A31) queda fuera por defecto, para que nadie diseñe con una regla vieja.
2. **Permisos por oficina.** Cada corpus dice quién puede consultarlo.
3. **La prueba de valor.** El RAG se queda solo si acierta 8 de cada 10 preguntas del golden set y gasta al menos 80 % menos tokens que leer los archivos completos. Si no, se quita.
4. **Aislamiento de repositorios externos.** Su índice, sus trazas y sus evals viven en su repositorio.
5. **Actualización sola.** Mientras el buscador local está encendido, `actualizador.py` detecta los documentos cambiados y rehace el índice sobre una copia.
6. **Lo que no entra.** Casos de examen, estado local del arnés y documentos reemplazados quedan fuera por el `excluye` del corpus.

## Quién hace qué

| Rol | Qué hace en el RAG |
|---|---|
| Arquitecto de agentes y orquestación | Decide si un proceso necesita RAG y escribe su `decision-rag-*.md` |
| Ingeniero de memoria y RAG | Construye y mantiene el indexador, el buscador y los corpus |
| Evaluador de IA | Dueño del golden set y de los indicadores de recuperación y generación |
| Ingeniero de trazas y mejora | Captura cada búsqueda y aplica el ciclo de mejora (una perilla por vez) |
| Revisor de seguridad y costos de IA | Revisa permisos por corpus, secretos e instrucciones escondidas |
| Ingeniero de herramientas y permisos | Registra `buscar-conocimiento` en el catálogo y lo asigna por rol |

## Indicadores

De los 16 de `rag-manual-vs-frameworks.md`, hoy se miden los de **recuperación** (Hit Rate@k, MRR, Context Precision, Context Recall) y los de **operación** (latencia p50 y p95, tokens por consulta, error rate y ahorro frente a leer los archivos). Los de **generación** y **usuarios** necesitan el ejecutor real y un juez: quedan pendientes y no se inventan.

## Dónde se ve

En el hangar **RAG**, junto a Memoria: tres monitores (corpus, búsquedas recientes con sus citas, e indicadores). Lo dibuja Gemini con datos de ejemplo; después `publicar.py` le entregará los datos reales.
