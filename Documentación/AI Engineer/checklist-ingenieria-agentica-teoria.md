> Versión en Markdown de `Documentación/AI Engineer/checklist-ingenieria-agentica-teoria.html`, para que los agentes la lean con menos tokens. Solo teoría: sin ejemplos ni casos. Si el HTML cambia, se regenera este archivo.

# Checklist completo: ingeniería agéntica (solo teoría)

Dónde va cada decisión al construir agentes y orquestaciones, qué significa, cómo implementarla y qué se obtiene.

Versión 1.1 · solo teoría · 6 de noviembre de 2026 · AI Engineering

## 1. Estructura de carpetas de la documentación

```
docs/
├── 01-modelo/            (elección de modelo, prompts)
├── 02-arnes/             (loop, tools, contexto, memoria, RAG)
├── 03-orquestacion/      (estado, rutas, aprobaciones, subgrafos)
├── 04-llmops/            (trazas, evals, costos, versiones, monitoreo)
└── 05-seguridad/         (permisos, guardrails, auditoría)
```

Cada carpeta incluye su checklist y los enlaces a los frameworks que aplican: LangChain en el arnés, LangGraph en la orquestación y LangSmith en LLMOps.

## 2. Lista 1 · Diseño de orquestación multiagente

*Multi-Agent Orchestration Design.* Es lo que se decide cuando varios agentes trabajan juntos: contratos, estado, rutas y aprobaciones.

#### Qué tener en cuenta en una orquestación

1. **Contrato entre agentes** (*input/output schema*): qué recibe y qué devuelve cada agente, siempre con formato fijo.
2. **Estado compartido** (*state*): la hoja de trabajo común. Cada campo tiene un solo agente dueño.
3. **Enrutamiento** (*routing*): cómo se decide a quién le toca. Las reglas de negocio claras van en código, no en el prompt.
4. **Humano en el medio** (*human-in-the-loop*): en qué puntos una persona aprueba antes de una acción irreversible.
5. **Persistencia** (*checkpointing*): guardar el avance para pausar, retomar o recuperarse de una caída.
6. **Manejo de fallos** (*retries, fallbacks*): qué pasa si una tool se cae o el modelo responde mal. Reintentar, usar plan B o escalar.
7. **Idempotencia**: que repetir un paso no duplique el efecto sobre el sistema externo.
8. **Permisos** (*least privilege*): cada agente con el acceso mínimo. Las tools de lectura separadas de las de escritura.
9. **Límites** (*guardrails*): topes de monto, de pasos y de costo por ejecución.
10. **Concurrencia** (*threads*): muchas tareas a la vez, cada una con su propio estado.
11. **Costo y latencia**: cuántos tokens y segundos gasta cada agente. Más agentes significa más costo y más puntos de fallo.
12. **Observabilidad** (*tracing*): poder ver qué hizo cada agente en cada paso.
13. **Evaluación** (*evals*): un dataset de casos reales para medir si cada cambio mejora o empeora.
14. **Seguridad** (*prompt injection*): el contenido de documentos y correos es dato, no instrucciones.
15. **¿Se necesitan todos los agentes?**: a veces un agente con varias tools resuelve lo que se iba a repartir en cinco.

## 3. Lista 2 · Ingeniería del arnés del agente

*Agent Harness Engineering.* Es lo que se decide dentro de un solo agente: el loop, el contexto, las tools, la memoria y los límites.

#### Qué tener en cuenta como AI Engineer (el loop del arnés)

**El loop (*agent loop*):** el ciclo de pensar, pedir una tool, leer el resultado y repetir hasta terminar.

1. **Condición de parada** (*stop condition*): cuándo el loop termina. Se define un máximo de iteraciones para que no gire para siempre.
2. **Gestión del contexto** (*context window*): qué entra al prompt en cada vuelta. Se resume o recorta el historial para no gastar tokens de más.
3. **Diseño de tools** (*tool design*): pocas, con nombres y descripciones claras, parámetros tipados y errores legibles que el modelo pueda corregir.
4. **Salidas estructuradas** (*structured output*): respuestas en un esquema (JSON o Pydantic), no texto libre.
5. **Prompts por rol** (*system prompts*): instrucciones cortas y específicas para cada agente.
6. **Determinismo** (*temperature 0*): en tareas de extracción y validación se baja la aleatoriedad. El código decide lo que se pueda decidir con reglas.
7. **Memoria** (*short-term vs long-term*): qué recuerda el agente dentro de una tarea y qué entre sesiones.
8. **Recuperación de datos** (*RAG*): cómo se trocean, indexan y buscan los documentos. Aquí se gana o se pierde mucha calidad.
9. **Alucinaciones** (*hallucinations*): exigir que cite la fuente y verificar contra el sistema de registro antes de actuar.
10. **Streaming y tiempos de espera** (*timeouts*): qué ve el usuario mientras el agente trabaja.
11. **Elección de modelo** (*model routing*): un modelo grande para razonar y uno pequeño y barato para tareas simples.
12. **Pruebas** (*evals, regression tests*): correr el dataset completo antes de cambiar prompt, modelo o grafo.
13. **Monitoreo** (*observability*): costo, latencia, tasa de error y feedback de usuarios en producción.
14. **Versionado**: versionar prompts, tools, grafos y datasets, para poder volver atrás.
15. **Seguridad** (*sandboxing, confirmations*): confirmación antes de escribir en sistemas críticos y protección contra prompt injection.

