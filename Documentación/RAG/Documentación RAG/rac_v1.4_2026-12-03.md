# RAC

> Copia sin los ejemplos que traen nombres o datos puntuales, para que no se confundan con este proyecto. El original completo está en el HTML de al lado.

Guía completa de RAG: qué es, tipos por nivel de madurez, variantes especializadas, herramientas, efectividad, formas de mostrar respuestas, fundamentos técnicos y diccionario en palabras simples

Versión 1.4 2026-12-03

## Índice

- 1. Introducción a RAG
  - 1.1 Por qué existe RAG
  - 1.2 Cómo funciona: las dos fases
  - 1.3 RAG frente a otras alternativas
  - 1.4 Beneficios y limitaciones
  - 1.5 Cómo leer este documento
- 2. Diccionario: términos técnicos en palabras simples
  - 2.1 Conceptos base
  - 2.2 Preparar los documentos
  - 2.3 Buscar la información
  - 2.4 Mejorar la calidad
  - 2.5 Arquitectura y operación
- 3. Tipos de RAG por nivel de madurez
  - 3.1 RAG básico (naive)
  - 3.2 RAG avanzado
  - 3.3 RAG modular
- 4. Variantes especializadas
  - 4.1 RAG agéntico
  - 4.2 GraphRAG
  - 4.3 SQL RAG (text-to-SQL)
  - 4.4 Corrective RAG (CRAG)
  - 4.5 Self-RAG
  - 4.6 Adaptive RAG
  - 4.7 RAG conversacional
  - 4.8 RAG multimodal
- 5. Formas de mostrar las respuestas
  - 5.1 Chat de texto
  - 5.2 Chat con widgets
  - 5.3 Preguntas guiadas
  - 5.4 Buscador con respuesta
  - 5.5 Copiloto lateral
  - 5.6 Dashboard conversacional
  - 5.7 Visor de documento
  - 5.8 Mapa de relaciones
  - 5.9 Galería visual
  - 5.10 Voz
  - 5.11 Matriz resumen
- 6. Cómo combinarlos
- 7. Fundamentos, parte uno: preparar y buscar (17–20)
  - 7.1 RAG (Retrieval-Augmented Generation)
  - 7.2 Document parsing (análisis de documentos)
  - 7.3 Chunking (fragmentación)
  - 7.4 Vector search (búsqueda vectorial)
- 8. Fundamentos, parte dos: mejorar la precisión (21–24)
  - 8.1 Hybrid search (búsqueda híbrida)
  - 8.2 Reranking (reordenamiento)
  - 8.3 Query rewriting (reescritura de consultas)
  - 8.4 Refusal (rechazo / “no lo sé”)
- 9. El pipeline completo
- 10. Resumen rápido

## 1. Introducción a RAG

**RAG (Retrieval-Augmented Generation, o generación aumentada por recuperación)** es la técnica que permite que un modelo de lenguaje responda usando **el conocimiento de tu empresa**: primero busca la información relevante en tus documentos o bases de datos y después redacta la respuesta apoyándose en ella, citando de dónde salió.

### 1.1: Por qué existe RAG

Un LLM por sí solo tiene cuatro límites que lo hacen insuficiente para un negocio:

- **No conoce tus datos privados:** contratos, clientes, inventario, políticas internas.
- **Su conocimiento está congelado:** solo sabe lo que había hasta su fecha de entrenamiento.
- **Alucina:** cuando no sabe, puede inventar con total seguridad.
- **No es verificable:** no dice de dónde sacó la respuesta.

RAG resuelve los cuatro: conecta el modelo a información propia y actualizada, reduce las invenciones y entrega la fuente.

### 1.2: Cómo funciona: las dos fases

**Fase 1: indexación (se hace una vez y se actualiza periódicamente).**

1. Se recopilan los documentos y datos.
2. Se extrae el texto limpio (*document parsing*).
3. Se divide en fragmentos (*chunking*).
4. Cada fragmento se convierte en un vector (*embedding*) y se guarda en una base vectorial, junto con un índice de palabras clave.

**Fase 2: consulta (ocurre en cada pregunta).**

1. Se mejora la pregunta (*query rewriting*).
2. Se buscan los fragmentos relevantes (*vector* o *hybrid search*).
3. Se reordenan por relevancia real (*reranking*).
4. Si la evidencia es suficiente, el LLM responde citando la fuente; si no, dice que no lo sabe (*refusal*).

💡 La lógica de RAG en una analogía

Piensa en RAG como un **bibliotecario experto** con una biblioteca bien organizada:**Indexación** = organizar la biblioteca: leer cada libro (parsing), cortarlo en fichas (chunking) y archivar cada ficha según su tema (embeddings en la base vectorial). **Query rewriting** = el bibliotecario entiende lo que de verdad le preguntas. **Búsqueda** = va a los estantes y saca las fichas más relacionadas. **Reranking** = las lee y se queda solo con las que responden. **Respuesta** = te contesta y te muestra la ficha de donde lo sacó. Si no encuentra nada, te dice “no lo tenemos” (refusal).

### 1.3: RAG frente a otras alternativas

| Opción | Qué hace | Cuándo conviene |
|---|---|---|
| **Prompt con todo el contexto** | Pegar todos los documentos en la conversación | Pocas páginas que caben completas en el contexto del modelo |
| **RAG** | Buscar solo lo relevante y responder con fuente | Muchos documentos, información que cambia, necesidad de citar |
| **Fine-tuning** | Reentrenar el modelo con ejemplos | Enseñar un estilo, formato o tarea repetitiva; no para agregar conocimiento que cambia |

> Regla práctica: el fine-tuning enseña *cómo* responder; RAG le da al modelo *qué* saber.

### 1.4: Beneficios y limitaciones

**Beneficios**

- Respuestas basadas en datos reales y actualizados.
- Trazabilidad: cada respuesta trae su fuente.
- Actualizar el conocimiento es tan simple como reindexar documentos.
- Control de acceso: cada usuario ve solo lo que tiene permitido.

**Limitaciones**

- La calidad depende de los documentos: si están mal, las respuestas también.
- La recuperación puede fallar: el fragmento más cercano no siempre es el correcto.
- Agrega latencia y costo frente a una respuesta directa del modelo.
- Requiere evaluación continua para mantener la calidad.

### 1.5: Cómo leer este documento

El documento va de lo general a lo específico:

1. **Diccionario** de términos técnicos en palabras simples.
2. **Tipos de RAG por nivel de madurez:** básico, avanzado y modular.
3. **Variantes especializadas:** ocho tipos para problemas concretos.
4. **Formas de mostrar las respuestas** y qué RAG aplica a cada una.
5. **Cómo combinarlos** según el caso de negocio.
6. **Los 8 fundamentos** técnicos que componen cualquier RAG.

**Escala de efectividad (0 a 10):** mide qué tanto logra el objetivo cuando se aplica en el caso para el que fue diseñado. 0 es la más baja y 10 la más alta. Es una estimación orientativa: un RAG de 7 bien elegido supera a uno de 9 mal aplicado.

**Código de colores de las herramientas:**

Parsing / OCR Embeddings Base vectorial / búsqueda Framework / orquestación LLM / modelo Reranker / evaluador Grafos Datos estructurados / SQL Evaluación / observabilidad Integraciones / memoria

**Explicaciones:** los recuadros amarillos 💡 explican en palabras simples el concepto que tienen al lado.

## 2. Diccionario: términos técnicos en palabras simples

Cada término técnico del documento, con su definición técnica y su explicación en palabras simples. Los términos están ordenados según el recorrido lógico de un RAG: base → preparar → buscar → mejorar → arquitectura.

Definición técnica 💡 Explicación simple + ejemplo

Los recuadros amarillos se repiten en todo el documento: cada vez que veas uno, es una explicación en palabras simples.

### 2.1: Conceptos base

Las piezas que aparecen en todo el documento.

LLM Large Language Model

**Definición técnica:** Modelo de lenguaje de gran tamaño entrenado con enormes cantidades de texto para predecir y generar lenguaje.

💡 En palabras simples

Es el “cerebro” que redacta las respuestas: Claude, GPT, Gemini. Sabe escribir y razonar, pero solo conoce lo que leyó al entrenarse.

Alucinación Hallucination

**Definición técnica:** Respuesta generada que suena plausible pero no está respaldada por datos reales.

💡 En palabras simples

Cuando el modelo inventa con total seguridad porque no tiene el dato. Es el problema principal que RAG intenta evitar.

