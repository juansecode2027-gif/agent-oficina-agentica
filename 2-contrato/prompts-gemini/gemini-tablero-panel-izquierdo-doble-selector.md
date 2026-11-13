# Prompt para Gemini: panel izquierdo del Tablero con «Doble selector»

> Redactado por Claude el 2026-11-11. Juanse eligió el diseño B «Doble selector» (maqueta https://claude.ai/artifact/H7dpSsYRsJp2rhY8xa5Pnz, privada: Gemini no la abre, por eso se describe todo) y pidió adaptarlo a la identidad del Tablero actual (`?concept=oficina-ai#ai-engineering/resumen`). Numeración acordada: La fábrica 1 Agentes · 2 Arnés · 3 LLM · 4 LLMOps · 5 Evals · 6 Rúbricas; cada repositorio 1 Agentes · 2 Arnés · 3 LLM · 4 LLMOps · 5 Evals · 6 Cambios.

## Prompt

~~~~markdown
# Tablero · panel izquierdo nuevo: «Doble selector» numerado

## Contexto
El panel izquierdo del Tablero (`src/offices/tablero/`, `TableroAgentesOverlay.js` y `tablero_styles.js`) hoy apila: perfil «DevMinus · Online», buscador «Buscar piso…», el botón «Proyecto · Dos puertas», «Toda la oficina», la lista de 8 pisos y, debajo del piso activo, sus 6 temas. Funciona, pero no deja ver que el proyecto tiene **dos objetivos** y obliga a bajar mucho. Lo vas a rediseñar con el patrón **«Doble selector»**: un interruptor grande de los dos objetivos arriba, una sola lista numerada con riel de pasos y los pisos en una cuadrícula compacta. **Con la identidad visual del Tablero actual**, sin inventar colores ni fuentes.

No toques la oficina 3D, el contenido de las vistas (Resumen, gráficas, tablas), el widget de la Bandeja ni `2-contrato/`. Las rutas existentes (`#toda-la-oficina`, `#<piso>/<tema>`, `#proyecto/...`) siguen funcionando igual.

## Paso 1: antes de editar
1. Haz un commit del estado actual.
2. Dime cómo está armado hoy el panel (`#tb-sidebar`, `.tb-sidebar-profile`, `#tb-search-input`, `#tb-btn-proyecto`, `#tb-btn-overview`, `#tb-binder-list`, `.tb-sidebar-footer`), cómo se pliega en pantallas chicas (`#tb-open-menu`) y de dónde salen los pisos y sus colores (`BASELINE_DEPARTMENTS` y `TABLERO_TOPICS` en `tablero_data.js`).
3. Propón cómo lo reemplazas sin romper rutas ni el botón de abrir y cerrar el menú.
4. Espera mi confirmación.

## Identidad visual (la del Tablero, no la de la maqueta)
- **Poppins** en todo el panel, con las variables `--tb-*` de `tablero_styles.js`: fondo del panel `#0B1526`, tarjetas `#131F36`, tarjeta activa `#162540`, bordes `#1F2F4D` y `#26385B`, texto `#EEF2F7`, apagado `#8FA3C4`, tenue `#677A9B`.
- **Activo igual que hoy:** el elemento activo se **rellena** con su color y el texto va en blanco, como hoy la píldora azul de «AI Engineering». Radios de 8 px en filas y tarjetas, 5 px en controles pequeños.
- **Color de cada objetivo** (el mismo del Tablero «Dos puertas»): 1 · La fábrica en azul cielo `#42A9F2`; 2 · Los repositorios en violeta `#7C5CF2`.
- **Colores de los pisos:** los que ya tiene cada piso en `BASELINE_DEPARTMENTS` (Recepción `#FFB020`, Frontend `#15B2D3`, Backend `#42A9F2`, Datos `#22C55E`, AI Engineering `#7C5CF2`, Marketing digital `#E03A5C`, DevOps y LLMOps `#8FA3C4`, Costos `#E06BA2`). Léelos de los datos; no los copies a mano.
- Verde, ámbar y rojo solo para estados. Texto mínimo de 12 px; títulos de fila 14 px semibold, subtítulos 11.5 px apagados.

## Estructura del panel (de arriba abajo)
1. **Perfil** «DM · DevMinus · Online» como hoy. Al hacer clic lleva a `#proyecto` (la portada de las dos puertas). A la derecha, un botón pequeño **««»** para plegar el panel (ver «Plegado»).
2. **Buscador** «Buscar sección, repo o piso…» (tecla `/`): filtra a la vez las secciones de la lista, los repositorios y los pisos; lo que no coincide se atenúa. Esc limpia.
3. **Interruptor de los dos objetivos:** dos botones grandes lado a lado dentro de una caja con borde, cada uno con su número grande arriba y su nombre abajo: **«1 · La fábrica»** y **«2 · Repositorios»**. El activo se rellena con su color (azul cielo o violeta). Reemplaza al botón «Proyecto · Dos puertas». Al tocarlo navega a `#proyecto/fabrica` o `#proyecto/repos`.
4. **Tarjeta de contexto**, debajo del interruptor:
   - En **1 · La fábrica**: «AI Engineering» y una línea apagada «Arquitectura de agentes · tokens y procesos».
   - En **2 · Repositorios**: un **selector de repositorio** con los repos de `repositorios[]` de `paneles-proyecto` y, debajo, su enfoque y su estado («Tokens y procesos · Trabajando»). Si no hay repositorios: «Todavía no hay repositorios» y un enlace «Ver tablero» a `#proyecto/repos`.
   - En un **piso** (por ejemplo `#backend-apis/resumen`): el nombre del piso con su punto de color.
5. **Lista con riel de pasos** (lo central del diseño): una línea vertical fina a la izquierda que une círculos numerados.
   - Primera fila **«Resumen»** con subtítulo «Portada» y un círculo punteado sin número (es la portada: `#proyecto/fabrica` o `#proyecto/repos/<id>`).
   - En **1 · La fábrica**: **1 Agentes** («El equipo y su ficha», contador con `agentes_total`), **2 Arnés** («Loops, permisos y topes»), **3 LLM** («Modelos y costo»), **4 LLMOps** («Tokens, tiempo y trazas»), **5 Evals** («RAG y mediciones»), **6 Rúbricas** («Con qué se califica», contador con la cantidad de rúbricas). Rutas `#proyecto/fabrica/<agentes|arnes|llm|llmops|evals|rubricas>`.
   - En **2 · Repositorios**, con el repo elegido: **1 Agentes** («Lo que el repo ya tiene»), **2 Arnés** («Caché, contexto y topes»), **3 LLM** («Modelos que usa»), **4 LLMOps** («Tokens y pasos, antes y después»), **5 Evals** («Pruebas y calidad»), **6 Cambios** («Rama y aprobación»). Rutas `#proyecto/repos/<id>/<pestaña>`.
   - En un **piso**: sus 6 temas de siempre (Resumen, Agentes, Proceso, Loops, Arnés, Modelos) en el mismo riel, pero **con puntos en lugar de números**: la numeración queda reservada a los dos objetivos para que «3» siempre signifique lo mismo.
   - Fila activa: fondo `#162540` y su círculo relleno con el color del objetivo (o del piso). Los contadores van en una píldora pequeña a la derecha.
6. **Pisos de la oficina · 8** en una **cuadrícula de 4 × 2** fichas cuadradas con las iniciales del piso (RE, FR, BA, DA, AI, MK, DO, CO) y un punto de su color en la esquina; al pasar el ratón, el nombre completo. La ficha del piso activo lleva borde de su color. Al tocarla navega a `#<piso>/resumen`. En el rótulo de la cuadrícula, a la derecha, el enlace **«Toda la oficina»** (`#toda-la-oficina`). La ficha **AI** lleva una nota al pasar el ratón: «Es 1 · La fábrica».
7. **Botón «Bandeja de decisiones»** con la insignia de pendientes (de la fuente de datos del widget); abre la Bandeja.
8. Pie «DevMinus · Panel de agentes © 2026» como hoy.

## Plegado
- El botón «««» (o la tecla `[`) pliega el panel a un **riel de 76 px**: quedan el avatar, los números 1 y 2 del interruptor uno debajo del otro, los círculos numerados del riel y el ícono de la Bandeja con su insignia. Cada elemento muestra su nombre en un tooltip. Se recuerda el estado en `localStorage` (con try/catch).
- En pantallas de menos de 1100 px arranca plegado; en celular sigue siendo el menú que se abre con `#tb-open-menu`.

## Datos y reglas
1. Los nombres de pisos, colores, repos y contadores salen de los datos (`BASELINE_DEPARTMENTS`, `TABLERO_TOPICS`, `PanelesProyectoDataSource` y la fuente del widget); nada quemado. Si un contador no tiene dato, no se muestra.
2. **Rúbricas** (fábrica, sección 6) es una ruta nueva: `#proyecto/fabrica/rubricas`. Mientras no exista su vista completa, muestra la lista que ya viene en `fabrica.evals.rubricas` (id, criterios, versión, estado y revisor) con el estado vacío «El catálogo de criterios por enfoque llega en la próxima versión».
3. **Teclado:** `1` a `6` saltan a la sección de ese número dentro del objetivo activo; `/` busca; `[` pliega. Foco visible y navegación con Tab en orden.
4. Todo texto de datos con `textContent`. Contraste AA. Animaciones suaves que se apagan con `prefers-reduced-motion`.

## Al terminar
Dime qué archivos cambiaste, confirma que siguen funcionando `#toda-la-oficina`, los 8 pisos con sus 6 temas y todas las rutas `#proyecto/...`, y entrégame una captura del panel en cada caso: La fábrica, un repositorio, un piso y el panel plegado.
~~~~
