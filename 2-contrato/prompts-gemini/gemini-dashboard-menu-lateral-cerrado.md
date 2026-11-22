# Prompt para Gemini · Menú lateral del dashboard: grupos cerrados al abrir y que recuerden su estado

> Redactado por Claude el 2026-11-21 a pedido de Juanse. Solo visual: no cambia el contrato. La causa salió de leer el código del dashboard (`1-gemini/visual/dashboard/src/`): `AppSidebar.tsx` (líneas 42 y 43) usa `useState(true)` para `formsOpen` y `accountOpen`, y `useDashboardStore.ts` (línea 134) arranca con `sidebarOpen: true`. Nada de eso se guarda en el navegador; solo el modo claro u oscuro usa `localStorage`.
> «Forms» es una de las 13 páginas de demostración de la plantilla. Si esas páginas se sacan del menú, el problema desaparece solo; este prompt lo arregla mientras tanto.

## Prompt

~~~~markdown
# Menú lateral del dashboard: que los grupos desplegables empiecen cerrados y recuerden su estado

Trabaja solo en `1-gemini/visual/dashboard/`. No toques `2-contrato/` ni `3-claude/`. Commit con `[gemini]`. Haz un commit del estado actual antes de empezar.

## El problema
Al abrir el dashboard, el menú lateral siempre arranca con todo **desplegado**: el grupo «Forms» muestra sus cuatro subpáginas y «Account» también. Quiero que arranquen **cerrados**, y que el menú recuerde lo que el usuario dejó.

## Causa (ya la encontré)
- `src/components/layout/AppSidebar.tsx`, líneas 42 y 43: `useState(true)` para `formsOpen` y `accountOpen`.
- `src/store/useDashboardStore.ts`, línea 134: `sidebarOpen: true`.
- Nada de eso se guarda en el navegador: solo el modo claro u oscuro usa `localStorage`.

## Qué hacer
1. **Los grupos desplegables empiezan cerrados** por defecto (`formsOpen` y `accountOpen` en `false`).
2. **Recordar el estado de cada grupo y del menú lateral** en `localStorage`, con claves propias (por ejemplo `dashboard_sidebar_grupos` y `dashboard_sidebar_abierto`). Sigue el mismo patrón y el mismo `try/catch` que ya usa `dashboard_modo`, para que todo funcione aunque falle el guardado.
3. **La flecha del grupo debe coincidir con el estado:** si está cerrado, la flecha apunta hacia la derecha (el giro que ya existe), y se anima con el mismo giro al abrir.
4. **Un grupo se abre solo si contiene la página activa.** Por ejemplo, si el usuario entra por un enlace directo a «Forms / Basic Form», ese grupo aparece abierto aunque el resto esté cerrado.
5. **El menú lateral completo mantiene su estado actual:** abierto en pantallas grandes. Solo se recuerda si el usuario lo cierra a mano. En pantallas pequeñas, cerrado.
6. **Los 7 dashboards del proyecto** (Inicio y del 1 al 7) y el selector «Oficina AI» siguen visibles siempre, sin grupo que los esconda.

## Lo que no se toca
Los colores, los textos, las rutas y las páginas. Solo cambia el estado inicial y que se recuerde.

## Qué me entregas
1. Una captura del dashboard recién abierto, con «Forms» cerrado.
2. Una captura después de abrir «Forms», recargar y verlo abierto, y otra después de cerrarlo, recargar y verlo cerrado.
3. Una captura entrando directo por una ruta de «Forms» (el grupo debe verse abierto).
4. La lista de archivos tocados, y la confirmación de que el modo claro u oscuro sigue funcionando.
~~~~
