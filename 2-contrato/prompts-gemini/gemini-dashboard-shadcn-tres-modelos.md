# Prompt para Gemini: dashboard estilo shadcn, tres modelos para elegir

> Redactado por Claude el 2026-11-12 a pedido de Juanse. Referencia: la demo pública https://shadcn-dashboard.kiranism.dev/dashboard/overview y su código abierto https://github.com/Kiranism/next-shadcn-dashboard-starter. La parte de la barra lateral, la barra superior y la página Overview sale de una captura de la demo que tomó Juanse (modo oscuro, tema «Astro Vista»); el resto lo debe verificar Gemini en la demo. Teoría de base: `Documentación/Frontend/pensum-frontend_v1.1_2026-11-12.md` (fases 2 y 4 y el checklist de la sección 10).
> Fase 1: replicar el dashboard tal cual, con sus temas. Fase 2 (otro prompt): cambiar nombres y datos al proyecto, empezando por AI Engineering; más adelante, la Bandeja de decisiones irá dentro de la página de chat.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta la captura del Overview y, si puedes, capturas de las demás páginas (Product, Kanban, Chat, AI Chat, Users, Forms) en claro y en oscuro.
2. **En la captura aparece tu nombre y tu correo** abajo a la izquierda (el menú de usuario de la demo). Si no quieres compartirlos con Gemini, recórtalos antes. El prompt le pide usar un usuario de ejemplo.
3. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Dashboard estilo shadcn · tres modelos para elegir uno

## Qué te pido
Vas a replicar el dashboard de esta demo pública: **https://shadcn-dashboard.kiranism.dev/dashboard/overview** (código abierto en **https://github.com/Kiranism/next-shadcn-dashboard-starter**). A Juanse le gustan sus espacios, su estructura, sus colores, su branding y su organización. Te adjunto una captura del Overview en modo oscuro con el tema «Astro Vista»: **es la referencia visual exacta**.

Construye **tres modelos** del mismo dashboard. Los tres tienen **exactamente la misma estructura, las mismas páginas y el mismo orden**; cambian solo en su sistema visual (variante de barra lateral, densidad y tema de color). Juanse va a escoger uno para alojar ahí la información del departamento AI Engineering y, después, del resto del proyecto.

**Esta es la fase 1: replicarlo tal cual, con sus mismos temas, textos y datos de ejemplo.** No cambies nombres al proyecto todavía, no conectes datos del proyecto y no pongas la Bandeja de decisiones en el chat: eso es la fase 2, con otro prompt.

La meta es la **más alta calidad visual**, que todo se sienta **fluido** y que la experiencia sea la mejor posible. La teoría de referencia es el pensum de Frontend del proyecto: `Documentación/Frontend/pensum-frontend_v1.1_2026-11-12.md` (fases 2 y 4 y el checklist de la sección 10).

## Paso 1: antes de construir
1. Haz un commit del estado actual.
2. **Inventario de la demo.** Ábrela (y el repositorio) y entrégame una tabla con cada ruta, sus bloques en orden y lo que no aparece en esta descripción. Revisa sobre todo las páginas que no salen en la captura: Workspaces, Product, Users, Kanban, Chat, AI Chat, los cuatro formularios, React Query, Icons y Pro. **Manda la demo.**
3. **Lista exacta de temas.** El selector de temas de la demo tiene temas con nombre (en la captura está activo «Astro Vista»). Dame la lista completa con sus nombres y si cada uno trae su propia tipografía.
4. **Propón dónde y con qué.** Mi recomendación: una app aparte dentro de tu zona, `1-gemini/visual/dashboard/`, con **Vite + React + TypeScript + Tailwind CSS v4 + shadcn/ui** (Radix y lucide), porque es el stack de la demo y el que recomienda el pensum; sin Next.js, porque no hace falta servidor. Dime versiones exactas y cómo convive con la app 3D actual (`1-gemini/visual/app`, que usa Vite sin framework).
5. Espera mi confirmación.

## Lo que se ve en la captura (replícalo igual)

