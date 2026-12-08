# Checklist del RAG de este proyecto · v1.0 · 2026-12-07

> **Reemplazado por:** `checklist-rag-del-proyecto_v1.1_2026-12-07.md`

Trae **los 92 indicadores** del [Dashboard RAG v2.2](../RAG/Documentación%20RAG/dashboard-rag_v2.2_2026-12-08.md) (lista completa en la sección 6), pero **solo se tienen en cuenta los 44 que corresponden a este proyecto**, que es un RAG de documentos. De esos 44, 28 se necesitan hoy. Los números de la columna «N.º» son los de ese documento.

## 1. Qué tipo de RAG es este

Según la decisión A40 (`Documentación/RAG/decisiones-rag/decision-rag-biblioteca-oficina.md`), es un **RAG de documentos**: busca en la documentación del proyecto y devuelve fragmentos con su cita. Hoy no redacta respuestas.

| Tipo del dashboard | ¿Aplica aquí? | Por qué |
|---|---|---|
| Documentos | **Sí** | Son documentos de texto (44 indicadores) |
| SQL | No | Las cifras del día se resolverán con un catálogo de indicadores aparte, no con el RAG |
| Grafo, Multimodal | No | No hay relaciones entre entidades que recorrer ni planos, imágenes o audio |
| Conversacional | No | Cada pregunta se responde sola |
| Agéntico, Modular, Corrective, Self-RAG, Adaptive | No por ahora | Los agentes lo usan como una herramienta; sus acciones las gobierna el arnés. Se revisa si el RAG empieza a decidir pasos |

## 2. Resultado

De los 44 indicadores de documentos, **28 se necesitan hoy**: **11 cumplidos (39,3 %)** y 17 pendientes.

| Grupo | Cuántos |
|---|---|
| ✅ Cumplido | 11 |
| ❌ Pendiente y se necesita hoy | 17 |
| 🕓 Puede esperar | 3 |
| 🔒 Antes de usarlo con un cliente | 7 |
| ⏸ Cuando el sistema redacte respuestas | 4 |
| ➖ No aplica | 2 |

## 3. ✅ Cumplido (11)

| N.º | Indicador | Evidencia |
|---|---|---|
| 7 | Tipo de RAG y arquitectura | Decisión A40 |
| 12 | Ingesta | Los documentos del repositorio entran solos |
| 28 | Índice por palabras y por significado | FTS5 y vectores `bge-m3` |
| 29 | Actualización | Automática mientras el buscador está encendido |
| 31 | Acierto en los 20 primeros (meta 90 %) | 95,3 % (41 de 43) |
| 32 | Búsqueda por código exacto (meta 100 %) | 24 de 24 |
| 44 | Citas de la fuente | Cada fragmento con archivo y sección |
| 78 | Pantalla | Chat RAG en el dashboard y página del buscador |
| 80 | Tiempo de búsqueda (meta menos de 2 s) | Alrededor de 1,1 s (percentil 95) |
| 81 | Costo por consulta | 0 tokens: todo es local |
| 85 | Trazas de cada búsqueda | Activas |

## 4. ❌ Pendiente y se necesita hoy (17), en orden

### A. Preparar los datos

| N.º | Indicador | En palabras simples | Qué falta | Modelo |
|---|---|---|---|---|
| 18 | Lectura de los documentos | Que lo guardado sea lo que dice el documento | Revisar una muestra; meta 98 % bien | Sonnet |
| 16 | Limpieza | Sin repetidos ni versiones viejas | Marcar los documentos reemplazados | Sonnet |
| 17 | Contradicciones | Que dos documentos no se contradigan | Detectarlas y que Juanse decida | Opus |
| 22 | Tamaño de los fragmentos | Cada ficha con la idea completa | Hoy unos 225 tokens; probar tamaños mayores y medir | Sonnet |
| 24 | Modelo de embeddings | El que convierte texto en números | Compararlo con otro usando el mismo examen | Sonnet |

### B. Medir bien

