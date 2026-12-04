# Dashboard RAG

> Copia sin los ejemplos que traen nombres o datos puntuales, para que no se confundan con este proyecto. El original completo está en el HTML de al lado.

Plantilla maestra con todos los indicadores para construir un sistema RAG en producción, en orden de construcción y clasificados por el tipo de RAG al que pertenecen.

Versión 2.1 · Plantilla maestra 3 de diciembre de 2026 Autor: Juanse Coautor: Claude

**92** Indicadores en total

**29** Núcleo común (Todos)

**43** Originales · 49 nuevos con letra

**10** Tipos de RAG clasificados

Plantilla maestra: puedes probar las casillas, pero las marcas no se guardan. El avance real se registra en el dashboard de cada proyecto, que se arma a partir de esta clasificación.

General 92 Documentos 44 SQL 41 Grafo 50 Multimodal 50 Agéntico 56 Corrective 46 Self-RAG 47 Adaptive 47 Conversacional 48 Modular 47 Combinar tipos

Todo lo que necesita Solo propios

## Índice

Un clic te lleva a la sección, al tipo de RAG, a la familia o al indicador que quieras. El botón “↑ Índice” te trae de vuelta desde cualquier punto.

### Secciones

Resumen ↓ Mapa por tipo de RAG ↓ Recorrido de construcción ↓ Tabla de indicadores ↓ Prompt, alteraciones y autores ↓

### Tipos de RAG · indicadores que aplican

Documentos **44** SQL **41** Grafo **50** Multimodal **50** Agéntico **56** Corrective **46** Self-RAG **47** Adaptive **47** Conversacional **48** Modular **47**

### Familias e indicadores · los nuevos van en cursiva con su letra

1. Definición y alcance

11 indicadores · 5 nuevos

1. *1* Caso de uso y objetivo de negocio #1
2. *2* Preguntas objetivo #2
3. *3* Inventario de fuentes #3
4. *4* Glosario de negocio #3a
5. *5* Golden set de evaluación #4
6. *6* Matriz de permisos y privacidad #5
7. *7* Tipo de RAG y arquitectura #6
8. *8* Módulos con interfaz definida #6a
9. *9* Catálogo de herramientas del agente #6b
10. *10* Esquema del grafo #6c
11. *11* Entorno de prueba para las acciones del agente #6d

2. Preparar los datos

19 indicadores · 10 nuevos

1. *12* Ingesta y conectores #7
2. *13* Esquema de la base de datos documentado #7a
3. *14* Usuario de base de datos de solo lectura #7b
4. *15* Capa semántica o vistas aprobadas #7c
5. *16* Limpieza y calidad de los datos #8
6. *17* Detección de documentos que se contradicen #8a
7. *18* Document parsing (layout y tablas) #9
8. *19* OCR de documentos escaneados #10
9. *20* Extracción de planos, imágenes y tablas visuales #10a
10. *21* Transcripción de audio #10b
11. *22* Chunking con solapamiento #11
12. *23* Metadata por chunk #12
13. *24* Modelo de embeddings #13
14. *25* Embeddings multimodales #13a
15. *26* Extracción de entidades y relaciones #13b
16. *27* Unión de entidades duplicadas (entity resolution) #13c
17. *28* Indexación vectorial + léxica #14
18. *29* Actualización y frescura de los datos #15
19. *30* Actualización del grafo #15a

3. Recuperación (búsqueda)

12 indicadores · 7 nuevos

1. *31* Vector search (top-k) #16
2. *32* Hybrid search + RRF #17
3. *33* Generación y validación de la consulta SQL #17a
4. *34* Búsqueda multi-salto en el grafo #17b
5. *35* Búsqueda de imágenes y planos #17c
6. *36* Resolución de nombres y valores #17d
7. *37* Filtros por metadata y permisos #18
8. *38* Query rewriting e interpretación de la pregunta #19
9. *39* Enrutador de consultas #19a
10. *40* Elección de herramienta #19b
11. *41* Reranking #20
12. *42* Evaluador de recuperación + fuente de respaldo #20a

4. Generación y respuesta

10 indicadores · 5 nuevos

1. *43* Prompt del sistema #21
2. *44* Citas de fuente #22
3. *45* Refusal con umbral #23
4. *46* Verificador de respuesta #23a
5. *47* Límite de pasos y bucles #23b
6. *48* Manejo de errores y reintentos de herramientas #23c
7. *49* Escalamiento a humano #24
8. *50* Memoria conversacional #25
9. *51* Ventana de memoria y resumen #25a
10. *52* Reinicio de contexto #25b

