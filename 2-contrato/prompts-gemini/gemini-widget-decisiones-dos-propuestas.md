# Prompts para Gemini: widget de decisiones de la oficina (dos propuestas)

> Redactado por Claude el 2026-11-11. Es una **maqueta tipo canvas** para elegir el diseño; todavía no se integra a la oficina 3D. El contrato que obedece es `2-contrato/decisiones.md` (borrador v1, rama `humano/contrato-widget-decisiones`).

## Cómo usarlos (para ti, no para Gemini)
1. Pega el **Prompt A** o el **Prompt B** completo; al final de cada uno van los datos.
2. Pásalos en dos conversaciones separadas para comparar las dos maquetas lado a lado.
3. Cuando elijas una, Claude redacta el prompt de integración a la oficina.

---

## Prompt A

~~~~markdown
# Prompt A · «Cristal»: un panel flotante dentro de la oficina

## Concepto visual
Un panel de **cristal esmerilado** que flota sobre la escena 3D, al estilo de un HUD de oficina futurista pero sobrio. Tema oscuro.
- Fondo de la maqueta: degradado azul noche (#0b1020 a #1a2340) con formas borrosas que insinúan la oficina.
- Lanzador: una burbuja circular abajo a la derecha con el ícono de chat y una insignia con la cantidad de pendientes; pulsa suave cuando hay algo que bloquea el trabajo. Al tocarla se abre el panel (ancho ~440 px, alto casi completo, esquinas de 24 px, desenfoque de fondo, borde de 1 px translúcido).
- Acento: azul cobalto #4b8dff. Cada categoría con su color pequeño: rubrica violeta #7F77DD, aprobacion verde #1D9E75, solicitud-herramienta ámbar #BA7517, pregunta rosa #D4537E. Verde, ámbar y rojo se reservan para estados.
- Tipografía: Inter para el texto y Space Grotesk para los títulos.

## Distribución del panel
1. Cabecera: «Bandeja de la oficina · AI Engineering», contador de pendientes y tres pestañas: **Pendientes**, **Avisos**, **Historial**.
2. Pendientes: una sola decisión a la vez, como una tarjeta grande con paginador de puntos para ver las demás. Arriba la etiqueta de categoría y el agente que pregunta con su avatar (círculo con iniciales y color) y el repositorio. Luego el título grande, el contexto en un bloque suave plegable y debajo las opciones como **tarjetas en cuadrícula de 2 columnas**, cada una con ícono grande, título, detalle y, al elegirla, un borde luminoso cobalto y su «Qué pasa si la eliges» que se despliega.
3. La opción recomendada lleva una cinta «Recomendada» y una línea con su evidencia.
4. Pie fijo con el botón grande «Confirmar» (apagado hasta elegir) y «Decidir después».
5. Avisos: línea de tiempo vertical con punto de color por nivel. Historial: lista compacta con lo que se eligió.
6. Abajo de todo, la caja «Escríbele al líder del piso» con botón de enviar.

## Movimiento
Entrada del panel con deslizamiento y fundido de 250 ms; las tarjetas se elevan al pasar el ratón; la tarjeta elegida hace un pequeño «latido»; al confirmar, la decisión se desliza hacia el historial.

## Qué construyes
Un archivo único `widget-decisiones-prototipo.html` (HTML + CSS + JS, sin frameworks ni librerías; solo se permite una fuente de Google Fonts). Es una **maqueta para mirar cómo quedaría**: todavía no se integra a la oficina 3D. Mientras tanto simula la oficina con un fondo de degradado.

## Para qué sirve
Es el widget de chat de la oficina de agentes. Es la ÚNICA vía por la que Juanse y el sistema se hablan: los agentes le hacen preguntas o le piden decisiones, y él responde con clics. También puede escribirle a mano al líder del piso. Debe verse muy visual y ser amable a la vista: poco texto por pantalla, tarjetas grandes, mucho aire, nada recargado.

## Los datos (contrato)
Los datos del final (`DATOS`) son el contrato real. Cópialos tal cual en una constante de JS y dibuja TODO desde ahí; no inventes campos ni textos de decisiones. Reglas del contrato que la maqueta debe cumplir:
1. `tipo: "una"` → tarjetas grandes, se elige una. `"varias"` → tarjetas que se marcan, respetando `minimo` y `maximo`. `"si-no"` → dos botones, «Aprobar» y «Rechazar». `"texto"` → caja de texto.
2. `permite_otra: true` agrega un campo de texto propio además de las opciones.
3. La opción con `recomendada: true` se destaca con una insignia «Recomendada» y muestra su `evidencia`, pero **nunca viene preseleccionada**: el botón de confirmar queda apagado hasta que Juanse elija.
4. Cada opción muestra `titulo`, `detalle` y, al elegirla, su `efecto` («Qué pasa si la eliges»). El `icono` es un nombre: dibuja tú un ícono SVG propio para cada uno (ahorro, flujo, balanza, meta, escudo, lapiz) y un ícono neutro para los que no conozcas.
5. `categoria` (rubrica, aprobacion, solicitud-herramienta, pregunta, otro) decide el color y el ícono de la etiqueta de la decisión; el resto del comportamiento es igual.
6. `bloquea: true` muestra una marca «El trabajo espera tu respuesta». `false`, «El trabajo sigue mientras decides». Si hay `vence_en_segundos`, muestra el tiempo que queda.
7. Todo texto que venga de los datos se inserta con `textContent`, nunca con `innerHTML`.
8. Nunca se aprueba nada solo: no hay temporizadores que respondan por Juanse.

## Al responder
Al confirmar, la maqueta simula el envío (500 ms): muestra el estado «Enviando…», luego «Respondida», mueve la decisión al historial con la etiqueta de qué se eligió y pasa a la siguiente pendiente. Además muestra, en un panel pequeño plegable llamado «Lo que se enviaría al motor», el JSON de la respuesta con exactamente esta forma:
`{"decision":"dec-0007","opciones":["tokens-y-procesos"],"texto":null,"desde":"oficina","piso":"ai-engineering","respondida":"<fecha ISO>"}`
Para `si-no`, `opciones` es `["si"]` o `["no"]`; para `texto`, `opciones` va vacío y `texto` lleva lo escrito.
También hay una caja «Escríbele al líder del piso» que genera `{"texto":"…","para":null,"piso":"ai-engineering","desde":"oficina","enviado":"<fecha ISO>"}` y lo agrega a la conversación.

## Estados que se deben ver
Bandeja con pendientes, bandeja vacía («No hay nada pendiente. Los agentes siguen trabajando»), enviando, respondida, decisión vencida, y error de conexión con botón «Reintentar». Agrega un interruptor pequeño de «Estados de prueba» abajo a la izquierda para ver cada uno.

## Calidad
Se usa en un monitor grande y en pantalla completa de la oficina: letra legible (mínimo 15 px), contraste AA, foco visible, todo operable con teclado (flechas para moverse entre tarjetas, Espacio para marcar, Enter para confirmar, Esc para cerrar), animaciones suaves que se apagan con prefers-reduced-motion. Escritorio primero (1280–1920 px de ancho), pero que no se rompa a 390 px. Textos de la interfaz en español.

## DATOS
```json
{
  "version": 1,
  "generado": "2026-11-11T15:00:00+00:00",
  "ejemplo": true,
  "alcance": "ai-engineering",
  "pendientes": [
    {
      "id": "dec-0007",
      "creada": "2026-11-11T14:52:10+00:00",
      "estado": "pendiente",
      "origen": {"agente": "lider-ai-engineering", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "preguntas", "repositorio": "repo-ejemplo"},
      "categoria": "rubrica",
      "titulo": "¿Con qué enfoque mejoramos este repositorio?",
      "contexto": "El Analista revisó el repositorio: tiene 14 llamadas a un modelo de IA sin caché y un flujo de 9 pasos con 3 que se repiten. Según el enfoque que elijas, los revisores calificarán el trabajo con unos criterios u otros. Los no negociables (sin secretos, zonas respetadas, tu aprobación antes de aplicar) siempre se aplican.",
      "tipo": "varias",
      "opciones": [
        {"id": "tokens", "titulo": "Optimizar tokens", "detalle": "Gastar menos tokens por tarea completada.", "efecto": "Se califican tokens por tarea, caché, tamaño del contexto y modelo adecuado.", "icono": "ahorro"},
        {"id": "procesos", "titulo": "Optimizar procesos", "detalle": "Menos pasos, vueltas, esperas y fallos.", "efecto": "Se califican pasos, tiempo, vueltas y pasos fallidos.", "icono": "flujo"},
        {"id": "tokens-y-procesos", "titulo": "Tokens y procesos", "detalle": "Los dos a la vez, sin perder calidad.", "efecto": "Equivale a marcar los dos primeros. Es lo que más cabe en este repositorio.", "recomendada": true, "evidencia": ["14 llamadas al modelo sin caché de prompt", "3 pasos del flujo repiten la misma lectura"], "icono": "balanza"},
        {"id": "objetivo", "titulo": "Cumplir el objetivo", "detalle": "Que el repositorio haga lo que debe hacer.", "efecto": "Se califican las pruebas de aceptación del repositorio y su meta.", "icono": "meta"},
        {"id": "calidad-seguridad", "titulo": "Calidad y seguridad", "detalle": "Pruebas, seguridad y orden antes de producción.", "efecto": "Se califican pruebas, secretos y permisos con más peso.", "icono": "escudo"},
        {"id": "otro", "titulo": "Otro", "detalle": "Lo describes tú con tus palabras.", "efecto": "El Líder lo convierte en criterios y te los muestra antes de empezar.", "icono": "lapiz"}
      ],
      "minimo": 1,
      "maximo": 5,
      "permite_otra": true,
      "bloquea": true,
      "si_vence": "rechazar",
      "vence_en_segundos": null
    },
    {
      "id": "dec-0008",
      "creada": "2026-11-11T14:58:40+00:00",
      "estado": "pendiente",
      "origen": {"agente": "lider-ai-engineering", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "aprobacion-final", "repositorio": "repo-ejemplo"},
      "categoria": "aprobacion",
      "titulo": "¿Aplicamos los cambios a la rama del repositorio?",
      "contexto": "Los dos revisores aprobaron en la primera vuelta. Antes: 41.200 tokens por tarea. Después: 29.800 (−28 %). 12 de 12 pruebas en verde. Los cambios quedan en la rama claude/repo-ejemplo; nada se une a main solo.",
      "tipo": "si-no",
      "bloquea": true,
      "si_vence": "rechazar",
      "vence_en_segundos": null
    },
    {
      "id": "dec-0009",
      "creada": "2026-11-11T14:59:05+00:00",
      "estado": "pendiente",
      "origen": {"agente": "ingeniero-herramientas-mcp", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "construccion", "repositorio": "repo-ejemplo"},
      "categoria": "solicitud-herramienta",
      "titulo": "Una herramienta que no tiene permitida",
      "contexto": "Para medir cuántos tokens gasta el repositorio necesitaba ejecutar su script de medición, y ese comando no está en su lista. Quedó sin hacer la parte de medir la línea base.",
      "tipo": "una",
      "opciones": [
        {"id": "permitir-esta-corrida", "titulo": "Permitirlo solo en esta corrida", "efecto": "Retoma solo la parte que quedó sin hacer. El permiso no se guarda."},
        {"id": "seguir-sin-ella", "titulo": "No, seguir sin esa herramienta", "efecto": "La línea base se mide de otra forma o queda como pendiente.", "recomendada": true}
      ],
      "bloquea": false,
      "si_vence": "dejar-sin-hacer",
      "vence_en_segundos": 86400
    },
    {
      "id": "dec-0010",
      "creada": "2026-11-11T15:00:00+00:00",
      "estado": "pendiente",
      "origen": {"agente": "analista-ia", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "escaneo", "repositorio": "repo-ejemplo"},
      "categoria": "pregunta",
      "titulo": "¿Qué es una «tarea completada» en este repositorio?",
      "contexto": "Para medir tokens por tarea necesito saber qué cuenta como una tarea terminada (por ejemplo, una conversación resuelta o un documento procesado).",
      "tipo": "texto",
      "permite_otra": false,
      "bloquea": true,
      "si_vence": "rechazar",
      "vence_en_segundos": null
    }
  ],
  "avisos": [
    {"id": "avi-0021", "ts": "2026-11-11T14:50:00+00:00", "nivel": "info", "de": "analista-ia", "piso": "ai-engineering", "texto": "Terminé de revisar el repositorio: encontré 14 llamadas al modelo."},
    {"id": "avi-0022", "ts": "2026-11-11T14:58:00+00:00", "nivel": "exito", "de": "evaluador-ia", "piso": "ai-engineering", "texto": "Línea base medida: 41.200 tokens por tarea."},
    {"id": "avi-0023", "ts": "2026-11-11T14:59:10+00:00", "nivel": "alerta", "de": "motor", "piso": "ai-engineering", "texto": "Un paso quedó sin hacer por falta de una herramienta.", "decision": "dec-0009"}
  ],
  "historial": [
    {
      "id": "dec-0006",
      "creada": "2026-11-11T14:40:00+00:00",
      "estado": "respondida",
      "origen": {"agente": "lider-ai-engineering", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "responder-preguntas", "repositorio": "repo-ejemplo"},
      "categoria": "aprobacion",
      "titulo": "¿Empezamos con el plan propuesto?",
      "contexto": "Plan de 6 pasos, tope estimado de 720.000 tokens.",
      "tipo": "si-no",
      "bloquea": true,
      "si_vence": "rechazar",
      "vence_en_segundos": null,
      "respuesta": {"decision": "dec-0006", "opciones": ["si"], "texto": null, "desde": "oficina", "piso": "ai-engineering", "respondida": "2026-11-11T14:41:30+00:00"}
    }
  ]
}

```
~~~~

## Prompt B

~~~~markdown
# Prompt B · «Conversación»: un chat con los agentes

## Concepto visual
Un **chat de conversación** cálido y cercano, como si los agentes le escribieran a Juanse. Tema claro tipo papel.
- Fondo de la maqueta: crema (#f6f1e8) con una ilustración suave de oficina muy tenue.
- Cajón lateral derecho de 400 px de ancho y alto completo, fondo blanco hueso (#fffdf8), sombra larga y suave, esquinas de 20 px a la izquierda. Se abre con una pestaña vertical «Mensajes» pegada al borde derecho, con una insignia de pendientes.
- Paleta: tinta #1f2937, turquesa #0f9d94 como color de Juanse y de las acciones, coral #f26b4f para lo que espera respuesta, y un color por agente en su avatar (círculo con un robot simple dibujado en SVG). Verde, ámbar y rojo reservados para estados.
- Tipografía: Nunito para el texto y Fraunces para el título de cada pregunta.

## Distribución
1. Cabecera: «Mensajes de la oficina» y una fila de filtros tipo píldora: **Todo**, **Por responder**, **Avisos**.
2. Cuerpo: una **conversación**. Cada pedido de decisión es un mensaje de un agente (avatar, nombre, hora y repositorio) con una burbuja grande que lleva el título y el contexto breve. Debajo, las opciones como **respuestas rápidas en botones grandes redondeados** (`una`: se elige y aparece una confirmación breve «¿Seguro?»; `varias`: se marcan como píldoras y aparece «Enviar selección (n)»; `si-no`: dos botones grandes, uno turquesa y otro gris; `texto`: la caja de escribir se enfoca sola). La opción recomendada lleva una estrella y un globito «Lo que encontré: …» con la evidencia. Al pasar el ratón sobre una opción aparece su «Qué pasa si la eliges».
3. Cuando Juanse responde, su respuesta aparece como una burbuja turquesa a la derecha («Elegiste: Tokens y procesos») y el pedido pasa a verse atenuado, con una marca de «respondida».
4. Los avisos son líneas pequeñas y centradas entre los mensajes («Línea base medida: 41.200 tokens por tarea»), con un punto de color por nivel.
5. Un indicador de «escribiendo…» de 1 segundo antes de que aparezca cada pedido nuevo (solo para la simulación).
6. Pie: caja «Escríbele al líder del piso…» con botón de enviar redondo y atajo Enter.

## Movimiento
Los mensajes entran con un leve rebote de 200 ms; las respuestas rápidas se elevan al pasar el ratón; la insignia de pendientes late suave cuando algo bloquea el trabajo.

## Qué construyes
Un archivo único `widget-decisiones-prototipo.html` (HTML + CSS + JS, sin frameworks ni librerías; solo se permite una fuente de Google Fonts). Es una **maqueta para mirar cómo quedaría**: todavía no se integra a la oficina 3D. Mientras tanto simula la oficina con un fondo de degradado.

## Para qué sirve
Es el widget de chat de la oficina de agentes. Es la ÚNICA vía por la que Juanse y el sistema se hablan: los agentes le hacen preguntas o le piden decisiones, y él responde con clics. También puede escribirle a mano al líder del piso. Debe verse muy visual y ser amable a la vista: poco texto por pantalla, tarjetas grandes, mucho aire, nada recargado.

## Los datos (contrato)
Los datos del final (`DATOS`) son el contrato real. Cópialos tal cual en una constante de JS y dibuja TODO desde ahí; no inventes campos ni textos de decisiones. Reglas del contrato que la maqueta debe cumplir:
1. `tipo: "una"` → tarjetas grandes, se elige una. `"varias"` → tarjetas que se marcan, respetando `minimo` y `maximo`. `"si-no"` → dos botones, «Aprobar» y «Rechazar». `"texto"` → caja de texto.
2. `permite_otra: true` agrega un campo de texto propio además de las opciones.
3. La opción con `recomendada: true` se destaca con una insignia «Recomendada» y muestra su `evidencia`, pero **nunca viene preseleccionada**: el botón de confirmar queda apagado hasta que Juanse elija.
4. Cada opción muestra `titulo`, `detalle` y, al elegirla, su `efecto` («Qué pasa si la eliges»). El `icono` es un nombre: dibuja tú un ícono SVG propio para cada uno (ahorro, flujo, balanza, meta, escudo, lapiz) y un ícono neutro para los que no conozcas.
5. `categoria` (rubrica, aprobacion, solicitud-herramienta, pregunta, otro) decide el color y el ícono de la etiqueta de la decisión; el resto del comportamiento es igual.
6. `bloquea: true` muestra una marca «El trabajo espera tu respuesta». `false`, «El trabajo sigue mientras decides». Si hay `vence_en_segundos`, muestra el tiempo que queda.
7. Todo texto que venga de los datos se inserta con `textContent`, nunca con `innerHTML`.
8. Nunca se aprueba nada solo: no hay temporizadores que respondan por Juanse.

## Al responder
Al confirmar, la maqueta simula el envío (500 ms): muestra el estado «Enviando…», luego «Respondida», mueve la decisión al historial con la etiqueta de qué se eligió y pasa a la siguiente pendiente. Además muestra, en un panel pequeño plegable llamado «Lo que se enviaría al motor», el JSON de la respuesta con exactamente esta forma:
`{"decision":"dec-0007","opciones":["tokens-y-procesos"],"texto":null,"desde":"oficina","piso":"ai-engineering","respondida":"<fecha ISO>"}`
Para `si-no`, `opciones` es `["si"]` o `["no"]`; para `texto`, `opciones` va vacío y `texto` lleva lo escrito.
También hay una caja «Escríbele al líder del piso» que genera `{"texto":"…","para":null,"piso":"ai-engineering","desde":"oficina","enviado":"<fecha ISO>"}` y lo agrega a la conversación.

## Estados que se deben ver
Bandeja con pendientes, bandeja vacía («No hay nada pendiente. Los agentes siguen trabajando»), enviando, respondida, decisión vencida, y error de conexión con botón «Reintentar». Agrega un interruptor pequeño de «Estados de prueba» abajo a la izquierda para ver cada uno.

## Calidad
Se usa en un monitor grande y en pantalla completa de la oficina: letra legible (mínimo 15 px), contraste AA, foco visible, todo operable con teclado (flechas para moverse entre tarjetas, Espacio para marcar, Enter para confirmar, Esc para cerrar), animaciones suaves que se apagan con prefers-reduced-motion. Escritorio primero (1280–1920 px de ancho), pero que no se rompa a 390 px. Textos de la interfaz en español.

## DATOS
```json
{
  "version": 1,
  "generado": "2026-11-11T15:00:00+00:00",
  "ejemplo": true,
  "alcance": "ai-engineering",
  "pendientes": [
    {
      "id": "dec-0007",
      "creada": "2026-11-11T14:52:10+00:00",
      "estado": "pendiente",
      "origen": {"agente": "lider-ai-engineering", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "preguntas", "repositorio": "repo-ejemplo"},
      "categoria": "rubrica",
      "titulo": "¿Con qué enfoque mejoramos este repositorio?",
      "contexto": "El Analista revisó el repositorio: tiene 14 llamadas a un modelo de IA sin caché y un flujo de 9 pasos con 3 que se repiten. Según el enfoque que elijas, los revisores calificarán el trabajo con unos criterios u otros. Los no negociables (sin secretos, zonas respetadas, tu aprobación antes de aplicar) siempre se aplican.",
      "tipo": "varias",
      "opciones": [
        {"id": "tokens", "titulo": "Optimizar tokens", "detalle": "Gastar menos tokens por tarea completada.", "efecto": "Se califican tokens por tarea, caché, tamaño del contexto y modelo adecuado.", "icono": "ahorro"},
        {"id": "procesos", "titulo": "Optimizar procesos", "detalle": "Menos pasos, vueltas, esperas y fallos.", "efecto": "Se califican pasos, tiempo, vueltas y pasos fallidos.", "icono": "flujo"},
        {"id": "tokens-y-procesos", "titulo": "Tokens y procesos", "detalle": "Los dos a la vez, sin perder calidad.", "efecto": "Equivale a marcar los dos primeros. Es lo que más cabe en este repositorio.", "recomendada": true, "evidencia": ["14 llamadas al modelo sin caché de prompt", "3 pasos del flujo repiten la misma lectura"], "icono": "balanza"},
        {"id": "objetivo", "titulo": "Cumplir el objetivo", "detalle": "Que el repositorio haga lo que debe hacer.", "efecto": "Se califican las pruebas de aceptación del repositorio y su meta.", "icono": "meta"},
        {"id": "calidad-seguridad", "titulo": "Calidad y seguridad", "detalle": "Pruebas, seguridad y orden antes de producción.", "efecto": "Se califican pruebas, secretos y permisos con más peso.", "icono": "escudo"},
        {"id": "otro", "titulo": "Otro", "detalle": "Lo describes tú con tus palabras.", "efecto": "El Líder lo convierte en criterios y te los muestra antes de empezar.", "icono": "lapiz"}
      ],
      "minimo": 1,
      "maximo": 5,
      "permite_otra": true,
      "bloquea": true,
      "si_vence": "rechazar",
      "vence_en_segundos": null
    },
    {
      "id": "dec-0008",
      "creada": "2026-11-11T14:58:40+00:00",
      "estado": "pendiente",
      "origen": {"agente": "lider-ai-engineering", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "aprobacion-final", "repositorio": "repo-ejemplo"},
      "categoria": "aprobacion",
      "titulo": "¿Aplicamos los cambios a la rama del repositorio?",
      "contexto": "Los dos revisores aprobaron en la primera vuelta. Antes: 41.200 tokens por tarea. Después: 29.800 (−28 %). 12 de 12 pruebas en verde. Los cambios quedan en la rama claude/repo-ejemplo; nada se une a main solo.",
      "tipo": "si-no",
      "bloquea": true,
      "si_vence": "rechazar",
      "vence_en_segundos": null
    },
    {
      "id": "dec-0009",
      "creada": "2026-11-11T14:59:05+00:00",
      "estado": "pendiente",
      "origen": {"agente": "ingeniero-herramientas-mcp", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "construccion", "repositorio": "repo-ejemplo"},
      "categoria": "solicitud-herramienta",
      "titulo": "Una herramienta que no tiene permitida",
      "contexto": "Para medir cuántos tokens gasta el repositorio necesitaba ejecutar su script de medición, y ese comando no está en su lista. Quedó sin hacer la parte de medir la línea base.",
      "tipo": "una",
      "opciones": [
        {"id": "permitir-esta-corrida", "titulo": "Permitirlo solo en esta corrida", "efecto": "Retoma solo la parte que quedó sin hacer. El permiso no se guarda."},
        {"id": "seguir-sin-ella", "titulo": "No, seguir sin esa herramienta", "efecto": "La línea base se mide de otra forma o queda como pendiente.", "recomendada": true}
      ],
      "bloquea": false,
      "si_vence": "dejar-sin-hacer",
      "vence_en_segundos": 86400
    },
    {
      "id": "dec-0010",
      "creada": "2026-11-11T15:00:00+00:00",
      "estado": "pendiente",
      "origen": {"agente": "analista-ia", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "escaneo", "repositorio": "repo-ejemplo"},
      "categoria": "pregunta",
      "titulo": "¿Qué es una «tarea completada» en este repositorio?",
      "contexto": "Para medir tokens por tarea necesito saber qué cuenta como una tarea terminada (por ejemplo, una conversación resuelta o un documento procesado).",
      "tipo": "texto",
      "permite_otra": false,
      "bloquea": true,
      "si_vence": "rechazar",
      "vence_en_segundos": null
    }
  ],
  "avisos": [
    {"id": "avi-0021", "ts": "2026-11-11T14:50:00+00:00", "nivel": "info", "de": "analista-ia", "piso": "ai-engineering", "texto": "Terminé de revisar el repositorio: encontré 14 llamadas al modelo."},
    {"id": "avi-0022", "ts": "2026-11-11T14:58:00+00:00", "nivel": "exito", "de": "evaluador-ia", "piso": "ai-engineering", "texto": "Línea base medida: 41.200 tokens por tarea."},
    {"id": "avi-0023", "ts": "2026-11-11T14:59:10+00:00", "nivel": "alerta", "de": "motor", "piso": "ai-engineering", "texto": "Un paso quedó sin hacer por falta de una herramienta.", "decision": "dec-0009"}
  ],
  "historial": [
    {
      "id": "dec-0006",
      "creada": "2026-11-11T14:40:00+00:00",
      "estado": "respondida",
      "origen": {"agente": "lider-ai-engineering", "piso": "ai-engineering", "corrida": "2026-11-11-0003", "paso": "responder-preguntas", "repositorio": "repo-ejemplo"},
      "categoria": "aprobacion",
      "titulo": "¿Empezamos con el plan propuesto?",
      "contexto": "Plan de 6 pasos, tope estimado de 720.000 tokens.",
      "tipo": "si-no",
      "bloquea": true,
      "si_vence": "rechazar",
      "vence_en_segundos": null,
      "respuesta": {"decision": "dec-0006", "opciones": ["si"], "texto": null, "desde": "oficina", "piso": "ai-engineering", "respondida": "2026-11-11T14:41:30+00:00"}
    }
  ]
}

```
~~~~
