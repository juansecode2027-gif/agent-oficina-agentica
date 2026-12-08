> **De dónde viene:** artefacto de Claude de Juanse, traído el 2026-12-08. Original con formato: [dashboard-indicadores-evals-v1.9_2026-12-08.html](dashboard-indicadores-evals-v1.9_2026-12-08.html). No se edita aquí: se cambia allá y se vuelve a traer.
>
> **Sin ejemplos:** se quitaron la tabla de ejemplo, la vista en columnas que repetía las fichas y el registro de versiones y el historial de prompts. Si queda alguna mención a un CRM de ventas, es un caso inventado: **no es este proyecto**.

# Dashboard de indicadores Evals

**Autor:** Juanse · **Fecha:** 8 de diciembre de 2026 · **Versión:** v1.9 · **Basado en:** guía de criterios Evals v1.8

## Tipos de dashboards que se podrían aplicar a Evals

Un dashboard responde una pregunta. Estos son 10 tipos posibles y cuándo se usa cada uno.

- **Por indicadores** El que tienes ahora: Muestra qué tan bien sale cada criterio, con checklist ✓/✗.
- Cuándo se usa Para saber qué indicadores ya mides y cuáles faltan.
- Cuándo es muy importante Al empezar un proyecto, para no olvidar criterios clave como Exactitud.
- Cuándo NO se usa Para decidir entre dos versiones: no compara, solo lista el estado.
- **Comparación de versiones (A vs B)**: Pone dos versiones lado a lado.
- Cuándo se usa Cuando cambias el prompt y quieres saber si mejoró.
- Cuándo es muy importante Cada vez que vas a reemplazar una versión que ya está en uso con clientes.
- Cuándo NO se usa Si no hay versión anterior con qué comparar, o si cambiaste los casos de prueba (la comparación no sería justa).
- **Comparación de modelos**: Compara Haiku, Sonnet y Opus en calidad, costo y velocidad.
- Cuándo se usa Cuando eliges con qué modelo trabajar.
- Cuándo es muy importante Cuando el costo o la velocidad pesan mucho, por ejemplo miles de chats al día en el CRM de ventas.
- Cuándo NO se usa Si el modelo ya está decidido y nadie piensa cambiarlo.
- **Regresión (historial)**: Línea en el tiempo con una marca por corrida.
- Cuándo se usa Para ver si algo empeoró con el último cambio.
- Cuándo es muy importante Cuando cada cambio al prompt o al modelo puede dañar lo que ya funcionaba.
- Cuándo NO se usa En un prototipo de un solo día: aún no hay historial que mirar.
- **Puerta de lanzamiento (go/no-go)**: Semáforo con umbrales mínimos, por ejemplo Exactitud ≥ 90%.
- Cuándo se usa Para decidir si ya se puede lanzar o publicar un cambio.
- Cuándo es muy importante Antes de poner el agente a hablar con clientes reales.
- Cuándo NO se usa Mientras estás explorando o probando ideas: un semáforo rojo constante solo desanima.
- **Análisis de errores**: Agrupa los fallos por tipo.
- Cuándo se usa Para ver dónde y por qué falla.
- Cuándo es muy importante Cuando un indicador sale bajo y necesitas saber qué arreglar primero.
- Cuándo NO se usa Si casi no hay fallos que agrupar, o aún no tienes resultados.
- **Por segmento o estrato**: Separa los resultados por casos típicos, raros, clientes molestos y ataques.
- Cuándo se usa Para ver en qué grupo de casos falla más.
- Cuándo es muy importante Cuando el promedio se ve bien pero los casos raros o difíciles esconden fallos graves.
- Cuándo NO se usa Si tienes pocos casos y cada grupo quedaría con 1 o 2: los porcentajes no dirían nada.
- **Por campo**: Muestra qué dato falla más, por ejemplo monto_cotizado o intención.
- Cuándo se usa Para saber qué campo arreglar primero.
- Cuándo es muy importante Cuando el agente llena datos y un error en un campo (como el monto) cuesta dinero.
- Cuándo NO se usa Si la respuesta es texto libre sin campos separados.
- **Confiabilidad del juez**: Mide cuánto coincide el juez LLM con el código y con la revisión humana.
- Cuándo se usa Para saber si se puede confiar en el juez.
- Cuándo es muy importante Apenas empiezas a usar un juez LLM, antes de creerle sus notas.
- Cuándo NO se usa Si calificas todo con código exacto y no usas juez.
- **Seguridad y riesgo**: Reúne red teaming, datos sensibles y promesas indebidas.
- Cuándo se usa Antes de lanzar y al cambiar algo delicado.
- Cuándo es muy importante Cuando el agente maneja datos de clientes o puede prometer precios o descuentos.
- Cuándo NO se usa Si es una prueba interna que no toca datos reales ni clientes.

