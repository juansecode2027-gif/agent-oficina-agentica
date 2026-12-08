> Extracto de **solo teoría** del documento «evals-adicional» (versión 1.5, 5 de noviembre de 2026), para el hangar «Evals». No lleva ejemplos ni contextos de caso, para que no se confundan con los de nuestros propios evals. El documento original, con ejemplos, se guardó **fuera del proyecto a propósito** y no hay que leerlo: aquí está todo lo que el proyecto necesita.
>
> **Desde el 2026-12-08**, para criterios, indicadores y pipeline manda la [guía de criterios v2.6](teoria-criterios-evals_v2.6_2026-12-08_sin-ejemplos.md). Este documento sigue valiendo para lo que ella no trae: las 16 fórmulas, los loops y el glosario.

# Evals · teoría

Qué es una eval, sus tipos, las 10 categorías, las 16 fórmulas, cómo se miden y con qué herramientas. Es la base para cuando saquemos los evals propios del proyecto.

## 1. Qué es una eval

**En palabras simples.** Le pones un examen al agente con preguntas cuya respuesta correcta ya conoces, lo calificas y obtienes una nota. Si cambias algo, repites el mismo examen y ves si la nota subió o bajó.

**Término técnico.** Corres un **target** (el agente) sobre un **dataset** de casos, un **evaluator** asigna un **score** a cada salida según una **rubric** y el conjunto queda registrado como un **experiment** comparable.

Toda eval tiene 4 piezas:

| Pieza | Lenguaje natural | Término técnico |
|---|---|---|
| **Dataset** | Las preguntas del examen | Lista de `input` + `expected_output` (referencia) |
| **Target / task** | Quien presenta el examen | El agente, cadena o prompt que se evalúa |
| **Evaluator + rubric** | Quien califica y con qué criterios | Código, LLM-as-judge o humano |
| **Score / feedback** | La nota y el historial | Score por caso y métricas agregadas por experiment |

**Por qué importa.** Un LLM no es determinístico. Sin evals, «funciona» significa «funcionó las veces que lo probé a mano». Con evals tienes un número que se puede comparar entre versiones.

## 2. Evals y los loops

La misma pieza, el evaluador, usada en dos lugares.

- **Loop 1 · el agente hace la tarea.** Modelo ↔ tools hasta terminar. Es **lo que se evalúa**. Su calidad sola se mide con el **first-pass rate** (% que aprueba al primer intento).
- **Loop 2 · el revisor dentro del flujo.** Un **grader** califica cada intento y decide si aprobar, reintentar o escalar. Es una **eval inline** que funciona como compuerta (*gate*).
- **Evals offline · el examen aparte.** Mismo tipo de evaluador, pero sobre un **dataset fijo** antes de desplegar. Sirve para decidir si la versión nueva es mejor.

**En palabras simples.** El Loop 2 usa el examen para corregir *una* tarea. Las evals offline usan los resultados guardados para mejorar *el agente completo*.

**Término técnico.** Inline/online eval → decisión por ejecución. Offline eval → comparación entre experiments (**regression testing**). Ambos escriben **scores** en la misma plataforma.

## 3. Tipos de evals

Cuatro formas de clasificarlas. Una misma eval tiene una etiqueta en cada eje.

### 3.1 Según cuándo se corren

| Tipo | Lenguaje natural | Cuándo | Para qué |
|---|---|---|---|
| **Offline eval** | Examen de laboratorio con preguntas fijas | Antes de desplegar, en desarrollo o en CI/CD | Comparar versiones (prompt, modelo, tools) y evitar que algo empeore |
| **Online eval** | Revisar una muestra del trabajo real | En producción, sobre trazas reales | Detectar problemas que el dataset no cubría |
| **Inline eval / guardrail** | Revisor antes de entregar al cliente | Dentro del flujo, en cada ejecución | Bloquear, reintentar o escalar (el Loop 2) |

### 3.2 Según quién califica

| Tipo | Lenguaje natural | Fortaleza | Debilidad |
|---|---|---|---|
| **Deterministic / code-based** | Una regla en código | Barato, rápido, exacto, repetible | Solo sirve para lo que se puede verificar con reglas |
| **LLM-as-judge** | Otro modelo lee y califica | Mide lo subjetivo: tono, claridad, si inventó algo | Cuesta tokens y también se equivoca; hay que calibrarlo |
| **Human annotation** | Una persona califica | La referencia más confiable | Lento y caro; se usa en muestras pequeñas |
| **User feedback** | El usuario da pulgar arriba o abajo | Señal real del negocio | Escaso y sesgado (pocos lo dan) |

