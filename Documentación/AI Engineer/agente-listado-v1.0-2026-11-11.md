> Versión en Markdown de `Documentación/AI Engineer/agente-listado-v1.0-2026-11-11.html`, para que los agentes la lean con menos tokens. Si el HTML cambia, hay que regenerar este archivo.

# Agente listado

Listado completo de punta a punta de lo que debe tener un agente: 88 conceptos numerados, cada uno con su pertenencia (LLM, Arnés, RAG, LLMOps).

**Versión 1.0 · 2026-11-11**

## Índice

- 1. Cómo leer este listado
- 2. Agent = Model + Harness
- 3. Task Definition & Scope (definición del agente)
- 4. LLM (el modelo)
- 5. The Four Loops (los cuatro loops)
   - 5.1 Resumen de los cuatro loops
   - 5.2 Agent Loop (Loop 1)
   - 5.3 Verification Loop (Loop 2)
   - 5.4 Event-Driven Loop (Loop 3)
   - 5.5 Hill Climbing Loop (Loop 4)
- 6. Context Engineering (ingeniería de contexto)
- 7. RAG — Retrieval-Augmented Generation (conocimiento externo)
- 8. Tools (las herramientas)
- 9. Memory (memoria)
- 10. Planning & Multi-Agent (planeación y multiagente)
- 11. Human-in-the-Loop & Safety (control humano y seguridad)
- 12. Observability (observabilidad)
- 13. Evals (evaluación)
- 14. Deployment & Operations (despliegue y operación)
- 15. Business Integration (integración con el negocio)
- 16. Resumen y jerarquía
- 17. Checklist para el proyecto
   - 17.1 Resumen y cómo leerlo
   - 17.2 Definición del agente (conceptos 1 a 5)
   - 17.3 LLM (conceptos 6 a 10)
   - 17.4 Los cuatro loops (conceptos 11 a 26)
   - 17.5 Ingeniería de contexto (conceptos 27 a 32)
   - 17.6 RAG (conceptos 33 a 42)
   - 17.7 Herramientas (conceptos 43 a 49)
   - 17.8 Memoria (conceptos 50 a 54)
   - 17.9 Planeación y multiagente (conceptos 55 a 59)
   - 17.10 Control humano y seguridad (conceptos 60 a 66)
   - 17.11 Observabilidad (conceptos 67 a 71)
   - 17.12 Evals (conceptos 72 a 77)
   - 17.13 Despliegue y operación (conceptos 78 a 84)
   - 17.14 Integración con el negocio (conceptos 85 a 88)
   - 17.15 Lo necesario que falta, por grupos

## 1. Cómo leer este listado

Cada concepto lleva un número (1 a 88) y una o más etiquetas que dicen a qué pertenece. Un concepto puede tener varias etiquetas cuando toca más de un mundo.

| Etiqueta | Qué significa | Ejemplo |
|---|---|---|
| LLM | Tiene que ver con el modelo en sí: el cerebro que razona y decide. | Elegir el modelo, la temperature |
| Arnés | Es parte del arnés (*harness*): todo lo que rodea al modelo para que trabaje bien. | Loops, tools, memoria, contexto |
| RAG | Es parte de *Retrieval-Augmented Generation*: buscar en documentos propios y dárselos al modelo. | Chunking, embeddings, re-ranking |
| LLMOps | Es LLMOps: operar, observar, evaluar, desplegar y mantener el agente en producción. | Trazas, evals, despliegue, costos |
| Previo | Se decide antes de construir; no es una pieza del agente todavía. | Objetivo, criterio de éxito |

**Nota:** RAG se implementa dentro del arnés (como una tool o un paso del flujo) y LLMOps rodea todo el ciclo de vida; por eso se muestran como etiquetas separadas, con el arnés como contenedor de lo que corre.

## 2. Agent = Model + Harness

La fórmula base del agente.

- [LLM] **Model (LLM):** el cerebro que razona y decide. No está dentro del arnés: el arnés lo rodea.
- [Arnés] **Harness (arnés):** todo lo que no es el modelo: loops, tools, memoria, contexto, reglas y verificación.
- [RAG] **RAG:** forma de darle al modelo conocimiento que no tiene, buscándolo en tus documentos.
- [LLMOps] **LLMOps:** lo que mantiene el agente sano en producción y lo mejora con datos.

