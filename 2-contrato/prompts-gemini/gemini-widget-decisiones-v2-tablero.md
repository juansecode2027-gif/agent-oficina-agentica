# Prompt para Gemini: widget de decisiones v2 (más estructura, quién pregunta, dentro del Tablero)

> Redactado por Claude el 2026-11-11. Segunda ronda sobre `1-gemini/visual/ui/widget-decisiones-prototipo.html` (propuesta A «Cristal», que a Juanse le gustó). Ahora se ordena mejor, se ve quién pregunta y se lleva al Tablero de la oficina (`?concept=oficina-ai#ai-engineering/resumen`) con su identidad visual. Contrato: `2-contrato/decisiones.md` (borrador v1).

## Antes de pegarlo (para ti, no para Gemini)
1. Si la rama `humano/contrato-widget-decisiones` ya está en `main`, Gemini lee los datos de `2-contrato/datos-ejemplo/decisiones.ejemplo.json`. Si no, usa la constante `DATOS` del prototipo, que es la misma.
2. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Widget de decisiones v2 · Bandeja de la oficina dentro del Tablero

## Contexto
El prototipo `1-gemini/visual/ui/widget-decisiones-prototipo.html` (panel «Bandeja de la oficina») quedó bien y se mantiene la idea. Ahora hay que hacerlo **más organizado y con más estructura**, que se vea **quién está preguntando** (qué agente de qué departamento) y llevarlo a donde va a vivir: el **Tablero de agentes** de la oficina (`?concept=oficina-ai#ai-engineering/resumen`, carpeta `src/offices/tablero/`), con la identidad visual del Tablero. No cambies la oficina 3D ni el resto del Tablero: el widget se suma encima.

## Paso 1: antes de editar
1. Haz un commit del estado actual.
2. Dime cómo está montado el Tablero (`TableroAgentesOverlay.js` y `tablero_styles.js`) y dónde propones montar el widget para que no tape la navegación ni el contenido.
3. Dime de dónde sacarás la identidad de cada agente (propuesta: `src/offices/departments/ai_engineering_data.js`, que ya tiene por agente `name`, `initials`, `color`, `shortRole`, `model`, y el líder en `leader`).
4. Espera mi confirmación.

## Identidad visual: la del Tablero
Reutiliza las variables `--tb-*` de `tablero_styles.js`. Nada de los colores ni fuentes del prototipo.
- Tipografía **Poppins** en todo el widget.
- Fondos `#0B1526` (panel), `#131F36` (tarjetas), `#162540` (tarjeta activa), bordes `#1F2F4D` y `#26385B`; texto `#EEF2F7`, apagado `#8FA3C4`, tenue `#677A9B`; radio de 5 px en controles y 10 px en tarjetas.
- Acento del widget: azul cielo `#42A9F2`. Colores por categoría (solo en la etiqueta y su ícono): rúbrica violeta `#7C5CF2`, aprobación azul cielo `#42A9F2`, solicitud de herramienta cian `#15B2D3`, pregunta crema `#FFF4E0`.
- Verde `#22C55E`, ámbar `#FFB020` y rojo `#E03A5C` solo para estados (respondida, espera tu respuesta, vencida o error).

## Botón de despliegue (tres estados)
1. **Plegado**: una pestaña compacta pegada abajo a la derecha del Tablero: ícono de bandeja, «Bandeja» y la insignia con los pendientes; si alguno bloquea el trabajo, un punto ámbar que late suave.
2. **Desplegado**: el panel lateral derecho (ancho ~420 px, alto completo del Tablero).
3. **Ampliado**: el mismo panel a ~760 px de ancho, con la lista de pendientes a la izquierda y la decisión abierta a la derecha (dos columnas).
En la cabecera, dos botones con ícono y texto accesible: «Ampliar / Reducir» y «Plegar». Se recuerda el último estado en `localStorage` (con try/catch). Tecla Esc pliega.

