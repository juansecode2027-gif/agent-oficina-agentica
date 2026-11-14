# Prompt para Gemini: el branding de la plantilla (espacios, fondo, estructura) con más color en los datos

> Redactado por Claude el 2026-11-13 a pedido de Juanse. Toma como referencia la plantilla pública de shadcn que ya está dentro del dashboard (las páginas de ejemplo `OverviewPage.tsx` y `UsersPage.tsx`, y su versión publicada, `shadcn-dashboard.kiranism.dev`). Aplica a **todas** las secciones del dashboard: Inicio, Agentes, Loops, Arnés, LLMOps, Evals y Costos.

## Antes de pegarlo (para ti, no para Gemini)
1. Conviene pegarlo **después** del prompt de Agentes como tablero de optimización. Este cambia la forma de todo el dashboard, no los datos.
2. Adjunta las 4 capturas de la plantilla (Overview y Users, en oscuro y en claro). **Recórtalas antes:** abajo a la izquierda aparecen tu nombre y tu correo.
3. Este prompt **reemplaza una regla** del prompt de Agentes: allá se pedía «un solo acento». Aquí hay un acento de acción (naranja) y una paleta de datos de 5 colores. Lo demás de ese prompt sigue vigente: solo tokens, sin degradados, y una sola forma de tarjeta, de insignia y de barra.
4. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# El dashboard con el branding de la plantilla y más color en los datos

## Qué te pido
Nuestras secciones (Inicio, Agentes, Loops, Arnés, LLMOps, Evals y Costos) se alejaron del estilo de la plantilla shadcn sobre la que está construido el dashboard. Quiero que **todas se vean como las páginas de ejemplo de la plantilla**: los mismos espacios, el mismo fondo, la misma organización y la misma estructura, con un aire tecnológico y sobrio. Además, **más color en los datos**, para darle vida a la información.

**No cambies la información**: los mismos datos, indicadores, bloques, textos, rutas y comportamientos. Solo cambian la forma y el color. Si para encajar en la estructura tienes que mover un bloque de lugar, hazlo y dime cuál.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits que empiecen con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## La referencia
Las páginas de ejemplo que ya tienes en el proyecto: `src/pages/OverviewPage.tsx` (y lo que muestra), `src/pages/UsersPage.tsx`, `AppSidebar.tsx` y `AppHeader.tsx`. Adjunto capturas de la plantilla publicada en oscuro y en claro. **Copia sus patrones, no los reinventes.**

## La estructura (de afuera hacia adentro)

### 1. Barra lateral (la de la plantilla)
- Ancho de unos 256 px, plegable con el botón del encabezado. Plegada, muestra solo los íconos, con tooltip.
- **Arriba, el selector de alcance**, con la forma del selector de organización de la plantilla: un cuadrado de color con ícono, el nombre en negrita («Oficina AI» o el proyecto) y una línea pequeña debajo («49 agentes · 6 departamentos»), con las flechas ⇅. Al abrirlo, se cambia de alcance (Oficina AI / Proyectos), como hoy.
- **Grupo «Oficina»** (rótulo pequeño en gris, como «Overview»): Inicio, 1 · Agentes, 2 · Loops, 3 · Arnés, 4 · LLMOps, 5 · Evals, 6 · Costos, cada uno con su ícono de `lucide-react`.
  - **Agentes se despliega** como «Forms» en la plantilla, con una línea guía vertical, y muestra los departamentos (AI Engineering, Frontend y UX…), cada uno con su punto de color y su número de agentes a la derecha en gris. Clic en uno = `?route=agentes&departamento=<id>`.
  - Si una sección tiene algo pendiente (decisiones que esperan, alertas), lleva a la derecha una **insignia pequeña con el número**, en el color de su estado.
- El ítem activo lleva el fondo suave de la plantilla (en oscuro, un azul muy apagado; en claro, un azul muy claro) y el texto en `--text`, no en color.
- Las páginas de ejemplo de la plantilla (Workspaces, Product, Users, Kanban, Chat, AI Chat, Forms, React Query, Icons, Pro) **no se borran**. Pasan a un grupo **«Ejemplos de la plantilla»**, plegado por defecto, al final.
- **Abajo, el usuario**, como en la plantilla: avatar, nombre y correo. Usa **«Usuario de ejemplo» y «usuario@ejemplo.com»**. Nunca un nombre ni un correo reales.
- **La fila de pastillas de secciones desaparece**: la barra lateral la reemplaza. Lo que mostraba cada pastilla (número, alerta) pasa a la insignia del ítem en la barra.