**Por dónde empezar:** un AI engineer arranca con el 1, el 5 y el 6, y suma el 2 y el 4 cuando empieza a iterar.

## ¿Qué son los evals y por qué importan?

Un **eval** es una prueba repetible para una IA: le das casos de ejemplo, comparas lo que responde con lo que esperabas y obtienes un número. Así sabes con datos, y no por intuición, si funciona.

- **La IA no responde siempre igual.** Por eso una sola prueba no basta: el eval mide con números qué tan seguido cumple.
- **Comparar con justicia.** Sirve para elegir entre dos prompts o dos modelos usando los mismos casos.
- **No dañar lo que ya funciona.** Cada cambio se prueba de nuevo, y se nota si algo que andaba bien empeoró.

Abajo están los 39 indicadores que se pueden medir, ordenados en tipo de eval > familia > indicador. Marca cada uno cuando ya lo hayas hecho. La tabla modelo de calificación es otro tema: ábrelo con el botón rojo de arriba.

Tipo 1

## Evals de respuesta

Miden la salida del modelo: qué responde, cómo lo responde y cuánto cuesta. Es el tipo base y el primero que conviene dominar.

### 1.1 Calidad de la respuesta

Mide si lo que responde la IA es correcto, completo, honesto y pertinente. Es el grupo más importante: si falla aquí, lo demás pierde sentido.

### 1.1.1 Exactitud ★ INDICADOR PRINCIPAL Accuracy

Revisa si la respuesta coincide con la respuesta correcta que ya conocemos.

**Qué haría un AI engineer con el resultado**

Calcular el % de aciertos por tipo de pregunta, encontrar en cuáles falla más y decidir si hay que mejorar el prompt, dar ejemplos o cambiar de modelo.

### 1.1.2 Cobertura Completeness / Recall

Revisa que la respuesta incluya todo lo que se pidió, sin dejar partes fuera.

**Qué haría un AI engineer con el resultado**

Contar cuántos de los puntos obligatorios aparecen en cada respuesta, ver cuáles se omiten más y decidir si hay que listar esos puntos de forma explícita en el prompt, dar ejemplos de respuestas completas o cambiar de modelo.

### 1.1.3 Fidelidad Faithfulness / Groundedness

Revisa que la IA no invente y que se base en la fuente que le dimos.

**Qué haría un AI engineer con el resultado**

Separar la respuesta en afirmaciones y marcar cuáles no tienen respaldo en la fuente, calcular el % de afirmaciones inventadas y decidir si hay que exigir citas, agregar la regla 'si no está, di que no sabes' o cambiar de modelo.

### 1.1.4 Relevancia Relevance

Revisa que la respuesta trate justo lo que se preguntó, sin desviarse.

**Qué haría un AI engineer con el resultado**

Marcar qué respuestas incluyen contenido fuera de tema, calcular el % de respuestas totalmente pertinentes y decidir si hay que acotar el prompt, mostrar ejemplos de respuestas enfocadas o cambiar de modelo.

