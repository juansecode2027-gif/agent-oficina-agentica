# Prompt para Gemini: dashboard fase 2 · Inicio y seis secciones con datos del contrato

> Redactado por Claude el 2026-11-12 a pedido de Juanse. Sigue al prompt `gemini-dashboard-shadcn-tres-modelos.md` (fase 1, ya hecha: quedó el modelo A).
> Contrato que usa: `2-contrato/dashboard.md` y `2-contrato/datos-ejemplo/dashboard/` (decisión A51).

## Antes de pegarlo (para ti, no para Gemini)
1. El contrato tiene que estar en `main` (PR del contrato unido). Después, en la rama de Gemini: `git merge main`, para que Gemini vea `2-contrato/dashboard.md` y los ejemplos.
2. Adjunta una captura del dashboard actual (Overview), en oscuro y en claro.
3. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Dashboard · fase 2: Inicio con botones y seis secciones con datos reales del contrato

## Qué te pido
El dashboard de `1-gemini/visual/dashboard/` (puerto 5174) ya replica la demo de shadcn y quedó elegido el **modelo A**. Ahora lo convertimos en el dashboard del proyecto.

**El recorrido:**
1. En la oficina 3D, clic en la pantalla gigante → se abre el dashboard en **Inicio** (el enlace de ida y vuelta ya existe; mantenlo).
2. **Inicio es un panel de botones**: una tarjeta grande por sección, con su cifra clave y una alerta si algo espera atención, más la bandeja de aprobaciones.
3. Clic en una tarjeta → el dashboard de esa sección. Cada sección tiene cómo volver a Inicio, e Inicio cómo volver a la oficina 3D.

**Las secciones (rutas fijas, no las cambies):**

| Ruta | Botón |
|---|---|
| `inicio` | Inicio |
| `agentes` | 1 · Agentes |
| `loops` | 2 · Loops |
| `arnes` | 3 · Arnés |
| `llmops` | 4 · LLM / LLMOps |
| `evals` | 5 · Evals |
| `costos` | 6 · Costos |

**El selector de arriba a la izquierda** (donde hoy dice «Create organization») pasa a ser el **selector de alcance**:
- **Oficina Artificial Intelligence** (`oficina-ai`): el proyecto propio. Hoy tiene el departamento AI Engineering; más adelante tendrá otros, así que hazlo como lista.
- **Proyectos** (`proyectos`): los repositorios externos. Al elegirlo aparece un segundo selector: **Todos los repositorios** o cada repositorio.

Las siete secciones son **las mismas** en todos los alcances: solo cambian los datos. La lista de alcances, departamentos, repositorios y rutas sale de `alcances.json`; no escribas ninguno a mano.

La meta sigue siendo la **más alta calidad visual**, fluida y sobria. Teoría de referencia: `Documentación/Frontend/pensum-frontend_v1.1_2026-11-12.md`.

## Paso 1: antes de construir
1. Haz un commit del estado actual.
2. Lee completo `2-contrato/dashboard.md` y los ejemplos de `2-contrato/datos-ejemplo/dashboard/`. Es el contrato: el formato manda.
3. Entrégame:
   - la lista de páginas de la demo que salen del menú y qué componentes reutilizas de ellas (tablas, tarjetas, gráficos, hojas);
   - por sección, qué bloques del JSON vas a dibujar y con qué componente;
   - cómo vas a servir los datos (ver «Datos»).
4. Espera mi confirmación.

## Datos (cero datos escritos a mano)
1. Copia el patrón de la oficina 3D: el plugin de Vite de `1-gemini/visual/app/vite.config.js` y las fuentes de datos de `1-gemini/visual/app/src/offices/datasource/`. En el dashboard:
   - `/__dashboard/real/<archivo>` lee `3-claude/memoria/feed/dashboard/<archivo>`;
   - `/__dashboard/ejemplo/<archivo>` lee `2-contrato/datos-ejemplo/dashboard/<archivo>` con el sufijo `.ejemplo.json`;
   - en el build, copia los ejemplos a `dist/__dashboard/ejemplo/`.
2. `<archivo>` es `alcances.json` o `<alcance>/<ruta>.json`, con `<alcance>` = `oficina-ai`, `proyectos` (todos) o `proyectos--<repo>` (uno).
3. **Orden de búsqueda:** real del alcance → ejemplo del alcance → ejemplo de `oficina-ai` de esa ruta. Si se usa un ejemplo, muestra un aviso discreto **«datos de ejemplo»**.
4. Si `version !== 1`: aviso y no dibujes.
5. **`valor: null` se muestra como «sin datos todavía»**, con un estado vacío cuidado. Nunca un cero, nunca un número inventado.
6. Ningún nombre de agente, paso, rúbrica, repositorio o texto de explicación escrito en el código: todo sale del JSON.
7. Formatos: separador de miles con punto, decimales con coma (es-CO). `formato: porcentaje`: si el valor es ≤ 1 es fracción (0,781 → 78,1 %).
8. Hoy los datos reales no existen todavía (Claude está haciendo el generador): todo debe funcionar perfecto con los ejemplos.

## La dirección (URL)
- `?alcance=oficina-ai&route=agentes`, `?alcance=proyectos&repo=todos&route=costos`, `?alcance=proyectos&repo=<id>&route=loops`.
- Parámetros: `alcance`, `repo`, `route` (el que ya usas), `theme`, `modo` (`oscuro` | `claro`).
- Un enlace con esos parámetros abre exactamente esa vista. El botón de la pantalla gigante abre `?alcance=oficina-ai&route=inicio`.

## Identidad visual: mismo branding, un color por sección
**Todas las secciones** comparten el mismo branding: tecnológico y sobrio, la misma tipografía, el mismo espaciado, los mismos componentes. **Lo único que cambia es el color de acento**, para saber en qué sección se está.