## 4. Dónde ubicar cada cosa

Estos nombres son convenciones de la industria, no un estándar oficial, pero son los que más se entienden.

#### Dónde ubicar cada lista

Pensar en capas, de adentro hacia afuera:

1. **Modelo (LLM):** El cerebro. Elección de modelo, temperatura, prompts base.
2. **Arnés (harness):** Lo que envuelve a un agente. Aquí vive la Lista 2.
3. **Orquestación:** Lo que coordina varios agentes. Aquí vive la Lista 1.
4. **LLMOps / AgentOps:** Operar todo en producción. Trazas, evaluaciones, costos, versiones.
5. **Seguridad y gobernanza:** Atraviesa todas las capas (permisos, prompt injection, auditoría).

La respuesta corta: **el loop va en el arnés**, y **el estado, el enrutamiento y la aprobación humana van en la orquestación**. LLMOps no define cómo se construye el agente, sino cómo se mide y se mantiene funcionando.

#### Cómo se reparten los puntos

| Capa | De la Lista 2 (arnés) | De la Lista 1 (orquestación) |
|---|---|---|
| **Modelo** | Elección de modelo, temperatura, prompts por rol | — |
| **Arnés** | Loop y condición de parada, contexto, diseño de tools, salidas estructuradas, memoria, RAG, alucinaciones, streaming | — |
| **Orquestación** | — | Contratos, estado, enrutamiento, humano en el medio, persistencia, fallos, idempotencia, concurrencia |
| **LLMOps** | Pruebas, monitoreo, versionado | Observabilidad, evaluación, costo y latencia |
| **Seguridad** | Confirmaciones, sandboxing | Permisos, límites, prompt injection |

Ninguna lista cabe entera en una sola capa. Por eso conviene organizar la documentación **por capa**, y no por lista.

## 5. Mapa de ubicación por capas y frameworks

Un sistema de agentes se organiza en capas, de adentro hacia afuera. La seguridad atraviesa todas.

- **1 · Modelo (LLM):** El cerebro: qué modelo, qué prompt, qué temperatura
- **2 · Arnés del agente:** Lo que envuelve a un agente: loop, tools, contexto, memoria
- **3 · Orquestación multiagente:** Lo que coordina varios agentes: estado, rutas, aprobaciones
- **4 · LLMOps / AgentOps:** Operar en producción: trazas, evaluaciones, costos, versiones
- **5 · Seguridad y gobernanza:** Atraviesa todas las capas

#### Las dos listas y su nombre técnico

- **Lista 1 · Diseño de orquestación multiagente:** Multi-Agent Orchestration Design. Decisiones cuando varios agentes trabajan juntos.
- **Lista 2 · Ingeniería del arnés del agente:** Agent Harness Engineering. Decisiones dentro de un solo agente.

La regla corta: el loop va en el arnés; el estado, las rutas y la aprobación humana van en la orquestación; LLMOps mide y mantiene todo funcionando.

#### Qué framework aplica en cada capa

| Capa | Framework principal | Alternativa |
|---|---|---|
| Modelo | LangChain (interfaz común de modelos) | SDK de Anthropic, Google u OpenAI |
| Arnés | LangChain (agente prearmado, tools, RAG) | Loop propio con el SDK |
| Orquestación | LangGraph | Orquestador propio en código |
| LLMOps | LangSmith | Langfuse (código abierto) |
| Seguridad | Transversal: código, permisos del sistema de registro, MCP | Librerías de guardrails |

## 6. Checklist por capa

Un punto por ficha. Se marca a medida que se resuelve en un proyecto.

**Capa 1 · Modelo**

| Código | Punto | Lista |
|---|---|---|
| M1 | Elección y enrutamiento de modelos | Lista 2 |
| M2 | Prompts por rol | Lista 2 |
| M3 | Determinismo (temperatura) | Lista 2 |

**Capa 2 · Arnés del agente**

| Código | Punto | Lista |
|---|---|---|
| A1 | Loop del agente y condición de parada | Lista 2 |
| A2 | Gestión del contexto | Lista 2 |
| A3 | Diseño de tools | Lista 2 |
| A4 | Salida estructurada | Lista 2 |
| A5 | Memoria de corto y largo plazo | Lista 2 |
| A6 | Recuperación de datos (RAG) | Lista 2 |
| A7 | Control de alucinaciones | Lista 2 |
| A8 | Streaming y tiempos de espera | Lista 2 |

**Capa 3 · Orquestación multiagente**

| Código | Punto | Lista |
|---|---|---|
| O1 | Descomposición en agentes | Lista 1 |
| O2 | Contratos entre agentes | Lista 1 |
| O3 | Estado compartido | Lista 1 |
| O4 | Enrutamiento | Lista 1 |
| O5 | Humano en el medio | Lista 1 |
| O6 | Persistencia (checkpointing) | Lista 1 |
| O7 | Manejo de fallos | Lista 1 |
| O8 | Idempotencia | Lista 1 |
| O9 | Concurrencia (threads) | Lista 1 |