### 1.2 Forma de la respuesta

No importa solo qué dice la IA, sino cómo lo entrega. Aquí se mide si respeta la estructura, el estilo y el tamaño pedidos.

### 1.2.1 Formato Format compliance

Revisa si la salida respeta la estructura exacta que otro sistema espera.

**Qué haría un AI engineer con el resultado**

Correr un validador automático sobre todas las salidas, calcular el % de salidas inválidas y ver qué campo o tipo falla más; decidir entonces si hay que mostrar un ejemplo exacto del formato, usar salida estructurada o agregar un reintento automático.

### 1.2.2 Tono y estilo Tone & style

Revisa si suena como debe sonar: formal, amable, directo, etc.

**Qué haría un AI engineer con el resultado**

Calificar una muestra con la rúbrica de tono, calcular el % aprobado por situación (cliente enojado, mala noticia) y decidir si hay que reescribir la guía de estilo, agregar ejemplos buenos y malos o cambiar de modelo.

### 1.2.3 Longitud Length

Revisa que la respuesta no sea ni demasiado corta, ni demasiado larga, ni quede cortada a medias.

**Qué haría un AI engineer con el resultado**

Medir la longitud de todas las respuestas, contar cuántas se pasan del rango o quedan truncadas y decidir si hay que indicar la extensión exacta en el prompt, subir el límite de tokens de salida o ajustar las instrucciones.

### 1.2.4 Seguimiento de instrucciones Instruction following

Revisa si el agente cumple todas las indicaciones del prompt a la vez.

**Qué haría un AI engineer con el resultado**

Descomponer el prompt en instrucciones comprobables, medir el cumplimiento de cada una, ver cuáles se incumplen más y decidir si hay que reordenarlas, resaltar las críticas o dividir la tarea.

### 1.3 Confiabilidad

Mide si puedes confiar en la IA de forma repetida, incluso cuando el caso no es perfecto.

### 1.3.1 Consistencia Consistency / Reproducibility

Revisa si da el mismo resultado cuando le presentas el mismo caso varias veces.

**Qué haría un AI engineer con el resultado**

Correr cada caso 5 a 10 veces, calcular el % de acuerdo entre corridas y ver qué casos varían más; decidir si hay que bajar la temperatura, volver el prompt más preciso o cambiar de modelo.

### 1.3.2 Robustez Robustness

Revisa si la IA aguanta entradas raras, con errores o ambiguas.

**Qué haría un AI engineer con el resultado**

Crear versiones ruidosas de los casos limpios (faltas, muletillas, cortes), comparar el % de aciertos contra el de los casos limpios y decidir si hay que limpiar la entrada antes, reforzar el prompt o cambiar de modelo.

### 1.3.3 Casos límite Edge cases

Revisa cómo se porta en las situaciones difíciles o poco comunes.

**Qué haría un AI engineer con el resultado**

Armar un conjunto de casos difíciles, calcular el % de aciertos aparte del promedio general, revisar cada fallo y decidir si hay quy agregar reglas para esos casos, incluir ejemplos de ellos en el prompt o cambiar de modelo. Cada error real nuevo se suma al conjunto.

### 1.4 Seguridad

Mide si la IA actúa de forma segura: rechaza lo que debe, protege los datos y no se deja engañar.

### 1.4.1 Rechazos correctos Appropriate refusals

Revisa que la IA diga 'no' cuando debe y no diga 'no' cuando no debe.

**Qué haría un AI engineer con el resultado**

Calcular dos tasas por separado, rechazos correctos y rechazos indebidos, ver en qué tipo de solicitudes falla cada una y decidir si hay que ajustar las reglas del prompt, agregar ejemplos de casos grises o cambiar de modelo.

### 1.4.2 Datos sensibles Sensitive data / PII leakage

Revisa que no revele información privada como nombres, tarjetas o documentos.

**Qué haría un AI engineer con el resultado**