| N.º | Indicador | En palabras simples | Qué falta | Modelo |
|---|---|---|---|---|
| 45 | Decir «no sé» (meta 90 %) | No inventar parecidos | Muestra informal: 5 de 10. Agregar preguntas sin respuesta al examen y ajustar | Opus |
| 2 | Preguntas reales (meta 30) | Lo que de verdad se pregunta | Juntar las de Juanse | Juanse |
| 5 | Examen (meta 50) | Preguntas con respuesta conocida | Hoy 43 | Sonnet |
| 62 | Acierto en los 5 primeros (meta 85 %) | Que lo bueno salga arriba | 81,4 %. Pasa la meta propia del proyecto (80 %, A40) y no la del documento | Sonnet |
| 41 | Reordenador (meta +10 puntos) | Que el segundo filtro valga lo que cuesta | Sube 4,7 puntos (76,7 % a 81,4 %) | Sonnet |

### C. Usarlo y mejorar

| N.º | Indicador | En palabras simples | Qué falta | Modelo |
|---|---|---|---|---|
| 87 | Opinión por respuesta | 👍 / 👎 | Existe el botón; 0 votos | Juanse |
| 76 | Revisión humana (meta 10 %) | Mirar algunas respuestas | Existe la pantalla; 0 revisiones | Juanse |
| 49 | Escalar a una persona | Que un fallo llegue a alguien | Un 👎 abre un fallo; un «no sé» no avisa | Sonnet |
| 91 | Mejora continua | Medir cada cierto tiempo | Fijar un examen mensual | Sonnet |
| 79 | Piloto con usuarios | Probar con gente real | El documento pide 10 usuarios. **Propuesta:** 2 semanas de uso de Juanse | Juanse |

### D. Definir

| N.º | Indicador | En palabras simples | Qué falta | Modelo |
|---|---|---|---|---|
| 1 | Objetivo medible | Para qué sirve y cómo se sabe | Falta el indicador de negocio | Sonnet |
| 3 | Inventario de fuentes | Quién cuida cada carpeta | Falta dueño y frecuencia de cambio | Sonnet |

## 5. Lo que espera

| N.º | Indicador | Grupo | Cuándo se activa |
|---|---|---|---|
| 38 | Reescribir la pregunta | 🕓 | Si las preguntas cortas o dictadas fallan |
| 88 | Alertas | 🕓 | Cuando nadie lo esté mirando |
| 90 | Caché (meta 20 %) | 🕓 | Si crece el volumen de consultas |
| 6 | Matriz de permisos | 🔒 | Primer repositorio de cliente |
| 23 | Permisos en cada fragmento | 🔒 | Primer repositorio de cliente |
| 37 | Filtros por permiso | 🔒 | Primer repositorio de cliente |
| 53 | Acceso por usuario | 🔒 | Primer repositorio de cliente |
| 57 | Ocultar datos personales | 🔒 | Primer repositorio de cliente |
| 60 | Instrucciones escondidas en documentos | 🔒 | Primer repositorio de cliente |
| 61 | Auditoría con usuario | 🔒 | Primer repositorio de cliente |
| 43 | Instrucciones de respuesta | ⏸ | Cuando redacte |
| 67 | Fidelidad a la fuente | ⏸ | Cuando redacte |
| 69 | Relevancia de la respuesta | ⏸ | Cuando redacte |
| 75 | Cuánto inventa (meta menos de 2 %) | ⏸ | Cuando redacte |