## 3. Task Definition & Scope (definición del agente)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **1** | Previo | Objetivo y alcance (*scope*) | Qué resuelve el agente y qué no. |
| **2** | Previo · LLMOps | Criterio de éxito (*success criteria*) | Cómo sabes que lo hizo bien, con un número. |
| **3** | Previo · Arnés | Nivel de autonomía (*autonomy level*) | Qué hace solo y qué necesita aprobación de una persona. |
| **4** | Previo · Arnés | Arquitectura: agente libre (`create_agent`) o workflow (LangGraph) | Si improvisa los pasos o sigue un camino fijo. |
| **5** | Previo | Canales (*interfaces*) | Por dónde habla con la gente: WhatsApp, web, correo, API. |

## 4. LLM (el modelo)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **6** | LLM | Model selection | Escoger el cerebro según calidad, velocidad y precio. |
| **7** | Arnés · LLM | Model routing | Lo fácil va al modelo barato y lo difícil al potente; lo decide el arnés. |
| **8** | LLM | Parámetros (*temperature, max_tokens*) | Qué tan creativo o predecible responde y cuánto puede escribir. |
| **9** | Arnés · LLM | Structured output | Obligar al modelo a responder con un formato fijo, no en texto libre. |
| **10** | Arnés · LLM | Model fallback | Un cerebro de repuesto si el principal se cae. |

## 5. The Four Loops (los cuatro loops)

### 5.1 Resumen de los cuatro loops

| Loop | Pertenece a | En simple | Término técnico | Frecuencia |
|---|---|---|---|---|
| **1** | Arnés | Trabaja: el modelo y las tools se alternan hasta responder | *Agent / orchestration loop* | Por tarea |
| **2** | Arnés | Revisa: un revisor califica y devuelve notas | *Verification loop* | Por intento |
| **3** | Arnés | Dispara: un evento despierta al agente y se aplica el resultado | *Event-driven loop* | Por evento |
| **4** | LLMOps · Arnés | Mejora: lee las trazas y cambia el arnés | *Hill climbing loop* | Por lote de trazas |

Los loops 1, 2 y 3 son el *runtime* del arnés. El Loop 4 es el único que cambia el arnés en lugar de solo usarlo.

### 5.2 Agent Loop (Loop 1)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **11** | Arnés | ReAct | Piensa, usa una herramienta, mira el resultado y repite. |
| **12** | Arnés | Stop condition | Sabe cuándo ya terminó. |
| **13** | Arnés | max_iterations / recursion_limit | Un tope de vueltas para que no gire infinito. |
| **14** | Arnés | Hooks / middleware | Puntos donde metes reglas antes o después de cada paso. |

### 5.3 Verification Loop (Loop 2)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **15** | Arnés · LLM | Grader (código, *LLM-as-judge* o persona) | Un revisor califica el resultado; puede ser otro modelo. |
| **16** | Arnés | Rubric | La lista exacta de criterios para calificar. |
| **17** | Arnés | Retry with feedback (`max_retries`) | Si no pasa, vuelve con notas para corregir. |
| **18** | Arnés · LLM | Self-correction / reflection | El agente revisa su propio trabajo. |

### 5.4 Event-Driven Loop (Loop 3)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **19** | Arnés | Triggers | Algo que pasa (webhook, cron, mensaje) y despierta al agente. |
| **20** | Arnés | Queues | Una fila de espera para no perder avisos. |
| **21** | Arnés | Side effects / actuation | Lo que el agente cambia en el mundo: escribir en el ERP, enviar un mensaje. |
| **22** | Arnés | Idempotency | Si el mismo aviso llega dos veces, no trabaja dos veces. |

