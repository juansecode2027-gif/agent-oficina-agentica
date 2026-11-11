# RAG de punta a punta: teoría

> Versión de **solo teoría** del artefacto «RAG de punta a punta · Con Frameworks (LangChain + LangSmith)», v1.0 del 8 de noviembre de 2026 (https://claude.ai/artifact/FWbpj8mc158dD91ogUXJoG). Se quitaron los datos del ejemplo (una constructora ficticia, sus documentos, la pregunta y los valores de las métricas) y el código, para que ningún agente mezcle ese contexto con el de este proyecto o el de un repositorio que se analice. El artefacto sigue en el enlace para verlo funcionando, con su espacio de embeddings en 3D.
> Los nombres de herramientas son los del artefacto (LangChain, LangSmith, Chroma, FastAPI). Las APIs de LangChain cambian rápido: confirma los imports en la documentación vigente antes de usarlos.
> **Cuándo se usa:** solo si la decisión de RAG de un proceso es «sí» (`decision-rag.md`). Esta guía explica cómo se construye; no decide si hace falta.

## La idea en una frase

RAG (*retrieval-augmented generation*): antes de responder, el sistema **busca** los fragmentos de texto más relevantes en una biblioteca propia y se los entrega al modelo junto con la pregunta, para que responda **apoyado en ellos** y pueda citarlos. El modelo no responde de memoria.

## Las tres fases

| Fase | Cuándo ocurre | Pasos |
|---|---|---|
| 1 · Indexing (preparar la biblioteca) | Una vez, y otra vez solo cuando cambian los documentos | 1 a 5 |
| 2 · Consulta y streaming (responder) | En cada pregunta | 6 a 12 |
| 3 · Operar (observar y mejorar) | Siempre | 13 y 14 |

## Los 14 pasos

Para cada paso: qué es en términos técnicos, qué es en palabras simples, qué pasa si falta y con qué herramienta se hace.

### Fase 1 · Indexing

**1. Preparar el entorno**
- Técnico: entorno virtual, dependencias y claves de API como variables de entorno; se activa el *tracing* de la plataforma de trazas.
- Simple: armar el taller con las herramientas justas y guardar la llave en un cajón, no pegada al código.
- Si falta: los paquetes chocan entre proyectos y la clave puede terminar publicada.
- Herramientas: Python, LangChain, LangSmith.

**2. Cargar los documentos**
- Técnico: *document loading*. Leer la fuente (web, PDF, base de datos), quitar HTML y menús, y guardar el texto plano con sus metadatos (fuente, título).
- Simple: traer los libros a la mesa y quedarse solo con las páginas escritas, anotando de qué libro viene cada una.
- Si falta: no hay RAG. Si se carga texto sucio, la basura aparece luego como «contexto».
- Herramientas: cargadores de LangChain (web, PDF).

**3. Dividir en chunks**
- Técnico: *chunking*. Partir cada documento en fragmentos de tamaño fijo (`chunk_size`) con solapamiento (`chunk_overlap`), conservando los metadatos.
- Simple: cortar los libros en fichas del tamaño de un párrafo; cada ficha repite un poco de la anterior para no partir una idea.
- Si falta o está mal: trozos enormes llenan el contexto de relleno; trozos diminutos pierden el sentido.
- Herramientas: `RecursiveCharacterTextSplitter`.

**4. Convertir en embeddings**
- Técnico: cada chunk se transforma en un vector (lista de números) que representa su significado. Vectores cercanos significan significados parecidos. Los embeddings reales tienen cientos o miles de dimensiones.
- Simple: a cada ficha se le asignan coordenadas en un mapa de significados; las que hablan de lo mismo quedan vecinas.
- Si falta: solo se puede buscar por palabras exactas; «falla» no encontraría «defecto» ni «daño».
- Herramientas: un modelo de embeddings (el artefacto usa `text-embedding-3-small`).

**5. Guardar en el vector store**
- Técnico: indexación. Se guardan vector, texto y metadatos en una base vectorial que permite búsqueda de vecinos más cercanos (*nearest neighbors*).
- Simple: guardar cada ficha con sus coordenadas en un archivador, para encontrarla en milisegundos sin recalcular.
- Si falta: habría que recalcular todos los embeddings en cada pregunta (lento y caro); sin guardar la fuente no se puede citar.
- Herramientas: Chroma para empezar; intercambiable por pgvector, Pinecone o Qdrant.

### Fase 2 · Consulta y streaming

**6. El usuario hace una pregunta**
- Técnico: la interfaz (chat web, mensajería, CRM) envía la pregunta por HTTP a la API, que ejecuta el flujo.
- Simple: alguien escribe su duda y el mensaje viaja al servidor, que hace todo el trabajo.
- Si falta: el RAG solo funciona dentro de un cuaderno y nadie más lo puede usar.
- Herramientas: FastAPI en el backend; la interfaz es la que use el proyecto.

**7. Convertir la pregunta en vector**
- Técnico: *query embedding*. La pregunta se vectoriza con el **mismo modelo** de embeddings del paso 4.
- Simple: ponerle coordenadas a la pregunta en el mismo mapa que las fichas.
- Si falta o es otro modelo: no se puede comparar; las coordenadas no coinciden.
- Herramientas: ocurre automáticamente dentro del *retriever*.

**8. Recuperar los top-k (retrieval)**
- Técnico: búsqueda por similitud de coseno de los *k* chunks más cercanos.
- Simple: mirar el mapa y sacar las k fichas más cercanas a la pregunta.
- Si falta o está mal calibrado: sin retrieval el modelo responde de memoria e inventa; con *k* bajo falta información; con *k* alto entra ruido. Un chunk puede parecerse al tema sin responder la pregunta.
- Herramientas: `vectorstore.as_retriever(k=…)`.

**9. Reordenar y filtrar (reranking), opcional**
- Técnico: un *reranker* (modelo *cross-encoder*) lee pregunta y chunk juntos, puntúa la relevancia real, reordena y descarta lo que queda bajo un umbral.
- Simple: un segundo revisor más cuidadoso lee las fichas con la pregunta al lado y se queda solo con las que responden.
- Si falta: pasa ruido al modelo: más tokens, más costo y respuestas que mezclan temas. Mejora mucho la precisión.
- Herramientas: `ContextualCompressionRetriever` con un reranker; usar uno multilingüe si los textos están en español.

**10. Armar el prompt (augmentation)**
- Técnico: se rellena una plantilla con una instrucción de sistema fija, los chunks recuperados con su fuente y la pregunta. Esto ancla la respuesta (*grounding*).
- Simple: escribirle al modelo una nota: «aquí tienes unas páginas; responde solo con ellas y, si no está, di que no sabes».
- Si falta: el modelo mezcla el contexto con lo que «cree saber» y puede inventar con seguridad.
- Herramientas: `ChatPromptTemplate`. Parte fija: la plantilla; partes variables: contexto y pregunta.

**11. Generar con streaming**
- Técnico: el modelo genera token a token; con streaming cada token se envía al instante desde la API al navegador por SSE (*Server-Sent Events*). Métricas clave: TTFT (tiempo al primer token) y tokens por segundo.
- Simple: en vez de esperar el texto completo, la respuesta aparece palabra por palabra.
- Si falta: funciona igual, pero el usuario ve una pantalla vacía unos segundos y siente que el sistema está caído.
- Herramientas: `chain.stream()` y `StreamingResponse` de FastAPI.

**12. Mostrar la respuesta con citas**
- Técnico: el frontend lee el stream, pinta los tokens y al final muestra las citas a partir de los metadatos de los chunks usados.
- Simple: el chat termina y muestra de qué documento salió cada dato, para que la persona pueda verificar.
- Si falta: el usuario no puede verificar nada ni saber si es inventado. Por eso hay que guardar la fuente de cada chunk (paso 5).
- Herramientas: lectura del stream en el navegador (`fetch` y `ReadableStream`) o el componente de chat que use el proyecto.

### Fase 3 · Operar

**13. Registrar la traza (tracing)**
- Técnico: cada consulta genera una traza con spans anidados (embedding, búsqueda, reranking, LLM), cada uno con entradas, salidas, latencia, tokens y costo.
- Simple: una ficha de bitácora por pregunta, con cada paso y cuánto tardó, para saber dónde se rompió algo.
- Si falta: se trabaja a ciegas; no se sabe si falló la búsqueda o el modelo.
- Herramientas: LangSmith (automático con las variables del paso 1) o Langfuse. En este proyecto las trazas siguen la decisión A37 (JSONL siempre encendido, SQLite como índice).

**14. Evaluar y cerrar el ciclo**
- Técnico: evaluación *offline* con un conjunto de casos de referencia (*golden set*) y *online* con el feedback de los usuarios. Las trazas con mal feedback se agregan al conjunto de casos.
- Simple: un examen fijo que se repite tras cada cambio, más la opinión real de los usuarios; los errores se convierten en preguntas nuevas del examen.
- Si falta: se decide por intuición y los errores se descubren cuando ya los vio un cliente.
- Herramientas: datasets y evaluadores de LangSmith, RAGAS.

## Métricas de un RAG

| Métrica | Qué mide |
|---|---|
| Hit Rate@k | Si el chunk correcto aparece entre los k recuperados |
| MRR | Qué tan arriba queda el primer chunk correcto |
| Context Precision | Qué parte de lo recuperado era realmente útil |
| Faithfulness | Si la respuesta se apoya en el contexto entregado (no inventa) |
| Answer Relevancy | Si la respuesta contesta lo que se preguntó |
| Latencia p95, errores, TTFT | Rendimiento del sistema |
| Feedback de usuarios | Satisfacción real (pulgar arriba o abajo) |

## Ciclo de mejora

Trazas con mal feedback → se agregan al conjunto de casos → se cambia **una sola perilla** (k, chunking, prompt o modelo) → nuevo experimento → se comparan las versiones → se publica. Y vuelve a empezar. Es el mismo principio de cambiar una cosa por ciclo del Loop 4 (`Documentación/Loop y trazas/`).

## Cómo se relaciona con el resto del proyecto

- **Responsable:** el Ingeniero de memoria y RAG construye esto solo si el Arquitecto decidió «sí» en `decision-rag.md`.
- **Medición:** el Evaluador de IA define el conjunto de casos y las métricas de recuperación y fidelidad (ver `Documentación/Evals/`).
- **Trazas:** el Ingeniero de trazas y mejora captura cada búsqueda (qué se pidió, qué se trajo y qué se usó).
- **Seguridad:** el Revisor revisa que cada usuario solo recupere los documentos que puede ver, y la inyección de instrucciones dentro de documentos.
- **Aislamiento:** el índice de un repositorio externo vive en ese repositorio, nunca en el de la oficina.

## Qué se omitió del artefacto

- El ejemplo completo: la constructora ficticia, sus tres documentos, los doce fragmentos, la pregunta de muestra, la respuesta y las citas.
- Los valores ilustrativos de las métricas, de la cascada de tiempos y del tablero.
- El código de cada paso (las dos versiones, con y sin frameworks) y la escena 3D de embeddings.
- La variante «manual» (sin frameworks), que el artefacto trae como modo alternativo.

El original sigue en el enlace de arriba y no está en el proyecto.
