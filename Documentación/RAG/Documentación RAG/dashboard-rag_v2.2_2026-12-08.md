> **De dónde viene:** artefacto de Claude de Juanse, traído el 2026-12-08. Original con formato: [dashboard-rag_v2.2_2026-12-08.html](dashboard-rag_v2.2_2026-12-08.html).
>
> El historial de prompts no está en las copias del repositorio.

# Dashboard RAG

Plantilla maestra con todos los indicadores para construir un sistema RAG en producción, en orden de construcción y clasificados por el tipo de RAG al que pertenecen.

Versión 2.2 · 92 indicadores · La v2.2 agrega el tema «Pipeline y tablas», que está aparte en [pipeline-rag_v1.4](pipeline-rag_v1.4_2026-12-08.md).

## Mapa por tipo de RAG

Qué indicadores son propios de cada tipo. “Aplican” cuenta el total si el proyecto usara solo ese tipo: los que se suman a documentos se cuentan sobre esa base.

| Tipo | Qué cambia | Aplican | Indicadores propios |
|---|---|---|---|
| Documentos | Base de documentos: el conjunto original de indicadores. | 44 · | 88a9101112131415161719202530 |
| SQL | Datos en tablas. Reemplaza la base de documentos si va solo. | 41 · | 3a7a7b7c81517a17d1930a30d41a |
| Grafo | Se suma a documentos: relaciones entre entidades. | 50 · | 6c13b13c15a17b30b |
| Multimodal | Se suma a documentos: imágenes, planos y audio. | 50 · | 10a10b13a17c27a30c |
| Agéntico | Decide pasos, herramientas y acciones. | 56 · | 6b6d19b23b23c26a26b26c32a32b38a39a |
| Corrective | Corrige las búsquedas que salen mal. | 46 · | 20a32d |
| Self-RAG | Verifica sus propias respuestas. | 47 · | 23a31a38c |
| Adaptive | Ajusta el esfuerzo a la dificultad de la pregunta. | 47 · | 19a32c38b |
| Conversacional | Entiende preguntas de seguimiento. | 48 · | 2525a25b27b32e |
| Modular | Arquitectura de módulos intercambiables. | 47 · | 6a34a43a |

## Recorrido de construcción

Ocho familias en orden cronológico. Toca una para ir a su bloque en la tabla.

Familia 1 Definición y alcance 11 indicadores · 5 nuevos Familia 2 Preparar los datos 19 indicadores · 10 nuevos Familia 3 Recuperación (búsqueda) 12 indicadores · 7 nuevos Familia 4 Generación y respuesta 10 indicadores · 5 nuevos Familia 5 Seguridad y gobierno 9 indicadores · 5 nuevos Familia 6 Evaluación y calidad 16 indicadores · 11 nuevos Familia 7 Interfaz y despliegue 7 indicadores · 3 nuevos Familia 8 Operación y mejora continua 8 indicadores · 3 nuevos

## Indicadores