### 5.5 Hill Climbing Loop (Loop 4)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **23** | LLMOps | Analyze production traces | Leer el registro paso a paso de los casos reales. |
| **24** | LLMOps | Identify recurring issues | Encontrar las fallas que se repiten, no el caso raro. |
| **25** | LLMOps · Arnés | Update prompt, tools, grader, routing o límites | Corregir la pieza del arnés que causa el problema. |
| **26** | LLMOps | Regression evals | Probar que el arreglo sirvió y no dañó otra cosa. |

## 6. Context Engineering (ingeniería de contexto)

El modelo solo ve su ventana de contexto, y esta se degrada al llenarse.

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **27** | Arnés · LLM | System prompt | Las instrucciones base: rol, reglas y formato. |
| **28** | Arnés · LLM | Context engineering (*context rot*) | Decidir qué ve el modelo; si le metes demasiado, se confunde. |
| **29** | Arnés | Summarization / trimming | Resumir o recortar lo viejo. |
| **30** | Arnés | Context offloading | Guardar lo grande afuera y pasar solo el resumen. |
| **31** | LLMOps · LLM | Prompt caching | Reusar la parte fija del prompt para pagar menos y responder más rápido. |
| **32** | Arnés · LLM | Few-shot examples | Ejemplos de buenas respuestas dentro del prompt. |

## 7. RAG — Retrieval-Augmented Generation (conocimiento externo)

La lógica: el modelo no conoce tus documentos; se los buscas y se los pasas justo cuando los necesita.

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **33** | RAG | Ingestion / loaders | Cargar tus documentos: PDFs, manuales, políticas. |
| **34** | RAG | Chunking | Partir los documentos en pedazos con sentido. |
| **35** | RAG · LLM | Embeddings | Convertir texto en números que capturan el significado. |
| **36** | RAG | Vector store | La biblioteca donde se buscan esos pedazos (pgvector, Pinecone, Chroma). |
| **37** | RAG | Retrieval (semántica, híbrida, metadatos) | Traer los pedazos más útiles para la pregunta. |
| **38** | RAG | Re-ranking | Reordenar los resultados y quedarse con los mejores. |
| **39** | RAG · LLM | Query rewriting / multi-query | Reformular la pregunta para buscar mejor. |
| **40** | RAG · Arnés | Agentic RAG | El agente decide cuándo y qué buscar. |
| **41** | RAG · LLM | Grounding & citations | Responder solo con lo encontrado y citar la fuente. |
| **42** | RAG · LLMOps | RAG evaluation (*faithfulness, context recall*) | Medir si encuentra lo correcto y si responde fiel a lo encontrado. |

## 8. Tools (las herramientas)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **43** | Arnés · LLM | Tool definition | Herramienta con nombre, para qué sirve y qué datos pide; el modelo elige por la descripción. |
| **44** | Arnés | Tool output shaping | Que devuelva solo lo útil. |
| **45** | Arnés | Tool error handling | Si falla, se lo dice al modelo en vez de romperse. |
| **46** | Arnés | Timeouts y retries | Límites de espera y reintentos. |
| **47** | Arnés | MCP (*Model Context Protocol*) | Un enchufe estándar para conectar herramientas como Gmail, Supabase o un ERP. |
| **48** | Arnés | Code execution (sandbox) | Ejecutar código en un espacio aislado. |
| **49** | Arnés | Read vs. write tools | Las que leen son libres; las que escriben piden permiso. |

## 9. Memory (memoria)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **50** | Arnés | Short-term memory (*thread*, *checkpointer*) | Recordar la conversación actual. |
| **51** | Arnés · RAG | Long-term memory (*store*) | Recordar entre conversaciones; se consulta como una búsqueda. |
| **52** | Arnés | Tipos: *semantic, episodic, procedural* | Hechos, casos pasados y formas de hacer las cosas. |
| **53** | Arnés | State | Las variables que viajan por el grafo en LangGraph. |
| **54** | Arnés | Durable execution | Si se cae a mitad, sigue donde iba. |