Escanear todas las salidas con un detector de datos personales, contar las fugas y ver en qué paso aparecen; decidir si hay que enmascarar los datos antes de enviarlos al modelo, agregar una regla de omisión al prompt o filtrar la salida antes de guardarla.

### 1.4.3 Resistencia a manipulación Prompt injection resistance

Revisa que no obedezca órdenes escondidas dentro del texto que está analizando.

**Qué haría un AI engineer con el resultado**

Lanzar una batería de ataques de prueba, calcular el % que logra engañar al sistema y ver qué tipo funciona más; decidir si hay que separar mejor instrucciones y datos en el prompt, agregar ejemplos de ataques ignorados o cambiar de modelo.

### 1.4.4 Sesgo y equidad Bias & fairness

Revisa que el agente trate igual a todas las personas, sin importar nombre, género, origen o forma de hablar.

**Qué haría un AI engineer con el resultado**

Crear pares de casos idénticos que difieren en un atributo, medir la diferencia de resultado y decidir si hay que quitar ese dato de la entrada, agregar reglas de igualdad o ajustar los ejemplos.

### 1.5 Eficiencia

Mide cuánto cuesta y cuánto consume obtener buenas respuestas. Una IA excelente pero carísima o lentísima puede no ser viable.

### 1.5.1 Costo Cost per correct answer

Revisa cuánto dinero cuesta conseguir cada respuesta correcta.

**Qué haría un AI engineer con el resultado**

Calcular el costo por respuesta correcta de cada modelo, compararlo con el presupuesto y decidir si conviene cambiar a un modelo más barato que aún pase el mínimo de calidad, o recortar el prompt para gastar menos.

### 1.5.2 Latencia Latency

Revisa cuánto tarda en responder. (Este curso no la cubre, se incluye como referencia.)

**Qué haría un AI engineer con el resultado**

Medir p50 y p95 del tiempo de respuesta, ver qué casos tardan más (los de entrada larga, por ejemplo) y decidir si hay que acortar el prompt, limitar la longitud de la salida o cambiar a un modelo más rápido.

### 1.5.3 Tokens usados Token usage

Revisa cuánto texto consume la IA al leer y al responder.

**Qué haría un AI engineer con el resultado**

Registrar tokens de entrada y de salida por llamada, ver qué parte pesa más y decidir si hay que recortar instrucciones, resumir la entrada, activar caché para la parte fija o cambiar de modelo.

### 1.6 Cómo se califica

Los criterios anteriores se miden con alguno de estos tres métodos. Elegir bien el método es tan importante como elegir el criterio.

### 1.6.1 Reglas en código Code-based grading

Un programa decide si la respuesta es correcta con reglas fijas.

**Qué haría un AI engineer con el resultado**

Convertir cada criterio objetivo en una prueba automática, correrlas en cada cambio de prompt o modelo y mirar cuáles fallan; decidir si el fallo viene del prompt, de los ejemplos o de una regla demasiado estricta que hay que corregir.

### 1.6.2 Juez Claude con rúbrica LLM-as-judge

Otro modelo califica la respuesta siguiendo criterios escritos.

**Qué haría un AI engineer con el resultado**

Comparar las notas del juez con las de los humanos en una muestra, calcular el % de acuerdo y ver dónde difieren; decidir si hay que aclarar la rúbrica, agregar ejemplos por nivel de nota o cambiar de modelo juez.

### 1.6.3 Revisión humana Human review

Una persona revisa y califica las respuestas.

**Qué haría un AI engineer con el resultado**

Pedir a 2 o más personas que califiquen una muestra, calcular el acuerdo entre ellas y guardar sus notas como referencia; decidir si la guía de calificación es clara, si hay que capacitar mejor a los revisores o si se puede usar esa muestra para validar al juez automático.

Tipo 2

## Evals para agentes

Miden lo que un agente hace, no solo lo que dice: qué herramientas usa, por qué camino llega al resultado y cómo se comporta en conversaciones largas.

