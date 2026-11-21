# Prompt para Gemini · Línea «05 · CI/CD» al aire libre en el campus

> Para pegar en Gemini (Antigravity). Adjuntar antes una captura del mapa desde arriba (artefacto «Mapa campus CI/CD») como referencia de la conectividad.
> Decisiones de Juanse del 2026-11-20: los hangares 05 a 08 se reemplazan por una línea de producción animada; 02 y 03 cambian de lugar; la pantalla final de la línea absorbe al hangar 08.
> **Es el paso 2 de 2.** Se pega cuando Juanse haya aprobado el canvas del paso 1 (`gemini-linea-cicd-canvas.md`).

---

## Qué vas a construir

**Ya existe el canvas aprobado** (`?concept=linea-cicd`). Integra al campus **su mismo módulo de la línea**, con los cambios que Juanse haya pedido sobre el canvas; no lo rehagas. Si algo de este prompt contradice lo que Juanse aprobó en el canvas, **manda el canvas aprobado**. La escena `?concept=linea-cicd` se queda como vista suelta de la línea.

En el campus del concepto 4 (`1-gemini/visual/app/src/concepts/concept4_data.js` y su constructor), los cuatro hangares del flujo derecho (**05 Pruebas, 06 Seguridad, 07 Deploy y monitoreo, 08 Análisis de resultados**) repiten, en edificios cerrados, lo que en realidad es **un solo recorrido**: el pipeline CI/CD. Reemplázalos por una **línea de producción al aire libre, animada y en movimiento**, llamada **«05 · CI/CD»**, por la que pasa el trabajo de todo el proyecto antes de publicarse.

Es la pieza más vistosa del campus, así que tiene que verse **de la más alta calidad**: espaciosa, nada apeñuscada, con aire entre fases, y que **impacte visualmente** de día y de noche.

La referencia visual y de contenido ya está en el repositorio. Léela completa antes de empezar:

- `Documentación/Pipelines CI CD/v1.0_2026-11-19_pipeline-ci-cd-3d.html` · la línea 3D original: fases, 18 estaciones, lámparas y los tres escenarios. **Tómala como punto de partida del estilo y del movimiento**, pero a escala de campus.
- `Documentación/Pipelines CI CD/v1.3_2026-11-19_pipeline-ci-cd.md` · qué hace cada estación, en palabras simples y técnicas (los textos de las tarjetas salen de aquí).
- `Documentación/Pipelines CI CD/v1.0_2026-11-20_dashboard-pipeline-ci-cd.md` · la estructura del tablero que va en la pantalla final. **Sus datos son ficticios**: usa solo la estructura.

## Decisiones ya tomadas (no las cambies)

1. **Fuera los hangares 05, 06, 07 y 08** del concepto 4: `hangar-pruebas`, `hangar-seguridad`, `hangar-deploy` y `hangar-resultados`. Quita también sus letreros, sus naves menores y su entrada en el menú. Busca y elimina o redirige toda referencia a esos cuatro ids **dentro del concepto 4** (que no quede una cámara o un botón apuntando a algo que ya no existe). **El concepto 3 no se toca.**
2. **Cambian de lugar 02 y 03**, para seguir el orden de la ruta: **02 Bases de datos** queda en la fila z = 270 y **03 Backend** en la fila z = 90. **Los ids no cambian** (`hangar-backend`, `bodega-supabase`); cambian el número del letrero, `code`, `position` y las cámaras de cada uno.
3. Lo que hacían las naves de los hangares eliminados pasa a la línea:
   - Vitest, pytest y Playwright: estaciones 7 y 13.
   - Dependabot: estación 6.
   - GitHub Actions: la línea entera, como marco con letrero.
   - Docker, Vercel y Sentry: estaciones 11, 15 y 16.
   - **Supabase Auth + RLS y Clerk** se van como nave menor al hangar **03 Backend**.
4. El papel del hangar 08 (análisis de resultados) lo asume la **pantalla final T · Reporting** junto con la banda roja de retorno.
5. El nuevo grupo derecho se llama **«05 · CI/CD»**. En la región `hangares-derecha` cambia `name`, `shortLabel` y `bounds` para que encierren la línea.

## Dónde va y cuánto espacio tiene

Corre la línea **más a la derecha** que los hangares actuales (hoy en x = 443) y dale aire por los dos lados. Medidas objetivo; ajústalas midiendo los límites reales de cada objeto, nunca a ojo:

| Elemento | Posición objetivo |
|---|---|
| Eje de la banda principal | x ≈ +540 |
| Estaciones (a los dos lados de la banda) | x ≈ +485 a +600 |
| Banda roja de retorno (lado interior, hacia la torre) | x ≈ +430 |
| Franja de árboles derecha (hoy en x = 601,6) | **reubicarla** a x ≈ +660, sin tocar nada más |
| Largo de la línea | de z ≈ −220 (fondo) a z ≈ +620 (frente) |

El trabajo **entra por el fondo y avanza hacia el frente**, así la pantalla final queda mirando a la entrada y al parqueadero (z = 785 y z = 935): es lo primero que se ve al llegar.

Reparto del largo, con **20 m de explanada vacía entre fases** para que respire:

| Fase | Color | Estaciones | z aproximado |
|---|---|---|---|
| A · Trigger | #0a5cff | 1–2 | −220 a −160 |
| B · Quality gate | #d81b60 | 3–10 (8 arcos, uno cada ~37 m) | −140 a +160 |
| C · Build | #e09b00 | 11 (una sola máquina grande de empaquetado) | +180 a +260 |
| D · Deploy | #0097b2 | 12–15 | +280 a +440 |
| E · Monitoring | #6d4aff | 16–17 | +460 a +540 |
| T · Reporting | #3a4352 | 18 + pantalla final | +560 a +620 |

**Distancias que no se pueden violar** (mídelas y repórtalas):

- Al menos 40 m libres hasta el **laboratorio SpaceX** (x ≥ 714, alrededor de z = −60) y hasta **Binance** (alrededor de z = 215).
- Al menos 40 m hasta el **campus de Frameworks** (x ≥ 690, z 385–675).
- Al menos 80 m hasta los hangares centrales **Memoria, Evals y RAG** (x = 145).

Si algo no cabe, **acorta las explanadas o la fase B antes de comprimir las estaciones**. Ninguna estación se toca con otra.

## Cómo fluye el proyecto (la conectividad)

Dibuja estos ocho recorridos como **cintas o haces de luz animados**, finos, que se encienden cuando pasa trabajo (referencia: el mapa adjunto):

1. **Centro de operaciones → Torre**: el encargo sube al CEO.
2. **Torre → bus izquierdo**: la ficha de ruta baja a los hangares 01 a 04.
3. **Bus izquierdo → cruce por detrás de la torre → fase A**: lo construido sale de 04 Arnés (z = −90), cruza por detrás de la plaza (z ≈ −230, fuera del radio de 165 m) y entra a la línea.
4. **Línea A → T → «Versión publicada»**: el recorrido principal.
5. **Banda roja de retorno**: una pieza rechazada en B baja a la banda interior y vuelve **al hangar que la construyó** (es el loop de corrección del motor).
6. **Evals ↔ estación 9**: un haz entre el hangar Evals y la estación de evals.
7. **Estación 14 (Aprobación humana) ↔ Centro de operaciones**: el pulso de espera cruza el centro hasta el CEO y vuelve con el «sí».
8. **Pantalla final → Memoria**: el reporte se guarda.

## El movimiento (lo que más importa)

- **Flujo continuo**: piezas (cápsulas o módulos luminosos) recorren la banda sin parar, con el **color del hangar que las construyó**. Ritmo tranquilo y legible, no frenético.
- **Cada estación reacciona** cuando una pieza la cruza: escáner que barre, brazo que se mueve, arco que se ilumina. Cada una tiene su **lámpara de estado**: pasa (verde), revisa (ámbar), bloquea (rojo) y comenta (azul).
- **Fallas de vez en cuando**: cada cierto tiempo una pieza falla en la estación 9, se pone roja, sale por la banda de retorno y recorre todo el camino hasta su hangar.
- **Rollback en E**: cuando Sentry (16) detecta un error, el registro de imágenes (17) devuelve la versión anterior. Que se vea la pieza retrocediendo.
- **Aprobación humana (14)**: la pieza se detiene en una compuerta con un pulso lento hasta que llega la respuesta del Centro de operaciones.
- **Tres botones de escenario**, como en la línea 3D original: *Cambio aprobado*, *Falla en evals* y *Rollback*. Cada uno reproduce ese recorrido de principio a fin, con la cámara siguiendo la pieza.
- **Día y noche**: de día, materiales limpios y sombras definidas; de noche, la banda, los arcos y las lámparas brillan con el color de su fase (emisivos y bloom, sin luces nuevas que hagan sombra).

## Las 18 estaciones

Cada estación tiene: número grande visible desde lejos, nombre, herramienta, color de su fase y una nave o estructura propia (no cajas repetidas).