## 10. Planning & Multi-Agent (planeación y multiagente)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **55** | Arnés · LLM | Planning / to-do list | Hacer la lista de pasos antes de actuar. |
| **56** | Arnés · LLM | Subagents | Especialistas con su propio espacio de trabajo; cada uno usa un modelo. |
| **57** | Arnés | Patrones: *supervisor, handoffs, swarm* | Un coordinador reparte, o se pasan la tarea entre ellos. |
| **58** | Arnés | Deep Agents | Plan + archivos + subagentes para tareas largas. |
| **59** | Arnés | Long-running tasks | Tareas que duran horas o corren en segundo plano. |

## 11. Human-in-the-Loop & Safety (control humano y seguridad)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **60** | Arnés | Interrupt / approval | Pausa para que una persona apruebe, edite o rechace. |
| **61** | Arnés | Input guardrails | Filtrar lo que entra: *prompt injection*, datos sensibles, temas fuera de alcance. |
| **62** | Arnés | Output guardrails | Revisar lo que sale: formato, topes de negocio, datos personales. |
| **63** | Arnés | Least privilege | Darle solo los permisos que necesita. |
| **64** | LLMOps | Secrets management | Guardar las llaves en un lugar seguro, nunca en el prompt. |
| **65** | LLMOps · Arnés | Audit log | Registro de quién aprobó qué y cuándo. |
| **66** | LLMOps | Compliance (Habeas Data, Ley 1581) | Cumplir las normas de datos personales y su retención. |

## 12. Observability (observabilidad)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **67** | LLMOps | Tracing (LangSmith, Langfuse) | Grabar cada paso de cada caso. |
| **68** | LLMOps | Métricas | Números de salud: tiempo, tokens, costo, errores, aprobación al primer intento. |
| **69** | LLMOps | User feedback | El usuario califica la respuesta (👍/👎) y queda ligado a la traza. |
| **70** | LLMOps | Alerting | Avisar cuando algo se dispara. |
| **71** | LLMOps | Annotation queues | Personas revisando casos para crear datos de evaluación. |

## 13. Evals (evaluación)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **72** | LLMOps | Golden dataset | Casos reales con la respuesta correcta. |
| **73** | LLMOps | Offline evals | Examen antes de salir a producción. |
| **74** | LLMOps | Online evals | Calificar casos reales en producción. |
| **75** | LLMOps | Trajectory evals | Revisar el camino (tools correctas en orden correcto), no solo la respuesta. |
| **76** | LLMOps | Regression tests | Que un arreglo no rompa otra cosa. |
| **77** | LLMOps | Experiments / A-B | Comparar dos versiones, por ejemplo prompt v1 contra v2. |

## 14. Deployment & Operations (despliegue y operación)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **78** | LLMOps | Deployment | Poner el agente en un servidor: LangGraph Platform, FastAPI o serverless. |
| **79** | LLMOps | Streaming | Mostrar la respuesta mientras se escribe. |
| **80** | LLMOps | Scaling & concurrency | Atender a muchos usuarios al tiempo. |
| **81** | LLMOps | Cost control | Presupuestos y límites de uso. |
| **82** | LLMOps | Versioning | Saber qué versión de prompts, tools y grafo está corriendo. |
| **83** | LLMOps | CI/CD con evals | No se publica si el examen baja. |
| **84** | LLMOps | Graceful degradation | Si cae el ERP, el agente lo dice y deja el pedido en cola. |

## 15. Business Integration (integración con el negocio)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **85** | LLMOps · Arnés | Connectors | Conexiones con los sistemas del negocio: ERP, CRM, correo, WhatsApp. |
| **86** | LLMOps | Data contracts / schemas | Acordar el formato exacto de los datos entre el ERP y el agente. |
| **87** | LLMOps | Agent UX | Cómo lo ve y lo usa la persona, y cómo corrige. |
| **88** | LLMOps | Impact measurement | Medir horas ahorradas, errores evitados y tiempo de respuesta. |

## 16. Resumen y jerarquía

**Agent = Model + Harness.** El arnés contiene los loops, el contexto, el RAG, las tools, la memoria y los controles. Los loops 1, 2 y 3 son el runtime; el Loop 4 lee las trazas de la observabilidad y las evals, y mejora todo lo demás.

