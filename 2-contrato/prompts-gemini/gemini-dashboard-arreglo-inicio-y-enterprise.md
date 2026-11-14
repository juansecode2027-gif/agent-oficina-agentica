# Prompt para Gemini: arreglar el error de Inicio y alinear Claude Enterprise con el contrato

> Redactado por Claude el 2026-11-14 a pedido de Juanse, después de ver el error «Rendered more hooks than during the previous render» en el dashboard.

## Antes de pegarlo (para ti, no para Gemini)
1. **El contrato de Claude Enterprise tiene que estar en `main`** (PR `humano/contrato-costo-enterprise`). Gemini construyó la sección antes de que existiera y se inventó sus propios datos de ejemplo. Después, en la rama de Gemini: `git merge main`.
2. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Arreglar el error de Inicio y alinear la sección Claude Enterprise con el contrato

## Qué pasó
1. **Error de React en Inicio.** En `src/pages/InicioPage.tsx`, el `useMemo` de `tarjetasFinal` (cerca de la línea 163) está **después** de los `return` tempranos de carga (`if (loading)`) y de error (`if (!data)`). En el primer render se llama a menos hooks que en el siguiente, y React falla con «Rendered more hooks than during the previous render».
2. **El error se queda pegado al cambiar de sección.** En `DashboardLayout.tsx`, el `<ErrorBoundary>` envuelve todas las páginas sin `key`. Cuando una página falla, el error sigue en pantalla aunque se vaya a otra sección (por ejemplo Workspaces).
3. **Datos inventados.** La sección Claude Enterprise se construyó antes de que el contrato estuviera en `main`, así que:
   - copiaste un ejemplo propio en `public/data/oficina-ai/enterprise.ejemplo.json` y en `src/data/examples/`;
   - agregaste en `vite.config.ts` un respaldo que lee esas copias;
   - y escribiste a mano el valor de la tarjeta de Inicio (`1004.50`).

   Eso rompe dos reglas: los JSON del contrato no se duplican dentro de `1-gemini/`, y ningún número se escribe a mano.

## Qué te pido
Trabaja solo en `1-gemini/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar.

1. **Trae `main`:** `git merge main`. Ya trae el contrato §13, el ejemplo oficial `2-contrato/datos-ejemplo/dashboard/oficina-ai/enterprise.ejemplo.json`, la ruta `enterprise` en `alcances.ejemplo.json` y la tarjeta de Enterprise en `inicio.ejemplo.json` (`tarjetas[]`).
2. **Inicio:** quita la inyección de la tarjeta Enterprise. La tarjeta ya llega en los datos. Si necesitas algún `useMemo` o `useState`, ponlo **antes** de cualquier `return`. **Regla para todas las páginas:** todos los hooks van arriba, antes de los `return` tempranos.
3. **ErrorBoundary:** dale `key={activeRoute}` en `DashboardLayout.tsx`, para que se reinicie al cambiar de sección.
4. **Borra tus copias de ejemplo** (`public/data/oficina-ai/enterprise.ejemplo.json` y `src/data/examples/`) y **quita el respaldo** que agregaste en `vite.config.ts`, en el middleware y en la copia al `dist`. Los ejemplos se leen solo de `2-contrato/`.
5. **Alinea `EnterprisePage.tsx` con el ejemplo oficial.** Revisa que cada campo que lees exista con ese nombre en `enterprise.ejemplo.json` y en el §13: `supuestos`, `organizacion`, `periodos{dia,semana,mes}` con `serie`, `total`, `solo_api`, `tope_usd` y `uso_tope`, más `por_departamento`, `por_agente`, los cinco `kpis`, `simulado` y `hoy`. Si algo de tu versión no está en el contrato, quítalo o dímelo; no lo inventes.
6. **Comprueba:** `npm run build` sin errores. Después abre con `npm run dev` y recorre **todas** las secciones (Inicio, 1 a 7 y las de la plantilla) en oscuro y en claro, con la consola del navegador abierta. No debe aparecer ningún error de React.

## Entrega
1. El resultado de `npm run build`.
2. Capturas de Inicio y de Claude Enterprise en oscuro y en claro, y de la consola sin errores.
3. La lista de archivos que borraste y de los campos que ajustaste en `EnterprisePage.tsx`.
~~~~
