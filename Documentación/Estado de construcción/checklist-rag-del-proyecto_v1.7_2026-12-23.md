# Checklist del RAG de este proyecto · v1.7 · 2026-12-23

Reemplaza a la v1.6. Desde el 15 de diciembre entraron 20 PR del RAG (#177 a #197): el juez LLM (A117, con la calibración corrida y la hoja a ciegas sin calificar), «Observar y decidir» con el modo análisis, «Tú vs el juez» y «Cuidar el gasto» (A118, A119), trazas por pregunta con el tiempo de cada paso, «En vivo» con latencia p50/p95, alertas y evals en línea (apagadas), y la **consulta directa de indicadores** (A120): las preguntas de cifras se responden con el número del dashboard mediante un enrutador por reglas, también en el Chat RAG del dashboard con enlace a la pantalla. Las cuentas de los 44 indicadores no cambian (19 de 31): lo nuevo está construido, pero falta usarlo o medirlo. La lista de 48 puntos de punta a punta, en el orden en que viaja una pregunta, es la sección nueva de abajo.

## Qué falta por construir del RAG

Estado al 2026-12-15. La búsqueda está construida, los agentes ya la pueden usar, el buscador redacta una respuesta con citas al pulsar un botón y el Dashboard 21 muestra las cifras reales. Lo que falta por construir o hacer del RAG:

1. **Preguntas reales:** juntar unas 30 de Juanse y sumarlas al examen.
2. **Acertar más:** cumplido. Acierto entre los 5 primeros, aporte del reordenador (A105) y «no sé» (A107). Queda pendiente s21 y s30, temas vecinos sin señal clara.
3. **Uso con revisión:** dos semanas con 👍 y 👎, revisar una muestra y la bandeja de «no sé», y hacer el piloto. Escalar ya está construido (A109).
4. **Examen mensual:** fijarlo.
5. **Definiciones:** el indicador de negocio y el dueño de cada fuente.
6. **Pantalla:** mostrar en cada tarjeta la parte que responde, la pestaña de observación y el branding del Dashboard 21 (Gemini, prompts 4 y 5).
7. **Calificar las respuestas redactadas:** medir fidelidad, relevancia y alucinaciones (67, 69, 75).

## Checklist de punta a punta (48 puntos, v1.7)

Ordenado como viaja una pregunta. ✅ hecho · 🟡 parcial (construido, pero sin usar o sin medir) · ❌ falta · 🕓 aplazado a propósito · 🔒 primer cliente · ➖ no aplica.

**Planear (para qué existe)**

1. ✅ **Tipo de RAG elegido y justificado:** Hybrid con reordenador (A40).
2. ❌ **KPI de negocio** (qué gana la oficina con el RAG): sin definir.
3. ❌ **30 preguntas reales de Juanse** sobre documentos (las de cifras ya están: 9, A120).
4. ❌ **Dueño y frecuencia de cambio de cada fuente.**
5. 🟡 **Permisos y privacidad:** quién ve qué, definido por oficina; datos sensibles 🔒.

**Datos y documentos (lo que entra)**

6. ✅ **Ingesta automática:** los documentos del repositorio entran solos.
7. ✅ **Índice que se actualiza solo** cada 10 minutos, sobre una copia.
8. ✅ **Limpieza:** sin duplicados; marca de documentos reemplazados.
9. ✅ **Contradicciones:** 3 resueltas; el buscador avisa si queda alguna.
10. ✅ **Lectura de documentos (parsing):** muestra de 50 legible.
11. ✅ **Metadatos por fragmento:** documento, sección, fecha y oficina.
12. ❌ **Tamaño de fragmentos (chunking):** unos 137 tokens; la meta es 300–800.
13. 🕓 **Probar otro modelo de embeddings:** aplazado para no descargar más modelos (P60).

**Búsqueda (encontrar el fragmento)**

14. ✅ **Búsqueda por significado (vectores):** Recall@20 95,7 %.
15. ✅ **BM25 + Hybrid con fusión RRF:** 24 de 24 búsquedas por código encuentran el documento exacto.
16. ✅ **Reordenador (reranker) en la tarjeta gráfica:** acierto de 78,7 % a 89,4 % (A105).
17. ✅ **Filtro por permisos:** 0 documentos de otro piso en la prueba.
18. ✅ **Enrutador por reglas (Adaptive RAG sin modelo, A120):** las cifras van al catálogo y lo demás a Hybrid; precisión 42 de 42 (`evals/golden-indicadores.json`).
19. ✅ **Consulta directa de 9 indicadores (A120):** número, fecha, aviso de dato viejo y enlace al dashboard.
20. 🕓 **Reescribir la pregunta (query rewriting / Multi-Query):** solo si fallan las preguntas cortas o dictadas.
21. ➖ **Grafo, SQL y multimodal:** no aplican en la oficina.

**Responder**

22. ✅ **Citas** (archivo y sección) en cada fragmento.
23. ✅ **«No sé» con umbral y guardias:** 94,4 % correcto; secretos y datos en vivo (A107).
24. ✅ **Botón «Redactar respuesta»** (A94): solo gasta tokens al pulsarlo.
25. ✅ **Bandeja «No sé por revisar»** (escalar a humano, A109).
26. ➖ **Memoria de conversación:** cada pregunta se responde sola; haría falta si se usan preguntas de seguimiento.

**Pantallas**

27. ✅ **Página local del buscador**, con tarjeta de cifra.
28. ✅ **Chat RAG del dashboard:** fragmentos, caja de cifra y enlace «Ver en el dashboard» (#196, #197).
29. ✅ **Dashboard 21 · RAG Documentación:** indicadores, examen, perillas y golden set.
30. ✅ **«Observar y decidir»** (A118, A119): Observability y modo análisis juntos, con «Tú vs el juez» y «Cuidar el gasto».
31. 🟡 **Pulido de Gemini:** prompts 8 (modo análisis) y 9 (tarjeta de cifra) sin ejecutar.

**Medir la calidad**

32. ✅ **Recall de recuperación:** 89,4 % (42 de 47); meta 85 %.
33. 🟡 **Golden set:** 47 de 50 preguntas con fuente, más 36 sin respuesta.
34. 🟡 **Juez LLM (A117):** la calibración ya corrió el 2026-12-21 (30 respuestas, 10 malas a propósito; 355.046 tokens, unos 2,19 USD equivalentes). Falta que Juanse califique la hoja a ciegas (0 de 30) y que la concordancia con el juez llegue al 85 %. Las notas del juez siguen ocultas hasta entonces. De él dependen los tres siguientes.
35. ❌ **Fidelidad (faithfulness):** sin medir oficialmente: no vale hasta que el juez pase la calibración.
36. ❌ **Relevancia de la respuesta:** sin medir.
37. ❌ **Tasa de alucinación:** sin medir.
38. 🟡 **Revisión humana por muestreo:** pantalla lista; 0 revisiones.

**Operar y vigilar**

39. ✅ **Trazas por pregunta,** con el tiempo de cada paso (#191, #192).
40. ✅ **Latencia:** p95 de unos 1,1 s; p50/p95 en vivo (#193, #194).
41. ✅ **Costo por búsqueda:** 0 tokens, todo local.
42. 🟡 **Alertas por umbral y evals en línea:** construidas y apagadas (#193).
43. 🟡 **👍/👎 de los usuarios:** botones listos; 0 votos.
44. 🕓 **Caché semántica:** si crece el volumen.
45. 🔒 **Control de acceso por usuario, datos sensibles, prompt injection y auditoría por usuario:** antes del primer cliente.

**Mejorar en ciclo**

46. 🟡 **Ciclo de mejora:** historial de mediciones y fallos que pasan de abierto a arreglado y comprobado, pero sin examen mensual fijo (P61).
47. ❌ **Piloto con usuarios reales:** dos semanas de uso de Juanse.
48. 🟡 **Cifras al día:** las del RAG son del 2026-12-15; se actualizan corriendo `dashboard_rag.py` (no gasta tokens).

**Resumen:** ✅ 27 · 🟡 10 · ❌ 7 · 🕓 4 · 🔒 1 (agrupa 4) · ➖ 2. La búsqueda y las pantallas están completas; lo que falta es medir la calidad de las respuestas y usarlo de verdad.

**Lo que más mueve el resultado, en orden:** (1) que Juanse califique la hoja a ciegas del juez (34 a 37); (2) las 30 preguntas reales de Juanse (3 y 33); (3) dos semanas de uso con 👍/👎 (43 y 47); (4) tamaño de los fragmentos (12, Claude, sin tokens); (5) actualizar las cifras del RAG (48, Claude, sin tokens).

## 1. Qué tipo de RAG es este

Según la decisión A40 (`Documentación/RAG/decisiones-rag/decision-rag-biblioteca-oficina.md`), es un **RAG de documentos**: busca en la documentación del proyecto y devuelve fragmentos con su cita. Desde la decisión A94 también redacta una respuesta corta, solo cuando se pide.

| Tipo del dashboard | ¿Aplica aquí? | Por qué |
|---|---|---|
| Documentos | **Sí** | Son documentos de texto (44 indicadores) |
| SQL | No | Las cifras del día se resuelven con la consulta directa de indicadores (A120), no con el RAG |
| Grafo, Multimodal | No | No hay relaciones entre entidades que recorrer ni planos, imágenes o audio |
| Conversacional | No | Cada pregunta se responde sola |
| Adaptive | Sí, por reglas (A120) | Un enrutador sin modelo manda las preguntas de cifras al catálogo de indicadores y lo demás a la búsqueda. No cuenta entre los 44 indicadores |
| Agéntico, Modular, Corrective, Self-RAG | No por ahora | Los agentes lo usan como una herramienta; sus acciones las gobierna el arnés. Se revisa si el RAG empieza a decidir pasos |

## 2. Resultado

De los indicadores que se necesitan hoy (31): **19 cumplidos (61,3 %)** y 12 pendientes. Igual que la v1.6: lo construido desde entonces (juez, trazas, «En vivo», indicadores) todavía no cambia ningún indicador de «pendiente» a «cumplido». La v1.4 iba en 17 y la v1.3 en 15. Además hay 2 construidos antes de tiempo (permisos, N.º 23 y 37).

| Grupo | v1.6 | Hoy |
|---|---|---|
| ✅ Cumplido y se necesita hoy | 19 | 19 |
| ✅ Adelantado (era para antes de un cliente) | 2 | 2 |
| ❌ Pendiente y se necesita hoy | 12 | 12 |
| 🕓 Puede esperar | 4 | 4 |
| 🔒 Antes de usarlo con un cliente | 5 | 5 |
| ⏸ Cuando el sistema redacte respuestas | 0 | 0 |
| ➖ No aplica | 2 | 2 |

## 3. De punta a punta

| Etapa | Construido | Falta |
|---|---|---|
| 1. Definir | ✅ Tipo de RAG y decisiones A40 y A94 | ❌ Indicador de negocio (1), preguntas reales (2), dueño de cada fuente (3) |
| 2. Entrada de documentos | ✅ Entran solos y el índice se actualiza (12, 29) | — |
| 3. Calidad de los datos | ✅ Lectura (18), limpieza (16), contradicciones (17) | — |
| 4. Cortar y guardar | ✅ Troceo por sección, datos por fragmento (23), índice por palabras y por significado (28) | ❌ Tamaño fuera del rango del documento, por decisión medida (22) |
| 5. Buscar | ✅ Acierto en 20 (31), códigos exactos (32), permisos (37), acierto en 5 (62) y aporte del reordenador (41), con A105 | — |
| 6. Responder | ✅ Citas (44), redacción a pedido con instrucciones versionadas (43) | ❌ «No sé» a 4 puntos de la meta (45); fidelidad (67), relevancia (69) y alucinaciones (75) sin medir |
| 7. Pantalla | ✅ Chat RAG, página del buscador (78) y Dashboard 21 · RAG Documentación (borrador de 5 pestañas) | Rediseño, pestaña de observación y branding del Dashboard 21 (prompts de Gemini) |
| 8. Uso por los agentes | ✅ Herramienta `buscar` en el arnés, con la oficina fijada (2026-12-08); probada en una corrida real | Usarla en corridas de trabajo |
| 9. Medir | ✅ Tiempo (80), costo (81), trazas (85), generador del Dashboard 21 con historial de mediciones y partición fija del examen (32 de ajuste y 15 de validación) | ❌ Examen de 50 (5) |
| 10. Mejorar con uso | Botones y pantalla construidos | ❌ Opiniones (87), revisión humana (76), escalar (49), examen mensual (91), piloto (79) |

## 4. Orden recomendado para lo que falta

| Orden | Qué | Indicadores | Quién | Modelo |
|---|---|---|---|---|
| 1 | Juntar 30 preguntas reales y sumarlas al examen | 2, 5 | Juanse y Claude | Sonnet |
| 2 | Hecho: acierto en 5 y reordenador (A105), «no sé» (A107) | 62, 41, 45 | Claude | Opus |
| 3 | Usarlo dos semanas con 👍 / 👎 y revisar una muestra | 87, 76, 49, 79 | Juanse | — |
| 4 | Fijar el examen mensual | 91 | Claude | Sonnet |
| 5 | Escribir el indicador de negocio y el dueño de cada fuente | 1, 3 | Juanse y Claude | Sonnet |
| 6 | Calificar una muestra de respuestas redactadas | 67, 69, 75 | Claude y Juanse | Sonnet |

## 6. Los 92 indicadores del dashboard

Todos los indicadores del documento, en su orden. **Solo los 44 marcados «Sí» se tienen en cuenta** en este proyecto; los demás son de otros tipos de RAG y quedan para referencia.

Grupos: ✅ cumplido · ❌ pendiente y se necesita hoy · 🕓 puede esperar · 🔒 antes de un cliente · ⏸ cuando redacte · ➖ no aplica aquí.


### 1. Definición y alcance

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 1 | Caso de uso y objetivo de negocio | Todos | Problema, usuarios y KPI de negocio definidos y aprobados | Crítica | Sí | ❌ Falta KPI de negocio |
| 2 | Preguntas objetivo | Todos | Al menos 30 preguntas reales de usuarios recopiladas | Crítica | Sí | ❌ Faltan las de Juanse |
| 3 | Inventario de fuentes | Todos | 100% de las fuentes listadas con dueño, formato y frecuencia de cambio | Crítica | Sí | ❌ Falta dueño y frecuencia |
| 4 | Glosario de negocio | SQL | Términos como “cartera” o “venta neta” definidos y mapeados a columnas | Alta | No | No se tiene en cuenta: es de RAG SQL |
| 5 | Golden set de evaluación | Todos | Al menos 50 preguntas con respuesta esperada y fuente | Crítica | Sí | ❌ 47 de 50 con fuente (35 del examen principal y 12 del chat), más 36 sin respuesta; examen v0.3.0 |
| 6 | Matriz de permisos y privacidad | Todos | Quién ve qué, y datos sensibles identificados | Crítica | Sí | 🔒 Quién ve qué: definido por oficina; falta identificar datos sensibles |
| 7 | Tipo de RAG y arquitectura | Todos | Tipos elegidos y justificados según el caso | Alta | Sí | ✅ Decisión A40 |
| 8 | Módulos con interfaz definida | Modular | Cada pieza se puede reemplazar sin tocar las demás | Alta | No | No se tiene en cuenta: es de RAG Modular |
| 9 | Catálogo de herramientas del agente | Agéntico | Cada herramienta con propósito, entradas, salidas y riesgos definidos | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 10 | Esquema del grafo | Grafo | Tipos de entidad y de relación definidos | Crítica | No | No se tiene en cuenta: es de RAG Grafo |
| 11 | Entorno de prueba para las acciones del agente | Agéntico | Las acciones se prueban en un entorno aislado con datos de prueba antes de producción | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |

### 2. Preparar los datos

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 12 | Ingesta y conectores | Todos | 100% de las fuentes conectadas (documentos, bases de datos o APIs) con sincronización programada | Alta | Sí | ✅ Los documentos del repositorio entran solos |
| 13 | Esquema de la base de datos documentado | SQL | 100% de tablas y columnas descritas en lenguaje de negocio | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 14 | Usuario de base de datos de solo lectura | SQL | El asistente consulta con un usuario sin permisos de escritura | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 15 | Capa semántica o vistas aprobadas | SQL | El asistente consulta vistas limpias y aprobadas con reglas de negocio aplicadas, no tablas crudas | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 16 | Limpieza y calidad de los datos | Documentos SQL | Documentos Sin duplicados; solo la versión vigente de cada documento SQL Duplicados, nulos y códigos inconsistentes identificados y corregidos en las tablas consultadas | Alta | Sí | ✅ Sin duplicados; el documento viejo quedó marcado |
| 17 | Detección de documentos que se contradicen | Documentos | Contradicciones entre fuentes detectadas y resueltas por un dueño; el asistente avisa si persisten | Alta | Sí | ✅ 3 resueltas; el buscador avisa si queda una pendiente |
| 18 | Document parsing (layout y tablas) | Documentos | Al menos 98% de páginas bien extraídas en una muestra revisada | Crítica | Sí | ✅ Muestra de 50 legible; 0,6 % de fragmentos con aviso |
| 19 | OCR de documentos escaneados | Documentos | Error de caracteres menor al 2% en muestra | Media | Sí | ➖ No hay escaneos |
| 20 | Extracción de planos, imágenes y tablas visuales | Multimodal | Precisión medida en una muestra revisada | Crítica | No | No se tiene en cuenta: es de RAG Multimodal |
| 21 | Transcripción de audio | Multimodal | Error de palabras menor al 10% | Media | No | No se tiene en cuenta: es de RAG Multimodal |
| 22 | Chunking con solapamiento | Documentos | 300–800 tokens por chunk, 10–20% de solapamiento, sin ideas cortadas | Crítica | Sí | ❌ Fragmentos de unos 137 tokens (meta 300–800); se midieron 1.300 y 1.800 caracteres y no mejoran |
| 23 | Metadata por chunk | Documentos | 100% de chunks con documento, página, sección, fecha y permisos | Crítica | Sí | ✅ Documento, sección, fecha y oficina (el Markdown no tiene páginas) |
| 24 | Modelo de embeddings | Documentos | Elegido tras probarlo con el golden set en español | Alta | Sí | 🕓 Aplazado (P60): no descargar más modelos |
| 25 | Embeddings multimodales | Multimodal | Texto e imágenes en el mismo espacio de búsqueda, probado con el golden set | Alta | No | No se tiene en cuenta: es de RAG Multimodal |
| 26 | Extracción de entidades y relaciones | Grafo | Precisión de al menos 85% en una muestra | Crítica | No | No se tiene en cuenta: es de RAG Grafo |
| 27 | Unión de entidades duplicadas (entity resolution) | Grafo | Variantes de un mismo nombre quedan en un solo nodo; duplicados por debajo de 2% en muestra | Crítica | No | No se tiene en cuenta: es de RAG Grafo |
| 28 | Indexación vectorial + léxica | Documentos | Índice vectorial y full-text creados; 100% de chunks indexados | Crítica | Sí | ✅ FTS5 + vectores bge-m3 |
| 29 | Actualización y frescura de los datos | Documentos SQL | Documentos Documentos nuevos disponibles en menos de 24 h SQL Rezago de los datos frente al ERP en vivo definido y medido | Alta | Sí | ✅ Automática con el buscador encendido |
| 30 | Actualización del grafo | Grafo | Tiempo y costo de reconstrucción dentro de lo aceptado | Media | No | No se tiene en cuenta: es de RAG Grafo |

### 3. Recuperación (búsqueda)

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 31 | Vector search (top-k) | Documentos | Recall@20 de al menos 90% en el golden set | Crítica | Sí | ✅ 95,7 % (44 de 46, medido el 2026-12-07) |
| 32 | Hybrid search + RRF | Documentos | 100% de búsquedas por código o ID encuentran el documento exacto | Crítica | Sí | ✅ 24 de 24 |
| 33 | Generación y validación de la consulta SQL | SQL | Consultas validadas antes de ejecutarse; se bloquean las peligrosas o muy pesadas | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 34 | Búsqueda multi-salto en el grafo | Grafo | Recorre relaciones de varios saltos para responder | Alta | No | No se tiene en cuenta: es de RAG Grafo |
| 35 | Búsqueda de imágenes y planos | Multimodal | La imagen o plano correcto se recupera junto al texto | Alta | No | No se tiene en cuenta: es de RAG Multimodal |
| 36 | Resolución de nombres y valores | SQL | Los nombres que usa la gente se traducen al código real de la tabla | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 37 | Filtros por metadata y permisos | Todos | Cero documentos o registros no permitidos en pruebas de acceso | Crítica | Sí | ✅ 0 documentos de otro piso en la prueba; falta conectarlo al arnés |
| 38 | Query rewriting e interpretación de la pregunta | Documentos SQL | Documentos Mejora medible del recall frente a la pregunta original SQL Pide aclaración cuando la pregunta es ambigua, por ejemplo “¿ventas brutas o netas?” | Alta | Sí | 🕓 Si fallan las preguntas cortas o dictadas |
| 39 | Enrutador de consultas | Adaptive | Cada pregunta va a la ruta que corresponde a su dificultad | Alta | No | No se tiene en cuenta: es de RAG Adaptive. Igual existe por reglas desde el 2026-12-23 (A120): 42 de 42 en su examen |
| 40 | Elección de herramienta | Agéntico | El agente elige la herramienta adecuada para cada tarea | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 41 | Reranking | Documentos | Recall@5 sube al menos 10 puntos frente a sin reranker | Alta | Sí | ✅ Sube 10,6 puntos (78,7 % a 89,4 %) con la mezcla de órdenes (A105, 2026-12-14) |
| 42 | Evaluador de recuperación + fuente de respaldo | Corrective | Si lo recuperado no sirve, corrige la búsqueda o consulta una fuente aprobada | Crítica | No | No se tiene en cuenta: es de RAG Corrective |

### 4. Generación y respuesta

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 43 | Prompt del sistema | Todos | Responde solo con el contexto; tono y formato definidos; versionado | Crítica | Sí | ✅ `3-claude/agentes-sdk/redactor_rag.py` |
| 44 | Citas de fuente | Todos | 100% de respuestas con fuente verificable (documento, tabla o consulta usada) | Crítica | Sí | ✅ Archivo y sección en cada fragmento |
| 45 | Refusal con umbral | Todos | Al menos 90% de preguntas sin respuesta en las fuentes se rechazan bien | Crítica | Sí | ✅ 94,4 % (34 de 36) con las guardias de secretos y datos en vivo (A107); 10 de 12 en la validación nueva; 0 «no sé» por error en las 47 con respuesta |
| 46 | Verificador de respuesta | Self-RAG | Revisa que cada afirmación tenga respaldo antes de responder | Crítica | No | No se tiene en cuenta: es de RAG Self-RAG |
| 47 | Límite de pasos y bucles | Agéntico | Tope de pasos definido; cero bucles infinitos en pruebas | Alta | No | No se tiene en cuenta: es de RAG Agéntico |
| 48 | Manejo de errores y reintentos de herramientas | Agéntico | Cada falla se reintenta o se informa; cero tareas reportadas como completas sin estarlo | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 49 | Escalamiento a humano | Todos | Traspaso automático con contexto (ticket o asesor) | Alta | Sí | ✅ Cada «no sé» de Juanse pasa a la bandeja «No sé por revisar» con su motivo y lo más cercano; «debió encontrarla» abre un fallo (A109) |
| 50 | Memoria conversacional | Documentos Conversacional | Usa el contexto de la conversación al buscar y responder | Media | Sí | ➖ No es un chat con seguimiento |
| 51 | Ventana de memoria y resumen | Conversacional | Definidos cuántos turnos recuerda y cuándo resume | Alta | No | No se tiene en cuenta: es de RAG Conversacional |
| 52 | Reinicio de contexto | Conversacional | Detecta cuando el usuario cambia de tema | Media | No | No se tiene en cuenta: es de RAG Conversacional |

### 5. Seguridad y gobierno

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 53 | Control de acceso por usuario | Todos | Autenticación y filtro por rol activos en cada consulta | Crítica | Sí | 🔒 Primer cliente |
| 54 | Permisos por herramienta | Agéntico | El agente solo accede a lo que necesita para su tarea | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 55 | Confirmación humana antes de acciones irreversibles | Agéntico | 100% de las acciones irreversibles confirmadas por una persona | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 56 | Acciones sin duplicados al reintentar (idempotencia) | Agéntico | Repetir una acción no crea registros dobles; probado con reintentos forzados | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 57 | Protección de datos sensibles | Todos | Datos personales enmascarados en registros y respuestas | Crítica | Sí | 🔒 Primer cliente |
| 58 | Protección de datos sensibles en imágenes | Multimodal | Caras, placas, firmas y documentos de identidad detectados y enmascarados | Crítica | No | No se tiene en cuenta: es de RAG Multimodal |
| 59 | Retención y privacidad del historial | Conversacional | Plazo de retención definido, borrado a solicitud y autorización del usuario (habeas data) | Crítica | No | No se tiene en cuenta: es de RAG Conversacional |
| 60 | Defensa contra prompt injection | Todos | Set de ataques probado; cero instrucciones ejecutadas desde las fuentes | Alta | Sí | 🔒 Primer cliente |
| 61 | Auditoría y registro | Todos | 100% de consultas registradas con usuario, fuentes y respuesta | Alta | Sí | 🔒 Falta registrar el usuario |

### 6. Evaluación y calidad

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 62 | Recall de recuperación | Documentos | Recall@5 de al menos 85% en el golden set | Crítica | Sí | ✅ 89,4 % (42 de 47); meta 85 % (A105, 2026-12-14). El Dashboard 21 usa 90 % como meta interna |
| 63 | Exactitud de ejecución SQL | SQL | Al menos 90% de las consultas devuelven el resultado correcto | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 64 | Exactitud en preguntas multi-salto | Grafo | Medida con su propio set de pruebas | Alta | No | No se tiene en cuenta: es de RAG Grafo |
| 65 | Acierto en imágenes y planos | Multimodal | La imagen correcta aparece en el top-5 | Alta | No | No se tiene en cuenta: es de RAG Multimodal |
| 66 | Cuadre con reportes oficiales | SQL | Los totales coinciden con los reportes oficiales del ERP | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 67 | Fidelidad (faithfulness) | Todos | Puntaje de al menos 0,90 (Ragas o LLM como juez) | Crítica | Sí | ❌ Sin medir; la calibración del juez (A117) ya corrió y falta que Juanse califique la hoja a ciegas |
| 68 | Precisión del verificador | Self-RAG | Detecta las afirmaciones sin respaldo del set de pruebas | Crítica | No | No se tiene en cuenta: es de RAG Self-RAG |
| 69 | Relevancia de la respuesta | Todos | Puntaje de al menos 0,85 | Alta | Sí | ❌ Sin medir; la calibración del juez (A117) ya corrió y falta que Juanse califique la hoja a ciegas |
| 70 | Tasa de tarea completada | Agéntico | Al menos 85% de tareas resueltas de punta a punta | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 71 | Acierto en elección de herramienta | Agéntico | Al menos 90% en el set de pruebas | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 72 | Precisión del enrutador | Adaptive | Al menos 90% de preguntas enviadas a la ruta correcta | Crítica | No | No se tiene en cuenta: es de RAG Adaptive |
| 73 | Calibración del evaluador | Corrective | Clasifica bien “sirve / no sirve” en al menos 85% de los casos | Crítica | No | No se tiene en cuenta: es de RAG Corrective |
| 74 | Resolución de preguntas de seguimiento | Conversacional | Al menos 90% bien resueltas | Crítica | No | No se tiene en cuenta: es de RAG Conversacional |
| 75 | Tasa de alucinación | Todos | Menos de 2% en una muestra revisada | Crítica | Sí | ❌ Sin medir; la calibración del juez (A117) ya corrió y falta que Juanse califique la hoja a ciegas |
| 76 | Revisión humana muestral | Todos | Al menos 10% de respuestas revisadas por un experto antes de lanzar | Crítica | Sí | ❌ Pantalla lista; 0 revisiones |
| 77 | Evaluación por módulo | Modular | Cada módulo tiene su propia métrica | Alta | No | No se tiene en cuenta: es de RAG Modular |

### 7. Interfaz y despliegue

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 78 | Interfaz de respuesta | Todos | Forma elegida según el caso (chat, widgets, visor, dashboard) | Alta | Sí | ✅ Chat RAG, página del buscador y Dashboard 21 · RAG Documentación |
| 79 | Piloto con usuarios reales | Todos | Al menos 10 usuarios durante 2 semanas, con feedback recogido | Alta | Sí | ❌ Propuesta: 2 semanas de uso de Juanse |
| 80 | Latencia p95 | Todos | Menos de 5 s en chat y menos de 2 s en búsqueda | Alta | Sí | ✅ ~1,1 s (p95); p50 y p95 en vivo en «Observar y decidir» (#193) |
| 81 | Costo por consulta | Todos | Dentro del presupuesto definido por consulta | Alta | Sí | ✅ 0 tokens: todo local |
| 82 | Costo y tiempo por tarea | Agéntico | Dentro del presupuesto definido por tarea | Alta | No | No se tiene en cuenta: es de RAG Agéntico |
| 83 | Ahorro de costo por enrutamiento | Adaptive | Ahorro medido frente a usar siempre la ruta completa | Alta | No | No se tiene en cuenta: es de RAG Adaptive |
| 84 | Costo extra de verificación | Self-RAG | Dentro del presupuesto definido | Media | No | No se tiene en cuenta: es de RAG Self-RAG |

### 8. Operación y mejora continua

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 85 | Observabilidad y trazas | Todos | 100% de consultas trazadas (Langfuse, LangSmith) | Alta | Sí | ✅ Cada búsqueda deja traza, con el tiempo de cada paso (#191) |
| 86 | Trazas de pasos y herramientas del agente | Agéntico | Cada paso y cada herramienta quedan registrados | Alta | No | No se tiene en cuenta: es de RAG Agéntico |
| 87 | Feedback de usuarios | Todos | Calificación en cada respuesta; al menos 80% positiva | Media | Sí | ❌ Botón listo; 0 votos |
| 88 | Monitoreo y alertas | Todos | Alertas por caídas, latencia, costo y tasa de rechazo | Media | Sí | 🕓 Construido y apagado: alertas por umbral y evals en línea (#193); se encienden cuando nadie lo mire |
| 89 | Detección de cambios en el esquema del ERP | SQL | Alerta automática cuando cambian tablas o columnas consultadas; consultas revalidadas | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 90 | Caché semántica / prompt caching | Todos | Al menos 20% de consultas servidas desde caché | Media | Sí | 🕓 Si crece el volumen |
| 91 | Ciclo de mejora continua | Todos | Golden set actualizado y evaluación mensual | Alta | Sí | ❌ Hay historial de mediciones (Dashboard 21), pero no hay examen mensual fijo (P61) |
| 92 | Reutilización de módulos | Modular | El mismo módulo funciona en al menos 2 proyectos | Media | No | No se tiene en cuenta: es de RAG Modular |

## 7. Cómo se midió

**2026-12-15 (v1.5):** «no sé» 94,4 % (34/36) con las guardias, 10/12 en las 12 preguntas nuevas de validación (`evals/golden-biblioteca-oficina-sin-respuesta-validacion.json`, escritas por Claude y pendientes de revisión de Juanse) y 0 «no sé» por error en las 47 con respuesta.

**2026-12-14 (v1.4):** sobre la rama de A105, con el índice en vivo (212 documentos), el reordenador en la tarjeta gráfica y sin gastar tokens. Examen v0.3.0: 47 preguntas con respuesta y 36 sin respuesta. Acierto entre los 5 primeros 89,4 % (42/47), entre los 8 primeros 93,6 % (44/47), «no sé» 86,1 % (31/36). En las 15 preguntas de validación la mezcla da 14/15, igual que sin ella. Lo de abajo es la medición anterior.

El 2026-12-07, sobre main (`dc836c0`), con el índice en vivo (187 documentos, 3.621 fragmentos), el reordenador encendido y sin gastar tokens. Examen: 46 preguntas con respuesta y 36 sin respuesta; búsqueda por código exacto: 24 de 24; tiempo: 1,1 s (percentil 95).

**Cuidado al leer las cifras:** las preguntas del examen las escribió Claude, no son de uso real, y el corte del «no sé» se ajustó con parte de las preguntas sin respuesta.