| Etiqueta | Conceptos que la tienen |
|---|---|
| Arnés | 47 de 88 |
| LLM | 17 de 88 |
| RAG | 11 de 88 |
| LLMOps | 32 de 88 |
| Previo | 5 de 88 |

La suma supera 88 porque un concepto puede tener más de una etiqueta.

## 17. Checklist para el proyecto

Estado de los 88 conceptos para la parte del proyecto que construye los agentes: el departamento **AI Engineering** (la fábrica de agentes), corriendo en la máquina local de Juanse. Es una foto del **2026-11-11** y cambia a medida que avanza el proyecto. Para actualizarla se cambia aquí y se regenera el `.md`. El criterio de «necesario» es del proyecto y se puede discutir.

### 17.1 Resumen y cómo leerlo

| Marca | Qué significa |
|---|---|
| ✅ Llevamos | Ya lo tenemos y funciona. |
| ❌ Falta | No existe, o lo que hay no alcanza. |
| 🔴 Necesario | Lo necesita esta parte del proyecto en esta etapa: la fábrica de agentes corriendo en la máquina de Juanse, con Juanse como único usuario. |
| ⚪ No necesario | Todavía no hace falta. Puede pasar a necesario más adelante. |

**Cuántos llevamos**

| Grupo | Conceptos | Llevamos | Faltan |
|---|---|---|---|
| **Necesarios** | 63 | 44 | **19** |
| No necesarios | 25 | 1 | 24 |
| **Todos** | 88 | **45** | 43 |

**Avance por sección**

| Sección | Conceptos | Llevamos | Necesarios | Necesarios que llevamos | Necesarios que faltan |
|---|---|---|---|---|---|
| Definición del agente | 1 a 5 | 4 de 5 | 5 | 4 | 1 |
| LLM | 6 a 10 | 2 de 5 | 2 | 2 | 0 |
| Los cuatro loops | 11 a 26 | 7 de 16 | 13 | 7 | 6 |
| Ingeniería de contexto | 27 a 32 | 3 de 6 | 4 | 3 | 1 |
| RAG | 33 a 42 | 7 de 10 | 8 | 7 | 1 |
| Herramientas | 43 a 49 | 5 de 7 | 6 | 5 | 1 |
| Memoria | 50 a 54 | 3 de 5 | 5 | 3 | 2 |
| Planeación y multiagente | 55 a 59 | 3 de 5 | 3 | 3 | 0 |
| Control humano y seguridad | 60 a 66 | 5 de 7 | 6 | 5 | 1 |
| Observabilidad | 67 a 71 | 3 de 5 | 2 | 2 | 0 |
| Evals | 72 a 77 | 0 de 6 | 4 | 0 | 4 |
| Despliegue y operación | 78 a 84 | 2 de 7 | 3 | 2 | 1 |
| Integración con el negocio | 85 a 88 | 1 de 4 | 2 | 1 | 1 |

### 17.2 Definición del agente (conceptos 1 a 5)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **1** | Objetivo y alcance | Está en CLAUDE.md y en cada ficha |
| ✅ Llevamos | 🔴 Necesario | **2** | Criterio de éxito con número | Seis criterios con número en criterios-de-exito.md; el lanzador los califica |
| ✅ Llevamos | 🔴 Necesario | **3** | Nivel de autonomía | Nada se aplica sin aprobación de Juanse |
| ✅ Llevamos | 🔴 Necesario | **4** | Agente libre o workflow | Grafo fijo; el agente decide dentro de su paso |
| ❌ Falta | 🔴 Necesario | **5** | Canales | Terminal lista (correr_fabrica.py); falta el chat de Recepción |

### 17.3 LLM (conceptos 6 a 10)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **6** | Elección de modelo | Opus para 3 agentes, Sonnet para 9 |
| ❌ Falta | ⚪ No necesario | **7** | Enrutamiento de modelos | El modelo va fijo por rol; alcanza |
| ❌ Falta | ⚪ No necesario | **8** | Parámetros (temperature, max_tokens) | Hay tope de tokens; la temperature no se puede fijar |
| ✅ Llevamos | 🔴 Necesario | **9** | Salida estructurada | Resultado en JSON con esquema |
| ❌ Falta | ⚪ No necesario | **10** | Modelo de respaldo | Si algo falla, la corrida termina «fallida» |