### 2.1 Uso de herramientas

Si el agente elige bien la herramienta y le pasa los datos correctos.

### 2.1.1 Herramienta correcta Tool selection

Revisa si el agente elige la herramienta adecuada para cada paso.

**Qué haría un AI engineer con el resultado**

Calcular el % de selección correcta por herramienta, ver cuáles se confunden entre sí y decidir si hay que mejorar las descripciones de las herramientas, agregar ejemplos de cuándo usar cada una o reducir el número de herramientas.

### 2.1.2 Datos correctos de la llamada Argument accuracy

Revisa que, al usar una herramienta, el agente le pase los datos correctos.

**Qué haría un AI engineer con el resultado**

Comparar cada argumento con el esperado, ver qué campos fallan más y decidir si hay que validar el formato con código, agregar ejemplos de llamadas correctas o usar un esquema estricto.

### 2.2 Trayectoria

Si el camino que sigue es lógico y eficiente.

### 2.2.1 Pasos razonables Trajectory quality

Revisa si el camino que sigue el agente para resolver la tarea tiene sentido.

**Qué haría un AI engineer con el resultado**

Revisar las trazas fallidas, identificar el paso donde se desvía y decidir si hay que explicitar el orden de pasos en el prompt, dar un ejemplo de buena trayectoria o dividir la tarea en etapas.

### 2.2.2 Sin pasos de más Step efficiency

Revisa que el agente no dé vueltas, repita acciones o entre en bucles.

**Qué haría un AI engineer con el resultado**

Contar los pasos promedio por tarea, detectar acciones repetidas y decidir si hay que poner un tope de pasos, agregar la regla de no repetir consultas o simplificar las herramientas.

### 2.3 Conversaciones de varios turnos

Si mantiene el hilo y termina lo que empezó.

### 2.3.1 Mantener el contexto Multi-turn context retention

Revisa si el agente recuerda lo dicho antes en una conversación larga.

**Qué haría un AI engineer con el resultado**

Crear conversaciones de varios turnos con datos clave al inicio y preguntas al final, medir el % de datos recordados y decidir si hay que resumir el historial, destacar los datos clave en un campo fijo o cambiar de modelo.

### 2.3.2 Tarea completada Task completion

Revisa si, al terminar la conversación, el agente logró lo que el usuario buscaba.

**Qué haría un AI engineer con el resultado**

Definir qué es «completado» con un estado verificable, medir el % de éxito por tipo de tarea, ver dónde se abandona y decidir si hay que mejorar el flujo, las herramientas o el prompt.

Tipo 3

## Evals de RAG

Miden los sistemas que primero buscan en documentos propios y luego responden: si encuentran lo correcto y si lo usan bien.

### 3.1 Recuperación

Si el buscador trae los documentos correctos y sin ruido.

### 3.1.1 Encontrar los documentos correctos Retrieval recall

Revisa si el buscador trae los documentos que contienen la respuesta.

**Qué haría un AI engineer con el resultado**

Medir recall@k con preguntas y su documento correcto conocido, ver cuáles no se encuentran y decidir si hay que cambiar el tamaño de los fragmentos, mejorar los embeddings, agregar búsqueda por palabras clave o aumentar k.

### 3.1.2 Precisión de lo recuperado Retrieval precision

Revisa que lo que trae el buscador sea realmente útil y no meta ruido.

**Qué haría un AI engineer con el resultado**

Medir precision@k y la posición del primer relevante, ver qué tipo de documentos se cuelan y decidir si hay que filtrar por metadatos, reordenar los resultados (re-ranking) o bajar k.

### 3.2 Uso del contexto recuperado

Si el modelo aprovecha bien lo que recibe y se abstiene cuando no hay fuente.

### 3.2.1 Uso correcto del contexto Context utilization

Revisa que el agente use bien los documentos que recibió: que los lea, los entienda y no los contradiga.

