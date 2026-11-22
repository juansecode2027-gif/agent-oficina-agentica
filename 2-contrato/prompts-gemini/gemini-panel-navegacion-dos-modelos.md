# Prompt para Gemini · Panel de navegación: dos canvas con dos modelos distintos

> Redactado por Claude el 2026-11-21 a pedido de Juanse. Parte del **Concepto A** que eligió (barra superior con menús grandes): https://claude.ai/artifact/4FZyoqPfka9bvrXLKXXAYn . Decisión de Juanse: los dashboards van **solo por número y nombre, sin familias**. Solo visual y navegación: no cambia el contrato.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta una captura del Concepto A abierto en la pestaña Dashboards, y otra de la barra actual de la app.
2. Pega todo lo que está dentro del bloque.
3. Cuando veas los dos canvas, le dices a Gemini cuál queda como predeterminado.

## Prompt

~~~~markdown
# Panel de navegación del campus: dos canvas, dos modelos distintos

## Qué te pido
Reorganiza la barra superior del campus (concepto 4) para que sea **la forma principal de moverse por el proyecto**: muy ordenada, con solo lo necesario para navegar. Haz **dos modelos con estructuras distintas** como **variantes seleccionables**:
- `?concept=concept4&nav=1`
- `?concept=concept4&nav=2`

Haz **un canvas por modelo**: un artefacto de revisión con capturas y un recorrido corto, para que Juanse los compare y escoja. Mientras no elija, la app sin `&nav=` se ve exactamente como hoy.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye, entrega y di cuál recomiendas y por qué.

## El panel flota sobre la escena 3D
No es una pantalla plana: la barra y sus menús **flotan sobre el campus**.
- **Vidrio translúcido** sobre la escena, con desenfoque de fondo, margen respecto a los bordes y esquinas redondeadas, como la barra actual.
- **No taparlos nunca:**
  - el **riel de sectores** de la izquierda (CO, AR, ME, EV, RG, 01 a 05, FW, LC): se queda como atajo rápido a los hangares;
  - el **selector de pisos** de la derecha (0 m a 590 m);
  - el **minimapa** de abajo a la derecha;
  - el botón **«Despegar helicóptero»**.

  Los menús abiertos dejan libres esos bordes.
- Al elegir un destino, el menú se cierra y la cámara viaja allí con el vuelo que ya existe en `CampusNavigationManager.js`. Reutiliza sus funciones (vuelo, historial, favoritos, buscador): no las rehagas.

## Branding (el del proyecto, no inventes otro)
- **Tipografías** que ya carga la app: Unbounded (marca y títulos), IBM Plex Sans (texto), IBM Plex Mono (etiquetas, códigos y números) y Poppins donde ya se usa.
- **Colores:** la gama slate de la app sobre fondo azul noche, **ámbar** como acento principal (lo activo, lo seleccionado y el «MINUS» del logo) y **sky** como apoyo (enlaces, el botón del dashboard principal).
- El mismo radio de esquinas, los bordes finos y los estados hover y foco que ya tiene la barra.
- Contraste legible (4.5:1 en texto) y botones de al menos 44 px de alto. Nada de degradados nuevos ni emojis.

## Lo que se va de la barra
- **«FASES: A B C D E T» y «ESCENARIOS»:** solo aparecen, en una segunda franja, cuando estás en la línea 05 · CI/CD. En el resto del campus sobran.
- **El botón ancho «Ir a… Ctrl+K»:** se reemplaza por un ícono de lupa. Ctrl+K sigue abriendo el buscador.
- **«Dashboard General ↗»:** se reemplaza por la pestaña Dashboards, que trae dentro «Abrir dashboard principal».
- **«Vistas: Concepto 4»:** pasa al menú «Ver», como «Versiones anteriores (conceptos 1 a 3)».
- **Mediodía, Atardecer dorado, Noche, Techos (X-Ray), Ocultar letras, Modo cinemático, Captura HD y la ayuda (?):** todo dentro de un solo menú, «Ver».

## Lo que se queda
Marca DM · DEVMINUS (lleva a la vista general), ← Volver, Inicio, → y «Estás en: Campus › …» con la estrella de favorito.

## Contenido de la navegación (igual en los dos modelos)
Toma los nombres y las posiciones de `concept4_data.js`; no los escribas a mano, así se actualizan solos.

**Campus · 6 zonas:**
- **Sede:** Torre DevMinus y la Entrada.
- **Centro:** Centro de operaciones, Archivador, Memoria, Evals y RAG.
- **Construcción:** hangares 01 a 04.
- **Entrega:** la línea 05 · CI/CD con sus fases A a T.
- **Laboratorios:** SpaceX, Google, OpenAI, Anthropic y Binance.
- **Frameworks:** el hangar principal, LangChain, LangGraph, Langfuse y LangSmith.