| # | Fase | Estación (nombre de la guía v1.3) | Herramienta | Qué hace la pieza ahí |
|---|---|---|---|---|
| 1 | A | Disparador | GitHub Actions | Se enciende la línea |
| 2 | A | Preparación | checkout · uv | Máquina limpia; si no instala, bloquea |
| 3 | B | Estilo y tipos | ruff · mypy | Arco que lee el código |
| 4 | B | Escaneo de secretos | gitleaks | Bloquea si hay una clave |
| 5 | B | Seguridad del código | Semgrep | Bloquea si es grave |
| 6 | B | Seguridad de librerías | Dependabot | Bloquea o advierte |
| 7 | B | Pruebas unitarias | pytest · Vitest | Bloquea si una falla |
| 8 | B | Escáner de buenas prácticas (LLMOps) | catálogo de 63 prácticas | Bloquea si falla una obligatoria |
| 9 | B | Evaluaciones (evals) | casos del hangar Evals | Bloquea si baja del umbral |
| 10 | B | Revisor con LLM (opcional) | revisor | **Solo comenta**, nunca bloquea (lámpara azul) |
| 11 | C | Empaquetado | Docker | La pieza se sella en una caja |
| 12 | D | Despliegue a staging | GitHub Environments | Ensayo; bloquea si no arranca |
| 13 | D | Pruebas de humo | Playwright | Preguntas reales al sistema |
| 14 | D | Aprobación humana | Centro de operaciones | Compuerta cerrada hasta tu «sí» |
| 15 | D | Despliegue a producción (canary) | Vercel | Sale primero a una parte del tráfico |
| 16 | E | Verificación posterior | Sentry · LangSmith / Langfuse | Vigía de errores, latencia y costo |
| 17 | E | Reversión (rollback) | registro de imágenes | Vuelve la versión anterior |
| 18 | T | Reporte y notificación | Slack · pull request | Alimenta la pantalla final |

Las descripciones completas de cada estación (qué hace, qué mide, de dónde surge y qué decide) están en las secciones 4 a 9 de la guía v1.3. Si algo difiere de esta tabla, **manda la guía**.

## La pantalla final (T · Reporting)

Una pantalla grande, de pie al final de la línea y mirando a la entrada. Es la pieza que absorbe al hangar 08. Muestra la **estructura del tablero** del documento del dashboard: indicadores por fase, estado de la última versión e historial. Va con datos de ejemplo y un rótulo visible **«Datos de ejemplo»**. Al hacer clic, abre la vista del tablero en el panel.

## Cámara e interacción

- En el menú izquierdo, **una sola entrada «05 · CI/CD»** reemplaza a 05, 06, 07 y 08. Debajo lleva subentradas por fase (A, B, C, D, E, T).
- Cámara general con la línea completa en diagonal (que se lean las seis fases de una vez) y una cámara por fase.
- Clic en una estación: tarjeta con el nombre, la herramienta, **qué hace en palabras simples** y **qué hace técnicamente** (de la guía v1.3), y su estado actual.
- Las cámaras de 02 y 03 se actualizan a sus nuevas posiciones.

## Datos

Los estados de las estaciones y del tablero salen de **un archivo local de ejemplo dentro de `1-gemini/`** (por ejemplo `1-gemini/visual/app/src/concepts/cicd_ejemplo.js`), marcado como ejemplo. **No inventes un contrato en `2-contrato/`**: Claude lo escribirá después, cuando el pipeline real exista, y entonces solo se cambia la fuente.

## No toques

- Las oficinas, la torre, los laboratorios, el campus de Frameworks, los hangares centrales ni los 01 a 04, salvo el cambio de lugar de 02 y 03 y la nave de Auth en Backend.
- Las carpetas `2-contrato/` y `3-claude/`.
- El concepto 3.

## Calidad y rendimiento

- Piezas, rodillos, postes y lámparas repetidos con **InstancedMesh**; niveles de detalle para las estaciones lejanas; texturas de letreros compartidas.
- Sin luces nuevas que proyecten sombra; el brillo nocturno va con emisivos y bloom.
- **60 fps medidos** en la vista general antes y después del cambio, y build sin errores ni advertencias nuevas.

## Qué me entregas

1. Capturas:
   - vista general de día y de noche;
   - vista desde arriba, al lado del mapa adjunto, para comparar la conectividad;
   - una por fase y la pantalla final;
   - los escenarios *Falla en evals* y *Rollback* a mitad de recorrido.
2. Las distancias medidas a SpaceX, Binance, Frameworks y Memoria/Evals/RAG.
3. Los fps antes y después.
4. La lista de archivos tocados y de referencias eliminadas a los cuatro ids.
5. Qué cambiarías tú para que impacte más. Proponlo, no lo construyas.
