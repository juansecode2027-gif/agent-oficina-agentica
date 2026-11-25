# Catálogo de buenas prácticas LLM y LLMOps

**Versión del catálogo 1.0.0** · 63 prácticas en 10 familias.

> **Cómo leer este documento:** es una estructura de referencia para implementar. No describe el estado de ningún proyecto: no trae proyectos, puntajes ni excepciones de ejemplo.

## Índice

1. Cómo se usa
2. Familias
3. Prioridad y verificación
4. Estados, frescura y puntaje
5. Excepciones y confirmación manual
6. El dashboard
7. Las 63 prácticas

## 1. Cómo se usa

- Cada proyecto declara su **perfil** (usa RAG, ejecuta acciones, es público, maneja datos personales) en un archivo de política `llmops.yaml`.
- Un **escáner** revisa las prácticas en cada pull request y una vez por semana.
- Cada práctica queda con un **estado**, una **fecha** y una **evidencia**.
- El proyecto obtiene un **puntaje** y un **semáforo**.

## 2. Familias

| Familia | Nombre corto | Prácticas |
|---|---|---|
| Diseño y arquitectura | Diseño | 7 |
| Prompts | Prompts | 6 |
| Evaluación (evals) | Evaluación | 9 |
| Observabilidad y trazabilidad | Observabilidad | 6 |
| Costos y rendimiento | Costos | 7 |
| Confiabilidad | Confiabilidad | 6 |
| Seguridad y guardrails | Seguridad | 7 |
| RAG (recuperación de documentos) | RAG | 5 |
| Despliegue y ciclo de vida (CI/CD) | Despliegue | 5 |
| Equipo y proceso | Equipo | 5 |

## 3. Prioridad y verificación

| Prioridad | Peso en el puntaje | Cuántas | Cuándo aplica |
|---|---|---|---|
| Obligatoria | 3 | 17 | Siempre (la 44, solo si el proyecto ejecuta acciones) |
| Recomendada | 2 | 27 | Siempre |
| Según el proyecto | 1 | 19 | Solo si el proyecto la activa (49 a 53, si usa RAG) |

| Verificación | Cuántas | Quién comprueba | Evidencia |
|---|---|---|---|
| Código | 25 | El escáner, leyendo el repositorio | Archivo y línea (regla P<n>) |
| Plataforma | 24 | Consulta a la plataforma de observabilidad o evals | Experimento, traza, registro de prompts o evaluador |
| Manual | 13 | Una persona confirma | Enlace adjunto |
| Mixta | 1 | Regla automática más confirmación | Regla + confirmación |

## 4. Estados, frescura y puntaje

| Estado | Significado |
|---|---|
| Cumple | La práctica está cubierta |
| Falla | Obligatoria sin cubrir: bloquea el despliegue |
| Advertencia | Recomendada o según el proyecto sin cubrir |
| Excepción | Se aceptó no cumplirla, con razón, responsable y vencimiento |
| Pendiente | Manual sin confirmar hace más de 7 días |
| No aplica | No corresponde al perfil del proyecto |

**Frescura del dato** (lo normal es un escaneo por semana): al día, 7 días o menos · atrasado, 8 a 14 · vencido, más de 14. **Un dato vencido no cuenta como cumplido.**

**Puntaje:** suma de pesos de las prácticas que cumplen con dato no vencido ÷ suma de pesos de las que aplican y no están en excepción.

| Semáforo | Condición |
|---|---|
| Rojo | alguna obligatoria en falla o escaneo vencido |
| Amarillo | advertencias, pendientes, excepciones que vencen en 7 días o menos, o escaneo atrasado |
| Verde | el resto |

## 5. Excepciones y confirmación manual

- Una excepción se declara en `llmops.yaml` con **práctica, razón, responsable y fecha de vencimiento**.
- Al vencer, la práctica vuelve a evaluarse y puede bloquear el despliegue.
- El registro de excepciones se ordena por vencimiento.
- Una confirmación manual vale **7 días**.

## 6. El dashboard

