> **De dónde viene:** artefacto de Claude de Juanse, traído el 2026-12-08. Original con formato: [pipeline-rag_v1.4_2026-12-08.html](pipeline-rag_v1.4_2026-12-08.html).
>
> **Sin ejemplos:** se quitaron los recuadros y la columna de ejemplo. Si queda alguna mención a un CRM de ventas, es un caso inventado: **no es este proyecto**.

# Pipeline de punta a punta RAG

Cómo funciona un RAG básico fase por fase, qué datos se recopilan en cada una y si se muestran en un Dashboard o en una tabla. Explicado en palabras simples.

RAG básico (Naive RAG)

Híbrido

Re-ranking

Reescritura de consulta

GraphRAG

Agéntico

Multimodal

Por ahora solo existe la pestaña "RAG básico"; las demás (en gris) se agregarán en próximas versiones.

**Fases del Pipeline RAG** · Tipo de RAG: **RAG básico (Naive RAG)**. Cuando se agreguen otros tipos (híbrido, re-ranking, etc.), cada pestaña dirá su tipo aquí.

## Qué es un RAG y el mapa del pipeline

**RAG** significa Retrieval-Augmented Generation: generación de respuestas apoyada en una búsqueda. En vez de que el modelo conteste de memoria, primero **busca** en tus documentos y luego **responde usando lo que encontró**. Así puede hablar de tu catálogo y tus precios, que el modelo no conoce.

**A · Ingesta** Cargar, cortar, convertir y guardar los documentos (fases 1-4).

→

**B · Consulta** Pregunta, búsqueda, contexto y respuesta (fases 5-8).

→

**C · Evals y monitoreo** Medir si la búsqueda y la respuesta son buenas (fases 9-11).

### Los 3 métodos y cuándo usar cada uno

**1 · Código** · Datos exactos: recall@k, MRR, latencia, costo, tokens, fechas, escalamiento a humano.

**2 · Juez LLM** · Texto libre: fidelidad, relevancia y corrección de la respuesta al cliente.

**3 · Humano** · Revisar los casos "no sé", los desacuerdos y el feedback real de clientes.

Preparar Correr Método 1 · Código Método 2 · Juez LLM Método 3 · Humano Revisar / mejorar

### Cómo leer cada fase

Cada fase tiene: qué hace, los **datos que se recopilan** y dónde conviene mostrarlos:

Dashboard para lo que se mira seguido y en el tiempo (tendencias, tarjetas, alertas). Tabla para revisar casos uno por uno o comparar configuraciones.

**Idea clave:** un RAG falla de dos maneras distintas. O **trae mal** los pedazos (problema de recuperación) o **trae bien pero responde mal** (problema de fidelidad). Por eso las evals miden las dos cosas por separado.

## Bloque A · Ingesta (offline)

Se prepara la "biblioteca" antes de que llegue ningún cliente.

## 1. Carga de documentos (Document loading / ingestion)

Preparar Método 1 · Código

Se juntan los documentos de donde el agente va a sacar la información y se convierten en texto limpio. Pasa una vez (o cada vez que el documento cambia), no en cada chat.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Documento** | nombre, tipo (PDF, Excel), fuente, versión, fecha de carga |
| **Calidad de lectura** | páginas leídas vs. páginas con error; tablas que no se pudieron leer |
| **Frescura** | fecha de última actualización de cada documento |

### ¿Dashboard o tabla?

Tabla Una tabla de documentos cargados con su estado. Solo va al Dashboard un número resumen: documentos desactualizados.

**Para tener en cuenta:** Si la lista de precios tiene más de 30 días, el agente podría dar un precio viejo. Esta fase avisa antes de que pase.

## 2. Fragmentación (Chunking)

Preparar Método 1 · Código

Los documentos largos se cortan en pedazos pequeños (chunks), porque el modelo no puede leer todo el catálogo cada vez. Cómo cortes decide qué tan bien se encuentra después la respuesta.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Tamaño del chunk** | cantidad de tokens por pedazo (p. ej. 300) |
| **Solapamiento (overlap)** | cuántos tokens se repiten entre pedazos vecinos |
| **Cantidad total** | número de chunks por documento |
| **Metadatos** | documento de origen, página, sección, producto |

### ¿Dashboard o tabla?

Tabla Una tabla de configuración (tamaño, overlap, total de chunks). Al Dashboard solo si se comparan dos configuraciones distintas.