| Ruta | Acento (familia de Tailwind) |
|---|---|
| `inicio` | **Exactamente como el dashboard actual** (el azul del tema Astro Vista). No cambies nada de su aspecto |
| `agentes` | violet |
| `loops` | cyan |
| `arnes` | orange |
| `llmops` | fuchsia |
| `evals` | emerald |
| `costos` | amber |

Cómo aplicarlo:
1. Una sola variable por sección (por ejemplo `--acento` y `--acento-suave` en el contenedor con `data-ruta`). En oscuro usa un tono claro de la familia (~400); en claro, uno oscuro (~600/700).
2. Dónde va el acento: el elemento activo del menú, la franja o el número del encabezado de la sección, la serie principal de los gráficos, el borde superior de las tarjetas y el anillo de foco. **En Inicio, cada tarjeta lleva el acento de la sección a la que lleva**: el panel de botones queda codificado por color.
3. Todo lo demás sigue neutro. Nada de fondos de color saturado: sobriedad.
4. **El acento es identidad, no significado.** El semáforo (`estado`: ok, alerta, error, neutro) usa siempre el mismo verde, ámbar, rojo y gris en todas las secciones, **y siempre con ícono y texto**, nunca solo color.
5. Contraste AA en los dos modos: texto ≥ 4,5:1 y elementos de interfaz ≥ 3:1. Si un acento no llega en claro, oscurécelo.

## Modo oscuro y claro en todas
- El botón de luna del encabezado cambia entre oscuro y claro **en cada sección, incluido Inicio**.
- Por defecto, el modo del sistema operativo. La elección se guarda en `?modo=` y en `localStorage` (envuelto en try/catch).
- Los gráficos, los estados vacíos y los avisos también cambian de modo. Revisa cada sección en los dos modos.

## Contenido de cada sección
Cada sección: encabezado (número, título y la `pregunta` del JSON), una fila de KPIs (de `kpis`) y después sus bloques. Sugerencias (ajústalas si ves algo mejor y dímelo):

1. **Inicio:** las tarjetas de `bloques.tarjetas` como botones grandes, en una cuadrícula de 3 × 2 en escritorio; cada una con su número, título, cifra, subtítulo y alerta. Debajo, la bandeja de `bloques.aprobaciones` (cada pedido lleva a su sección). Arriba, los KPIs, con el indicador principal destacado. Reutiliza la «Hoja azul hielo» de la bandeja de decisiones si encaja.
2. **Agentes:** tabla de agentes con modelo (insignia), lo que haría el router en sombra («el router bajaría a Sonnet»), versión y aprobación de la ficha, pasos, tokens y costo de la última corrida. Al hacer clic en uno, una hoja lateral con su detalle.
3. **Loops:** los 4 loops con su estado y motivo; el grafo del loop (nodos y aristas; las aristas `corrige` punteadas y de vuelta; los pasos opcionales con borde discontinuo; los revisores marcados); la tabla de corridas.
4. **Arnés:** los topes como tarjetas; la memoria en tres paneles (episódica, semántica con el RAG frente a su meta, procedimental con vigente, cambiado, sin aprobar y retirado); permisos y guardia; el checklist A1–A8 y S1–S5 como cuadrícula con su estado.
5. **LLM / LLMOps:** tabla de modelo por agente (ficha frente a router, con la evidencia); el panel del router (modo, tamaño, pasos que sobran y ahorro posible); latencia por paso; trazas; versionado; checklist M y L.
6. **Evals:** el indicador principal grande; la calidad por corrida (línea); las rúbricas con versión y aprobación; los experimentos E00–E05 como lista de estado; el RAG frente a su meta, con las preguntas que fallan.
7. **Costos:** total; la serie en el tiempo (área); barras por agente, por modelo y por loop; los escenarios de modelo (reducción baja, media y alta); en Proyectos, la tabla por repositorio. Muestra la `nota` (son costos estimados).

## Lo que sale y lo que se queda
- Salen del menú y del enrutado las páginas de la demo (Workspaces, Product, Users, Kanban, Chat, AI Chat, Forms, React Query, Icons, Pro). Conserva los componentes que reutilices. El código de Chat guárdalo sin enlazar: más adelante ahí va el widget de decisiones.
- Se quedan: el botón «Volver a la Oficina 3D», la búsqueda (⌘K, ahora busca secciones, agentes y corridas), el selector de tema y el botón de modo.
- **Privacidad:** quita cualquier nombre o correo real del dashboard (hoy aparecen en Users y en el menú de usuario). Usa «Juanse» sin correo, o un usuario de ejemplo.

## Calidad
- Responsive: en móvil la barra lateral se pliega y las cuadrículas pasan a una columna, sin desplazamiento horizontal.
- Accesibilidad: navegación por teclado, foco visible con el acento, `aria-current` en la sección activa, textos alternativos en los gráficos.
- Movimiento suave en el cambio de sección, y respeta `prefers-reduced-motion`.
- Siete estados en cada sección: cargando, con datos, vacío («sin datos todavía»), datos de ejemplo, error de lectura, versión incompatible y sin conexión.

## Límites
- Trabaja solo en `1-gemini/`. No edites `2-contrato/` ni `3-claude/`. Si el contrato no te alcanza, dímelo y Claude lo cambia.
- Commits que empiecen con `[gemini]`.

## Entrega
1. Capturas de Inicio y de cada sección, en oscuro y en claro, con el alcance Oficina Artificial Intelligence; y de Inicio y Costos con Proyectos · Todos los repositorios.
2. Una tabla: sección, bloques dibujados, componente usado, lo que quedó pendiente.
3. Cómo se prueba (comando y URL).
~~~~
