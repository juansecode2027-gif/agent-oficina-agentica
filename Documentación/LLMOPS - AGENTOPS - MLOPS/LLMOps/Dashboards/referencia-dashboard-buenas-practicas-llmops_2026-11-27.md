# Referencia · Dashboard de buenas prácticas LLMOps (artefacto)

> Copiado el 2026-11-27 de https://claude.ai/artifact/8YYQtGNPCgHbE4D4SygopG (versión `1795741215-3768`, publicada el 2026-11-26).
> Es referencia: no describe lo construido. Se omiten a propósito los proyectos, clientes, responsables, commits y cifras de ejemplo del artefacto, que son inventados.
> Las herramientas que nombra (LangSmith, Langfuse, LangGraph…) son del artefacto, no decisiones de este proyecto.

## Qué muestra

- **Tres vistas:** Portafolio, Proyecto y Excepciones.
- **Portafolio:** 6 indicadores, tabla de proyectos con filtros por estado y frescura, y alertas activas.
- **Proyecto:** cabecera con score y tendencia de 8 semanas, conteo por estado, las 63 prácticas por familia y panel de detalle (por qué, verificación, dónde se guarda, cómo, último cambio, confirmación manual).
- **Excepciones:** registro ordenado por vencimiento.

## Reglas de cálculo

- **Score:** promedio ponderado de las prácticas que aplican: obligatoria 3, recomendada 2, según el proyecto 1.
- **Rojo:** una obligatoria en falla o escaneo vencido. **Amarillo:** advertencias, pendientes, excepciones por vencer o escaneo atrasado.
- **Frescura:** al día hasta 7 días, atrasado de 8 a 14, vencido con más de 14. Un dato vencido no cuenta como cumplido.
- **Confirmación manual:** vigencia de 7 días. **Excepciones:** se declaran en `llmops.yaml` con razón, responsable y vencimiento.

## Las 63 prácticas: cómo se verifica y dónde se guarda

### Seguridad y guardrails

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 42 | Defiéndete del prompt injection | Obligatoria | Mixta | Prompt registry, Código (repositorio) | Delimitadores en el prompt y validaciones en el código antes de ejecutar herramientas. |
| 43 | Mínimo privilegio en herramientas | Obligatoria | Manual | Código (repositorio), Infraestructura / proveedor | Definición de las herramientas en el código y un usuario de API con permisos limitados en el CRM o ERP. |
| 44 | Humano en el bucle para acciones sensibles (human-in-the-loop) | Obligatoria | Código | Grafo de LangGraph | interrupt() en el nodo sensible + un checkpointer que guarda el estado mientras espera aprobación. |
| 45 | Filtra entrada y salida (input/output guardrails) | Recomendada | Código | Código (repositorio) | Nodos o funciones de guardrail antes y después del modelo (o una librería como Guardrails AI). |
| 46 | Protege datos sensibles en las trazas (masking / redaction) | Obligatoria | Código | Código (repositorio), LangSmith / Langfuse | Función de enmascarado que corre antes de enviar la traza (Langfuse y LangSmith permiten configurarla). |
| 47 | Gestiona bien los secretos | Obligatoria | Código | Variables de entorno / secret manager | Archivo .env fuera del repositorio (en .gitignore) o un secret manager en la nube. |
| 48 | Haz red teaming | Según el proyecto | Plataforma | LangSmith / Langfuse, Documentación del equipo | Un dataset de ataques en la plataforma y un informe de hallazgos. |

### Evaluación (evals)

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 14 | Arma un dataset de evaluación (golden dataset) | Obligatoria | Plataforma | LangSmith / Langfuse | Datasets de LangSmith o Langfuse. |
| 15 | Incluye casos difíciles (edge cases) | Recomendada | Plataforma | LangSmith / Langfuse | El mismo dataset, idealmente marcado con una etiqueta edge_case. |
| 16 | Combina tipos de evaluador | Recomendada | Plataforma | LangSmith / Langfuse, Código (repositorio) | Los evaluadores heurísticos son funciones en código; el juez es un prompt; la revisión humana usa annotation queues. |
| 17 | Usa rúbricas concretas | Recomendada | Manual | LangSmith / Langfuse, Prompt registry | La rúbrica es el prompt del juez, guardado y versionado como cualquier prompt. |
| 18 | Calibra al juez | Según el proyecto | Plataforma | LangSmith / Langfuse | Comparación entre annotation queues (notas humanas) y las notas del juez. |
| 19 | Evalúa offline y online | Según el proyecto | Plataforma | LangSmith / Langfuse | Offline: Experiments. Online: evaluadores automáticos configurados sobre las trazas de producción. |
| 20 | Pruebas de regresión en cada cambio (regression testing) | Obligatoria | Plataforma | LangSmith / Langfuse, Pipeline CI/CD | Cada corrida queda como un Experiment comparable con el anterior. |
| 21 | Evalúa la trayectoria de los agentes (trajectory evaluation) | Según el proyecto | Plataforma | LangSmith / Langfuse | Evaluadores que leen el árbol de la traza (herramientas llamadas y orden). |
| 22 | Haz crecer el dataset con producción (data flywheel) | Recomendada | Plataforma | LangSmith / Langfuse | Desde una traza se añade el caso al dataset con un clic («Add to dataset»). |