**Para tener en cuenta:** Se usa para comparar: ¿chunks de 200 o de 500 tokens recuperan mejor? Ver fase 9.

## 3. Embeddings (Embeddings)

Preparar Método 1 · Código

Cada chunk se convierte en una lista de números (un vector) que representa su significado. Textos con significado parecido quedan con números parecidos, y así se pueden buscar por sentido y no solo por palabras exactas.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Modelo de embeddings** | nombre y versión del modelo usado |
| **Dimensiones** | largo del vector (p. ej. 1024) |
| **Costo y tiempo** | tokens procesados, costo en dinero, minutos que tardó |
| **Fallos** | chunks que no se pudieron convertir |

### ¿Dashboard o tabla?

Tabla Tabla de la corrida de indexado. Al Dashboard solo el costo total si importa.

**Para tener en cuenta:** Si cambias de modelo de embeddings tienes que re-indexar todo; por eso se anota la versión.

## 4. Base vectorial (Vector store / indexing)

Preparar Método 1 · Código

Los vectores se guardan en una base de datos especial que sabe encontrar rápido los más parecidos a una pregunta. Es la "biblioteca" que consulta el agente.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Tamaño del índice** | total de vectores guardados |
| **Versión del índice** | qué documentos y qué configuración contiene |
| **Latencia de búsqueda** | cuántos milisegundos tarda una consulta |
| **Estado** | último re-indexado, errores |

### ¿Dashboard o tabla?

Dashboard Tarjetas de salud: tamaño, versión y latencia de la base. Es información que se mira seguido.

**Para tener en cuenta:** Conviene guardar cada versión del índice para poder decir "el error empezó cuando cambió el índice".

## Bloque B · Consulta (en vivo)

Pasa cada vez que un cliente escribe.

## 5. Pregunta del cliente (User query)

Correr Método 1 · Código

Empieza la parte en vivo. Llega la pregunta del cliente y se convierte en un vector con el mismo modelo de embeddings, para poder compararla con los chunks.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Pregunta** | texto original, canal (WhatsApp/chat), fecha y hora |
| **Tipo de pregunta** | precio, disponibilidad, garantía, otra |
| **Identificador** | id de la conversación para poder rastrearla |

### ¿Dashboard o tabla?

Dashboard Gráfico de qué tipos de pregunta llegan más y a qué hora. Muestra qué necesitan los clientes.

**Para tener en cuenta:** Si 40% de las preguntas son sobre precios, la lista de precios es el documento más crítico.

## 6. Recuperación (Retrieval)

Correr Método 1 · Código

El sistema busca en la base vectorial los chunks más parecidos a la pregunta y trae los k mejores (top-k). Es la fase donde más fallos nacen: si trae el pedazo equivocado, el modelo responderá mal aunque sea muy bueno.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Chunks traídos** | los k pedazos, su orden y su puntaje de similitud |
| **Documento de origen** | de cuál documento vino cada uno |
| **Valor de k** | cuántos se trajeron |
| **Latencia** | milisegundos que tardó la búsqueda |

### ¿Dashboard o tabla?

Tabla Tabla por consulta: pregunta, chunks traídos y puntajes. Sirve para revisar casos uno por uno.

**Para tener en cuenta:** Un puntaje de similitud muy bajo en el primer chunk es señal de que el documento no tiene la respuesta.

## 7. Contexto al modelo (Context assembly / prompt augmentation)

Correr Método 1 · Código

Se arma el mensaje final para el modelo: instrucciones + los chunks recuperados + la pregunta. Aquí se le pide que responda solo con lo que ve en esos chunks.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Prompt completo** | exactamente lo que se le envió al modelo |
| **Tokens de entrada** | tamaño del contexto |
| **Versión del prompt** | para saber qué instrucciones estaban activas |

### ¿Dashboard o tabla?

Tabla Tabla de trazas (traces). Al Dashboard solo el promedio de tokens de entrada, que afecta el costo.

**Para tener en cuenta:** Guardar el prompt completo es lo que permite reproducir un error después.

## 8. Respuesta del modelo (Generation)

Correr Método 1 · Código

El modelo escribe la respuesta para el cliente usando el contexto recibido.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Respuesta** | texto final enviado al cliente |
| **Modelo y versión** | cuál modelo respondió |
| **Tokens y costo** | tokens de salida y dinero gastado |
| **Latencia total** | segundos desde la pregunta hasta la respuesta |
| **Escalamiento** | si pasó a un humano |

### ¿Dashboard o tabla?

