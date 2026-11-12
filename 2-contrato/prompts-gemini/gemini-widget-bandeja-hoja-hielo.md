# Prompt para Gemini: Bandeja de decisiones «Hoja azul hielo» (se basa en una imagen)

> Redactado por Claude el 2026-11-11. Juanse eligió el concepto «Hoja clara» con el tono **azul hielo** (maqueta https://claude.ai/artifact/MwWbC6i7EriXWKzRYcfEAz, privada: Gemini no la abre). Se pega **con la captura adjunta**, que es la referencia visual exacta. Este prompt **reemplaza la sección de identidad visual** del prompt `gemini-widget-decisiones-v2-tablero.md` (la estructura de decisiones, el contrato y el montaje en el Tablero siguen igual).

## Prompt

~~~~markdown
# Bandeja de decisiones · «Hoja azul hielo» dentro del Tablero

## Qué te adjunto
Una captura de la maqueta aprobada por Juanse. **Es la referencia visual exacta**: reproduce su estructura, sus proporciones, el espaciado y la jerarquía que ves, y construye el widget real en el Tablero (`?concept=oficina-ai#ai-engineering/resumen`, `src/offices/tablero/`). Las diferencias que pido abajo son lo único que cambia respecto a la imagen.

## Contexto
La Bandeja ya existe en el Tablero con fondo oscuro y se confunde con la landing. La idea nueva es **una hoja clara de tono azul hielo** que flota sobre la landing oscura: es más clara que todo lo que la rodea, así se ve como una pieza aparte, pero su color sale de la paleta del Tablero y no es blanco. Mantén el contrato `2-contrato/decisiones.md` y los datos de `decisiones.ejemplo.json`, y no toques la oficina 3D ni el resto del Tablero.

## Paso 1: antes de editar
1. Haz un commit del estado actual.
2. Dime cómo está montada la Bandeja hoy y qué archivos vas a tocar.
3. Dime de dónde sacas la identidad de cada agente (`ai_engineering_data.js`: `name`, `initials`, `color`, `model`) y confirma que corriges el texto repetido «Líder · AI Engineering · AI Engineering» de la versión actual (el departamento sale **una sola vez**, en una línea aparte).
4. Espera mi confirmación.

## Identidad visual: azul hielo
Tipografía **Poppins** en todo el widget. Colores exactos (decláralos como variables CSS del widget):
- **Panel (fondo de la hoja):** azul hielo `#DCE9F7`. **Tarjetas:** `#F5F9FE`. **Pie, franja de mensaje y barra de acciones:** `#CFDFF2`. **Líneas y bordes:** `#C3D5EA`.
- **Texto:** principal `#0E1A2E`, secundario `#3F5373`, apagado `#6B7F9E`. Contraste AA en todo.
- **Acento (botones, pestaña activa, selección):** azul `#1A7FD0` con fondo suave `#D2E5F9`. Sobre el acento, el texto va en blanco.
- **Franja de acento:** 4 px del color del acento pegada al borde izquierdo de la hoja.
- **Separación de la landing:** sombra larga `-28px 0 70px rgba(2,6,16,.6)` y borde izquierdo de 1 px. Nada de blanco puro en ningún fondo.
- **Categorías** (solo etiqueta, punto e ícono): rúbrica violeta `#7C5CF2`, aprobación azul cielo `#42A9F2`, solicitud de herramienta cian `#15B2D3`, pregunta ámbar suave `#E8B04A`. La etiqueta usa un 16 % de su color sobre el fondo de la tarjeta y su texto es el color oscurecido para que se lea.
- **Estados:** «Detiene el trabajo» en ámbar (`#FFF1D1` de fondo, `#8A5A00` de texto); recomendada y respondida en verde (`#DDF5E6` de fondo, `#117A3E` de texto). Rojo solo para error.
- Radios: tarjetas y opciones 12 a 14 px, botones 10 px, píldoras 99 px.

## Estructura (igual que la imagen)
1. **Cabecera:** título «Bandeja de la oficina» (20 px semibold), debajo el alcance con un punto del color del piso («AI Engineering · datos de ejemplo»; la etiqueta de ejemplo es **pequeña y discreta**, no un botón), la línea de estado («4 pendientes» y una píldora ámbar «3 detienen el trabajo») y, a la derecha, dos botones cuadrados con ícono: **Ampliar** y **Plegar** (con texto accesible).
2. **Pestañas con subrayado:** Pendientes, Avisos y Historial, cada una con su contador en una píldora; la activa lleva subrayado de 3 px del acento y el contador relleno.
3. **Lista de pendientes:** tarjetas con avatar redondo de 42 px con las iniciales y el color del agente, nombre del agente en semibold, debajo «departamento · modelo» en pequeño, el título de la decisión en 15 px y, abajo, la etiqueta de categoría, la píldora «Detiene el trabajo» o «El trabajo sigue» y la hora a la derecha. Orden: primero las que detienen el trabajo, luego las demás, de la más antigua a la más nueva.
4. **Decisión abierta**, en tarjetas separadas con su rótulo pequeño en mayúsculas: **Quién pregunta**, **Qué te pregunta**, **Por qué** (plegado a 3 líneas con «Ver más») y **Tus opciones**. La recomendada lleva «★ Recomendada por el agente» y su evidencia; **nunca viene marcada**. Al elegir una, se despliega «Qué pasa si la eliges».
5. **Barra de acciones** fija abajo: a la izquierda lo elegido («Elegiste: Tokens y procesos»), «Decidir después» y «Confirmar» (apagado hasta elegir).
6. **Caja para escribir** al líder: «Para: Líder · AI Engineering», campo y botón «Enviar».
7. **«Modo desarrollador»** como interruptor diminuto al final de la hoja, apagado por defecto: al encenderlo, cada decisión muestra «Lo que se enviaría al motor».

## Qué mejora respecto a la imagen
Estas son las únicas diferencias con la captura:
1. **Una decisión a la vez, sin perderse:** en la decisión abierta, un indicador «Decisión 1 de 4» con botones **‹ anterior / siguiente ›** para pasar entre pendientes sin volver a la lista.
2. **Después de confirmar:** una tarjeta breve de éxito («Respondida: Tokens y procesos») con el botón **«Siguiente decisión»** (la siguiente que detiene el trabajo) y un enlace «Ver en historial». Si no quedan pendientes, el estado vacío amable: «No hay nada pendiente. Los agentes siguen trabajando.»
3. **Filtros rápidos** sobre la lista, en píldoras pequeñas: **Todas**, **Detienen el trabajo** y **Pueden esperar**, cada una con su cantidad.
4. **Íconos de categoría:** un ícono lineal pequeño dentro de cada etiqueta (rúbrica, aprobación, herramienta, pregunta), sin depender solo del color.
5. **Ayuda en las opciones de varias:** una línea «Elige de 1 a 5 · 2 elegidas» sobre las tarjetas; al llegar al máximo, las demás se atenúan con una nota.
6. **Hora relativa:** «hace 8 min» con la hora exacta al pasar el ratón.
7. **Teclado:** `j` y `k` (o flechas) recorren la lista, `Enter` abre, `1` a `9` eligen la opción de ese número, `Ctrl+Enter` confirma, `Esc` vuelve a la lista o pliega. Muestra los atajos en un tooltip pequeño del botón de ayuda «?» en la cabecera.
8. **Plegado con aviso:** al plegar, queda una pestaña «Bandeja» pegada abajo a la derecha con la cantidad de pendientes y un punto ámbar que late suave si alguno detiene el trabajo. Si llega una decisión nueva, la pestaña la anuncia con un breve destello y un `aria-live` polite.
9. **Estados completos:** cargando (tarjetas esqueleto), vacía, enviando (el botón cambia a «Enviando…»), respondida, vencida y **error de conexión** con «Reintentar».
10. **Detalles:** una sombra tenue arriba del pie cuando hay contenido por desplazar, scroll suave, foco visible de 3 px del acento, y los textos largos de título siempre completos (nada cortado con «…» en el título de la decisión abierta).

## Reglas que se mantienen
1. Datos del contrato, sin inventar campos; fuente intercambiable (ejemplo y real) con «datos de ejemplo» discreto.
2. Alcance por piso: en `#ai-engineering/...` solo se ven las decisiones de ese piso; en la vista general, todas.
3. Todo texto de los datos con `textContent`. Nada se aprueba solo; no hay temporizadores que respondan.
4. La respuesta y el mensaje mantienen exactamente las formas del contrato; en esta etapa la respuesta se simula y se mueve al historial.
5. Funciona de 1280 a 1920 px y no se rompe a 390 px (en angosto no existe el modo ampliado). Animaciones suaves que se apagan con `prefers-reduced-motion`.

## Al terminar
Dime qué archivos creaste o cambiaste, cómo se abre, y confirma que no tocaste la oficina 3D ni el resto del Tablero. Entrégame una captura de la hoja con una decisión abierta y otra de la lista, para compararlas con la imagen que te adjunté.
~~~~
