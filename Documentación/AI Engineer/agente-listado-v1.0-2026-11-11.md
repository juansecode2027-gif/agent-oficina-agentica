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

*Ejemplo (agente de inventario de Minus con Siesa):* el LLM decide “hay que reponer 200 unidades del SKU X”. El arnés le trajo el stock de Siesa, le prohibió pedir más de lo autorizado y guardó la traza. LLMOps mide que eso funcione bien semana a semana.

## 3. Task Definition & Scope (definición del agente)

| Nº | Pertenece a | Concepto (término técnico) | En palabras simples |
|---|---|---|---|
| **1** | Previo | Objetivo y alcance (*scope*) | Qué resuelve el agente y qué no. Ej.: propone reposiciones, no compra. |
| **2** | Previo · LLMOps | Criterio de éxito (*success criteria*) | Cómo sabes que lo hizo bien, con un número. Ej.: ±10 % de lo que habría pedido el jefe de bodega. |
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
| **85** | LLMOps · Arnés | Connectors | Conexiones con SAP, Siesa, CRM, correo, WhatsApp. |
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