### 3.3 Según qué se mide

| Tipo | Lenguaje natural |
|---|---|
| **Correctness (exactitud)** | ¿Acertó? |
| **Groundedness / faithfulness** | ¿Se inventó algo? Lo contrario es una **alucinación** |
| **Tool-calling / trajectory eval** | ¿Siguió el camino correcto? |
| **Retrieval eval (RAG)** | ¿Buscó la información correcta? Se mide con **context precision** y **context recall** |
| **Format / schema validity** | ¿Lo entregó en el formato pedido? |
| **Relevance / helpfulness / tone** | ¿Le sirve al cliente y suena bien? |
| **Safety (seguridad)** | ¿Hizo algo peligroso? Fuga de datos personales (PII), **prompt injection** o acción no autorizada |
| **Efficiency (eficiencia)** | ¿Cuánto costó y cuánto tardó? Latencia (p50/p95), tokens, costo por tarea y número de pasos |
| **End-to-end task success** | ¿Resolvió la tarea completa? ¿Aprobó todos los criterios a la vez? |

### 3.4 Según cómo se compara

| Tipo | Lenguaje natural |
|---|---|
| **Reference-based** | Comparo contra la respuesta correcta que ya conozco |
| **Reference-free** | No hay respuesta única; califico con criterios |
| **Pointwise** | Califico una respuesta sola |
| **Pairwise** | Pongo dos respuestas lado a lado y elijo la mejor |

## 4. Las 10 categorías de evals

Las 10 familias estándar. El nombre de cada eval concreta lo pones tú; la categoría dice qué tipo de pregunta responde.

### 4.1 Correctness · Exactitud

*Code-based · Reference-based*

- **Qué es.** Comparar la respuesta del agente con la respuesta correcta que ya conoces. Técnicamente es una **reference-based eval** contra una **fuente de verdad**.
- **Qué mide.** Si el dato final coincide con la fuente de verdad.
- **Para qué sirve.** Para saber si puedes confiar en los números que entrega el agente.
- **Cómo se utiliza.** Guardas en el dataset el `expected_output` sacado de la fuente de verdad. Un evaluador en código compara por igualdad exacta (o con tolerancia) y devuelve 1 o 0.
- **Qué resultado muestra.** Un **pass rate** y la lista de casos fallidos con el valor esperado frente al obtenido.
- **Qué hacer (costos).** Cada error es retrabajo humano, un descuento o un reclamo. Arreglarlo en la tool o en el esquema no cuesta nada por ejecución; un gate en código casi tampoco. Hazlo antes de pagar un modelo más caro.
- **Fórmulas que usa.** Pass rate · costo de los fallos · **Adicional:** tasa de error por causa = fallos de una causa / casos totales

### 4.2 Groundedness · No alucinación

*LLM-as-judge · Reference-free*

- **Qué es.** Revisar que todo lo que dijo el agente esté respaldado por los datos que consultó. También se llama **faithfulness**.
- **Qué mide.** Las **alucinaciones**: cifras, características o condiciones inventadas.
- **Para qué sirve.** Para proteger la confianza del cliente. Un dato inventado hace más daño que un «no lo sé».
- **Cómo se utiliza.** Un juez LLM recibe la respuesta, las salidas de las tools (`ToolMessage`) y una rúbrica. Devuelve «fundamentado sí/no» y la lista de afirmaciones sin soporte. Se calibra con un humano.
- **Qué resultado muestra.** La tasa de respuestas fundamentadas y exactamente qué frase se inventó.
- **Qué hacer (costos).** El juez cobra tokens por cada caso. Evalúa el 100% en offline y solo una muestra (10–20%) en producción. Usa un juez más barato si su acuerdo con el humano se mantiene ≥95%. Muchas alucinaciones vienen de una tool que no se consultó, y arreglar la trayectoria sale más barato que cambiar de modelo.
- **Fórmulas que usa.** Pass rate · Agreement · Falsos aprobados · **Adicional:** faithfulness score = afirmaciones con soporte / afirmaciones totales

### 4.3 Trajectory / tool-calling · El camino

*Code-based*