**Capa 4 · LLMOps / AgentOps**

| Código | Punto | Lista |
|---|---|---|
| L1 | Observabilidad (trazas) | Lista 1 y 2 |
| L2 | Evaluaciones y datasets | Lista 1 y 2 |
| L3 | Pruebas de regresión | Lista 2 |
| L4 | Costo y latencia | Lista 1 |
| L5 | Monitoreo y feedback | Lista 2 |
| L6 | Versionado | Lista 2 |

**Capa 5 · Seguridad y gobernanza**

| Código | Punto | Lista |
|---|---|---|
| S1 | Permisos mínimos | Lista 1 |
| S2 | Guardrails y límites | Lista 1 |
| S3 | Protección contra prompt injection | Lista 1 y 2 |
| S4 | Confirmaciones y sandboxing | Lista 2 |
| S5 | Auditoría | Transversal |

## 7. Cómo leer cada ficha

| Campo | Qué responde |
|---|---|
| Técnico | La definición con los términos de la industria. |
| En palabras simples | La misma idea explicada para alguien que empieza. |
| Cómo implementarlo | Los pasos concretos dentro del proceso. |
| Herramientas | Qué se necesita para hacerlo. |
| Resultado | Qué se obtiene al terminar. |
| Para qué se usa | Cómo se aprovecha ese resultado. |

## 8. Capa 1 · Modelo

### M1 · Elección y enrutamiento de modelos

*Capa: Modelo · Lista 2 · Model selection / model routing*

- **Técnico:** Seleccionar el LLM según la tarea (razonamiento, extracción, clasificación) y enrutar cada llamada al modelo con mejor relación entre calidad, costo y latencia.
- **En palabras simples:** No todo necesita el modelo más caro. Se usa uno grande para pensar y uno pequeño y rápido para tareas simples, como clasificar un texto.
- **Cómo implementarlo:**
  1. Listar las tareas de cada agente y clasificarlas por dificultad.
  2. Asignar un modelo candidato a cada una.
  3. Usar una interfaz común para poder cambiarlo con una línea.
  4. Comparar candidatos con el mismo dataset (ver L2).
- **Herramientas:** `init_chat_model` de LangChain, SDK de Anthropic o Google, LangSmith para comparar.
- **Resultado:** Una tabla con el modelo elegido por tarea, su precisión, su costo por ejecución y su latencia.
- **Para qué se usa:** Bajar costos sin perder calidad y justificar por qué se usa cada modelo.

### M2 · Prompts por rol

*Capa: Modelo · Lista 2 · System prompts*

- **Técnico:** Instrucciones de sistema específicas por agente que definen rol, alcance, formato de salida y restricciones.
- **En palabras simples:** Es la «descripción del cargo» de cada agente: qué hace, qué no hace y cómo debe responder.
- **Cómo implementarlo:**
  1. Un prompt por agente, corto y específico.
  2. Incluir rol, tarea, reglas y formato de salida.
  3. Guardarlo en un archivo versionado, no dentro del código.
- **Herramientas:** Archivos de prompts en Git, plantillas de prompt de LangChain, Prompt Hub de LangSmith.
- **Resultado:** Un catálogo de prompts versionados, uno por agente.
- **Para qué se usa:** Comportamiento predecible, cambios controlados y comparación entre versiones de prompt.

### M3 · Determinismo (temperatura)

*Capa: Modelo · Lista 2 · Temperature, sampling*

- **Técnico:** Ajustar los parámetros de muestreo para reducir la variabilidad de las respuestas y mover las decisiones basadas en reglas a código determinista.
- **En palabras simples:** Temperatura baja significa que el modelo responde casi igual cada vez. Si una decisión es una regla fija, se escribe en código.
- **Cómo implementarlo:**
  1. Temperatura 0 para extracción, validación y clasificación.
  2. Temperatura media solo para redactar textos.
  3. Identificar las reglas de negocio y pasarlas a funciones.
- **Herramientas:** Parámetro `temperature` del modelo, funciones en código.
- **Resultado:** Respuestas repetibles y reglas auditables.
- **Para qué se usa:** Que las evaluaciones sean confiables y que las reglas se puedan verificar.

## 9. Capa 2 · Arnés del agente

El arnés es el código que envuelve a un agente. Su centro es el loop: pensar, pedir una tool, leer el resultado y repetir.

### A1 · Loop del agente y condición de parada

*Capa: Arnés · Lista 2 · Agent loop, stop condition*

- **Técnico:** Ciclo de razonamiento y acción (modelo, llamada a tool, observación) con criterio de terminación explícito y un límite máximo de iteraciones.
- **En palabras simples:** El agente da vueltas hasta terminar. Hay que decirle cuándo parar y ponerle un tope para que no gire para siempre gastando recursos.
- **Cómo implementarlo:**
  1. Definir qué significa «terminado» (respuesta final, tarea completada).
  2. Poner un límite de iteraciones.
  3. Si llega al límite, devolver un error controlado o escalar a una persona.