### Observabilidad y trazabilidad

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 23 | Traza todo (tracing) | Obligatoria | Plataforma | LangSmith / Langfuse | Sección Traces; se activa con variables de entorno (LANGSMITH_TRACING o las keys de Langfuse). |
| 24 | Usa trazas anidadas (spans) | Recomendada | Plataforma | LangSmith / Langfuse | Se generan solas con el callback o el decorador; se ven como árbol en la traza. |
| 25 | Agrega metadatos | Recomendada | Plataforma | Código (repositorio), LangSmith / Langfuse | Se pasan en el código (config={'metadata': ...}) y se filtran en la plataforma. |
| 26 | Agrupa por sesión (sessions / threads) | Recomendada | Plataforma | Código (repositorio), LangSmith / Langfuse | El thread_id/session_id se pasa en el código; la plataforma agrupa por él. |
| 27 | Captura feedback del usuario (user feedback scores) | Según el proyecto | Plataforma | Código (repositorio), LangSmith / Langfuse | El frontend o el backend captura la señal y la envía como score/feedback a la traza. |
| 28 | Arma un dashboard de métricas clave | Recomendada | Manual | LangSmith / Langfuse | Dashboards de LangSmith o Langfuse (o Grafana si quieres algo propio). |

### Confiabilidad

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 36 | Reintentos con espera creciente (retries + exponential backoff) | Obligatoria | Código | Código (repositorio) | Parámetros del cliente del modelo (max_retries) o .with_retry(). |
| 37 | Ten un modelo de respaldo (fallbacks) | Recomendada | Código | Código (repositorio) | .with_fallbacks([...]) en la definición del modelo. |
| 38 | Pon timeouts y máximo de pasos | Obligatoria | Código | Grafo de LangGraph, Código (repositorio) | recursion_limit del grafo y timeout del cliente del modelo. |
| 39 | Valida la salida y repárala (output parsing + retry) | Recomendada | Código | Código (repositorio) | El parser de salida o un nodo de reparación en el grafo. |
| 40 | Fija la versión del modelo (model pinning) | Obligatoria | Código | Variables de entorno / secret manager, Código (repositorio) | Nombre exacto con fecha en una variable de entorno o archivo de config. |
| 41 | Degrada con gracia (graceful degradation) | Recomendada | Código | Código (repositorio), Grafo de LangGraph | Bloque de manejo de errores o un nodo de escalamiento a humano. |

### Diseño y arquitectura

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 1 | Define la tarea antes que el modelo | Obligatoria | Código | Documentación del equipo, LangSmith / Langfuse | Ficha del proyecto con entradas, salidas y criterio de éxito; ese criterio se vuelve el dataset y los evaluadores. |
| 2 | Empieza simple (cadena antes que agente) | Recomendada | Manual | Código (repositorio) | Es una decisión de arquitectura: queda en la estructura del código. |
| 3 | Separa la lógica del prompt | Obligatoria | Código | Prompt registry | LangSmith Hub o Langfuse Prompts; como mínimo, archivos .txt/.yaml separados en el repositorio. |
| 4 | Diseña con estado explícito | Recomendada | Código | Grafo de LangGraph | La clase State (TypedDict o Pydantic) del grafo. |
| 5 | Pide salidas estructuradas | Obligatoria | Código | Código (repositorio) | Esquemas Pydantic usados con with_structured_output. |
| 6 | Que cada pieza haga una sola cosa | Recomendada | Manual | Código (repositorio), Grafo de LangGraph | Cada responsabilidad es un nodo o una función distinta. |
| 7 | Abstrae al proveedor | Según el proyecto | Código | Código (repositorio) | Configuración del modelo (init_chat_model) leída de un archivo de config o variable de entorno. |

### Prompts

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 8 | Versiona cada prompt | Obligatoria | Plataforma | Prompt registry | El historial de versiones del prompt en LangSmith Hub o Langfuse Prompts (o el historial de git si son archivos). |
| 9 | Etiqueta los entornos | Recomendada | Plataforma | Prompt registry | Las etiquetas production/staging del prompt registry; el código pide la etiqueta, no una versión fija. |
| 10 | Usa plantillas con variables | Recomendada | Plataforma | Prompt registry | La plantilla con sus variables vive en el registry; el código solo pasa los valores. |
| 11 | Da ejemplos dentro del prompt (few-shot) | Recomendada | Manual | Prompt registry | Dentro del mismo prompt (o en un dataset de ejemplos que el prompt consulta). |
| 12 | Separa instrucciones de datos | Recomendada | Plataforma | Prompt registry | Dentro del prompt (etiquetas delimitadoras). |
| 13 | Documenta el porqué de cada regla | Recomendada | Manual | Prompt registry, Documentación del equipo | Comentarios o la descripción de la versión en el registry, y decisiones de fondo en la documentación. |