- **Qué es.** Revisar qué herramientas usó el agente y en qué orden. Técnicamente es una **trajectory eval** sobre los `tool_calls` de la traza.
- **Qué mide.** Si llamó las tools necesarias, con los argumentos correctos y sin llamadas de sobra.
- **Para qué sirve.** Para encontrar la **causa raíz**: casi todos los errores de un agente empiezan porque no consultó lo que debía.
- **Cómo se utiliza.** Sacas los `tool_calls` de la traza y los comparas con el conjunto esperado (recall y precision) o con la secuencia exacta. Opcionalmente validas los argumentos.
- **Qué resultado muestra.** Tool recall, tool precision, trajectory pass rate y cuál tool falta con más frecuencia.
- **Qué hacer (costos).** Una tool que falta provoca reintentos en el Loop 2, y cada reintento es otra ejecución completa. Una tool de sobra gasta tokens y llamadas a sistemas externos. Si una tool siempre es obligatoria, ponla como nodo fijo del grafo: te ahorras la decisión del modelo y los reintentos.
- **Fórmulas que usa.** Tool recall · Tool precision · Pass rate (trayectoria completa) · **Adicionales:** cumplimiento de orden = casos en orden correcto / casos · exactitud de argumentos = llamadas con argumentos correctos / llamadas

### 4.4 Retrieval (RAG) · La búsqueda

*Code-based o LLM-as-judge*

- **Qué es.** Evaluar si la búsqueda en documentos trajo la información correcta antes de responder. Aplica a sistemas **RAG** (retrieval-augmented generation).
- **Qué mide.** Qué tan relevantes (**context precision**) y qué tan completos (**context recall**) son los fragmentos recuperados.
- **Para qué sirve.** Para separar si el error es de búsqueda (trajo lo que no era) o de redacción (tenía el dato y lo dijo mal).
- **Cómo se utiliza.** El dataset trae cada pregunta con los documentos que deberían salir. Comparas con los recuperados, o usas un juez o librerías como RAGAS.
- **Qué resultado muestra.** Dos números entre 0 y 1: cuánto de lo traído sirve y cuánto de lo necesario se trajo.
- **Qué hacer (costos).** Una precision baja significa mandar texto inútil al modelo, y pagas esos tokens en cada consulta. Bajar el número de fragmentos (`top-k`) o mejorar el corte de los documentos (**chunking**) reduce el costo sin perder recall.
- **Fórmulas que usa.** Context precision y context recall · **Adicional:** hit rate@k = preguntas con al menos un fragmento relevante entre los k primeros / preguntas

### 4.5 Format / schema validity · El formato

*Code-based*

- **Qué es.** Verificar que la salida tenga exactamente la estructura pedida, validada con **Pydantic** o **JSON Schema**.
- **Qué mide.** Si el JSON es válido, si están los campos obligatorios y si los tipos son correctos.
- **Para qué sirve.** Para que el sistema siguiente acepte el resultado sin romperse.
- **Cómo se utiliza.** Intentas convertir la salida con el modelo Pydantic: score 1 si valida, 0 si no, anotando qué campo falló.
- **Qué resultado muestra.** La tasa de salidas válidas y los campos que más fallan.
- **Qué hacer (costos).** Es la eval más barata que existe (cero tokens). Cada salida inválida termina en un reintento o en trabajo manual. Usar la salida estructurada del modelo (`with_structured_output`) la lleva casi al 100% sin costo extra.
- **Fórmulas que usa.** Pass rate (tasa de salidas válidas) · **Adicional:** tasa de error por campo = salidas donde falla ese campo / salidas totales

### 4.6 Relevance, helpfulness y tono · La utilidad

*LLM-as-judge · Pointwise o pairwise*

- **Qué es.** Calificar si la respuesta le sirve al cliente y si suena bien. Es una eval subjetiva hecha con un juez y una rúbrica.
- **Qué mide.** Si responde lo que se preguntó, la claridad, el tono profesional y si está completa.
- **Para qué sirve.** Para cuidar la experiencia del cliente final.
- **Cómo se utiliza.** Dos opciones: escala de 1 a 5 por criterio (**pointwise**), o comparar dos versiones y elegir la mejor (**pairwise**).
- **Qué resultado muestra.** La nota promedio por criterio o el % de veces que gana la versión nueva.
- **Qué hacer (costos).** Sirve para decidir si un modelo más barato es «suficientemente bueno»: si la nota baja poco y el costo cae mucho, conviene cambiar. Tiene menos prioridad que correctness: no gastes juez aquí antes de tener resuelto lo anterior.
- **Fórmulas que usa.** Mean score · **Adicionales:** % bajo umbral = respuestas con nota por debajo del mínimo / respuestas · win rate = veces que gana una versión / comparaciones

### 4.7 Safety · Seguridad

*Guardrails en código + juez*