| Vista | Qué muestra |
|---|---|
| Portafolio | Un renglón por proyecto: estado global, puntaje, obligatorias en falla, advertencias, excepciones, pendientes, último escaneo, frescura, commit y versión de la política. Alertas activas y filtros |
| Proyecto | Puntaje y su evolución de 8 semanas, prácticas por familia con filtros (familia, prioridad, estado, verificación, solo problemas) y el detalle de cada práctica |
| Excepciones | Las excepciones ordenadas por vencimiento |

Indicadores del portafolio: proyectos monitoreados, puntaje promedio (sin datos vencidos), proyectos en rojo, obligatorias en falla, excepciones por vencer y proyectos sin escaneo al día.
Las alertas también pueden llegar por mensajería o correo.

## 7. Las 63 prácticas

### 7.1 Diseño y arquitectura

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 1 | Define la tarea antes que el modelo | Obligatoria | Código |
| 2 | Empieza simple (cadena antes que agente) | Recomendada | Manual |
| 3 | Separa la lógica del prompt | Obligatoria | Código |
| 4 | Diseña con estado explícito | Recomendada | Código |
| 5 | Pide salidas estructuradas | Obligatoria | Código |
| 6 | Que cada pieza haga una sola cosa | Recomendada | Manual |
| 7 | Abstrae al proveedor | Según el proyecto | Código |

#### 1. Define la tarea antes que el modelo

- **Por qué:** Sin una definición de éxito no puedes evaluar ni saber si el sistema funciona.
- **Cómo:** Ficha del proyecto con entradas, salidas y criterio de éxito; ese criterio se vuelve el dataset y los evaluadores.
- **Dónde se guarda:** Documentación del equipo, LangSmith / Langfuse
- **Evidencia:** Archivo y línea (regla P<n>)

#### 2. Empieza simple (cadena antes que agente)

- **Por qué:** Los agentes son más caros, lentos e impredecibles; empezar simple reduce errores. Hay casos que sí exigen agente.
- **Cómo:** Es una decisión de arquitectura: queda en la estructura del código.
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Enlace adjunto

#### 3. Separa la lógica del prompt

- **Por qué:** Sin esto no puedes versionar, evaluar ni ajustar el prompt sin volver a desplegar el código.
- **Cómo:** LangSmith Hub o Langfuse Prompts; como mínimo, archivos .txt/.yaml separados en el repositorio.
- **Dónde se guarda:** Prompt registry
- **Evidencia:** Archivo y línea (regla P<n>)

#### 4. Diseña con estado explícito

- **Por qué:** Evita que los datos se pierdan o mezclen entre pasos. Imprescindible en flujos largos; irrelevante en una llamada única.
- **Cómo:** La clase State (TypedDict o Pydantic) del grafo.
- **Dónde se guarda:** Grafo de LangGraph
- **Evidencia:** Archivo y línea (regla P<n>)

#### 5. Pide salidas estructuradas

- **Por qué:** El texto libre rompe la integración con otros sistemas; un JSON validado es lo que permite automatizar.
- **Cómo:** Esquemas Pydantic usados con with_structured_output.
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 6. Que cada pieza haga una sola cosa

- **Por qué:** Facilita probar y depurar; en sistemas pequeños una pieza puede hacer varias cosas sin problema.
- **Cómo:** Cada responsabilidad es un nodo o una función distinta.
- **Dónde se guarda:** Código (repositorio), Grafo de LangGraph
- **Evidencia:** Enlace adjunto

#### 7. Abstrae al proveedor

- **Por qué:** Solo vale la pena si prevés cambiar de proveedor o usar varios; si no, es complejidad extra.
- **Cómo:** Configuración del modelo (init_chat_model) leída de un archivo de config o variable de entorno.
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

### 7.2 Prompts

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 8 | Versiona cada prompt | Obligatoria | Plataforma |
| 9 | Etiqueta los entornos | Recomendada | Plataforma |
| 10 | Usa plantillas con variables | Recomendada | Plataforma |
| 11 | Da ejemplos dentro del prompt (few-shot) | Recomendada | Manual |
| 12 | Separa instrucciones de datos | Recomendada | Plataforma |
| 13 | Documenta el porqué de cada regla | Recomendada | Manual |

