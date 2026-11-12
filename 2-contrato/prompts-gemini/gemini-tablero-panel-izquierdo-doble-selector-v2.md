# Prompt para Gemini: panel izquierdo del Tablero «Doble selector» (v2, con la Bandeja ya construida)

> Redactado por Claude el 2026-11-11. Reemplaza a `gemini-tablero-panel-izquierdo-doble-selector.md`: mismo diseño B «Doble selector» (maqueta https://claude.ai/artifact/H7dpSsYRsJp2rhY8xa5Pnz), adaptado a la identidad del Tablero tal como se ve hoy (`?concept=concept4#ai-engineering/resumen`) y con más detalle de experiencia. **La Bandeja de decisiones ya existe** (`DecisionesBandejaWidget.js`, commit 3f08e11): este prompt no la rehace, solo la conecta desde el panel.

## Prompt

~~~~markdown
# Tablero · panel izquierdo «Doble selector» numerado (v2)

## Contexto
El panel izquierdo del Tablero (`src/offices/tablero/TableroAgentesOverlay.js` y `tablero_styles.js`) hoy apila: perfil «DevMinus · Online», buscador «Buscar piso…», el botón «Proyecto · Dos puertas», «Toda la oficina», la lista «Pisos · 8» con «Ver todos» y, debajo del piso activo (hoy AI Engineering, en píldora azul rellena), sus 6 temas: Resumen, Agentes, Proceso, Loops, Arnés, Modelos. Funciona, pero no deja ver que el proyecto tiene **dos objetivos** y obliga a bajar mucho. Lo vas a rediseñar con el patrón **«Doble selector»**: un interruptor grande de los dos objetivos arriba, una sola lista numerada con riel de pasos y los pisos en una cuadrícula compacta.

**La Bandeja de decisiones ya está construida** (`DecisionesBandejaWidget.js`, hoja azul hielo, pestaña «Bandeja» abajo a la derecha). **No la rehagas ni la cambies**: el panel solo la abre y muestra su mismo contador.

No toques la oficina 3D, el contenido de las vistas (tarjetas de cifras, gráficas, tablas), los tres botones flotantes del borde derecho, la Bandeja ni `2-contrato/`. Las rutas existentes (`#toda-la-oficina`, `#<piso>/<tema>`, `#proyecto/...`) siguen funcionando igual.

## Paso 1: antes de editar
1. Haz un commit del estado actual.
2. Dime cómo está armado hoy el panel (`#tb-sidebar`, `.tb-sidebar-profile`, `#tb-search-input`, `#tb-btn-proyecto`, `#tb-btn-overview`, `#tb-binder-list`, `.tb-sidebar-footer`), cómo se pliega en pantallas chicas (`#tb-open-menu`), de dónde salen los pisos y sus colores (`BASELINE_DEPARTMENTS` y `TABLERO_TOPICS` en `tablero_data.js`) y cómo se abre hoy la Bandeja (`DecisionesBandejaWidget`: `setViewState`, `setScope`).
3. Propón cómo lo reemplazas sin romper rutas, el botón de abrir y cerrar el menú ni la Bandeja.
4. Espera mi confirmación.

## Identidad visual: la del Tablero de hoy
- **Poppins** en todo el panel, con las variables `--tb-*` de `tablero_styles.js`: fondo del panel `#0B1526`, tarjetas `#131F36`, tarjeta activa `#162540`, bordes `#1F2F4D` y `#26385B`, texto `#EEF2F7`, apagado `#8FA3C4`, tenue `#677A9B`.
- **El activo se rellena** con su color y lleva el texto en blanco, igual que hoy la píldora azul de «AI Engineering». Radios de 8 px en filas y tarjetas, 5 px en controles pequeños.
- **Un solo relleno a la vez.** La landing ya es muy colorida (tarjetas roja, ámbar, azul y violeta): el panel debe ser tranquilo. Solo el elemento activo va relleno; el resto, con borde o con fondo apenas distinto.
- **Color de cada objetivo:** 1 · La fábrica en azul cielo `#42A9F2`; 2 · Los repositorios en violeta `#7C5CF2`.
- **Colores de los pisos:** los de `BASELINE_DEPARTMENTS` (Recepción `#FFB020`, Frontend `#15B2D3`, Backend `#42A9F2`, Datos `#22C55E`, AI Engineering `#7C5CF2`, Marketing digital `#E03A5C`, DevOps y LLMOps `#8FA3C4`, Costos `#E06BA2`). Léelos de los datos; no los copies a mano.
- Verde, ámbar y rojo solo para estados. Texto mínimo de 12 px; título de fila 14 px semibold, subtítulo 11.5 px apagado.

## Estructura del panel (de arriba abajo)
1. **Perfil** «DM · DevMinus · Online» como hoy. Al hacer clic lleva a `#proyecto` (la portada de las dos puertas). A la derecha, un botón pequeño **««»** para plegar el panel.
2. **Buscador** «Buscar sección, repo o piso…» (tecla `/`), ver «Búsqueda».
3. **Interruptor de los dos objetivos:** dos botones grandes lado a lado dentro de una caja con borde, cada uno con su número grande arriba y su nombre abajo: **«1 · La fábrica»** y **«2 · Repositorios»**. El activo se rellena con su color. Reemplaza al botón «Proyecto · Dos puertas». Navega a `#proyecto/fabrica` o `#proyecto/repos`.
4. **Tarjeta de contexto** debajo del interruptor:
   - En **1 · La fábrica**: «AI Engineering» y una línea apagada «Arquitectura de agentes · tokens y procesos».
   - En **2 · Repositorios**: un **selector de repositorio** con los repos de `repositorios[]` de `paneles-proyecto`, cada uno con un punto de estado; debajo, su enfoque y su estado («Tokens y procesos · Trabajando»). Sin repositorios: «Todavía no hay repositorios» y el enlace «Ver tablero» (`#proyecto/repos`).
   - En un **piso** (por ejemplo `#backend-apis/resumen`): el nombre del piso con su punto de color.
5. **Lista con riel de pasos:** una línea vertical fina a la izquierda que une círculos numerados.
   - Primera fila **«Resumen»** con subtítulo «Portada» y un círculo punteado sin número.
   - En **1 · La fábrica**: **1 Agentes** («El equipo y su ficha», contador con `agentes_total`), **2 Arnés** («Loops, permisos y topes»), **3 LLM** («Modelos y costo»), **4 LLMOps** («Tokens, tiempo y trazas»), **5 Evals** («RAG, mediciones y experimentos»), **6 Rúbricas** («Con qué se califica», contador con la cantidad de rúbricas). Rutas `#proyecto/fabrica/<agentes|arnes|llm|llmops|evals|rubricas>`.
   - En **2 · Repositorios**, con el repo elegido: **1 Agentes** («Lo que el repo ya tiene»), **2 Arnés** («Caché, contexto y topes»), **3 LLM** («Modelos que usa»), **4 LLMOps** («Tokens y pasos, antes y después»), **5 Evals** («Pruebas y calidad»), **6 Cambios** («Rama y aprobación»). Rutas `#proyecto/repos/<id>/<pestaña>`.
   - En un **piso**: sus 6 temas de siempre (Resumen, Agentes, Proceso, Loops, Arnés, Modelos) en el mismo riel, pero **con puntos en lugar de números**: la numeración queda reservada a los dos objetivos, para que «3» siempre signifique LLM.
   - Fila activa: fondo `#162540` y su círculo relleno con el color del objetivo (o del piso). Los contadores van en una píldora pequeña a la derecha; si no hay dato, no se muestra.
6. **Pisos de la oficina · 8** en una **cuadrícula de 4 × 2** fichas cuadradas con las iniciales (RE, FR, BA, DA, AI, MK, DO, CO) y un punto de su color en la esquina. La ficha del piso activo lleva borde de su color. Navega a `#<piso>/resumen`. En el rótulo, a la derecha, el enlace **«Toda la oficina»** (`#toda-la-oficina`). La ficha **AI** muestra al pasar el ratón: «AI Engineering · es 1 · La fábrica».
7. **Botón «Bandeja de decisiones»** con la misma insignia de pendientes que la pestaña de la Bandeja y un punto ámbar si alguna detiene el trabajo. Al tocarlo llama a la Bandeja existente (`setViewState('desplegado')`) con el alcance del piso o del objetivo actual (`setScope`). No crea otra Bandeja.
8. Pie «DevMinus · Panel de agentes © 2026» como hoy.

## Detalles de experiencia
1. **Zonas fijas y zona que se desplaza.** Arriba quedan fijos el perfil, el buscador y el interruptor; abajo, fijos la cuadrícula de pisos y el botón de la Bandeja. Solo la lista del riel se desplaza, con una sombra tenue arriba y abajo cuando hay más contenido.
2. **El panel sigue a la ruta.** Si cambias la dirección a mano, con Atrás del navegador o desde la oficina 3D, el interruptor, la tarjeta de contexto, la fila activa y la ficha del piso se actualizan solos. Lo mismo cuando cambian los datos (un repositorio nuevo, otro contador).
3. **Migas coherentes.** La miga de arriba del contenido usa los mismos nombres y números del panel: «1 · La fábrica › 3 · LLM», «2 · Repositorios › repo-x › 6 · Cambios», «Backend › Loops».
4. **Búsqueda útil.** Los resultados aparecen en una lista bajo el buscador, agrupados en «Secciones», «Repositorios» y «Pisos», con la parte que coincide resaltada. Flechas ↑ ↓ para moverse, Enter para ir, Esc para limpiar. Sin resultados: «Nada coincide con “…”».
5. **Tooltips con atajo.** Al pasar el ratón por una fila numerada: su nombre y su tecla («3 · LLM — tecla 3»). En el panel plegado, todos los elementos muestran su tooltip.
6. **Transiciones suaves de 150 ms** al cambiar de objetivo o de fila; el círculo activo se llena con una animación corta. Todo se apaga con `prefers-reduced-motion`.
7. **Estados vacíos y de carga.** Mientras cargan los datos, la lista muestra filas esqueleto; si falla la carga de un contador, la fila se ve igual pero sin contador, nunca con «undefined» ni «NaN».
8. **Recordar sin molestar.** Se recuerdan en `localStorage` (con try/catch) el objetivo y el repositorio elegidos y si el panel estaba plegado. La ruta siempre manda sobre lo recordado.
9. **Accesibilidad.** El panel es un `nav` con nombre; el interruptor es un grupo de dos botones con `aria-pressed`; la fila activa lleva `aria-current="page"`; el orden con Tab es el visual; foco visible de 2 px en azul cielo.

## Plegado
- El botón «««» o la tecla `[` pliegan el panel a un **riel de 76 px**: quedan el avatar, los números 1 y 2 del interruptor uno debajo del otro, los círculos numerados del riel y el ícono de la Bandeja con su insignia. Clic en un número navega igual que en el panel abierto.
- En pantallas de menos de 1100 px arranca plegado; en celular sigue siendo el menú que se abre con `#tb-open-menu`.
- Al plegar o desplegar, el contenido de la derecha se reacomoda sin saltos y la Bandeja no se mueve de su esquina.

## Datos y reglas
1. Los nombres de pisos, colores, repos y contadores salen de los datos (`BASELINE_DEPARTMENTS`, `TABLERO_TOPICS`, `PanelesProyectoDataSource` y `DecisionesDataSource`); nada quemado.
2. **Rúbricas** (fábrica, sección 6) es una ruta nueva, `#proyecto/fabrica/rubricas`. Mientras no exista su vista completa, muestra la lista de `fabrica.evals.rubricas` (id, criterios, versión, estado y revisor) con el estado vacío «El catálogo de criterios por enfoque llega en la próxima versión».
3. **Teclado:** `1` a `6` saltan a la sección de ese número dentro del objetivo activo (no cuando el foco está en un campo de texto); `/` busca; `[` pliega.
4. Todo texto de datos con `textContent`. Contraste AA.

## Al terminar
Dime qué archivos cambiaste y confirma que siguen funcionando `#toda-la-oficina`, los 8 pisos con sus 6 temas, todas las rutas `#proyecto/...` y la Bandeja como estaba. Entrégame capturas del panel en La fábrica, en un repositorio, en un piso, con una búsqueda abierta y plegado.
~~~~