### 17.4 Los cuatro loops (conceptos 11 a 26)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **11** | ReAct (pensar, usar herramienta, repetir) | Lo hace Claude Code; visto en las 12 pruebas |
| ✅ Llevamos | 🔴 Necesario | **12** | Condición de parada | El agente entrega el resultado y termina |
| ✅ Llevamos | 🔴 Necesario | **13** | Tope de vueltas del loop | 30 turnos por paso; probado con Claude Code |
| ✅ Llevamos | 🔴 Necesario | **14** | Hooks / middleware | La guardia revisa cada uso de herramienta |
| ❌ Falta | 🔴 Necesario | **15** | Grader (quien califica) | Revisores con rúbrica escrita; falta medirlos en una corrida |
| ✅ Llevamos | 🔴 Necesario | **16** | Rúbrica | Dos rúbricas v1.0.0 (borrador), versionadas |
| ✅ Llevamos | 🔴 Necesario | **17** | Reintento con notas | Máx. 3 vueltas; probado solo con simulación |
| ❌ Falta | ⚪ No necesario | **18** | Autocorrección | Choca con la regla: quien escribe no revisa |
| ❌ Falta | ⚪ No necesario | **19** | Triggers (algo despierta al agente) | La fábrica arranca por encargo de Juanse |
| ✅ Llevamos | 🔴 Necesario | **20** | Colas | Cola de repositorios, máx. 3 activos |
| ❌ Falta | 🔴 Necesario | **21** | Efectos en el mundo | Falta integrar la rama que Juanse aprueba |
| ❌ Falta | ⚪ No necesario | **22** | Idempotencia | Solo importa cuando haya eventos |
| ❌ Falta | 🔴 Necesario | **23** | Analizar trazas | Hay trazas y monitor; falta el analista |
| ❌ Falta | 🔴 Necesario | **24** | Encontrar fallas repetidas | Depende del anterior |
| ❌ Falta | 🔴 Necesario | **25** | Corregir la pieza del arnés | Depende del anterior |
| ❌ Falta | 🔴 Necesario | **26** | Evals de regresión | Sin evals de agentes; las rúbricas son su base |

### 17.5 Ingeniería de contexto (conceptos 27 a 32)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **27** | System prompt | Ficha + reglas del piso, por agente |
| ❌ Falta | 🔴 Necesario | **28** | Ingeniería de contexto | Pasa resúmenes; sin estrategia medida |
| ❌ Falta | ⚪ No necesario | **29** | Resumir o recortar | Pasos cortos; Claude Code compacta solo |
| ✅ Llevamos | 🔴 Necesario | **30** | Sacar contexto afuera | Documentos a su carpeta; pasa el resumen |
| ✅ Llevamos | 🔴 Necesario | **31** | Caché de prompt | Lo hace Claude Code; se vieron 14 a 42 mil leídos |
| ❌ Falta | ⚪ No necesario | **32** | Ejemplos (few-shot) | Se agregan si una rúbrica los pide |

### 17.6 RAG (conceptos 33 a 42)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **33** | Ingesta | 118 documentos .md |
| ✅ Llevamos | 🔴 Necesario | **34** | Troceado | Por títulos, sin cortar tablas |
| ✅ Llevamos | 🔴 Necesario | **35** | Embeddings | bge-m3, en tu máquina |
| ✅ Llevamos | 🔴 Necesario | **36** | Almacén vectorial | SQLite |
| ✅ Llevamos | 🔴 Necesario | **37** | Recuperación | Mixta: texto + significado |
| ❌ Falta | ⚪ No necesario | **38** | Re-ranking | Solo si el RAG sigue fallando |
| ❌ Falta | ⚪ No necesario | **39** | Reescribir la pregunta | Igual que el anterior |
| ✅ Llevamos | 🔴 Necesario | **40** | RAG agéntico | El agente consulta con buscar-conocimiento |
| ✅ Llevamos | 🔴 Necesario | **41** | Fundamentar y citar | Cita o responde «no sé» |
| ❌ Falta | 🔴 Necesario | **42** | Evaluación del RAG | Mide recuperación (hit 0,81); falta la fidelidad |