## Estructura del panel (de arriba abajo)
1. **Cabecera fija**: «Bandeja de la oficina», debajo el alcance («AI Engineering» cuando el Tablero está en un departamento; «Toda la oficina» en la vista general), el resumen de estado en una línea («4 pendientes · 2 detienen el trabajo») y los botones de despliegue.
2. **Pestañas**: Pendientes, Avisos, Historial, con su contador.
3. **Pendientes = una lista ordenada, no un carrusel.** Primero las que detienen el trabajo (`bloquea: true`), luego las demás, de la más antigua a la más nueva. Cada fila: avatar del agente, nombre del agente, departamento en pequeño, título de la decisión en una línea, etiqueta de categoría y, si bloquea, «Detiene el trabajo» en ámbar. Al tocar una fila se abre la decisión (en desplegado reemplaza la lista con un botón «← Pendientes»; en ampliado se abre a la derecha).
4. **La decisión abierta, en cuatro bloques separados por líneas finas y con su rótulo pequeño en mayúsculas:**
   - **QUIÉN PREGUNTA**: avatar grande con las iniciales y el color del agente, nombre completo («Líder · AI Engineering»), su función corta, el departamento como insignia, el modelo (Opus o Sonnet) como insignia pequeña, y una línea con el contexto de la corrida: «Corrida 2026-11-11-0003 · paso Preguntas · repositorio repo-ejemplo-asistente». A la derecha la hora. Se toma de `origen.agente`, `origen.piso`, `origen.corrida`, `origen.paso` y `origen.repositorio`; si el agente no existe en los datos de la oficina, muestra su id con un avatar neutro, nunca un nombre inventado. Debajo, una línea fija: «Te pregunta a ti, Juanse».
   - **QUÉ TE PREGUNTA**: etiqueta de categoría, el título grande y el estado: «Detiene el trabajo hasta que respondas» o «El trabajo sigue mientras decides», y el tiempo que queda si hay `vence_en_segundos`.
   - **POR QUÉ**: el `contexto`, plegado en 3 líneas con «Ver más».
   - **TUS OPCIONES**: las tarjetas de opción como en el prototipo (una o varias, sí o no, texto) en una columna en desplegado y en dos columnas en ampliado. La recomendada lleva la insignia «Recomendada por el agente» y su evidencia como lista corta; **nunca viene marcada**. Al elegir una se despliega «Qué pasa si la eliges». Si `permite_otra`, un campo «Otra respuesta».
5. **Pie fijo** con «Confirmar» (apagado hasta elegir), «Decidir después» y una línea pequeña con lo que se elige («Elegiste: Tokens y procesos»).
6. **Avisos**: línea de tiempo con el avatar y el nombre de quien avisa (el motor tiene su propio ícono), hora y texto; si el aviso trae `decision`, un enlace «Ver la decisión».
7. **Historial**: cada fila con avatar del agente, título, lo que se eligió, desde dónde se respondió (oficina, centro o terminal) y la hora.
8. **Caja para escribir** al final: «Escríbele al líder del piso». Muestra a quién va el mensaje con el avatar del líder («Para: Líder · AI Engineering»).
9. **«Lo que se enviaría al motor»** sale de la vista normal: va en un interruptor pequeño «Modo desarrollador» en el pie de la cabecera, apagado por defecto.

## Reglas que se mantienen
1. Datos del contrato (`decisiones.ejemplo.json` o la constante `DATOS` del prototipo); no inventes campos. Una fuente de datos intercambiable `DecisionesDataSource.js` con versión de ejemplo (`2-contrato/datos-ejemplo/decisiones.ejemplo.json`) y versión real (la que servirá el puente local; mientras no exista, cae al ejemplo y muestra «datos de ejemplo»).
2. Alcance por piso: en `#ai-engineering/...` solo se ven las decisiones de `ai-engineering`; en la vista general, todas.
3. Todo texto de los datos con `textContent`, nunca `innerHTML`. Nada se aprueba solo; no hay temporizadores que respondan.
4. La respuesta y el mensaje mantienen exactamente las formas del contrato (`respuesta` y `mensaje`); en esta etapa la respuesta se simula y se mueve al historial.
5. Teclado completo (flechas entre filas y opciones, Espacio marca, Enter confirma, Esc pliega), foco visible, contraste AA, animaciones suaves que se apagan con `prefers-reduced-motion`. Que funcione de 1280 a 1920 px y no se rompa a 390 px (en angosto, el ampliado no existe).
6. Estados: con pendientes, vacía («No hay nada pendiente. Los agentes siguen trabajando»), enviando, respondida, vencida y error de conexión con «Reintentar».

## Al terminar
Dime qué archivos creaste o cambiaste, cómo se abre (dirección y botón), y confirma que no tocaste la oficina 3D ni el resto del Tablero. Deja el prototipo de `1-gemini/visual/ui/` como estaba.
~~~~