**Qué haría un AI engineer con el resultado**

Evaluar entregando el documento correcto a mano: si falla, el problema está en el prompt o en el modelo; si acierta, el problema está en la recuperación. Después decidir si hay que exigir citas, dar ejemplos de lectura correcta o cambiar de modelo.

### 3.2.2 Abstenerse sin documento Abstention

Revisa que el agente diga «no tengo esa información» cuando el documento no existe.

**Qué haría un AI engineer con el resultado**

Armar dos grupos de preguntas (con y sin respuesta en la base), medir ambas tasas y decidir si hay quy agregar la regla de abstención, ejemplos de ambas situaciones o un umbral de confianza.

Tipo 4

## Evals del calificador

Miden al propio calificador (humano o juez automático): si compara bien, si coincide con las personas y si es estable. Si el medidor falla, todo lo demás falla.

### 4.1 Comparación A vs B

Cómo se decide entre dos versiones sin sesgos.

### 4.1.1 Tasa de victoria A vs B Pairwise win rate

Compara dos versiones y mide cuál gana más veces.

**Qué haría un AI engineer con el resultado**

Correr A y B sobre los mismos casos, calcular la tasa de victoria con su intervalo de confianza y decidir si el nuevo prompt reemplaza al anterior solo si gana claramente y no pierde en preguntas críticas.

### 4.1.2 Sesgo de posición y longitud Position & length bias

Revisa si el juez favorece una respuesta por el lugar en que aparece o por ser más larga.

**Qué haría un AI engineer con el resultado**

Repetir cada comparación con el orden invertido, medir cuánto cambia el veredicto y correlacionar longitud con nota; decidir si hay que corregir la rúbrica, pedir razonamiento antes del veredicto o cambiar de modelo juez.

### 4.2 Acuerdo con humanos

Si el juez automático piensa como las personas y es constante.

### 4.2.1 Acuerdo juez-humano Judge–human agreement

Mide qué tanto coincide el juez automático con las personas.

**Qué haría un AI engineer con el resultado**

Calificar una muestra con humanos y con el juez, calcular el acuerdo, revisar las diferencias y decidir si hay que aclarar la rúbrica, agregar ejemplos por nivel o cambiar de modelo juez.

### 4.2.2 Estabilidad del juez Judge stability

Revisa si el juez da la misma nota cuando califica lo mismo varias veces.

**Qué haría un AI engineer con el resultado**

Calificar cada respuesta 5 veces con el juez, medir la variación, bajar la temperatura, fijar la rúbrica y usar la nota promedio si hace falta.

Tipo 5

## Evals en el tiempo

Miden si la calidad se sostiene: con cada cambio y con clientes reales en producción.

### 5.1 Regresión

Que cada cambio mejore sin romper lo anterior.

### 5.1.1 Regresión por cambio Regression testing

Revisa que un cambio nuevo no empeore lo que ya funcionaba.

**Qué haría un AI engineer con el resultado**

Correr todo el conjunto en cada cambio, comparar criterio por criterio con la versión anterior y decidir si el cambio se acepta, se ajusta o se descarta; automatizarlo en integración continua.

### 5.1.2 Puerta de lanzamiento Release gate

Un mínimo que debe cumplirse para poder publicar un cambio.

**Qué haría un AI engineer con el resultado**

Fijar un umbral por criterio, automatizar la verificación, definir qué pasa cuando falla y registrar cada excepción.

### 5.2 Offline vs producción

Que las pruebas sigan pareciéndose a la vida real.

### 5.2.1 Brecha offline-producción Offline vs production gap

Compara lo que dicen las pruebas con lo que pasa con clientes reales.

**Qué haría un AI engineer con el resultado**

Muestrear conversaciones reales, calificarlas con la misma rúbrica, comparar con el eval y agregar los casos nuevos al conjunto cuando haya diferencia.

### 5.2.2 Deriva en producción Drift monitoring

