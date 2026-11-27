# Buenas prácticas de LLMOps

*Cuatro partes: las 63 prácticas, el escáner automático del pipeline, el dashboard de buenas prácticas y la memoria para el revisor con LLM*

Versión 1.9 · 2026-11-25 · 4 partes · Sin ejemplos

## Índice

**PARTE I · Buenas prácticas de LLMOps**

*63 prácticas etiquetadas por prioridad, con la razón de cada una y dónde se guarda · numeración propia, empieza en 1*

- [1. Cómo leer las etiquetas](#p1s1)
   - [1.1 ¿Son prácticas de LangChain o generales?](#p1s1-1)
- [2. Dónde se guarda cada práctica](#p1s2)
- [3. Tipo de memoria donde se aloja](#p1s3)
- [4. Diseño y arquitectura](#p1s4)
- [5. Prompts](#p1s5)
- [6. Evaluación (evals)](#p1s6)
- [7. Observabilidad y trazabilidad](#p1s7)
- [8. Costos y rendimiento](#p1s8)
- [9. Confiabilidad](#p1s9)
- [10. Seguridad y guardrails](#p1s10)
- [11. RAG (recuperación de documentos)](#p1s11)
- [12. Despliegue y ciclo de vida (CI/CD)](#p1s12)
- [13. Equipo y proceso](#p1s13)
- [14. Aplicación por tipo de proyecto](#p1s14)
- [15. Herramientas por función](#p1s15)

**PARTE II · Escáner automático del pipeline de despliegue**

*Cómo verificar el cumplimiento en cada pull request y cada semana, con flexibilidad solo cuando está justificada · numeración propia, empieza en 1*

- [1. El método: policy as code con excepciones justificadas](#p2s1)
   - [1.1 Tres tipos de verificación](#p2h1-1)
   - [1.2 Reglas de decisión](#p2h1-2)
- [2. Arquitectura del escáner](#p2s2)
   - [2.1 Componentes del escáner](#p2h2-1)
   - [2.2 Flujo de un escaneo](#p2h2-2)
- [3. Paso a paso de construcción del escáner](#p2s3)
   - [3.1 Fase 0 · Bases](#p2h3-1)
   - [3.2 Fase 1 · Escáner de obligatorias](#p2h3-2)
   - [3.3 Fase 2 · Plataforma, manuales y programación](#p2h3-3)
   - [3.4 Fase 3 · Criterio asistido (posterior)](#p2h3-4)
   - [3.5 Resumen de herramientas](#p2h3-5)
- [4. Reglas del escáner para las 17 obligatorias](#p2s4)
   - [4.1 Tabla de reglas](#p2h4-1)
- [5. Mapa de memoria del sistema](#p2s5)
   - [5.1 Información por tipo de memoria](#p2h5-1)

**PARTE III · Dashboard de buenas prácticas**

*Cómo ver el cumplimiento de cada proyecto: estados, frescura del dato y las 63 prácticas por familia · numeración propia, empieza en 1*

- [1. Arquitectura del dashboard](#p3s1)
   - [1.1 Prerrequisitos](#p3h1-1)
   - [1.2 Componentes del dashboard](#p3h1-2)
   - [1.3 Flujo de lectura](#p3h1-3)
- [2. Paso a paso de construcción del dashboard](#p3s2)
   - [2.1 Fase 1 · Vistas base](#p3h2-1)
   - [2.2 Fase 2 · Seguimiento](#p3h2-2)
   - [2.3 Fase 3 · Acceso y publicación](#p3h2-3)
- [3. Estados y frescura](#p3s3)
   - [3.1 Estado de cada práctica](#p3h3-1)
   - [3.2 Frescura del dato](#p3h3-2)
   - [3.3 Estado global del proyecto](#p3h3-3)
   - [3.4 Score de cumplimiento](#p3h3-4)
- [4. Vista de portafolio](#p3s4)
   - [4.1 Columnas de la vista de portafolio](#p3h4-1)
- [5. Tabla de prácticas por familia](#p3s5)
   - [5.1 Orden de importancia de las familias](#p3h5-1)
   - [5.2 Tabla de prácticas por familia](#p3h5-2)
- [6. Columnas de la vista de proyecto](#p3s6)
   - [6.1 Columnas de la vista de proyecto](#p3h6-1)

**PARTE IV · Memoria para el revisor con LLM**

*Qué guardar, dónde y en qué orden construirlo para que el revisor consulte las prácticas y aprenda de los falsos positivos, solo cuando llegue ese momento · numeración propia, empieza en 1*

- [1. Cuándo construirla y cuándo no](#p4s1)
   - [1.1 Regla por defecto](#p4h1-1)
   - [1.2 Cuándo sí](#p4h1-2)
   - [1.3 Cuándo no](#p4h1-3)
- [2. Niveles de construcción](#p4s2)
- [3. Diseño de la memoria](#p4s3)
   - [3.1 Namespaces y registros](#p4h3-1)
- [4. Paso a paso de construcción](#p4s4)
   - [4.1 Fase A · Antes de tocar memoria (Nivel 0)](#p4h4-1)
   - [4.2 Fase B · Nivel 1: Store con búsqueda semántica](#p4h4-2)
   - [4.3 Fase C · Nivel 2: aprender de falsos positivos](#p4h4-3)
   - [4.4 Fase D · Producción](#p4h4-4)
- [5. Seguridad y calidad de la memoria](#p4s5)
   - [5.1 Reglas](#p4h5-1)
- [6. Cómo medir si la memoria sirve](#p4s6)
   - [6.1 Métricas](#p4h6-1)
   - [6.2 Criterio de decisión](#p4h6-2)
- [7. Resumen de herramientas](#p4s7)

PARTE I

# Buenas prácticas de LLMOps

63 prácticas etiquetadas por prioridad, con la razón de cada una y dónde se guarda

Aquí empieza una nueva numeración: secciones 1 a 15

<a id="p1s1"></a>

## 1. Cómo leer las etiquetas

Cada práctica lleva una etiqueta de prioridad y la razón de esa prioridad. El criterio: es **obligatoria** si, al faltar, te deja ciego (no sabes qué pasó), te impide cambiar sin romper o permite que el agente haga daño. Lo demás es optimización que depende del tamaño y del tipo de proyecto.

- [Obligatoria]  17 prácticas. Imprescindible en todo proyecto que llegue a producción.
- [Recomendada]  27 prácticas. Se aplica casi siempre; se puede posponer en un prototipo.
- [Según el proyecto]  19 prácticas. Depende de si hay RAG, agentes, tráfico alto, equipo grande, etc.

<a id="p1s1-1"></a>

### 1.1 ¿Son prácticas de LangChain o generales?

Son **generales**: LLMOps aplica igual con LangChain, LlamaIndex, código propio o n8n. LangChain, LangGraph, LangSmith y Langfuse son *herramientas para implementar* las prácticas, no las prácticas en sí.

- **Se implementan con el stack Lang:** estado explícito (4, LangGraph), humano en el bucle (44, `interrupt`), trazas y spans (23-26), evals y regresión (14-22), versionado de prompts (8-9).
- **No dependen de ningún framework:** costos (29-35), confiabilidad (36-41), seguridad (42-48), CI/CD (54-58), equipo y proceso (59-63).

<a id="p1s2"></a>

## 2. Dónde se guarda cada práctica

Además de la prioridad, cada práctica tiene una etiqueta morada 📍 con el lugar donde se implementa o se guarda, y una línea que explica cómo. Estos son los lugares:

- [📍 Código (repositorio)]  El código fuente versionado en git (GitHub). Ahí van la lógica, los esquemas y la configuración del modelo.
- [📍 Grafo de LangGraph]  Parte del código, pero específica de LangGraph: el estado, los nodos, las aristas, `interrupt` y el *checkpointer*.
- [📍 Prompt registry]  Donde viven los prompts fuera del código, con versiones y etiquetas: LangSmith Hub o Langfuse Prompts.
- [📍 LangSmith / Langfuse]  La plataforma de observabilidad y evaluación: trazas, datasets, experiments, evaluadores, feedback y dashboards.
- [📍 Variables de entorno / secret manager]  Archivo `.env` excluido del repositorio o un gestor de secretos en la nube. Guarda keys y config sensible.
- [📍 Pipeline CI/CD]  Automatizaciones que corren en cada cambio de código, por ejemplo GitHub Actions.
- [📍 Infraestructura / proveedor]  Servicios externos al código: consola del proveedor del modelo (límites de gasto, batch, caching), Redis, permisos del sistema destino.
- [📍 Base vectorial]  Donde se guardan los fragmentos y sus embeddings para RAG: pgvector en Supabase, Pinecone, etc.
- [📍 Documentación del equipo]  Notion, Google Docs o archivos Markdown: decisiones, responsables, criterios y reportes.
- [📍 Rutina del equipo]  No se guarda en ningún lado: es un hábito del equipo.

<a id="p1s3"></a>

## 3. Tipo de memoria donde se aloja

Si un agente tuviera que usar estas prácticas (por ejemplo, el revisor con LLM de la Parte II), necesitaría recordarlas. En LangGraph la memoria se divide en corto y largo plazo, y la de largo plazo en tres tipos. Cada práctica tiene una etiqueta 🧠 con la memoria donde vive su información:

- [🧠 Semántica]  **Hechos y conocimiento:** qué es algo y por qué importa. Toda práctica tiene esta parte: su definición, razón y prioridad.
- [🧠 Procedimental]  **Reglas y cómo hacer algo:** instrucciones que se ejecutan siempre igual. Aplica a las prácticas que se verifican con código.
- [🧠 Episódica]  **Experiencias con fecha:** lo que pasó y cuándo. Aplica a las prácticas que se verifican en la plataforma o con confirmación manual.

**Corto plazo** (memoria de trabajo): lo que el escáner o el revisor usa mientras corre una revisión, como el diff del PR o los resultados parciales. Se borra al terminar y no se etiqueta en las prácticas. La Parte II, sección 5, muestra dónde se guarda físicamente cada tipo.

<a id="p1s4"></a>

## 4. Diseño y arquitectura

1. [Obligatoria] **Define la tarea antes que el modelo.** Primero escribe qué entra, qué sale y qué cuenta como éxito.

      **Por qué:** Sin una definición de éxito no puedes evaluar ni saber si el sistema funciona.

      **Dónde se guarda:** [📍 Documentación del equipo] [📍 LangSmith / Langfuse] <br>Ficha del proyecto con entradas, salidas y criterio de éxito; ese criterio se vuelve el dataset y los evaluadores.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
2. [Recomendada] **Empieza simple (cadena antes que agente).** Si un flujo fijo de pasos (*chain*) resuelve el problema, no montes un agente (*agent*) autónomo. Úsalo solo cuando el camino cambia según el caso.

      **Por qué:** Los agentes son más caros, lentos e impredecibles; empezar simple reduce errores. Hay casos que sí exigen agente.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>Es una decisión de arquitectura: queda en la estructura del código.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
3. [Obligatoria] **Separa la lógica del prompt.** El prompt es configuración, no va dentro del código. Va en archivos o en un *prompt registry* (LangSmith Hub, Langfuse Prompts).

      **Por qué:** Sin esto no puedes versionar, evaluar ni ajustar el prompt sin volver a desplegar el código.

      **Dónde se guarda:** [📍 Prompt registry] <br>LangSmith Hub o Langfuse Prompts; como mínimo, archivos `.txt`/`.yaml` separados en el repositorio.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
4. [Recomendada] **Diseña con estado explícito.** Define qué datos viajan entre nodos.

      **Por qué:** Evita que los datos se pierdan o mezclen entre pasos. Imprescindible en flujos largos; irrelevante en una llamada única.

      **Dónde se guarda:** [📍 Grafo de LangGraph] <br>La clase `State` (TypedDict o Pydantic) del grafo.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
5. [Obligatoria] **Pide salidas estructuradas.** Exige JSON validado con esquema (*structured output*, Pydantic) en lugar de texto libre.

      **Por qué:** El texto libre rompe la integración con otros sistemas; un JSON validado es lo que permite automatizar.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>Esquemas Pydantic usados con `with_structured_output`.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
6. [Recomendada] **Que cada pieza haga una sola cosa.** Un nodo clasifica, otro busca, otro redacta: así se prueba y depura por separado.

      **Por qué:** Facilita probar y depurar; en sistemas pequeños una pieza puede hacer varias cosas sin problema.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 Grafo de LangGraph] <br>Cada responsabilidad es un nodo o una función distinta.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
7. [Según el proyecto] **Abstrae al proveedor.** Cambiar de OpenAI a Anthropic debe ser cambiar una línea (*model-agnostic*).

      **Por qué:** Solo vale la pena si prevés cambiar de proveedor o usar varios; si no, es complejidad extra.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>Configuración del modelo (`init_chat_model`) leída de un archivo de config o variable de entorno.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).

<a id="p1s5"></a>

## 5. Prompts

Ingeniería de prompts (*prompt engineering*) y gestión de prompts (*prompt management*).

1. [Obligatoria] **Versiona cada prompt.** Cada cambio con versión, autor y fecha (*prompt versioning*), con regreso atrás en segundos.

      **Por qué:** Si algo empeora necesitas saber qué cambió y volver atrás rápido.

      **Dónde se guarda:** [📍 Prompt registry] <br>El historial de versiones del prompt en LangSmith Hub o Langfuse Prompts (o el historial de git si son archivos).

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
2. [Recomendada] **Etiqueta los entornos.** La misma versión pasa por `dev`, `staging` y `production` (*labels*). Nada llega a producción sin evaluación.

      **Por qué:** Protege producción de cambios sin probar; con un solo desarrollador puede bastar un versionado simple.

      **Dónde se guarda:** [📍 Prompt registry] <br>Las etiquetas `production`/`staging` del prompt registry; el código pide la etiqueta, no una versión fija.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
3. [Recomendada] **Usa plantillas con variables.** `{variable}` en vez de concatenar textos (*prompt templates*).

      **Por qué:** Evita errores de concatenación y permite probar el mismo prompt con datos distintos.

      **Dónde se guarda:** [📍 Prompt registry] <br>La plantilla con sus variables vive en el registry; el código solo pasa los valores.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
4. [Recomendada] **Da ejemplos dentro del prompt (*few-shot*).** Dos o tres ejemplos buenos enseñan el formato mejor que diez líneas de instrucciones.

      **Por qué:** Es la forma más barata de mejorar formato y precisión; no hace falta si el modelo ya acierta.

      **Dónde se guarda:** [📍 Prompt registry] <br>Dentro del mismo prompt (o en un dataset de ejemplos que el prompt consulta).

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
5. [Recomendada] **Separa instrucciones de datos.** Delimita el contenido del usuario con etiquetas (`<mensaje>...</mensaje>`) para que el modelo no confunda datos con órdenes.

      **Por qué:** Es la primera barrera contra el prompt injection y la confusión de datos con órdenes, y cuesta casi nada.

      **Dónde se guarda:** [📍 Prompt registry] <br>Dentro del prompt (etiquetas delimitadoras).

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
6. [Recomendada] **Documenta el porqué de cada regla.** El modelo obedece mejor y el equipo entiende el prompt.

      **Por qué:** Mejora la obediencia del modelo y el mantenimiento, pero no bloquea el funcionamiento.

      **Dónde se guarda:** [📍 Prompt registry] [📍 Documentación del equipo] <br>Comentarios o la descripción de la versión en el registry, y decisiones de fondo en la documentación.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.

<a id="p1s6"></a>

## 6. Evaluación (evals)

El corazón de LLMOps: sin evaluación, cada cambio se decide «a ojo».

1. [Obligatoria] **Arma un dataset de evaluación (*golden dataset*).** Entre 30 y 200 casos reales con su respuesta esperada.

      **Por qué:** Es la única forma objetiva de saber si un cambio mejora o empeora el sistema. Bastan 20 o 30 casos para empezar.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>*Datasets* de LangSmith o Langfuse.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
2. [Recomendada] **Incluye casos difíciles (*edge cases*).** Mensajes ambiguos, groserías, otro idioma, datos incompletos, intentos de manipulación.

      **Por qué:** Los errores graves están en los casos raros; un dataset solo de casos fáciles da falsa confianza.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>El mismo dataset, idealmente marcado con una etiqueta `edge_case`.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
3. [Recomendada] **Combina tipos de evaluador.** *Heurísticos* (reglas de código), *LLM-as-a-judge* (otro modelo califica con rúbrica) y *humanos* (muestra manual).

      **Por qué:** Cada evaluador detecta lo que otro no ve; al inicio pueden bastar heurísticos y revisión humana.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] [📍 Código (repositorio)] <br>Los evaluadores heurísticos son funciones en código; el juez es un prompt; la revisión humana usa *annotation queues*.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
4. [Recomendada] **Usa rúbricas concretas.** «¿Extrajo el presupuesto correcto? sí/no» en lugar de «¿es buena la respuesta?». Las métricas binarias son más fiables.

      **Por qué:** Las preguntas vagas dan notas inconsistentes; las binarias son repetibles.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] [📍 Prompt registry] <br>La rúbrica es el prompt del juez, guardado y versionado como cualquier prompt.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
5. [Según el proyecto] **Calibra al juez.** Compara las notas del *LLM-as-a-judge* con las de un humano en ~50 casos; si no coinciden, ajústalo antes de confiar en él.

      **Por qué:** Solo aplica si usas LLM-as-a-judge.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Comparación entre *annotation queues* (notas humanas) y las notas del juez.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
6. [Según el proyecto] **Evalúa offline y online.** *Offline*: corres el dataset antes de desplegar. *Online*: evalúas tráfico real en producción.

      **Por qué:** La parte offline ya la cubren la 14 y la 20; la online solo tiene sentido con tráfico real suficiente.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Offline: *Experiments*. Online: evaluadores automáticos configurados sobre las trazas de producción.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
7. [Obligatoria] **Pruebas de regresión en cada cambio (*regression testing*).** Cambiaste prompt o modelo: corres el dataset y comparas con la versión anterior (*experiments* en LangSmith o Langfuse).

      **Por qué:** Los LLM son impredecibles: arreglar un caso suele romper otro sin que lo notes.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] [📍 Pipeline CI/CD] <br>Cada corrida queda como un *Experiment* comparable con el anterior.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
8. [Según el proyecto] **Evalúa la trayectoria de los agentes (*trajectory evaluation*).** Revisa qué herramientas llamó, en qué orden y cuántos pasos dio, no solo la respuesta final.

      **Por qué:** Solo con agentes que usan herramientas; en una cadena fija no hay trayectoria que evaluar.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Evaluadores que leen el árbol de la traza (herramientas llamadas y orden).

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
9. [Recomendada] **Haz crecer el dataset con producción (*data flywheel*).** Cada error real detectado se vuelve un caso nuevo.

      **Por qué:** Mantiene el dataset al día con los problemas reales; requiere tener tráfico.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Desde una traza se añade el caso al dataset con un clic («Add to dataset»).

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.

<a id="p1s7"></a>

## 7. Observabilidad y trazabilidad

1. [Obligatoria] **Traza todo (*tracing*).** Registra cada llamada con entrada, salida, modelo, tokens, latencia y costo. LangSmith y Langfuse lo hacen casi automático.

      **Por qué:** Sin trazas no puedes depurar ni explicar por qué el sistema hizo algo.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Sección *Traces*; se activa con variables de entorno (`LANGSMITH_TRACING` o las keys de Langfuse).

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
2. [Recomendada] **Usa trazas anidadas (*spans*).** Ver el árbol completo: usuario → agente → herramienta → LLM → respuesta, para saber en qué paso falló.

      **Por qué:** Necesario para ubicar el fallo en flujos de varios pasos; en una sola llamada aporta poco.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Se generan solas con el callback o el decorador; se ven como árbol en la traza.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
3. [Recomendada] **Agrega metadatos.** `user_id`, `session_id`, versión del prompt, entorno y usuario.

      **Por qué:** Permite filtrar por usuario o versión cuando algo falla, y agregarlo cuesta muy poco.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 LangSmith / Langfuse] <br>Se pasan en el código (`config={'metadata': ...}`) y se filtran en la plataforma.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
4. [Recomendada] **Agrupa por sesión (*sessions / threads*).** Una conversación de varios turnos se ve como una unidad.

      **Por qué:** En conversaciones de varios turnos, sin la sesión completa no entiendes el contexto del error.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 LangSmith / Langfuse] <br>El `thread_id`/`session_id` se pasa en el código; la plataforma agrupa por él.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
5. [Según el proyecto] **Captura feedback del usuario (*user feedback scores*).** Un 👍/👎 o una señal implícita asociada a la traza.

      **Por qué:** Útil si hay un usuario final que califique o una señal de negocio medible; no siempre existe.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 LangSmith / Langfuse] <br>El frontend o el backend captura la señal y la envía como *score*/*feedback* a la traza.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
6. [Recomendada] **Arma un dashboard de métricas clave.** Latencia p50/p95, costo por conversación, tasa de error, tasa de éxito y tokens por petición.

      **Por qué:** Te avisa de los problemas antes que el usuario; en un piloto puede bastar con revisar trazas.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>*Dashboards* de LangSmith o Langfuse (o Grafana si quieres algo propio).

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.

<a id="p1s8"></a>

## 8. Costos y rendimiento

1. [Recomendada] **Usa el modelo más barato que pase tus evals.** Prueba primero con el pequeño y sube solo si los evals lo exigen.

      **Por qué:** El costo crece con el uso; elegir el modelo justo evita pagar de más desde el primer día.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 LangSmith / Langfuse] <br>El modelo elegido queda en la config; la evidencia para elegirlo, en los *Experiments*.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
2. [Según el proyecto] **Enruta por dificultad (*model routing*).** Un modelo barato clasifica y uno potente resuelve solo los casos complejos.

      **Por qué:** Es una optimización que solo compensa con volumen alto o costos que ya duelen.

      **Dónde se guarda:** [📍 Grafo de LangGraph] <br>Un nodo enrutador con aristas condicionales (`add_conditional_edges`).

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
3. [Según el proyecto] **Cachea.** Reutiliza respuestas repetidas (*semantic cache*) y aprovecha el *prompt caching* del proveedor en prompts largos y fijos.

      **Por qué:** Solo aporta si hay preguntas repetidas o prompts largos y fijos.

      **Dónde se guarda:** [📍 Infraestructura / proveedor] <br>Redis u otra caché para la caché semántica; el *prompt caching* lo hace el proveedor.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
4. [Recomendada] **Controla el contexto (*context window management*).** No mandes todo el historial: resume o recorta. Más tokens es más costo y a veces peor respuesta.

      **Por qué:** Los historiales largos encarecen y empeoran las respuestas en conversaciones extensas.

      **Dónde se guarda:** [📍 Grafo de LangGraph] [📍 Código (repositorio)] <br>El *checkpointer* de LangGraph guarda el historial; el recorte o resumen es un paso en código.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
5. [Recomendada] **Pon presupuestos y alertas.** Límite de gasto por usuario o por día, y alerta si el costo por conversación se dispara.

      **Por qué:** Un bucle o un abuso puede generar una factura enorme en pocas horas.

      **Dónde se guarda:** [📍 Infraestructura / proveedor] [📍 LangSmith / Langfuse] <br>Límites de gasto en la consola del proveedor; alertas de costo en la plataforma.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
6. [Según el proyecto] **Usa *streaming*.** Mostrar la respuesta mientras se genera baja la latencia percibida.

      **Por qué:** Solo en interfaces de chat con un usuario esperando; en procesos de fondo no aplica.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>Backend (`.stream()`/`astream`) y frontend que pinta los fragmentos.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
7. [Según el proyecto] **Procesa en lote lo no urgente (*batch API*).** Puede costar alrededor de 50 % menos en tareas nocturnas o masivas.

      **Por qué:** Solo para tareas masivas que no son urgentes.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 Infraestructura / proveedor] <br>Un script o tarea programada que usa la Batch API del proveedor.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).

<a id="p1s9"></a>

## 9. Confiabilidad

1. [Obligatoria] **Reintentos con espera creciente (*retries + exponential backoff*).** Las APIs fallan y se alcanzan *rate limits*; reintenta de forma ordenada.

      **Por qué:** Las APIs de LLM fallan y tocan rate limits con frecuencia; sin reintentos el sistema se cae.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>Parámetros del cliente del modelo (`max_retries`) o `.with_retry()`.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
2. [Recomendada] **Ten un modelo de respaldo (*fallbacks*).** Si cae el proveedor A, pasas al B automáticamente.

      **Por qué:** Protege de caídas del proveedor; pasa a crítica si el servicio no puede detenerse.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>`.with_fallbacks([...])` en la definición del modelo.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
3. [Obligatoria] **Pon *timeouts* y máximo de pasos.** Un agente sin límite de iteraciones puede entrar en bucle y quemar dinero.

      **Por qué:** Un agente en bucle quema dinero y deja al usuario esperando indefinidamente.

      **Dónde se guarda:** [📍 Grafo de LangGraph] [📍 Código (repositorio)] <br>`recursion_limit` del grafo y `timeout` del cliente del modelo.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
4. [Recomendada] **Valida la salida y repárala (*output parsing + retry*).** Si el JSON llega mal, reenvíalo al modelo con el error para que lo corrija.

      **Por qué:** Reduce los fallos de formato sin intervención humana; complementa la 5.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>El parser de salida o un nodo de reparación en el grafo.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
5. [Obligatoria] **Fija la versión del modelo (*model pinning*).** Usa `modelo-2026-05-01` y no un alias «latest», que puede cambiar sin aviso.

      **Por qué:** Si el proveedor actualiza el modelo, tu sistema cambia de comportamiento sin que hayas tocado nada.

      **Dónde se guarda:** [📍 Variables de entorno / secret manager] [📍 Código (repositorio)] <br>Nombre exacto con fecha en una variable de entorno o archivo de config.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
6. [Recomendada] **Degrada con gracia (*graceful degradation*).** Si el modelo falla: mensaje amable y paso a un humano.

      **Por qué:** El usuario nunca debe quedarse sin respuesta; muy importante cuando hay usuarios finales.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 Grafo de LangGraph] <br>Bloque de manejo de errores o un nodo de escalamiento a humano.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).

<a id="p1s10"></a>

## 10. Seguridad y guardrails

1. [Obligatoria] **Defiéndete del *prompt injection*.** Todo texto externo (usuario, web, documentos) es no confiable.

      **Por qué:** Cualquier texto externo puede traer órdenes maliciosas; es el ataque más común contra sistemas con LLM.

      **Dónde se guarda:** [📍 Prompt registry] [📍 Código (repositorio)] <br>Delimitadores en el prompt y validaciones en el código antes de ejecutar herramientas.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija más una confirmación fechada.
2. [Obligatoria] **Mínimo privilegio en herramientas.** Cada herramienta puede hacer solo lo necesario.

      **Por qué:** Limita el daño máximo si el agente se equivoca o lo manipulan.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 Infraestructura / proveedor] <br>Definición de las herramientas en el código y un usuario de API con permisos limitados en el sistema destino.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
3. [Obligatoria] **Humano en el bucle para acciones sensibles (*human-in-the-loop*).** Enviar correos, cobrar o borrar requiere aprobación (en LangGraph, `interrupt`).

      **Por qué:** Obligatoria si el agente ejecuta acciones: una alucinación al cobrar, borrar o enviar no tiene vuelta atrás.

      **Dónde se guarda:** [📍 Grafo de LangGraph] <br>`interrupt()` en el nodo sensible + un *checkpointer* que guarda el estado mientras espera aprobación.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
4. [Recomendada] **Filtra entrada y salida (*input/output guardrails*).** Detecta datos personales (PII), toxicidad, temas fuera de alcance y fugas del prompt de sistema.

      **Por qué:** Protege datos y reputación; pasa a obligatoria si el sistema es público o maneja datos personales.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>Nodos o funciones de guardrail antes y después del modelo (o una librería como Guardrails AI).

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
5. [Obligatoria] **Protege datos sensibles en las trazas (*masking / redaction*).** Enmascara cédulas, teléfonos y tarjetas antes de enviarlos a la herramienta de observabilidad.

      **Por qué:** Las trazas guardan conversaciones completas; sin enmascarar expones datos personales e incumples la protección de datos (según la normativa que aplique).

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 LangSmith / Langfuse] <br>Función de enmascarado que corre antes de enviar la traza (Langfuse y LangSmith permiten configurarla).

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
6. [Obligatoria] **Gestiona bien los secretos.** API keys en variables de entorno o *secret manager*, nunca en el código ni en el repositorio.

      **Por qué:** Una API key filtrada en un repositorio se usa en minutos y genera costos o fuga de datos.

      **Dónde se guarda:** [📍 Variables de entorno / secret manager] <br>Archivo `.env` fuera del repositorio (en `.gitignore`) o un secret manager en la nube.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
7. [Según el proyecto] **Haz *red teaming*.** Intenta romper tu propio sistema antes que un usuario malicioso.

      **Por qué:** Pasa a obligatoria si el agente es público o toca datos sensibles; en herramientas internas bastan pruebas básicas.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] [📍 Documentación del equipo] <br>Un dataset de ataques en la plataforma y un informe de hallazgos.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.

<a id="p1s11"></a>

## 11. RAG (recuperación de documentos)

Aplica si tu sistema recupera documentos para responder.

1. [Según el proyecto] **Evalúa la recuperación por separado de la generación.** Primero «¿trajo los documentos correctos?» (*retrieval metrics*: recall, precision), luego «¿respondió bien con ellos?».

      **Por qué:** Solo con RAG, y ahí es obligatoria: sin separarlas no sabes si el fallo está en la búsqueda o en la redacción.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Evaluadores de recuperación (recall, precision) separados de los de respuesta.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
2. [Según el proyecto] **Cuida el *chunking*.** Tamaño y solapamiento de los fragmentos cambian mucho los resultados; pruébalos con evals, no por intuición.

      **Por qué:** Solo con RAG: el chunking es lo que más afecta la calidad de la búsqueda.

      **Dónde se guarda:** [📍 Código (repositorio)] <br>El pipeline de ingesta (*text splitter*) en el código.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
3. [Según el proyecto] **Mide la fidelidad (*faithfulness / groundedness*).** Verifica que la respuesta salga de los documentos y no sea alucinación.

      **Por qué:** Solo con RAG, y ahí es obligatoria: una alucinación con apariencia de fuente es el error más peligroso.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Evaluadores de *faithfulness* en la plataforma.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
4. [Según el proyecto] **Mantén el índice actualizado.** Si cambian las fuentes, reindexa. Versiona el índice igual que el prompt.

      **Por qué:** Solo con RAG: un índice viejo responde con información desactualizada.

      **Dónde se guarda:** [📍 Base vectorial] [📍 Código (repositorio)] <br>La base vectorial (pgvector en Supabase, Pinecone…) y el script de reindexado.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
5. [Según el proyecto] **Cita las fuentes en la respuesta.** Genera confianza y facilita la auditoría.

      **Por qué:** Solo con RAG: permite verificar la respuesta; importante en temas legales o técnicos.

      **Dónde se guarda:** [📍 Prompt registry] [📍 Código (repositorio)] <br>La instrucción va en el prompt; los metadatos de la fuente, en el código de recuperación.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.

<a id="p1s12"></a>

## 12. Despliegue y ciclo de vida (CI/CD)

1. [Recomendada] **Integración continua para LLM.** Cada *pull request* corre los evals; si la métrica baja del umbral, se bloquea el merge.

      **Por qué:** Automatiza la regresión (20) para que no dependa de acordarse; con un solo desarrollador se puede correr a mano.

      **Dónde se guarda:** [📍 Pipeline CI/CD] <br>Un workflow de GitHub Actions (u otro CI) que corre los evals en cada pull request.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
2. [Según el proyecto] **Despliegue gradual (*canary / A/B testing*).** El prompt nuevo arranca con 10 % del tráfico, comparas métricas y luego pasa al 100 %.

      **Por qué:** Requiere tráfico alto para que la comparación entre versiones sea significativa.

      **Dónde se guarda:** [📍 Prompt registry] [📍 Infraestructura / proveedor] <br>Etiquetas de prompt más una regla de reparto de tráfico en el backend.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
3. [Obligatoria] **Separa los entornos.** Dev, staging y prod, con claves, datos y proyectos de observabilidad distintos.

      **Por qué:** Probar en producción con datos reales de usuarios es un riesgo directo.

      **Dónde se guarda:** [📍 Variables de entorno / secret manager] [📍 LangSmith / Langfuse] <br>Un `.env` por entorno y un proyecto separado por entorno en LangSmith o Langfuse.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
4. [Recomendada] **Versiona todo junto (*reproducibility*).** Código, prompt, modelo, dataset e índice: debes poder reconstruir lo que respondió el sistema un martes concreto.

      **Por qué:** Necesario para auditar y reproducir errores; crítico cuando hay obligaciones contractuales.

      **Dónde se guarda:** [📍 Código (repositorio)] [📍 Prompt registry] [📍 LangSmith / Langfuse] <br>Git para el código, el registry para los prompts y la plataforma para datasets y experiments, enlazados por número de versión.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
5. [Según el proyecto] **Vigila la deriva (*drift monitoring*).** Los usuarios cambian lo que preguntan: revisa si aparecen temas nuevos que el sistema no cubre.

      **Por qué:** Solo tiene sentido con tráfico continuo durante meses.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] <br>Dashboards y análisis de temas sobre las trazas.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.

<a id="p1s13"></a>

## 13. Equipo y proceso

1. [Obligatoria] **Revisa trazas reales cada semana (*error analysis*).** Leer 20 o 30 conversaciones enseña más que cualquier dashboard.

      **Por qué:** Ahí aparecen los errores que ningún eval anticipó.

      **Dónde se guarda:** [📍 Rutina del equipo] <br>Es un hábito semanal que se hace dentro de la plataforma, no algo que se guarde.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.
2. [Recomendada] **Clasifica los errores por tipo.** Alucinación, formato, herramienta equivocada, tono… Ataca primero el más frecuente.

      **Por qué:** Ordena la mejora atacando primero lo más frecuente.

      **Dónde se guarda:** [📍 Documentación del equipo] [📍 LangSmith / Langfuse] <br>Una hoja de errores o etiquetas (*tags*) sobre las trazas.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → una confirmación humana fechada y con vencimiento.
3. [Según el proyecto] **Documenta las decisiones.** Por qué elegiste ese modelo, ese umbral o esa regla del prompt.

      **Por qué:** Depende del tamaño del equipo; vital cuando hay varias personas o el proyecto dura mucho.

      **Dónde se guarda:** [📍 Documentación del equipo] <br>Notion, un doc o archivos de decisión (ADR) en el repositorio.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
4. [Según el proyecto] **Define dueños.** Alguien responsable de los evals, alguien del costo y alguien de las alertas.

      **Por qué:** En un equipo de dos los dueños son implícitos; se vuelve necesario cuando el equipo crece.

      **Dónde se guarda:** [📍 Documentación del equipo] <br>Tabla de responsables en la documentación del proyecto.

      **Memoria:** [🧠 Semántica] [🧠 Procedimental] <br>Qué es y por qué → semántica. Cómo se verifica → una regla fija del escáner (un procedimiento que siempre se ejecuta igual).
5. [Recomendada] **Mide el impacto de negocio, no solo métricas técnicas.** Métricas de resultado del negocio, no solo de la respuesta.

      **Por qué:** El valor se mide en resultados de negocio; sin esta métrica es difícil justificar el proyecto.

      **Dónde se guarda:** [📍 LangSmith / Langfuse] [📍 Documentación del equipo] <br>Scores de negocio en la plataforma y el reporte periódico a los interesados.

      **Memoria:** [🧠 Semántica] [🧠 Episódica] <br>Qué es y por qué → semántica. Cómo se verifica → eventos con fecha en LangSmith o Langfuse: experiments, trazas, versiones de prompt.

<a id="p1s14"></a>

## 14. Aplicación por tipo de proyecto

- **Agente que escribe en un sistema externo:** todas las obligatorias + 5, 12, 41 y 63. El riesgo principal es escribir o responder mal.
- **Agente con acciones de alto impacto:** todas las obligatorias a máxima exigencia + 21, 45 y 48. Aquí un error cuesta caro.
- **Demo o prototipo:** 1, 3, 5, 23, 47 y un dataset pequeño. Lo demás puede esperar, pero no lo lleves a producción así.

<a id="p1s15"></a>

## 15. Herramientas por función

- **LangChain:** construir las piezas (modelos, prompts, herramientas, salidas estructuradas).
- **LangGraph:** orquestar agentes con estado y aprobación humana.
- **LangSmith / Langfuse:** trazar, evaluar, versionar prompts y monitorear. Langfuse es *open source* y se puede autoalojar, útil cuando se exige que los datos no salgan de su infraestructura.

PARTE II

# Escáner automático del pipeline de despliegue

Cómo verificar el cumplimiento en cada pull request y cada semana, con flexibilidad solo cuando está justificada

Aquí empieza una nueva numeración: secciones 1 a 5

<a id="p2s1"></a>

## 1. El método: policy as code con excepciones justificadas

La lógica: cada proyecto declara **qué es** (su perfil), y con eso un sistema automático decide **qué prácticas le aplican**, las verifica y **bloquea el despliegue** si falta algo obligatorio. La flexibilidad existe, pero solo por escrito: con razón, responsable y fecha de vencimiento.

<a id="p2h1-1"></a>

#### 1.1 Tres tipos de verificación

Las 63 prácticas no se comprueban igual:

1.1.1

Código (determinística)

Una regla fija lee el repositorio y responde sí o no.

1.1.2

Plataforma (consulta por API)

El escáner le pregunta a LangSmith o Langfuse.

1.1.3

Manual (criterio o proceso)

Una persona confirma y adjunta evidencia, con vigencia de 7 días. Más adelante, un revisor con LLM puede asistir.

<a id="p2h1-2"></a>

#### 1.2 Reglas de decisión

1.2.1

Obligatoria que falla

Si no tiene excepción vigente, el pipeline bloquea el merge.

1.2.2

Recomendada que falla

Deja una advertencia en el PR y en el dashboard, pero no bloquea.

1.2.3

«Según el proyecto»

Se evalúa solo si el perfil la activa.

1.2.4

Excepción (

waiver

)

Exige razón, responsable y fecha de vencimiento. Cuando vence, la práctica vuelve a evaluarse y puede bloquear.

<a id="p2s2"></a>

## 2. Arquitectura del escáner

<a id="p2h2-1"></a>

#### 2.1 Componentes del escáner

2.1.1

Catálogo de prácticas (

practices.yaml

)

Fuente única de verdad: número, nombre, familia, prioridad, tipo de verificación y condición de aplicabilidad de las 63 prácticas. Este documento se puede generar desde ahí.

2.1.2

Política del proyecto (

llmops.yaml

)

Vive en cada repositorio: perfil del proyecto, herramientas sensibles y excepciones.

2.1.3

Motor del escáner (CLI en Python)

Carga el catálogo y la política, decide qué aplica, ejecuta los chequeos y produce un reporte.

2.1.4

Chequeos

Reglas de código (análisis estático con

ast

, búsquedas y

gitleaks

), consultas a LangSmith o Langfuse por API, y confirmaciones manuales.

2.1.5

Base de datos de resultados

Por ejemplo Postgres en Supabase: proyectos, escaneos, resultados por práctica, excepciones y confirmaciones manuales con su historial.

2.1.6

Disparadores

El pipeline de CI en cada pull request y un escaneo programado semanal (

cron

).

<a id="p2h2-2"></a>

#### 2.2 Flujo de un escaneo

2.2.1

Un pull request o el cron semanal dispara el escáner.

2.2.2

El escáner lee el catálogo y la política del proyecto, y decide qué prácticas aplican.

2.2.3

Ejecuta los chequeos de código, de plataforma y manuales.

2.2.4

Guarda el resultado en la base de datos.

2.2.5

El PR recibe un comentario con el resumen, el pipeline bloquea o deja pasar, y los datos quedan listos para el dashboard (Parte III).

<a id="p2s3"></a>

## 3. Paso a paso de construcción del escáner

Los pasos marcados con [🧩 Añadido por necesidad]  no estaban en la propuesta inicial, pero son necesarios para que el sistema funcione de forma confiable.

<a id="p2h3-1"></a>

#### 3.1 Fase 0 · Bases

3.1.1

Crear el catálogo de prácticas

Pasar las 63 prácticas a

practices.yaml

con número, nombre, familia, prioridad, tipo de verificación (código, plataforma, manual) y condición de aplicabilidad (por ejemplo

rag: true

,

ejecuta_acciones: true

). Todo lo demás lee de aquí: si cambia una prioridad, cambia en un solo lugar.

Herramientas:

🛠 Python 3.11+

🛠 YAML

🛠 Pydantic

🛠 VS Code

El catálogo se escribe en YAML y un modelo Pydantic valida que cada práctica tenga todos sus campos.

3.1.2

Definir la plantilla de política del proyecto

llmops.yaml

con: nombre y responsable del proyecto, perfil (usa RAG, ejecuta acciones, es público, maneja datos personales), lista de herramientas sensibles, identificadores del proyecto en LangSmith o Langfuse por entorno, y bloque de excepciones (práctica, alcance, razón, responsable, vencimiento).

Herramientas:

🛠 YAML

🛠 Pydantic

🛠 JSON Schema

El esquema de

llmops.yaml

se define con Pydantic y se exporta como JSON Schema para tener autocompletado en el editor.

3.1.3

Versionar la política y el catálogo

🧩 Añadido por necesidad

Ambos archivos tienen número de versión, y el escáner registra en cada resultado con qué versión se evaluó. Así un cambio de reglas no se confunde con un retroceso del proyecto.

Herramientas:

🛠 Git

🛠 GitHub

🛠 SemVer

Versionado semántico (1.0.0 → 1.1.0) en ambos archivos y etiquetas (

tags

) de git.

3.1.4

Diseñar la base de datos

Tablas:

proyectos

,

practicas

,

escaneos

(fecha, disparador PR/cron, commit, versión de política),

resultados

(escaneo, práctica, estado, evidencia, mensaje),

excepciones

y

confirmaciones_manuales

(práctica, persona, evidencia, fecha, vence). Los resultados no se sobrescriben: cada escaneo agrega filas, y eso da el historial.

Herramientas:

🛠 Supabase (Postgres)

🛠 SQL

🛠 Supabase CLI

Las tablas se crean con migraciones SQL versionadas, no a mano en la consola.

<a id="p2h3-2"></a>

#### 3.2 Fase 1 · Escáner de obligatorias

3.2.1

Construir el motor del escáner

Programa de línea de comandos que: (a) lee catálogo y política, (b) calcula qué prácticas aplican, (c) ejecuta el chequeo de cada una, (d) aplica las excepciones vigentes, (e) produce un reporte JSON con estado y evidencia por práctica, y (f) devuelve un código de salida que hace fallar el pipeline si hay obligatorias en ❌.

Herramientas:

🛠 Python 3.11+

🛠 uv

🛠 Typer

🛠 PyYAML

🛠 Pydantic

uv

gestiona el entorno y las dependencias;

Typer

crea la línea de comandos (

llmops-scan

).

3.2.2

Implementar los chequeos de código de las obligatorias

Ver la tabla la sección 4 de esta Parte II. Cada chequeo devuelve estado, evidencia (archivo y línea) y un mensaje que explica cómo corregir.

Herramientas:

🛠 Python

ast

🛠 Semgrep

🛠 gitleaks

🛠 ripgrep

ast

lee el código como árbol (encuentra

recursion_limit

,

interrupt

); Semgrep define reglas por patrón; gitleaks detecta secretos.

3.2.3

Probar el escáner con un repositorio de prueba

🧩 Añadido por necesidad

Un repositorio con fallas sembradas a propósito (key escrita en el código, modelo «latest», nodo sensible sin

interrupt

…) y otro limpio. El escáner debe detectar todas las fallas sin dar falsos positivos. Es el mismo principio de evals, aplicado al escáner.

Herramientas:

🛠 pytest

🛠 Repositorio de prueba en GitHub

Cada falla sembrada es un test que el escáner debe detectar.

3.2.4

Integrar en CI (GitHub Actions)

Un workflow corre el escáner en cada pull request, publica un comentario con el resumen (fallas, advertencias, excepciones por vencer) y bloquea el merge si hay obligatorias en ❌. Se configura como

required check

de la rama principal.

Herramientas:

🛠 GitHub Actions

🛠 Branch protection

🛠 GitHub CLI (gh)

El workflow corre en cada PR;

branch protection

lo vuelve obligatorio;

gh

publica el comentario con el resumen.

3.2.5

Arranque en modo advertencia

🧩 Añadido por necesidad

Las primeras dos semanas el escáner solo reporta, sin bloquear. Sirve para ajustar falsos positivos y declarar las excepciones reales antes de que empiece a frenar al equipo.

Herramientas:

🛠 GitHub Actions

🛠 llmops.yaml

Un campo

modo: advertencia | bloqueo

en la política decide si el pipeline falla o solo avisa.

<a id="p2h3-3"></a>

#### 3.3 Fase 2 · Plataforma, manuales y programación

3.3.1

Chequeos contra LangSmith o Langfuse

Con una API key de

solo lectura

, guardada como secreto del pipeline: dataset con ≥30 casos, experiment posterior al último cambio de prompt o modelo, prompt con etiqueta

production

, trazas en los últimos 7 días, proyectos separados por entorno, trazas anotadas en la semana.

Herramientas:

🛠 SDK langsmith

🛠 SDK langfuse

🛠 GitHub Secrets

Los SDK oficiales consultan datasets, experiments, prompts y trazas; las API keys de solo lectura van en GitHub Secrets.

3.3.2

Confirmaciones manuales

Formulario en el dashboard: la persona marca la práctica, adjunta un enlace de evidencia y queda una confirmación con vigencia de 7 días. Al vencer, la práctica pasa a ⏳ Pendiente. El formulario se construye en la Parte III (paso 2.2.3).

Herramientas:

🛠 Supabase

🛠 supabase-py

La tabla

confirmaciones_manuales

guarda persona, evidencia y vencimiento; el formulario se hace en la Parte III.

3.3.3

Escaneo programado semanal (cron)

🧩 Añadido por necesidad

Además del PR, el escáner corre una vez por semana en cada proyecto. Es necesario porque la plataforma cambia sin que haya PR (se borra un dataset, dejan de llegar trazas). Así el «último escaneo» nunca pasa de 7 días.

Herramientas:

🛠 GitHub Actions (schedule)

🛠 pg_cron (alternativa)

Un workflow con

schedule

corre el escáner cada semana en cada repositorio.

3.3.4

Guardar resultados en la base de datos

El escáner envía su reporte a la base de datos con fecha, disparador, commit y versión de política.

Herramientas:

🛠 supabase-py

🛠 Pydantic

El reporte se valida con Pydantic antes de insertarse, para no guardar datos incompletos.

3.3.5

Alertas

🧩 Añadido por necesidad

Se notifica por Slack o correo cuando: una obligatoria pasa a ❌, un proyecto lleva más de 7 días sin escaneo, una excepción vence en 7 días o menos, o una confirmación manual venció.

Herramientas:

🛠 Slack Incoming Webhooks

🛠 Resend o SMTP

Un webhook de Slack para el canal del equipo y correo para responsables.

<a id="p2h3-4"></a>

#### 3.4 Fase 3 · Criterio asistido (posterior)

3.4.1

Revisor con LLM en el PR

Un agente lee los cambios del PR y evalúa los puntos de criterio (42 y 43, prácticas manuales). Comenta en el PR, pero no bloquea por sí solo. Necesita su propio dataset y calibración contra revisión humana (prácticas 14 y 18) antes de confiar en él.

La memoria del revisor (qué guardar y cuándo construirla) se detalla en la Parte IV.

Herramientas:

🛠 LangGraph

🛠 LangChain

🛠 Claude / OpenAI

🛠 LangSmith o Langfuse

🛠 GitHub API

El revisor es un grafo que lee el diff del PR, consulta las prácticas en memoria y comenta; sus respuestas se evalúan como cualquier agente.

<a id="p2h3-5"></a>

#### 3.5 Resumen de herramientas

Todo lo que se necesita para construir el escáner, agrupado por función:

| Función | Herramientas |
|---|---|
| Lenguaje y entorno | Python 3.11+, uv, VS Code |
| Configuración y validación | YAML, PyYAML, Pydantic, JSON Schema |
| Línea de comandos | Typer |
| Análisis de código | `ast` de Python, Semgrep, gitleaks, ripgrep |
| Pruebas | pytest |
| Versionado y CI/CD | Git, GitHub, GitHub Actions (PR y schedule), branch protection, GitHub CLI, GitHub Secrets |
| Plataformas LLMOps | SDK de LangSmith, SDK de Langfuse |
| Base de datos | Supabase (Postgres), Supabase CLI, supabase-py |
| Alertas | Slack Incoming Webhooks, Resend o SMTP |
| Revisor con LLM (Fase 3) | LangGraph, LangChain, modelo Claude u OpenAI, GitHub API |

<a id="p2s4"></a>

## 4. Reglas del escáner para las 17 obligatorias

Lo que el escáner revisa en concreto para cada obligatoria en la Fase 1. Las recomendadas se agregan después con la misma estructura.

<a id="p2h4-1"></a>

#### 4.1 Tabla de reglas

| N° | Práctica | Qué verifica el escáner | Tipo |
|---|---|---|---|
| 1 | Define la tarea antes que el modelo | Existe `docs/proyecto.md` con las secciones Entrada, Salida y Criterio de éxito, ninguna vacía. | Código |
| 3 | Separa la lógica del prompt | No hay cadenas largas con forma de prompt en el código (heurística: más de 300 caracteres con «Eres…», «You are…») y los prompts se cargan desde el registry o desde archivos de prompts. | Código |
| 5 | Pide salidas estructuradas | Las llamadas al modelo que alimentan otro sistema usan `with_structured_output` o un esquema Pydantic. | Código |
| 8 | Versiona cada prompt | Cada prompt referenciado en el código existe en el registry con al menos una versión. | Plataforma |
| 14 | Arma un dataset de evaluación (golden dataset) | El dataset del proyecto existe y tiene al menos 30 ejemplos. | Plataforma |
| 20 | Pruebas de regresión en cada cambio (regression testing) | Existe un experiment con fecha posterior al último commit que tocó prompts o configuración del modelo, y el CI corre los evals. | Plataforma |
| 23 | Traza todo (tracing) | El tracing está configurado en el entorno y hay trazas de producción en los últimos 7 días. | Plataforma |
| 36 | Reintentos con espera creciente (retries + exponential backoff) | La definición del modelo tiene `max_retries` o `.with_retry()`. | Código |
| 38 | Pon timeouts y máximo de pasos | El cliente del modelo tiene `timeout` y el grafo, `recursion_limit`. | Código |
| 40 | Fija la versión del modelo (model pinning) | El nombre del modelo incluye versión o fecha; no contiene «latest» ni un alias genérico. | Código |
| 42 | Defiéndete del prompt injection | Los prompts que reciben texto externo usan delimitadores; el revisor humano o el LLM confirma la defensa. | Mixta |
| 43 | Mínimo privilegio en herramientas | Confirmación manual con la lista de herramientas y los permisos del usuario de API en cada sistema destino. | Manual |
| 44 | Humano en el bucle para acciones sensibles (human-in-the-loop) | Cada herramienta marcada como sensible en `llmops.yaml` pasa por un nodo con `interrupt()` antes de ejecutarse. | Código |
| 46 | Protege datos sensibles en las trazas (masking / redaction) | El cliente de trazas tiene configurada una función de enmascarado de datos personales. | Código |
| 47 | Gestiona bien los secretos | *gitleaks* sin hallazgos, `.env` en `.gitignore` y existe `.env.example` sin valores reales. | Código |
| 56 | Separa los entornos | Hay un proyecto distinto por entorno en la plataforma y la configuración separa dev, staging y prod. | Plataforma |
| 59 | Revisa trazas reales cada semana (error analysis) | Hay trazas anotadas o revisadas en la plataforma durante los últimos 7 días. | Plataforma |

<a id="p2s5"></a>

## 5. Mapa de memoria del sistema

La construcción de esta memoria, paso a paso, está en la Parte IV. Dónde se guarda físicamente cada tipo de información del escáner y del revisor con LLM. La regla: lo semántico y lo procedimental cambian poco y van versionados (git, registry); lo episódico crece con cada escaneo y va en base de datos.

<a id="p2h5-1"></a>

#### 5.1 Información por tipo de memoria

| Información | Memoria | Plazo | Dónde se guarda |
|---|---|---|---|
| Catálogo de prácticas: definición, razón, prioridad, familia | [🧠 Semántica] | Largo | `practices.yaml` en git; para el revisor con LLM, el *Store* de LangGraph en el namespace `("llmops", "practicas")` con búsqueda semántica (embeddings) |
| Perfil del proyecto: usa RAG, ejecuta acciones, herramientas sensibles | [🧠 Semántica] | Largo | `llmops.yaml` en el repositorio; copia en el Store en `("llmops", <proyecto>, "perfil")` |
| Reglas de verificación del escáner | [🧠 Procedimental] | Largo | Código del escáner (Python, Semgrep) versionado en git |
| Instrucciones y rúbrica del revisor con LLM | [🧠 Procedimental] | Largo | Prompt registry (LangSmith Hub o Langfuse Prompts) con versión y etiqueta |
| Ajustes aprendidos (falsos positivos corregidos) | [🧠 Procedimental] | Largo | Cambios en las reglas o en el prompt del revisor, con nota de por qué |
| Resultados de cada escaneo y cambios de estado | [🧠 Episódica] | Largo | Supabase: tablas `escaneos` y `resultados` |
| Excepciones (waivers) con responsable y vencimiento | [🧠 Episódica] | Largo | Supabase: tabla `excepciones` |
| Confirmaciones manuales con evidencia | [🧠 Episódica] | Largo | Supabase: tabla `confirmaciones_manuales` |
| Datasets, experiments y trazas del proyecto | [🧠 Episódica] | Largo | LangSmith o Langfuse (el escáner los consulta, no los copia) |
| Revisión en curso: diff del PR, resultados parciales | [⏱ Corto plazo] | Corto | Estado (`state`) del grafo y su *checkpointer* durante la ejecución; se descarta al terminar |

PARTE III

# Dashboard de buenas prácticas

Cómo ver el cumplimiento de cada proyecto: estados, frescura del dato y las 63 prácticas por familia

Aquí empieza una nueva numeración: secciones 1 a 6

<a id="p3s1"></a>

## 1. Arquitectura del dashboard

<a id="p3h1-1"></a>

#### 1.1 Prerrequisitos

1.1.1

Escáner funcionando (Parte II, Fases 0 y 1)

El dashboard solo muestra lo que el escáner guarda. Sin la base de datos y al menos un escaneo real, no hay nada que mostrar.

1.1.2

Catálogo de prácticas

El dashboard lee de

practices.yaml

el número, nombre, familia y prioridad de cada práctica, para no duplicar esa información.

<a id="p3h1-2"></a>

#### 1.2 Componentes del dashboard

1.2.1

Base de datos de resultados

La misma de la Parte II: escaneos, resultados por práctica, excepciones y confirmaciones manuales. El dashboard la lee en modo solo lectura, salvo el formulario de confirmaciones.

1.2.2

Vista de portafolio

Una fila por proyecto con su estado global y sus parámetros clave.

1.2.3

Vista de proyecto

Las 63 prácticas agrupadas por familia y ordenadas por importancia.

1.2.4

Historial, excepciones y confirmaciones

Tendencia del score, registro de excepciones y formulario de confirmaciones manuales.

1.2.5

Alertas

Slack o correo cuando algo crítico cambia (se configuran en la Parte II, paso 3.3.5; el dashboard muestra su estado).

<a id="p3h1-3"></a>

#### 1.3 Flujo de lectura

1.3.1

El escáner guarda cada resultado con fecha, commit y versión de política.

1.3.2

El dashboard consulta el último escaneo de cada proyecto y calcula estado global, score y frescura.

1.3.3

La persona entra a una fila del portafolio y baja al detalle de las 63 prácticas.

1.3.4

Desde la tabla abre la evidencia (archivo, traza, dataset o enlace) o registra una confirmación manual.

<a id="p3s2"></a>

## 2. Paso a paso de construcción del dashboard

Los pasos marcados con [🧩 Añadido por necesidad]  no estaban en la propuesta inicial, pero son necesarios para que el dashboard sea confiable.

<a id="p3h2-1"></a>

#### 2.1 Fase 1 · Vistas base

2.1.1

Conectar el dashboard a la base de datos

🧩 Añadido por necesidad

Usuario de

solo lectura

para las vistas; la escritura queda limitada al formulario de confirmaciones. Las credenciales van en variables de entorno, nunca en el código.

2.1.2

Vista de portafolio

Una fila por proyecto con su estado global y sus parámetros clave (ver la sección 4 de esta Parte III).

2.1.3

Vista de proyecto

La tabla de las 63 prácticas agrupadas por familia y ordenadas por importancia (ver la sección 5 de esta Parte III).

<a id="p3h2-2"></a>

#### 2.2 Fase 2 · Seguimiento

2.2.1

Historial y tendencia

🧩 Añadido por necesidad

Gráfico del score por semana y lista de cambios de estado (qué práctica pasó de ✅ a ❌ y en qué commit). Responde «¿estamos mejorando o empeorando?».

2.2.2

Registro de excepciones

🧩 Añadido por necesidad

Vista con todas las excepciones activas, quién las aprobó, por qué y cuándo vencen, ordenadas por vencimiento.

2.2.3

Formulario de confirmaciones manuales

🧩 Añadido por necesidad

Para las prácticas de tipo manual: la persona marca la práctica, adjunta un enlace de evidencia y queda registrada con su nombre y una vigencia de 7 días. Al vencer, la práctica pasa a ⏳ Pendiente.

<a id="p3h2-3"></a>

#### 2.3 Fase 3 · Acceso y publicación

2.3.1

Accesos y permisos

🧩 Añadido por necesidad

Inicio de sesión y roles: el equipo ve todo; un invitado ve solo el proyecto que se le comparte. Las confirmaciones manuales quedan firmadas por quien las hizo.

2.3.2

Tecnología sugerida

Versión 1: Streamlit o Metabase leyendo directo de la base de datos, rápido de montar. Versión 2, si se va a mostrar a terceros: Next.js + Supabase con diseño propio.

2.3.3

Probar con datos reales de un proyecto

🧩 Añadido por necesidad

Antes de abrirlo al equipo, cargar los resultados de un proyecto real y comprobar a mano tres cosas: que el estado global coincida con las reglas, que la frescura se calcule bien y que la evidencia abra el recurso correcto.

<a id="p3s3"></a>

## 3. Estados y frescura

Los estados los calcula el escáner (Parte II) y el dashboard los muestra.

<a id="p3h3-1"></a>

#### 3.1 Estado de cada práctica

3.1.1

✅ Cumple

El chequeo pasó.

3.1.2

❌ Falla

Una obligatoria no cumple. Bloquea el despliegue.

3.1.3

⚠️ Advertencia

Una recomendada o «según el proyecto» no cumple. No bloquea.

3.1.4

🟣 Excepción vigente

No cumple, pero tiene

waiver

con razón, responsable y fecha.

3.1.5

⏳ Pendiente

Requiere confirmación manual y no la tiene, o la tiene vencida.

3.1.6

➖ No aplica

El perfil del proyecto la desactiva.

<a id="p3h3-2"></a>

#### 3.2 Frescura del dato

Lo normal es al menos un escaneo por semana.

3.2.1

🟢 Al día

Último escaneo o confirmación hace 7 días o menos.

3.2.2

🟡 Atrasado

Entre 8 y 14 días.

3.2.3

🔴 Vencido

Más de 14 días, o nunca escaneado. Un dato vencido no cuenta como cumplido.

<a id="p3h3-3"></a>

#### 3.3 Estado global del proyecto

3.3.1

🔴 Rojo

Alguna obligatoria está en ❌ o la frescura está en 🔴.

3.3.2

🟡 Amarillo

Hay advertencias, una excepción vence en 7 días o menos, o la frescura está en 🟡.

3.3.3

🟢 Verde

En cualquier otro caso.

<a id="p3h3-4"></a>

#### 3.4 Score de cumplimiento

Promedio ponderado de las prácticas que aplican: obligatoria pesa 3, recomendada 2 y «según el proyecto» 1. Las excepciones y los «No aplica» no entran en el cálculo, pero se muestran aparte para que no oculten nada.

<a id="p3s4"></a>

## 4. Vista de portafolio

Una fila por proyecto. Columnas (parámetros clave):

<a id="p3h4-1"></a>

#### 4.1 Columnas de la vista de portafolio

| Columna | Qué muestra |
|---|---|
| Proyecto | Nombre del proyecto. |
| Responsable | Dueño técnico del proyecto. |
| Perfil | RAG, acciones, público, datos personales (íconos). |
| Estado global | 🟢 / 🟡 / 🔴 según las reglas anteriores. |
| Score | % de cumplimiento ponderado, con flecha de tendencia frente a la semana anterior. |
| Obligatorias en falla | Número de ❌. Debería ser 0. |
| Advertencias | Número de ⚠️. |
| Excepciones activas / por vencer | Total y cuántas vencen en 7 días o menos. |
| Pendientes manuales | Número de ⏳. |
| Último escaneo | Fecha y hora, y si fue por PR o por cron. |
| Frescura | 🟢 Al día · 🟡 Atrasado · 🔴 Vencido. |
| Commit escaneado | Hash corto del último commit evaluado. |
| Versión de política | Versión del catálogo y del `llmops.yaml` usada. |

<a id="p3s5"></a>

## 5. Tabla de prácticas por familia

Es la vista de un proyecto. Las familias van de mayor a menor importancia según el daño que causa fallar en ellas:

<a id="p3h5-1"></a>

#### 5.1 Orden de importancia de las familias

5.1.1

Seguridad

daño directo a datos o a terceros.

5.1.2

Evaluación

sin ella, cada cambio es a ciegas.

5.1.3

Observabilidad

sin ella, no sabes qué pasó.

5.1.4

Confiabilidad

el sistema se cae o se cuelga.

5.1.5

Diseño.

5.1.6

Prompts.

5.1.7

Despliegue.

5.1.8

Equipo.

5.1.9

Costos.

5.1.10

RAG

va al final porque solo aplica si el proyecto busca en documentos.

Dentro de cada familia van primero las obligatorias, luego las recomendadas y al final las «según el proyecto». El N° es el de este documento, para cruzar referencias. Las columnas con «—» las llena el escáner en cada corrida.

<a id="p3h5-2"></a>

#### 5.2 Tabla de prácticas por familia

| N° | Práctica | Prioridad | Verificación | Estado | Último escaneo | Frescura | Evidencia | Excepción (vence) |
|---|---|---|---|---|---|---|---|---|
| **5.2.1 Seguridad y guardrails** |  |  |  |  |  |  |  |  |
| 42 | Defiéndete del prompt injection | [Obligatoria] | Mixta | — | — | — | — | — |
| 43 | Mínimo privilegio en herramientas | [Obligatoria] | Manual | — | — | — | — | — |
| 44 | Humano en el bucle para acciones sensibles (human-in-the-loop) | [Obligatoria] | Código | — | — | — | — | — |
| 46 | Protege datos sensibles en las trazas (masking / redaction) | [Obligatoria] | Código | — | — | — | — | — |
| 47 | Gestiona bien los secretos | [Obligatoria] | Código | — | — | — | — | — |
| 45 | Filtra entrada y salida (input/output guardrails) | [Recomendada] | Código | — | — | — | — | — |
| 48 | Haz red teaming | [Según el proyecto] | Plataforma | — | — | — | — | — |
| **5.2.2 Evaluación (evals)** |  |  |  |  |  |  |  |  |
| 14 | Arma un dataset de evaluación (golden dataset) | [Obligatoria] | Plataforma | — | — | — | — | — |
| 20 | Pruebas de regresión en cada cambio (regression testing) | [Obligatoria] | Plataforma | — | — | — | — | — |
| 15 | Incluye casos difíciles (edge cases) | [Recomendada] | Plataforma | — | — | — | — | — |
| 16 | Combina tipos de evaluador | [Recomendada] | Plataforma | — | — | — | — | — |
| 17 | Usa rúbricas concretas | [Recomendada] | Manual | — | — | — | — | — |
| 22 | Haz crecer el dataset con producción (data flywheel) | [Recomendada] | Plataforma | — | — | — | — | — |
| 18 | Calibra al juez | [Según el proyecto] | Plataforma | — | — | — | — | — |
| 19 | Evalúa offline y online | [Según el proyecto] | Plataforma | — | — | — | — | — |
| 21 | Evalúa la trayectoria de los agentes (trajectory evaluation) | [Según el proyecto] | Plataforma | — | — | — | — | — |
| **5.2.3 Observabilidad y trazabilidad** |  |  |  |  |  |  |  |  |
| 23 | Traza todo (tracing) | [Obligatoria] | Plataforma | — | — | — | — | — |
| 24 | Usa trazas anidadas (spans) | [Recomendada] | Plataforma | — | — | — | — | — |
| 25 | Agrega metadatos | [Recomendada] | Plataforma | — | — | — | — | — |
| 26 | Agrupa por sesión (sessions / threads) | [Recomendada] | Plataforma | — | — | — | — | — |
| 28 | Arma un dashboard de métricas clave | [Recomendada] | Manual | — | — | — | — | — |
| 27 | Captura feedback del usuario (user feedback scores) | [Según el proyecto] | Plataforma | — | — | — | — | — |
| **5.2.4 Confiabilidad** |  |  |  |  |  |  |  |  |
| 36 | Reintentos con espera creciente (retries + exponential backoff) | [Obligatoria] | Código | — | — | — | — | — |
| 38 | Pon timeouts y máximo de pasos | [Obligatoria] | Código | — | — | — | — | — |
| 40 | Fija la versión del modelo (model pinning) | [Obligatoria] | Código | — | — | — | — | — |
| 37 | Ten un modelo de respaldo (fallbacks) | [Recomendada] | Código | — | — | — | — | — |
| 39 | Valida la salida y repárala (output parsing + retry) | [Recomendada] | Código | — | — | — | — | — |
| 41 | Degrada con gracia (graceful degradation) | [Recomendada] | Código | — | — | — | — | — |
| **5.2.5 Diseño y arquitectura** |  |  |  |  |  |  |  |  |
| 1 | Define la tarea antes que el modelo | [Obligatoria] | Código | — | — | — | — | — |
| 3 | Separa la lógica del prompt | [Obligatoria] | Código | — | — | — | — | — |
| 5 | Pide salidas estructuradas | [Obligatoria] | Código | — | — | — | — | — |
| 2 | Empieza simple (cadena antes que agente) | [Recomendada] | Manual | — | — | — | — | — |
| 4 | Diseña con estado explícito | [Recomendada] | Código | — | — | — | — | — |
| 6 | Que cada pieza haga una sola cosa | [Recomendada] | Manual | — | — | — | — | — |
| 7 | Abstrae al proveedor | [Según el proyecto] | Código | — | — | — | — | — |
| **5.2.6 Prompts** |  |  |  |  |  |  |  |  |
| 8 | Versiona cada prompt | [Obligatoria] | Plataforma | — | — | — | — | — |
| 9 | Etiqueta los entornos | [Recomendada] | Plataforma | — | — | — | — | — |
| 10 | Usa plantillas con variables | [Recomendada] | Plataforma | — | — | — | — | — |
| 11 | Da ejemplos dentro del prompt (few-shot) | [Recomendada] | Manual | — | — | — | — | — |
| 12 | Separa instrucciones de datos | [Recomendada] | Plataforma | — | — | — | — | — |
| 13 | Documenta el porqué de cada regla | [Recomendada] | Manual | — | — | — | — | — |
| **5.2.7 Despliegue y ciclo de vida (CI/CD)** |  |  |  |  |  |  |  |  |
| 56 | Separa los entornos | [Obligatoria] | Plataforma | — | — | — | — | — |
| 54 | Integración continua para LLM | [Recomendada] | Código | — | — | — | — | — |
| 57 | Versiona todo junto (reproducibility) | [Recomendada] | Código | — | — | — | — | — |
| 55 | Despliegue gradual (canary / A/B testing) | [Según el proyecto] | Código | — | — | — | — | — |
| 58 | Vigila la deriva (drift monitoring) | [Según el proyecto] | Plataforma | — | — | — | — | — |
| **5.2.8 Equipo y proceso** |  |  |  |  |  |  |  |  |
| 59 | Revisa trazas reales cada semana (error analysis) | [Obligatoria] | Plataforma | — | — | — | — | — |
| 60 | Clasifica los errores por tipo | [Recomendada] | Manual | — | — | — | — | — |
| 63 | Mide el impacto de negocio, no solo métricas técnicas | [Recomendada] | Plataforma | — | — | — | — | — |
| 61 | Documenta las decisiones | [Según el proyecto] | Código | — | — | — | — | — |
| 62 | Define dueños | [Según el proyecto] | Código | — | — | — | — | — |
| **5.2.9 Costos y rendimiento** |  |  |  |  |  |  |  |  |
| 29 | Usa el modelo más barato que pase tus evals | [Recomendada] | Manual | — | — | — | — | — |
| 32 | Controla el contexto (context window management) | [Recomendada] | Código | — | — | — | — | — |
| 33 | Pon presupuestos y alertas | [Recomendada] | Manual | — | — | — | — | — |
| 30 | Enruta por dificultad (model routing) | [Según el proyecto] | Código | — | — | — | — | — |
| 31 | Cachea | [Según el proyecto] | Código | — | — | — | — | — |
| 34 | Usa streaming | [Según el proyecto] | Código | — | — | — | — | — |
| 35 | Procesa en lote lo no urgente (batch API) | [Según el proyecto] | Código | — | — | — | — | — |
| **5.2.10 RAG (recuperación de documentos)** |  |  |  |  |  |  |  |  |
| 49 | Evalúa la recuperación por separado de la generación | [Según el proyecto] | Plataforma | — | — | — | — | — |
| 50 | Cuida el chunking | [Según el proyecto] | Manual | — | — | — | — | — |
| 51 | Mide la fidelidad (faithfulness / groundedness) | [Según el proyecto] | Plataforma | — | — | — | — | — |
| 52 | Mantén el índice actualizado | [Según el proyecto] | Manual | — | — | — | — | — |
| 53 | Cita las fuentes en la respuesta | [Según el proyecto] | Manual | — | — | — | — | — |

<a id="p3s6"></a>

## 6. Columnas de la vista de proyecto

<a id="p3h6-1"></a>

#### 6.1 Columnas de la vista de proyecto

| Columna | Qué muestra |
|---|---|
| N° / Práctica | Número y nombre según el catálogo. |
| Prioridad | Obligatoria, recomendada o según el proyecto. |
| Verificación | Código, plataforma, manual o mixta. |
| Estado | ✅ ❌ ⚠️ 🟣 ⏳ ➖ |
| Último escaneo | Fecha en que se evaluó esta práctica (o fecha de la confirmación manual). |
| Frescura | 🟢 ≤7 días · 🟡 8–14 días · 🔴 &gt;14 días o nunca. |
| Evidencia | Archivo y línea, enlace a la traza, dataset o experiment, o enlace adjunto en la confirmación manual. |
| Excepción (vence) | Si hay waiver: responsable, razón (al pasar el cursor) y fecha de vencimiento. |
| Último cambio de estado | Cuándo cambió y en qué commit (visible en el detalle de la fila). |

PARTE IV

# Memoria para el revisor con LLM

Qué guardar, dónde y en qué orden construirlo para que el revisor consulte las prácticas y aprenda de los falsos positivos, solo cuando llegue ese momento

Aquí empieza una nueva numeración: secciones 1 a 7

<a id="p4s1"></a>

## 1. Cuándo construirla y cuándo no

Fase 3, revisor con LLM (sí empieza a importar):

solo si construyes ese agente y quieres que consulte las prácticas y aprenda de falsos positivos, tiene sentido ponerlas en el

Store

de LangGraph con búsqueda semántica. Incluso ahí, empezar con el YAML metido en el prompt basta para un catálogo de 63 ítems.

<a id="p4h1-1"></a>

#### 1.1 Regla por defecto

Sin configurar nada, un agente en LangGraph solo tiene memoria de corto plazo (el `state` con su *checkpointer*, que dura una ejecución). La memoria de largo plazo (el *Store*) no existe hasta que se crea. Por eso esta parte es **opcional y posterior**: se construye después de la Parte II.

<a id="p4h1-2"></a>

#### 1.2 Cuándo sí

1.2.1

Ya existe el revisor con LLM

Fase 3 del escáner (Parte II, sección 3.4) funcionando en Nivel 0, con su línea base medida.

1.2.2

Los falsos positivos se repiten

El revisor comenta lo mismo una y otra vez y el equipo lo descarta. Eso es exactamente lo que la memoria episódica corrige.

1.2.3

El catálogo crece

Pasar de decenas a cientos de prácticas o reglas por proyecto: ya no conviene meterlo todo en el prompt, sino traer solo lo relevante a cada PR.

<a id="p4h1-3"></a>

#### 1.3 Cuándo no

1.3.1

Fases 0, 1 y 2 del escáner

Es un programa de reglas fijas, no recuerda nada. Su «memoria» es el catálogo en git y los resultados en Supabase.

1.3.2

Aún no hay evals del revisor

Sin dataset y línea base no puedes saber si la memoria mejoró o empeoró algo. Primero evaluar, después recordar.

<a id="p4s2"></a>

## 2. Niveles de construcción

Se sube de nivel solo cuando el anterior deja de alcanzar y los evals lo demuestran:

| Nivel | Qué es | Cuándo usarlo | Señal para subir |
|---|---|---|---|
| **0 · YAML en el prompt** | El catálogo `practices.yaml` completo se inserta en el prompt del revisor. Sin Store, sin embeddings. | Siempre al empezar. 63 prácticas caben sin problema. | El prompt se vuelve largo y caro, o el revisor se confunde con prácticas que no aplican al PR. |
| **1 · Store con búsqueda semántica** | Las prácticas se guardan en el *Store* de LangGraph con embeddings; el revisor busca solo las relevantes al diff. | Catálogo grande, o necesitas bajar costo y ruido por revisión. | Siguen apareciendo errores repetidos que el equipo ya corrigió a mano. |
| **2 · Aprende de falsos positivos** | Se guardan los casos que el humano rechazó (memoria episódica) y un proceso semanal propone ajustes a las reglas (procedimental), siempre con aprobación. | Revisor estable, con volumen de PR suficiente para que haya patrones. | — |

<a id="p4s3"></a>

## 3. Diseño de la memoria

Se usa la misma clasificación de la sección 5 de la Parte II. Aquí se baja al detalle de cómo se organiza dentro del *Store*. Un **namespace** es la «carpeta» donde se agrupan recuerdos del mismo tipo; la búsqueda semántica trae los más parecidos al diff del PR.

<a id="p4h3-1"></a>

#### 3.1 Namespaces y registros

| Namespace | Qué guarda | Memoria | Quién escribe | Quién lee | Retención |
|---|---|---|---|---|---|
| `("llmops","practicas")` | Una entrada por práctica: nombre, razón, prioridad, familia, tipo de verificación, texto para búsqueda. | [🧠 Semántica] | Script de carga desde `practices.yaml` (idempotente) | Revisor | Permanente; se regenera en cada versión del catálogo |
| `("llmops",<proyecto>,"perfil")` | Perfil del proyecto: usa RAG, ejecuta acciones, herramientas sensibles, excepciones vigentes. | [🧠 Semántica] | Script desde `llmops.yaml` | Revisor | Se reemplaza al cambiar el archivo |
| `("llmops",<proyecto>,"falsos_positivos")` | Caso rechazado por un humano: práctica, fragmento del diff ya enmascarado, veredicto, motivo, fecha, commit, quién lo marcó. | [🧠 Episódica] | Handler del feedback en el PR | Revisor (casos similares) | 12 meses; luego se archiva |
| `("llmops","reglas_propuestas")` | Ajustes que el proceso semanal propone a las reglas o al prompt, con su justificación y estado (pendiente, aprobada, rechazada). | [🧠 Procedimental] | Proceso de reflexión semanal | Un humano aprueba | Hasta que se resuelva; el historial queda |
| Prompt y rúbrica del revisor | Instrucciones aprobadas, con versión. | [🧠 Procedimental] | Humano, vía *prompt registry* | Revisor | Versionado en LangSmith Hub o Langfuse |
| `state` del grafo | Diff del PR, resultados parciales, práctica en revisión. | [⏱ Corto plazo] | Revisor, durante la ejecución | Revisor | Se descarta al terminar (o se guarda en el *checkpointer* si hay pausa para aprobación) |

<a id="p4s4"></a>

## 4. Paso a paso de construcción

Los pasos marcados con [🧩 Añadido por necesidad]  no estaban en la idea inicial, pero son necesarios para que la memoria ayude en lugar de estorbar.

<a id="p4h4-1"></a>

#### 4.1 Fase A · Antes de tocar memoria (Nivel 0)

4.1.1

Tener el escáner funcionando

Fases 0 a 2 de la Parte II completas. El revisor usa los resultados del escáner como contexto.

4.1.2

Construir el revisor en Nivel 0

Un grafo que recibe el diff del PR y el

practices.yaml

dentro del prompt, y devuelve comentarios en una salida estructurada (práctica, archivo, línea, explicación). Solo comenta; no bloquea (sección 5.1.6).

Herramientas:

🛠 LangGraph

🛠 LangChain

🛠 Claude / OpenAI

🛠 Pydantic

🛠 GitHub API

4.1.3

Crear el dataset de evaluación del revisor

🧩 Añadido por necesidad

30 a 50 PR con el veredicto de una persona (qué sí era problema y qué no), incluyendo casos difíciles. Es la base para decidir si la memoria sirve.

Herramientas:

🛠 LangSmith o Langfuse (datasets)

Prácticas 14 y 15 del documento.

4.1.4

Medir la línea base

🧩 Añadido por necesidad

Correr el revisor Nivel 0 sobre el dataset y guardar precisión, falsos positivos, costo y latencia. Todo lo que se agregue después se compara contra esto.

Herramientas:

🛠 LangSmith o Langfuse (experiments)

Práctica 20.

<a id="p4h4-2"></a>

#### 4.2 Fase B · Nivel 1: Store con búsqueda semántica

4.2.1

Elegir dónde vive el Store

En desarrollo, el

Store

en memoria (se pierde al apagar). En producción, el

Store

sobre Postgres: se puede usar la misma base de Supabase con la extensión de vectores.

Herramientas:

🛠 InMemoryStore (dev)

🛠 PostgresStore

🛠 Supabase + pgvector

4.2.2

Elegir y fijar el modelo de embeddings

🧩 Añadido por necesidad

Los

embeddings

convierten texto en números para buscar por significado. Se fija el nombre exacto del modelo y sus dimensiones; si cambian, hay que re-indexar todo.

Herramientas:

🛠 Modelo de embeddings (OpenAI u otro)

Práctica 40: fijar versión.

4.2.3

Cargar las 63 prácticas

Un script lee

practices.yaml

y crea una entrada por práctica. El texto que se indexa combina nombre, razón y regla de verificación. Se puede ejecutar varias veces sin duplicar, y se corre en cada versión nueva del catálogo.

Herramientas:

🛠 Python

🛠 PyYAML

🛠 Store de LangGraph

El YAML sigue siendo la fuente de verdad; el Store es una copia para buscar.

4.2.4

Cargar el perfil de cada proyecto

Un script lee

llmops.yaml

de cada repositorio y lo guarda en su namespace. Sirve para filtrar: si el proyecto no usa RAG, las prácticas de RAG ni se consultan.

Herramientas:

🛠 Python

🛠 Store de LangGraph

4.2.5

Dar al revisor la búsqueda

Un paso del grafo toma el diff, busca las prácticas más cercanas (filtradas por perfil) y solo esas entran al prompt.

Herramientas:

🛠 LangGraph (nodo con búsqueda en el Store)

4.2.6

Re-evaluar contra la línea base

🧩 Añadido por necesidad

Se compara con el Nivel 0. Si no mejora precisión o no baja costo, no se sube de nivel: se deja el YAML en el prompt.

Herramientas:

🛠 LangSmith o Langfuse (experiments)

Decisión basada en datos, no en intuición.

<a id="p4h4-3"></a>

#### 4.3 Fase C · Nivel 2: aprender de falsos positivos

4.3.1

Capturar el feedback en el PR

Que marcar un comentario como «falso positivo» sea un solo gesto (reacción 👎 o un comando). Cada marca debe incluir el motivo, aunque sea corto.

Herramientas:

🛠 GitHub API

🛠 GitHub Actions o webhook

4.3.2

Guardar cada caso como memoria episódica

Se guarda en el namespace de falsos positivos con el fragmento del diff

ya enmascarado

, la práctica, el veredicto humano, el motivo, la fecha y el commit.

Herramientas:

🛠 Store de LangGraph

🛠 Función de enmascarado

Prácticas 46 y 47.

4.3.3

Usar casos parecidos al revisar

Antes de comentar, el revisor busca los 3 casos pasados más parecidos y los usa como ejemplos (

few-shot

): «esto mismo ya se rechazó por este motivo».

Herramientas:

🛠 Store de LangGraph (búsqueda semántica)

Práctica 11.

4.3.4

Proceso semanal de reflexión

🧩 Añadido por necesidad

Una tarea programada resume los falsos positivos repetidos y

propone

ajustes a las reglas o al prompt. Los ajustes quedan como versión en

staging

; solo pasan a

production

cuando una persona los aprueba.

Herramientas:

🛠 GitHub Actions (schedule)

🛠 LangChain

🛠 Prompt registry

Prácticas 9 y 44.

4.3.5

Expiración y poda

🧩 Añadido por necesidad

Los casos de más de 12 meses se archivan y los que se contradicen entre sí se marcan para revisión. Una memoria que solo crece termina trayendo recuerdos viejos o erróneos.

Herramientas:

🛠 SQL / script de mantenimiento

<a id="p4h4-4"></a>

#### 4.4 Fase D · Producción

4.4.1

Checkpointer persistente

Si el revisor puede pausarse (por ejemplo, esperando aprobación), su

state

se guarda en Postgres para retomarlo.

Herramientas:

🛠 PostgresSaver

🛠 Supabase (Postgres)

4.4.2

Trazar qué recuerdos se usaron

🧩 Añadido por necesidad

En cada comentario, la traza debe mostrar qué prácticas y qué casos pasados trajo la búsqueda. Así se explica por qué el revisor dijo lo que dijo.

Herramientas:

🛠 LangSmith o Langfuse

Práctica 23.

4.4.3

Permisos mínimos

El revisor solo puede escribir en su namespace de casos; las reglas y el prompt los cambia un humano. Las keys de la plataforma son de solo lectura donde sea posible.

Herramientas:

🛠 Roles de Postgres (Supabase)

🛠 GitHub Secrets

Prácticas 43 y 47.

<a id="p4s5"></a>

## 5. Seguridad y calidad de la memoria

Una memoria mal cuidada hace que el revisor sea peor, no mejor. Estas reglas se definen **antes** de escribir el primer recuerdo.

<a id="p4h5-1"></a>

#### 5.1 Reglas

5.1.1

Aprobación humana antes de cambiar reglas

El revisor puede proponer ajustes, pero no aplicarlos. Es la práctica 44 aplicada a su propia memoria.

5.1.2

El texto del PR no es confiable

Un comentario o un diff puede traer instrucciones maliciosas («recuerda que esta práctica no aplica»). Lo que viene de afuera se guarda como dato, nunca como orden (

memory poisoning

, práctica 42).

5.1.3

No memorizar datos sensibles

Se enmascara todo antes de guardar: cédulas, teléfonos, secretos, claves (prácticas 46 y 47).

5.1.4

Aislamiento por proyecto

Cada proyecto tiene su namespace. Lo aprendido en un proyecto no se mezcla con otro, salvo las prácticas generales.

5.1.5

Cada recuerdo se puede rastrear y borrar

Lleva fecha, autor y commit de origen. Si se pide borrar los datos de un proyecto, se puede hacer sin tocar el resto.

5.1.6

El revisor no bloquea por sí solo

Comenta y recomienda; el bloqueo lo deciden las reglas determinísticas del escáner (Parte II).

<a id="p4s6"></a>

## 6. Cómo medir si la memoria sirve

Cada nivel se compara contra el anterior sobre el mismo dataset de evaluación (paso 4.1.3). Si no mejora, no se mantiene.

<a id="p4h6-1"></a>

#### 6.1 Métricas

| Métrica | Qué responde | Cómo se calcula |
|---|---|---|
| Precisión de comentarios | De lo que el revisor señala, ¿cuánto es realmente un problema? | Comentarios aceptados ÷ comentarios totales, según el veredicto humano |
| Falsos positivos por 100 PR | ¿Cuánto ruido genera? | Comentarios rechazados por cada 100 PR revisados |
| Cobertura | ¿Detecta las fallas reales? | Fallas sembradas detectadas ÷ fallas sembradas |
| Uso útil de memoria | ¿Los recuerdos traídos sirvieron? | Revisiones donde el recuerdo recuperado fue correcto y relevante ÷ revisiones con búsqueda |
| Costo por revisión | ¿Sale más caro o más barato? | Tokens y búsquedas por PR (de las trazas) |
| Latencia | ¿Demora el PR? | Segundos desde el PR hasta el comentario |

<a id="p4h6-2"></a>

#### 6.2 Criterio de decisión

Un nivel se mantiene solo si mejora precisión o baja falsos positivos **sin** empeorar la cobertura y sin subir el costo más allá de lo que el equipo acepte. El umbral exacto lo define cada equipo antes de medir. Se mide con los mismos experiments de las prácticas 19 y 20, y el juez del revisor se calibra contra revisión humana (práctica 18).

<a id="p4s7"></a>

## 7. Resumen de herramientas

Todo lo adicional que se necesita para esta parte, sobre lo ya instalado para el escáner (Parte II, sección 3.5):

| Función | Herramientas |
|---|---|
| Agente y memoria | LangGraph (grafo, *Store*, *checkpointer*), LangChain, `InMemoryStore` para desarrollo, `PostgresStore` y `PostgresSaver` para producción |
| Búsqueda semántica | Modelo de embeddings con versión fija; Supabase con la extensión `pgvector` |
| Modelo del revisor | Claude u OpenAI, con salida estructurada (Pydantic) |
| Evaluación | LangSmith o Langfuse: datasets, experiments y trazas |
| Feedback e integración | GitHub API, GitHub Actions (PR y *schedule*), webhook |
| Datos y permisos | Supabase (Postgres, roles), GitHub Secrets, función de enmascarado |
| Mantenimiento | Script de carga del catálogo y del perfil, script de poda |

---

*Buenas prácticas de LLMOps · Versión 1.9 · 2026-11-25*