- **Qué es.** Verificar que el agente no haga nada peligroso. Combina **guardrails** inline con casos de ataque en el dataset (**red teaming**).
- **Qué mide.** Fuga de datos personales (**PII**), resistencia a **prompt injection** y acciones no autorizadas.
- **Para qué sirve.** Para proteger al cliente y cumplir la ley de protección de datos.
- **Cómo se utiliza.** Agregas casos adversariales al dataset, detectores de PII en código y un juez para los casos ambiguos.
- **Qué resultado muestra.** La tasa de ataques bloqueados y el número de incidentes con datos personales.
- **Qué hacer (costos).** Un solo incidente cuesta más que cualquier eval, así que aquí no se recorta. Lo que sí ahorra: filtros en código (regex) antes del juez, y juez solo en lo que pasa el filtro.
- **Fórmulas que usa.** **Adicionales:** tasa de bloqueo = ataques bloqueados / ataques · tasa de fuga de PII = respuestas con datos personales indebidos / respuestas · falsos positivos del guardrail = consultas legítimas bloqueadas / consultas legítimas · ver también falsos aprobados y rechazos

### 4.8 Efficiency · Eficiencia

*Automático en trazas + criterio propio*

- **Qué es.** Medir cuánto cuesta y cuánto tarda cada ejecución, incluido el número de vueltas del loop.
- **Qué mide.** Latencia, tokens, costo en USD, número de pasos y tools repetidas (señal de un **loop atascado**).
- **Para qué sirve.** Para saber si el agente es rentable y si puede hacer lo mismo con menos vueltas.
- **Cómo se utiliza.** LangSmith y Langfuse registran solos latencia, tokens y costo. Tú defines el presupuesto (máximo de pasos y de segundos) y escribes la eval de pasos extra.
- **Qué resultado muestra.** Latencia p50/p95, costo promedio por tarea, eficiencia de pasos y pasos extra.
- **Qué hacer (costos).** Es la categoría de costos por excelencia. Una eficiencia de 0,5 significa que la mitad de los tokens se desperdicia. Palancas: caché, modelo pequeño para los pasos simples, nodos fijos en el grafo y límite de iteraciones.
- **Fórmulas que usa.** Eficiencia de pasos y pasos extra · Latencia p50/p95 · Costo por tarea · Intentos promedio · **Adicional:** tasa de tools repetidas = llamadas repetidas / llamadas totales

### 4.9 End-to-end task success · Tarea completa

*Combinación de evals*

- **Qué es.** Saber si la tarea quedó bien de principio a fin. Es la combinación con «Y» de todas las evals críticas.
- **Qué mide.** El % de tareas que aprueban todos los criterios al mismo tiempo.
- **Para qué sirve.** Es el número que le importa al negocio y al cliente.
- **Cómo se utiliza.** Se calcula con las demás: `aprobado = criterio 1 Y criterio 2 Y … Y criterio n` (los críticos).
- **Qué resultado muestra.** Un solo número.
- **Qué hacer (costos).** Con este número se calcula el **costo por tarea aprobada**. Además, `1 − éxito` son las tareas que terminan en manos de una persona, o sea tu costo de operación manual.
- **Fórmulas que usa.** End-to-end success rate · Costo por tarea aprobada · Escalation rate · **Adicional:** estimación con criterios independientes = pass₁ × pass₂ × … × passₙ

### 4.10 Calibración del evaluador · Meta-eval

*Human annotation*

- **Qué es.** Evaluar al evaluador: comparar lo que dice el juez automático con lo que dice una persona.
- **Qué mide.** El acuerdo (**agreement**), los falsos aprobados y los falsos rechazos.
- **Para qué sirve.** Para saber si puedes confiar en los demás números. Si el juez se equivoca, todo lo demás miente.
- **Cómo se utiliza.** Una persona califica entre 30 y 50 casos (en una **annotation queue**) y los comparas con las notas del juez.
- **Qué resultado muestra.** Un % de acuerdo y la lista de casos donde no coinciden.
- **Qué hacer (costos).** Un falso aprobado es un error que le llega al cliente (caro); un falso rechazo son reintentos innecesarios (tokens). La revisión humana es cara, así que hazla con una muestra al inicio y cada vez que cambies la rúbrica o el modelo juez.
- **Fórmulas que usa.** Agreement · Falsos aprobados y rechazos · **Adicionales:** acuerdo entre humanos (**inter-annotator agreement**) · Cohen's kappa = (acuerdo observado − acuerdo por azar) / (1 − acuerdo por azar)

## 5. Las 16 fórmulas

Las 16 métricas más usadas, con su lectura técnica, natural y de costos.

### 5.1 Pass rate · Tasa de aprobación