Contexto Context window

**Definición técnica:** Cantidad máxima de texto (en tokens) que el modelo puede leer en una sola llamada.

💡 En palabras simples

Es la “mesa de trabajo” del modelo: lo que puede tener frente a él al mismo tiempo. Si no cabe en la mesa, no lo puede leer.

**Ejemplo:** Un manual de 2.000 páginas no cabe completo; por eso RAG pone en la mesa solo las 3 o 4 páginas relevantes.

Token Token

**Definición técnica:** Unidad mínima de texto que procesa el modelo; aproximadamente ¾ de una palabra.

💡 En palabras simples

Es la “moneda” con la que se mide el texto: los modelos cobran y limitan por tokens.

**Ejemplo:** “Apartamento disponible” son unos 4 tokens. Mandar menos texto relevante = pagar menos.

Prompt Prompt

**Definición técnica:** Instrucciones y contenido que se envían al modelo en cada llamada.

💡 En palabras simples

Es el “mensaje completo” que recibe el modelo: la instrucción, la pregunta y los fragmentos encontrados.

**Ejemplo:** “Responde solo con estos documentos. Si no está, di que no sabes. Pregunta: … Documentos: …”.

Fine-tuning Ajuste fino

**Definición técnica:** Reentrenar un modelo existente con ejemplos propios para modificar su comportamiento.

💡 En palabras simples

Es “entrenar el hábito” del modelo (tono, formato), no darle información nueva. Para conocimiento que cambia se usa RAG.

**Ejemplo:** Fine-tuning: que siempre responda con el estilo de tu marca. RAG: que sepa los precios de este mes.

### 2.2: Preparar los documentos

Lo que se hace una vez, antes de que alguien pregunte.

Document parsing Análisis de documentos

**Definición técnica:** Extracción de texto estructurado desde formatos como PDF, Word, HTML o imágenes.

💡 En palabras simples

Es “sacar el texto bien leído” de cada archivo, respetando columnas, tablas y títulos.

**Ejemplo:** Un PDF a dos columnas leído de lado a lado mezcla frases; leído columna por columna, cada frase queda completa.

OCR Optical Character Recognition

**Definición técnica:** Reconocimiento óptico de caracteres en imágenes o documentos escaneados.

💡 En palabras simples

Es “leer una foto”: convierte un documento escaneado en texto que el computador puede buscar.

Layout Diseño de página

**Definición técnica:** Estructura visual del documento: columnas, encabezados, tablas, pies de página.

💡 En palabras simples

Es el “orden visual” de la página. Si el sistema no lo entiende, lee el texto en el orden equivocado.

Chunk / Chunking Fragmento / fragmentación

**Definición técnica:** División de un documento en segmentos de tamaño controlado para indexar y recuperar.

💡 En palabras simples

Es “cortar el documento en fichas” pequeñas para poder entregar solo la ficha útil.

**Ejemplo:** Un contrato de 40 páginas se corta en 120 fichas de medio párrafo a un párrafo cada una.

Solapamiento Overlap

**Definición técnica:** Porción de texto que se repite entre dos chunks consecutivos.

💡 En palabras simples

Cada ficha repite el final de la anterior, para que ninguna idea quede partida por la mitad.

**Ejemplo:** Ficha 1 termina en “…el plazo es de 30 días”; la ficha 2 empieza con esa misma frase y sigue “…contados desde la firma”.

Metadata Metadatos

**Definición técnica:** Datos descriptivos asociados a cada chunk: documento, página, sección, fecha, permisos.

💡 En palabras simples

Es la “etiqueta” de cada ficha: de dónde salió. Gracias a ella se puede citar la fuente.

Embedding Vector de significado

**Definición técnica:** Representación numérica de un texto en un espacio vectorial donde la cercanía refleja similitud semántica.

💡 En palabras simples

Es convertir el significado de un texto en “coordenadas”. Textos que significan lo mismo quedan cerca, aunque usen palabras distintas.

**Ejemplo:** “Dar de baja el servicio” y “cancelar mi plan” quedan muy cerca en el mapa; “receta de arepas” queda lejísimos.

Base de datos vectorial Vector database

**Definición técnica:** Base de datos optimizada para guardar embeddings y buscar los más cercanos rápidamente.

💡 En palabras simples

Es el “archivador” donde se guardan las fichas con sus coordenadas, listo para encontrar las más parecidas en milisegundos.

**Ejemplo:** Supabase con pgvector, Pinecone o Qdrant guardan 1 millón de fichas y encuentran las 5 más cercanas al instante.

Indexación Indexing

**Definición técnica:** Proceso completo de parsear, fragmentar, vectorizar y almacenar los documentos.

💡 En palabras simples

Es “organizar la biblioteca” antes de abrirla al público.

**Ejemplo:** Cada noche se reindexan los contratos nuevos para que el asistente los conozca al día siguiente.

### 2.3: Buscar la información

Lo que pasa cada vez que alguien hace una pregunta.

Query Consulta

**Definición técnica:** La pregunta o texto de búsqueda que se usa para recuperar información.

💡 En palabras simples

Es simplemente “la pregunta” que se usa para buscar.

**Ejemplo:** “¿Cuándo me entregan el apartamento?”.

Query rewriting Reescritura de consulta

**Definición técnica:** Transformación de la consulta original en una versión optimizada para la recuperación.

💡 En palabras simples

Es “traducir la pregunta” del lenguaje del usuario al lenguaje de los documentos, antes de buscar.

Multi-query Consultas múltiples

**Definición técnica:** Generar varias reformulaciones de la consulta y combinar sus resultados.

💡 En palabras simples

Preguntar “de varias formas” a la vez para no depender de una sola redacción.

**Ejemplo:** “garantía” → “plazo de garantía”, “cobertura postventa”, “reclamos por defectos”.

HyDE Hypothetical Document Embeddings

**Definición técnica:** Generar una respuesta hipotética y usar su embedding para buscar documentos similares.

💡 En palabras simples

El modelo “imagina cómo se vería la respuesta” y busca textos que se parezcan a esa respuesta imaginada.

**Ejemplo:** Para “¿qué pasa si pago tarde?” imagina “Se cobrará un interés de mora…” y encuentra la cláusula real de mora.

Descomposición Query decomposition

**Definición técnica:** Dividir una consulta compleja en subconsultas independientes.

💡 En palabras simples

Partir una pregunta grande en preguntas pequeñas y buscar cada una.

Vector search Búsqueda vectorial / semántica

**Definición técnica:** Recuperación de los embeddings más cercanos al embedding de la consulta.

💡 En palabras simples

Buscar “por significado”: encuentra fichas que dicen lo mismo aunque usen otras palabras.

**Ejemplo:** Preguntas “¿puedo devolver el inmueble?” y encuentra la cláusula de “desistimiento”.

Similitud coseno Cosine similarity

**Definición técnica:** Medida del ángulo entre dos vectores; cuanto más pequeño, más similares.

💡 En palabras simples

Es la “regla” que mide qué tan parecidas son dos ideas: si apuntan en la misma dirección, se parecen.

**Ejemplo:** Pregunta y ficha con similitud 0,92 se parecen mucho; con 0,30, casi nada.

Top-k Top-k

**Definición técnica:** Los k resultados con mayor puntuación de similitud.

💡 En palabras simples

Es “quedarse con los mejores k”: los 5 o 10 fragmentos más parecidos.

**Ejemplo:** Top-5 = el sistema trae las 5 fichas más cercanas a la pregunta.

Búsqueda léxica / BM25 Keyword search

**Definición técnica:** Recuperación basada en coincidencia de términos, ponderada por frecuencia (BM25).

💡 En palabras simples

Buscar “por palabras exactas”, como Ctrl+F pero inteligente.

Full-text search / tsvector Búsqueda de texto completo

**Definición técnica:** Índice de palabras de PostgreSQL que permite búsquedas léxicas rápidas.

💡 En palabras simples

Es la forma en que Postgres/Supabase hace la búsqueda por palabras exactas.

Hybrid search Búsqueda híbrida

**Definición técnica:** Combinación de búsqueda vectorial y léxica con fusión de resultados.

💡 En palabras simples

Usar “las dos búsquedas a la vez”: la de significado y la de palabras exactas.

RRF Reciprocal Rank Fusion

**Definición técnica:** Método que combina rankings sumando 1/(k + posición) de cada resultado en cada lista.

💡 En palabras simples

Es la “fórmula para mezclar dos listas”: premia lo que aparece arriba en ambas.