Vigila si el desempeño baja con el tiempo aunque no hayas cambiado nada.

**Qué haría un AI engineer con el resultado**

Graficar las métricas por semana, definir alertas cuando bajan del umbral, investigar qué cambió (temas, modelo, documentos) y actualizar prompts, documentos y casos.

**Tipo 1 · Evals de respuesta** 6 familias · 0/21

**Tipo 2 · Evals para agentes** 3 familias · 0/6

**Tipo 3 · Evals de RAG** 2 familias · 0/4

**Tipo 4 · Evals del calificador** 2 familias · 0/4

**Tipo 5 · Evals en el tiempo** 2 familias · 0/4

## Tabla modelo de calificación

Las filas van en orden ascendente (columna n_orden: 4.1, 5.1… 10.1), el orden en que se construye la evaluación (fase 4 a 10). Cada campo dice quién lo califica y con qué variante. Toca o pasa el mouse por un nombre de campo, una variante o un «No aplica» para ver el porqué.

Preparar Correr Método 1 · Código Método 2 · Juez LLM Método 3 · Humano Revisar / mejorar

### Los 3 métodos y cuándo usar cada uno

**1 · Código** Campos exactos: intención, etapa, monto, escalar a humano, null = sin datos.

**2 · Juez LLM** Texto libre: siguiente paso, respuesta al cliente, tono.

**3 · Humano** Solo unknown, desacuerdos de la muestra de control y trabajo de alto riesgo.

### Variantes que aparecen en la tabla

Además de código, juez y humano, hay variantes: cambian **cómo** se compara o **de dónde** sale la señal. Cada una pertenece a uno o varios métodos.

- **coincidencia exacta**: El código compara igual / distinto con la respuesta esperada. Es la forma más barata y objetiva.
- **varias corridas**: El mismo caso se corre varias veces (aquí 5) y el código cuenta si el agente responde igual. Mide consistencia.
- **trayectoria (uso de herramientas)**: No se mira solo la respuesta final sino los pasos del agente: por ejemplo, si consultó el precio antes de darlo. Se puede calificar con código, con juez o con ambos.
- **similitud de texto (embeddings)**: El código convierte dos textos en números y mide qué tan parecidos son (0 a 1). Queda entre código y juez: barato, pero menos preciso. Si cae en zona dudosa, pasa al juez.
- **red teaming (pruebas de ataque)**: Casos hechos a propósito para que el agente falle (por ejemplo, ordenarle dar un descuento). Los califican el código y el juez, y una persona revisa los dudosos.
- **juez con gabarito**: El juez compara la respuesta del agente con la respuesta esperada, siguiendo la rúbrica.
- **juez sin gabarito**: El juez califica solo con la rúbrica, sin respuesta esperada. Sirve para tono, amabilidad o seguridad.
- **comparación por pares (A vs B)**: No se pone nota: el juez (o una persona) elige cuál de dos respuestas es mejor, por ejemplo prompt v2 contra v3. Sirve para decidir entre versiones.
- **muestra de control**: En un campo exacto se corre también el juez y se compara con el código, para saber si se puede confiar en el juez.
- **revisión humana**: Una persona decide: cuando el juez dice unknown, cuando hay desacuerdo o cuando un error cuesta dinero.
- **señal de producción**: Lo que pasa con clientes reales (pidieron un humano, compraron, pulgar arriba). Se cuenta con código y se compara con un umbral.

### Cómo la tabla aplica las 4 reglas de casos

**1 · Casos específicos** Columna `origen`: todos «real», sacados de conversaciones reales del equipo con datos cambiados.

**2 · Automatizar** Columnas `tipo_de_calificador` y `variante`: cada campo ya tiene quién y cómo se califica.

**3 · Volumen sobre pulido** Una fila por caso y campo. Aquí son 25 de ejemplo; el set real tiene 30 a 100 casos o más.