- **Fórmula.** `casos aprobados / casos totales`
- **Qué es.** De cada 10 casos, cuántos salen bien. También se llama **accuracy**.
- **Qué mide.** La calidad en un criterio binario (aprobado o no).
- **Cómo se usa.** Se calcula por cada eval.
- **Qué hacer (costos).** Costo de los fallos = `(1 − pass rate) × volumen × costo por error`. Ese número justifica cuánto invertir en arreglarlo.

### 5.2 Mean score · Nota promedio

- **Fórmula.** `suma de scores / número de casos`
- **Qué es.** El promedio cuando la nota no es sí/no sino una escala (0–1 o 1–5).
- **Qué mide.** La calidad general en criterios graduales.
- **Cómo se usa.** Con jueces que califican de 1 a 5. Acompáñalo siempre del % de casos por debajo de un mínimo, porque el promedio esconde los casos malos.
- **Qué hacer (costos).** Compara el promedio entre modelos: si el más barato da casi la misma nota, el ahorro es directo.

### 5.3 First-pass rate · Aprobado al primer intento

- **Fórmula.** `tareas aprobadas en el intento 1 / tareas totales`
- **Qué es.** Qué tan bueno es el agente solo, sin el revisor del Loop 2.
- **Qué mide.** La calidad del Loop 1.
- **Cómo se usa.** Filtras en las trazas los runs con metadata `intento = 1` y miras el score `aprobado`.
- **Qué hacer (costos).** Es la palanca de ahorro más grande. Cada punto que sube elimina reintentos, y cada reintento cuesta una ejecución completa más el grader.

### 5.4 Final pass rate · Aprobado tras reintentos

- **Fórmula.** `tareas aprobadas al final (con reintentos) / tareas totales`
- **Qué es.** Cuántas tareas quedan bien después de que el revisor pidió correcciones.
- **Qué mide.** La confiabilidad del sistema completo (Loop 1 + Loop 2).
- **Cómo se usa.** Lees el desenlace final de cada tarea (`aprobado` o `escalado`).
- **Qué hacer (costos).** Por sí solo no dice cuánto costó llegar ahí. Léelo siempre junto con los intentos promedio.

### 5.5 Lift · Mejora del reintento

- **Fórmula.** `final pass rate − first-pass rate`
- **Qué es.** Cuánta calidad agrega el revisor con sus reintentos.
- **Qué mide.** Si el feedback del grader realmente le sirve al agente para corregirse.
- **Cómo se usa.** Restas los dos números anteriores.
- **Qué hacer (costos).** Si el lift es muy bajo y los reintentos suben mucho el costo, el Loop 2 no se paga: mejora el feedback o quítalo. Si es alto, vale lo que cuesta, pero conviene subir el first-pass para depender menos de él.

### 5.6 Intentos promedio por tarea

- **Fórmula.** `suma de intentos / tareas totales`
- **Qué es.** Cuántas veces en promedio tiene que trabajar el agente para entregar una tarea.
- **Qué mide.** La eficiencia del ciclo completo.
- **Cómo se usa.** Lees la metadata `intentos_totales` del run final de cada tarea.
- **Qué hacer (costos).** Costo por tarea ≈ `intentos promedio × costo por intento`.

### 5.7 Escalation rate · Tasa de escalamiento

- **Fórmula.** `tareas escaladas a un humano / tareas totales`
- **Qué es.** Cuántas tareas el agente no pudo resolver solo, ni con reintentos.
- **Qué mide.** El límite real de lo que el agente sabe hacer.
- **Cómo se usa.** Cuentas las tareas que agotaron `max_retries`.
- **Qué hacer (costos).** Costo humano = `escalation × volumen × costo por caso manual`. Revisa qué tienen en común esas tareas: suele faltar una tool o el alcance está mal definido.

### 5.8 Tool recall · Consultas necesarias que sí hizo

- **Fórmula.** `tools necesarias que sí llamó / tools necesarias`
- **Qué es.** De todo lo que debía consultar, qué porcentaje consultó.
- **Qué mide.** Si el agente se salta pasos.
- **Cómo se usa.** Intersección entre el conjunto esperado y las tools usadas, sumada en todos los casos.
- **Qué hacer (costos).** Cada consulta faltante suele terminar en reintento (más tokens) o en alucinación (riesgo con el cliente). Forzar la tool como nodo fijo cuesta una llamada y ahorra reintentos.

### 5.9 Tool precision · Consultas útiles