**Ejemplo:** Un documento 1.º en palabras y 3.º en significado le gana a uno que solo aparece 2.º en una lista.

### 2.4: Mejorar la calidad

Lo que evita respuestas malas o inventadas.

Reranking Reordenamiento

**Definición técnica:** Segunda etapa que reordena los candidatos con un modelo más preciso.

💡 En palabras simples

Es un “segundo filtro”: de 50 fichas encontradas rápido, un experto lee cada una y deja arriba las 5 que de verdad responden.

Cross-encoder Codificador cruzado

**Definición técnica:** Modelo que procesa pregunta y documento juntos para asignar una puntuación de relevancia.

💡 En palabras simples

Es el “lector cuidadoso” que hace el reranking: lee la pregunta y la ficha juntas, no por separado.

**Ejemplo:** Cohere Rerank lee “¿por qué rechazaron mi reclamo?” + cada ficha y le pone una nota de 0 a 1.

LLM como juez LLM-as-a-judge

**Definición técnica:** Uso de un modelo de lenguaje para evaluar la calidad de resultados o respuestas.

💡 En palabras simples

Pedirle a un modelo que “califique” como lo haría un revisor humano.

**Ejemplo:** “¿Esta ficha responde la pregunta? Responde sí o no y por qué.”

Refusal Rechazo

**Definición técnica:** Comportamiento de abstenerse de responder cuando la evidencia es insuficiente.

💡 En palabras simples

Saber decir “no lo sé”, o “eso no está en tus documentos”, en lugar de inventar.

Umbral de relevancia Threshold

**Definición técnica:** Puntuación mínima que debe superar la evidencia para usarse en la respuesta.

💡 En palabras simples

Es la “nota mínima para aprobar”: si ninguna ficha la alcanza, no se responde.

**Ejemplo:** Umbral 0,5: si la mejor ficha sacó 0,31, se activa el refusal.

Grounding / fidelidad Faithfulness

**Definición técnica:** Grado en que cada afirmación de la respuesta está respaldada por las fuentes.

💡 En palabras simples

Que todo lo que diga la respuesta “tenga de dónde agarrarse” en los documentos.

Escalamiento Escalation / human handoff

**Definición técnica:** Transferencia de la consulta a una persona o sistema de tickets.

💡 En palabras simples

Cuando el asistente no puede, “pasa el caso” a un humano.

**Ejemplo:** Se crea un ticket en Zoho CRM con la conversación y un asesor responde.

### 2.5: Arquitectura y operación

Términos que aparecen en los tipos de RAG y en las herramientas.

Pipeline Flujo

**Definición técnica:** Secuencia ordenada de pasos de procesamiento.

💡 En palabras simples

Es la “línea de producción”: cada paso recibe algo del anterior y lo entrega al siguiente.

**Ejemplo:** Pregunta → reescritura → búsqueda → reranking → respuesta.

Agente Agent

**Definición técnica:** Sistema donde un LLM decide qué pasos y herramientas usar para cumplir un objetivo.

💡 En palabras simples

Un asistente que “decide por sí mismo” qué consultar y qué hacer, en vez de seguir un camino fijo.

Tool use Uso de herramientas

**Definición técnica:** Capacidad del modelo de invocar funciones externas (APIs, bases de datos, búsquedas).

💡 En palabras simples

Las “manos” del modelo: le permiten consultar o actuar en otros sistemas.

MCP Model Context Protocol

**Definición técnica:** Estándar abierto para conectar modelos con herramientas y fuentes de datos.

💡 En palabras simples

Es un “enchufe universal” para conectar el asistente con Gmail, CRM, bases de datos, etc.

**Ejemplo:** Con un servidor MCP de Supabase, el agente consulta tus tablas sin integración a medida.

Enrutador Router

**Definición técnica:** Componente que clasifica la consulta y la dirige al flujo adecuado.

💡 En palabras simples

Es el “recepcionista” que decide a qué ventanilla mandar cada pregunta.

**Ejemplo:** “Hola” → respuesta directa. “¿Cuánto vendimos?” → SQL RAG. “¿Qué dice el contrato?” → documentos.

Caché semántica Semantic cache

**Definición técnica:** Almacenamiento de respuestas previas reutilizables para consultas con significado equivalente.

💡 En palabras simples

“Recordar respuestas ya dadas” para no volver a calcularlas.

**Ejemplo:** “¿Horario de la sala de ventas?” y “¿A qué hora abren?” reciben la misma respuesta guardada, gratis e instantánea.

Grafo de conocimiento Knowledge graph

**Definición técnica:** Estructura de nodos (entidades) y aristas (relaciones).

💡 En palabras simples

Un “mapa de conexiones”: quién se relaciona con quién y cómo.

Entidad Entity

**Definición técnica:** Objeto identificable del dominio: persona, empresa, proyecto, documento.

💡 En palabras simples

Cada “cosa con nombre” del negocio.

Multi-salto Multi-hop

**Definición técnica:** Razonamiento que requiere encadenar varias relaciones para llegar a la respuesta.

💡 En palabras simples

Preguntas que exigen “saltar” de un dato a otro varias veces.

**Ejemplo:** ¿Qué clientes compraron en proyectos cuyo proveedor tuvo retrasos? → cliente → proyecto → proveedor → retraso.

Text-to-SQL Texto a SQL

**Definición técnica:** Traducción automática de lenguaje natural a consultas SQL.

💡 En palabras simples

Convertir una pregunta normal en una “orden para la base de datos”.

**Ejemplo:** “Ventas de octubre por proyecto” → SELECT proyecto, SUM(valor) FROM ventas WHERE mes = 10 GROUP BY proyecto.

Esquema Schema

**Definición técnica:** Definición de tablas, columnas y relaciones de una base de datos.

💡 En palabras simples

Es el “plano” de la base de datos: qué tablas hay y qué guarda cada una.

**Ejemplo:** Tabla ventas (fecha, proyecto, valor) y tabla clientes (nombre, teléfono).

Latencia Latency

**Definición técnica:** Tiempo transcurrido entre la pregunta y la respuesta.

💡 En palabras simples

Lo que “tarda en responder”.

**Ejemplo:** Un RAG básico tarda 1 segundo; uno agéntico con varias búsquedas puede tardar 10.

Framework Orquestación

**Definición técnica:** Librería que conecta y coordina los componentes del sistema.

💡 En palabras simples

La “caja de herramientas” que ahorra escribir todo desde cero.

**Ejemplo:** LangChain, LlamaIndex o LangGraph conectan parser, base vectorial, reranker y LLM.

Evaluación / observabilidad Evals / tracing

**Definición técnica:** Medición sistemática de calidad y registro de cada paso del sistema.

💡 En palabras simples

“Medir y vigilar”: saber qué tan bien responde y ver por dentro qué hizo en cada pregunta.

**Ejemplo:** Ragas puntúa la fidelidad de 100 respuestas de prueba; Langfuse muestra qué fichas usó cada respuesta.

## 3. Tipos de RAG por nivel de madurez

Son etapas de evolución del mismo sistema. Normalmente se empieza en el básico y se avanza a medida que el proyecto lo exige.

| Nivel | Complejidad | Tiempo estimado | Costo | Efectividad | Ideal para |
|---|---|---|---|---|---|
| **Básico** | Baja | Horas a días | Bajo | 4/10 | Prototipos y demos |
| **Avanzado** | Media | 1 a 4 semanas | Medio | 8/10 | Producción con clientes |
| **Modular** | Alta | 1 a 3 meses | Alto | 9/10 | Plataformas multi-fuente o multi-cliente |

Tiempos y costos son referencias orientativas; dependen del volumen y la calidad de los datos.

### 3.1: RAG básico (naive)

💡 En palabras simples

Buscar las fichas más parecidas y responder con ellas, sin revisar nada más. Rápido de hacer, pero se equivoca seguido.

Efectividad

4/10

Funciona en demos, pero falla seguido en casos reales.

Qué es

La versión más simple: se indexan fragmentos con embeddings, la pregunta busca los más parecidos (top-k) y el LLM responde con ellos. Sin mejoras antes ni después de la búsqueda.

Para qué sirve

Validar rápido si una idea funciona y mostrar valor temprano.

Cuándo utilizarlo

- Prototipos y pruebas de concepto.
- Pocos documentos, limpios y del mismo tipo.
- Preguntas simples y de uso interno, sin riesgo.

Por qué utilizarlo

