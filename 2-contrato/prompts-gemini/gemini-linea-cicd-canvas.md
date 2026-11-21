# Prompt para Gemini · Canvas de la línea «05 · CI/CD» (primero el canvas, después el campus)

> Redactado por Claude el 2026-11-20 a pedido de Juanse. Es el **paso 1 de 2**. Gemini construye la línea CI/CD como una escena propia (el canvas) sin tocar el campus. Juanse la revisa y, cuando la apruebe, se pega el **paso 2**: `gemini-linea-cicd-campus.md`, que la integra al campus del concepto 4 (decisión A83). Solo visual: no cambia el contrato.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta la captura del mapa desde arriba (`https://claude.ai/artifact/HC8EaAJXJUv8vwi5FGnKy6`, vista «La línea de cerca»).
2. Pega todo lo que está dentro del bloque.
3. Revisa el canvas. Si quieres cambios, se los pides a Gemini sobre el mismo canvas. Cuando te guste, pega el paso 2.

## Prompt

~~~~markdown
# Línea «05 · CI/CD»: primero un canvas para revisarla, después el campus

## Qué te pido
Construye la **línea de producción CI/CD al aire libre** como una **escena propia**: `?concept=linea-cicd`, registrada en `concepts/registry.js`. Así Juanse la revisa y la aprueba **antes** de que entre al campus. Deja también **un canvas de revisión**: un artefacto con capturas y un recorrido corto de la escena.

**En este paso no toques el campus.** El concepto 4, sus hangares, la torre y las demás escenas se ven exactamente igual que antes. La integración al campus es el paso siguiente y te la paso cuando Juanse apruebe.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y entrega.

**Constrúyela para reutilizarla.** La línea va en su propio módulo (por ejemplo `concepts/cicd_line/`), con sus estaciones, la banda, las piezas, las animaciones y los escenarios. Recibe su posición y su orientación como parámetros. En el paso 2 se importa ese mismo módulo dentro del campus: no se rehace nada.

## La referencia
Lee completos estos tres documentos antes de empezar:
- `Documentación/Pipelines CI CD/v1.0_2026-11-19_pipeline-ci-cd-3d.html`: la línea 3D original de Juanse. **Es el punto de partida del estilo y del movimiento**: llévala a la calidad máxima y a escala de campus.
- `Documentación/Pipelines CI CD/v1.3_2026-11-19_pipeline-ci-cd.md`: qué hace cada estación (de aquí salen las tarjetas).
- `Documentación/Pipelines CI CD/v1.0_2026-11-20_dashboard-pipeline-ci-cd.md`: la estructura del tablero de la pantalla final. **Sus datos son ficticios**: usa solo la estructura.

La imagen adjunta es el plano desde arriba: así quedará la línea en el campus.

## La escena
- **Las mismas medidas que tendrá en el campus**, para que el paso 2 sea solo importarla. Eje de la banda en x = +540. Largo de z = −220 (fondo, por donde entra el trabajo) a z = +620 (frente, donde está la pantalla final).
- **Vecinos de referencia, como volúmenes grises sencillos y semitransparentes**, solo para ver la escala y el aire. No son edificios de verdad ni llevan detalle. Mételos en un grupo que se pueda apagar con un botón «Ver vecinos»:

  | Vecino | Centro (x, z) | Tamaño (ancho × fondo, m) |
  |---|---|---|
  | SpaceX | (839, −60) | 250 × 141 |
  | Binance | (839, 215) | 250 × 141 |
  | Campus de Frameworks | de x 690 a 1245 | z 385–675 |
  | Memoria | (145, 270) | 132 × 82 |
  | Evals | (145, 475) | 132 × 82 |
  | RAG | (145, 665) | 132 × 82 |
  | Torre | (0, 0) | 120 × 120, alta |

- **Franja de árboles** en x ≈ +660, a lo largo de la línea.
- **Piso** tipo explanada urbana de Dubái: claro, con juntas y bordes que marquen cada fase. Nada de un plano verde vacío.
- Cielo y luz con los **modos Mediodía, Atardecer dorado y Noche**, igual que el resto de la app.

## Espacio: que respire
Debe verse **amplia, nada apeñuscada**:
- **20 m de explanada vacía entre fases**.
- Estaciones a los dos lados de la banda, en x ≈ +485 a +600. Banda roja de retorno en el lado interior, en x ≈ +430.