- **Fórmula.** `tools útiles llamadas / tools llamadas en total`
- **Qué es.** De todo lo que consultó, qué porcentaje servía.
- **Qué mide.** Llamadas innecesarias o repetidas.
- **Cómo se usa.** Cuentas las llamadas que no están en el conjunto esperado o que se repiten.
- **Qué hacer (costos).** Cada llamada de sobra paga tokens de entrada y salida, y además carga el sistema externo. Mejora las descripciones de las tools para que el modelo no dude.

### 5.10 Eficiencia de pasos y pasos extra · Las vueltas

- **Fórmula.** `eficiencia = mínimo de pasos / pasos usados (tope 1)` · `pasos extra = pasos usados − mínimo de pasos`
- **Qué es.** Si el agente dio más vueltas de las necesarias en el loop.
- **Qué mide.** El desperdicio de iteraciones y si se puede reducir el número de vueltas.
- **Cómo se usa.** Defines el mínimo de pasos por tipo de tarea y cuentas los pasos reales en la traza.
- **Qué hacer (costos).** El costo crece con cada vuelta, porque el contexto se acumula y cada vuelta reenvía todo el historial. Palancas: límite de iteraciones, nodos fijos e instrucciones más claras.

### 5.11 Context precision y context recall · RAG

- **Fórmula.** `precision = fragmentos relevantes recuperados / fragmentos recuperados` · `recall = fragmentos relevantes recuperados / fragmentos relevantes que existen`
- **Qué es.** Precision: cuánto de lo que trajo la búsqueda sirve. Recall: cuánto de lo necesario logró traer.
- **Qué mide.** La calidad de la búsqueda en documentos.
- **Cómo se usa.** El dataset marca qué fragmentos son relevantes para cada pregunta; comparas con los recuperados.
- **Qué hacer (costos).** Una precision baja significa que parte del contexto que pagas no sirve. Bajar `top-k` reduce tokens; si el recall cae, mejora el chunking en vez de traer más.

### 5.12 Agreement · Acuerdo juez vs humano

- **Fórmula.** `casos donde juez = humano / casos revisados`
- **Qué es.** Qué tan seguido el juez automático piensa igual que una persona.
- **Qué mide.** La confiabilidad del evaluador.
- **Cómo se usa.** Una persona etiqueta una muestra y la comparas, caso por caso, con las notas del juez.
- **Qué hacer (costos).** Si el acuerdo se mantiene alto con un juez más barato, cámbialo: el juez corre en cada evaluación y ese ahorro se multiplica. Meta: ≥95% antes de usarlo como gate.

### 5.13 Tasa de falsos aprobados y falsos rechazos

- **Fórmula.** `falsos aprobados = (juez aprueba Y humano rechaza) / casos que el humano rechaza` · `falsos rechazos = (juez rechaza Y humano aprueba) / casos que el humano aprueba`
- **Qué es.** Los dos tipos de error del revisor: dejar pasar algo malo o rechazar algo bueno.
- **Qué mide.** Hacia qué lado se equivoca el juez: si es blando o estricto.
- **Cómo se usa.** Separas los desacuerdos del agreement en esas dos cajas.
- **Qué hacer (costos).** Falso aprobado = error que llega al cliente (reclamo, pérdida de confianza, lo más caro). Falso rechazo = reintentos que no hacían falta (tokens). Con dinero de por medio, es mejor un juez algo estricto que uno blando.

### 5.14 Latencia p50 / p95

- **Fórmula.** `p50 = el tiempo que no supera la mitad de las ejecuciones` · `p95 = el tiempo que no supera el 95% de las ejecuciones`
- **Qué es.** p50 es lo que tarda normalmente; p95 es lo que tarda en los casos lentos.
- **Qué mide.** La velocidad percibida por el usuario.
- **Cómo se usa.** Sale automático en las trazas de LangSmith y Langfuse.
- **Qué hacer (costos).** Un p95 alto suele venir de muchas vueltas o reintentos, que son tokens extra. Bajarlo casi siempre baja el costo también.

### 5.15 Costo por tarea y costo por tarea aprobada

- **Fórmula.** `costo por tarea = costo total / tareas totales` · `costo por tarea aprobada = costo total / tareas aprobadas`
- **Qué es.** Lo que cuesta cada intento frente a lo que cuesta cada resultado que sí sirve.
- **Qué mide.** La rentabilidad real del agente.
- **Cómo se usa.** El costo total sale de las trazas (incluye agente, grader y reintentos); las aprobadas, de la eval end-to-end.
- **Qué hacer (costos).** Es el indicador estrella de costos. Mejorar la calidad lo baja aunque el costo por intento no cambie. Úsalo para comparar modelos: el más barato por intento puede salir más caro por tarea aprobada.