Se construye en horas, es barato y fácil de entender. Además sirve como **línea base** para medir cuánto mejora cada técnica que agregues después.

Cuándo sí o sí

Como primer paso de cualquier proyecto: para una prueba de concepto con un cliente o para tener una línea base de comparación.

Cuándo NO utilizarlo

- Producción con clientes reales.
- Documentos con códigos, IDs o números exactos.
- PDFs complejos (tablas, columnas, escaneos).
- Sectores regulados o donde un error cuesta dinero.

Herramientas

PyMuPDF pdfplumber OpenAI embeddings Chroma pgvector LangChain LlamaIndex Claude GPT

### 3.2: RAG avanzado

💡 En palabras simples

El básico con controles de calidad antes y después de buscar: entiende mejor la pregunta, busca de dos formas, revisa lo encontrado y sabe decir “no lo sé”.

**Ejemplo:** La misma pregunta: la búsqueda por palabras encuentra la póliza exacta y el reranker deja arriba la sección correcta.

Efectividad

8/10

El punto de partida recomendado para producción.

Qué es

El básico más mejoras **antes de buscar** (parsing de calidad, chunking por estructura, query rewriting) y **después de buscar** (hybrid search, reranking, refusal y citas de fuente).

Para qué sirve

Tener un sistema confiable en producción.

Cuándo utilizarlo

- Cualquier sistema que usen clientes o empleados a diario.
- Documentos variados y con formatos complejos.
- Cuando hay códigos, referencias o nombres exactos.

Por qué utilizarlo

Mejora mucho la precisión, reduce alucinaciones y da trazabilidad. Es la mejor relación costo-beneficio del mercado: la mayoría de los RAG en producción viven en este nivel.

Cuándo sí o sí

Cuando la respuesta la ve un cliente, o afecta dinero, contratos o decisiones. También cuando los usuarios buscan por identificadores (pólizas, matrículas, órdenes de compra).

Cuándo NO utilizarlo

- Demos de un solo día.
- Datos 100% estructurados en tablas (mejor SQL RAG).
- Cuando todo el contenido cabe en el contexto del modelo (pocas páginas): mejor pasarlo completo.

Herramientas

LlamaParse Unstructured Docling Voyage Cohere Embed OpenAI embeddings Supabase pgvector + tsvector Qdrant Weaviate Cohere Rerank bge-reranker LlamaIndex LangChain Claude Ragas Langfuse

Riesgos que hay que cubrir en producción NUEVO v1.4

- **Documentos que se contradicen.** Que exista solo la versión vigente de cada documento no basta: dos documentos distintos pueden decir cosas opuestas. Hay que detectarlo, que un dueño decida cuál manda y que el asistente avise si la contradicción sigue. *Ejemplo: el manual de ventas dice “separación del 10%” y la política comercial dice “15%”.* Dashboard #8a

### 3.3: RAG modular

💡 En palabras simples

Un sistema armado como piezas de Lego: cada pieza (buscador, reranker, memoria) se puede cambiar o reutilizar sin desarmar todo.

**Ejemplo:** Usas el mismo módulo de búsqueda para el asistente de contratos de un cliente y el de manuales de otro.

Efectividad

9/10

Máxima flexibilidad, a cambio de más tiempo y mantenimiento.

Qué es

Una arquitectura de módulos intercambiables (enrutador, varios buscadores, rerankers, memoria, verificadores) que se combinan en flujos distintos según el tipo de pregunta.

Para qué sirve

Construir plataformas que crecen, se mantienen y se reutilizan.

Cuándo utilizarlo

- Varias fuentes: documentos, ERP, CRM, web.
- Varios casos de uso en el mismo sistema.
- Cuando quieres poder cambiar de proveedor de modelos sin rehacer todo.

Por qué utilizarlo

Cada pieza se mejora y se mide por separado, y los módulos se reutilizan entre proyectos. Es lo que permite escalar sin que el sistema se vuelva inmanejable.

Cuándo sí o sí

Cuando construyes una base que vas a reutilizar con varios clientes, o cuando el sistema integra más de dos o tres fuentes distintas.

Cuándo NO utilizarlo

- Proyecto único y pequeño.
- Plazos cortos.
- Equipo sin capacidad para mantener una arquitectura compleja.

Herramientas

LangGraph LlamaIndex Workflows Haystack DSPy FastAPI Qdrant pgvector Cohere Rerank Claude Langfuse LangSmith DeepEval

## 4. Variantes especializadas

Cada variante resuelve un problema concreto y se monta **encima** de un RAG avanzado o modular. No compiten entre sí: se combinan según lo que pida el caso.

| Variante | Resuelve | Efectividad |
|---|---|---|
| Agéntico | Varias fuentes y preguntas de varios pasos | 9/10 |
| GraphRAG | Relaciones entre entidades | 8/10 |
| SQL RAG | Cifras y datos en tablas | 9/10 |
| Corrective RAG | Recuperación de mala calidad | 8/10 |
| Self-RAG | Respuestas sin respaldo | 7/10 |
| Adaptive RAG | Costo y latencia | 8/10 |
| Conversacional | Preguntas de seguimiento | 8/10 |
| Multimodal | Información en imágenes, planos o audio | 7/10 |

**Nuevo en v1.4:** varias variantes tienen un recuadro naranja “Riesgos que hay que cubrir en producción”. Son puntos que, si faltan, hacen fallar el sistema o crean un riesgo real. Cada uno indica su código en el Dashboard RAG.

### 4.1: RAG agéntico

💡 En palabras simples

Un asistente que piensa los pasos: decide qué consultar, en qué sistema y si necesita volver a buscar.

Efectividad

9/10

El más potente para operaciones empresariales con varias fuentes.

Qué es

Un agente con herramientas decide si necesita buscar, en qué fuente (documentos, ERP, CRM, web) y si debe repetir la búsqueda hasta tener una respuesta completa. También puede ejecutar acciones.

Para qué sirve

Resolver preguntas de varios pasos que cruzan varias fuentes.

Cuándo utilizarlo

- Cuando hay que combinar documentos con datos del ERP o CRM.
- Preguntas tipo “compara”, “investiga” o “revisa y luego…”.
- Cuando además de responder hay que actuar: crear un ticket, agendar, actualizar un registro.

Por qué utilizarlo

Una sola búsqueda no basta para preguntas compuestas. El agente planifica, consulta lo necesario y verifica antes de responder.

Cuándo sí o sí

Cuando la respuesta depende de más de una fuente, o cuando el sistema debe ejecutar acciones en otros sistemas.

Cuándo NO utilizarlo

- Preguntas simples y repetitivas: es más lento y más caro.
- Cuando se exige respuesta casi instantánea.
- Si no puedes auditar ni limitar las acciones que el agente ejecuta.

Herramientas

LangGraph Claude Agent SDK OpenAI Agents SDK CrewAI MCP Claude (tool use) pgvector APIs de ERP/CRM Langfuse

Riesgos que hay que cubrir en producción NUEVO v1.4

- **Entorno de prueba para las acciones.** Las acciones del agente se prueban en un entorno aislado, con datos de prueba, antes de tocar los sistemas reales. *Ejemplo: probar “crear factura” en un ERP de pruebas y no en el de producción.* Dashboard #6d
- **Manejo de errores y reintentos.** Las herramientas fallan (una API caída, un tiempo agotado). El agente debe reintentar o informar la falla, y nunca decir que terminó una tarea que quedó a medias. *Ejemplo: el CRM no responde; el agente reintenta dos veces y, si sigue fallando, avisa en vez de responder “listo”.* Dashboard #23c
- **No duplicar acciones al reintentar.** Si el agente repite un paso, la acción no se debe ejecutar dos veces. Técnicamente se llama idempotencia. *Ejemplo: al reintentar, no se crean dos citas ni dos facturas para el mismo cliente.* Dashboard #26c

### 4.2: GraphRAG

💡 En palabras simples

Busca siguiendo conexiones entre cosas (clientes, proyectos, proveedores), como seguir los hilos de un mapa.

**Ejemplo:** “¿Qué proyectos con retraso comparten proveedor?” → sigue proyecto → proveedor → otros proyectos.

Efectividad

8/10

Muy alto en preguntas relacionales; innecesario para búsquedas puntuales.

Qué es

Extrae entidades (clientes, proyectos, contratos, proveedores) y sus relaciones a un grafo de conocimiento. La búsqueda recorre esas conexiones y puede responder preguntas sobre todo el conjunto de documentos.

