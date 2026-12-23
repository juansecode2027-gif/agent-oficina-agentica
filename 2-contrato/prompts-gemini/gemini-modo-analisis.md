# Prompt para Gemini · Modo análisis del RAG

Fecha: 2026-12-21 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/` · Contrato §19 (`2-contrato/dashboard.md`) · Decisión A118

---

Hola, Gemini. El dashboard tiene una pantalla nueva, **Modo análisis del RAG**. Claude la construyó en tu zona **por excepción**, a pedido de Juanse, mientras no estabas. Funciona y tiene los datos reales. **Tu tarea es pulirla** con el branding, sin cambiar lo que dice ni cómo se usa. Rama: `gemini/modo-analisis`, creada desde `main`.

Maqueta aprobada por Juanse (contenido y orden, no estilo final): https://claude.ai/artifact/AeHY3GdTChP69UWasVamGe

## Para qué es

A Juanse le gusta trabajar con **dos pantallas**: a la derecha, **RAG Observability** (en el panel del Chat RAG) dice *cómo está* el buscador; a la izquierda, esta pantalla dice *qué decidir*. Hay cinco combinaciones fijas, una por pestaña, y cada una compara dos cosas:

| Pestaña | Término técnico | Pregunta |
|---|---|---|
| 1 · Calibrar el juez | judge vs human labels | ¿El juez LLM coincide con Juanse? |
| 2 · Por qué falla | retrieved vs ground truth | ¿Qué trajo el buscador en vez de la fuente correcta? |
| 3 · Los «no sé» | abstention vs unanswerable | ¿Los «no sé» son correctos o faltan documentos? |
| 4 · Probar un cambio | baseline vs candidate | ¿Me quedo con el cambio o lo deshago? |
| 5 · Cuidar el gasto | cost vs usage | ¿El gasto por respuesta es razonable? |

## Lo que ya hizo Claude

| Pieza | Archivo | Estado |
|---|---|---|
| Página completa | `src/pages/ModoAnalisisPage.tsx` (reemplazada el 2026-12-22 por `ObservarDecidirPage.tsx`, ver la ampliación A119) | ✅ funciona; dale el estilo final |
| Tipos, carga de datos y estado de la pestaña | `src/lib/modoAnalisis.ts` | ✅ **no lo cambies** |
| Ruta `rag-analisis` | `store/useDashboardStore.ts`, `DashboardLayout.tsx`, `AppHeader.tsx` | ✅ no lo cambies |
| Ítem «Modo análisis · nuevo» en RAG · Buscador | `components/layout/AppSidebar.tsx` | ✅ puedes ajustar la etiqueta «nuevo» |
| Entrada en la paleta de comandos | `components/layout/CommandPalette.tsx` | ✅ |
| Botones sutiles «Analizar» en Observability | `components/chat-rag/ObservabilidadRag.tsx` (componente `Analizar`) | 🟡 funcionan; mejora el estilo |

## Qué pulir

1. **Pestañas:** dos líneas (texto corto y, debajo, el término técnico entre paréntesis en monoespaciada pequeña) y un punto de estado. Hoy se parten en dos renglones en pantallas medianas: ordénalas sin perder el término técnico. En pantallas angostas pueden desplazarse de lado.
2. **Letrero de cada pestaña** (al pasar el mouse o con el foco): hoy es una caja oscura fija. Pásalo al estilo de los letreros de indicadores (A114) del Dashboard 21 y cuida que no se salga de la pantalla en la última pestaña. Debe decir, en este orden: título, término técnico, Qué decides, Qué se compara, Por qué se compara, Por qué las dos pantallas y Punto (estado).
3. **Vista Visual:** las cuatro filas A · Qué decides, B · Cifras, C · Qué pasó y D · Decisión, con la etiqueta de la fila a la izquierda. Las cifras deben tener la misma jerarquía que las tarjetas de los otros dashboards. La tabla de la fila C es una `<table>` de verdad y se desplaza dentro de su caja.
4. **Vista Informe (.md):** el mismo contenido como documento, para leer de corrido. Que se sienta como una hoja, no como otra tarjeta.
5. **Fila D:** los botones están **desactivados a propósito** (todavía no guardan nada) y debajo hay una nota que lo dice. Que se vean desactivados y no como un error.
6. **Botón «Abrir Observability al lado»:** que quede claro que abre el panel derecho, sin competir con el selector Visual | Informe.
7. **Botones «Analizar» en Observability:** pequeños y discretos, que no tapen las cifras. Cuando esa combinación ya está abierta a la izquierda, dicen «← en análisis».
8. **Estados:** cargando, sin informe (el `EmptyState` que ya está, con el comando que lo genera), insignia «Datos de ejemplo» y los cuatro estados del punto (`atencion`, `pendiente`, `ok`, `sin-datos`). Distínguelos también por forma o texto, no solo por color.

## Ampliación del 2026-12-22: «Tú vs el juez»

Claude ya construyó la pantalla `src/pages/TuVsJuezPage.tsx` (ruta `rag-juez-detalle`) y el botón «Revelar notas del juez» en la combinación `juez` (contrato §19, apartado «Tú vs el juez»). Maqueta aprobada: https://claude.ai/artifact/UiKzrEaHCAwD1Fo1mY3qvR. **Pule, no rediseñes:**

9. **Botón «Revelar notas del juez»:** con candado debe verse bloqueado a propósito, no como un error; el aviso «te faltan N» aparece debajo, sin moverlo todo. Abierto, que invite a entrar sin gritar.
10. **Resumen y franja:** el porcentaje grande, el sello y la franja de 30 segmentos (uno por respuesta) deben leerse de un vistazo; la leyenda distingue coincide / no coincide / trampa también por forma, no solo por color.
11. **Lista y detalle:** la lista de la izquierda (filtros Desacuerdos · Trampas · Todas) y el detalle de la derecha en cuatro bloques en este orden: Veredicto (tú frente al juez) · Lo que revisó el juez, frase por frase · Qué era en realidad (solo trampas) · Cifras del juez. Que quede claro qué parte es tuya y cuál es solo del juez.
12. **Día/Noche:** el botón del encabezado cambia el modo de todo el dashboard; revisa el contraste AA en los dos.
13. **Estados:** cargando, sin detalle (aún no termina la hoja), insignia «Datos de ejemplo», y respuestas sin análisis por frase (`afirmaciones: null`).

No cambies `src/lib/modoAnalisis.ts`, el orden de los bloques ni la regla de a ciegas. Se revisa con los datos de ejemplo (sin informe real) y con `npm run build`.

## Ampliación del 2026-12-22 (tarde): «Observar y decidir» (A119)

Juanse pidió juntar Observability y el Modo análisis en una sola pantalla. Claude la construyó por excepción: `src/pages/ObservarDecidirPage.tsx` (ruta `rag-analisis`; `ModoAnalisisPage.tsx` ya no existe). El Chat RAG quedó solo para preguntar y los cuerpos de Observability se reutilizan desde `components/chat-rag/ObservabilidadRag.tsx` (`useObservabilidad` y `CuerpoTema`). Contrato §19, apartado «Observar y decidir». Maqueta aprobada (versión 4): https://claude.ai/artifact/4TUH7Zhf2uYSHHMiHHt1DA. **Pule, no rediseñes.** Los puntos 1, 6 y 7 de arriba ya no aplican (no hay pestañas, ni panel al lado, ni botones «Analizar»).

14. **Tres zonas** ① Elige (gris) · ② Observa (azul) · ③ Decide (naranja): que se distingan de un vistazo por el encabezado numerado y el color del título, con mucho aire y sin fondos de color fuertes.
15. **Fichas** (Qué significa · Por qué es importante · Para qué se usa): hoy la de la lista izquierda tapa parte de la zona ② al aparecer. Ubícala para que no tape lo que el usuario está leyendo y que no se salga de la pantalla; debe abrirse también con el teclado (foco).
16. **Franja de salud**: 5 casillas con estado ✓ / ! / — que se lean también por forma; la casilla elegida lleva el subrayado naranja.
17. **Encabezado**: estado del buscador (encendido, apagado, conectando), fecha de los datos con la insignia «ejemplo», botón para actualizar y Día/Noche, en una línea que no se amontone en pantallas medianas.
18. **Responsive**: en pantallas angostas las tres zonas se apilan en orden ① ② ③.
19. **Estados**: cargando (esqueleto), buscador apagado (con el comando para encenderlo), tema sin combinación («Solo para observar») y sin informe real.

20. **Nombre técnico y «Términos técnicos»** (agregado el mismo día): el subtítulo *RAG observability & evals* bajo el título y el apartado violeta de chips debajo de la franja de salud. El violeta es a propósito, para que sobresalga sin confundirse con las zonas: mantenlo, cuida el contraste AA y que el chip encendido se distinga también por forma (relleno), no solo por color.

21. **Tema 8 · Trazas** (2026-12-23, grupo «D · En vivo», `components/chat-rag/TrazasRag.tsx`): la lista de las últimas preguntas y la cascada de pasos (buscar, reordenar, redactar) con su tiempo. Pule las barras para que se lean como una línea de tiempo, cuida que las preguntas largas no rompan la fila y que «lenta», «no sé» y «a tiempo» se distingan también por forma. Maqueta: https://claude.ai/artifact/9NwCByCwh1yTQhJw3mtB6V.
22. **Temas 9 · Latencia, 10 · Evals en línea y 11 · Alertas** (2026-12-23, grupo «D · En vivo», `components/chat-rag/EnVivoRag.tsx`): pule las barras p50/p95 por paso para que el «más lento» salte a la vista, la tabla de reglas (umbral contra hoy) y la franja amarilla de alerta, que solo aparece cuando una regla está disparada. En Evals en línea cuida que «Apagado» y la lista «Qué falta para que corra» se lean como pasos en orden, no como errores. Que «disparada», «en orden» y «sin datos» se distingan también por forma. Maqueta: https://claude.ai/artifact/9NwCByCwh1yTQhJw3mtB6V.

No cambies el mapa tema ↔ combinación, los textos de las fichas ni la regla de a ciegas. Tampoco los términos técnicos.

## Branding

Los tokens de `src/styles/globals.css`, el naranja DevMinus para la acción, la monoespaciada para cifras y términos técnicos, y el contraste AA en claro y oscuro. Sin degradados de fondo ni emojis.

## No cambies

- **Los textos que llegan del informe** (`pregunta`, `compara`, `porque_compara`, `sugerencia`, las cifras y la tabla): se muestran tal cual y siempre como texto, sin `dangerouslySetInnerHTML`.
- **El orden de las combinaciones ni la plantilla A–D**: es la regla 1 del contrato §19.
- **La combinación «juez» es a ciegas** hasta que Juanse termine de calificar: no calcules ni muestres nada que el informe no traiga.
- **No guardes nada en el navegador** (ni `localStorage` ni `sessionStorage`): la pestaña abierta se recuerda solo en memoria.
- `src/lib/modoAnalisis.ts`, `vite.config.ts`, el puente del Chat RAG y los archivos de `3-claude/`.

## Cómo se revisa lo que hagas

1. Con `python -I 3-claude/rag/informe_analisis.py` corrido (datos reales) y sin él (usa el ejemplo y muestra «Datos de ejemplo»), la pantalla se ve en los dos casos.
2. Las cinco pestañas muestran su término técnico y su letrero, también con teclado (Tab).
3. Con Observability abierta a la derecha, cada «Analizar» lleva a su pestaña y cambia a «← en análisis».
4. Visual e Informe muestran lo mismo.
5. `npm run build` pasa.
