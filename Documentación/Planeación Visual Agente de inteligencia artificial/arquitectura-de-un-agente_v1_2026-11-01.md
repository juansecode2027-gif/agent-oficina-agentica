> Versión en Markdown de `Planeación Visual Agente de inteligencia artificial/arquitectura-de-un-agente_v1_2026-11-01.html`, para que los agentes la lean con menos tokens. El HTML sigue siendo el original: si cambia, se regenera este archivo.

↑ Índice

 Agentes de IA · HarnessVersión 1 · 1 de noviembre de 2026

# Arquitectura de un agente

Qué hay dentro del agente, qué hay fuera, a qué prestarle más atención y cómo afecta cada pieza a los costos.

## 1Qué es un agente

Un agente es una IA que resuelve una tarea que no se puede hacer con un paso fijo: entiende la petición, decide qué hacer, usa herramientas, mira el resultado y repite hasta terminar.

### El agente es el cerebro

Piensa y decide. Su trabajo es la **inteligencia**.

### El harness es el cuerpo y las reglas

Ejecuta y controla. Su trabajo es el **control**.

### Objetivo del agente

- **Entender** qué le piden, aunque venga mal escrito o incompleto.
- **Planear** qué necesita para responder.
- **Elegir** qué herramienta usar y con qué datos.
- **Interpretar** lo que devuelve el sistema.
- **Decidir** si ya terminó o necesita otro paso.
- **Redactar** la respuesta final.

 **Idea clave** Un agente sin harness es una IA que habla, pero no puede actuar con seguridad. Un harness sin agente es un sistema rígido que no entiende lenguaje natural. Se necesitan los dos.

## 2Mapa general: dentro y fuera

Fuera del agente · Harness
  [Loop]  [Ejecución de herramientas]  [Guardrails]   [Límites (pasos, tiempo, tokens)]  [Registro y trazas]

Dentro del agente
  [Modelo (LLM)]  [Instrucciones (system prompt)]   [Herramientas (definición)]  [Contexto (historial, resultados, RAG)]

El agente queda envuelto por el harness: todo lo que pide pasa primero por él.

## 3Dentro del agente

| Pieza | Qué es | Ejemplo en Minus |
|---|---|---|
| **Modelo (LLM)** | El motor que razona y genera texto | Claude u otro modelo, según la tarea |
| **Instrucciones (system prompt)** | Su rol, objetivo y reglas de comportamiento | "Eres el asistente de cartera de la empresa X" |
| **Herramientas (tools)** | Lo que puede pedir hacer, con su nombre, descripción y parámetros | `consultar_cartera`, `generar_reporte` |
| **Contexto** | Lo que sabe en este momento: conversación, resultados de herramientas, documentos recuperados (RAG) | Historial del chat, datos traídos del ERP |

 **Importante** El agente no ejecuta las herramientas: solo las **pide** con un `tool_call`. Quien las ejecuta es el harness.

## 4Fuera del agente: el harness

| Pieza | Qué hace |
|---|---|
| **Loop** | Hace que el agente dé vueltas: pensar, pedir herramienta, recibir resultado, volver a pensar. |
| **Ejecución de herramientas** | Recibe el `tool_call`, lo ejecuta contra el ERP, CRM o API, y devuelve el resultado. |
| **Guardrails** | Revisan la entrada, cada acción y la salida. Permiten, bloquean, corrigen o escalan. |
| **Límites** | Máximo de pasos, tiempo y tokens. Cortan el loop si se pasa. |
| **Registro y trazas** | Guardan cada decisión para auditar, depurar y alimentar los evals. |

## 5Cómo se reparten el trabajo

1. AgenteDecide y genera un `tool_call`: "quiero consultar la cartera de este cliente".
2. HarnessIntercepta antes de ejecutar (hook `PreToolUse`).
3. HarnessEl guardrail decide: permitir, bloquear o pedir aprobación humana.
4. HarnessSi se permite, ejecuta la herramienta contra el sistema real.
5. HarnessDevuelve el resultado; opcionalmente lo revisa antes (`PostToolUse`).
6. AgenteLee el resultado y vuelve a pensar: pide otra herramienta o responde.
7. HarnessAl terminar (`Stop`), el guardrail de salida revisa la respuesta antes de entregarla.

 **Por qué esto es seguro** El agente ni siquiera sabe que existen los guardias. Solo pide cosas, y el harness decide si se hacen.

## 6A qué prestarle más atención

Ordenado por cuánto afecta a la calidad, la seguridad y el costo a la vez.

1.
1
**El contexto**Crece con cada vuelta del loop y se reenvía completo en cada paso. Es la fuente de costo que más se escapa sin que nadie lo note.
2.
2
**El número de pasos del loop**Cada paso es una llamada al modelo. Un agente que da vueltas de más multiplica el costo y la latencia.
3.
3
**El modelo elegido**Define el precio por token. Usar el más grande para todo es el error más caro; usar uno muy pequeño para tareas difíciles genera errores y reintentos.
4.
4
**Las herramientas y lo que devuelven**Una herramienta que trae 500 filas del ERP cuando bastaban 5 llena el contexto. Herramientas claras evitan pasos inútiles.
5.
5
**Los guardrails**Protegen y pueden ahorrar dinero (bloquear temprano), pero los que usan otra IA añaden una llamada extra por respuesta.
6.
6
**Las instrucciones**Viajan en cada llamada. Un prompt largo y repetitivo se paga una y otra vez.