Para qué sirve

Responder preguntas relacionales y de visión global.

Cuándo utilizarlo

- Muchas entidades conectadas entre sí.
- Preguntas como “¿qué proveedores comparten los proyectos con retrasos?”.
- Preguntas globales: “¿qué cláusulas se repiten en todos los contratos?”.

Por qué utilizarlo

La búsqueda vectorial encuentra fragmentos parecidos, pero no ve relaciones de varios saltos entre entidades. El grafo sí.

Cuándo sí o sí

Cuando la pregunta exige conectar varias entidades (multi-salto) o sintetizar patrones de todo el corpus.

Cuándo NO utilizarlo

- Preguntas puntuales sobre un solo documento.
- Presupuesto ajustado: construir el grafo consume muchas llamadas al LLM.
- Datos que cambian cada hora (reconstruir el grafo es costoso).

Herramientas

Neo4j Microsoft GraphRAG LightRAG FalkorDB LlamaIndex PropertyGraph LLM para extracción Embeddings Ragas

Riesgos que hay que cubrir en producción NUEVO v1.4

- **Unir entidades duplicadas.** Una misma empresa o persona puede aparecer escrita de varias formas. Si quedan como nodos separados, el grafo pierde conexiones y las respuestas salen incompletas. Técnicamente se llama entity resolution. Dashboard #13c

### 4.3: SQL RAG (text-to-SQL)

💡 En palabras simples

Convierte la pregunta en una consulta a la base de datos, porque las cifras se calculan, no se buscan.

Efectividad

9/10

Muy alto si el esquema está documentado y las vistas son claras.

Qué es

Convierte la pregunta en una consulta SQL, la ejecuta sobre la base de datos y el LLM explica el resultado en lenguaje natural.

Para qué sirve

Consultar datos estructurados con exactitud.

Cuándo utilizarlo

- Ventas, inventario, cartera, órdenes de compra.
- Datos guardados en ERP (SAP, Siesa) o CRM (Zoho, HubSpot).
- Reportes bajo demanda en lenguaje natural.

Por qué utilizarlo

Las cifras exactas no se buscan con embeddings: SQL filtra, suma y agrupa correctamente. Un vector nunca va a sumar las ventas de octubre.

Cuándo sí o sí

En cualquier pregunta que involucre cifras, totales, fechas o filtros sobre tablas.

Cuándo NO utilizarlo

- Texto libre como contratos o manuales (usar RAG avanzado).
- Esquemas caóticos y sin documentar.
- Sin un usuario de base de datos de solo lectura: es un riesgo de seguridad.

Herramientas

PostgreSQL / Supabase Vistas de solo lectura del ERP Vanna LangChain SQL Agent LlamaIndex NLSQL Claude Registro de consultas

Riesgos que hay que cubrir en producción NUEVO v1.4

- **Capa semántica o vistas aprobadas.** En vez de consultar las tablas crudas del ERP, el asistente consulta vistas limpias, con nombres claros y reglas de negocio ya aplicadas. Es lo que más sube la exactitud en la práctica. *Ejemplo: una vista “ventas_netas_mes” que ya descuenta devoluciones, en lugar de que el modelo adivine cómo calcularlas.* Dashboard #7c
- **Cambios de esquema del ERP.** Cuando el ERP se actualiza y cambia tablas o columnas, las consultas pueden romperse en silencio y devolver cifras malas sin avisar. Hay que detectar el cambio y revalidar las consultas. Dashboard #41a

### 4.4: Corrective RAG (CRAG)

💡 En palabras simples

Revisa si lo que encontró sirve; si no, corrige la búsqueda o busca en otra fuente antes de responder.

**Ejemplo:** No encuentra la norma en tus documentos, lo detecta y la busca en la fuente oficial en la web.

Efectividad

8/10

Aporta robustez real cuando la base documental es imperfecta.

Qué es

Un evaluador califica lo recuperado como correcto, ambiguo o incorrecto. Si es malo, reescribe la búsqueda o consulta otra fuente (por ejemplo, la web) antes de responder.

Para qué sirve

Hacer el sistema robusto cuando la recuperación falla.

Cuándo utilizarlo

- Bases documentales incompletas o desactualizadas.
- Documentos de calidad irregular.
- Cuando existe una fuente de respaldo confiable.

Por qué utilizarlo

Evita responder con evidencia mala: detecta el problema y lo corrige en lugar de seguir adelante.

Cuándo sí o sí

Cuando sabes que tu base documental tiene huecos y cuentas con una fuente alternativa confiable.

Cuándo NO utilizarlo

- Corpus pequeño, limpio y completo.
- Sin ninguna fuente alternativa a la cual recurrir.
- Cuando la latencia es crítica (agrega pasos).

Herramientas

LangGraph Cohere Rerank (evaluador) LLM como juez Tavily Exa pgvector Claude

### 4.5: Self-RAG

💡 En palabras simples

El sistema se autorrevisa: antes de responder, comprueba que cada frase tenga respaldo en las fuentes.

**Ejemplo:** Escribe “la penalidad es del 2% mensual”, verifica que esa cifra esté en el contrato y solo entonces la entrega.

Efectividad

7/10

Muy fiel, pero costoso y lento; en la práctica suele implementarse como un paso de verificación.

Qué es

El modelo decide si necesita buscar y después critica su propia respuesta: ¿está respaldada por las fuentes? ¿responde la pregunta? Si no, la regenera.

Para qué sirve

Maximizar la fidelidad de las respuestas.

Cuándo utilizarlo

- Legal, salud, finanzas y seguros.
- Respuestas que se usan para tomar decisiones importantes.

Por qué utilizarlo

Reduce las afirmaciones sin sustento porque verifica cada respuesta antes de entregarla.

Cuándo sí o sí

Cuando una respuesta incorrecta puede tener consecuencias legales o económicas.

Cuándo NO utilizarlo

- Chat casual o preguntas frecuentes simples.
- Alto volumen con presupuesto bajo: multiplica las llamadas al modelo.
- Cuando se necesita velocidad.

Herramientas

LangGraph Claude (verificador) LLM como juez Ragas (faithfulness) DeepEval

### 4.6: Adaptive RAG

💡 En palabras simples

Ajusta el esfuerzo a la dificultad: preguntas fáciles se responden rápido y barato; las difíciles, con todo el proceso.

**Ejemplo:** “Hola” → respuesta directa. “Compara tres contratos” → búsqueda de varios pasos.

Efectividad

8/10

Gran ahorro de costo sin perder calidad en preguntas difíciles.

Qué es

Un clasificador mide la dificultad de cada pregunta y la envía por el camino adecuado: sin búsqueda, búsqueda simple o búsqueda de varios pasos.

Para qué sirve

Optimizar costo y tiempo de respuesta.

Cuándo utilizarlo

- Alto volumen de preguntas con dificultad mixta.
- Canales masivos como WhatsApp o web.

Por qué utilizarlo

No tiene sentido usar el pipeline más pesado para un “hola” o “¿cuál es el horario?”. Cada pregunta recibe solo el esfuerzo que necesita.

Cuándo sí o sí

Cuando el volumen es alto y el costo por consulta importa.

Cuándo NO utilizarlo

- Bajo volumen de preguntas.
- Cuando todas las preguntas son del mismo tipo.

Herramientas

Claude Haiku (enrutador) LangGraph semantic-router Redis (caché semántica) pgvector Langfuse

### 4.7: RAG conversacional

💡 En palabras simples

Recuerda la conversación para entender preguntas incompletas como “¿y eso?”.

Efectividad

8/10

Imprescindible para canales de chat.

Qué es

Usa el historial del chat para entender preguntas de seguimiento y reescribirlas antes de buscar. Mantiene memoria de la conversación.

Para qué sirve

Permitir conversaciones naturales de varias vueltas.

Cuándo utilizarlo

- Chatbots, asistentes y agentes de WhatsApp.
- Atención al cliente y ventas.

Por qué utilizarlo

Los usuarios hacen preguntas incompletas como “¿y eso cuánto cuesta?”. Sin historial, la búsqueda no sabe a qué se refiere “eso”.

Cuándo sí o sí

En cualquier interfaz de chat donde el usuario haga más de una pregunta seguida.

Cuándo NO utilizarlo

- Buscadores de una sola pregunta.
- APIs donde cada consulta es independiente.

Herramientas

LLM para query rewriting Redis / Postgres (memoria) Zep Mem0 WhatsApp Business API LangGraph pgvector

