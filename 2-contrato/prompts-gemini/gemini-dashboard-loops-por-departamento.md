# Prompt para Gemini: sección Loops por departamento

> Redactado por Claude el 2026-11-14 a pedido de Juanse. Usa el contrato ampliado: `2-contrato/dashboard.md` §14 (decisión A62) y el ejemplo `2-contrato/datos-ejemplo/dashboard/oficina-ai/loops--frontend-ux.ejemplo.json`.

## Antes de pegarlo (para ti, no para Gemini)
1. **El contrato ampliado tiene que estar en `main`** (PR `humano/loops-por-departamento`). Después, en la rama de Gemini: `git merge main`.
2. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Sección 2 · Loops: un monitor por departamento

## Qué te pido
Hoy la sección **Loops** muestra solo AI Engineering. Cada departamento con grafo de trabajo tiene ahora **su propio monitor de Loops**: su grafo, sus corridas, sus indicadores y el estado de sus cuatro loops. Agrega un **selector de departamento** a la sección y que todo lo de abajo cambie según el elegido. Empieza por que Frontend se vea completo.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Los datos (léelos primero)
Lee `2-contrato/dashboard.md`, **sección 14**, y el ejemplo `loops--frontend-ux.ejemplo.json`.
- **Archivo por departamento:** `oficina-ai/loops--<departamento>.json`, con el mismo formato que `loops.json` (§7). Cambia `alcance.departamento`.
- **Orden de búsqueda:** real (`/__dashboard/real/oficina-ai/loops--<departamento>.json`) → ejemplo (`/__dashboard/ejemplo/oficina-ai/loops--<departamento>.ejemplo.json`) → si ese departamento no tiene ni lo uno ni lo otro, muestra su sección vacía con «sin datos todavía». **Nunca muestres los datos de otro departamento.**
- **`alcances.json`:** cada departamento trae `con_loops`. Si es falso (hoy Costos y eficiencia, y DevOps y nube), su botón va deshabilitado con la nota «Este departamento todavía no tiene loops».
- Sin `departamento` en la dirección se muestra AI Engineering, como hoy.
- **Ningún número a mano**, y `null` como «—» con «sin datos todavía».

## Cómo queda
1. **Selector de departamento** debajo del encabezado de la sección, con el mismo patrón que el panel de departamentos de Agentes: un botón por departamento con su punto de color y su nombre, el elegido marcado por contraste y los que no tienen loops deshabilitados. El elegido va en la dirección: `?alcance=oficina-ai&route=loops&departamento=frontend-ux`. Si la barra lateral tiene los departamentos bajo Agentes, no los dupliques ahí para Loops: basta el selector dentro de la sección.
2. **Indicadores** (`kpis`) del departamento elegido: corridas, aprobadas, vueltas de corrección (media) y revisiones aprobadas al primer intento.
3. **Estado de los cuatro loops** (`loops[]`) con su insignia (construido, diseñado, pendiente) y su motivo. Ojo: el estado es **del departamento**. En Frontend, el Loop 2 sale «diseñado» porque todavía no tiene rúbricas.
4. **El grafo** del departamento (`grafo.nodos` y `grafo.aristas`): los pasos con su agente, las flechas `sigue` y las de `corrige` (las vueltas de corrección) en otro estilo, y los nodos de revisión y de aprobación marcados. Frontend tiene 12 pasos; AI Engineering, 17. El dibujo tiene que acomodarse a cualquier cantidad sin desbordar la página.
5. **Tabla de corridas** (`corridas[]`): fecha, estado (aprobada, escalada…), vueltas, tokens, costo en dólares, calidad y tamaño.

## Calidad
- Mismo branding de la plantilla; el acento de la sección sigue siendo el cian de Loops, y los puntos de los departamentos usan sus colores de siempre.
- Todo con teclado: selector con flechas y `aria-pressed`, y nodos del grafo enfocables con su descripción.
- Los siete estados: cargando, con datos, vacío, datos de ejemplo, error de lectura, versión incompatible y sin conexión.
- Todos los hooks arriba, antes de cualquier `return` temprano.
- `npm run build` sin errores y consola del navegador limpia.

## Entrega
1. Capturas en **oscuro y en claro** de Loops con AI Engineering, con Frontend y con un departamento sin loops (botón deshabilitado).
2. Una tabla: bloque, componente usado, lo pendiente y dudas sobre el contrato.
3. Cómo se prueba, con el enlace `?alcance=oficina-ai&route=loops&departamento=frontend-ux`.
~~~~