## 7Cómo se forma el costo

Los modelos cobran por **tokens** (pedazos de texto). Se cobran por separado los tokens que **entran** al modelo y los que **salen**; en general los de salida son más caros.
Costo de una tarea = Σ por cada paso del loop ( tokens de entrada × precio de entrada + tokens de salida × precio de salida ) + guardrails con IA + herramientas externas de pago

### Por qué el costo crece rápido

En cada paso, el modelo vuelve a recibir todo: instrucciones + definición de herramientas + historial + resultados anteriores. Por eso cada paso es más caro que el anterior.

**Ejemplo ilustrativo** (cifras inventadas para mostrar la lógica): instrucciones + herramientas = 3.500 tokens, y cada paso agrega 800 tokens de resultados.

Paso 1
3.550
Paso 2
4.350
Paso 3
5.150
Paso 4
5.950
Paso 5
6.750
 **Lectura** Con 2 pasos se envían 7.900 tokens de entrada; con 5 pasos, 25.750. Más del triple, por solo tres pasos adicionales. Por eso el contexto y el número de pasos son lo primero que hay que vigilar.

## 8Impacto de cada pieza en los costos

| Pieza | Dónde está | Impacto | Por qué |
|---|---|---|---|
| **Modelo** | Dentro | Positivo o negativo | Negativo si es más grande de lo necesario. Positivo si se ajusta a la tarea o se combina (modelo pequeño para lo simple, grande para lo complejo). |
| **Instrucciones** | Dentro | Negativo si son largas | Se envían en cada llamada. Muchos proveedores ofrecen caché de prompts, que abarata la parte que se repite. |
| **Definición de herramientas** | Dentro | Negativo si son muchas | Cada herramienta disponible ocupa tokens en cada llamada y, si son demasiadas, el agente se confunde y da más vueltas. |
| **Resultados de herramientas** | Dentro (contexto) | Muy negativo si son grandes | Todo lo que devuelve el ERP entra al contexto y se reenvía en los pasos siguientes. |
| **Contexto / historial** | Dentro | El más negativo | Crece en cada paso y se paga de nuevo en cada llamada. |
| **RAG** | Dentro (contexto) | Positivo o negativo | Positivo: trae solo lo relevante en vez de meter documentos enteros. Negativo: si recupera demasiados fragmentos. |
| **Loop** | Fuera | Negativo sin límite | Cada vuelta es una llamada más al modelo con todo el contexto. |
| **Límites de pasos y tokens** | Fuera | Positivo | Ponen techo al gasto por tarea y cortan los bucles. |
| **Guardrails determinísticos** | Fuera | Positivo | Cuestan casi nada y evitan errores caros (reintentos, acciones indebidas, reprocesos). |
| **Guardrail de entrada** | Fuera | Positivo | Si bloquea al inicio, el agente ni se ejecuta: cero tokens gastados. |
| **Guardrails con IA (LLM-juez)** | Fuera | Positivo o negativo | Añaden una llamada por respuesta. Valen la pena donde el error cuesta más que la revisión. |
| **Reintentos y fallbacks** | Fuera | Negativo sin control | Cada reintento repite el costo. Con límite y escalamiento a humano, se controla. |
| **Registro y trazas** | Fuera | Positivo | Su costo es bajo y muestran dónde se va el dinero, lo que permite optimizar. |

 **Los que más dinero hacen perder** Contexto que crece sin control, loops sin límite y resultados de herramientas enormes.
 **Los que más dinero hacen ahorrar** Límites del loop, guardrail de entrada, modelo ajustado a la tarea, herramientas que devuelven solo lo necesario y caché de prompts.

## 9Buenas prácticas para controlar costos

### Dentro del agente

- Elegir el modelo por tarea, no "el mejor para todo".
- Instrucciones cortas, claras y sin repeticiones.
- Darle solo las herramientas que necesita.
- Herramientas que filtren y resuman (pocas filas, solo los campos útiles).
- Resumir o recortar el historial en conversaciones largas.
- En RAG, recuperar pocos fragmentos y relevantes.

### En el harness

- Límite de pasos y de tokens por tarea.
- Guardrails baratos primero; IA-juez solo donde se justifica.
- Bloquear temprano lo que no corresponde.
- Reintentos con tope y escalamiento a humano.
- Activar caché de prompts si el proveedor lo ofrece.
- Medir el costo por tarea en las trazas y revisarlo con los evals.

## 10Aplicación en Minus

### Cambia por cliente (el agente)

- Instrucciones: rol y reglas de su negocio.
- Herramientas: conexiones a su ERP (SAP, Siesa) o CRM.
- Modelo: según la complejidad de sus tareas.

### Se mantiene estándar (el harness)

- Loop, ejecución de herramientas y registro.
- Guardrails base y límites de costo.
- Medición de costo por tarea.

 **Ventaja** El control de costos se construye una vez en el harness y protege a todos los clientes. Por cliente solo se ajustan el agente y los umbrales.

## 11Historial de versiones

| Versión | Fecha | Cambios |
|---|---|---|
| v1 | 01/11/2026 | Primera versión: dentro y fuera del agente, prioridades de atención e impacto en costos. |

Arquitectura de un agente · Notas del curso · v1 · 2026-11-01