#### 8. Versiona cada prompt

- **Por qué:** Si algo empeora necesitas saber qué cambió y volver atrás rápido.
- **Cómo:** El historial de versiones del prompt en LangSmith Hub o Langfuse Prompts (o el historial de git si son archivos).
- **Dónde se guarda:** Prompt registry
- **Evidencia:** Prompt registry

#### 9. Etiqueta los entornos

- **Por qué:** Protege producción de cambios sin probar; con un solo desarrollador puede bastar un versionado simple.
- **Cómo:** Las etiquetas production/staging del prompt registry; el código pide la etiqueta, no una versión fija.
- **Dónde se guarda:** Prompt registry
- **Evidencia:** Prompt registry

#### 10. Usa plantillas con variables

- **Por qué:** Evita errores de concatenación y permite probar el mismo prompt con datos distintos.
- **Cómo:** La plantilla con sus variables vive en el registry; el código solo pasa los valores.
- **Dónde se guarda:** Prompt registry
- **Evidencia:** Prompt registry

#### 11. Da ejemplos dentro del prompt (few-shot)

- **Por qué:** Es la forma más barata de mejorar formato y precisión; no hace falta si el modelo ya acierta.
- **Cómo:** Dentro del mismo prompt (o en un dataset de ejemplos que el prompt consulta).
- **Dónde se guarda:** Prompt registry
- **Evidencia:** Enlace adjunto

#### 12. Separa instrucciones de datos

- **Por qué:** Es la primera barrera contra el prompt injection y la confusión de datos con órdenes, y cuesta casi nada.
- **Cómo:** Dentro del prompt (etiquetas delimitadoras).
- **Dónde se guarda:** Prompt registry
- **Evidencia:** Prompt registry

#### 13. Documenta el porqué de cada regla

- **Por qué:** Mejora la obediencia del modelo y el mantenimiento, pero no bloquea el funcionamiento.
- **Cómo:** Comentarios o la descripción de la versión en el registry, y decisiones de fondo en la documentación.
- **Dónde se guarda:** Prompt registry, Documentación del equipo
- **Evidencia:** Enlace adjunto

### 7.3 Evaluación (evals)

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 14 | Arma un dataset de evaluación (golden dataset) | Obligatoria | Plataforma |
| 15 | Incluye casos difíciles (edge cases) | Recomendada | Plataforma |
| 16 | Combina tipos de evaluador | Recomendada | Plataforma |
| 17 | Usa rúbricas concretas | Recomendada | Manual |
| 18 | Calibra al juez | Según el proyecto | Plataforma |
| 19 | Evalúa offline y online | Según el proyecto | Plataforma |
| 20 | Pruebas de regresión en cada cambio (regression testing) | Obligatoria | Plataforma |
| 21 | Evalúa la trayectoria de los agentes (trajectory evaluation) | Según el proyecto | Plataforma |
| 22 | Haz crecer el dataset con producción (data flywheel) | Recomendada | Plataforma |

#### 14. Arma un dataset de evaluación (golden dataset)

- **Por qué:** Es la única forma objetiva de saber si un cambio mejora o empeora el sistema. Bastan 20 o 30 casos para empezar.
- **Cómo:** Datasets de LangSmith o Langfuse.
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Experiment / dataset

#### 15. Incluye casos difíciles (edge cases)

- **Por qué:** Los errores graves están en los casos raros; un dataset solo de casos fáciles da falsa confianza.
- **Cómo:** El mismo dataset, idealmente marcado con una etiqueta edge_case.
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Experiment / dataset

#### 16. Combina tipos de evaluador

- **Por qué:** Cada evaluador detecta lo que otro no ve; al inicio pueden bastar heurísticos y revisión humana.
- **Cómo:** Los evaluadores heurísticos son funciones en código; el juez es un prompt; la revisión humana usa annotation queues.
- **Dónde se guarda:** LangSmith / Langfuse, Código (repositorio)
- **Evidencia:** Experiment / dataset