➖ **No aplican:** 19 (leer escaneos: no hay) y 50 (memoria de conversación: no es un chat con seguimiento).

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
| 5 | Golden set de evaluación | Todos | Al menos 50 preguntas con respuesta esperada y fuente | Crítica | Sí | ❌ 43 de 50 |
| 6 | Matriz de permisos y privacidad | Todos | Quién ve qué, y datos sensibles identificados | Crítica | Sí | 🔒 Primer cliente |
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
| 16 | Limpieza y calidad de los datos | Documentos SQL | Documentos Sin duplicados; solo la versión vigente de cada documento SQL Duplicados, nulos y códigos inconsistentes identificados y corregidos en las tablas consultadas | Alta | Sí | ❌ Falta marcar reemplazados |
| 17 | Detección de documentos que se contradicen | Documentos | Contradicciones entre fuentes detectadas y resueltas por un dueño; el asistente avisa si persisten | Alta | Sí | ❌ Sin detectar |
| 18 | Document parsing (layout y tablas) | Documentos | Al menos 98% de páginas bien extraídas en una muestra revisada | Crítica | Sí | ❌ Sin muestra revisada; hay palabras pegadas |
| 19 | OCR de documentos escaneados | Documentos | Error de caracteres menor al 2% en muestra | Media | Sí | ➖ No hay escaneos |
| 20 | Extracción de planos, imágenes y tablas visuales | Multimodal | Precisión medida en una muestra revisada | Crítica | No | No se tiene en cuenta: es de RAG Multimodal |
| 21 | Transcripción de audio | Multimodal | Error de palabras menor al 10% | Media | No | No se tiene en cuenta: es de RAG Multimodal |
| 22 | Chunking con solapamiento | Documentos | 300–800 tokens por chunk, 10–20% de solapamiento, sin ideas cortadas | Crítica | Sí | ❌ ~225 tokens; probar mayores |
| 23 | Metadata por chunk | Documentos | 100% de chunks con documento, página, sección, fecha y permisos | Crítica | Sí | 🔒 Ya hay documento, sección y fecha; faltan permisos |
| 24 | Modelo de embeddings | Documentos | Elegido tras probarlo con el golden set en español | Alta | Sí | ❌ No se comparó con otro |
| 25 | Embeddings multimodales | Multimodal | Texto e imágenes en el mismo espacio de búsqueda, probado con el golden set | Alta | No | No se tiene en cuenta: es de RAG Multimodal |
| 26 | Extracción de entidades y relaciones | Grafo | Precisión de al menos 85% en una muestra | Crítica | No | No se tiene en cuenta: es de RAG Grafo |
| 27 | Unión de entidades duplicadas (entity resolution) | Grafo | Variantes de un mismo nombre quedan en un solo nodo; duplicados por debajo de 2% en muestra | Crítica | No | No se tiene en cuenta: es de RAG Grafo |
| 28 | Indexación vectorial + léxica | Documentos | Índice vectorial y full-text creados; 100% de chunks indexados | Crítica | Sí | ✅ FTS5 + vectores bge-m3 |
| 29 | Actualización y frescura de los datos | Documentos SQL | Documentos Documentos nuevos disponibles en menos de 24 h SQL Rezago de los datos frente al ERP en vivo definido y medido | Alta | Sí | ✅ Automática con el buscador encendido |
| 30 | Actualización del grafo | Grafo | Tiempo y costo de reconstrucción dentro de lo aceptado | Media | No | No se tiene en cuenta: es de RAG Grafo |

### 3. Recuperación (búsqueda)

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 31 | Vector search (top-k) | Documentos | Recall@20 de al menos 90% en el golden set | Crítica | Sí | ✅ 95,3 % (41 de 43) |
| 32 | Hybrid search + RRF | Documentos | 100% de búsquedas por código o ID encuentran el documento exacto | Crítica | Sí | ✅ 24 de 24 |
| 33 | Generación y validación de la consulta SQL | SQL | Consultas validadas antes de ejecutarse; se bloquean las peligrosas o muy pesadas | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 34 | Búsqueda multi-salto en el grafo | Grafo | Recorre relaciones de varios saltos para responder | Alta | No | No se tiene en cuenta: es de RAG Grafo |
| 35 | Búsqueda de imágenes y planos | Multimodal | La imagen o plano correcto se recupera junto al texto | Alta | No | No se tiene en cuenta: es de RAG Multimodal |
| 36 | Resolución de nombres y valores | SQL | Los nombres que usa la gente se traducen al código real de la tabla | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 37 | Filtros por metadata y permisos | Todos | Cero documentos o registros no permitidos en pruebas de acceso | Crítica | Sí | 🔒 Primer cliente |
| 38 | Query rewriting e interpretación de la pregunta | Documentos SQL | Documentos Mejora medible del recall frente a la pregunta original SQL Pide aclaración cuando la pregunta es ambigua, por ejemplo “¿ventas brutas o netas?” | Alta | Sí | 🕓 Si fallan las preguntas cortas o dictadas |
| 39 | Enrutador de consultas | Adaptive | Cada pregunta va a la ruta que corresponde a su dificultad | Alta | No | No se tiene en cuenta: es de RAG Adaptive |
| 40 | Elección de herramienta | Agéntico | El agente elige la herramienta adecuada para cada tarea | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 41 | Reranking | Documentos | Recall@5 sube al menos 10 puntos frente a sin reranker | Alta | Sí | ❌ +4,7 puntos (meta +10) |
| 42 | Evaluador de recuperación + fuente de respaldo | Corrective | Si lo recuperado no sirve, corrige la búsqueda o consulta una fuente aprobada | Crítica | No | No se tiene en cuenta: es de RAG Corrective |