### Despliegue y ciclo de vida (CI/CD)

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 54 | Integración continua para LLM | Recomendada | Código | Pipeline CI/CD | Un workflow de GitHub Actions (u otro CI) que corre los evals en cada pull request. |
| 55 | Despliegue gradual (canary / A/B testing) | Según el proyecto | Código | Prompt registry, Infraestructura / proveedor | Etiquetas de prompt más una regla de reparto de tráfico en el backend. |
| 56 | Separa los entornos | Obligatoria | Plataforma | Variables de entorno / secret manager, LangSmith / Langfuse | Un .env por entorno y un proyecto separado por entorno en LangSmith o Langfuse. |
| 57 | Versiona todo junto (reproducibility) | Recomendada | Código | Código (repositorio), Prompt registry, LangSmith / Langfuse | Git para el código, el registry para los prompts y la plataforma para datasets y experiments, enlazados por número de versión. |
| 58 | Vigila la deriva (drift monitoring) | Según el proyecto | Plataforma | LangSmith / Langfuse | Dashboards y análisis de temas sobre las trazas. |

### Equipo y proceso

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 59 | Revisa trazas reales cada semana (error analysis) | Obligatoria | Plataforma | Rutina del equipo | Es un hábito semanal que se hace dentro de la plataforma, no algo que se guarde. |
| 60 | Clasifica los errores por tipo | Recomendada | Manual | Documentación del equipo, LangSmith / Langfuse | Una hoja de errores o etiquetas (tags) sobre las trazas. |
| 61 | Documenta las decisiones | Según el proyecto | Código | Documentación del equipo | Notion, un doc o archivos de decisión (ADR) en el repositorio. |
| 62 | Define dueños | Según el proyecto | Código | Documentación del equipo | Tabla de responsables en la documentación del proyecto. |
| 63 | Mide el impacto de negocio, no solo métricas técnicas | Recomendada | Plataforma | LangSmith / Langfuse, Documentación del equipo | Scores de negocio en la plataforma y el reporte periódico para el cliente. |

### Costos y rendimiento

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 29 | Usa el modelo más barato que pase tus evals | Recomendada | Manual | Código (repositorio), LangSmith / Langfuse | El modelo elegido queda en la config; la evidencia para elegirlo, en los Experiments. |
| 30 | Enruta por dificultad (model routing) | Según el proyecto | Código | Grafo de LangGraph | Un nodo enrutador con aristas condicionales (add_conditional_edges). |
| 31 | Cachea | Según el proyecto | Código | Infraestructura / proveedor | Redis u otra caché para la caché semántica; el prompt caching lo hace el proveedor. |
| 32 | Controla el contexto (context window management) | Recomendada | Código | Grafo de LangGraph, Código (repositorio) | El checkpointer de LangGraph guarda el historial; el recorte o resumen es un paso en código. |
| 33 | Pon presupuestos y alertas | Recomendada | Manual | Infraestructura / proveedor, LangSmith / Langfuse | Límites de gasto en la consola del proveedor; alertas de costo en la plataforma. |
| 34 | Usa streaming | Según el proyecto | Código | Código (repositorio) | Backend (.stream()/astream) y frontend que pinta los fragmentos. |
| 35 | Procesa en lote lo no urgente (batch API) | Según el proyecto | Código | Código (repositorio), Infraestructura / proveedor | Un script o tarea programada que usa la Batch API del proveedor. |

### RAG (recuperación de documentos)

| N° | Práctica | Prioridad | Verificación | Dónde se guarda | Cómo |
|---|---|---|---|---|---|
| 49 | Evalúa la recuperación por separado de la generación | Según el proyecto | Plataforma | LangSmith / Langfuse | Evaluadores de recuperación (recall, precision) separados de los de respuesta. |
| 50 | Cuida el chunking | Según el proyecto | Manual | Código (repositorio) | El pipeline de ingesta (text splitter) en el código. |
| 51 | Mide la fidelidad (faithfulness / groundedness) | Según el proyecto | Plataforma | LangSmith / Langfuse | Evaluadores de faithfulness en la plataforma. |
| 52 | Mantén el índice actualizado | Según el proyecto | Manual | Base vectorial, Código (repositorio) | La base vectorial (pgvector en Supabase, Pinecone…) y el script de reindexado. |
| 53 | Cita las fuentes en la respuesta | Según el proyecto | Manual | Prompt registry, Código (repositorio) | La instrucción va en el prompt; los metadatos de la fuente, en el código de recuperación. |