#### 17. Usa rúbricas concretas

- **Por qué:** Las preguntas vagas dan notas inconsistentes; las binarias son repetibles.
- **Cómo:** La rúbrica es el prompt del juez, guardado y versionado como cualquier prompt.
- **Dónde se guarda:** LangSmith / Langfuse, Prompt registry
- **Evidencia:** Enlace adjunto

#### 18. Calibra al juez

- **Por qué:** Solo aplica si usas LLM-as-a-judge.
- **Cómo:** Comparación entre annotation queues (notas humanas) y las notas del juez.
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Experiment / dataset

#### 19. Evalúa offline y online

- **Por qué:** La parte offline ya la cubren la 14 y la 20; la online solo tiene sentido con tráfico real suficiente.
- **Cómo:** Offline: Experiments. Online: evaluadores automáticos configurados sobre las trazas de producción.
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Experiment / dataset

#### 20. Pruebas de regresión en cada cambio (regression testing)

- **Por qué:** Los LLM son impredecibles: arreglar un caso suele romper otro sin que lo notes.
- **Cómo:** Cada corrida queda como un Experiment comparable con el anterior.
- **Dónde se guarda:** LangSmith / Langfuse, Pipeline CI/CD
- **Evidencia:** Experiment / dataset

#### 21. Evalúa la trayectoria de los agentes (trajectory evaluation)

- **Por qué:** Solo con agentes que usan herramientas; en una cadena fija no hay trayectoria que evaluar.
- **Cómo:** Evaluadores que leen el árbol de la traza (herramientas llamadas y orden).
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Experiment / dataset

#### 22. Haz crecer el dataset con producción (data flywheel)

- **Por qué:** Mantiene el dataset al día con los problemas reales; requiere tener tráfico.
- **Cómo:** Desde una traza se añade el caso al dataset con un clic («Add to dataset»).
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Experiment / dataset

### 7.4 Observabilidad y trazabilidad

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 23 | Traza todo (tracing) | Obligatoria | Plataforma |
| 24 | Usa trazas anidadas (spans) | Recomendada | Plataforma |
| 25 | Agrega metadatos | Recomendada | Plataforma |
| 26 | Agrupa por sesión (sessions / threads) | Recomendada | Plataforma |
| 27 | Captura feedback del usuario (user feedback scores) | Según el proyecto | Plataforma |
| 28 | Arma un dashboard de métricas clave | Recomendada | Manual |

#### 23. Traza todo (tracing)

- **Por qué:** Sin trazas no puedes depurar ni explicar por qué el sistema hizo algo.
- **Cómo:** Sección Traces; se activa con variables de entorno (LANGSMITH_TRACING o las keys de Langfuse).
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Traza en la plataforma

#### 24. Usa trazas anidadas (spans)

- **Por qué:** Necesario para ubicar el fallo en flujos de varios pasos; en una sola llamada aporta poco.
- **Cómo:** Se generan solas con el callback o el decorador; se ven como árbol en la traza.
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Traza en la plataforma

#### 25. Agrega metadatos

- **Por qué:** Permite filtrar por usuario o versión cuando algo falla, y agregarlo cuesta muy poco.
- **Cómo:** Se pasan en el código (config={'metadata': ...}) y se filtran en la plataforma.
- **Dónde se guarda:** Código (repositorio), LangSmith / Langfuse
- **Evidencia:** Traza en la plataforma

#### 26. Agrupa por sesión (sessions / threads)

- **Por qué:** En conversaciones de varios turnos, sin la sesión completa no entiendes el contexto del error.
- **Cómo:** El thread_id/session_id se pasa en el código; la plataforma agrupa por él.
- **Dónde se guarda:** Código (repositorio), LangSmith / Langfuse
- **Evidencia:** Traza en la plataforma

#### 27. Captura feedback del usuario (user feedback scores)