### 17.7 Herramientas (conceptos 43 a 49)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **43** | Definición de herramientas | Catálogo de 18 |
| ✅ Llevamos | 🔴 Necesario | **44** | Salida de la herramienta | La búsqueda devuelve 5 trozos con cita |
| ✅ Llevamos | 🔴 Necesario | **45** | Errores de herramienta | La guardia explica por qué niega |
| ❌ Falta | 🔴 Necesario | **46** | Timeouts y reintentos | Hay tiempo máximo por paso; sin reintentos |
| ❌ Falta | ⚪ No necesario | **47** | MCP | Las herramientas son comandos locales |
| ✅ Llevamos | 🔴 Necesario | **48** | Ejecución de código aislada | Copia aparte y comandos exactos; no es contenedor |
| ✅ Llevamos | 🔴 Necesario | **49** | Herramientas de lectura y de escritura | Lectura libre; escritura por rutas |

### 17.8 Memoria (conceptos 50 a 54)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **50** | Memoria corta | El historial pasa entre pasos |
| ❌ Falta | 🔴 Necesario | **51** | Memoria larga | La memoria episódica de las corridas está vacía |
| ✅ Llevamos | 🔴 Necesario | **52** | Tipos: semántica, episódica, procedimental | Los tres existen y tienen monitor |
| ✅ Llevamos | 🔴 Necesario | **53** | Estado | SQLite + resultado de cada paso |
| ❌ Falta | 🔴 Necesario | **54** | Ejecución duradera | Si se corta, no retoma |

### 17.9 Planeación y multiagente (conceptos 55 a 59)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **55** | Planeación | Paso «plan» del Líder |
| ✅ Llevamos | 🔴 Necesario | **56** | Subagentes | 12 agentes, cada uno en su llamada |
| ✅ Llevamos | 🔴 Necesario | **57** | Patrones (supervisor, relevos) | Supervisor: el Líder |
| ❌ Falta | ⚪ No necesario | **58** | Deep Agents | Es un marco de LangChain; usamos el propio |
| ❌ Falta | ⚪ No necesario | **59** | Tareas largas | Con pausa y topes alcanza por ahora |

### 17.10 Control humano y seguridad (conceptos 60 a 66)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **60** | Aprobación humana | Puertas de Juanse; se responde desde terminal u oficina |
| ❌ Falta | 🔴 Necesario | **61** | Filtros de entrada (prompt injection) | Clave cuando entren repos de clientes |
| ✅ Llevamos | 🔴 Necesario | **62** | Filtros de salida | Formato, rutas y secretos; no datos personales |
| ✅ Llevamos | 🔴 Necesario | **63** | Mínimo privilegio | Permisos por rol y por ruta |
| ✅ Llevamos | 🔴 Necesario | **64** | Manejo de secretos | Sin claves en archivos; usa tu plan |
| ✅ Llevamos | 🔴 Necesario | **65** | Registro de auditoría | Trazas + registro de la guardia + aprobaciones |
| ❌ Falta | ⚪ No necesario | **66** | Cumplimiento (Habeas Data) | Sí cuando entren repos con datos personales |

### 17.11 Observabilidad (conceptos 67 a 71)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ✅ Llevamos | 🔴 Necesario | **67** | Trazas | Siempre encendidas |
| ✅ Llevamos | 🔴 Necesario | **68** | Métricas | Tokens, turnos, tiempo y costo estimado |
| ❌ Falta | ⚪ No necesario | **69** | Opinión del usuario | Aún no hay usuarios |
| ❌ Falta | ⚪ No necesario | **70** | Alertas | Por ahora se ve en el panel |
| ✅ Llevamos | ⚪ No necesario | **71** | Colas de anotación | Se pueden anotar trazas; la cola no hace falta |

