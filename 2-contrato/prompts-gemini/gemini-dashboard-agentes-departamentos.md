# Prompt para Gemini: sección Agentes con panel de departamentos y agentes numerados

> Redactado por Claude el 2026-11-13 a pedido de Juanse. Parte de lo ya construido en la sección Agentes del dashboard (pastillas de secciones, fila de filtros, catálogo de agentes).
> Usa el contrato ampliado: `2-contrato/dashboard.md` §11 (decisión A59) y el ejemplo `2-contrato/datos-ejemplo/dashboard/oficina-ai/agentes.ejemplo.json`, que ya trae los 49 agentes reales.

## Antes de pegarlo (para ti, no para Gemini)
1. **El contrato ampliado tiene que estar en `main`** (PR `humano/contrato-dashboard-inicio-gasto`). Después, en la rama de Gemini: `git merge main`.
2. Adjunta la captura de la sección Agentes que mandaste (la de las pastillas, la fila de filtros y el catálogo).
3. **El generador real de estos datos todavía no existe** (hoy solo genera AI Engineering): Gemini trabaja con el ejemplo del contrato.
4. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Sección Agentes: panel de departamentos y agentes numerados

## Qué te pido
La sección **Agentes** del dashboard hoy muestra los 12 agentes de AI Engineering. Hay que organizarla para mostrar **los agentes de todos los departamentos de la torre**, con un **panel de botones por departamento** y los agentes **numerados**.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits que empiecen con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Los datos (léelos primero)
Lee `2-contrato/dashboard.md`, **sección 11**, y el ejemplo `agentes.ejemplo.json`. Es el contrato: el formato manda. Puntos clave:
- `bloques.departamentos[]` trae **un elemento por departamento**: `id`, `nombre`, `activo`, `agentes_total`, `opus`, `sonnet`, `haiku`, `fichas_aprobadas`, `estado` y `ruta`. Hoy son 8: AI Engineering (12 agentes), Frontend y UX (7), Backend y APIs (8), Datos y SQL (5), Marketing digital (13), Recepción y triaje (4), y Costos y eficiencia y DevOps y nube (sin agentes todavía). **No escribas ninguno a mano.**
- `bloques.agentes[]` trae **todos los agentes** (49 en el ejemplo), cada uno con su `departamento{id,nombre}`, su `numero` y su `ruta`.
- **`numero` es la posición del agente dentro de su departamento** (1, 2, 3…), en el orden de su flujo de trabajo. Se muestra como «#». **No es un identificador:** el identificador es `id`.
- `activo: false` quiere decir «este departamento aún no tiene datos medidos de corridas»: sus agentes **sí se muestran** (las fichas existen), pero los tokens y costos salen como «sin datos todavía».
- `valor: null` se muestra como «sin datos todavía», nunca como cero. Mantén la cascada real → ejemplo, el aviso «datos de ejemplo», los siete estados y los formatos es-CO.

## Cómo queda la sección (de arriba a abajo)
1. **Encabezado, aviso de ejemplo y cuatro indicadores** (`kpis`): como están. Los indicadores cuentan **todos los agentes**; **al elegir un departamento, recalcúlalos con los agentes visibles** (son conteos de la lista: agentes, con Opus, con Sonnet y fichas aprobadas; no son dinero).
2. **Fila de pastillas de secciones** (Inicio, 1 · Agentes, 2 · Loops…): como está.
3. **NUEVO · Panel de departamentos**, entre las pastillas y la fila de filtros. Misma familia visual que esos dos paneles (borde redondeado, fondo de tarjeta), con:
   - Rótulo pequeño: «Departamentos».
   - Primer botón: **«Todos los departamentos (49)»**, con la suma.
   - **Un botón por cada elemento de `departamentos[]`**, en el orden recibido. Cada botón muestra: el **nombre del departamento**, **«N agentes»**, el reparto de modelos en texto pequeño («3 Opus · 9 Sonnet») y un punto pequeño de su color (ver colores). El botón elegido se marca **con contraste** (fondo `--sel`, texto `--sel-t`), no con un color de departamento.
   - Un departamento con `estado: sin-agentes` (Costos y eficiencia, DevOps y nube) aparece con su botón **deshabilitado**, atenuado y con la nota «Sin agentes todavía». Tiene `aria-disabled` y no se puede enfocar con el teclado.
   - Si `activo` es falso (departamento con agentes pero sin datos medidos), el botón lleva una insignia discreta «sin datos medidos».
   - Cada botón es un enlace a su `ruta`: `?alcance=oficina-ai&route=agentes&departamento=<id>`. El botón «Todos» quita el parámetro. La dirección y el botón elegido siempre coinciden (se puede compartir el enlace).
   - Responsive: los botones pasan a varias filas (no hay desplazamiento horizontal de la página). En móvil, dos por fila.