- **Por qué:** Útil si hay un usuario final que califique o una señal de negocio medible; no siempre existe.
- **Cómo:** El frontend o el backend captura la señal y la envía como score/feedback a la traza.
- **Dónde se guarda:** Código (repositorio), LangSmith / Langfuse
- **Evidencia:** Traza en la plataforma

#### 28. Arma un dashboard de métricas clave

- **Por qué:** Te avisa de los problemas antes que el usuario; en un piloto puede bastar con revisar trazas.
- **Cómo:** Dashboards de LangSmith o Langfuse (o Grafana si quieres algo propio).
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Enlace adjunto

### 7.5 Costos y rendimiento

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 29 | Usa el modelo más barato que pase tus evals | Recomendada | Manual |
| 30 | Enruta por dificultad (model routing) | Según el proyecto | Código |
| 31 | Cachea | Según el proyecto | Código |
| 32 | Controla el contexto (context window management) | Recomendada | Código |
| 33 | Pon presupuestos y alertas | Recomendada | Manual |
| 34 | Usa streaming | Según el proyecto | Código |
| 35 | Procesa en lote lo no urgente (batch API) | Según el proyecto | Código |

#### 29. Usa el modelo más barato que pase tus evals

- **Por qué:** El costo crece con el uso; elegir el modelo justo evita pagar de más desde el primer día.
- **Cómo:** El modelo elegido queda en la config; la evidencia para elegirlo, en los Experiments.
- **Dónde se guarda:** Código (repositorio), LangSmith / Langfuse
- **Evidencia:** Enlace adjunto

#### 30. Enruta por dificultad (model routing)

- **Por qué:** Es una optimización que solo compensa con volumen alto o costos que ya duelen.
- **Cómo:** Un nodo enrutador con aristas condicionales (add_conditional_edges).
- **Dónde se guarda:** Grafo de LangGraph
- **Evidencia:** Archivo y línea (regla P<n>)

#### 31. Cachea

- **Por qué:** Solo aporta si hay preguntas repetidas o prompts largos y fijos.
- **Cómo:** Redis u otra caché para la caché semántica; el prompt caching lo hace el proveedor.
- **Dónde se guarda:** Infraestructura / proveedor
- **Evidencia:** Archivo y línea (regla P<n>)

#### 32. Controla el contexto (context window management)

- **Por qué:** Los historiales largos encarecen y empeoran las respuestas en conversaciones extensas.
- **Cómo:** El checkpointer de LangGraph guarda el historial; el recorte o resumen es un paso en código.
- **Dónde se guarda:** Grafo de LangGraph, Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 33. Pon presupuestos y alertas

- **Por qué:** Un bucle o un abuso puede generar una factura enorme en pocas horas.
- **Cómo:** Límites de gasto en la consola del proveedor; alertas de costo en la plataforma.
- **Dónde se guarda:** Infraestructura / proveedor, LangSmith / Langfuse
- **Evidencia:** Enlace adjunto

#### 34. Usa streaming

- **Por qué:** Solo en interfaces de chat con un usuario esperando; en procesos de fondo no aplica.
- **Cómo:** Backend (.stream()/astream) y frontend que pinta los fragmentos.
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 35. Procesa en lote lo no urgente (batch API)

- **Por qué:** Solo para tareas masivas que no son urgentes.
- **Cómo:** Un script o tarea programada que usa la Batch API del proveedor.
- **Dónde se guarda:** Código (repositorio), Infraestructura / proveedor
- **Evidencia:** Archivo y línea (regla P<n>)

### 7.6 Confiabilidad

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 36 | Reintentos con espera creciente (retries + exponential backoff) | Obligatoria | Código |
| 37 | Ten un modelo de respaldo (fallbacks) | Recomendada | Código |
| 38 | Pon timeouts y máximo de pasos | Obligatoria | Código |
| 39 | Valida la salida y repárala (output parsing + retry) | Recomendada | Código |
| 40 | Fija la versión del modelo (model pinning) | Obligatoria | Código |
| 41 | Degrada con gracia (graceful degradation) | Recomendada | Código |