Riesgos que hay que cubrir en producción NUEVO v1.4

- **Retención y privacidad del historial.** Guardar conversaciones con datos personales tiene implicaciones legales (en Colombia, la ley de habeas data). Hay que definir cuánto tiempo se guarda, borrar a solicitud del usuario y tener su autorización. *Ejemplo: un cliente pide que borren su historial de WhatsApp con el asistente y se elimina en el plazo definido.* Dashboard #27b

### 4.8: RAG multimodal

💡 En palabras simples

Busca también en imágenes, planos, tablas visuales y audio, no solo en texto.

**Ejemplo:** “¿Dónde va la caja de inspección del piso 3?” → encuentra el plano y marca la zona.

Efectividad

7/10

Tecnología menos madura y más costosa, pero única para contenido visual.

Qué es

Indexa y busca no solo texto, sino también imágenes, planos, tablas visuales, audio y video.

Para qué sirve

Aprovechar información que no está en texto.

Cuándo utilizarlo

- Planos de construcción.
- Fotos de inmuebles.
- Facturas o documentos escaneados.
- Grabaciones de llamadas o reuniones.

Por qué utilizarlo

Mucha información clave del negocio vive en imágenes, tablas gráficas o audio, y un RAG de solo texto la ignora.

Cuándo sí o sí

Cuando la respuesta está en un plano, una imagen o una tabla que no se puede extraer bien como texto.

Cuándo NO utilizarlo

- Corpus solo de texto.
- Cuando un OCR simple ya resuelve el problema.

Herramientas

Docling LlamaParse ColPali Whisper (audio) CLIP Voyage multimodal Claude (visión) Qdrant

Riesgos que hay que cubrir en producción NUEVO v1.4

- **Datos sensibles en imágenes.** La protección de datos del texto no cubre lo que aparece en las imágenes. Caras, placas, firmas y cédulas escaneadas se deben detectar y enmascarar. *Ejemplo: una foto de obra muestra la placa de un vehículo y la cara de un trabajador; se difuminan antes de indexarla.* Dashboard #27a

## 5. Formas de mostrar las respuestas

Cómo llega la respuesta al usuario y cómo hace sus preguntas. Cada forma lleva etiquetas de color con los RAG que mejor se aplican, y la razón por la que funciona en cada uno.

**Código de colores de los RAG:**

Básico Avanzado Modular Agéntico GraphRAG SQL RAG Corrective Self-RAG Adaptive Conversacional Multimodal

**Texto** para explicar.

**Widgets** para mostrar datos.

**Botones** para guiar.

**Visor** para verificar.

### 5.1: Chat de texto

Qué es

Conversación escrita donde cada respuesta trae su fuente. Puede vivir en la web, en una app o en WhatsApp.

Ejemplo

“¿Qué dice el contrato sobre la entrega del apartamento?” → respuesta en una burbuja con la cita “Contrato, cláusula 8”.

RAG que aplican

Avanzado Conversacional Corrective Adaptive GraphRAG

Por qué funciona en cada RAG

- Avanzado: Es la salida natural del pipeline: una respuesta redactada con su cita en una burbuja.
- Conversacional: El chat guarda el historial que este RAG necesita para entender preguntas de seguimiento.
- Corrective: Se le puede añadir una etiqueta de origen (“de tus documentos” o “de la web”) para que el usuario sepa qué tan confiable es.
- Adaptive: El enrutamiento es invisible: las preguntas simples se responden al instante y las complejas muestran “analizando…”.
- GraphRAG: El texto explica en lenguaje natural la relación que el grafo encontró.

Cuándo evitarla

Cuando la respuesta son muchas cifras o una tabla grande: en párrafo se vuelve ilegible.

### 5.2: Chat con widgets

Qué es

El chat muestra, dentro de los mensajes, tarjetas, tablas, mini-gráficos o botones de acción.

RAG que aplican

Agéntico SQL RAG Conversacional Multimodal

Por qué funciona en cada RAG

- Agéntico: Las acciones del agente se presentan como tarjetas con botón de confirmar antes de ejecutarse.
- SQL RAG: Los resultados de una consulta se ven como tabla o mini-gráfico en lugar de números en un párrafo.
- Conversacional: Las tarjetas mantienen viva la conversación: el usuario toca una y sigue preguntando sobre ella.
- Multimodal: La imagen o el plano aparece directamente dentro del mensaje.

Cuándo evitarla

En canales que no soportan elementos visuales, como SMS o voz.

### 5.3: Preguntas guiadas

Qué es

En lugar de escribir libremente, el usuario elige entre botones u opciones rápidas.

Ejemplo

Bienvenida con botones: “Ver proyectos”, “Estado de mi pago”, “Hablar con un asesor”.

RAG que aplican

Conversacional Adaptive Básico Agéntico

Por qué funciona en cada RAG

- Conversacional: Los botones de seguimiento guían la conversación y evitan preguntas ambiguas.
- Adaptive: Las opciones predefinidas toman la ruta rápida y muchas se resuelven sin búsqueda pesada.
- Básico: Con preguntas acotadas, incluso un RAG simple acierta, porque desaparece la ambigüedad.
- Agéntico: El agente pide los datos que le faltan con opciones antes de ejecutar una acción.

Cuándo evitarla

Cuando las preguntas de los usuarios son muy variadas: los botones se quedan cortos y frustran.

### 5.4: Buscador con respuesta

Qué es

Una barra de búsqueda que devuelve un resumen generado arriba y la lista de documentos fuente abajo.

RAG que aplican

Avanzado Modular Corrective

Por qué funciona en cada RAG

- Avanzado: La búsqueda híbrida brilla con códigos y referencias exactas, que es justo lo que la gente teclea en una barra.
- Modular: Un solo buscador consulta varias fuentes a la vez y permite filtrar por tipo de documento.
- Corrective: Cuando la búsqueda principal es débil, muestra alternativas en vez de una respuesta pobre.

Cuándo evitarla

En atención al cliente externo: el cliente espera conversar, no buscar.

### 5.5: Copiloto lateral

Qué es

Un panel de chat dentro de la herramienta que el usuario ya usa, como el CRM o el ERP.

Ejemplo

En la ficha de un cliente del CRM: “¿Qué le prometimos en la última reunión y cuánto debe?”.

RAG que aplican

Agéntico Modular SQL RAG

Por qué funciona en cada RAG

- Agéntico: Vive junto a los datos y puede actuar sobre el registro que está abierto en pantalla.
- Modular: El mismo copiloto enruta a documentos, ERP o CRM según la pantalla y la pregunta.
- SQL RAG: Consulta los datos del registro abierto sin que el usuario salga de la aplicación.

Cuándo evitarla

Cuando el usuario final no tiene acceso a esa herramienta interna.

### 5.6: Dashboard conversacional

Qué es

El usuario pregunta en lenguaje natural y la respuesta es un KPI, un gráfico o una tabla.

Ejemplo

“¿Cuánto vendimos por proyecto este trimestre?” → gráfico de barras con botón “Ver consulta”.

RAG que aplican

SQL RAG Agéntico Adaptive

Por qué funciona en cada RAG

- SQL RAG: Las cifras exactas se entienden mejor como KPI o gráfico, y la consulta se puede auditar.
- Agéntico: Combina consultas a varias tablas o fuentes para armar un tablero completo.
- Adaptive: Las preguntas que se repiten se sirven desde caché, rápido y barato.

Cuándo evitarla

Para preguntas sobre texto libre, como contratos o manuales.

### 5.7: Visor de documento

Qué es

La respuesta aparece junto al documento original, con el fragmento usado resaltado.

Ejemplo

“¿Cuál es la penalidad por retraso?” → respuesta a la izquierda y el PDF abierto en la página 12 con el párrafo resaltado.

RAG que aplican

Self-RAG Avanzado Corrective

Por qué funciona en cada RAG

- Self-RAG: Cada afirmación verificada lleva una cita navegable: el usuario comprueba la evidencia con un toque.
- Avanzado: Usa la metadata de cada chunk (documento, página, sección) para saltar al lugar exacto.
- Corrective: Puede mostrar qué fuentes se validaron y cuáles se descartaron.

Cuándo evitarla

En celulares con pantallas pequeñas o en canales como WhatsApp.

### 5.8: Mapa de relaciones

Qué es

Un grafo interactivo que muestra las entidades y cómo se conectan.

Ejemplo

“¿Qué proveedores comparten los proyectos con retraso?” → grafo con proyectos, proveedores y las líneas que los unen.