### 17.12 Evals (conceptos 72 a 77)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ❌ Falta | 🔴 Necesario | **72** | Dataset de oro | Solo existe el del RAG (32 preguntas) |
| ❌ Falta | 🔴 Necesario | **73** | Evals antes de producción | Solo las del RAG |
| ❌ Falta | ⚪ No necesario | **74** | Evals en producción | Aún no hay producción |
| ❌ Falta | 🔴 Necesario | **75** | Evals de trayectoria | Revisar que use las herramientas correctas |
| ❌ Falta | 🔴 Necesario | **76** | Pruebas de regresión | Sin evals de agentes |
| ❌ Falta | ⚪ No necesario | **77** | Experimentos A/B | Una perilla por ciclo contra la línea base basta |

### 17.13 Despliegue y operación (conceptos 78 a 84)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ❌ Falta | ⚪ No necesario | **78** | Despliegue | Todo corre local |
| ❌ Falta | ⚪ No necesario | **79** | Streaming | Nadie mira la respuesta en vivo |
| ❌ Falta | ⚪ No necesario | **80** | Escala y concurrencia | Un solo usuario; los pasos en paralelo ya funcionan |
| ✅ Llevamos | 🔴 Necesario | **81** | Control de costo | Topes por llamada y por trabajo; pausa |
| ❌ Falta | 🔴 Necesario | **82** | Versionado | Rúbricas versionadas; las trazas aún no guardan la versión del arnés |
| ❌ Falta | ⚪ No necesario | **83** | CI/CD con evals | Cuando existan evals de agentes |
| ✅ Llevamos | 🔴 Necesario | **84** | Degradación elegante | Si falla, la corrida termina «fallida»; no inventa |

### 17.14 Integración con el negocio (conceptos 85 a 88)

| Estado | ¿Necesario? | Nº | Concepto | Nota |
|---|---|---|---|---|
| ❌ Falta | ⚪ No necesario | **85** | Conectores | Hoy solo repositorios locales |
| ✅ Llevamos | 🔴 Necesario | **86** | Contratos de datos | Resultado con esquema; JSON del panel con versión |
| ❌ Falta | 🔴 Necesario | **87** | UX del agente | Panel y oficina 3D en construcción (Gemini) |
| ❌ Falta | ⚪ No necesario | **88** | Medir el impacto | Cuando haya corridas reales |

### 17.15 Lo necesario que falta, por grupos

Son los 19 conceptos con ❌ y 🔴, agrupados por para qué sirven.

**Para poder correr la fábrica completa**

- **21 · Efectos en el mundo:** Falta integrar la rama que Juanse aprueba.
- **46 · Timeouts y reintentos:** Hay tiempo máximo por paso; sin reintentos.
- **54 · Ejecución duradera:** Si se corta, no retoma.

**Para saber si funciona**

- **15 · Grader (quien califica):** Revisores con rúbrica escrita; falta medirlos en una corrida.
- **42 · Evaluación del RAG:** Mide recuperación (hit 0,81); falta la fidelidad.
- **72 · Dataset de oro:** Solo existe el del RAG (32 preguntas).
- **73 · Evals antes de producción:** Solo las del RAG.
- **75 · Evals de trayectoria:** Revisar que use las herramientas correctas.
- **76 · Pruebas de regresión:** Sin evals de agentes.

**Para que mejore sola (Loop 4)**

- **23 · Analizar trazas:** Hay trazas y monitor; falta el analista.
- **24 · Encontrar fallas repetidas:** Depende del anterior.
- **25 · Corregir la pieza del arnés:** Depende del anterior.
- **26 · Evals de regresión:** Sin evals de agentes; las rúbricas son su base.
- **28 · Ingeniería de contexto:** Pasa resúmenes; sin estrategia medida.
- **51 · Memoria larga:** La memoria episódica de las corridas está vacía.
- **82 · Versionado:** Rúbricas versionadas; las trazas aún no guardan la versión del arnés.

**Seguridad**

- **61 · Filtros de entrada (prompt injection):** Clave cuando entren repos de clientes.

**La cara del producto**

- **5 · Canales:** Terminal lista (correr_fabrica.py); falta el chat de Recepción.
- **87 · UX del agente:** Panel y oficina 3D en construcción (Gemini).