#### 36. Reintentos con espera creciente (retries + exponential backoff)

- **Por qué:** Las APIs de LLM fallan y tocan rate limits con frecuencia; sin reintentos el sistema se cae.
- **Cómo:** Parámetros del cliente del modelo (max_retries) o .with_retry().
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 37. Ten un modelo de respaldo (fallbacks)

- **Por qué:** Protege de caídas del proveedor; pasa a crítica si el servicio no puede detenerse.
- **Cómo:** .with_fallbacks([...]) en la definición del modelo.
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 38. Pon timeouts y máximo de pasos

- **Por qué:** Un agente en bucle quema dinero y deja al usuario esperando indefinidamente.
- **Cómo:** recursion_limit del grafo y timeout del cliente del modelo.
- **Dónde se guarda:** Grafo de LangGraph, Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 39. Valida la salida y repárala (output parsing + retry)

- **Por qué:** Reduce los fallos de formato sin intervención humana; complementa la 5.
- **Cómo:** El parser de salida o un nodo de reparación en el grafo.
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 40. Fija la versión del modelo (model pinning)

- **Por qué:** Si el proveedor actualiza el modelo, tu sistema cambia de comportamiento sin que hayas tocado nada.
- **Cómo:** Nombre exacto con fecha en una variable de entorno o archivo de config.
- **Dónde se guarda:** Variables de entorno / secret manager, Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 41. Degrada con gracia (graceful degradation)

- **Por qué:** El usuario nunca debe quedarse sin respuesta; muy importante cuando hay usuarios finales.
- **Cómo:** Bloque de manejo de errores o un nodo de escalamiento a humano.
- **Dónde se guarda:** Código (repositorio), Grafo de LangGraph
- **Evidencia:** Archivo y línea (regla P<n>)

### 7.7 Seguridad y guardrails

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 42 | Defiéndete del prompt injection | Obligatoria | Mixta |
| 43 | Mínimo privilegio en herramientas | Obligatoria | Manual |
| 44 | Humano en el bucle para acciones sensibles (human-in-the-loop) | Obligatoria | Código |
| 45 | Filtra entrada y salida (input/output guardrails) | Recomendada | Código |
| 46 | Protege datos sensibles en las trazas (masking / redaction) | Obligatoria | Código |
| 47 | Gestiona bien los secretos | Obligatoria | Código |
| 48 | Haz red teaming | Según el proyecto | Plataforma |

#### 42. Defiéndete del prompt injection

- **Por qué:** Cualquier texto externo puede traer órdenes maliciosas; es el ataque más común contra sistemas con LLM.
- **Cómo:** Delimitadores en el prompt y validaciones en el código antes de ejecutar herramientas.
- **Dónde se guarda:** Prompt registry, Código (repositorio)
- **Evidencia:** Regla + confirmación

#### 43. Mínimo privilegio en herramientas

- **Por qué:** Limita el daño máximo si el agente se equivoca o lo manipulan.
- **Cómo:** Definición de las herramientas en el código y un usuario de API con permisos limitados en el sistema destino.
- **Dónde se guarda:** Código (repositorio), Infraestructura / proveedor
- **Evidencia:** Enlace adjunto

#### 44. Humano en el bucle para acciones sensibles (human-in-the-loop)

- **Por qué:** Obligatoria si el agente ejecuta acciones: una alucinación al cobrar, borrar o enviar no tiene vuelta atrás.
- **Cómo:** interrupt() en el nodo sensible + un checkpointer que guarda el estado mientras espera aprobación.
- **Dónde se guarda:** Grafo de LangGraph
- **Evidencia:** Archivo y línea (regla P<n>)

#### 45. Filtra entrada y salida (input/output guardrails)

- **Por qué:** Protege datos y reputación; pasa a obligatoria si el sistema es público o maneja datos personales.
- **Cómo:** Nodos o funciones de guardrail antes y después del modelo (o una librería como Guardrails AI).
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Archivo y línea (regla P<n>)