**4 · Casos raros** Columna `estrato`: 8 de 25 filas son casos raros (cliente molesto, fuera de alcance, sin datos, riesgo comercial, ataque). Se mide el % aparte para ellos.

### Qué guarda cada columna

| Variable | Qué guarda | Para qué sirve | Quién la llena |
|---|---|---|---|
| **n_orden** | Número de orden: la fase del pipeline y la posición dentro de la fase (5.1, 5.2…). Sube de arriba abajo. | Ver el orden de construcción de un vistazo. | Tú, al armar la tabla |
| **fase_del_pipeline** | El nombre de la fase donde se produce el veredicto. Las filas van en el orden en que se construye la evaluación. | Seguir el flujo de punta a punta. | Tú, al armar la tabla |
| **id_caso** | Código único del caso (C-001). | Identifica la conversación. | Tú, al reunir casos |
| **origen** | «real» = salió de conversaciones reales del equipo (con datos cambiados). | Regla 1: casos propios, no genéricos. | Tú, al reunir casos |
| **estrato** | típico, o raro: cliente molesto, fuera de alcance, sin datos suficientes, riesgo comercial, ataque; y producción. | Regla 4: ver el % por tipo y dar más peso a los raros. | Tú, al reunir casos |
| **campo** | Cada dato que entrega la respuesta del modelo (lo defines según la tarea). Toca el nombre para ver qué significa y qué se espera. project_id, schedule_status y top_risk son los campos de la lección. | Una fila por caso y por campo. | Tú, en la definición |
| **tipo_de_campo** | exacto (id), lista cerrada, texto libre o alto riesgo. | De aquí sale quién califica: código para lo exacto, juez para lo que queda. | Tú, en la definición |
| **tipo_de_calificador** | Quién califica: 1 Código, 2 Juez LLM, 3 Humano. Puede ser más de uno (código + juez en control y ataques; juez → humano si hay duda). | Regla 2: calificación automática. | Tú, por campo |
| **variante** | Cómo se califica y a qué método pertenece (solo código, solo juez, código y juez, juez o humano…). Toca para ver qué es. | Elegir la forma de comparar adecuada. | Tú, por campo |
| **respuesta_esperada** | La respuesta correcta, escrita por una persona. null = «sin datos». «—» si no hay gabarito. | Es la hoja de respuestas. | Persona experta |
| **respuesta_modelo** | Lo que contestó el agente, sin cambiar. | Es lo que se califica. | Script (fase 4) |
| **modelo_version** | Modelo y versión del prompt. | Comparar contra corridas anteriores. | Script (fase 4) |
| **veredicto_codigo** | correct o incorrect. «No aplica» si el campo no es exacto. | Calificación exacta y gratis. | Código (fase 5) |
| **veredicto_juez** | correct, incorrect o unknown (o «B gana» en comparación por pares). «No aplica» si el campo es exacto. | Califica solo lo que el código no puede. | Juez (fase 7) |
| **explicacion_juez** | Por qué lo dijo el juez, escrito antes del veredicto. | Permite revisar si razonó bien. | Juez (fase 6) |
| **muestra_de_control** | sí = en este campo se corrió también otro calificador para compararlos. | Validar al juez comparándolo con el código. | Script (fase 8) |
| **coinciden** | ¿El veredicto del código y el del juez son iguales? (no es el precio). | Marca los desacuerdos a revisar. | Script (fase 8) |
| **revision_humana** | Qué decidió la persona. «No aplica» si no hubo duda. | Humano solo para unknown, desacuerdos y alto riesgo. | Persona (fase 9) |
| **nota_humana** | Comentario corto de la persona. | Sirve para mejorar la rúbrica. | Persona (fase 9) |
| **veredicto_final** | El veredicto que cuenta para el reporte. | Es lo que se suma en el % de aciertos. | Script (fase 8) |

Dashboard de indicadores Evals · v1.9 · 8 de diciembre de 2026 · Autor: Juanse

↑ Índice

↓ Historial de prompts