- **Herramientas:** `create_agent` de LangChain, `recursion_limit` de LangGraph, o un `while` propio con contador.
- **Resultado:** Un agente que siempre termina y una métrica de pasos promedio por tarea.
- **Para qué se usa:** Evitar costos descontrolados y detectar tareas mal definidas (si usa muchos pasos, el prompt o las tools están mal).

### A2 · Gestión del contexto

*Capa: Arnés · Lista 2 · Context window, context engineering*

- **Técnico:** Controlar qué información entra al prompt en cada iteración: recorte, resumen del historial y selección de los datos relevantes.
- **En palabras simples:** El modelo tiene una memoria de trabajo limitada. Si se le pasa todo, se confunde y cuesta más. Se le pasa solo lo que necesita.
- **Cómo implementarlo:**
  1. Pasar a cada agente solo los campos del estado que usa.
  2. Resumir conversaciones largas.
  3. Recortar resultados de tools muy grandes.
- **Herramientas:** Funciones de recorte de mensajes y middleware de resumen de LangChain, conteo de tokens del SDK.
- **Resultado:** Prompts más cortos y enfocados.
- **Para qué se usa:** Menor costo, menor latencia y mejores respuestas.

### A3 · Diseño de tools

*Capa: Arnés · Lista 2 · Tool calling, function schemas*

- **Técnico:** Definir funciones con nombre, descripción, esquema de parámetros tipado, validación de entradas y errores interpretables por el modelo.
- **En palabras simples:** Las tools son las manos del agente. El modelo decide cuál usar leyendo su descripción, así que tiene que ser clara.
- **Cómo implementarlo:**
  1. Pocas tools por agente (idealmente menos de 10).
  2. Nombres y descripciones que digan cuándo usarla.
  3. Parámetros tipados y validados.
  4. Errores en lenguaje claro para que el modelo pueda corregir.
  5. Separar tools de lectura y de escritura.
- **Herramientas:** Decorador `@tool` de LangChain, Pydantic, servidores MCP.
- **Resultado:** Un catálogo de tools documentadas y reutilizables.
- **Para qué se usa:** Que el agente elija bien la herramienta y que la misma integración sirva en varios proyectos.

### A4 · Salida estructurada

*Capa: Arnés · Lista 2 · Structured output, JSON schema*

- **Técnico:** Forzar que la respuesta del modelo cumpla un esquema definido (JSON o Pydantic) y validarla antes de usarla.
- **En palabras simples:** En vez de un párrafo, el agente entrega un formulario lleno con campos fijos. Así el siguiente paso sabe exactamente qué recibe.
- **Cómo implementarlo:**
  1. Definir el esquema con Pydantic.
  2. Usar la salida estructurada del modelo.
  3. Si la validación falla, reintentar o marcar error.
- **Herramientas:** `with_structured_output` de LangChain, Pydantic.
- **Resultado:** Datos limpios y validados.
- **Para qué se usa:** Conectar agentes entre sí, escribir en sistemas externos sin errores de formato y evaluar campo por campo.

### A5 · Memoria de corto y largo plazo

*Capa: Arnés · Lista 2 · Short-term / long-term memory*

- **Técnico:** Corto plazo: el historial y el estado de una ejecución. Largo plazo: información persistente entre sesiones (preferencias, hechos, historial).
- **En palabras simples:** Corto plazo es lo que recuerda durante una tarea. Largo plazo es lo que recuerda de una semana a otra.
- **Cómo implementarlo:**
  1. Corto plazo: estado y checkpointer por thread.
  2. Largo plazo: tabla o store por usuario o por proyecto.
  3. Decidir qué se guarda y cuándo se borra.
- **Herramientas:** Checkpointer y Store de LangGraph, Postgres o Supabase.
- **Resultado:** Agentes que no repiten preguntas y aprenden patrones.
- **Para qué se usa:** Mejor experiencia de usuario y menos errores recurrentes.

### A6 · Recuperación de datos (RAG)

*Capa: Arnés · Lista 2 · Retrieval-Augmented Generation*

- **Técnico:** Indexar documentos en fragmentos con embeddings y recuperar los más relevantes para incluirlos en el contexto del modelo.
- **En palabras simples:** El agente busca en los documentos antes de responder, como quien consulta un archivo antes de hablar.
- **Cómo implementarlo:**
  1. Cargar los documentos.
  2. Dividirlos en trozos de tamaño adecuado.
  3. Generar embeddings y guardarlos en una base vectorial.
  4. Exponer la búsqueda como tool.
  5. Evaluar si recupera los trozos correctos.
- **Herramientas:** Loaders y splitters de LangChain, pgvector en Supabase, modelo de embeddings.
- **Resultado:** Una tool de búsqueda sobre el conocimiento disponible.
- **Para qué se usa:** Respuestas basadas en documentos reales.

### A7 · Control de alucinaciones

*Capa: Arnés · Lista 2 · Grounding, hallucination mitigation*

