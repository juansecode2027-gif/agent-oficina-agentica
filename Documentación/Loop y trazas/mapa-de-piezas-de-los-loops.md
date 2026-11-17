# Mapa de piezas de los cuatro loops

> Complemento de la guía `guia-agent-loop-v1.17-2026-11-07.md`. Es la versión de **solo teoría** del artefacto «El loop del agente en 3D» (https://claude.ai/artifact/XfBKpxE5HpEhqTUAxTN6FT, del 7 de noviembre de 2026): la misma lista de piezas y de conexiones, sin el caso de negocio con que se dibujó.
> Para qué sirve aquí: cuando llega un repositorio externo, el Analista de IA usa este mapa como **plano de referencia**. Para cada pieza pregunta «¿existe en este repositorio, dónde, y en qué estado?». Lo que falta es lo que hay que diseñar; lo que sobra o está duplicado, lo que hay que simplificar.
> La columna «Qué buscar en un repositorio» es criterio nuestro, no de la guía ni del artefacto.

## Cómo se lee

Los cuatro loops van uno dentro del otro. Cada pieza pertenece a un loop (o a una capa transversal: personas, registro, límites) y se conecta con otras. El mapa tiene **26 piezas** y **14 complementarias** (5b contexto, 7b salida estructurada, 7c parada y fallos de herramienta, 9b calibración del juez, 9c independencia del revisor, 12b casos que vuelven al examen, 15b cola y prioridad, 19b parada y alertas, 20b idempotencia de la acción, 20c fallos y reintentos, 22b privacidad de las trazas, 24b prioridad por impacto, 25b meta y límite del cambio y 26b seguimiento después de activar). Las complementarias llevan el número de la pieza a la que acompañan más una letra, para no renumerar las demás. El número va en la primera columna de cada tabla de piezas.

| Loop | En simple | Se frena cuando | Qué se mide |
|---|---|---|---|
| 1 · Agente | El agente trabaja: piensa, usa una herramienta, observa y repite | El modelo responde sin pedir herramientas (tope de vueltas) | Costo, vueltas, latencia |
| 2 · Verificación | Un revisor califica con una rúbrica y devuelve notas | Aprueba o se acaban los reintentos | Primer intento aprobado, aprobación final, escalación |
| 3 · Eventos | Algo ocurre en el mundo, despierta al agente y el resultado se aplica en el sistema real | No se detiene: se frena con límites de costo, duplicados y ciclos | Tiempo del evento a la respuesta, porcentaje sin persona, costo por evento, duplicados |
| 4 · Mejora (hill climbing) | Un analista lee las trazas y mejora las piezas del arnés | Cada vuelta acepta o descarta un cambio; se frena con pruebas y aprobación humana | Mejora entre versiones, cambios aceptados, tiempo de la traza al arreglo |

## Las piezas

### Entrada, estado y salida (transversales)

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| 1 · Tarea | Entrada del grafo (mensaje humano que entra al estado) | El pedido que entra al loop; define qué cuenta como «terminado» y permite clasificar el tipo de tarea | ¿Hay un punto de entrada único y una definición de «hecho»? |
| 2 · Estado | *State* del grafo (mensajes, intentos, feedback, tipo de tarea, versión del agente) | La libreta compartida que todas las piezas leen y escriben; al final es el historial de la tarea | ¿Dónde vive el estado y qué campos tiene? ¿Se persiste? |
| 3 · Respuesta | Mensaje final sin llamadas a herramientas (salida del Loop 1) | El borrador que se entregaría si nadie lo revisara; pasa al revisor, nunca directo al destinatario | ¿La salida pasa por alguna verificación antes de salir? |
| 4 · Entregar | Nodo final del grafo | La respuesta aprobada llega a su destino | ¿Se registra la entrega y si fue al primer intento? |

### Loop 1 · El agente

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| 5 · Prompt del sistema | *System prompt* más nombres y descripciones de las herramientas | Es lo único que el modelo sabe del negocio: quién es y qué debe cumplir siempre | ¿Está versionado? ¿Cada regla de negocio está aquí o en una herramienta? |
| 5b · Contexto | *Context management*: qué entra a la memoria de trabajo del modelo en cada vuelta y qué se descarta o se resume | Decide cuánto ve el modelo en cada vuelta; si se le pasa todo, se confunde y cuesta más. Es distinto del estado del grafo, que es la libreta de toda la tarea | ¿Cuánto texto acumula por vuelta? ¿Hay recorte o resumen antes de llenarse la memoria? |
| 6 · Modelo | LLM con llamada a herramientas | Decide en cada vuelta si pide una herramienta o responde; si responde, el Loop 1 se detiene | ¿Qué modelo, por qué y con qué costo por token? ¿Hay asignación por tipo de tarea? |
| 7 · Herramientas | Funciones con su resultado devuelto como observación | Las manos del agente: traen datos reales o ejecutan acciones | ¿Descripciones claras? ¿Cuánto texto devuelven? ¿Cuáles escriben en sistemas reales? |
| 7b · Salida estructurada | *Structured output*: respuesta con campos fijos, validada contra un esquema | La respuesta sale como un formulario, no como un párrafo, y es lo que lee el siguiente paso | ¿Se valida el formato antes de pasarla al revisor? ¿Qué pasa si no lo cumple? |
| 7c · Parada y fallos de herramienta | Condición de parada y manejo de errores de herramientas | Cuándo termina el loop y qué hace si una herramienta falla, tarda o devuelve algo inservible | ¿Hay tope de vueltas y de tiempo? Si una herramienta falla, tarda o devuelve algo inservible, ¿reintenta, sigue o termina con un error claro? |

### Loop 2 · La verificación

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| 8 · Rúbrica | *Rubric*: criterios verificables | Convierte «está bien» en una lista que se comprueba criterio por criterio | ¿Existen criterios escritos y medibles? ¿Tiene versión y estado (borrador o aprobada)? ¿Cada criterio dice si bloquea o solo es importante? |
| 9 · Revisor | *Grader / evaluator*: código determinista más juez LLM para lo subjetivo | Mira la respuesta, la compara con la rúbrica y devuelve aprobó o no, qué criterio falló y un feedback concreto; no es un agente | ¿Qué parte es código y qué parte es juez? ¿Se valida contra personas? |
| 9b · Calibración del juez | *Judge calibration*: comparación del juez LLM con calificaciones de personas | Se compara al juez LLM con las calificaciones de personas en una muestra de casos | ¿Hay casos calificados por una persona? ¿Cuánto coincide el juez con ella? |
| 9c · Independencia del revisor | Separación entre ejecutor y revisor | Quien escribe nunca revisa: el revisor es otro agente y, de preferencia, otro modelo | ¿Revisor y ejecutor están separados? ¿Se evita que el juez prefiera su propio estilo? |
| 10 · Decisión | Arista condicional: terminar, reintentar o escalar | Con el veredicto y el número de intentos decide qué sigue | ¿Qué pasa al fallar y al agotar los intentos? ¿Hay un tope de reintentos? Al agotarlos, ¿pasa a una persona (pieza 12) o se queda en silencio? |
| 11 · Feedback | Mensaje añadido al estado antes del nuevo intento | La nota del revisor al agente: convierte el error en una instrucción | ¿Es concreto o vago? ¿Llega al agente en el reintento? ¿Indica qué criterio falló y cómo corregirlo, o solo «está mal»? Un feedback vago gasta reintentos sin mejorar. |
| 12 · Persona (escalar) | *Escalation / human-in-the-loop* (interrupción o cola de revisión) | Una persona toma el caso cuando el agente no lo resolvió; su corrección alimenta el conjunto de casos | ¿Existe la cola, quién la atiende y cuánto espera? ¿Qué pasa si nadie atiende la cola? Una espera sin límite también es un fallo. |
| 12b · Casos que vuelven al examen | Realimentación del conjunto de casos | Cada falla o corrección de la persona se convierte en un caso de prueba nuevo | ¿Las correcciones humanas alimentan el conjunto de casos de evaluación? |

### Límites y registro (transversales)

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| 13 · Límites | Tope de vueltas, de reintentos, de tiempo y de costo por tarea | Los frenos para que el loop no gire para siempre ni gaste sin control; si se alcanzan seguido es una alarma | ¿Hay topes en cada loop? ¿Alguien se entera cuando se alcanzan? |
| 14 · Registro | *Tracing*, puntajes de feedback y metadatos | La caja negra: mensajes, herramientas usadas, tokens, costo, veredicto, intentos y versión del agente. De aquí salen indicadores, conjuntos de casos y experimentos | ¿Se guarda cada corrida? ¿En qué formato y dónde? |

### Loop 3 · Los eventos

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| 15 · Disparador | *Event trigger*: evento externo que crea una ejecución nueva con su propio estado | Recibe el evento, lo valida (firma, duplicado) y lo convierte en una tarea para el Loop 1 | ¿Hay un receptor único? ¿Valida y evita duplicados? |
| 15b · Cola y prioridad | Cola de eventos con prioridad y control de picos | Pone los eventos en fila, decide cuál va primero y qué hacer si llegan muchos de golpe | ¿Hay cola? ¿Hay prioridades? ¿Qué pasa en un pico de eventos? |
| 16 · Reloj | *Schedule trigger* (expresión cron) | Lanza trabajo periódico sin que nadie lo pida | ¿Hay tareas programadas? ¿Pueden solaparse? |
| 17 · Aviso de otro sistema | *Webhook* con verificación de firma e idempotencia | Conecta al agente con los sistemas donde ya vive el trabajo | ¿Qué sistemas avisan y cómo se verifica el aviso? |
| 18 · Canal de mensajes | *Channel message trigger* | El agente vive donde está la gente y responde en el mismo hilo | ¿Qué canales escuchan y quién puede escribirles? |
| 19 · Siempre activo | *Always-on assistant / background workflow*: proceso largo o cola con ejecuciones asíncronas | Atiende trabajo que nadie mira en vivo; gasta aunque nadie lo mire | ¿Tiene tope de costo y de concurrencia? |
| 19b · Parada y alertas | Interruptor de parada (*kill switch*) y alertas con umbral | Un botón manual para detener todo y un aviso cuando el costo o la cola pasan un límite | ¿Quién puede frenar el loop? ¿Quién se entera cuando algo se dispara? |
| 20 · Aplicar en el sistema | *System update*: una herramienta de acción escribe el resultado en el sistema de registro | Cierra el trabajo donde vive; es lo que el usuario nota y de aquí bajan las trazas al Loop 4. Si no se puede deshacer, pide aprobación humana | ¿Qué acciones escriben, cuáles son irreversibles y cuáles pasan por una persona? |
| 20b · Idempotencia de la acción | Idempotencia: una llave única por evento | Si el mismo evento se procesa dos veces, el efecto en el sistema real ocurre una sola vez | ¿Hay una llave única por evento? ¿Se pueden crear registros duplicados? |
| 20c · Fallos y reintentos | Reintentos con espera y cola de fallidos (*dead-letter queue*) | Qué pasa si el sistema externo está caído o responde con error: reintenta con espera o manda el evento a una cola de fallidos | ¿Hay reintentos con límite? ¿Dónde quedan los eventos que no se pudieron procesar? |
| 21 · Nuevos eventos | *New events*: la flecha de retroalimentación hacia el disparador | Cierra el círculo: el sistema sigue recibiendo trabajo. Riesgo de ciclos si el agente genera eventos que lo disparan a él mismo | ¿Hay un corte por profundidad máxima o se ignoran los eventos propios? |

### Loop 4 · La mejora

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| 22 · Trazas | *Production traces*: mensajes, herramientas, tokens, costo, veredictos y metadatos | El cuaderno de cada caso real; bajan desde «aplicar en el sistema» y se acumulan por lotes | ¿Hay suficientes y con los campos que el análisis necesita? |
| 22b · Privacidad de las trazas | Enmascarado de datos del cliente antes del análisis | Quitar o enmascarar datos del cliente antes de que el analista las lea | ¿Las trazas guardan cantidades y nombres, no contenido sensible? ¿Hay texto libre (como el resumen de cada paso) que el analista lea sin filtrar? |
| 23 · Analista | *Engine analysis* («agente sobre trazas»): meta-agente que agrupa y resume por lotes, fuera del loop de eventos | Hace a escala lo que una persona haría leyendo trazas a mano; entrega un informe de patrones con frecuencia, un ejemplo y una hipótesis | ¿Existe, es independiente del ejecutor y del revisor, y es de solo lectura? |
| 24 · Problemas repetidos | *Recurring issue detection*: agrupación de fallos por criterio, herramienta o fuente, ordenada como Pareto | Separa los accidentes de los patrones y elige el de mayor impacto | ¿Se distingue lo repetido de lo aislado? |
| 24b · Prioridad por impacto | Priorización por impacto (costo o fallas) | Ordena los problemas por cuánto cuestan o cuánto fallan, no solo por frecuencia | ¿Se decide qué arreglar primero según el ahorro de tokens o la mejora de calidad? |
| 25 · Prueba y decisión | *Regression evaluation* (conjunto de casos más experimento), regla de aceptación, aprobación humana y *canary* | Examina el cambio con casos ya calificados y lo conserva solo si mejora; si empeora, vuelve al analista | ¿Hay conjunto de casos, prueba de regresión y aprobación antes de activar? |
| 25b · Meta y límite del cambio | Meta con número y límite de pérdida definidos antes de probar | Define antes de probar qué cuenta como mejora y cuánto se tolera perder | ¿Hay una meta con número (por ejemplo, −15 % de tokens y máximo 1 punto de calidad)? |
| 26 · Mejoras al arnés | *Harness improvements*: actualizar prompts, herramientas o revisor | Los cambios aprobados vuelven a las piezas que trabajan; el modelo no cambia, cambia su arnés | ¿Los cambios están versionados y se pueden revertir? |
| 26b · Seguimiento después de activar | Monitoreo posterior a la activación (*canary*) y regla de reversión | Vigilar que el cambio siga funcionando en casos reales y revertirlo si empeora | ¿Se mide después del canary? ¿Hay una regla para revertir? |

## Las conexiones

| De | A | Qué viaja |
|---|---|---|
| Tarea | Estado | El pedido, como primer mensaje |
| Estado, prompt | Modelo | Todo el contexto de la vuelta |
| Modelo ⇄ Herramientas | (ida y vuelta) | La petición y su observación; se repite hasta que el modelo responde sin pedir herramientas |
| Estado, historial | Contexto | Lo que se decide mostrarle al modelo en esta vuelta |
| Modelo | Salida estructurada | El borrador como formulario con campos fijos, que se valida antes de pasar al revisor |
| Herramientas | Parada y fallos de herramienta | Un fallo, una demora o una respuesta inservible se manejan aquí: se reintenta, se sigue o se termina con un error claro |
| Modelo | Respuesta | El borrador |
| Respuesta, rúbrica | Revisor | Lo que se califica y contra qué |
| Revisor | Decisión | El veredicto |
| Decisión | Entregar, Persona, Feedback | Terminar, escalar o reintentar |
| Persona | Casos que vuelven al examen | La corrección de la persona, como caso de prueba nuevo |
| Casos que vuelven al examen, persona | Calibración del juez | Las calificaciones de personas contra las que se calibra al juez |
| Feedback | Estado | La nota para el siguiente intento (suma un intento) |
| Límites | Modelo, Decisión | El freno de vueltas y de reintentos |
| Revisor, modelo, persona, aplicar en el sistema | Registro | Todo lo que ocurre queda guardado |
| Reloj, aviso, canal, siempre activo | Disparador | Los cuatro tipos de evento, en una misma entrada |
| Disparador | Cola y prioridad | El evento validado espera su turno antes de convertirse en tarea |
| Disparador | Tarea | El evento ya validado, convertido en tarea |
| Aplicar en el sistema | Idempotencia de la acción, Fallos y reintentos | La acción se protege de duplicados y de un sistema externo caído o con error |
| Parada y alertas | Siempre activo, Disparador | El freno manual y los avisos cuando el costo o la cola pasan un límite |
| Entregar | Aplicar en el sistema | La respuesta aprobada se aplica en el sistema real |
| Aplicar en el sistema | Nuevos eventos, Trazas | El ciclo continúa y se acumula el historial |
| Registro | Trazas | El registro alimenta al Loop 4 |
| Trazas | Analista | Los lotes que se analizan |
| Analista | Problemas repetidos | El informe de patrones |
| Problemas repetidos | Prueba y decisión | El cambio candidato |
| Prueba y decisión | Mejoras al arnés (si pasa) o Analista (si empeora) | El cambio aceptado, o la vuelta a intentar con otro |
| Mejoras al arnés | Prompt, herramientas, revisor | Los tres sitios donde se aplica el cambio |
| Trazas | Privacidad de las trazas | Se quita o enmascara lo sensible antes de que el analista lea los lotes |
| Problemas repetidos | Prioridad por impacto | Los problemas, ordenados por lo que cuestan o por cuánto fallan |
| Meta y límite del cambio | Prueba y decisión | La meta con número contra la que se juzga el cambio candidato |
| Mejoras al arnés | Seguimiento después de activar | El cambio activado se vigila en casos reales y se revierte si empeora |

## Qué loop manda sobre cuál

| Quién | Sobre quién | Cómo |
|---|---|---|
| Loop 3 (eventos) | Loop 1 | El disparador valida el evento (firma, duplicado) y lo convierte en la tarea que arranca al agente |
| Loop 1 (agente) | Loop 2 | La respuesta nunca llega directo al destinatario: pasa al revisor |
| Loop 2 (verificación) | Loop 1 | Con el veredicto decide terminar, reintentar (vuelve al agente con el feedback) o escalar a una persona |
| Loop 4 (mejora) | Las piezas del arnés, no las corridas | No está dentro del flujo de eventos: lee el Registro y las Trazas por lotes y cambia el prompt, las herramientas o el revisor, nunca una corrida en curso, y solo con prueba y aprobación humana |

Dos reglas para que no se desordenen:
1. **El loop de afuera manda sobre el de adentro.** Un loop interno no puede seguir gastando cuando el externo ya llegó a su tope.
2. **Los topes se suman, no se multiplican.** Las vueltas del Loop 1 dentro de los reintentos del Loop 2 pueden multiplicar el costo, así que hace falta un tope global de la tarea (un solo contador de vueltas y un tope de tokens por trabajo), además del de cada loop.

## Cómo usarlo al escanear un repositorio

1. **Marca cada pieza** como: existe, existe a medias o no existe. Anota dónde está.
2. **Decide qué loops lleva cada agente** con la regla del proyecto: Loop 1 todos; Loop 2 si el resultado se puede verificar con una rúbrica; Loop 3 si lo despierta un evento y aplica su resultado en un sistema real; Loop 4 si hay trazas de producción suficientes y fallos repetidos que medir.
3. **Las piezas transversales** (límites, registro, persona en los puntos de riesgo) se revisan siempre, lleve el agente los loops que lleve.
4. **No pidas todas las piezas.** La guía dice «un loop a la vez» (sección 30): un loop sin los datos que justifiquen su costo se deja en espera, con las trazas ya encendidas.
5. **Las trazas, evaluaciones y decisiones humanas de un repositorio externo se guardan en ese repositorio**, no en el nuestro.

## Qué se omitió del artefacto

- El caso de negocio con que está dibujado (el recorrido paso a paso de una cotización) y los textos de ejemplo de cada pieza.
- Las cifras hipotéticas, los nombres de modelos usados como ejemplo y los nombres de herramientas y de sistemas de ese caso.
- Los cuatro ejemplos numerados a los que remiten algunas piezas.

El artefacto sigue disponible en el enlace de arriba para verlo en 3D; este documento solo conserva su estructura.