**Departamentos · 13 grupos de pisos de la torre:** los de `TORRE_DEPARTMENTS_META_4`, de arriba abajo, con su rango de pisos. Marca con «Oficina 3D» los que se pueden recorrer por dentro: AI Engineering y LLMOps, Frontend, Backend, QA y pruebas, y Ciberseguridad.

**Dashboards · 14, solo por número y nombre (sin familias).** Los números 1 a 7 son los mismos que ya usa el dashboard principal:

| N.º | Dashboard | Se abre en |
|---|---|---|
| 0 | Inicio | Dashboard principal · `route=inicio` |
| 1 | Agentes | Dashboard principal · `route=agentes` |
| 2 | Loops | Dashboard principal · `route=loops` |
| 3 | Arnés | Dashboard principal · `route=arnes` |
| 4 | LLM / LLMOps | Dashboard principal · `route=llmops` |
| 5 | Evals | Dashboard principal · `route=evals` |
| 6 | Costos | Dashboard principal · `route=costos` |
| 7 | Claude Enterprise | Dashboard principal · `route=enterprise` |
| 8 | Panel de agentes · AI Engineering | App 3D: el panel de agentes de la oficina (`PanelAgentesModal`) |
| 9 | Archivador general | App 3D: el panel del Archivador (`ArchivadorModal`) |
| 10 | Bandeja de decisiones | App 3D: el widget de decisiones (`DecisionesBandejaWidget`) |
| 11 | Tablero de proyectos | App 3D: el tablero (`TableroAgentesOverlay`) |
| 12 | Pipeline CI/CD | La pantalla final de la línea 05 (`CicdDashboardScreen`) |
| 13 | Monitores de Memoria y Evals | Las pantallas de los hangares Memoria y Evals |

- Cada dashboard muestra su número, su nombre, dónde se abre y una marca **«Ejemplo»**: todos tienen datos de ejemplo, ninguno una medición real.
- Los del dashboard principal abren su ruta, en la misma pestaña o en una nueva, según lo que ya haga la app. Los de la app 3D abren su panel o llevan la cámara a su pantalla.
- Guarda esta lista en **un archivo local** dentro de `1-gemini/` (por ejemplo `concepts/dashboards_lista.js`), para que un dashboard nuevo tome el número siguiente sin tocar el diseño.

## Modelo 1 · `&nav=1` · «Barra con menús grandes»
Es el Concepto A refinado.
- Pestañas en la barra: **Campus · Departamentos · Dashboards**, más «Ver» a la derecha.
- Cada pestaña abre un **menú grande** de vidrio debajo de la barra:
  - **Campus:** columnas por zona.
  - **Departamentos:** una cuadrícula de los 13 grupos.
  - **Dashboards:** una cuadrícula de tarjetas del 0 al 13.
- Un clic y viajas. La navegación es directa, sin pasos intermedios.

## Modelo 2 · `&nav=2` · «Barra con lista y vista previa»
Con una estructura distinta: elegir primero, ver qué es y luego ir.
- Las mismas pestañas, pero cada una abre un **panel en dos partes**:
  - **A la izquierda, una lista compacta** con buscador arriba, filtrado al escribir.
  - **A la derecha, la vista previa de lo seleccionado:**
    - en un lugar: dónde está, marcado en un minimapa pequeño;
    - en un departamento: sus pisos dentro de una silueta de la torre;
    - en un dashboard: su número, su nombre, qué responde, dónde se abre y su estado.
- Un botón grande **«Ir»** confirma el viaje. **Enter** también confirma, y las flechas recorren la lista.
- Sirve para quien no conoce el proyecto: antes de moverse ve qué es cada cosa.

## Lo que se mide (para escoger)
1. **Acciones para llegar.** Cuenta cuántas lleva cada uno de estos viajes, en los dos modelos:
   - de la vista general al hangar 03;
   - de ahí al dashboard 5 (Evals);
   - volver;
   - ir al piso de Ciberseguridad;
   - ir a la fase D de la línea;
   - inicio.
2. **Que no tape nada:** el riel, el selector de pisos, el minimapa y el helicóptero siguen visibles con un menú abierto.
3. **60 fps** en la vista general con un menú abierto. El vidrio translúcido no debe bajar el rendimiento.
4. **El teclado:** Ctrl+K, Esc y las flechas funcionan, y ningún atajo se activa mientras se escribe en un campo de texto.

## Qué me entregas
1. Los dos modelos funcionando como variantes (`&nav=1` y `&nav=2`) y su canvas de revisión.
2. Capturas de cada modelo:
   - la barra cerrada;
   - cada pestaña abierta;
   - la segunda franja en la línea CI/CD;
   - el menú «Ver».
3. Los números de «Lo que se mide» para cada modelo.
4. La lista de archivos tocados. Confirma también que sin `&nav=` todo sigue igual que hoy.
5. Cuál recomiendas y por qué. Proponlo, no lo dejes como predeterminado.
~~~~