RAG que aplican

GraphRAG Agéntico

Por qué funciona en cada RAG

- GraphRAG: El grafo ya existe por dentro; mostrarlo explica visualmente el porqué de la respuesta.
- Agéntico: Puede mostrar la ruta de fuentes y pasos que el agente recorrió para llegar a la respuesta.

Cuándo evitarla

Con usuarios no técnicos que solo quieren la respuesta directa.

### 5.9: Galería visual

Qué es

Imágenes, fotos o planos con la zona relevante marcada y la explicación al lado.

Ejemplo

“¿Dónde está la caja de inspección en el piso 3?” → plano con la zona marcada y la nota técnica.

RAG que aplican

Multimodal Conversacional

Por qué funciona en cada RAG

- Multimodal: La respuesta es en sí una imagen; mostrarla con la zona marcada es la única forma clara.
- Conversacional: Permite seguimientos naturales: “muéstrame el piso 4” o “ahora la fachada”.

Cuándo evitarla

Cuando el contenido es solo texto.

### 5.10: Voz

Qué es

El usuario habla y el asistente responde por audio, en una llamada o un asistente de voz.

Ejemplo

Un cliente llama: “¿Cuándo es mi próxima cuota?” → el asistente responde y ofrece enviar el detalle por WhatsApp.

RAG que aplican

Conversacional Adaptive Agéntico

Por qué funciona en cada RAG

- Conversacional: La voz es conversación pura: depende por completo del contexto de lo dicho antes.
- Adaptive: La voz exige respuestas casi inmediatas, y las rutas rápidas lo hacen posible.
- Agéntico: Puede ejecutar acciones simples durante la llamada, como agendar o consultar un estado.

Cuándo evitarla

En temas de alto riesgo: no se ven las citas. Si se usa, conviene enviar la fuente por mensaje después.

### 5.11: Matriz resumen

| Forma | RAG que aplican |
|---|---|
| **Chat de texto** | Avanzado Conversacional Corrective Adaptive GraphRAG |
| **Chat con widgets** | Agéntico SQL RAG Conversacional Multimodal |
| **Preguntas guiadas** | Conversacional Adaptive Básico Agéntico |
| **Buscador con respuesta** | Avanzado Modular Corrective |
| **Copiloto lateral** | Agéntico Modular SQL RAG |
| **Dashboard conversacional** | SQL RAG Agéntico Adaptive |
| **Visor de documento** | Self-RAG Avanzado Corrective |
| **Mapa de relaciones** | GraphRAG Agéntico |
| **Galería visual** | Multimodal Conversacional |
| **Voz** | Conversacional Adaptive Agéntico |

## 6. Cómo combinarlos

No se usan todos a la vez. Se construye una base sólida y se agregan variantes solo cuando un problema concreto lo justifica. La interfaz se elige según el tipo de respuesta.

| Caso de negocio | Combinación de RAG | Interfaz recomendada |
|---|---|---|
| Chatbot inmobiliario por WhatsApp | Avanzado + Conversacional + Adaptive | Preguntas guiadas + chat + tarjetas de inmueble |
| Asistente sobre ERP (SAP, Siesa) | Avanzado + Agéntico + SQL RAG | Copiloto lateral + dashboard conversacional |
| Consulta de contratos y temas legales | Avanzado + Self-RAG + GraphRAG si hay muchas relaciones | Buscador + visor de documento con citas |
| Construcción con planos y especificaciones | Avanzado + Multimodal | Galería visual + chat |
| Base documental incompleta | Avanzado + Corrective RAG | Chat con etiqueta de origen |
| Plataforma reutilizable para varios clientes | Modular + las variantes que pida cada cliente | Según cada caso |

> Regla de oro: empieza con un básico para tener línea base, pasa a avanzado para producción y agrega una variante solo cuando un problema medido lo justifique.

## 7. Fundamentos, parte uno: preparar y buscar (17–20)

Las piezas base del pipeline: desde el documento original hasta la búsqueda por significado.

### 7.1: RAG (Retrieval-Augmented Generation)

💡 En palabras simples

**Retrieval** = buscar. **Augmented** = enriquecer. **Generation** = redactar. Es decir: buscar primero la información, ponérsela al modelo en la mesa y luego dejarlo redactar la respuesta. Como un examen “a libro abierto” en vez de “de memoria”.

**Qué es:** En lugar de que el modelo responda solo con lo que recuerda de su entrenamiento, primero **busca** información en tus documentos y luego **genera** la respuesta con lo encontrado.

**Para qué sirve:** Respuestas basadas en datos reales y actuales de la empresa, con trazabilidad. Reduce alucinaciones.

**Cuándo se usa:** Cuando el modelo necesita conocimiento que no tiene: documentos internos, datos privados, información que cambia seguido.

**Por qué es importante:** Es la forma más práctica de conectar un LLM con el conocimiento de una empresa sin reentrenarlo.

**Áreas de negocio:** Seguros, legal, soporte al cliente, inmobiliario, construcción, RR.HH. y ERPs.

**Cómo se construye:** Documentos → parseo → chunking → embeddings → base vectorial → recuperación → el LLM genera la respuesta citando fuentes.

### 7.2: Document parsing (análisis de documentos)

💡 En palabras simples

Antes de buscar, hay que leer bien. Si el texto se extrae desordenado, todo lo demás falla: “basura entra, basura sale”.

**Ejemplo:** Leer un periódico saltando de una columna a otra en la misma línea produce frases sin sentido; leer columna por columna, no.

**Qué es:** Convertir documentos (PDF, Word, escaneos, tablas) en texto limpio y ordenado. Ejemplo: un PDF a dos columnas leído “de lado a lado” mezcla las columnas y rompe el texto; leído **columna por columna**, la frase sale correcta.

**Para qué sirve:** Garantizar que el texto que alimenta al sistema tenga sentido. Basura entra, basura sale.

**Cuándo se usa:** Siempre, es el primer paso. Es crítico con PDFs complejos, tablas, facturas, formularios y escaneos.

**Por qué es importante:** Es el error más subestimado en RAG. Muchos sistemas fallan porque el texto se extrajo mal desde el inicio.

**Áreas de negocio:** Facturas, contratos, informes técnicos, planos con texto, historiales médicos, extractos bancarios.

**Cómo se construye:** PyMuPDF, pdfplumber, Unstructured, LlamaParse, Azure Document Intelligence o Google Document AI; OCR (Tesseract) para escaneos; detección de layout y conversión a Markdown o texto estructurado.

### 7.3: Chunking (fragmentación)

💡 En palabras simples

Cortar el documento en fichas pequeñas, repitiendo un poco entre una y otra, para entregar solo la parte útil sin cortar ideas a la mitad.

**Ejemplo:** En vez de darle al modelo el contrato entero de 40 páginas, se le da la ficha de la cláusula de entrega, con la frase anterior incluida.

**Qué es:** Dividir documentos largos en trozos pequeños (chunks), normalmente con **solapamiento**: cada trozo comparte unas líneas con el siguiente.

**Para qué sirve:** Recuperar solo la parte relevante, en vez de documentos enteros demasiado largos e imprecisos.

**Por qué el solapamiento:** Si se corta en medio de una idea, se pierde contexto. Con solapamiento, la información del borde aparece completa en al menos un trozo.

**Cuándo se usa:** Después del parseo y antes de generar embeddings.

**Por qué es importante:** Trozos muy grandes dan búsquedas imprecisas y costosas; trozos muy pequeños pierden contexto.

**Áreas de negocio:** Todas las que usan RAG, sobre todo con contratos, normativas, manuales técnicos y políticas.

**Cómo se construye:** Por tamaño fijo (ej. 500 tokens con 50–100 de solapamiento), por párrafos o secciones, por estructura (títulos) o semántico. Librerías: LangChain (`RecursiveCharacterTextSplitter`), LlamaIndex. Se guarda metadata (documento, página, sección) en cada chunk para citar la fuente.

### 7.4: Vector search (búsqueda vectorial)

💡 En palabras simples

Cada ficha y la pregunta se convierten en coordenadas de significado. Se buscan las fichas más cercanas a la pregunta. Pero ojo: “más cercano” significa “más parecido”, no necesariamente “correcto”.

**Ejemplo:** Preguntas por tu reclamo y aparecen primero reclamos de otras personas, porque hablan de lo mismo. Por eso existen los pasos de la parte dos.

