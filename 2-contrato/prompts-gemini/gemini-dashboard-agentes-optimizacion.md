# Prompt para Gemini: sección Agentes como tablero de optimización y modo oscuro uniforme

> Redactado por Claude el 2026-11-13 a pedido de Juanse. Parte de la sección Agentes que ya existe (panel de departamentos, agentes numerados, decisión A59).
> Usa el contrato ampliado: `2-contrato/dashboard.md` §12 (decisión A60) y el ejemplo `2-contrato/datos-ejemplo/dashboard/oficina-ai/agentes.ejemplo.json`, que ya trae el formato nuevo con tres corridas inventadas de AI Engineering.

## Antes de pegarlo (para ti, no para Gemini)
1. **El contrato ampliado tiene que estar en `main`** (PR `humano/dashboard-agentes-optimizacion`). Después, en la rama de Gemini: `git merge main`.
2. Adjunta una captura de la sección Agentes **en modo oscuro**, para que vea lo que hay que ordenar. Recórtala si aparece tu nombre o tu correo.
3. El generador real ya produce este formato. Mientras no haya corridas reales, Gemini ve el ejemplo (con datos) o el real (con «sin datos todavía»).
4. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Sección Agentes: de inventario a tablero de optimización, con un modo oscuro uniforme

## Qué te pido
La sección **Agentes** hoy responde «qué agentes hay». Tiene que responder **«a cuál agente le meto mano primero»**: cuánto gasta cada uno, cuántas veces le devuelven el trabajo, si inventa fuentes y qué tan cerca está de sus límites. Además, **el modo oscuro tiene que verse uniforme**: hoy hay demasiados colores y estilos distintos y se vuelve confuso.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits que empiecen con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Los datos (léelos primero)
Lee `2-contrato/dashboard.md`, **sección 12**, y el ejemplo `agentes.ejemplo.json`. El formato manda. Lo nuevo:
- Cada agente trae `gasto{corridas, tokens, tokens_mediana_corrida, usd_mediana_corrida, porcentaje}`, `calidad{devoluciones, tasa_devolucion, fuentes_citadas, fuentes_falsas}`, `topes{tokens_max_paso, uso_tope_paso, turnos_max, uso_turnos}`, `ficha.caracteres` y `ficha.uso_limite_sistema`, `modelo_evidencia{estado, calidad_delta, n_casos}` y `puede_editar`.
- Cada departamento trae `gasto_porcentaje`.
- **Ya no existen** `tokens_ultima_corrida` ni `costo_ultima_corrida_usd`: quita todo lo que los use.
- Los indicadores (`kpis`) ahora son cinco: `agentes`, `gasto-opus`, `router-bajaria`, `mas-devuelto` y `fichas-aprobadas`. Muestra los que lleguen, en el orden recibido; no escribas ninguno a mano.
- **Fracciones** (`uso_tope_paso`, `uso_turnos`, `uso_limite_sistema`, `tasa_devolucion`) van de 0 a 1. **Porcentajes** (`gasto.porcentaje`, `gasto_porcentaje`, `gasto-opus`) van de 0 a 100.
- `null` se muestra como «—» con el texto de ayuda «sin datos todavía», **nunca como cero ni como una barra vacía**. Un agente con `gasto.corridas: 0` no trabajó todavía.
- Mantén la cascada real → ejemplo, el aviso «datos de ejemplo», los siete estados y los formatos es-CO (miles con punto, decimales con coma; dólares con 2 decimales, o 4 si es menos de un centavo).

## Cómo queda la sección (de arriba a abajo)
1. **Encabezado y aviso de ejemplo**: como están.
2. **Cinco tarjetas de indicadores**, todas iguales en tamaño y estructura (rótulo arriba, número grande, detalle abajo). `mas-devuelto` con estado `alerta` lleva el texto en ámbar, no la tarjeta entera. Al elegir un departamento, recalcula `agentes`, `router-bajaria` y `fichas-aprobadas` con los agentes visibles. `gasto-opus` y `mas-devuelto` se recalculan con los campos de los agentes visibles.
3. **Pastillas de secciones y panel de departamentos**: como están. Cada botón de departamento **agrega su parte del gasto** («38 % del gasto») cuando `gasto_porcentaje` no es nulo.
4. **Fila de filtros**: Todos / Opus / Sonnet / **El router bajaría** / **Con devoluciones** / **Puede editar**, búsqueda y cambio de vista. Los conteos se recalculan con los agentes visibles.
5. **Tabla de agentes** (lo principal). Columnas, en este orden:

| # | Columna | Qué muestra |
|---|---|---|
| 1 | **#** | `numero`, monoespaciada y gris (como ahora) |
| 2 | **Agente** | nombre; debajo, en pequeño, `rol` y una etiqueta **«edita código»** o **«solo lee»** (de `puede_editar`; si es `null`, nada). Reemplaza las fichitas de especialidad |
| 3 | **Departamento** | **solo con «Todos los departamentos»**; con un departamento elegido, esta columna desaparece |
| 4 | **Modelo** | `modelo` («Opus» / «Sonnet») y, al lado, una insignia pequeña: **«probado»** si `modelo_evidencia.estado` es `probado` (tooltip: «medido con N casos, calidad Δ X»), o **«por regla»** si no (tooltip: «sin experimento que lo pruebe todavía») |
| 5 | **Router** | **vacío si `modelo_router` es igual a `modelo`**. Solo cuando difieren: «→ Sonnet» en ámbar. Quita el texto «Óptimo» de todas las filas |
| 6 | **% del gasto** | `gasto.porcentaje` como número y una **barra horizontal fina** (0 a 100). Es la columna que más importa: la tabla **se ordena por ella de mayor a menor por defecto** |
| 7 | **Por corrida** | `gasto.tokens_mediana_corrida` en tokens; debajo, pequeño, `usd_mediana_corrida` («≈ US$0,09»). Tooltip: «mediana de N corridas; en dólares equivalentes de API» |
| 8 | **Devoluciones** | `calidad.devoluciones`; en ámbar si es mayor que 0. Tooltip: «tasa: X por corrida» |
| 9 | **Fuentes** | «falsas / citadas» («3 / 27»); el número de falsas en rojo si es mayor que 0 |
| 10 | **Topes** | dos minibarras apiladas: «paso» (`uso_tope_paso`) y «turnos» (`uso_turnos`). Normal por debajo de 0,8, **ámbar desde 0,8 y rojo desde 1,0**. Tooltip con los números: «18.980 de 120.000 tokens · 11 de 30 turnos» |
| 11 | **Ficha** | versión y aprobación (como ahora) y una minibarra del tamaño de la ficha (`uso_limite_sistema`, mismos umbrales). Tooltip: «2.914 de 24.000 caracteres» |

   - **Quita la columna «Detalle»**: la fila entera abre la hoja lateral del agente (con teclado: Enter sobre la fila enfocada).
   - **Todas las columnas numéricas se pueden ordenar** con clic en el encabezado (flecha que indica el sentido; `aria-sort`). El orden elegido no rompe la agrupación por departamento: ordena dentro de cada grupo.
   - Números alineados a la derecha, con cifras tabulares (`font-variant-numeric: tabular-nums`).
   - En un departamento sin corridas, las columnas 6 a 10 dicen «—» y el encabezado del grupo dice «sin datos medidos».
6. **Hoja lateral del agente**: agrega una sección **«Para optimizar»** con los mismos datos en grande: gasto (total, mediana por corrida, % del total), devoluciones y tasa, fuentes citadas y falsas, uso de topes y de ficha con sus números, y la evidencia del modelo. Debajo, una línea que diga qué mirar primero, calculada en el panel con esta regla y en este orden: fuentes falsas > 0 → «Revisar sus fuentes»; devoluciones > 0 → «Revisar por qué le devuelven el trabajo»; algún uso ≥ 0,8 → «Está cerca de un tope»; modelo por regla y router distinto → «Probar el modelo más barato (E01)»; si no, «Sin señales para optimizar».

## Modo oscuro: uniformidad de color y de estructura
Hoy `AgentesPage.tsx` usa unas diez familias de color escritas a mano (`purple-*`, `sky-*`, `amber-*`, `emerald-*`, `fuchsia-*`, `orange-*`, `teal-*`, `indigo-*`, más degradados `from-*/to-*`). En oscuro eso se ve como un mosaico. Ordénalo así, **en toda la sección Agentes** (y donde compartas componentes con otras secciones, deja el mismo criterio):