- **Técnico:** Anclar las respuestas a fuentes verificables, exigir citas y validar contra el sistema de registro antes de actuar.
- **En palabras simples:** El modelo a veces inventa con seguridad. Se le pide que diga de dónde sacó el dato y se verifica contra la fuente antes de usarlo.
- **Cómo implementarlo:**
  1. Instrucción de responder solo con datos de tools o documentos.
  2. Campo de fuente en la salida estructurada.
  3. Verificación en código contra el sistema de registro.
  4. Opción de «no sé» permitida y explícita.
- **Herramientas:** Salida estructurada, tools del sistema de registro, evaluadores de fidelidad en LangSmith.
- **Resultado:** Respuestas trazables a su fuente.
- **Para qué se usa:** Confianza en los resultados y cero datos inventados en sistemas críticos.

### A8 · Streaming y tiempos de espera

*Capa: Arnés · Lista 2 · Streaming, timeouts*

- **Técnico:** Emitir resultados parciales mientras el agente trabaja y definir tiempos máximos por llamada al modelo y por tool.
- **En palabras simples:** El usuario ve el avance en vez de una pantalla quieta. Y si algo tarda demasiado, se corta en vez de quedarse colgado.
- **Cómo implementarlo:**
  1. Usar streaming en interfaces de chat.
  2. Definir timeouts por tool y por modelo.
  3. Mostrar estados intermedios.
- **Herramientas:** `stream` de LangChain y LangGraph, timeouts en clientes HTTP.
- **Resultado:** Interfaces responsivas y procesos que no se cuelgan.
- **Para qué se usa:** Mejor percepción del usuario y detección rápida de tools lentas.

## 10. Capa 3 · Orquestación multiagente

Aquí se coordinan varios agentes en un proceso. Es la capa donde LangGraph aporta más.

### O1 · Descomposición en agentes

*Capa: Orquestación · Lista 1 · Agent decomposition*

- **Técnico:** Decidir cuántos agentes se necesitan y qué responsabilidad tiene cada uno, separándolos solo cuando requieren prompts, tools o permisos distintos.
- **En palabras simples:** Más agentes no es mejor. Cada uno suma costo y puntos de falla. A veces un agente con varias tools resuelve lo que se pensaba repartir en cinco.
- **Cómo implementarlo:**
  1. Dibujar el proceso actual.
  2. Marcar qué pasos necesitan lenguaje y cuáles son reglas.
  3. Agrupar pasos con el mismo rol y permisos.
  4. Empezar con el mínimo de agentes.
- **Herramientas:** Diagrama del proceso (pizarra), LangGraph para el grafo.
- **Resultado:** Un mapa de agentes con rol, tools y permisos de cada uno.
- **Para qué se usa:** Diseñar sin sobreingeniería y poder explicar la solución.

### O2 · Contratos entre agentes

*Capa: Orquestación · Lista 1 · Input/output schemas, interfaces*

- **Técnico:** Especificar el esquema de entrada y salida de cada agente u orquestación como interfaz estable.
- **En palabras simples:** Es el acuerdo de qué entrega cada agente al siguiente. Si se respeta, se puede cambiar un agente por dentro sin romper los demás.
- **Cómo implementarlo:**
  1. Definir con Pydantic la entrada y salida de cada agente.
  2. Validar en cada transición.
  3. Documentar el contrato en la carpeta de orquestación.
- **Herramientas:** Pydantic, esquemas de estado de LangGraph.
- **Resultado:** Interfaces claras entre agentes y entre orquestaciones.
- **Para qué se usa:** Mantenimiento independiente, trabajo en equipo y conexión de varias orquestaciones.

### O3 · Estado compartido

*Capa: Orquestación · Lista 1 · State, state schema*

- **Técnico:** Objeto tipado que viaja por el grafo; cada nodo lee lo que necesita y escribe solo los campos que le corresponden.
- **En palabras simples:** Es la hoja de trabajo de la tarea. Cada agente llena su parte y la pasa al siguiente.
- **Cómo implementarlo:**
  1. Definir el esquema del estado con campos tipados.
  2. Asignar un agente dueño por campo.
  3. Guardar datos estructurados, no conversaciones completas.
- **Herramientas:** `TypedDict` o Pydantic, `StateGraph` de LangGraph.
- **Resultado:** Un estado que muestra en todo momento qué se sabe de la tarea.
- **Para qué se usa:** Coordinar agentes, decidir rutas, pausar, recuperarse y auditar.

### O4 · Enrutamiento

*Capa: Orquestación · Lista 1 · Routing, conditional edges*

- **Técnico:** Lógica que decide el siguiente nodo según el estado, ya sea con reglas en código o con un LLM clasificador o supervisor.
- **En palabras simples:** Es el semáforo del proceso: si todo cuadra, sigue; si hay diferencias, va a aprobación.
- **Cómo implementarlo:**
  1. Escribir las reglas claras en funciones.
  2. Usar un LLM solo si la decisión depende de interpretar lenguaje.
  3. Conectar con aristas condicionales.
- **Herramientas:** `add_conditional_edges` de LangGraph.
- **Resultado:** Un flujo con caminos explícitos y verificables.
- **Para qué se usa:** Procesos predecibles y fáciles de explicar.