Dashboard Costo por conversación, tiempo de respuesta y porcentaje de escalamiento a humano.

**Para tener en cuenta:** Un cliente de WhatsApp espera segundos, no minutos: la latencia total es una métrica de negocio.

## Bloque C · Evals y monitoreo

Se mide si todo lo anterior funciona bien.

## 9. Evaluar la recuperación (Retrieval evals)

Revisar / mejorar Método 1 · Código

Se mide, por separado, si el sistema trajo los chunks correctos. Para esto se necesita un set de preguntas con su chunk correcto conocido (el gabarito, golden set). Se califica con código, sin necesidad de un juez.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Recall@k** | porcentaje de preguntas donde el chunk correcto estuvo entre los k traídos |
| **Precision@k** | de los k traídos, cuántos eran útiles |
| **MRR** | qué tan arriba apareció el chunk correcto (puesto 1 es lo mejor) |
| **Casos fallidos** | lista de preguntas donde no apareció |

### ¿Dashboard o tabla?

Dashboard Tabla Dashboard: Recall@k y MRR en el tiempo y por configuración. Tabla: los casos fallidos para analizarlos.

**Para tener en cuenta:** Si el recall es bajo, el problema está en las fases 2 a 4 (chunking, embeddings, índice), no en el modelo.

## 10. Evaluar fidelidad y respuesta (Faithfulness & answer relevance (LLM-as-judge))

Revisar / mejorar Método 3 · Humano Método 2 · Juez LLM

Se mide si la respuesta es fiel al contexto (no inventó nada) y si contesta lo que se preguntó. Como son frases libres, se usa un juez (otro modelo con una rúbrica), con revisión humana de una muestra.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Fidelidad (faithfulness)** | porcentaje de respuestas sostenidas por el contexto |
| **Relevancia de la respuesta** | si respondió lo que preguntó el cliente |
| **Corrección** | si coincide con la respuesta correcta del gabarito |
| **Veredicto y explicación** | correcto / incorrecto / no sé, con el motivo |
| **Casos para revisión humana** | los "no sé" y los desacuerdos |

### ¿Dashboard o tabla?

Dashboard Tabla Dashboard: fidelidad y relevancia en el tiempo. Tabla: cada respuesta con veredicto y motivo, y la lista "para revisión".

**Para tener en cuenta:** Separar recuperación (fase 9) de fidelidad (fase 10) dice dónde está el fallo: ¿trajo mal, o trajo bien y respondió mal?

## 11. Monitoreo en producción (Observability / production monitoring)

Revisar / mejorar Método 1 · Código Método 3 · Humano

Después de salir a producción se sigue midiendo con conversaciones reales: la calidad se puede degradar si cambian los documentos, los precios o el tipo de preguntas.

### Qué datos se recopilan aquí

| Dato | Qué es |
|---|---|
| **Feedback del cliente** | pulgar arriba/abajo, pedidos de humano |
| **Preguntas sin respuesta** | veces que el agente dijo "no sé" |
| **Deriva (drift)** | cambios en tipos de pregunta o en la calidad semana a semana |
| **Alertas** | caídas bruscas de fidelidad, costo o latencia |

### ¿Dashboard o tabla?

Dashboard Panel de tendencias con alertas. Es lo que se mira todos los días.

**Para tener en cuenta:** Cada pregunta real que falla puede volverse un nuevo caso del gabarito: así el sistema mejora con el uso.

## Un pipeline, 6 enfoques de Dashboard

**Misma arquitectura, distinto enfoque.** El pipeline RAG de 11 fases siempre es el mismo: genera datos. Lo que cambia es **para qué los usas**. Con los mismos datos se arman varios dashboards, cada uno para una decisión distinta. A veces un enfoque pide guardar un registro extra (por ejemplo, conectar con el CRM para saber si el cliente compró), pero el esqueleto no cambia.

**El diferencial de un AI engineer:** elegir el enfoque según la decisión que quiere tomar el negocio y diseñar al revés: primero qué quiero ver, luego qué datos necesita el pipeline. Toca un enfoque para ver sus indicadores.

### 1 · Evals (calidad): ¿Responde bien?

| Indicador | De dónde sale en el pipeline |
|---|---|
| **Recall@k y MRR** | Fase 9 · Recuperación |
| **Fidelidad** | Fase 10 · Juez LLM |
| **Exactitud del precio** | Fase 10 · Código contra gabarito |
| **Casos fallidos** | Fases 9 y 10 · Tabla |