### Barra lateral (de arriba abajo)
1. **Selector de organización:** cuadro naranja con un «+», el texto «Create organization» y debajo «Get started», con flechas arriba y abajo a la derecha.
2. **Grupo «Overview»:** Dashboard (activo: píldora rellena de azul con texto claro), Workspaces, Product, Users, Kanban, Chat y AI Chat, cada uno con su ícono de línea.
3. **Grupo «Elements»:** Forms, desplegado con una flecha, con cuatro hijos sangrados (Basic Form, Multi-Step Form, Sheet & Dialog, Advanced Patterns); después React Query, Icons y Pro (con flecha a la derecha, se despliega).
4. **Menú de usuario abajo:** avatar redondo, nombre y correo cortado con «…», y flechas para abrir el menú. **Usa un usuario de ejemplo**, nunca datos de una persona real.
5. La barra se pliega a íconos y tiene su propia barra de desplazamiento fina.

### Barra superior (de izquierda a derecha)
1. Botón para plegar la barra lateral y, separadas por una línea fina, las **migas de pan** «Dashboard / Overview».
2. A la derecha: un ícono de enlace al repositorio, el **buscador** «Search…» con su insignia **⌘ K**, un **botón cuadrado azul** para cambiar entre claro y oscuro, el **selector de tema** (ícono de paleta, el nombre del tema activo, una insignia «T T» y flechas arriba y abajo) y la **campana de notificaciones** con un contador rojo («3»).

### Página Overview
1. **Saludo:** «Hi, Welcome back 👋» en título grande.
2. **Cuatro tarjetas de indicadores** en una fila. Cada tarjeta tiene dos partes separadas por una línea fina:
   - Arriba: la etiqueta en gris (por ejemplo «Total Revenue»), la cifra grande («$1,250.00») y, en la esquina, una insignia con borde y flecha («↗ +12.5%»).
   - Abajo: una frase en negrita con su flecha («Trending up this month ↗») y una frase en gris («Visitors for the last 6 months»).
   - Las cuatro: Total Revenue $1,250.00 (+12.5%), New Customers 1,234 (−20%, flecha hacia abajo), Active Accounts 45,678 (+12.5%) y Growth Rate 4.5% (+4.5%), con sus frases de la captura.
3. **Fila de abajo, en dos columnas desiguales:**
   - Izquierda, más ancha (unos dos tercios): **«Dotted Area Chart»** con una insignia («↗ −5.2%»), el subtítulo «Showing total visitors for the last 6 months» y un **gráfico de área con relleno punteado** de dos series (Desktop en azul grisáceo y Mobile en naranja), curvas suaves, sin ejes pesados, y un **tooltip** oscuro con el mes y los dos valores con su color.
   - Derecha: **«Recent Sales»** con «You made 265 sales this month.» y una lista de personas con avatar redondo, nombre, correo en gris y el monto a la derecha en negrita («+$1,999.00»).
4. Lo que haya más abajo en la demo (otros gráficos), en su orden.

### Sistema visual que se ve
- **Modo oscuro de neutros casi negros:** el fondo de la página un tono más oscuro que las tarjetas; tarjetas con borde fino, esquinas redondeadas medianas y sin sombras fuertes.
- **Acento azul** para lo activo (la opción del menú y el botón de modo) y **naranja** como segundo color (el selector de organización y la segunda serie del gráfico).
- **Mucho aire:** márgenes y espacios generosos y parejos entre tarjetas; jerarquía clara entre cifra, etiqueta y frase.
- Tipografía, tamaños, radios y espaciados: **mídelos en la demo** y úsalos como tokens.

### Las demás páginas
Workspaces, Product (tabla con búsqueda, filtros, orden, paginación y formulario), Users, Kanban (columnas con tareas que se arrastran), Chat, AI Chat, los cuatro formularios, React Query, Icons, Pro, el inicio de sesión y el registro: **iguales a la demo**. La autenticación es **solo la interfaz**, sin Clerk ni ningún servicio externo ni claves: un clic en «entrar» lleva al dashboard. En Chat, más adelante irá la Bandeja de decisiones del proyecto; por ahora replícalo tal cual.

## Los tres modelos
Misma estructura, mismas páginas, mismos datos. Cada modelo se abre en su propia ruta (`/modelo-1`, `/modelo-2`, `/modelo-3`) y conserva el selector de temas completo y el modo claro u oscuro; lo que cambia es **su punto de partida**:

| Modelo | Barra lateral | Densidad | Tema inicial | Idea |
|---|---|---|---|---|
| **1 · Fiel** | Como la captura | Normal | «Astro Vista», oscuro | Una copia exacta de la demo |
| **2 · Flotante** | Variante flotante (separada del borde, con sombra suave) y el contenido como una tarjeta | Compacta | Otro tema claro de la lista de la demo | Más aire alrededor y más información por pantalla |
| **3 · Mono** | A todo lo alto, pegada al borde, con secciones más marcadas | Compacta | El tema más sobrio de la lista (mono o neutro) | Técnico y sereno, pensado para tablas y datos |

Agrega una **portada `/`** con tres tarjetas, una por modelo, cada una con su miniatura, su nombre y un botón «Abrir». Dentro de cualquier modelo, un control pequeño fuera del dashboard (o el atajo `Alt+1`, `Alt+2`, `Alt+3`) cambia de modelo **conservando la misma página**, para compararlos rápido.

## Calidad visual (no negociable)
Aplica el checklist de la sección 10 del pensum:
1. Una sola escala de espaciado (múltiplos de 4) y la retícula de la demo; nada de valores sueltos.
2. Tres niveles de texto, máximo dos familias tipográficas, contraste AA medido con herramienta.
3. Un color de acento por tema, reservado para lo activo y la acción principal; neutros con un leve tinte.
4. Dos o tres radios y dos o tres sombras, siempre los mismos, como tokens del tema.
5. Todos los estados de cada componente: normal, hover, foco, activo, deshabilitado, cargando, vacío y error.
6. Una sola familia de íconos (lucide), mismo trazo y tamaño.
7. Pruébalo con datos extremos: nombres largos, cifras grandes y listas vacías.

## Fluidez y experiencia
1. **Nada salta:** el espacio de lo que carga después está reservado; carga con esqueletos con la forma de cada tarjeta, nunca pantallas en blanco.
2. **Transiciones cortas** (150 a 250 ms) con la misma curva en todo: cambio de página, plegado de la barra, apertura de Forms y de Pro, menús y tooltips. Todo se apaga con `prefers-reduced-motion`.
3. **Gráficos vivos pero tranquilos:** el área entra dibujándose una vez, el tooltip sigue al cursor sin parpadear y las cifras de las tarjetas cuentan hacia su valor al cargar.
4. **Kanban fluido:** arrastre a 60 cuadros por segundo, con vista previa de dónde cae, reordenamiento animado y la misma acción posible con teclado.
5. **Rápido:** cada página se carga por separado, se precarga al pasar el cursor por su enlace, y los gráficos y las tablas no bloquean la primera pintura.
6. **Paleta de comandos (⌘K)** que navega a cualquier página y cambia tema y modo.
7. **Teclado completo** y foco visible en todo; la barra lateral, los menús y los diálogos con su manejo de foco correcto.
8. **Responsive:** de 1920 px a 390 px; las cuatro tarjetas pasan a dos y a una columna, la fila de abajo se apila, en celular la barra lateral es un cajón y las tablas se adaptan sin romper la página.
9. Lo que el usuario elige (modelo, tema, modo, barra plegada) se recuerda en `localStorage`, con try/catch.

## Datos
Usa los mismos datos de ejemplo de la demo (cifras, nombres y textos de la captura), guardados en archivos JSON dentro de la app y separados de los componentes, para que en la fase 2 se reemplacen por los del proyecto sin tocar la interfaz. El usuario del menú es de ejemplo. Muestra una etiqueta discreta «datos de ejemplo». Nada de llamadas a servicios externos.

## Lo que NO haces en esta fase
Cambiar textos o nombres al proyecto, conectar `2-contrato/` o los monitores de Claude, poner la Bandeja de decisiones en el chat, tocar la oficina 3D o el Tablero actual.

## Al terminar
1. Dime qué archivos creaste, con qué versiones y cómo se corre.
2. Entrégame capturas de cada página en los tres modelos, en claro y en oscuro, y una del Overview del modelo 1 junto a la captura que te adjunté, para compararlas.
3. Una captura del Kanban arrastrando una tarea.
4. El puntaje de Lighthouse (rendimiento, accesibilidad, buenas prácticas) del Overview en cada modelo.
5. Una lista de lo que no pudiste replicar igual que la demo y por qué.
~~~~