5. Seguridad y gobierno

9 indicadores · 5 nuevos

1. *53* Control de acceso por usuario #26
2. *54* Permisos por herramienta #26a
3. *55* Confirmación humana antes de acciones irreversibles #26b
4. *56* Acciones sin duplicados al reintentar (idempotencia) #26c
5. *57* Protección de datos sensibles #27
6. *58* Protección de datos sensibles en imágenes #27a
7. *59* Retención y privacidad del historial #27b
8. *60* Defensa contra prompt injection #28
9. *61* Auditoría y registro #29

6. Evaluación y calidad

16 indicadores · 11 nuevos

1. *62* Recall de recuperación #30
2. *63* Exactitud de ejecución SQL #30a
3. *64* Exactitud en preguntas multi-salto #30b
4. *65* Acierto en imágenes y planos #30c
5. *66* Cuadre con reportes oficiales #30d
6. *67* Fidelidad (faithfulness) #31
7. *68* Precisión del verificador #31a
8. *69* Relevancia de la respuesta #32
9. *70* Tasa de tarea completada #32a
10. *71* Acierto en elección de herramienta #32b
11. *72* Precisión del enrutador #32c
12. *73* Calibración del evaluador #32d
13. *74* Resolución de preguntas de seguimiento #32e
14. *75* Tasa de alucinación #33
15. *76* Revisión humana muestral #34
16. *77* Evaluación por módulo #34a

7. Interfaz y despliegue

7 indicadores · 3 nuevos

1. *78* Interfaz de respuesta #35
2. *79* Piloto con usuarios reales #36
3. *80* Latencia p95 #37
4. *81* Costo por consulta #38
5. *82* Costo y tiempo por tarea #38a
6. *83* Ahorro de costo por enrutamiento #38b
7. *84* Costo extra de verificación #38c

8. Operación y mejora continua

8 indicadores · 3 nuevos

1. *85* Observabilidad y trazas #39
2. *86* Trazas de pasos y herramientas del agente #39a
3. *87* Feedback de usuarios #40
4. *88* Monitoreo y alertas #41
5. *89* Detección de cambios en el esquema del ERP #41a
6. *90* Caché semántica / prompt caching #42
7. *91* Ciclo de mejora continua #43
8. *92* Reutilización de módulos #43a

## Mapa por tipo de RAG

Qué indicadores son propios de cada tipo. “Aplican” cuenta el total si el proyecto usara solo ese tipo: los que se suman a documentos se cuentan sobre esa base.

| Tipo | Qué cambia | Aplican | Indicadores propios |
|---|---|---|---|
| Documentos | Base de documentos: el conjunto original de indicadores. | 44 <br> Abrir pestaña | 8 8a 9 10 11 12 13 14 15 16 17 19 20 25 30 |
| SQL | Datos en tablas. Reemplaza la base de documentos si va solo. | 41 <br> Abrir pestaña | 3a 7a 7b 7c 8 15 17a 17d 19 30a 30d 41a |
| Grafo | Se suma a documentos: relaciones entre entidades. | 50 <br> Abrir pestaña | 6c 13b 13c 15a 17b 30b |
| Multimodal | Se suma a documentos: imágenes, planos y audio. | 50 <br> Abrir pestaña | 10a 10b 13a 17c 27a 30c |
| Agéntico | Decide pasos, herramientas y acciones. | 56 <br> Abrir pestaña | 6b 6d 19b 23b 23c 26a 26b 26c 32a 32b 38a 39a |
| Corrective | Corrige las búsquedas que salen mal. | 46 <br> Abrir pestaña | 20a 32d |
| Self-RAG | Verifica sus propias respuestas. | 47 <br> Abrir pestaña | 23a 31a 38c |
| Adaptive | Ajusta el esfuerzo a la dificultad de la pregunta. | 47 <br> Abrir pestaña | 19a 32c 38b |
| Conversacional | Entiende preguntas de seguimiento. | 48 <br> Abrir pestaña | 25 25a 25b 27b 32e |
| Modular | Arquitectura de módulos intercambiables. | 47 <br> Abrir pestaña | 6a 34a 43a |

## Recorrido de construcción

Ocho familias en orden cronológico. Toca una para ir a su bloque en la tabla.

Familia 1

