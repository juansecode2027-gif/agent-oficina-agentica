# Prompt para Gemini: dashboard · Inicio con franja de accesos y Tablero original, panel izquierdo original y modo claro/oscuro corregido

> Redactado por Claude el 2026-11-13 a pedido de Juanse. Sigue al prompt `gemini-dashboard-fase2-secciones.md` (ya construido por Gemini en el commit `201193f`).
> Juanse eligió la **propuesta A** (franja de accesos) entre tres maquetas. Contrato de datos: `2-contrato/dashboard.md` (decisión A51), sin cambios.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta tres capturas: **(a)** la página Overview de la demo de shadcn con su panel izquierdo (la primera foto que mandaste), **(b)** el dashboard actual en modo claro, la sección Arnés (la segunda foto, con los errores), **(c)** una captura de la maqueta de la propuesta A.
2. **En la captura (a) aparecen tu nombre y tu correo** abajo a la izquierda (el menú de usuario). Recórtalos antes de enviarla. El prompt le pide usar un usuario de ejemplo.
3. El enlace de la maqueta es privado: Gemini no puede abrirlo. Por eso el prompt la describe completa y la captura (c) la acompaña.
4. En tu carpeta, en la rama de Gemini, corre `git merge main` antes de pegarlo (trae los datos reales de Agentes y Loops: `python -I 3-claude/memoria/dashboard.py`).
5. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Dashboard · Inicio con franja de accesos, panel izquierdo original y modo claro/oscuro corregido

## Qué te pido (tres cosas, en este orden)
1. **Inicio:** una franja con los seis botones de sección y, debajo, el **Tablero original** (la página Overview de la demo de shadcn, tal como está).
2. **Panel izquierdo** igual al de la demo de shadcn (captura adjunta), con el selector de alcance arriba.
3. **Modo claro y oscuro** que cambie **toda** la interfaz. Hoy está roto.

Trabaja en `1-gemini/visual/dashboard/`. No toques `2-contrato/` ni `3-claude/`. Commits que empiecen con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

---

## 1 · Inicio (propuesta A elegida)
Orden de arriba a abajo dentro del contenido:

1. **Aviso «Datos de ejemplo»** (el que ya existe; solo cuando el JSON trae `ejemplo: true`).
2. **Título «Inicio»** con su pregunta («¿Cómo va todo y qué espera mi decisión?») y, a la derecha, los dos KPI del contrato (`kpis` de `inicio`: costo por tarea completada con calidad y «Esperan tu decisión»).
3. **Franja de accesos**: rótulo pequeño «Ir a una sección · teclas 1 a 6» y **una sola fila con los seis botones**, de la misma altura. Cada botón es un enlace a su sección y muestra, de arriba a abajo:
   - un ícono de línea en una pastilla con el color de acento de la sección (fondo del acento al 15 %), el nombre de la sección y, a la derecha, una pastilla pequeña con su número (1 a 6);
   - la **cifra** (grande, números tabulares) y su unidad en pequeño; si el valor es `null`: «sin datos todavía» en cursiva y gris, nunca un cero;
   - el **subtítulo** en una sola línea, gris, con puntos suspensivos si no cabe;
   - al pie, la **alerta** (ícono de triángulo y texto, color de alerta) o, si no hay, «Operación normal» / «Sin alertas» en gris; y a la derecha la etiqueta «ejemplo» cuando el dato es de ejemplo.
   - Estados: reposo, `hover` y foco (el borde toma el color de acento y sube 1 px), y activo. Las teclas **1 a 6** llevan el foco al botón y **Enter** entra.
   - Responsive: 6 columnas desde 1180 px; 3 columnas hasta 620 px; 2 columnas por debajo. Sin desplazamiento horizontal.
   - Todo el texto sale de `bloques.tarjetas` de `inicio` (cifra, subtítulo, alerta) y del `alcances.json` (nombre y número de cada ruta). **Ningún texto de sección escrito en el código.**