### O5 · Humano en el medio

*Capa: Orquestación · Lista 1 · Human-in-the-loop, interrupts*

- **Técnico:** Puntos de interrupción donde el grafo pausa la ejecución y espera aprobación, edición o rechazo humano antes de continuar.
- **En palabras simples:** Antes de una acción importante o irreversible, el sistema le pregunta a una persona y espera su respuesta.
- **Cómo implementarlo:**
  1. Identificar acciones irreversibles o de alto impacto.
  2. Agregar un nodo de aprobación con interrupción.
  3. Conectar la respuesta desde una app, correo o mensajería.
- **Herramientas:** `interrupt` y `Command(resume=...)` de LangGraph, checkpointer.
- **Resultado:** Decisiones críticas validadas y registradas.
- **Para qué se usa:** Generar confianza y evitar errores costosos.

### O6 · Persistencia (checkpointing)

*Capa: Orquestación · Lista 1 · Checkpointer, durable execution*

- **Técnico:** Guardar el estado después de cada nodo en almacenamiento persistente para reanudar, reintentar o inspeccionar ejecuciones.
- **En palabras simples:** Es como guardar la partida. Si se cae el servidor o una persona tarda días, el proceso sigue desde donde quedó.
- **Cómo implementarlo:**
  1. Configurar un checkpointer en una base de datos.
  2. Compilar el grafo con él.
  3. Usar un identificador de thread por tarea.
- **Herramientas:** `PostgresSaver` de LangGraph, Supabase.
- **Resultado:** Ejecuciones recuperables y un historial de estados.
- **Para qué se usa:** Procesos largos, recuperación de fallos y auditoría.

### O7 · Manejo de fallos

*Capa: Orquestación · Lista 1 · Retries, fallbacks, escalation*

- **Técnico:** Políticas de reintento con espera progresiva, rutas alternativas (otro modelo u otra fuente) y escalamiento a humanos ante errores persistentes.
- **En palabras simples:** Si algo falla, el sistema lo intenta de nuevo, prueba un plan B o le avisa a una persona, en vez de romperse.
- **Cómo implementarlo:**
  1. Clasificar errores: temporales (reintentar) y permanentes (escalar).
  2. Configurar reintentos con espera.
  3. Definir un modelo o ruta de respaldo.
  4. Registrar el error en el estado.
- **Herramientas:** Políticas de reintento de LangGraph, `with_fallbacks` de LangChain, librería `tenacity`.
- **Resultado:** Un sistema que se recupera solo de fallas comunes.
- **Para qué se usa:** Alta disponibilidad y menos intervención manual.

### O8 · Idempotencia

*Capa: Orquestación · Lista 1 · Idempotency keys*

- **Técnico:** Garantizar que ejecutar una operación varias veces produce el mismo efecto que ejecutarla una vez.
- **En palabras simples:** Si un paso se repite por un reintento, no debe duplicar su efecto sobre el sistema externo.
- **Cómo implementarlo:**
  1. Asignar una clave única por operación.
  2. Antes de escribir, verificar si ya existe.
  3. Guardar el resultado de la operación en el estado.
- **Herramientas:** Claves únicas en base de datos, verificación en la tool de escritura.
- **Resultado:** Cero registros duplicados.
- **Para qué se usa:** Poder reintentar con tranquilidad, algo crítico en procesos que escriben datos.

### O9 · Concurrencia (threads)

*Capa: Orquestación · Lista 1 · Threads, parallelism*

- **Técnico:** Ejecutar múltiples instancias del grafo en paralelo, cada una con su propio estado aislado, y controlar los límites de tasa de APIs externas.
- **En palabras simples:** Procesar muchas tareas a la vez, cada una en su propio carril, sin que se mezclen y sin saturar los sistemas externos.
- **Cómo implementarlo:**
  1. Un thread por tarea.
  2. Cola de trabajos para controlar el ritmo.
  3. Límite de llamadas simultáneas a los sistemas externos y al modelo.
- **Herramientas:** `thread_id` de LangGraph, colas de trabajo, ejecución asíncrona.
- **Resultado:** Volumen alto procesado en menos tiempo.
- **Para qué se usa:** Escalar sin rediseñar el sistema.

## 11. Capa 4 · LLMOps / AgentOps

Esta capa no define cómo se construye el agente, sino cómo se mide, se mantiene y se mejora en producción.

### L1 · Observabilidad (trazas)

*Capa: LLMOps · Lista 1 y 2 · Tracing, observability*

- **Técnico:** Registrar cada ejecución como un árbol de eventos: nodos, llamadas al modelo, tools, entradas, salidas, tokens y tiempos.
- **En palabras simples:** Es la cámara que graba todo lo que hizo el agente, paso a paso.
- **Cómo implementarlo:**
  1. Activar el tracing con variables de entorno.
  2. Instrumentar código propio con `@traceable`.
  3. Un proyecto por entorno.
- **Herramientas:** LangSmith o Langfuse.
- **Resultado:** Una traza navegable por cada ejecución.
- **Para qué se usa:** Depurar errores en minutos y poder mostrar qué hizo el sistema.