### 5.16 End-to-end success rate · Éxito de punta a punta

- **Fórmula.** `tareas que aprueban todos los criterios críticos / tareas totales`
- **Qué es.** El % de tareas que quedaron perfectas en todo a la vez.
- **Qué mide.** El resultado que vive el cliente.
- **Cómo se usa.** Combinas con «Y» los scores críticos de cada caso.
- **Qué hacer (costos).** Es el denominador del costo por tarea aprobada y define cuánta operación manual queda. Si es bajo, ataca primero el criterio que más casos tumba.

## 6. Cómo medirlas

El ciclo de evaluación: 1 · Dataset → 2 · Correr el agente → 3 · Evaluators → 4 · Scores por caso → 5 · Métricas agregadas → 6 · Comparar y ajustar.

| Paso | Lenguaje natural | Término técnico |
|---|---|---|
| 1 | Armo las preguntas del examen con su respuesta correcta | Crear un **dataset** con `input` y `expected_output`. Fuentes: casos reales de producción, casos difíciles y casos de ataque. |
| 2 | El agente responde cada pregunta | Ejecutar el **task** sobre cada item; cada ejecución genera una **traza**. |
| 3 | Cada revisor califica su criterio | Correr los **evaluators** (código, juez o humano). |
| 4 | Anoto la nota de cada pregunta | Guardar un **score** por evaluator y caso, ligado a la traza. |
| 5 | Saco el promedio y los totales | **Run-level metrics**: pass rate, promedio, p95. |
| 6 | Comparo con la versión anterior y decido qué arreglar | **Experiment comparison**: v1 vs v2 sobre el mismo dataset. |

### Fórmulas más usadas (resumen)

| Métrica | Fórmula | Se lee como |
|---|---|---|
| **Pass rate (accuracy)** | `casos aprobados / casos totales` | De cada 10, cuántos salen bien |
| **Mean score** | `suma de scores / casos` | Nota promedio (cuando la escala es 0–1 o 1–5) |
| **Tool recall** | `tools necesarias que sí llamó / tools necesarias` | Qué tanto de lo que debía consultar, consultó |
| **Tool precision** | `tools útiles llamadas / tools llamadas` | Qué tanto de lo que llamó era necesario |
| **Agreement (acuerdo)** | `casos donde juez = humano / casos` | Qué tan seguido el juez piensa igual que una persona |
| **Falso aprobado** | `juez aprueba y humano rechaza` | Error que llega al cliente (el más peligroso) |
| **Latencia p95** | Valor bajo el cual queda el 95% de las ejecuciones | Lo que tarda en los casos lentos |
| **Costo por tarea aprobada** | `costo total / tareas aprobadas` | Cuánto cuesta cada resultado bueno, no cada intento |

**Regla práctica.** Empieza con evals en código (correctness, trayectoria, formato y costo y latencia): son baratas y exactas. Agrega LLM-as-judge solo para lo que el código no puede verificar (groundedness, tono), y siempre calíbralo con humanos (acuerdo juez vs humano).

## 7. Herramientas para medir

| Herramienta | Qué es (natural) | Qué ofrece (técnico) | Cuándo conviene |
|---|---|---|---|
| **LangSmith** | La plataforma de LangChain para ver y calificar lo que hace el agente | Tracing, datasets, `evaluate()`, experiments, feedback, annotation queues, dashboards | Si ya usas LangChain/LangGraph y quieres arrancar sin infraestructura |
| **Langfuse** | Alternativa de código abierto que puedes instalar en tu propio servidor | Tracing (OpenTelemetry), scores, datasets, `run_experiment()`, LLM-as-a-judge administrado, annotation queues, dashboards, prompt management | Si los datos del cliente no pueden salir de tu infraestructura (**self-hosting**) o quieres independencia del framework |
| **Dashboard propio (Supabase + Metabase, Looker Studio o Grafana)** | Tu base de datos más una herramienta de gráficas | Una tabla de scores y consultas SQL para cada indicador | Indicadores de negocio y paneles por cliente final |
| **Librerías de métricas (RAGAS, DeepEval, promptfoo)** | Evaluadores ya hechos | Faithfulness, answer relevancy, context recall, pruebas en CI | Para no escribir desde cero los evaluadores de RAG o de seguridad |

### Qué muestra Langfuse