4. **Tablero original**, debajo, **a todo el ancho**: es la página **Overview de la demo de shadcn** (captura adjunta (a)), replicada **tal como está**: el saludo «Hi, Welcome back», las cuatro tarjetas de indicadores con su variación, «Dotted Area Chart» y «Recent Sales». **No cambies sus textos, sus datos de ejemplo ni su aspecto**: Juanse la va a editar después, así que déjala como un componente aparte (por ejemplo `TableroOriginal.tsx`) para que se pueda reemplazar sin tocar nada más. En «Recent Sales» usa nombres y correos de ejemplo, **nunca los de una persona real**.

Colores de acento por sección (solo identidad; el semáforo ok, alerta, error no cambia entre secciones y siempre lleva ícono y texto):

| Sección | Modo oscuro | Modo claro |
|---|---|---|
| Inicio | azul actual del tema Astro Vista | el mismo azul, un tono más oscuro |
| 1 · Agentes | `#a78bfa` | `#7c3aed` |
| 2 · Loops | `#22d3ee` | `#0e7490` |
| 3 · Arnés | `#fb923c` | `#c2410c` |
| 4 · LLM / LLMOps | `#e879f9` | `#a21caf` |
| 5 · Evals | `#34d399` | `#047857` |
| 6 · Costos | `#fbbf24` | `#b45309` |

## 2 · Páginas de sección (Agentes, Loops, Arnés, LLM/LLMOps, Evals, Costos)
- Quita el enlace duplicado «← ← Volver a Inicio» (hoy lleva dos flechas: una del ícono y otra del texto). Deja **una** sola: «← Volver a Inicio».
- Como las secciones ya no van en el panel izquierdo (ver 3), cada página trae **debajo del encabezado una fila de seis pastillas** para saltar entre secciones sin volver a Inicio: «Inicio, 1 · Agentes, 2 · Loops, 3 · Arnés, 4 · LLM / LLMOps, 5 · Evals, 6 · Costos». La activa lleva el color de acento de su sección. En pantallas angostas la fila se desplaza horizontalmente dentro de su propio contenedor.
- La búsqueda ⌘K sigue encontrando las secciones, los agentes y las corridas.

## 3 · Panel izquierdo igual al de la demo de shadcn
Replícalo exactamente como en la captura (a): estructura, espacios, íconos, estados y la barra de desplazamiento fina.
- **Arriba:** el cuadro del selector, pero con el **selector de alcance** de siempre (Oficina Artificial Intelligence / Proyectos, con su segundo selector de repositorios), en lugar de «Create organization». Mantén su aspecto de cuadro con flechas arriba y abajo.
- **Grupo «Overview»:** Dashboard (es **Inicio**, y queda activo cuando se está allí), Workspaces, Product, Users, Kanban, Chat, AI Chat.
- **Grupo «Elements»:** Forms (desplegable con Basic Form, Multi-Step Form, Sheet & Dialog, Advanced Patterns), React Query, Icons, Pro (con flecha).
- **Abajo:** el menú de usuario con avatar, nombre y correo cortado, y flechas. **Usa un usuario de ejemplo** («Usuario de ejemplo», `usuario@ejemplo.com`), nunca el de la captura.
- La barra se pliega a íconos.
- Las páginas de la demo vuelven con su contenido **original**: restáuralas desde tu historial (el commit `261d5e7` las tiene) sin cambiarlas. Juanse las va a ir editando. El código de Chat y AI Chat queda como está: más adelante ahí va el widget de decisiones.
- Las **seis secciones del proyecto no van en este panel**: se llega a ellas desde la franja de Inicio, desde la fila de pastillas (punto 2) y con ⌘K. Si ves un problema de usabilidad con eso, dímelo al entregar; no lo cambies por tu cuenta.

## 4 · Modo claro y oscuro: hoy está roto, arréglalo
**Lo que pasa hoy** (captura (b), modo claro, sección Arnés):
- Solo el fondo del contenido cambia a blanco. **El panel izquierdo y el encabezado se quedan oscuros.**
- Las tarjetas y los paneles se quedan grises oscuros con texto claro sobre fondo claro: se leen mal o no se leen. El título de la sección («Arnés») es blanco sobre blanco y **no se ve**.
- El aviso de «Datos de ejemplo» y su etiqueta «SIMULACIÓN» casi no se leen; las etiquetas de los indicadores tampoco.
- Los paneles de memoria y los de topes siguen oscuros dentro de una página clara.