### 4. Generación y respuesta

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 43 | Prompt del sistema | Todos | Responde solo con el contexto; tono y formato definidos; versionado | Crítica | Sí | ⏸ Cuando redacte |
| 44 | Citas de fuente | Todos | 100% de respuestas con fuente verificable (documento, tabla o consulta usada) | Crítica | Sí | ✅ Archivo y sección en cada fragmento |
| 45 | Refusal con umbral | Todos | Al menos 90% de preguntas sin respuesta en las fuentes se rechazan bien | Crítica | Sí | ❌ Muestra informal 5 de 10 |
| 46 | Verificador de respuesta | Self-RAG | Revisa que cada afirmación tenga respaldo antes de responder | Crítica | No | No se tiene en cuenta: es de RAG Self-RAG |
| 47 | Límite de pasos y bucles | Agéntico | Tope de pasos definido; cero bucles infinitos en pruebas | Alta | No | No se tiene en cuenta: es de RAG Agéntico |
| 48 | Manejo de errores y reintentos de herramientas | Agéntico | Cada falla se reintenta o se informa; cero tareas reportadas como completas sin estarlo | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 49 | Escalamiento a humano | Todos | Traspaso automático con contexto (ticket o asesor) | Alta | Sí | ❌ Un 👎 abre fallo; el «no sé» no avisa |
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
| 62 | Recall de recuperación | Documentos | Recall@5 de al menos 85% en el golden set | Crítica | Sí | ❌ 81,4 % (meta 85) |
| 63 | Exactitud de ejecución SQL | SQL | Al menos 90% de las consultas devuelven el resultado correcto | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 64 | Exactitud en preguntas multi-salto | Grafo | Medida con su propio set de pruebas | Alta | No | No se tiene en cuenta: es de RAG Grafo |
| 65 | Acierto en imágenes y planos | Multimodal | La imagen correcta aparece en el top-5 | Alta | No | No se tiene en cuenta: es de RAG Multimodal |
| 66 | Cuadre con reportes oficiales | SQL | Los totales coinciden con los reportes oficiales del ERP | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 67 | Fidelidad (faithfulness) | Todos | Puntaje de al menos 0,90 (Ragas o LLM como juez) | Crítica | Sí | ⏸ Cuando redacte |
| 68 | Precisión del verificador | Self-RAG | Detecta las afirmaciones sin respaldo del set de pruebas | Crítica | No | No se tiene en cuenta: es de RAG Self-RAG |
| 69 | Relevancia de la respuesta | Todos | Puntaje de al menos 0,85 | Alta | Sí | ⏸ Cuando redacte |
| 70 | Tasa de tarea completada | Agéntico | Al menos 85% de tareas resueltas de punta a punta | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 71 | Acierto en elección de herramienta | Agéntico | Al menos 90% en el set de pruebas | Crítica | No | No se tiene en cuenta: es de RAG Agéntico |
| 72 | Precisión del enrutador | Adaptive | Al menos 90% de preguntas enviadas a la ruta correcta | Crítica | No | No se tiene en cuenta: es de RAG Adaptive |
| 73 | Calibración del evaluador | Corrective | Clasifica bien “sirve / no sirve” en al menos 85% de los casos | Crítica | No | No se tiene en cuenta: es de RAG Corrective |
| 74 | Resolución de preguntas de seguimiento | Conversacional | Al menos 90% bien resueltas | Crítica | No | No se tiene en cuenta: es de RAG Conversacional |
| 75 | Tasa de alucinación | Todos | Menos de 2% en una muestra revisada | Crítica | Sí | ⏸ Cuando redacte |
| 76 | Revisión humana muestral | Todos | Al menos 10% de respuestas revisadas por un experto antes de lanzar | Crítica | Sí | ❌ Pantalla lista; 0 revisiones |
| 77 | Evaluación por módulo | Modular | Cada módulo tiene su propia métrica | Alta | No | No se tiene en cuenta: es de RAG Modular |

