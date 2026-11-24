# Prompt para Gemini · La pantalla final de la línea CI/CD abre el dashboard 12

> Redactado por Claude el 2026-11-23 a pedido de Juanse. Pide que un clic en la pantalla monumental de 90 × 50 m abra el dashboard de indicadores de CI/CD como página real del dashboard web.
> **Diagnóstico** (leído en el código):
> - Hoy el dashboard 12 «Pipeline CI/CD» (`concepts/dashboards_lista.js`) solo hace volar la cámara a la pantalla (`flyToCicdScreen`). No existe como página web.
> - Los dashboards 0 a 7 se abren en `http://localhost:5174/?route=…`; el dashboard web no tiene ninguna ruta de CI/CD (`RouteId` en `visual/dashboard/src/store/useDashboardStore.ts`).
> - La pantalla se crea en `concepts/cicd_line/CicdLineBuilder.js` (`buildFinalDashboardScreen`) con la textura de `CicdDashboardScreen.js`; no responde a clics.
> - Los datos de ejemplo ya existen: `concepts/cicd_line/cicd_ejemplo.js` y los archivos de `Documentación/Pipelines CI CD/`.

## Prompt

~~~~markdown
CONTEXTO
Proyecto: Oficina agéntica DevMinus Dubái. Trabajas SOLO en 1-gemini/ (no edites 2-contrato/, 3-claude/, scripts/, reglas/, .github/, .githooks/).
Hay dos apps: la escena 3D (1-gemini/visual/app, puerto 5173) y el dashboard web (1-gemini/visual/dashboard, puerto 5174).
En la línea «05 · CI/CD» del campus hay una pantalla monumental de 90 × 50 m al final (Fase T · Reporting & Telemetría LLMOps), creada en
1-gemini/visual/app/src/concepts/cicd_line/CicdLineBuilder.js (método buildFinalDashboardScreen) con la textura de CicdDashboardScreen.js.
Hoy esa pantalla NO responde a clics, y el dashboard número 12 («Pipeline CI/CD») en concepts/dashboards_lista.js solo vuela la cámara hasta la pantalla.

OBJETIVO
Que al hacer clic en esa pantalla de la escena 3D se abra el dashboard de indicadores de CI/CD como página real del dashboard web.

PARTE A · Ruta nueva en el dashboard web (1-gemini/visual/dashboard)
1. Agrega la ruta `cicd` a RouteId (src/store/useDashboardStore.ts), a la barra lateral y a la paleta de comandos (Ctrl+K), con el nombre «Pipeline CI/CD» y el número 12 como están numerados los demás. Abre con http://localhost:5174/?route=cicd. No cambies las rutas existentes ni su orden.
2. Crea la página con el contenido de los archivos de ejemplo de la documentación (léelos, no los copies a mano):
   - Documentación/Pipelines CI CD/v1.0_2026-11-20_dashboard-pipeline-ci-cd--pagina.html  (diseño de referencia)
   - Documentación/Pipelines CI CD/v1.0_2026-11-20_dashboard-pipeline-ci-cd--indicadores-FICTICIOS.json  (los 22 indicadores)
   - Documentación/Pipelines CI CD/v1.0_2026-11-20_dashboard-pipeline-ci-cd--historial-FICTICIO.json  (historial)
   - Documentación/Pipelines CI CD/v1.0_2026-11-20_dashboard-pipeline-ci-cd.md  (qué significa cada indicador)
   Importa esos JSON como datos de ejemplo desde un único módulo (por ejemplo src/lib/cicdEjemplo.ts) para que luego se cambien por datos reales sin tocar la página.
3. Contenido mínimo: resumen (cuántos de los 22 están en meta, en atención y en rojo), los indicadores agrupados por fase (A, B, C, D, E, T), el historial y la tabla «Qué resolver primero» con los indicadores fuera de meta ordenados por urgencia. Coherente con la pantalla 3D, que ya muestra: «De 22 indicadores: 17 en meta, 3 en atención y 2 en rojo».
4. Rotula claramente «Datos de ejemplo» en la página (hoy no hay mediciones reales). Respeta el modo claro/oscuro, la barra lateral cerrada por defecto a la izquierda y el diseño responsive que ya tiene el dashboard.

PARTE B · Clic en la pantalla de la escena 3D (1-gemini/visual/app)
1. La pantalla final (el mesh de 90 × 50 m) debe ser clicable: al hacer clic abre http://localhost:5174/?route=cicd en una pestaña nueva con window.open(url, '_blank', 'noopener'), igual que hace dashboards_lista.js con los otros dashboards. No cambies de página la escena 3D.
2. Que se note que es clicable: cursor tipo mano al pasar por encima, un realce suave del borde o brillo, y una etiqueta pequeña «Clic para abrir el dashboard». Que no tape el contenido de la pantalla.
3. Que funcione con el sistema de control actual (arrastrar la cámara no debe contar como clic: dispara solo si el puntero se movió menos de unos 5 px entre pulsar y soltar) y con pantalla táctil.
4. Actualiza el dashboard número 12 en dashboards_lista.js: que su acción sea abrir la ruta nueva (como los números 0 a 7) y deje de ser solo «volar a la pantalla». Conserva un botón secundario «Ver en la escena 3D» que vuele a la pantalla, para no perder esa función.

NO HAGAS
- No toques el riel de sectores, el selector de pisos, el minimapa ni el botón del helicóptero.
- No cambies los otros dashboards, la barra superior (Modelo 1) ni la navegación rápida.
- No intercambies los hangares 02 y 03 en este cambio (queda para otro prompt).
- No pongas claves ni credenciales en ningún archivo.
- No inventes indicadores: son los 22 del archivo de ejemplo.

ENTREGA Y PRUEBAS
- Hazlo en una rama tuya (gemini/...) y haz commits con el prefijo [gemini].
- Corre `npm run build` en las dos apps y confirma que compilan.
- Prueba y cuéntame: (1) clic en la pantalla abre la pestaña con ?route=cicd; (2) arrastrar la cámara sobre la pantalla NO abre nada; (3) abrir http://localhost:5174/?route=cicd directo funciona; (4) la entrada 12 del menú de dashboards abre lo mismo; (5) «Ver en la escena 3D» sigue volando a la pantalla; (6) modo claro y oscuro; (7) se ve bien en el ancho de un teléfono.
- Entrega una captura de la página nueva y otra de la pantalla 3D con el realce.
~~~~