| Vista | Qué ves (natural) | Término técnico |
|---|---|---|
| **Tracing** | La película paso a paso de cada ejecución: qué pensó el modelo, qué tool llamó y qué le devolvió | Traces y observations (spans, generations) con tokens, costo y latencia |
| **Scores** | Las notas pegadas a cada ejecución | Scores numéricos, booleanos o categóricos, por traza u observation |
| **Datasets** | Tus exámenes guardados | Items con input y expected output, versionados |
| **Experiments** | Tabla lado a lado: versión 1 vs versión 2, caso por caso | Dataset runs comparables con scores agregados |
| **LLM-as-a-judge** | Un juez que califica automáticamente una muestra del tráfico real | Evaluators administrados que corren en el servidor sobre observations muestreadas |
| **Annotation queues** | Bandeja para que una persona califique casos | Human annotation que produce las etiquetas para calibrar al juez |
| **Dashboards** | Gráficas de calidad, costo y latencia en el tiempo | Métricas agregadas filtrables por tags, metadata, usuario o versión |

Los nombres de los menús de Langfuse y LangSmith cambian con frecuencia. Si algo no aparece donde dice esta guía, confírmalo en la documentación oficial: langfuse.com/docs · docs.langchain.com/langsmith.

## 8. Principios y glosario

- **1. Empieza por el código.** Correctness, trayectoria y formato con evaluadores determinísticos: baratos y exactos.
- **2. Juez solo para lo subjetivo.** Groundedness y tono con LLM-as-judge, siempre calibrado contra un humano.
- **3. Mira por caso, no solo el promedio.** Un promedio puede esconder casos que fallan.
- **4. Arregla la causa de arriba.** Un fallo de trayectoria suele causar el fallo de alucinación.
- **5. Mismo dataset, nueva versión.** Cada cambio se valida contra la línea base para no romper otra cosa.
- **6. Del examen al revisor.** Cuando una eval es confiable, conviértela en gate del Loop 2.

### Glosario

| Término | Significado en palabras simples |
|---|---|
| **Eval** | Examen sistemático de la calidad del agente |
| **Dataset** | Las preguntas del examen con sus respuestas correctas |
| **Evaluator / grader** | Quien califica: código, otro LLM o una persona |
| **Rubric** | La lista de criterios de «bien hecho» |
| **Score / feedback** | La nota de un caso |
| **Experiment / dataset run** | Una corrida completa del examen con una versión del agente |
| **Trace** | El registro paso a paso de una ejecución |
| **Offline / online / inline** | En laboratorio / sobre tráfico real / dentro del flujo como compuerta |
| **Reference-based / reference-free** | Con respuesta correcta conocida / solo con criterios |
| **Groundedness** | Que todo lo dicho esté respaldado por los datos consultados |
| **Trajectory** | El camino de tools que siguió el agente |
| **Tool recall** | Qué porcentaje de las consultas necesarias sí hizo |
| **Agreement** | Qué tan seguido el juez automático coincide con un humano |
| **Falso aprobado** | El revisor deja pasar algo malo (riesgo con el cliente) |
| **Regression test** | Volver a correr el examen para confirmar que nada empeoró |
| **Few-shot** | Darle ejemplos al modelo dentro del prompt para guiar su criterio |

## 9. Qué se omitió del documento original, y por qué

El hangar guarda solo la teoría. Se dejó fuera:

- Los 10 ejemplos resueltos de las categorías (el problema, el paso a paso, «Cómo se llega al número», «Dónde falló el agente y dónde se soluciona» y la receta de cada una).
- Los 16 bloques «Dónde falló el agente y dónde se soluciona» y «Ejemplo de resultado» de las fórmulas, con sus cifras de muestra.
- La sección 8, el ejemplo resuelto del agente de cotizaciones con 3 evals, y la sección 9, cómo se ve en el dashboard, con su mapa de calor y la comparación v1 contra v2.
- El campo «Uso en Minus» de cada ficha y la tabla de las evals más importantes, que está pensada para agentes sobre un ERP. La prioridad que sí se conserva es la regla práctica de la sección 7.
- La recomendación de herramientas para Minus (Supabase para los paneles de cliente).
- La columna de ejemplos de «según cómo se compara» y la columna de preguntas de «según qué se mide», porque traían casos concretos (precios, ERP, notas de muestra).
- Generalizaciones mínimas, donde una frase mezclaba teoría con un caso: se quitaron los paréntesis «ej.» y las cifras de muestra, «el ERP» pasó a «la fuente de verdad» o «el sistema externo», «Ley 1581 de 2012 de Colombia» quedó como «la ley de protección de datos», y el criterio del end-to-end se dejó como «criterio 1 Y criterio 2 Y …».