### 7. Interfaz y despliegue

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 78 | Interfaz de respuesta | Todos | Forma elegida según el caso (chat, widgets, visor, dashboard) | Alta | Sí | ✅ Chat RAG y página del buscador |
| 79 | Piloto con usuarios reales | Todos | Al menos 10 usuarios durante 2 semanas, con feedback recogido | Alta | Sí | ❌ Propuesta: 2 semanas de uso de Juanse |
| 80 | Latencia p95 | Todos | Menos de 5 s en chat y menos de 2 s en búsqueda | Alta | Sí | ✅ ~1,1 s (p95) |
| 81 | Costo por consulta | Todos | Dentro del presupuesto definido por consulta | Alta | Sí | ✅ 0 tokens: todo local |
| 82 | Costo y tiempo por tarea | Agéntico | Dentro del presupuesto definido por tarea | Alta | No | No se tiene en cuenta: es de RAG Agéntico |
| 83 | Ahorro de costo por enrutamiento | Adaptive | Ahorro medido frente a usar siempre la ruta completa | Alta | No | No se tiene en cuenta: es de RAG Adaptive |
| 84 | Costo extra de verificación | Self-RAG | Dentro del presupuesto definido | Media | No | No se tiene en cuenta: es de RAG Self-RAG |

### 8. Operación y mejora continua

| N.º | Indicador | Tipo de RAG | Meta | Prioridad | ¿Cuenta aquí? | Estado en este proyecto |
|---|---|---|---|---|---|---|
| 85 | Observabilidad y trazas | Todos | 100% de consultas trazadas (Langfuse, LangSmith) | Alta | Sí | ✅ Cada búsqueda deja traza |
| 86 | Trazas de pasos y herramientas del agente | Agéntico | Cada paso y cada herramienta quedan registrados | Alta | No | No se tiene en cuenta: es de RAG Agéntico |
| 87 | Feedback de usuarios | Todos | Calificación en cada respuesta; al menos 80% positiva | Media | Sí | ❌ Botón listo; 0 votos |
| 88 | Monitoreo y alertas | Todos | Alertas por caídas, latencia, costo y tasa de rechazo | Media | Sí | 🕓 Cuando nadie lo mire |
| 89 | Detección de cambios en el esquema del ERP | SQL | Alerta automática cuando cambian tablas o columnas consultadas; consultas revalidadas | Crítica | No | No se tiene en cuenta: es de RAG SQL |
| 90 | Caché semántica / prompt caching | Todos | Al menos 20% de consultas servidas desde caché | Media | Sí | 🕓 Si crece el volumen |
| 91 | Ciclo de mejora continua | Todos | Golden set actualizado y evaluación mensual | Alta | Sí | ❌ Sin examen mensual fijo |
| 92 | Reutilización de módulos | Modular | El mismo módulo funciona en al menos 2 proyectos | Media | No | No se tiene en cuenta: es de RAG Modular |

## 7. Cómo se midió

El 2026-12-07, en el computador del proyecto, con las 43 preguntas de examen y el índice vigente, sin gastar tokens. La cifra de «no sé» sale de una muestra pequeña escrita por Claude que todavía no forma parte del examen.
