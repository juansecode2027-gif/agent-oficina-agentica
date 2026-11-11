# Mapa de piezas de los cuatro loops

> Complemento de la guía `guia-agent-loop-v1.17-2026-11-07.md`. Es la versión de **solo teoría** del artefacto «El loop del agente en 3D» (https://claude.ai/artifact/XfBKpxE5HpEhqTUAxTN6FT, del 7 de noviembre de 2026): la misma lista de piezas y de conexiones, sin el caso de negocio con que se dibujó.
> Para qué sirve aquí: cuando llega un repositorio externo, el Analista de IA usa este mapa como **plano de referencia**. Para cada pieza pregunta «¿existe en este repositorio, dónde, y en qué estado?». Lo que falta es lo que hay que diseñar; lo que sobra o está duplicado, lo que hay que simplificar.
> La columna «Qué buscar en un repositorio» es criterio nuestro, no de la guía ni del artefacto.

## Cómo se lee

Los cuatro loops van uno dentro del otro. Cada pieza pertenece a un loop (o a una capa transversal: personas, registro, límites) y se conecta con otras. El mapa tiene **26 piezas**.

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
| Tarea | Entrada del grafo (mensaje humano que entra al estado) | El pedido que entra al loop; define qué cuenta como «terminado» y permite clasificar el tipo de tarea | ¿Hay un punto de entrada único y una definición de «hecho»? |
| Estado | *State* del grafo (mensajes, intentos, feedback, tipo de tarea, versión del agente) | La libreta compartida que todas las piezas leen y escriben; al final es el historial de la tarea | ¿Dónde vive el estado y qué campos tiene? ¿Se persiste? |
| Respuesta | Mensaje final sin llamadas a herramientas (salida del Loop 1) | El borrador que se entregaría si nadie lo revisara; pasa al revisor, nunca directo al destinatario | ¿La salida pasa por alguna verificación antes de salir? |
| Entregar | Nodo final del grafo | La respuesta aprobada llega a su destino | ¿Se registra la entrega y si fue al primer intento? |

### Loop 1 · El agente

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| Prompt del sistema | *System prompt* más nombres y descripciones de las herramientas | Es lo único que el modelo sabe del negocio: quién es y qué debe cumplir siempre | ¿Está versionado? ¿Cada regla de negocio está aquí o en una herramienta? |
| Modelo | LLM con llamada a herramientas | Decide en cada vuelta si pide una herramienta o responde; si responde, el Loop 1 se detiene | ¿Qué modelo, por qué y con qué costo por token? ¿Hay asignación por tipo de tarea? |
| Herramientas | Funciones con su resultado devuelto como observación | Las manos del agente: traen datos reales o ejecutan acciones | ¿Descripciones claras? ¿Cuánto texto devuelven? ¿Cuáles escriben en sistemas reales? |

### Loop 2 · La verificación

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| Rúbrica | *Rubric*: criterios verificables | Convierte «está bien» en una lista que se comprueba criterio por criterio | ¿Existen criterios escritos y medibles? |
| Revisor | *Grader / evaluator*: código determinista más juez LLM para lo subjetivo | Mira la respuesta, la compara con la rúbrica y devuelve aprobó o no, qué criterio falló y un feedback concreto; no es un agente | ¿Qué parte es código y qué parte es juez? ¿Se valida contra personas? |
| Decisión | Arista condicional: terminar, reintentar o escalar | Con el veredicto y el número de intentos decide qué sigue | ¿Qué pasa al fallar y al agotar los intentos? |
| Feedback | Mensaje añadido al estado antes del nuevo intento | La nota del revisor al agente: convierte el error en una instrucción | ¿Es concreto o vago? ¿Llega al agente en el reintento? |
| Persona (escalar) | *Escalation / human-in-the-loop* (interrupción o cola de revisión) | Una persona toma el caso cuando el agente no lo resolvió; su corrección alimenta el conjunto de casos | ¿Existe la cola, quién la atiende y cuánto espera? |

### Límites y registro (transversales)

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| Límites | Tope de vueltas, de reintentos, de tiempo y de costo por tarea | Los frenos para que el loop no gire para siempre ni gaste sin control; si se alcanzan seguido es una alarma | ¿Hay topes en cada loop? ¿Alguien se entera cuando se alcanzan? |
| Registro | *Tracing*, puntajes de feedback y metadatos | La caja negra: mensajes, herramientas usadas, tokens, costo, veredicto, intentos y versión del agente. De aquí salen indicadores, conjuntos de casos y experimentos | ¿Se guarda cada corrida? ¿En qué formato y dónde? |

### Loop 3 · Los eventos

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| Disparador | *Event trigger*: evento externo que crea una ejecución nueva con su propio estado | Recibe el evento, lo valida (firma, duplicado) y lo convierte en una tarea para el Loop 1 | ¿Hay un receptor único? ¿Valida y evita duplicados? |
| Reloj | *Schedule trigger* (expresión cron) | Lanza trabajo periódico sin que nadie lo pida | ¿Hay tareas programadas? ¿Pueden solaparse? |
| Aviso de otro sistema | *Webhook* con verificación de firma e idempotencia | Conecta al agente con los sistemas donde ya vive el trabajo | ¿Qué sistemas avisan y cómo se verifica el aviso? |
| Canal de mensajes | *Channel message trigger* | El agente vive donde está la gente y responde en el mismo hilo | ¿Qué canales escuchan y quién puede escribirles? |
| Siempre activo | *Always-on assistant / background workflow*: proceso largo o cola con ejecuciones asíncronas | Atiende trabajo que nadie mira en vivo; gasta aunque nadie lo mire | ¿Tiene tope de costo y de concurrencia? |
| Aplicar en el sistema | *System update*: una herramienta de acción escribe el resultado en el sistema de registro | Cierra el trabajo donde vive; es lo que el usuario nota y de aquí bajan las trazas al Loop 4. Si no se puede deshacer, pide aprobación humana | ¿Qué acciones escriben, cuáles son irreversibles y cuáles pasan por una persona? |
| Nuevos eventos | *New events*: la flecha de retroalimentación hacia el disparador | Cierra el círculo: el sistema sigue recibiendo trabajo. Riesgo de ciclos si el agente genera eventos que lo disparan a él mismo | ¿Hay un corte por profundidad máxima o se ignoran los eventos propios? |

### Loop 4 · La mejora

| Pieza | Término técnico | Qué hace | Qué buscar en un repositorio |
|---|---|---|---|
| Trazas | *Production traces*: mensajes, herramientas, tokens, costo, veredictos y metadatos | El cuaderno de cada caso real; bajan desde «aplicar en el sistema» y se acumulan por lotes | ¿Hay suficientes y con los campos que el análisis necesita? |
| Analista | *Engine analysis* («agente sobre trazas»): meta-agente que agrupa y resume por lotes, fuera del loop de eventos | Hace a escala lo que una persona haría leyendo trazas a mano; entrega un informe de patrones con frecuencia, un ejemplo y una hipótesis | ¿Existe, es independiente del ejecutor y del revisor, y es de solo lectura? |
| Problemas repetidos | *Recurring issue detection*: agrupación de fallos por criterio, herramienta o fuente, ordenada como Pareto | Separa los accidentes de los patrones y elige el de mayor impacto | ¿Se distingue lo repetido de lo aislado? |
| Prueba y decisión | *Regression evaluation* (conjunto de casos más experimento), regla de aceptación, aprobación humana y *canary* | Examina el cambio con casos ya calificados y lo conserva solo si mejora; si empeora, vuelve al analista | ¿Hay conjunto de casos, prueba de regresión y aprobación antes de activar? |
| Mejoras al arnés | *Harness improvements*: actualizar prompts, herramientas o revisor | Los cambios aprobados vuelven a las piezas que trabajan; el modelo no cambia, cambia su arnés | ¿Los cambios están versionados y se pueden revertir? |

## Las conexiones

| De | A | Qué viaja |
|---|---|---|
| Tarea | Estado | El pedido, como primer mensaje |
| Estado, prompt | Modelo | Todo el contexto de la vuelta |
| Modelo ⇄ Herramientas | (ida y vuelta) | La petición y su observación; se repite hasta que el modelo responde sin pedir herramientas |
| Modelo | Respuesta | El borrador |
| Respuesta, rúbrica | Revisor | Lo que se califica y contra qué |
| Revisor | Decisión | El veredicto |
| Decisión | Entregar, Persona, Feedback | Terminar, escalar o reintentar |
| Feedback | Estado | La nota para el siguiente intento (suma un intento) |
| Límites | Modelo, Decisión | El freno de vueltas y de reintentos |
| Revisor, modelo, persona, aplicar en el sistema | Registro | Todo lo que ocurre queda guardado |
| Reloj, aviso, canal, siempre activo | Disparador | Los cuatro tipos de evento, en una misma entrada |
| Disparador | Tarea | El evento ya validado, convertido en tarea |
| Entregar | Aplicar en el sistema | La respuesta aprobada se aplica en el sistema real |
| Aplicar en el sistema | Nuevos eventos, Trazas | El ciclo continúa y se acumula el historial |
| Registro | Trazas | El registro alimenta al Loop 4 |
| Trazas | Analista | Los lotes que se analizan |
| Analista | Problemas repetidos | El informe de patrones |
| Problemas repetidos | Prueba y decisión | El cambio candidato |
| Prueba y decisión | Mejoras al arnés (si pasa) o Analista (si empeora) | El cambio aceptado, o la vuelta a intentar con otro |
| Mejoras al arnés | Prompt, herramientas, revisor | Los tres sitios donde se aplica el cambio |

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