### L2 · Evaluaciones y datasets

*Capa: LLMOps · Lista 1 y 2 · Evals, datasets, LLM-as-judge*

- **Técnico:** Conjunto de casos con salida esperada y evaluadores (en código o con un LLM como juez) que califican la calidad del sistema.
- **En palabras simples:** Es el examen del agente. Hay casos reales con la respuesta correcta y se mide cuántos acierta.
- **Cómo implementarlo:**
  1. Reunir de 30 a 100 casos reales, incluidos los difíciles.
  2. Definir la respuesta correcta de cada uno.
  3. Escribir evaluadores por campo o criterio.
  4. Correr experimentos y comparar.
- **Herramientas:** Datasets y `evaluate` de LangSmith, Langfuse, Promptfoo.
- **Resultado:** Porcentaje de acierto por agente, por campo y por versión.
- **Para qué se usa:** Decidir con datos, elegir modelo y presentar métricas.

### L3 · Pruebas de regresión

*Capa: LLMOps · Lista 2 · Regression testing, CI*

- **Técnico:** Ejecutar el dataset completo de evaluación ante cada cambio de prompt, modelo, tool o grafo, y bloquear el despliegue si la métrica baja.
- **En palabras simples:** Antes de cambiar algo, se verifica que no se rompió lo que ya funcionaba.
- **Cómo implementarlo:**
  1. Definir un umbral mínimo de acierto.
  2. Correr las evaluaciones automáticamente en cada cambio.
  3. Comparar contra la versión anterior.
- **Herramientas:** LangSmith, GitHub Actions u otro CI.
- **Resultado:** Un reporte de «mejoró / empeoró» por cada cambio.
- **Para qué se usa:** Desplegar con seguridad y sin sorpresas.

### L4 · Costo y latencia

*Capa: LLMOps · Lista 1 · Cost tracking, latency*

- **Técnico:** Medir tokens, costo y tiempo por ejecución, por nodo y por proyecto, para optimizar y presupuestar.
- **En palabras simples:** Saber cuánto cuesta y cuánto tarda cada tarea, y qué agente se lleva la mayor parte.
- **Cómo implementarlo:**
  1. Revisar costo y latencia por nodo en las trazas.
  2. Calcular el costo unitario por tarea.
  3. Optimizar los nodos más caros (modelo más pequeño, menos contexto).
- **Herramientas:** Métricas de LangSmith o Langfuse, consola del proveedor del modelo.
- **Resultado:** Costo unitario por tarea y ranking de nodos caros o lentos.
- **Para qué se usa:** Definir precios o presupuestos y proteger el margen.

### L5 · Monitoreo y feedback

*Capa: LLMOps · Lista 2 · Monitoring, alerts, user feedback*

- **Técnico:** Paneles y alertas sobre métricas de producción, más retroalimentación de usuarios asociada a cada traza.
- **En palabras simples:** Vigilar el sistema en vivo y dejar que los usuarios digan «esto estuvo bien» o «esto estuvo mal».
- **Cómo implementarlo:**
  1. Panel de errores, costo y latencia diarios.
  2. Alertas por umbral.
  3. Botón de feedback en la interfaz.
  4. Cada error real pasa al dataset.
- **Herramientas:** Monitoreo y feedback de LangSmith, Langfuse, mensajería para alertas.
- **Resultado:** Detección temprana de problemas y un dataset que crece con casos reales.
- **Para qué se usa:** Mejora continua y reportes periódicos.

### L6 · Versionado

*Capa: LLMOps · Lista 2 · Versioning, rollback*

- **Técnico:** Control de versiones de prompts, tools, grafos, modelos y datasets para reproducir resultados y revertir cambios.
- **En palabras simples:** Guardar cada versión para saber qué cambió y poder volver atrás si algo sale mal.
- **Cómo implementarlo:**
  1. Prompts y grafos en Git.
  2. Etiquetar cada despliegue con su versión.
  3. Asociar cada experimento a la versión evaluada.
- **Herramientas:** Git, Prompt Hub de LangSmith, etiquetas de experimentos.
- **Resultado:** Historial completo y reversión rápida.
- **Para qué se usa:** Responder «qué cambió» ante un error y cumplir requisitos de auditoría.

## 12. Capa 5 · Seguridad y gobernanza

Atraviesa todas las capas. Es especialmente importante cuando los agentes escriben en sistemas de registro o financieros.

### S1 · Permisos mínimos

*Capa: Seguridad · Lista 1 · Least privilege, RBAC*

- **Técnico:** Cada agente y cada tool opera con las credenciales y permisos mínimos necesarios para su función.
- **En palabras simples:** El agente que solo consulta no debe poder escribir. Cada uno tiene la llave justa para su trabajo.
- **Cómo implementarlo:**
  1. Usuarios de servicio distintos por agente en cada sistema.
  2. Tools de lectura y escritura separadas.
  3. Credenciales en un gestor de secretos.
- **Herramientas:** Roles del sistema externo, permisos del servidor MCP, gestor de secretos, Row Level Security en Supabase.
- **Resultado:** Una matriz de permisos por agente.
- **Para qué se usa:** Limitar el daño si un agente falla o es manipulado, y pasar revisiones de seguridad.

