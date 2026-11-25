# Langchain oficial

*Caja negra, observabilidad y trazas, y el Ciclo de Vida del Desarrollo del Agente (ADLC) con las herramientas de cada fase (LangSmith Essentials, módulo 0.1)*

Versión 1.1 · 2026-11-24

## Índice

- [1. Tu agente es una caja negra](#s1)
   - [1.1 Las entradas son ilimitadas](#s1-1)
   - [1.2 Las salidas varían](#s1-2)
   - [1.3 El razonamiento es invisible](#s1-3)
   - [1.4 La consecuencia práctica](#s1-4)
   - [1.5 Un buen resultado no es evidencia de buen comportamiento](#s1-5)
   - [1.6 Pregunta de repaso](#s1-6)
- [2. Cómo hacer visible la caja negra](#s2)
   - [2.1 Qué se debe registrar](#s2-1)
   - [2.2 Herramientas disponibles](#s2-2)
   - [2.3 Qué se suma sobre las trazas](#s2-3)
- [3. Qué incluye la observabilidad de un agente](#s3)
- [4. Qué revisar en las trazas y cómo mejorar el agente](#s4)
- [5. Ciclo de Vida del Desarrollo del Agente (ADLC)](#s5)
   - [5.1 La lógica del ciclo](#s5-1)
   - [5.2 Mapa rápido: fase → arquitectura del agente](#s5-2)
   - [5.3 Glosario: harness, loop y otras piezas clave](#s5-3)
   - [5.4 Fase 1: Build (Construir)](#s5-4)
   - [5.5 Fase 2: Test (Probar)](#s5-5)
   - [5.6 Fase 3: Deploy (Desplegar)](#s5-6)
   - [5.7 Fase 4: Monitor (Monitorear)](#s5-7)
   - [5.8 Capa transversal: Govern (Gobernar)](#s5-8)
   - [5.9 Ejemplo del ciclo completo](#s5-9)
   - [5.10 Resumen](#s5-10)

<a id="s1"></a>

## 1. Tu agente es una caja negra

Los agentes rompen los hábitos de depuración que el software ordinario enseñó. Cuando el software tradicional falla, deja un rastro: las entradas están acotadas, la misma entrada da la misma salida y un bloqueo entrega una pila de seguimiento (stack trace) que apunta a la línea de código problemática.

Los agentes no ofrecen nada de eso. Desde afuera solo se ve la entrada y la respuesta final; todo lo que ocurrió en medio queda oculto.

<a id="s1-1"></a>

### 1.1 Las entradas son ilimitadas

El lenguaje natural no tiene un conjunto fijo de entradas válidas, así que no se puede prever cómo formularán las personas una petición ni qué pedirán. Por eso no es posible probar todos los casos de antemano.

<a id="s1-2"></a>

### 1.2 Las salidas varían

Los LLM muestrean de forma probabilística, por lo que una pregunta idéntica puede dar respuestas diferentes en ejecuciones consecutivas. No se puede reproducir un fallo con solo repetir la entrada.

<a id="s1-3"></a>

### 1.3 El razonamiento es invisible

Una sola respuesta puede ocultar una docena de llamadas a modelos y herramientas. El agente eligió las herramientas, el pedido y qué hacer con cada resultado, y nada de eso llega al usuario.

<a id="s1-4"></a>

### 1.4 La consecuencia práctica

Cuando un cliente dice que el agente falló su pedido, solo hay un párrafo de texto y ni idea de qué paso más arriba salió mal. No se sabe si eligió mal la herramienta, si la herramienta devolvió datos erróneos o si el modelo interpretó mal el resultado.

<a id="s1-5"></a>

### 1.5 Un buen resultado no es evidencia de buen comportamiento

Un agente puede llegar a una respuesta plausible a través de un camino roto: por ejemplo, una herramienta que falló y un modelo que «adivinó» bien. Mañana el mismo camino roto dará una respuesta mala, sin aviso previo.

> No puedes depurar un agente solo a partir de su salida.

<a id="s1-6"></a>

### 1.6 Pregunta de repaso

**¿Por qué la salida final de un agente es una señal débil de si el agente se comportó correctamente?**

**Respuesta correcta (A):** oculta detrás de sí el modelo y las llamadas a herramientas, de modo que una falla no tiene causa visible.

- B) Falso: las salidas no se «estabilizan» tras varias ejecuciones.
- C) Falso: las salidas de LLM sí pueden almacenarse y revisarse (es justo lo que hace el trazado).
- D) Falso: el problema no es el formato de los datos devueltos.

<a id="s2"></a>

## 2. Cómo hacer visible la caja negra

La solución es la **observabilidad**, que en agentes se implementa con **trazas (tracing)**: registrar cada paso que da el agente, con sus entradas y salidas, para poder inspeccionarlo después. Así, cuando un cliente dice «el agente falló», se busca su traza y se ve en qué paso se rompió. Como la misma entrada puede dar salidas distintas, la traza guarda lo que pasó realmente en esa ejecución.

<a id="s2-1"></a>

### 2.1 Qué se debe registrar

- **La traza completa** de cada ejecución: todos los pasos en orden, anidados como un árbol.
- **Cada llamada al LLM**: prompt exacto, respuesta, modelo y parámetros.
- **Cada llamada a herramienta**: qué herramienta eligió, con qué argumentos y qué devolvió.
- **Latencia, tokens, costo y errores** por paso.
- **Metadatos**: usuario, sesión o conversación, cliente, versión del prompt.

<a id="s2-2"></a>

### 2.2 Herramientas disponibles

| Herramienta | Descripción |
|---|---|
| **LangSmith** | La del curso. Integración nativa con LangChain y LangGraph. Con definir `LANGSMITH_TRACING=true` y `LANGSMITH_API_KEY` ya traza automáticamente. Para código propio (fuera de LangChain) se usa el decorador `@traceable`. |
| **Langfuse** | Alternativa open source, que se puede alojar por cuenta propia. |
| **Arize Phoenix** | También open source, basada en OpenTelemetry. |
| **OpenTelemetry / OpenLLMetry** | Estándar abierto, útil si ya existe una pila de observabilidad (Datadog, Grafana). |
| **Helicone** | Proxy que registra las llamadas al modelo; más simple, con menos detalle de los pasos del agente. |

<a id="s2-3"></a>

### 2.3 Qué se suma sobre las trazas

1. **Datasets y evaluaciones**: guardar casos reales (sobre todo los que fallaron) y correr evaluadores (reglas, LLM como juez o revisión humana) para comprobar que un cambio no rompe lo que ya funcionaba.
2. **Feedback del usuario** (pulgar arriba o abajo) ligado a cada traza, para encontrar rápido las malas.
3. **Monitoreo y alertas** sobre errores, latencia y costo en producción.
4. **Playground o repetición**: abrir una traza que falló, cambiar el prompt y volver a ejecutarla.

<a id="s3"></a>

## 3. Qué incluye la observabilidad de un agente

Listado enumerado de los componentes que conforman la observabilidad de un agente.

1. **Trazas (traces)**: el registro completo de una ejecución, de principio a fin, con todos sus pasos anidados en forma de árbol.
2. **Spans o runs**: cada paso individual dentro de la traza, como una llamada al LLM, una herramienta, un retriever o una cadena.
3. **Entradas y salidas de cada paso**: el prompt exacto enviado, la respuesta del modelo, los argumentos de la herramienta y lo que devolvió.
4. **Decisiones del agente**: qué herramienta eligió, en qué orden y cuántas iteraciones hizo.
5. **Métricas de rendimiento**: latencia por paso y total, tokens de entrada y salida, y costo.
6. **Errores y excepciones**: en qué paso falló, el mensaje de error y si hubo reintentos.
7. **Metadatos y etiquetas**: usuario, sesión, cliente, entorno (dev o prod), versión del prompt y del modelo.
8. **Hilos o conversaciones**: agrupar varias trazas de un mismo usuario para ver la conversación completa.
9. **Feedback**: calificaciones del usuario (pulgar arriba o abajo) o de revisores humanos, ligadas a cada traza.
10. **Datasets**: colecciones de casos reales o de prueba, sobre todo los que fallaron, para reutilizarlos.
11. **Evaluaciones**: evaluadores automáticos (reglas, LLM como juez) o humanos que califican las salidas y los pasos.
12. **Monitoreo y dashboards**: tendencias en el tiempo de errores, latencia, costo y calidad.
13. **Alertas**: avisos cuando algo se sale de lo normal, como picos de errores, de costo o de lentitud.
14. **Playground o reejecución**: abrir una traza, cambiar el prompt o el modelo y volver a correrla.
15. **Versionado de prompts**: saber qué versión del prompt produjo cada traza.

<a id="s4"></a>

## 4. Qué revisar en las trazas y cómo mejorar el agente

Listado enumerado de qué tener en cuenta al analizar las trazas y cómo mejorar el agente a partir de lo que muestran.

1. **Herramienta equivocada**: si eligió mal la herramienta, mejorar sus nombres y descripciones o añadir ejemplos en el prompt.
2. **Argumentos mal formados**: si pasó parámetros incorrectos, definir mejor el esquema de la herramienta (tipos, campos obligatorios, ejemplos).
3. **Herramienta que devuelve basura o falla**: si el error está en la herramienta y no en el modelo, arreglar el código o la API, manejar errores y devolver mensajes claros que el modelo pueda entender.
4. **Mala interpretación del resultado**: si la herramienta devolvió bien pero el modelo lo entendió mal, simplificar o estructurar la salida de la herramienta y ajustar las instrucciones.
5. **Bucles o demasiados pasos**: si el agente da vueltas, poner un límite de iteraciones, aclarar cuándo debe terminar o dividir la tarea en subagentes.
6. **Pasos innecesarios**: si llama herramientas que no necesita, recortar herramientas disponibles o dar instrucciones más específicas.
7. **Latencia alta**: identificar el paso más lento y paralelizar llamadas, usar caché o un modelo más rápido en ese paso.
8. **Costo alto**: revisar qué paso consume más tokens y acortar prompts, resumir el historial o usar un modelo más barato para tareas simples.
9. **Contexto faltante o de sobra**: si el prompt no tenía la información necesaria (o tenía demasiada), ajustar qué se recupera y cómo se inyecta en el contexto.
10. **Respuesta correcta por camino roto**: revisar los pasos intermedios, no solo la salida, y crear evaluaciones del recorrido (trayectoria), no solo del resultado.
11. **Patrones repetidos de error**: filtrar trazas por error, feedback negativo o etiqueta para encontrar fallos que se repiten y priorizarlos.
12. **Convertir fallos en casos de prueba**: cada traza mala va a un dataset para que el error no vuelva a aparecer.
13. **Comparar versiones**: antes de desplegar un cambio, correr el dataset con la versión vieja y la nueva y comparar resultados.
14. **Mejorar las propias trazas**: si una traza no permitió ver la causa, agregar más spans (con `@traceable`), nombres claros y metadatos útiles, como cliente, versión o ID de pedido.
15. **Cuidar datos sensibles**: ocultar (enmascarar) datos personales o claves en las trazas antes de guardarlas.
16. **Cerrar el ciclo**: traza → detectar fallo → corregir → evaluar con el dataset → desplegar → seguir monitoreando.

<a id="s5"></a>

## 5. Ciclo de Vida del Desarrollo del Agente (ADLC)

El **ADLC** (*Agent Development Lifecycle*) es el ciclo de trabajo para construir agentes que mejoran con el uso. Se compone de cuatro fases, **Build → Test → Deploy → Monitor**, que se repiten en bucle, y una capa que envuelve todo el ciclo: **Govern**.

Esta sección explica la lógica del ciclo, qué parte de la arquitectura del agente vive en cada fase y qué herramientas se necesitan para construirla, cada una con su razón de ser, usando el término técnico y su equivalente en palabras simples.

<a id="s5-1"></a>

### 5.1 La lógica del ciclo

En software tradicional se prueba mucho antes de lanzar y se da por terminado. Con un agente eso no alcanza: el lenguaje natural permite entradas ilimitadas (espacio de entrada infinito), así que siempre llegarán casos que nunca se probaron. Las pruebas adicionales antes del lanzamiento no salvan al agente, porque un espacio infinito no puede cubrirse de forma exhaustiva.

Por eso el objetivo no es «lanzar sin fallos», sino **convertir cada fallo de producción en una mejora**:

1. Lo que falla en **Monitor** (producción real) queda registrado en una traza.
2. Esa traza vuelve a **Build** como una corrección.
3. Se valida en **Test** agregándola a un dataset, para que el error no regrese.
4. Se publica en **Deploy** y se vuelve a vigilar en **Monitor**.

Las **trazas** son el hilo que conecta todas las fases: en Build ayudan a depurar, en Test se convierten en casos de prueba, en Deploy permiten comparar versiones y en Monitor revelan qué falló.

<a id="s5-2"></a>

### 5.2 Mapa rápido: fase → arquitectura del agente

| Fase | Piezas de la arquitectura del agente | Pieza de observabilidad |
|---|---|---|
| **Build** | Modelo (LLM), prompt de sistema, tools, harness (arnés), loop, memoria y estado, retrieval (RAG) | Trazas activadas desde la primera ejecución |
| **Test** | Datasets, evaluadores (evals), evals de trayectoria, experimentos | Evals offline (antes de publicar) |
| **Deploy** | Servidor o API, versionado, entornos, guardrails, persistencia del estado (checkpoints), despliegue gradual | Versionado y proyectos de trazas por entorno |
| **Monitor** | El agente corriendo con tráfico real | Trazas de producción, feedback, dashboards, alertas, evals online |
| **Govern** | Todo el sistema (capa transversal) | Permisos, datos sensibles, auditoría, costos, cumplimiento |

<a id="s5-3"></a>

### 5.3 Glosario: harness, loop y otras piezas clave

1. **Modelo (LLM)**: el «cerebro» que decide qué hacer en cada paso.
2. **Prompt de sistema**: las instrucciones, el rol, las reglas y los ejemplos que recibe el modelo. En simple: el manual de comportamiento.
3. **Tools (herramientas)**: funciones que el agente puede llamar, como consultar un CRM, buscar en una base de datos o enviar un correo. Cada una tiene nombre, descripción y esquema de argumentos.
4. **Loop del agente**: el ciclo interno. El modelo piensa, llama una tool, recibe el resultado y vuelve a pensar, hasta dar la respuesta final. No confundir con el ciclo ADLC: el loop ocurre dentro de *una* ejecución; el ADLC ocurre a lo largo de la vida del proyecto.
5. **Harness (arnés)**: todo el código alrededor del modelo que lo hace funcionar como agente. Ejecuta las tools, maneja el loop, arma el contexto en cada vuelta, y controla límites, reintentos y errores. En simple: el modelo decide y el harness ejecuta y vigila.
6. **Memoria y estado**: el historial de la conversación (corto plazo) y los datos persistentes del usuario (largo plazo).
7. **Retrieval (RAG)**: recuperar documentos relevantes para dárselos al modelo como contexto.
8. **Trazas**: el registro paso a paso de lo que hizo el agente.
9. **Evals**: pruebas automáticas o humanas que miden la calidad de las salidas y de los pasos.

<a id="s5-4"></a>

### 5.4 Fase 1: Build (Construir)

**Qué es:** se da forma al agente: prompt, herramientas y lógica, con el **trazado activado desde la primera ejecución** para que cada paso sea visible desde el día uno.

**Por qué importa la fase:** si se construye sin trazas, cuando algo falle no se sabrá si fue el prompt, la tool o el loop. Las trazas en Build también permiten ver si el agente razona como se espera mientras se desarrolla.

**Partes de la arquitectura que viven aquí:** modelo, prompt de sistema, tools, harness, loop, memoria y estado, retrieval y trazas (ver el glosario).

**Herramientas necesarias para construir esta fase:**

1. **LangChain** (framework de componentes): ofrece piezas listas con interfaz común (modelos, prompts, tools, retrievers). En simple: los ladrillos. *Por qué importa:* permite cambiar de modelo o de proveedor sin reescribir todo el agente.
2. **LangGraph** (orquestación con grafos): modela el loop como un grafo donde los nodos son pasos y las aristas son transiciones, con estado compartido y checkpoints. En simple: el mapa de decisiones del agente. *Por qué importa:* da control explícito del flujo (ramas, reintentos, pausas para aprobación humana) en lugar de dejar todo al azar del modelo.
3. **SDK o API del modelo** (Anthropic, OpenAI u otro) con *tool calling* nativo: es la conexión al LLM y la capacidad del modelo de pedir que se ejecute una función con argumentos estructurados. *Por qué importa:* sin tool calling el agente solo conversa, no actúa.
4. **Pydantic / JSON Schema** (validación de esquemas): define con exactitud los tipos y campos obligatorios de los argumentos de cada tool. En simple: el formulario que el modelo debe llenar bien. *Por qué importa:* evita los argumentos mal formados, uno de los fallos más comunes que muestran las trazas.
5. **MCP (Model Context Protocol)**: estándar abierto para conectar herramientas y fuentes de datos externas (ERP, CRM, bases de datos) a un agente. En simple: un enchufe universal. *Por qué importa:* permite reutilizar conectores en lugar de programar cada integración desde cero.
6. **Vector store y retriever** (Chroma, pgvector en Supabase, Pinecone): almacén de embeddings y búsqueda semántica para el RAG. En simple: buscar por significado y no por palabra exacta. *Por qué importa:* asegura que el agente reciba el contexto correcto, ni faltante ni excesivo.
7. **Checkpointer y store de memoria** (por ejemplo, Postgres con LangGraph): guarda el estado de cada paso y la memoria a largo plazo. *Por qué importa:* permite conversaciones largas, retomar una ejecución interrumpida y recordar al usuario.
8. **LangSmith Tracing** (`LANGSMITH_TRACING=true`, `LANGSMITH_API_KEY` y el decorador `@traceable` para código propio): registra cada llamada al modelo, cada tool, sus entradas y salidas, latencia y costo. En simple: la cámara de seguridad del agente. *Por qué importa:* es lo que convierte la caja negra en algo inspeccionable desde la primera ejecución.
9. **LangSmith Playground y Prompt Hub** (más LangGraph Studio para depuración visual): permiten reejecutar una traza cambiando el prompt o el modelo, y versionar los prompts. *Por qué importa:* acelera la iteración y deja saber qué versión del prompt produjo cada resultado.
10. **Git y manejo de variables de entorno** (archivo `.env`): control de versiones del código y separación de claves. *Por qué importa:* permite revertir cambios y evita exponer secretos.

<a id="s5-5"></a>

### 5.5 Fase 2: Test (Probar)

**Qué es:** pasar de «parece funcionar» a «sabemos que funciona», usando conjuntos de datos y evaluaciones.

**Por qué importa la fase:** cada cambio puede arreglar un caso y romper otros diez. Los evals son la red de seguridad (pruebas de regresión) antes de desplegar. Además, sirven para detectar el «resultado correcto por camino roto».

**Partes de la arquitectura que viven aquí:**

- **Datasets**: colecciones de entradas, a veces con la salida esperada. Salen de casos diseñados a mano y, sobre todo, de trazas reales que fallaron.
- **Evals por reglas o código**: ¿devolvió JSON válido? ¿llamó la tool correcta?
- **LLM como juez**: otro modelo califica si la respuesta es correcta, útil o fiel a los datos.
- **Evaluación humana**: revisión manual de los casos difíciles.
- **Evals de trayectoria**: evalúan el camino (qué tools usó, en qué orden y cuántos pasos dio), no solo la respuesta final.
- **Experimentos**: correr el mismo dataset con la versión A y la B del agente y comparar puntajes.

**Herramientas necesarias para construir esta fase:**

1. **LangSmith Datasets** (gestión de conjuntos de datos): guarda y versiona casos de prueba. En simple: el banco de preguntas de examen del agente. *Por qué importa:* sin un dataset estable no hay manera objetiva de comparar versiones.
2. **Botón «agregar traza a dataset»** (de trazas a casos de prueba): convierte una ejecución real, sobre todo una fallida, en un caso de prueba. *Por qué importa:* es el puente entre Monitor y Test; así cada fallo de producción queda cubierto para siempre.
3. **Evaluadores por código** (funciones propias en Python o TypeScript): comprueban reglas deterministas, como formato, campos presentes o tool correcta. *Por qué importa:* son rápidos, baratos y reproducibles.
4. **LLM-as-judge** (por ejemplo, el paquete `openevals`): un modelo evalúa criterios subjetivos como corrección, utilidad o fidelidad al contexto. *Por qué importa:* permite medir calidad en texto libre, donde las reglas no alcanzan. Conviene calibrarlo con revisión humana.
5. **Evaluadores de trayectoria** (por ejemplo, el paquete `agentevals`): comparan la secuencia de tools y pasos con una trayectoria esperada. *Por qué importa:* atrapa los caminos rotos aunque la respuesta final se vea bien.
6. **Experimentos de LangSmith** (`evaluate`): ejecutan el agente sobre el dataset, aplican los evaluadores y comparan versiones lado a lado. *Por qué importa:* muestra si un cambio realmente mejoró algo o rompió otra cosa.
7. **pytest y CI** (pruebas automáticas en el repositorio): integran los evals como pruebas que corren con cada cambio de código. *Por qué importa:* evita que una regresión llegue a producción sin que nadie lo note.
8. **Annotation Queues** (colas de anotación): cola donde revisores humanos califican trazas o salidas. *Por qué importa:* aporta criterio humano en los casos ambiguos y sirve para calibrar al juez automático.

<a id="s5-6"></a>

### 5.6 Fase 3: Deploy (Desplegar)

**Qué es:** poner el agente en producción para usuarios reales.

**Por qué importa la fase:** el entorno real trae carga, latencia, usuarios impredecibles y datos sucios. Desplegar con versiones claras permite revertir rápido si algo sale mal.

**Partes de la arquitectura que viven aquí:**

- **Servidor o API**: donde corre el agente.
- **Versionado**: de prompts, modelo y código, para saber qué versión atendió cada petición.
- **Entornos**: dev, staging y prod separados, cada uno con su proyecto de trazas.
- **Guardrails**: validaciones de entrada y salida, como bloquear peticiones fuera de alcance o verificar formatos.
- **Persistencia del estado**: checkpoints para conversaciones largas, reanudar ejecuciones y human-in-the-loop (aprobación humana antes de acciones críticas).
- **Despliegue gradual**: primero a un porcentaje de usuarios, para no romper todo de una vez.

**Herramientas necesarias para construir esta fase:**

1. **LangSmith Deployment** (antes conocido como LangGraph Platform): hosting administrado para agentes de LangGraph, con API, colas de tareas y checkpoints incluidos. *Por qué importa:* evita construir desde cero la infraestructura para ejecuciones largas, reanudables y con estado.
2. **Docker** (contenedores): empaqueta el agente con todas sus dependencias. En simple: una caja que funciona igual en cualquier servidor. *Por qué importa:* elimina el clásico «en mi máquina funciona».
3. **FastAPI** (API REST): expone el agente como un servicio que otros sistemas (web, WhatsApp, CRM) pueden llamar. *Por qué importa:* es la puerta de entrada del agente hacia el resto de los sistemas.
4. **CI/CD** (por ejemplo, GitHub Actions): automatiza que, antes de publicar, se corran los evals y solo se despliegue si pasan. *Por qué importa:* convierte el Test en un filtro obligatorio, no opcional.
5. **Base de datos para checkpoints** (Postgres, por ejemplo con Supabase): guarda el estado de las conversaciones. *Por qué importa:* el agente puede retomar una conversación o una aprobación pendiente aunque el servidor se reinicie.
6. **Entornos separados con proyectos de trazas distintos** (dev, staging, prod): *Por qué importa:* evita mezclar pruebas con tráfico real y permite comparar el comportamiento entre entornos.
7. **Prompt Hub con etiquetas de versión** (por ejemplo, staging y prod): permite promover un prompt a producción o revertirlo sin tocar el código. *Por qué importa:* separa los cambios de prompt de los cambios de software y acelera el rollback.
8. **Guardrails** (validación de entradas y salidas, con reglas propias o librerías especializadas): *Por qué importa:* protege al agente de peticiones fuera de alcance y evita que devuelva salidas con formato inválido o contenido no permitido.
9. **Gestor de secretos y variables de entorno** (por ejemplo, el de la nube o plataforma de hosting): guarda las claves de API fuera del código. *Por qué importa:* evita filtraciones de credenciales.
10. **Feature flags o despliegue por porcentaje**: activan la nueva versión solo para un grupo de usuarios. *Por qué importa:* limita el daño si la nueva versión falla.

<a id="s5-7"></a>

### 5.7 Fase 4: Monitor (Monitorear)

**Qué es:** observar qué hace el agente con tráfico real y detectar fallos.

**Por qué importa la fase:** aquí aparecen las entradas que nunca se imaginaron. **Es la fase que cierra el bucle**: cada traza mala se convierte en un caso del dataset (Test) y en una corrección (Build).

**Partes de la arquitectura que viven aquí:**

- **Trazas de producción**: cada ejecución real queda registrada con todos sus pasos.
- **Feedback del usuario**: pulgar arriba o abajo ligado a cada traza.
- **Evals online**: evaluadores automáticos que califican una muestra del tráfico real.
- **Dashboards y alertas**: errores, latencia, costo, tokens y calidad a lo largo del tiempo, con avisos cuando algo se sale de lo normal.
- **Filtrado y anotación**: buscar trazas malas, etiquetarlas y mandarlas a un dataset.

**Herramientas necesarias para construir esta fase:**

1. **Proyectos de trazas de producción en LangSmith**: un espacio dedicado donde llegan todas las trazas reales. *Por qué importa:* es la fuente de verdad de lo que el agente hace con usuarios reales.
2. **Filtros y búsqueda de trazas** (por error, latencia, costo, etiqueta, metadatos o feedback): *Por qué importa:* permite encontrar rápido la aguja en el pajar, por ejemplo todas las trazas fallidas de un cliente o de una versión.
3. **Metadatos y etiquetas** (usuario, sesión, cliente, versión del prompt): *Por qué importa:* sin ellos no se puede segmentar ni reproducir un problema específico.
4. **Vista de hilos (threads)**: agrupa las trazas de una misma conversación. *Por qué importa:* muchos fallos solo se entienden viendo la conversación completa y no un turno aislado.
5. **API de feedback**: guarda calificaciones del usuario o de revisores y las liga a la traza. *Por qué importa:* señala cuáles ejecuciones revisar primero.
6. **Evaluadores online**: califican automáticamente una muestra del tráfico en vivo (por ejemplo, con LLM como juez). *Por qué importa:* detectan caídas de calidad sin esperar a que el usuario se queje.
7. **Dashboards de monitoreo**: gráficas de errores, latencia, costo, tokens y puntajes de calidad. *Por qué importa:* muestran tendencias, como un costo que sube o una latencia que se degrada tras una nueva versión.
8. **Alertas** (por correo, Slack o webhook): avisan cuando se supera un umbral. *Por qué importa:* convierten el monitoreo pasivo en reacción rápida.
9. **Reglas de automatización**: envían automáticamente a un dataset o a una cola de revisión las trazas con feedback negativo o puntaje bajo. *Por qué importa:* cierran el bucle sin trabajo manual.
10. **Annotation Queues**: cola para que una persona revise y etiquete las trazas problemáticas. *Por qué importa:* aporta criterio humano para decidir cuál es el fallo real.

<a id="s5-8"></a>

### 5.8 Capa transversal: Govern (Gobernar)

**Qué es:** la capa que envuelve todo el ciclo. No es un paso, sino reglas que aplican siempre, en Build, Test, Deploy y Monitor.

**Por qué importa:** un agente actúa en sistemas reales. Sin gobierno, un error no es solo una mala respuesta: puede ser un correo enviado al cliente equivocado o un dato filtrado.

**Herramientas y prácticas necesarias para construir esta capa:**

1. **Control de acceso por roles (RBAC) y espacios de trabajo**: define quién puede ver trazas, editar prompts, desplegar o borrar datos. *Por qué importa:* aplica el principio de que cada persona tenga solo los permisos que necesita.
2. **Enmascaramiento de datos sensibles** (ocultar entradas y salidas, o anonimizar antes de enviar la traza): *Por qué importa:* evita que datos personales, claves o información de clientes terminen guardados en las trazas.
3. **Permisos mínimos por tool** (principio de menor privilegio): cada herramienta puede hacer solo lo estrictamente necesario, por ejemplo solo lectura en el ERP. *Por qué importa:* limita el daño si el agente se equivoca o lo manipulan con un prompt malicioso.
4. **Human-in-the-loop** (por ejemplo, `interrupt` de LangGraph): pausa el agente antes de una acción crítica y espera aprobación humana. *Por qué importa:* pagos, envíos de correos y cambios en el ERP no deberían ejecutarse sin visto bueno.
5. **Auditoría y registro de cambios**: deja constancia de quién cambió qué (prompts, versiones, permisos) y qué hizo el agente. *Por qué importa:* permite investigar incidentes y demostrar el cumplimiento.
6. **Límites y presupuestos** (máximo de iteraciones, de tokens y de llamadas por minuto): *Por qué importa:* evita bucles infinitos y facturas inesperadas.
7. **Gestor de secretos**: guarda y rota las claves de forma segura. *Por qué importa:* una clave expuesta compromete todo el sistema conectado.
8. **Retención de datos y cumplimiento normativo** (por ejemplo, la Ley 1581 de 2012 de protección de datos personales en Colombia, o la política interna de cada cliente): define cuánto tiempo se guardan las trazas y quién puede pedir su eliminación. *Por qué importa:* las trazas contienen conversaciones reales, y eso es dato personal.

<a id="s5-9"></a>

### 5.9 Ejemplo del ciclo completo

1. **Build:** se crea un agente que consulta pedidos con una tool `buscar_pedido`, con trazas activadas.
2. **Test:** se prueba con 50 casos y pasa el 95 %.
3. **Deploy:** se publica como v1.0.
4. **Monitor:** llega feedback negativo. La traza muestra que, cuando el cliente escribe el número de pedido con guiones, la tool recibe mal el argumento.
5. **Build:** se ajusta el esquema de la tool para normalizar el formato.
6. **Test:** se agrega esa traza al dataset y se corre v1.0 contra v1.1: la nueva arregla el caso sin romper los otros 50.
7. **Deploy** de la v1.1 y vuelta a **Monitor**.

Todo ocurre bajo **Govern**: la traza tenía el nombre del cliente enmascarado y solo personal autorizado podía desplegar.

<a id="s5-10"></a>

### 5.10 Resumen

- **Build** arma el agente: modelo, prompt, tools, harness y loop, con trazas desde el inicio.
- **Test** lo valida con datasets y evals, incluidos los de trayectoria.
- **Deploy** lo pone en producción con versiones, entornos y guardrails.
- **Monitor** detecta lo que falla con trazas, feedback y alertas, y ese fallo vuelve a Build.
- **Govern** protege todo el ciclo con permisos, datos sensibles, auditoría y límites.
- Las **trazas** son el hilo que conecta todas las fases.

---

*Langchain oficial · Versión 1.1 · 2026-11-24*