4. **Fila de filtros** (Todos / Opus / Sonnet / Optimizable por Router, búsqueda y cambio de vista): como está, y **actúan sobre el departamento elegido**. Los conteos de las pastillas («Opus (3)», «Sonnet (9)») se recalculan con los agentes visibles.
5. **Catálogo de agentes**, con **más estructura**:
   - **Nueva primera columna «#»** con el `numero` del agente, en tipografía monoespaciada y gris, alineada al centro.
   - **Con un departamento elegido:** un encabezado de grupo («Frontend y UX · 7 agentes») y debajo las filas numeradas de 1 a 7.
   - **Con «Todos los departamentos»:** los agentes se **agrupan por departamento**. Cada grupo tiene su encabezado (punto de color, nombre, cantidad de agentes y el reparto de modelos) y **la numeración empieza de nuevo en 1 en cada grupo**. Cada encabezado es un enlace a ese departamento y se puede **plegar y desplegar** (empiezan desplegados).
   - Las columnas que ya existen (Agente e identidad, Especialidad o rol, Modelo asignado, Router en sombra, Ficha técnica, Pasos del loop, Tokens de la última corrida, Costo, Detalle) se mantienen. En los departamentos sin datos, tokens y costo dicen «sin datos todavía».
   - En «Todos», el nombre del departamento aparece también como texto pequeño bajo el nombre de cada agente (para no perderlo si se filtra o se busca).
   - Buscar por nombre o rol busca en **todos los departamentos visibles** y, si hay resultados en varios grupos, conserva la agrupación y la numeración de cada grupo.
   - Vacío por filtro: «Ningún agente cumple este filtro en este departamento.» Vacío por departamento sin agentes: «Este departamento todavía no tiene agentes escritos.»
   - Clic en una fila abre el detalle del agente (la hoja lateral que ya existe), y la dirección suma `&agente=<id>`. Abrir una dirección con `departamento` y `agente` debe dejar esa vista exactamente.

## Colores (puntos de departamento)
Pequeños (9 px), junto al nombre del departamento. **Nunca para colorear filas ni fondos.** Con tokens semánticos, sin colores escritos a mano, revisados en oscuro y claro.

| Departamento | Oscuro | Claro |
|---|---|---|
| AI Engineering (`ai-engineering`) | `#7ea6e8` | `#3c63a6` |
| Frontend y UX (`frontend-ux`) | `#b8a1e0` | `#7a5ca8` |
| Backend y APIs (`backend-apis`) | `#74bdb5` | `#2c7b74` |
| Cualquier otro (datos, marketing, recepción, etc.) | `#7d8597` | `#8a92a3` |

El color nunca va solo: siempre acompaña un texto. Contraste AA en los dos modos. Los botones seleccionados se marcan con contraste, no con color.

## Calidad
- Todo con teclado: los botones de departamento se recorren con tabulador o flechas, foco visible, `aria-pressed` en el elegido, `aria-live` al cambiar el filtro (por ejemplo «7 agentes de Frontend y UX»).
- Respeta `prefers-reduced-motion`. Sin desplazamiento horizontal de la página; la tabla puede desplazarse dentro de su propio contenedor.
- Los siete estados de la sección: cargando, con datos, vacío, datos de ejemplo, error de lectura, versión incompatible y sin conexión.

## Entrega
1. Capturas **en oscuro y en claro** de: la sección con «Todos los departamentos» (agrupada y numerada), con Frontend y UX elegido, con Marketing digital (13 agentes), con un departamento sin agentes (botón deshabilitado) y con un filtro que no deja resultados.
2. Una tabla: bloque, componente usado, lo que quedó pendiente y cualquier duda sobre el contrato (si algo del contrato no te alcanza, dímelo y Claude lo cambia).
3. Cómo se prueba (comando y URL), con un enlace de ejemplo a un departamento y a un agente.
~~~~