**Lo que debe pasar:** al pulsar el botón del sol o la luna, **cambia absolutamente todo**: panel izquierdo, encabezado, fondo, tarjetas, tablas, tarjetas de indicadores, gráficos (ejes, rejilla, áreas y degradados), insignias, aviso, tooltips, hojas laterales, estados vacíos, esqueletos de carga, barras de desplazamiento y campos de búsqueda. Si el modo es oscuro, todo oscuro; si es claro, todo claro. Y las dos versiones deben verse **bien cuidadas**, no una invertida.

**Cómo hacerlo (causa probable: colores escritos a mano en los componentes):**
1. Define los colores como **tokens semánticos** (variables CSS) en `:root` para claro y los mismos nombres redefinidos para oscuro (`.dark` o `[data-theme="dark"]`, lo que use hoy el proyecto): `--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--text-faint`, el acento de cada sección y los cuatro del semáforo.
2. Recorre **todos** los componentes y páginas y reemplaza cualquier color fijo (`bg-neutral-950`, `bg-neutral-900`, `border-neutral-800`, `text-white`, `text-neutral-100/400`, `bg-black`, hexadecimales sueltos, `style={{ color: ... }}`) por esos tokens. Al terminar, haz una búsqueda con `grep` y entrégame el resultado: no debe quedar ninguno fuera de la definición de los tokens.
3. Paleta sugerida (ajústala si ves algo mejor):

| Token | Oscuro | Claro |
|---|---|---|
| `--bg` | `#0b0d12` | `#f3f5f9` |
| `--surface` | `#11141b` | `#ffffff` |
| `--surface-2` | `#171b24` | `#eef1f6` |
| `--border` | `#232937` | `#dde2eb` |
| `--text` | `#eceef3` | `#0e1220` |
| `--text-muted` | `#8d94a4` | `#586175` |

   Neutros con un toque azul, nunca negro ni gris puros.
4. **Contraste:** texto ≥ 4,5 : 1 y elementos de interfaz ≥ 3 : 1, en los dos modos y en **cada** sección. Un color de acento que no llegue en claro se oscurece (la tabla de acentos de arriba ya lo hace).
5. El modo por defecto es el del sistema operativo. La elección se guarda en `?modo=oscuro|claro` y en `localStorage` (envuelto en try/catch). **Sin parpadeo** al cargar: aplica el modo antes de pintar.
6. El **selector de temas** («Astro Vista» y los demás) debe funcionar en los dos modos. Revisa al menos tres.
7. La página Overview de la demo (el Tablero original) y el resto de páginas restauradas también cambian de modo; en claro deben verse como la demo de shadcn en modo claro.

## Calidad
- Responsive sin desplazamiento horizontal; foco visible con el acento; `aria-current` en la sección activa; el botón de modo con `aria-label` y estado; respeta `prefers-reduced-motion`.
- Los siete estados de cada sección siguen igual: cargando, con datos, vacío, datos de ejemplo, error de lectura, versión incompatible y sin conexión.
- Cero datos escritos a mano: todo sale del contrato. Lo único escrito en el código son los textos de interfaz fijos (títulos de botones, «Volver a Inicio», etc.).

## Entrega
1. Capturas, **en oscuro y en claro**, de: Inicio completo (con la franja y el Tablero original), cada una de las seis secciones, y las páginas Users y Chat restauradas. Incluye el panel izquierdo en todas.
2. El resultado del `grep` de colores fijos y una lista de los contrastes que arreglaste (componente, par de colores, razón antes y después).
3. Una tabla corta: lo que cambiaste, lo que quedó pendiente y cualquier duda sobre usabilidad.
4. Cómo se prueba (comando y URL).
~~~~