**Decisión que permite:** Decidir si una versión del agente sale a producción o se queda en pruebas.

### 2 · Observabilidad (operación): ¿Cómo funciona en vivo?

| Indicador | De dónde sale en el pipeline |
|---|---|
| **Latencia por fase** | Fases 6 y 8 · Latencia |
| **Errores y caídas** | Fases 1, 4 y 8 · Fallos |
| **Trazas de cada conversación** | Fases 5 a 8 · Tabla de trazas |
| **Alertas** | Fase 11 · Deriva |

**Decisión que permite:** Detectar y arreglar fallas rápido antes de que las vea el cliente.

### 3 · Costos (finanzas): ¿Cuánto me cuesta?

| Indicador | De dónde sale en el pipeline |
|---|---|
| **Costo por conversación** | Fases 3, 7 y 8 · Tokens y costo |
| **Tokens de entrada y salida** | Fases 7 y 8 |
| **Costo por modelo** | Fase 8 · Modelo y versión |
| **Costo de indexar** | Fase 3 · Corrida de indexado |

**Decisión que permite:** Elegir el modelo y decidir cuánto cobrar por el servicio.

### 4 · Negocio (resultados): ¿Genera ventas?

| Indicador | De dónde sale en el pipeline |
|---|---|
| **Chats que terminan en compra** | Fase 8 + CRM |
| **Leads calificados** | Fase 5 + CRM |
| **Escalados a humano** | Fase 8 · Escalamiento |
| **Feedback del cliente** | Fase 11 |

**Decisión que permite:** Demostrar el valor del agente y decidir en qué temas confiarle más.

### 5 · Contenido (conocimiento): ¿Qué falta en mis documentos?

| Indicador | De dónde sale en el pipeline |
|---|---|
| **Preguntas sin respuesta** | Fases 5 y 11 · "No sé" |
| **Documentos más consultados** | Fase 6 · Documento de origen |
| **Documentos viejos** | Fase 1 · Frescura |
| **Temas más preguntados** | Fase 5 · Tipo de pregunta |

**Decisión que permite:** Saber qué documentos agregar o actualizar en la base.

### 6 · Seguridad y cumplimiento: ¿Hay riesgos?

| Indicador | De dónde sale en el pipeline |
|---|---|
| **Datos sensibles expuestos** | Fases 7 y 8 · Prompt y respuesta |
| **Intentos de ataque** | Fase 5 · Pregunta |
| **Promesas indebidas** | Fase 10 · Juez LLM |
| **Documentos sin permiso** | Fase 6 · Origen |

**Decisión que permite:** Proteger al cliente y a la empresa de filtraciones y promesas indebidas.

## Conclusiones de un AI engineer

Con los datos de las 11 fases, esto es lo que un AI engineer mostraría en el Dashboard, para qué sirve cada cosa y qué decisión permite tomar.

| Qué mostrar en el Dashboard | Para qué sirve | Decisión que permite |
|---|---|---|
| **Recall@k y MRR** (fase 9), por configuración | Saber si la búsqueda trae el pedazo correcto. | Cambiar el tamaño de chunk, el modelo de embeddings o el valor de k. Si sigue bajo, pasar a un RAG híbrido o con re-ranking. |
| **Fidelidad** y relevancia (fase 10) | Saber si el agente inventa o se sale de lo preguntado. | Endurecer el prompt ("responde solo con el contexto"), probar otro modelo o bloquear respuestas sin sustento. |
| **Recuperación vs. fidelidad**, lado a lado | Ubicar dónde está el fallo. | Si falla la recuperación, arreglar las fases 1-4; si falla la fidelidad, arreglar las fases 7-8. Evita gastar tiempo en lo equivocado. |
| **Frescura de documentos** (fase 1) y versión del índice (fase 4) | Detectar precios o productos desactualizados. | Programar re-indexado automático cuando cambie la lista de precios. |
| **Preguntas por tipo** y "no sé" (fases 5 y 11) | Ver qué piden los clientes y qué no sabe el agente. | Agregar documentos faltantes (p. ej. garantías, envíos) y priorizar los temas más preguntados. |
| **Costo y latencia por conversación** (fases 3, 7, 8) | Controlar gasto y velocidad. | Reducir k o el tamaño del contexto, o usar un modelo más barato donde la calidad ya sea suficiente. |
| **Escalamiento a humano y feedback** (fase 11) | Medir el impacto real en el negocio. | Decidir cuánto confiar al agente y en qué temas debe pasar siempre a una persona. |
| **Tendencias y alertas** (fase 11) | Detectar degradación antes que el cliente. | Reaccionar cuando caiga la fidelidad: revisar cambios de documentos, prompt o modelo. |