| Fase | Color | Estaciones | z aproximado |
|---|---|---|---|
| A · Trigger | #0a5cff | 1–2 | −220 a −160 |
| B · Quality gate | #d81b60 | 3–10 (8 arcos, uno cada ~37 m) | −140 a +160 |
| C · Build | #e09b00 | 11 (una sola máquina grande de empaquetado) | +180 a +260 |
| D · Deploy | #0097b2 | 12–15 | +280 a +440 |
| E · Monitoring | #6d4aff | 16–17 | +460 a +540 |
| T · Reporting | #3a4352 | 18 + pantalla final | +560 a +620 |

Ninguna estación se toca con otra. Mide la distancia a los vecinos: al menos **40 m** libres hasta SpaceX, Binance y Frameworks, y **80 m** hasta Memoria, Evals y RAG.

## Las 18 estaciones
Cada estación lleva un número grande visible desde lejos, su nombre, su herramienta, el color de su fase y una **nave o estructura propia**: nada de cajas repetidas.

| # | Fase | Estación | Herramienta | Qué hace la pieza ahí |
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
| 14 | D | Aprobación humana | Centro de operaciones | Compuerta cerrada hasta el «sí» |
| 15 | D | Despliegue a producción (canary) | Vercel | Sale primero a una parte del tráfico |
| 16 | E | Verificación posterior | Sentry · LangSmith / Langfuse | Vigía de errores, latencia y costo |
| 17 | E | Reversión (rollback) | registro de imágenes | Vuelve la versión anterior |
| 18 | T | Reporte y notificación | Slack · pull request | Alimenta la pantalla final |

Un marco o pórtico con el letrero **«05 · CI/CD · GitHub Actions»** enmarca la entrada de la línea. Si algún dato difiere de la guía v1.3, **manda la guía**.

## El movimiento (lo que más importa)
- **Flujo continuo:** piezas luminosas (cápsulas o módulos) recorren la banda sin parar, con un color por origen (Frontend, Bases de datos, Backend, Arnés). El ritmo es tranquilo y legible, no frenético.
- **Cada estación reacciona** cuando una pieza la cruza: un escáner que barre, un brazo que se mueve, un arco que se ilumina. Su **lámpara de estado** cambia: pasa (verde), revisa (ámbar), bloquea (rojo) o comenta (azul).
- **Fallas de vez en cuando:** una pieza falla en la 9, se pone roja, baja a la banda de retorno y sale de la escena por el fondo, hacia los hangares que construyen.
- **Rollback en E:** Sentry (16) detecta un error y el registro de imágenes (17) devuelve la versión anterior. Que se vea retroceder.
- **Aprobación humana (14):** la pieza espera en una compuerta con un pulso lento. Un haz sale hacia el centro del campus (donde estará el Centro de operaciones) y vuelve con el «sí».
- **Tres botones de escenario:** *Cambio aprobado*, *Falla en evals* y *Rollback*. Cada uno reproduce su recorrido completo con la cámara siguiendo la pieza.
- **De noche**, la banda, los arcos y las lámparas brillan con el color de su fase. Usa emisivos y bloom, sin luces nuevas que proyecten sombra.

## La pantalla final (T · Reporting)
Una pantalla grande, de pie al final de la línea. Muestra la **estructura del tablero**: indicadores por fase, estado de la última versión e historial, con el rótulo **«Datos de ejemplo»**. Los datos salen de un archivo local de ejemplo (por ejemplo `concepts/cicd_line/cicd_ejemplo.js`). **No inventes un contrato en `2-contrato/`.**

## Cámara e interacción
- **Vista de llegada:** la línea completa en diagonal, con las seis fases a la vista.
- Botones para saltar a cada fase (A, B, C, D, E, T).
- Al hacer clic en una estación se abre una tarjeta con su nombre, su herramienta, **qué hace en palabras simples** y **qué hace técnicamente** (de la guía v1.3), y su estado.

## Calidad y rendimiento
- **Calidad HD aprovechando la tarjeta gráfica:** materiales físicos (PBR), sombras suaves, mapeo de tonos y antialiasing.
- **InstancedMesh** para piezas, rodillos, postes y lámparas, niveles de detalle para lo lejano y texturas de letreros compartidas.
- **60 fps medidos** en la vista de llegada. El build termina sin errores ni advertencias nuevas.

## Qué me entregas
1. La escena `?concept=linea-cicd` funcionando y su **canvas de revisión** (capturas y recorrido corto).
2. Capturas:
   - vista de llegada de día y de noche;
   - vista desde arriba, al lado del mapa adjunto;
   - una por fase y otra de la pantalla final;
   - *Falla en evals* y *Rollback* a mitad de recorrido.
3. Las distancias medidas a los vecinos y los fps.
4. La lista de archivos creados. Confirma también que el concepto 4 y las demás escenas no cambiaron.
5. Qué cambiarías tú para que impacte más. Proponlo, no lo construyas.
~~~~