**Color**
1. **Solo tokens de `globals.css`.** Ninguna clase de color de Tailwind con nombre (`purple-400`, `sky-500/15`…) ni hexadecimales en los componentes. Si te falta un token, créalo en `globals.css` con su valor claro y oscuro.
2. **Tres papeles de color, nada más:**
   - **Neutros** (`--bg`, `--surface`, `--border`, `--text`, `--text-muted`, `--text-faint`) para casi todo: fondos, bordes, texto, insignias y barras normales.
   - **Un acento**, la rampa azul del sistema B, para lo que se puede seleccionar o lo que mide (barras de gasto, enlaces, foco).
   - **Estados** solo cuando hay algo que decir: **ámbar** (≥ 0,8 de un tope, devoluciones, router que bajaría) y **rojo** (≥ 1,0, fuentes falsas). Verde solo si un dato está bien y eso importa (fichas todas aprobadas); no para decorar.
3. **Sin degradados** en tarjetas, botones, avatares ni insignias. Colores planos.
4. **Los modelos no tienen color propio**: Opus y Sonnet se distinguen por el texto (y, si quieres, por un peso de letra), no por morado contra celeste.
5. **Los avatares o iniciales** de los agentes van en `--surface` con borde `--border` y texto `--text-muted`, todos iguales.
6. Los puntos de departamento (9 px) son la **única** excepción de color por categoría, como ya está en el contrato §11.
7. En oscuro, nada de blanco puro sobre negro puro para bloques grandes: texto principal `--text` y fondos `--bg`/`--surface`. Revisa el contraste AA de `--text-faint` sobre `--surface`; si no llega, súbelo.

**Estructura**
1. **Una sola forma de tarjeta**: mismo radio, mismo borde (1 px `--border`), mismo relleno interior y misma sombra (o ninguna) para tarjetas de indicadores, el panel de departamentos, la fila de filtros y la tabla.
2. **Una sola forma de insignia** (`por regla`, `probado`, `edita código`, `solo lee`, `sin datos medidos`): misma altura, mismo radio, mismo tamaño de letra; fondo neutro y texto `--text-muted`. Solo cambia el color del texto cuando es un estado (ámbar o rojo).
3. **Una sola forma de barra**: misma altura (4 px las de la tabla, 6 px las de la hoja lateral), mismo fondo de pista (`--border`) y mismo radio.
4. **Una escala de espacios** (por ejemplo 4, 8, 12, 16, 24 px) y una de tipografía (por ejemplo 12, 14, 16, 20, 28 px). No inventes tamaños sueltos.
5. **Filas de la tabla de la misma altura**, con separador fino `--border` entre filas y sin fondos alternos de color; al pasar el ratón, fondo `--surface` un punto más claro.
6. **Encabezados de columna** en mayúsculas pequeñas, `--text-faint`, con un poco de espacio entre letras, todos iguales.
7. Lo mismo en modo claro: no rompas lo que ya funciona allí, solo aplica los mismos tokens.

## Calidad
- Todo con teclado: filas enfocables, encabezados ordenables con Enter, foco visible, `aria-sort` y `aria-live` al cambiar el orden o el filtro.
- Los tooltips se abren también con el foco, no solo con el ratón.
- Respeta `prefers-reduced-motion`. Sin desplazamiento horizontal de la página; la tabla puede desplazarse dentro de su propio contenedor, con las columnas # y Agente fijas a la izquierda.
- Los siete estados de la sección: cargando, con datos, vacío, datos de ejemplo, error de lectura, versión incompatible y sin conexión.

## Entrega
1. Capturas **en oscuro y en claro** de: «Todos los departamentos» ordenado por % del gasto; AI Engineering elegido (con datos); Frontend y UX (sin datos medidos, con «—»); la hoja lateral del Arquitecto de agentes y orquestación con su sección «Para optimizar»; y un filtro sin resultados.
2. Una captura **antes y después** del modo oscuro, misma vista.
3. Una tabla: bloque, componente usado, tokens nuevos que creaste en `globals.css`, lo que quedó pendiente y cualquier duda sobre el contrato (si algo no te alcanza, dímelo y Claude lo cambia).
4. Cómo se prueba (comando y URL), con un enlace de ejemplo a un departamento y a un agente.
~~~~