### 2. Encabezado (el de la plantilla)
- Alto de unos 56 px, con un borde fino abajo y el fondo de la página.
- A la izquierda: el botón para plegar la barra, un separador y la **miga de pan** («Oficina AI / Agentes / Frontend y UX»). Cada parte es un enlace y la última va en `--text`.
- A la derecha, en este orden: búsqueda con «⌘K» (la paleta de comandos que ya existe), el botón de tema oscuro/claro, la campana con el **número de decisiones que esperan** (de `aprobaciones` en Inicio) y el menú del usuario.

### 3. La página (cada sección)
- Relleno de la página: 24 px a los lados y arriba en escritorio, 16 px en móvil. Ancho completo, sin un máximo estrecho.
- **Título de la sección** grande y en negrita (unos 30 px), con el ícono de información al lado (tooltip con la `pregunta` de la sección). Debajo, una línea en gris con la descripción. Si la sección tiene una acción principal, va arriba a la derecha como **botón naranja** (como «Add User»).
- El aviso «datos de ejemplo» va debajo del título, como una franja discreta, no como una tarjeta grande.
- Separación entre bloques: 16 px. Las rejillas usan `gap` de 16 px.

### 4. Tarjetas de indicadores (las de Overview)
Todas las tarjetas de KPI de todas las secciones siguen este patrón:
- **Parte de arriba:** rótulo pequeño en gris («Gasto en Opus»), el número grande (unos 30 px, semibold, cifras tabulares) y, arriba a la derecha, una **pastilla de tendencia** con borde, flecha y valor («↗ +12,5 %») cuando haya una comparación (`anterior`, `serie`). Si no la hay, no se pone.
- **Una línea divisoria.**
- **Parte de abajo:** una frase corta en negrita con una flecha (el `detalle` del indicador) y una línea en gris con el contexto.
- Cuatro por fila en escritorio, dos en tableta y una en móvil. Si hay cinco, la quinta empieza una nueva fila o pasan a cinco columnas en pantallas anchas; no las estires de forma desigual.

### 5. Gráficas (la de Overview)
- La tarjeta lleva el título y una pastilla de tendencia al lado, y debajo una línea en gris («Tokens de los últimos 30 días»).
- **Área con relleno de puntos** (el patrón punteado de la plantilla) y una línea fina, sin rejilla pesada. Ejes en gris pequeño y sin bordes de eje.
- Varias series usan la **paleta de datos** (abajo), en este orden.
- Esto aplica a: el balance de gasto y tokens por corrida (Inicio), las series de Loops y Costos, y cualquier gráfica que ya exista.

### 6. Listas (la de «Recent Sales»)
Las listas de actividad (actividad de agentes, decisiones que esperan, corridas recientes) usan el patrón de «Recent Sales»: avatar o ícono redondo a la izquierda, nombre en negrita con una línea gris debajo, y el valor a la derecha (tokens, dólares o estado). Una línea de resumen bajo el título de la tarjeta («Se hicieron 3 corridas esta semana»).

### 7. Tablas (la de Users)
Todas las tablas (agentes, corridas, criterios, fuentes…) siguen el patrón de Users:
- **Barra de herramientas** arriba: búsqueda a la izquierda, **filtros con borde punteado** («⊕ Modelo», «⊕ Departamento», «⊕ Estado») que abren una lista con casillas y conteos, y el botón **«View»** a la derecha para mostrar u ocultar columnas.
- La tabla va dentro de un contenedor con borde y esquinas redondeadas, con la fila de encabezado en un fondo un punto distinto.
- Filas con el nombre en negrita y, debajo, una línea gris (rol, departamento, id).
- **Insignias** como las de la plantilla: con borde para categorías (rol, modelo) y **rellenas** para estados (abajo).
- Menú «⋮» al final de cada fila con las acciones que ya existen (abrir detalle, copiar enlace).
- **Pie**: «N filas seleccionadas» a la izquierda (si hay selección), y a la derecha «Filas por página», «Página 1 de 5» y los botones « ‹ › ».
- El estado de la tabla (filtros, orden, página) va en la dirección, como en la plantilla (patrón `nuqs`), para poder compartir el enlace.

## Fondo y neutros
- **Oscuro:** fondo neutro casi negro, **sin tinte azul** (como la plantilla; unos `#171717`), tarjetas un punto más claras (`#1f1f1f`), bordes `#2a2a2a`, texto `#ededed`, texto secundario `#a1a1a1`. Ajusta los valores para que se vean como en la captura.
- **Claro:** fondo gris muy claro (`#f5f5f6`), tarjetas blancas, bordes `#e5e5e5`, texto `#171717` y secundario `#737373`.
- Define todo como tokens en `globals.css` (los de shadcn: `--background`, `--card`, `--border`, `--muted`, `--primary`, `--chart-1…5`, y los nuestros que ya existen apuntando a ellos). Ningún color escrito a mano en los componentes.