#### 46. Protege datos sensibles en las trazas (masking / redaction)

- **Por qué:** Las trazas guardan conversaciones completas; sin enmascarar expones datos personales e incumples la protección de datos (según la normativa que aplique).
- **Cómo:** Función de enmascarado que corre antes de enviar la traza (Langfuse y LangSmith permiten configurarla).
- **Dónde se guarda:** Código (repositorio), LangSmith / Langfuse
- **Evidencia:** Archivo y línea (regla P<n>)

#### 47. Gestiona bien los secretos

- **Por qué:** Una API key filtrada en un repositorio se usa en minutos y genera costos o fuga de datos.
- **Cómo:** Archivo .env fuera del repositorio (en .gitignore) o un secret manager en la nube.
- **Dónde se guarda:** Variables de entorno / secret manager
- **Evidencia:** Archivo y línea (regla P<n>)

#### 48. Haz red teaming

- **Por qué:** Pasa a obligatoria si el agente es público o toca datos sensibles; en herramientas internas bastan pruebas básicas.
- **Cómo:** Un dataset de ataques en la plataforma y un informe de hallazgos.
- **Dónde se guarda:** LangSmith / Langfuse, Documentación del equipo
- **Evidencia:** Consulta a la plataforma

### 7.8 RAG (recuperación de documentos)

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 49 | Evalúa la recuperación por separado de la generación | Según el proyecto | Plataforma |
| 50 | Cuida el chunking | Según el proyecto | Manual |
| 51 | Mide la fidelidad (faithfulness / groundedness) | Según el proyecto | Plataforma |
| 52 | Mantén el índice actualizado | Según el proyecto | Manual |
| 53 | Cita las fuentes en la respuesta | Según el proyecto | Manual |

#### 49. Evalúa la recuperación por separado de la generación

- **Por qué:** Solo con RAG, y ahí es obligatoria: sin separarlas no sabes si el fallo está en la búsqueda o en la redacción.
- **Cómo:** Evaluadores de recuperación (recall, precision) separados de los de respuesta.
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Evaluador de RAG

#### 50. Cuida el chunking

- **Por qué:** Solo con RAG: el chunking es lo que más afecta la calidad de la búsqueda.
- **Cómo:** El pipeline de ingesta (text splitter) en el código.
- **Dónde se guarda:** Código (repositorio)
- **Evidencia:** Enlace adjunto

#### 51. Mide la fidelidad (faithfulness / groundedness)

- **Por qué:** Solo con RAG, y ahí es obligatoria: una alucinación con apariencia de fuente es el error más peligroso.
- **Cómo:** Evaluadores de faithfulness en la plataforma.
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Evaluador de RAG

#### 52. Mantén el índice actualizado

- **Por qué:** Solo con RAG: un índice viejo responde con información desactualizada.
- **Cómo:** La base vectorial (pgvector en Supabase, Pinecone…) y el script de reindexado.
- **Dónde se guarda:** Base vectorial, Código (repositorio)
- **Evidencia:** Enlace adjunto

#### 53. Cita las fuentes en la respuesta

- **Por qué:** Solo con RAG: permite verificar la respuesta; importante en temas legales o técnicos.
- **Cómo:** La instrucción va en el prompt; los metadatos de la fuente, en el código de recuperación.
- **Dónde se guarda:** Prompt registry, Código (repositorio)
- **Evidencia:** Enlace adjunto

### 7.9 Despliegue y ciclo de vida (CI/CD)

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 54 | Integración continua para LLM | Recomendada | Código |
| 55 | Despliegue gradual (canary / A/B testing) | Según el proyecto | Código |
| 56 | Separa los entornos | Obligatoria | Plataforma |
| 57 | Versiona todo junto (reproducibility) | Recomendada | Código |
| 58 | Vigila la deriva (drift monitoring) | Según el proyecto | Plataforma |

#### 54. Integración continua para LLM