Definición y alcance 11 indicadores · 5 nuevos

Familia 2

Preparar los datos 19 indicadores · 10 nuevos

Familia 3

Recuperación (búsqueda) 12 indicadores · 7 nuevos

Familia 4

Generación y respuesta 10 indicadores · 5 nuevos

Familia 5

Seguridad y gobierno 9 indicadores · 5 nuevos

Familia 6

Evaluación y calidad 16 indicadores · 11 nuevos

Familia 7

Interfaz y despliegue 7 indicadores · 3 nuevos

Familia 8

Operación y mejora continua 8 indicadores · 3 nuevos

## Indicadores

Todos los indicadores, cada uno en su lugar dentro del orden de construcción. Para ver solo los de un tipo, usa las pestañas de arriba. La referencia (#13a) es el código fijo de cada indicador.

**Combina los tipos de tu proyecto**

Todo lo que necesita Solo propios

Ninguno Documentos 44 SQL 41 Grafo 50 Multimodal 50 Agéntico 56 Corrective 46 Self-RAG 47 Adaptive 47 Conversacional 48 Modular 47

**92** indicadores Toca uno o varios tipos para armar la combinación de tu proyecto.

Pertenece a: Todos Documentos SQL Grafo Multimodal Agéntico Corrective Self-RAG Adaptive Conversacional Modular

| Paso · Ref | Indicador | Pertenece a | Meta / cómo se mide | Criticidad | ¿Se hizo? | ¿Tiene revisión humana? |
|---|---|---|---|---|---|---|
| 1. Definición y alcance Familia crítica 11 indicadores · 5 nuevos |  |  |  |  |  |  |
| 1 #1 | Caso de uso y objetivo de negocio | Todos | Problema, usuarios y KPI de negocio definidos y aprobados | Crítica | ✗ | No |
| 2 #2 | Preguntas objetivo | Todos | Al menos 30 preguntas reales de usuarios recopiladas | Crítica | ✗ | No |
| 3 #3 | Inventario de fuentes | Todos | 100% de las fuentes listadas con dueño, formato y frecuencia de cambio | Crítica | ✗ | No |
| 4 #3a | Glosario de negocio | SQL | Términos como “cartera” o “venta neta” definidos y mapeados a columnas | Alta | ✗ | No |
| 5 #4 | Golden set de evaluación | Todos | Al menos 50 preguntas con respuesta esperada y fuente | Crítica | ✗ | No |
| 6 #5 | Matriz de permisos y privacidad | Todos | Quién ve qué, y datos sensibles identificados | Crítica | ✗ | No |
| 7 #6 | Tipo de RAG y arquitectura | Todos | Tipos elegidos y justificados según el caso | Alta | ✗ | No |
| 8 #6a | Módulos con interfaz definida | Modular | Cada pieza se puede reemplazar sin tocar las demás | Alta | ✗ | No |
| 9 #6b | Catálogo de herramientas del agente | Agéntico | Cada herramienta con propósito, entradas, salidas y riesgos definidos | Crítica | ✗ | No |
| 10 #6c | Esquema del grafo | Grafo | Tipos de entidad y de relación definidos | Crítica | ✗ | No |
| 11 #6d | Entorno de prueba para las acciones del agente Nuevo v2.1 | Agéntico | Las acciones se prueban en un entorno aislado con datos de prueba antes de producción | Crítica | ✗ | No |
| 2. Preparar los datos Familia crítica 19 indicadores · 10 nuevos |  |  |  |  |  |  |
| 12 #7 | Ingesta y conectores | Todos | 100% de las fuentes conectadas (documentos, bases de datos o APIs) con sincronización programada | Alta | ✗ | No |
| 13 #7a | Esquema de la base de datos documentado | SQL | 100% de tablas y columnas descritas en lenguaje de negocio | Crítica | ✗ | No |
| 14 #7b | Usuario de base de datos de solo lectura | SQL | El asistente consulta con un usuario sin permisos de escritura | Crítica | ✗ | No |
| 15 #7c | Capa semántica o vistas aprobadas Nuevo v2.1 | SQL | El asistente consulta vistas limpias y aprobadas con reglas de negocio aplicadas, no tablas crudas | Crítica | ✗ | No |
| 16 #8 | Limpieza y calidad de los datos | Documentos SQL | Documentos Sin duplicados; solo la versión vigente de cada documento SQL Duplicados, nulos y códigos inconsistentes identificados y corregidos en las tablas consultadas | Alta | ✗ | No |
| 17 #8a | Detección de documentos que se contradicen Nuevo v2.1 | Documentos | Contradicciones entre fuentes detectadas y resueltas por un dueño; el asistente avisa si persisten | Alta | ✗ | No |
| 18 #9 | Document parsing (layout y tablas) | Documentos | Al menos 98% de páginas bien extraídas en una muestra revisada | Crítica | ✗ | No |
| 19 #10 | OCR de documentos escaneados | Documentos | Error de caracteres menor al 2% en muestra | Media | ✗ | No |
| 20 #10a | Extracción de planos, imágenes y tablas visuales | Multimodal | Precisión medida en una muestra revisada | Crítica | ✗ | No |
| 21 #10b | Transcripción de audio | Multimodal | Error de palabras menor al 10% | Media | ✗ | No |
| 22 #11 | Chunking con solapamiento | Documentos | 300–800 tokens por chunk, 10–20% de solapamiento, sin ideas cortadas | Crítica | ✗ | No |
| 23 #12 | Metadata por chunk | Documentos | 100% de chunks con documento, página, sección, fecha y permisos | Crítica | ✗ | No |
| 24 #13 | Modelo de embeddings | Documentos | Elegido tras probarlo con el golden set en español | Alta | ✗ | No |
| 25 #13a | Embeddings multimodales | Multimodal | Texto e imágenes en el mismo espacio de búsqueda, probado con el golden set | Alta | ✗ | No |
| 26 #13b | Extracción de entidades y relaciones | Grafo | Precisión de al menos 85% en una muestra | Crítica | ✗ | No |
| 27 #13c | Unión de entidades duplicadas (entity resolution) Nuevo v2.1 | Grafo | Variantes de un mismo nombre quedan en un solo nodo; duplicados por debajo de 2% en muestra | Crítica | ✗ | No |
| 28 #14 | Indexación vectorial + léxica | Documentos | Índice vectorial y full-text creados; 100% de chunks indexados | Crítica | ✗ | No |
| 29 #15 | Actualización y frescura de los datos | Documentos SQL | Documentos Documentos nuevos disponibles en menos de 24 h SQL Rezago de los datos frente al ERP en vivo definido y medido | Alta | ✗ | No |
| 30 #15a | Actualización del grafo | Grafo | Tiempo y costo de reconstrucción dentro de lo aceptado | Media | ✗ | No |
| 3. Recuperación (búsqueda) Familia crítica 12 indicadores · 7 nuevos |  |  |  |  |  |  |
| 31 #16 | Vector search (top-k) | Documentos | Recall@20 de al menos 90% en el golden set | Crítica | ✗ | No |
| 32 #17 | Hybrid search + RRF | Documentos | 100% de búsquedas por código o ID encuentran el documento exacto | Crítica | ✗ | No |
| 33 #17a | Generación y validación de la consulta SQL | SQL | Consultas validadas antes de ejecutarse; se bloquean las peligrosas o muy pesadas | Crítica | ✗ | No |
| 34 #17b | Búsqueda multi-salto en el grafo | Grafo | Recorre relaciones de varios saltos para responder | Alta | ✗ | No |
| 35 #17c | Búsqueda de imágenes y planos | Multimodal | La imagen o plano correcto se recupera junto al texto | Alta | ✗ | No |
| 36 #17d | Resolución de nombres y valores | SQL | Los nombres que usa la gente se traducen al código real de la tabla | Crítica | ✗ | No |
| 37 #18 | Filtros por metadata y permisos | Todos | Cero documentos o registros no permitidos en pruebas de acceso | Crítica | ✗ | No |
| 38 #19 | Query rewriting e interpretación de la pregunta | Documentos SQL | Documentos Mejora medible del recall frente a la pregunta original SQL Pide aclaración cuando la pregunta es ambigua, por ejemplo “¿ventas brutas o netas?” | Alta | ✗ | No |
| 39 #19a | Enrutador de consultas | Adaptive | Cada pregunta va a la ruta que corresponde a su dificultad | Alta | ✗ | No |
| 40 #19b | Elección de herramienta | Agéntico | El agente elige la herramienta adecuada para cada tarea | Crítica | ✗ | No |
| 41 #20 | Reranking | Documentos | Recall@5 sube al menos 10 puntos frente a sin reranker | Alta | ✗ | No |
| 42 #20a | Evaluador de recuperación + fuente de respaldo | Corrective | Si lo recuperado no sirve, corrige la búsqueda o consulta una fuente aprobada | Crítica | ✗ | No |
| 4. Generación y respuesta Familia crítica 10 indicadores · 5 nuevos |  |  |  |  |  |  |
| 43 #21 | Prompt del sistema | Todos | Responde solo con el contexto; tono y formato definidos; versionado | Crítica | ✗ | No |
| 44 #22 | Citas de fuente | Todos | 100% de respuestas con fuente verificable (documento, tabla o consulta usada) | Crítica | ✗ | No |
| 45 #23 | Refusal con umbral | Todos | Al menos 90% de preguntas sin respuesta en las fuentes se rechazan bien | Crítica | ✗ | No |
| 46 #23a | Verificador de respuesta | Self-RAG | Revisa que cada afirmación tenga respaldo antes de responder | Crítica | ✗ | No |
| 47 #23b | Límite de pasos y bucles | Agéntico | Tope de pasos definido; cero bucles infinitos en pruebas | Alta | ✗ | No |
| 48 #23c | Manejo de errores y reintentos de herramientas Nuevo v2.1 | Agéntico | Cada falla se reintenta o se informa; cero tareas reportadas como completas sin estarlo | Crítica | ✗ | No |
| 49 #24 | Escalamiento a humano | Todos | Traspaso automático con contexto (ticket o asesor) | Alta | ✗ | No |
| 50 #25 | Memoria conversacional | Documentos Conversacional | Usa el contexto de la conversación al buscar y responder | Media | ✗ | No |
| 51 #25a | Ventana de memoria y resumen | Conversacional | Definidos cuántos turnos recuerda y cuándo resume | Alta | ✗ | No |
| 52 #25b | Reinicio de contexto | Conversacional | Detecta cuando el usuario cambia de tema | Media | ✗ | No |
| 5. Seguridad y gobierno Familia crítica 9 indicadores · 5 nuevos |  |  |  |  |  |  |
| 53 #26 | Control de acceso por usuario | Todos | Autenticación y filtro por rol activos en cada consulta | Crítica | ✗ | No |
| 54 #26a | Permisos por herramienta | Agéntico | El agente solo accede a lo que necesita para su tarea | Crítica | ✗ | No |
| 55 #26b | Confirmación humana antes de acciones irreversibles | Agéntico | 100% de las acciones irreversibles confirmadas por una persona | Crítica | ✗ | No |
| 56 #26c | Acciones sin duplicados al reintentar (idempotencia) Nuevo v2.1 | Agéntico | Repetir una acción no crea registros dobles; probado con reintentos forzados | Crítica | ✗ | No |
| 57 #27 | Protección de datos sensibles | Todos | Datos personales enmascarados en registros y respuestas | Crítica | ✗ | No |
| 58 #27a | Protección de datos sensibles en imágenes Nuevo v2.1 | Multimodal | Caras, placas, firmas y documentos de identidad detectados y enmascarados | Crítica | ✗ | No |
| 59 #27b | Retención y privacidad del historial Nuevo v2.1 | Conversacional | Plazo de retención definido, borrado a solicitud y autorización del usuario (habeas data) | Crítica | ✗ | No |
| 60 #28 | Defensa contra prompt injection | Todos | Set de ataques probado; cero instrucciones ejecutadas desde las fuentes | Alta | ✗ | No |
| 61 #29 | Auditoría y registro | Todos | 100% de consultas registradas con usuario, fuentes y respuesta | Alta | ✗ | No |
| 6. Evaluación y calidad Familia crítica 16 indicadores · 11 nuevos |  |  |  |  |  |  |
| 62 #30 | Recall de recuperación | Documentos | Recall@5 de al menos 85% en el golden set | Crítica | ✗ | No |
| 63 #30a | Exactitud de ejecución SQL | SQL | Al menos 90% de las consultas devuelven el resultado correcto | Crítica | ✗ | No |
| 64 #30b | Exactitud en preguntas multi-salto | Grafo | Medida con su propio set de pruebas | Alta | ✗ | No |
| 65 #30c | Acierto en imágenes y planos | Multimodal | La imagen correcta aparece en el top-5 | Alta | ✗ | No |
| 66 #30d | Cuadre con reportes oficiales | SQL | Los totales coinciden con los reportes oficiales del ERP | Crítica | ✗ | No |
| 67 #31 | Fidelidad (faithfulness) | Todos | Puntaje de al menos 0,90 (Ragas o LLM como juez) | Crítica | ✗ | No |
| 68 #31a | Precisión del verificador | Self-RAG | Detecta las afirmaciones sin respaldo del set de pruebas | Crítica | ✗ | No |
| 69 #32 | Relevancia de la respuesta | Todos | Puntaje de al menos 0,85 | Alta | ✗ | No |
| 70 #32a | Tasa de tarea completada | Agéntico | Al menos 85% de tareas resueltas de punta a punta | Crítica | ✗ | No |
| 71 #32b | Acierto en elección de herramienta | Agéntico | Al menos 90% en el set de pruebas | Crítica | ✗ | No |
| 72 #32c | Precisión del enrutador | Adaptive | Al menos 90% de preguntas enviadas a la ruta correcta | Crítica | ✗ | No |
| 73 #32d | Calibración del evaluador | Corrective | Clasifica bien “sirve / no sirve” en al menos 85% de los casos | Crítica | ✗ | No |
| 74 #32e | Resolución de preguntas de seguimiento | Conversacional | Al menos 90% bien resueltas | Crítica | ✗ | No |
| 75 #33 | Tasa de alucinación | Todos | Menos de 2% en una muestra revisada | Crítica | ✗ | No |
| 76 #34 | Revisión humana muestral | Todos | Al menos 10% de respuestas revisadas por un experto antes de lanzar | Crítica | ✗ | No |
| 77 #34a | Evaluación por módulo | Modular | Cada módulo tiene su propia métrica | Alta | ✗ | No |
| 7. Interfaz y despliegue Familia alta 7 indicadores · 3 nuevos |  |  |  |  |  |  |
| 78 #35 | Interfaz de respuesta | Todos | Forma elegida según el caso (chat, widgets, visor, dashboard) | Alta | ✗ | No |
| 79 #36 | Piloto con usuarios reales | Todos | Al menos 10 usuarios durante 2 semanas, con feedback recogido | Alta | ✗ | No |
| 80 #37 | Latencia p95 | Todos | Menos de 5 s en chat y menos de 2 s en búsqueda | Alta | ✗ | No |
| 81 #38 | Costo por consulta | Todos | Dentro del presupuesto definido por consulta | Alta | ✗ | No |
| 82 #38a | Costo y tiempo por tarea | Agéntico | Dentro del presupuesto definido por tarea | Alta | ✗ | No |
| 83 #38b | Ahorro de costo por enrutamiento | Adaptive | Ahorro medido frente a usar siempre la ruta completa | Alta | ✗ | No |
| 84 #38c | Costo extra de verificación | Self-RAG | Dentro del presupuesto definido | Media | ✗ | No |
| 8. Operación y mejora continua Familia alta 8 indicadores · 3 nuevos |  |  |  |  |  |  |
| 85 #39 | Observabilidad y trazas | Todos | 100% de consultas trazadas (Langfuse, LangSmith) | Alta | ✗ | No |
| 86 #39a | Trazas de pasos y herramientas del agente | Agéntico | Cada paso y cada herramienta quedan registrados | Alta | ✗ | No |
| 87 #40 | Feedback de usuarios | Todos | Calificación en cada respuesta; al menos 80% positiva | Media | ✗ | No |
| 88 #41 | Monitoreo y alertas | Todos | Alertas por caídas, latencia, costo y tasa de rechazo | Media | ✗ | No |
| 89 #41a | Detección de cambios en el esquema del ERP Nuevo v2.1 | SQL | Alerta automática cuando cambian tablas o columnas consultadas; consultas revalidadas | Crítica | ✗ | No |
| 90 #42 | Caché semántica / prompt caching | Todos | Al menos 20% de consultas servidas desde caché | Media | ✗ | No |
| 91 #43 | Ciclo de mejora continua | Todos | Golden set actualizado y evaluación mensual | Alta | ✗ | No |
| 92 #43a | Reutilización de módulos | Modular | El mismo módulo funciona en al menos 2 proyectos | Media | ✗ | No |

Crítica sin esto el sistema falla o es riesgoso Alta mejora mucho la calidad Media optimiza o escala

Las metas son referencias orientativas; ajústalas a cada proyecto. Cuando un indicador sirve a documentos y a SQL, la fila muestra la meta de cada uno.

## Prompt de creación y alteraciones

Así se construyó este dashboard: un prompt inicial y cuatro alteraciones, en orden cronológico. Cada versión corresponde a un paso.

**v1.0** Prompt inicial 29/11/2026 · 11:00

**v1.1** Alteración 1: índice y botón 29/11/2026 · 11:16

**v1.2** Alteración 2: historial de prompts 29/11/2026 · 11:49

**v2.0** Alteración 3: plantilla maestra 02/12/2026 · 07:37

**v2.1** Alteración 4: pestañas por tipo 03/12/2026 · 17:50

### v1.0 Prompt inicial

Vas a crear un Dashboard de punta a punta donde vamos a agrupar por familias y si esa familia pertenece a algo muy importante se clasifica así también. Por ejemplo: preparar los documentos y allí hay más variables importantes que hay que construir en un sistema RAG para que sea óptimo en los procesos. Debe haber una columna que se llame "¿Se hizo?" en chulo verde o X. Otra columna, "¿Tiene revisión humana?" Sí o No y fecha cuándo. Vamos a poner como indicadores los que realmente sean importantes. Créalo organizado, estructurado, colores visuales. Créalo en HTML y artefacto, versiona fecha de hoy. Ponle enumeración a los indicadores. Constrúyelos en orden cronológico de cómo deberían de construirse. Pon el prompt de creación en el artefacto y el autor y coautor.

### v1.1 Alteración 1: índice y botón de regreso

Crea un índice en la parte inicial. Ese índice me lleva con un clic a donde yo quiera ir, desde familia hasta algún grupo de indicadores importantes. Un botón que en cualquier página me lleve al índice inicial.

### v1.2 Alteración 2: agregar las alteraciones al prompt

Vas a agregarle también las últimas dos alteraciones. Aclaración: me refiero a las últimas dos iteraciones con las que creamos el Dashboard, es decir, hubo un primer prompt y después dos alteraciones más.

### v2.0 Alteración 3: plantilla maestra con todos los indicadores

Qué tal hacerlo de esta forma: colocar absolutamente todos los indicadores y que haya una casilla que diga a qué pertenece, por ejemplo pertenece a SQL, pertenece a RAG, y así. Que siempre aparezcan todos, absolutamente todos, en primera instancia, y ya más adelante mirar si filtrar. Cuando vaya a utilizar el dashboard según el proyecto, se configura un nuevo dashboard ajustado a ese proyecto y ya tendríamos la clasificación lista: solamente sería adaptar un nuevo dashboard. Decisiones: versión 2.0 en el mismo enlace; las columnas "¿Se hizo?" y revisión humana quedan visibles pero sin guardar marcas, para que el maestro se mantenga limpio. Algo importante: mantener la estructura del orden; los indicadores van según donde corresponda.

### v2.1 Alteración 4: pestañas y filtro por tipo de RAG

Lo que quiero es que haya un botón que haga aparecer o desaparecer lo que no haga parte de ese tipo de RAG. Por ejemplo, si quiero un RAG agéntico, con el botón me aparece todo lo que se necesita para su construcción, dentro de lo que hay ahí, y que se vea muy organizado y estructurado, con la numeración de punta a punta y siguiendo el punta a punta de manera organizada. Y así hacerlo con cada uno de los tipos. Reglas del filtro: “Todo lo que necesita” muestra el núcleo común, los propios del tipo y la base de datos que usa (documentos o SQL). Los tipos de comportamiento (Agéntico, Corrective, Self-RAG, Adaptive, Conversacional, Modular) se apoyan en documentos; si se elige SQL sin Documentos, se apoyan en SQL. Grafo y Multimodal siempre se suman a documentos. Varios tipos a la vez se unen sin repetir indicadores. “Solo propios” muestra únicamente los específicos de los tipos elegidos. Cambio a pestañas: “Es más fácil que le demos clic a una pestaña y que esa pestaña tenga toda la información de ese tipo. Por ejemplo, si le damos clic a la pestaña RAG agéntico, no es que nos baje a donde está la información, sino que sea una pestaña solamente con esa información adentro de los indicadores, para evitar confusiones.” Ampliación: agregar los indicadores importantes que faltaban, cada uno en su lugar, también en la teoría (RAC). Se sumaron 9, solo los que si faltan hacen fallar el sistema o crean un riesgo real: 6d, 7c, 8a, 13c, 23c, 26c, 27a, 27b y 41a.

Autor **Juanse**

Coautor **Claude**

Versión **2.1 · 03/12/2026**