### Qué se queda en tablas

Las trazas por consulta (fases 6, 7 y 8), los casos fallidos (fase 9) y la lista "para revisión humana" (fase 10) van en tablas: son para investigar caso por caso y convertir los errores en nuevos casos del gabarito.

### Resumen en 3 ideas

**1.** Mide la recuperación y la fidelidad por separado. · **2.** Guarda todo (prompt, chunks, versión del índice) para poder reproducir cualquier error. · **3.** Si el RAG básico no alcanza, los otros tipos (híbrido, re-ranking, reescritura de consulta, GraphRAG, agéntico, multimodal) se agregarán como pestañas y se compararán con las mismas métricas.

## Tabla modelo RAG

Cada fila es un dato del pipeline RAG, en orden ascendente (n_orden: 1.1, 1.2… 11.4), el orden en que se construye el sistema. Dice qué es, en qué etapa nace, quién lo califica (código, juez o humano) y si se muestra en el Dashboard o se queda en tabla. Pasa el mouse por un nombre de dato para ver su explicación.

Preparar Correr Método 1 · Código Método 2 · Juez LLM Método 3 · Humano Revisar / mejorar

| n_orden | Dato | Qué es | Fase | Etapa | Quién lo califica | Dónde se ve |
|---|---|---|---|---|---|---|
| 1.1 | **Documento** | nombre, tipo (PDF, Excel), fuente, versión, fecha de carga | Carga de documentos | Preparar | Método 1 · Código | Tabla |
| 1.2 | **Calidad de lectura** | páginas leídas vs. páginas con error; tablas que no se pudieron leer | Carga de documentos | Preparar | Método 1 · Código | Tabla |
| 1.3 | **Frescura** | fecha de última actualización de cada documento | Carga de documentos | Preparar | Método 1 · Código | Tabla |
| 2.1 | **Tamaño del chunk** | cantidad de tokens por pedazo (p. ej. 300) | Fragmentación | Preparar | Método 1 · Código | Tabla |
| 2.2 | **Solapamiento (overlap)** | cuántos tokens se repiten entre pedazos vecinos | Fragmentación | Preparar | Método 1 · Código | Tabla |
| 2.3 | **Cantidad total** | número de chunks por documento | Fragmentación | Preparar | Método 1 · Código | Tabla |
| 2.4 | **Metadatos** | documento de origen, página, sección, producto | Fragmentación | Preparar | Método 1 · Código | Tabla |
| 3.1 | **Modelo de embeddings** | nombre y versión del modelo usado | Embeddings | Preparar | Método 1 · Código | Tabla |
| 3.2 | **Dimensiones** | largo del vector (p. ej. 1024) | Embeddings | Preparar | Método 1 · Código | Tabla |
| 3.3 | **Costo y tiempo** | tokens procesados, costo en dinero, minutos que tardó | Embeddings | Preparar | Método 1 · Código | Tabla |
| 3.4 | **Fallos** | chunks que no se pudieron convertir | Embeddings | Preparar | Método 1 · Código | Tabla |
| 4.1 | **Tamaño del índice** | total de vectores guardados | Base vectorial | Preparar | Método 1 · Código | Dashboard |
| 4.2 | **Versión del índice** | qué documentos y qué configuración contiene | Base vectorial | Preparar | Método 1 · Código | Dashboard |
| 4.3 | **Latencia de búsqueda** | cuántos milisegundos tarda una consulta | Base vectorial | Preparar | Método 1 · Código | Tabla |
| 4.4 | **Estado** | último re-indexado, errores | Base vectorial | Preparar | Método 1 · Código | Tabla |
| 5.1 | **Pregunta** | texto original, canal (WhatsApp/chat), fecha y hora | Pregunta del cliente | Correr | Método 1 · Código | Dashboard |
| 5.2 | **Tipo de pregunta** | precio, disponibilidad, garantía, otra | Pregunta del cliente | Correr | Método 1 · Código | Dashboard |
| 5.3 | **Identificador** | id de la conversación para poder rastrearla | Pregunta del cliente | Correr | Método 1 · Código | Tabla |
| 6.1 | **Chunks traídos** | los k pedazos, su orden y su puntaje de similitud | Recuperación | Correr | Método 1 · Código | Tabla |
| 6.2 | **Documento de origen** | de cuál documento vino cada uno | Recuperación | Correr | Método 1 · Código | Tabla |
| 6.3 | **Valor de k** | cuántos se trajeron | Recuperación | Correr | Método 1 · Código | Tabla |
| 6.4 | **Latencia** | milisegundos que tardó la búsqueda | Recuperación | Correr | Método 1 · Código | Tabla |
| 7.1 | **Prompt completo** | exactamente lo que se le envió al modelo | Contexto al modelo | Correr | Método 1 · Código | Tabla |
| 7.2 | **Tokens de entrada** | tamaño del contexto | Contexto al modelo | Correr | Método 1 · Código | Tabla |
| 7.3 | **Versión del prompt** | para saber qué instrucciones estaban activas | Contexto al modelo | Correr | Método 1 · Código | Tabla |
| 8.1 | **Respuesta** | texto final enviado al cliente | Respuesta del modelo | Correr | Método 1 · Código | Dashboard |
| 8.2 | **Modelo y versión** | cuál modelo respondió | Respuesta del modelo | Correr | Método 1 · Código | Dashboard |
| 8.3 | **Tokens y costo** | tokens de salida y dinero gastado | Respuesta del modelo | Correr | Método 1 · Código | Tabla |
| 8.4 | **Latencia total** | segundos desde la pregunta hasta la respuesta | Respuesta del modelo | Correr | Método 1 · Código | Tabla |
| 8.5 | **Escalamiento** | si pasó a un humano | Respuesta del modelo | Correr | Método 1 · Código | Tabla |
| 9.1 | **Recall@k** | porcentaje de preguntas donde el chunk correcto estuvo entre los k traídos | Evaluar la recuperación | Revisar / mejorar | Método 1 · Código | Dashboard |
| 9.2 | **Precision@k** | de los k traídos, cuántos eran útiles | Evaluar la recuperación | Revisar / mejorar | Método 1 · Código | Dashboard |
| 9.3 | **MRR** | qué tan arriba apareció el chunk correcto (puesto 1 es lo mejor) | Evaluar la recuperación | Revisar / mejorar | Método 1 · Código | Dashboard |
| 9.4 | **Casos fallidos** | lista de preguntas donde no apareció | Evaluar la recuperación | Revisar / mejorar | Método 1 · Código | Dashboard |
| 10.1 | **Fidelidad (faithfulness)** | porcentaje de respuestas sostenidas por el contexto | Evaluar fidelidad y respuesta | Revisar / mejorar | Método 2 · Juez LLM | Dashboard |
| 10.2 | **Relevancia de la respuesta** | si respondió lo que preguntó el cliente | Evaluar fidelidad y respuesta | Revisar / mejorar | Método 2 · Juez LLM | Dashboard |
| 10.3 | **Corrección** | si coincide con la respuesta correcta del gabarito | Evaluar fidelidad y respuesta | Revisar / mejorar | Método 2 · Juez LLM | Dashboard |
| 10.4 | **Veredicto y explicación** | correcto / incorrecto / no sé, con el motivo | Evaluar fidelidad y respuesta | Revisar / mejorar | Método 2 · Juez LLM | Dashboard |
| 10.5 | **Casos para revisión humana** | los "no sé" y los desacuerdos | Evaluar fidelidad y respuesta | Revisar / mejorar | Método 3 · Humano | Dashboard |
| 11.1 | **Feedback del cliente** | pulgar arriba/abajo, pedidos de humano | Monitoreo en producción | Revisar / mejorar | Método 3 · Humano | Dashboard |
| 11.2 | **Preguntas sin respuesta** | veces que el agente dijo "no sé" | Monitoreo en producción | Revisar / mejorar | Método 1 · Código | Dashboard |
| 11.3 | **Deriva (drift)** | cambios en tipos de pregunta o en la calidad semana a semana | Monitoreo en producción | Revisar / mejorar | Método 1 · Código | Dashboard |
| 11.4 | **Alertas** | caídas bruscas de fidelidad, costo o latencia | Monitoreo en producción | Revisar / mejorar | Método 1 · Código | Dashboard |

**Ejemplo CRM de ventas:** fila 6.1 "Chunks traídos": el agente trajo 4 pedazos para "¿cuánto vale la camiseta azul M?"; el código revisa si el de la lista de precios estaba entre ellos (recall@k).

Pipeline de punta a punta RAG · v1.4 · 8 de diciembre de 2026

↑ Índice