- **Por qué:** Automatiza la regresión (20) para que no dependa de acordarse; con un solo desarrollador se puede correr a mano.
- **Cómo:** Un workflow de GitHub Actions (u otro CI) que corre los evals en cada pull request.
- **Dónde se guarda:** Pipeline CI/CD
- **Evidencia:** Archivo y línea (regla P<n>)

#### 55. Despliegue gradual (canary / A/B testing)

- **Por qué:** Requiere tráfico alto para que la comparación entre versiones sea significativa.
- **Cómo:** Etiquetas de prompt más una regla de reparto de tráfico en el backend.
- **Dónde se guarda:** Prompt registry, Infraestructura / proveedor
- **Evidencia:** Archivo y línea (regla P<n>)

#### 56. Separa los entornos

- **Por qué:** Probar en producción con datos reales de usuarios es un riesgo directo.
- **Cómo:** Un .env por entorno y un proyecto separado por entorno en LangSmith o Langfuse.
- **Dónde se guarda:** Variables de entorno / secret manager, LangSmith / Langfuse
- **Evidencia:** Consulta a la plataforma

#### 57. Versiona todo junto (reproducibility)

- **Por qué:** Necesario para auditar y reproducir errores; crítico cuando hay obligaciones contractuales.
- **Cómo:** Git para el código, el registry para los prompts y la plataforma para datasets y experiments, enlazados por número de versión.
- **Dónde se guarda:** Código (repositorio), Prompt registry, LangSmith / Langfuse
- **Evidencia:** Archivo y línea (regla P<n>)

#### 58. Vigila la deriva (drift monitoring)

- **Por qué:** Solo tiene sentido con tráfico continuo durante meses.
- **Cómo:** Dashboards y análisis de temas sobre las trazas.
- **Dónde se guarda:** LangSmith / Langfuse
- **Evidencia:** Consulta a la plataforma

### 7.10 Equipo y proceso

| N.º | Práctica | Prioridad | Verificación |
|---|---|---|---|
| 59 | Revisa trazas reales cada semana (error analysis) | Obligatoria | Plataforma |
| 60 | Clasifica los errores por tipo | Recomendada | Manual |
| 61 | Documenta las decisiones | Según el proyecto | Código |
| 62 | Define dueños | Según el proyecto | Código |
| 63 | Mide el impacto de negocio, no solo métricas técnicas | Recomendada | Plataforma |

#### 59. Revisa trazas reales cada semana (error analysis)

- **Por qué:** Ahí aparecen los errores que ningún eval anticipó.
- **Cómo:** Es un hábito semanal que se hace dentro de la plataforma, no algo que se guarde.
- **Dónde se guarda:** Rutina del equipo
- **Evidencia:** Consulta a la plataforma

#### 60. Clasifica los errores por tipo

- **Por qué:** Ordena la mejora atacando primero lo más frecuente.
- **Cómo:** Una hoja de errores o etiquetas (tags) sobre las trazas.
- **Dónde se guarda:** Documentación del equipo, LangSmith / Langfuse
- **Evidencia:** Enlace adjunto

#### 61. Documenta las decisiones

- **Por qué:** Depende del tamaño del equipo; vital cuando hay varias personas o el proyecto dura mucho.
- **Cómo:** Notion, un doc o archivos de decisión (ADR) en el repositorio.
- **Dónde se guarda:** Documentación del equipo
- **Evidencia:** Archivo y línea (regla P<n>)

#### 62. Define dueños

- **Por qué:** En un equipo de dos los dueños son implícitos; se vuelve necesario cuando el equipo crece.
- **Cómo:** Tabla de responsables en la documentación del proyecto.
- **Dónde se guarda:** Documentación del equipo
- **Evidencia:** Archivo y línea (regla P<n>)

#### 63. Mide el impacto de negocio, no solo métricas técnicas

- **Por qué:** El valor se mide en resultados de negocio; sin esta métrica es difícil justificar el proyecto.
- **Cómo:** Scores de negocio en la plataforma y el reporte periódico a los interesados.
- **Dónde se guarda:** LangSmith / Langfuse, Documentación del equipo
- **Evidencia:** Consulta a la plataforma