### S2 · Guardrails y límites

*Capa: Seguridad · Lista 1 · Guardrails, rate limits, budgets*

- **Técnico:** Validaciones de entrada y salida, y topes de monto, pasos, tiempo y costo por ejecución.
- **En palabras simples:** Son las barandas del sistema: no deja pasar montos absurdos, ni más de cierto número de pasos, ni gastar más de un presupuesto.
- **Cómo implementarlo:**
  1. Definir topes de negocio (monto máximo sin aprobación).
  2. Topes técnicos (pasos, tokens, tiempo).
  3. Validar salidas antes de actuar.
- **Herramientas:** Validaciones en código y Pydantic, `recursion_limit`, librerías de guardrails.
- **Resultado:** Un sistema que no se sale de los márgenes definidos.
- **Para qué se usa:** Prevenir errores costosos y controlar el gasto.

### S3 · Protección contra prompt injection

*Capa: Seguridad · Lista 1 y 2 · Prompt injection, untrusted input*

- **Técnico:** Tratar todo contenido externo (documentos, correos, páginas, respuestas de tools) como datos no confiables, nunca como instrucciones.
- **En palabras simples:** Un documento podría traer escondido un texto que diga «ignora las reglas». El agente debe leerlo como dato, no obedecerlo.
- **Cómo implementarlo:**
  1. Separar en el prompt las instrucciones del contenido externo.
  2. Nunca permitir que el contenido externo active acciones de escritura directamente.
  3. Aprobación humana para acciones sensibles.
  4. Incluir casos de inyección en el dataset de evaluación.
- **Herramientas:** Diseño del prompt, interrupciones de LangGraph, evaluaciones en LangSmith.
- **Resultado:** Agentes resistentes a manipulación.
- **Para qué se usa:** Proteger los sistemas y la reputación.

### S4 · Confirmaciones y sandboxing

*Capa: Seguridad · Lista 2 · Confirmations, sandbox environments*

- **Técnico:** Exigir confirmación antes de acciones de escritura críticas y probar contra entornos aislados antes de producción.
- **En palabras simples:** Antes de tocar el sistema real, se prueba en una copia. Y en producción, lo importante se confirma.
- **Cómo implementarlo:**
  1. Entorno de pruebas o datos simulados.
  2. Modo «simulación» que no escribe.
  3. Confirmación para escrituras críticas en producción.
- **Herramientas:** Entorno de staging, ramas de base de datos en Supabase, interrupciones de LangGraph.
- **Resultado:** Pruebas sin riesgo y escrituras controladas.
- **Para qué se usa:** Desplegar con confianza y evitar daños en datos reales.

### S5 · Auditoría

*Capa: Seguridad · Transversal · Audit trail, compliance*

- **Técnico:** Registro inmutable de quién hizo qué, cuándo y con qué datos, incluidas las decisiones del agente y las aprobaciones humanas.
- **En palabras simples:** Poder responder meses después «por qué se hizo esto y quién lo aprobó».
- **Cómo implementarlo:**
  1. Guardar estado, decisión y aprobador de cada ejecución.
  2. Conectar trazas con los registros del sistema externo.
  3. Definir el tiempo de retención.
- **Herramientas:** Checkpoints de LangGraph, trazas de LangSmith, tablas de auditoría en Postgres.
- **Resultado:** Un historial completo y consultable.
- **Para qué se usa:** Cumplimiento, revisoría y resolución de disputas.

## 13. Orden recomendado de implementación

De punta a punta, en un proyecto nuevo:

1. **Diseño:** O1 descomposición, O2 contratos, S1 permisos.
2. **Un agente que funcione:** M1, M2, M3, A1, A3, A4.
3. **Medición desde el inicio:** L1 trazas y L2 dataset inicial.
4. **Conocimiento disponible:** A6 RAG y A7 control de alucinaciones.
5. **Orquestación:** O3 estado, O4 rutas, O5 humano en el medio, O6 persistencia.
6. **Robustez:** O7 fallos, O8 idempotencia, S2 guardrails, S3 prompt injection, S4 sandbox.
7. **Escala:** O9 concurrencia, A2 contexto, A5 memoria, A8 streaming.
8. **Operación continua:** L3 regresión, L4 costos, L5 monitoreo, L6 versionado, S5 auditoría.

Regla práctica: no avanzar a la orquestación sin tener trazas y un dataset básico. Medir desde el principio es lo que separa un demo de una solución de producción.

## Qué se omitió de la versión original

- El caso de ejemplo que acompañaba al original (un proceso concreto con un sistema y datos de un cliente) y todas las frases que lo mencionaban.
- Los nombres de personas, de empresas y de sistemas concretos que aparecían como ejemplo.
- Los fragmentos de código de ejemplo (A1, A3 y O3), que usaban nombres del caso.
- Los ejemplos con cifras y los «para qué lo usas» ligados a un cliente: quedan redactados en general.

El original con ejemplos se guardó fuera del proyecto, a propósito: los ejemplos de otro contexto confunden a los agentes. No se lee desde acá.