Todos los indicadores, cada uno en su lugar dentro del orden de construcción. Para ver solo los de un tipo, usa las pestañas de arriba. La referencia (#13a) es el código fijo de cada indicador.

**Combina los tipos de tu proyecto**

**92** indicadores Toca uno o varios tipos para armar la combinación de tu proyecto.

Pertenece a: Todos Documentos SQL Grafo Multimodal Agéntico Corrective Self-RAG Adaptive Conversacional Modular

| Paso · Ref | Indicador | Pertenece a | Meta / cómo se mide | Criticidad | ¿Se hizo? | ¿Tiene revisión humana? |
|---|---|---|---|---|---|---|
| 1. Definición y alcance Familia crítica 11 indicadores · 5 nuevos |  |  |  |  |  |  |
| 1 #1 | Caso de uso y objetivo de negocio | Todos | Problema, usuarios y KPI de negocio definidos y aprobados | Crítica |  |  |
| 2 #2 | Preguntas objetivo | Todos | Al menos 30 preguntas reales de usuarios recopiladas | Crítica |  |  |
| 3 #3 | Inventario de fuentes | Todos | 100% de las fuentes listadas con dueño, formato y frecuencia de cambio | Crítica |  |  |
| 4 #3a | Glosario de negocio | SQL | Términos como “cartera” o “venta neta” definidos y mapeados a columnas | Alta |  |  |
| 5 #4 | Golden set de evaluación | Todos | Al menos 50 preguntas con respuesta esperada y fuente | Crítica |  |  |
| 6 #5 | Matriz de permisos y privacidad | Todos | Quién ve qué, y datos sensibles identificados | Crítica |  |  |
| 7 #6 | Tipo de RAG y arquitectura | Todos | Tipos elegidos y justificados según el caso | Alta |  |  |
| 8 #6a | Módulos con interfaz definida | Modular | Cada pieza se puede reemplazar sin tocar las demás | Alta |  |  |
| 9 #6b | Catálogo de herramientas del agente | Agéntico | Cada herramienta con propósito, entradas, salidas y riesgos definidos | Crítica |  |  |
| 10 #6c | Esquema del grafo | Grafo | Tipos de entidad y de relación definidos | Crítica |  |  |
| 11 #6d | Entorno de prueba para las acciones del agente Nuevo v2.1 | Agéntico | Las acciones se prueban en un entorno aislado con datos de prueba antes de producción | Crítica |  |  |
| 2. Preparar los datos Familia crítica 19 indicadores · 10 nuevos |  |  |  |  |  |  |
| 12 #7 | Ingesta y conectores | Todos | 100% de las fuentes conectadas (documentos, bases de datos o APIs) con sincronización programada | Alta |  |  |
| 13 #7a | Esquema de la base de datos documentado | SQL | 100% de tablas y columnas descritas en lenguaje de negocio | Crítica |  |  |
| 14 #7b | Usuario de base de datos de solo lectura | SQL | El asistente consulta con un usuario sin permisos de escritura | Crítica |  |  |
| 15 #7c | Capa semántica o vistas aprobadas Nuevo v2.1 | SQL | El asistente consulta vistas limpias y aprobadas con reglas de negocio aplicadas, no tablas crudas | Crítica |  |  |
| 16 #8 | Limpieza y calidad de los datos | Documentos SQL | Documentos Sin duplicados; solo la versión vigente de cada documento SQL Duplicados, nulos y códigos inconsistentes identificados y corregidos en las tablas consultadas | Alta |  |  |
| 17 #8a | Detección de documentos que se contradicen Nuevo v2.1 | Documentos | Contradicciones entre fuentes detectadas y resueltas por un dueño; el asistente avisa si persisten | Alta |  |  |
| 18 #9 | Document parsing (layout y tablas) | Documentos | Al menos 98% de páginas bien extraídas en una muestra revisada | Crítica |  |  |
| 19 #10 | OCR de documentos escaneados | Documentos | Error de caracteres menor al 2% en muestra | Media |  |  |
| 20 #10a | Extracción de planos, imágenes y tablas visuales | Multimodal | Precisión medida en una muestra revisada | Crítica |  |  |
| 21 #10b | Transcripción de audio | Multimodal | Error de palabras menor al 10% | Media |  |  |
| 22 #11 | Chunking con solapamiento | Documentos | 300–800 tokens por chunk, 10–20% de solapamiento, sin ideas cortadas | Crítica |  |  |
| 23 #12 | Metadata por chunk | Documentos | 100% de chunks con documento, página, sección, fecha y permisos | Crítica |  |  |
| 24 #13 | Modelo de embeddings | Documentos | Elegido tras probarlo con el golden set en español | Alta |  |  |
| 25 #13a | Embeddings multimodales | Multimodal | Texto e imágenes en el mismo espacio de búsqueda, probado con el golden set | Alta |  |  |
| 26 #13b | Extracción de entidades y relaciones | Grafo | Precisión de al menos 85% en una muestra | Crítica |  |  |
| 27 #13c | Unión de entidades duplicadas (entity resolution) Nuevo v2.1 | Grafo | Variantes de un mismo nombre quedan en un solo nodo; duplicados por debajo de 2% en muestra | Crítica |  |  |
| 28 #14 | Indexación vectorial + léxica | Documentos | Índice vectorial y full-text creados; 100% de chunks indexados | Crítica |  |  |
| 29 #15 | Actualización y frescura de los datos | Documentos SQL | Documentos Documentos nuevos disponibles en menos de 24 h SQL Rezago de los datos frente al ERP en vivo definido y medido | Alta |  |  |
| 30 #15a | Actualización del grafo | Grafo | Tiempo y costo de reconstrucción dentro de lo aceptado | Media |  |  |
| 3. Recuperación (búsqueda) Familia crítica 12 indicadores · 7 nuevos |  |  |  |  |  |  |
| 31 #16 | Vector search (top-k) | Documentos | Recall@20 de al menos 90% en el golden set | Crítica |  |  |
| 32 #17 | Hybrid search + RRF | Documentos | 100% de búsquedas por código o ID encuentran el documento exacto | Crítica |  |  |
| 33 #17a | Generación y validación de la consulta SQL | SQL | Consultas validadas antes de ejecutarse; se bloquean las peligrosas o muy pesadas | Crítica |  |  |
| 34 #17b | Búsqueda multi-salto en el grafo | Grafo | Recorre relaciones de varios saltos para responder | Alta |  |  |
| 35 #17c | Búsqueda de imágenes y planos | Multimodal | La imagen o plano correcto se recupera junto al texto | Alta |  |  |
| 36 #17d | Resolución de nombres y valores | SQL | Nombres como “Torre Norte” se traducen al código real de la tabla | Crítica |  |  |
| 37 #18 | Filtros por metadata y permisos | Todos | Cero documentos o registros no permitidos en pruebas de acceso | Crítica |  |  |
| 38 #19 | Query rewriting e interpretación de la pregunta | Documentos SQL | Documentos Mejora medible del recall frente a la pregunta original SQL Pide aclaración cuando la pregunta es ambigua, por ejemplo “¿ventas brutas o netas?” | Alta |  |  |
| 39 #19a | Enrutador de consultas | Adaptive | Cada pregunta va a la ruta que corresponde a su dificultad | Alta |  |  |
| 40 #19b | Elección de herramienta | Agéntico | El agente elige la herramienta adecuada para cada tarea | Crítica |  |  |
| 41 #20 | Reranking | Documentos | Recall@5 sube al menos 10 puntos frente a sin reranker | Alta |  |  |
| 42 #20a | Evaluador de recuperación + fuente de respaldo | Corrective | Si lo recuperado no sirve, corrige la búsqueda o consulta una fuente aprobada | Crítica |  |  |
| 4. Generación y respuesta Familia crítica 10 indicadores · 5 nuevos |  |  |  |  |  |  |
| 43 #21 | Prompt del sistema | Todos | Responde solo con el contexto; tono y formato definidos; versionado | Crítica |  |  |
| 44 #22 | Citas de fuente | Todos | 100% de respuestas con fuente verificable (documento, tabla o consulta usada) | Crítica |  |  |
| 45 #23 | Refusal con umbral | Todos | Al menos 90% de preguntas sin respuesta en las fuentes se rechazan bien | Crítica |  |  |
| 46 #23a | Verificador de respuesta | Self-RAG | Revisa que cada afirmación tenga respaldo antes de responder | Crítica |  |  |
| 47 #23b | Límite de pasos y bucles | Agéntico | Tope de pasos definido; cero bucles infinitos en pruebas | Alta |  |  |
| 48 #23c | Manejo de errores y reintentos de herramientas Nuevo v2.1 | Agéntico | Cada falla se reintenta o se informa; cero tareas reportadas como completas sin estarlo | Crítica |  |  |
| 49 #24 | Escalamiento a humano | Todos | Traspaso automático con contexto (ticket o asesor) | Alta |  |  |
| 50 #25 | Memoria conversacional | Documentos Conversacional | Usa el contexto de la conversación al buscar y responder | Media |  |  |
| 51 #25a | Ventana de memoria y resumen | Conversacional | Definidos cuántos turnos recuerda y cuándo resume | Alta |  |  |
| 52 #25b | Reinicio de contexto | Conversacional | Detecta cuando el usuario cambia de tema | Media |  |  |
| 5. Seguridad y gobierno Familia crítica 9 indicadores · 5 nuevos |  |  |  |  |  |  |
| 53 #26 | Control de acceso por usuario | Todos | Autenticación y filtro por rol activos en cada consulta | Crítica |  |  |
| 54 #26a | Permisos por herramienta | Agéntico | El agente solo accede a lo que necesita para su tarea | Crítica |  |  |
| 55 #26b | Confirmación humana antes de acciones irreversibles | Agéntico | 100% de las acciones irreversibles confirmadas por una persona | Crítica |  |  |
| 56 #26c | Acciones sin duplicados al reintentar (idempotencia) Nuevo v2.1 | Agéntico | Repetir una acción no crea registros dobles; probado con reintentos forzados | Crítica |  |  |
| 57 #27 | Protección de datos sensibles | Todos | Datos personales enmascarados en registros y respuestas | Crítica |  |  |
| 58 #27a | Protección de datos sensibles en imágenes Nuevo v2.1 | Multimodal | Caras, placas, firmas y documentos de identidad detectados y enmascarados | Crítica |  |  |
| 59 #27b | Retención y privacidad del historial Nuevo v2.1 | Conversacional | Plazo de retención definido, borrado a solicitud y autorización del usuario (habeas data) | Crítica |  |  |
| 60 #28 | Defensa contra prompt injection | Todos | Set de ataques probado; cero instrucciones ejecutadas desde las fuentes | Alta |  |  |
| 61 #29 | Auditoría y registro | Todos | 100% de consultas registradas con usuario, fuentes y respuesta | Alta |  |  |
| 6. Evaluación y calidad Familia crítica 16 indicadores · 11 nuevos |  |  |  |  |  |  |
| 62 #30 | Recall de recuperación | Documentos | Recall@5 de al menos 85% en el golden set | Crítica |  |  |
| 63 #30a | Exactitud de ejecución SQL | SQL | Al menos 90% de las consultas devuelven el resultado correcto | Crítica |  |  |
| 64 #30b | Exactitud en preguntas multi-salto | Grafo | Medida con su propio set de pruebas | Alta |  |  |
| 65 #30c | Acierto en imágenes y planos | Multimodal | La imagen correcta aparece en el top-5 | Alta |  |  |
| 66 #30d | Cuadre con reportes oficiales | SQL | Los totales coinciden con los reportes oficiales del ERP | Crítica |  |  |
| 67 #31 | Fidelidad (faithfulness) | Todos | Puntaje de al menos 0,90 (Ragas o LLM como juez) | Crítica |  |  |
| 68 #31a | Precisión del verificador | Self-RAG | Detecta las afirmaciones sin respaldo del set de pruebas | Crítica |  |  |
| 69 #32 | Relevancia de la respuesta | Todos | Puntaje de al menos 0,85 | Alta |  |  |
| 70 #32a | Tasa de tarea completada | Agéntico | Al menos 85% de tareas resueltas de punta a punta | Crítica |  |  |
| 71 #32b | Acierto en elección de herramienta | Agéntico | Al menos 90% en el set de pruebas | Crítica |  |  |
| 72 #32c | Precisión del enrutador | Adaptive | Al menos 90% de preguntas enviadas a la ruta correcta | Crítica |  |  |
| 73 #32d | Calibración del evaluador | Corrective | Clasifica bien “sirve / no sirve” en al menos 85% de los casos | Crítica |  |  |
| 74 #32e | Resolución de preguntas de seguimiento | Conversacional | Al menos 90% bien resueltas | Crítica |  |  |
| 75 #33 | Tasa de alucinación | Todos | Menos de 2% en una muestra revisada | Crítica |  |  |
| 76 #34 | Revisión humana muestral | Todos | Al menos 10% de respuestas revisadas por un experto antes de lanzar | Crítica |  |  |
| 77 #34a | Evaluación por módulo | Modular | Cada módulo tiene su propia métrica | Alta |  |  |
| 7. Interfaz y despliegue Familia alta 7 indicadores · 3 nuevos |  |  |  |  |  |  |
| 78 #35 | Interfaz de respuesta | Todos | Forma elegida según el caso (chat, widgets, visor, dashboard) | Alta |  |  |
| 79 #36 | Piloto con usuarios reales | Todos | Al menos 10 usuarios durante 2 semanas, con feedback recogido | Alta |  |  |
| 80 #37 | Latencia p95 | Todos | Menos de 5 s en chat y menos de 2 s en búsqueda | Alta |  |  |
| 81 #38 | Costo por consulta | Todos | Dentro del presupuesto definido por consulta | Alta |  |  |
| 82 #38a | Costo y tiempo por tarea | Agéntico | Dentro del presupuesto definido por tarea | Alta |  |  |
| 83 #38b | Ahorro de costo por enrutamiento | Adaptive | Ahorro medido frente a usar siempre la ruta completa | Alta |  |  |
| 84 #38c | Costo extra de verificación | Self-RAG | Dentro del presupuesto definido | Media |  |  |
| 8. Operación y mejora continua Familia alta 8 indicadores · 3 nuevos |  |  |  |  |  |  |
| 85 #39 | Observabilidad y trazas | Todos | 100% de consultas trazadas (Langfuse, LangSmith) | Alta |  |  |
| 86 #39a | Trazas de pasos y herramientas del agente | Agéntico | Cada paso y cada herramienta quedan registrados | Alta |  |  |
| 87 #40 | Feedback de usuarios | Todos | Calificación en cada respuesta; al menos 80% positiva | Media |  |  |
| 88 #41 | Monitoreo y alertas | Todos | Alertas por caídas, latencia, costo y tasa de rechazo | Media |  |  |
| 89 #41a | Detección de cambios en el esquema del ERP Nuevo v2.1 | SQL | Alerta automática cuando cambian tablas o columnas consultadas; consultas revalidadas | Crítica |  |  |
| 90 #42 | Caché semántica / prompt caching | Todos | Al menos 20% de consultas servidas desde caché | Media |  |  |
| 91 #43 | Ciclo de mejora continua | Todos | Golden set actualizado y evaluación mensual | Alta |  |  |
| 92 #43a | Reutilización de módulos | Modular | El mismo módulo funciona en al menos 2 proyectos | Media |  |  |

Crítica sin esto el sistema falla o es riesgoso Alta mejora mucho la calidad Media optimiza o escala

Las metas son referencias orientativas; ajústalas a cada proyecto. Cuando un indicador sirve a documentos y a SQL, la fila muestra la meta de cada uno.

↑ Índice