## Más color, con orden
El color va **en los datos y en las acciones**, no en la estructura. Fondos, tarjetas, bordes y texto siguen siendo neutros.

**Acento de acción (naranja, como la plantilla):** botón principal, insignia de notificación, foco y el cuadrado del selector de alcance. Oscuro `#f26b3a`, claro `#e0531f`.

**Paleta de datos, para gráficas, barras y puntos.** Las series se asignan en este orden y siempre van acompañadas de un texto o una leyenda:

| Token | Uso típico | Oscuro | Claro |
|---|---|---|---|
| `--chart-1` azul | serie principal, tokens, AI Engineering | `#7ea6e8` | `#3c63a6` |
| `--chart-2` naranja | segunda serie, dólares | `#f26b3a` | `#e0531f` |
| `--chart-3` verde azulado | Backend y APIs, tercera serie | `#74bdb5` | `#2c7b74` |
| `--chart-4` violeta | Frontend y UX, cuarta serie | `#b8a1e0` | `#7a5ca8` |
| `--chart-5` rosa | quinta serie | `#e58fb0` | `#b0456f` |

- Los departamentos usan su color en su punto, en su línea de las gráficas y en la barra de «% del gasto» de sus agentes. Así cada departamento se reconoce en todo el dashboard. Los que no tienen color propio (Datos, Marketing, Recepción…) usan gris (`#7d8597` / `#8a92a3`).
- Las barras de gasto, de topes y de ficha usan `--chart-1` mientras están bien. Pasan a ámbar o rojo con los umbrales.
- Los avatares de los agentes pueden llevar el color de su departamento como **anillo fino** o fondo muy suave (10 % de opacidad), con la inicial en `--text`. Nada de degradados.

**Estados (insignias rellenas, como «Active» e «Inactive» en Users):**

| Estado | Ejemplos | Forma |
|---|---|---|
| Bien | aprobada, vigente, fichas al día | relleno verde (`#22c55e` / `#16a34a`) con texto oscuro o blanco según contraste |
| Espera | esperando decisión, sin aprobar, invitado | con borde, sin relleno (como «Invited») |
| Alerta | ≥ 0,8 de un tope, devoluciones, router que bajaría | relleno ámbar amarillo (`#eab308` / `#a16207`), **distinto del naranja de acción** |
| Error | ≥ 1,0 de un tope, fuentes falsas, rechazada | relleno rojo (`#ef4444` / `#dc2626`) |
| Inactivo | retirado, sin datos medidos | relleno azul marino (`#1e3a8a` / `#1e40af`) con texto blanco |

- El naranja de acción y el ámbar de alerta tienen que distinguirse a simple vista en los dos modos. Si no, oscurece el ámbar hacia el amarillo.
- El color nunca va solo: siempre acompaña un texto o un ícono. Contraste AA en los dos modos.

## Tipografía y espacios
- La fuente de la plantilla (Geist o Inter, la que ya traiga), con cifras tabulares en todos los números.
- Escala: 12 (rótulos, ejes), 14 (texto y tablas), 16, 20 (títulos de tarjeta) y 30 (título de página y números de KPI).
- Espacios: 4, 8, 12, 16 y 24 px. Radio de tarjetas y contenedores: el `--radius` de la plantilla, igual en todo el dashboard.

## Calidad
- Responsive: en móvil la barra lateral pasa a un cajón que se abre con el botón del encabezado, y las tablas se desplazan dentro de su contenedor. La página nunca se desplaza a lo ancho.
- Todo con teclado: barra lateral, filtros, «View», paginación y menú «⋮». Foco visible con el naranja de acción.
- Respeta `prefers-reduced-motion`.
- Mantén la cascada de datos real → ejemplo, el aviso «datos de ejemplo», los siete estados y los formatos es-CO.
- No rompas las rutas ni los parámetros de la dirección (`alcance`, `route`, `departamento`, `agente`, `theme`, `modo`).

## Entrega
1. Capturas **en oscuro y en claro** de: Inicio, Agentes (todos y un departamento), Loops y Costos. Y una en móvil con la barra lateral abierta.
2. Una captura antes y después de Inicio, en oscuro.
3. Una tabla: sección, qué patrón de la plantilla usaste, qué bloque moviste de lugar (si alguno), tokens nuevos y dudas sobre el contrato.
4. Cómo se prueba (comando y URL).
~~~~