**Qué es:** Buscar por **significado**, no por palabras exactas. Cada chunk y la pregunta se convierten en vectores (embeddings); los que apuntan en direcciones parecidas tienen significado parecido.

> Lección clave: el fragmento más cercano no siempre es el correcto.

**Para qué sirve:** Encontrar contenido relevante aunque use palabras distintas (“cancelar” vs. “dar de baja”).

**Cuándo se usa:** En la recuperación de cualquier RAG, búsqueda semántica, recomendaciones y detección de duplicados.

**Por qué es importante:** Es el motor de recuperación, pero cercanía semántica no equivale a respuesta correcta.

**Áreas de negocio:** Búsqueda interna de conocimiento, e-commerce, inmobiliario (propiedades parecidas), soporte, legal.

**Cómo se construye:** Modelo de embeddings (OpenAI, Cohere, Voyage u open source) → base vectorial (pgvector en Supabase, Pinecone, Qdrant, Weaviate, Chroma) → similitud coseno y top-k resultados.

## 8. Fundamentos, parte dos: mejorar la precisión (21–24)

Técnicas que corrigen las limitaciones de la búsqueda vectorial y hacen el sistema confiable.

### 8.1: Hybrid search (búsqueda híbrida)

💡 En palabras simples

Combina dos buscadores: uno que entiende el significado y otro que encuentra palabras exactas. Cada uno cubre lo que el otro hace mal.

**Qué es:** Combinar búsqueda **por significado** (vectorial) y **por palabras clave** (léxica, tipo BM25).

**Para qué sirve:** Funcionar bien tanto con preguntas en lenguaje natural como con datos exactos: códigos, pólizas, referencias, NITs, nombres propios.

**Cuándo se usa:** Casi siempre en producción; indispensable con identificadores, siglas y términos técnicos.

**Por qué es importante:** Los embeddings son malos con códigos: dos códigos casi iguales les parecen lo mismo, pero para el negocio son cosas distintas.

**Áreas de negocio:** Seguros, ERPs como SAP o Siesa (materiales, órdenes de compra), inmobiliario (matrículas), construcción (insumos, normas como NSR-10), legal (artículos, radicados).

**Cómo se construye:** Ambas búsquedas en paralelo y fusión con **RRF (Reciprocal Rank Fusion)**. En Supabase: pgvector para lo semántico y `tsvector` para palabras clave. Weaviate, Qdrant, Elasticsearch y Pinecone lo traen integrado.

### 8.2: Reranking (reordenamiento)

💡 En palabras simples

Primero se busca rápido y amplio (50 fichas); después un lector cuidadoso ordena esas 50 y deja arriba las que de verdad responden.

**Ejemplo:** Como un reclutador: primero filtra 50 hojas de vida por palabras clave y después las lee con calma para elegir las 5 mejores.

**Qué es:** Una segunda pasada que reordena los resultados según qué tan bien responden la pregunta.

**Para qué sirve:** La primera búsqueda es rápida pero imprecisa; el reranker es más lento pero mucho más preciso.

**Cuándo se usa:** Entre la búsqueda inicial y el LLM. Patrón típico: traer top 50, reordenar y quedarse con top 5.

**Por qué es importante:** Gran mejora de calidad con poco esfuerzo; el LLM recibe menos texto y más relevante, lo que baja costo y errores.

**Áreas de negocio:** Legal, salud, finanzas, soporte técnico, contratos inmobiliarios.

**Cómo se construye:** Modelos **cross-encoder** que leen pregunta y fragmento juntos: Cohere Rerank, Voyage Rerank, Jina Reranker o `bge-reranker`. También un LLM como juez, más costoso.

### 8.3: Query rewriting (reescritura de consultas)

💡 En palabras simples

Antes de buscar, se “traduce” la pregunta del usuario al lenguaje de los documentos y se completa con el contexto de la conversación.

**Qué es:** Transformar la pregunta del usuario en una mejor versión para buscar. Ejemplo: “¿Por qué se rechazó mi reclamo?” pasa a “La póliza venció antes del incidente: ¿el reclamo es pagable?”, y el primer resultado es la cláusula correcta.

**Para qué sirve:** Traducir preguntas vagas o coloquiales al lenguaje de los documentos.

**Cuándo se usa:**

- Preguntas ambiguas o muy cortas.
- Conversaciones con contexto previo (“¿y eso cuánto cuesta?”).
- Vocabulario distinto entre usuario y documentos.

**Por qué es importante:** Si la pregunta es mala, la búsqueda falla aunque el resto del pipeline sea bueno.

**Áreas de negocio:** Chatbots de atención, agentes de WhatsApp, asistentes internos, soporte técnico.

**Cómo se construye:** Un LLM pequeño reescribe la consulta con el historial. Técnicas:

- **Multi-query:** 3–5 versiones de la pregunta.
- **HyDE:** generar una respuesta hipotética y buscar fragmentos parecidos.
- **Descomposición:** dividir en subpreguntas.

### 8.4: Refusal (rechazo / “no lo sé”)

💡 En palabras simples

Si las fichas encontradas no alcanzan la nota mínima, el sistema reconoce que no sabe en vez de inventar.

**Ejemplo:** Un buen asesor dice “déjame confirmarlo” en lugar de inventar una cobertura; el asistente hace lo mismo y escala a un humano.

**Qué es:** Que el sistema diga “eso no está en tus documentos” en lugar de inventar.

**Para qué sirve:** Evitar alucinaciones. Una respuesta inventada con tono seguro es peor que no responder.

**Cuándo se usa:** Siempre, como salvaguarda final, cuando la evidencia no alcanza.

**Por qué es importante:** Hace confiable al sistema. En sectores regulados, inventar puede causar demandas, pérdidas o clientes engañados.

**Áreas de negocio:** Todas; crítico en seguros, salud, legal, banca e inmobiliario (contratos, pagos, subsidios).

**Cómo se construye:**

- **Umbral de relevancia:** si el puntaje es bajo, no se responde.
- **Instrucción en el prompt:** responder solo con el contexto.
- **Verificación:** revisar que cada afirmación tenga fuente.
- **Escalamiento:** derivar a un humano o crear un ticket en el CRM.

## 9. El pipeline completo

1. **Preparación (una vez):** documentos → document parsing → chunking → embeddings → base vectorial + índice de palabras clave.
2. **Pregunta del usuario** → query rewriting.
3. **Hybrid search** sobre los chunks.
4. **Reranking** de los resultados.
5. **¿Evidencia suficiente?** Si no, refusal (y escalamiento). Si sí, el LLM responde citando la fuente (RAG).

💡 La lógica en una frase

La lógica completa es una cadena: **preparar bien** (leer, cortar, archivar) → **entender la pregunta** → **buscar de dos formas** → **filtrar lo mejor** → **responder con fuente o decir “no lo sé”**. Si un eslabón falla, la respuesta falla.

**Ejemplo:** Si el parsing mezcla columnas, ni el mejor reranker puede salvar la respuesta, porque la ficha correcta nunca existió bien escrita.

## 10. Resumen rápido

**Tipos de RAG**

| Tipo | Idea clave | Efectividad |
|---|---|---|
| Básico | Prototipo y línea base | 4/10 |
| Avanzado | Estándar de producción | 8/10 |
| Modular | Plataforma escalable | 9/10 |
| Agéntico | Varias fuentes y acciones | 9/10 |
| GraphRAG | Relaciones entre entidades | 8/10 |
| SQL RAG | Cifras exactas en tablas | 9/10 |
| Corrective RAG | Corrige búsquedas malas | 8/10 |
| Self-RAG | Se verifica a sí mismo | 7/10 |
| Adaptive RAG | Esfuerzo según dificultad | 8/10 |
| Conversacional | Entiende el seguimiento | 8/10 |
| Multimodal | Imágenes, planos y audio | 7/10 |

**Fundamentos**

| # | Concepto | Idea clave |
|---|---|---|
| 17 | RAG | Respuesta + su fuente |
| 18 | Document parsing | Leer bien el documento (columnas, tablas) |
| 19 | Chunking | Trozos con solapamiento |
| 20 | Vector search | Buscar por significado; lo más cercano no siempre es lo correcto |
| 21 | Hybrid search | Significado + palabras clave; IDs exactos primero |
| 22 | Reranking | La mejor evidencia sube |
| 23 | Query rewriting | Mejorar la pregunta antes de buscar |
| 24 | Refusal | Decir “no lo sé” en vez de inventar |

RAC · Versión 1.4 · 2026-12-03
