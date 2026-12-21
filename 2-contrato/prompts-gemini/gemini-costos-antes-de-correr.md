# Prompt para Gemini · Costos: bloque «Antes de correr»

Fecha: 2026-12-21 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/` · Contrato §17 (`2-contrato/dashboard.md`) · Decisiones A112 y A113

---

Hola, Gemini. La oficina ya tiene una **calculadora de gasto**: antes de mandar un trabajo, dice cuánto **podría** gastar cada departamento, con tres números (mínimo, típico y máximo) y sin gastar nada. Claude ya genera los datos **y ya dejó una versión mínima del bloque** en la página 6 · Costos (PR #168, a pedido de Juanse). **Tu tarea es mejorarla**: completarla y darle el branding. Rama: `gemini/costos-antes-de-correr`, creada desde `main`.

La maqueta que Juanse aprobó (contenido y orden, no estilo final): https://claude.ai/artifact/UAFKVefAPfdS2XKeGizLgR

## Para qué es

Hoy la página Costos solo mira **hacia atrás**: lo que ya se gastó. Este bloque mira **hacia adelante**: cuánto podría costar un trabajo antes de mandarlo, para decidir con información y cuidar el plan de Claude de Juanse.

## Dónde está hoy

- Componente: `src/components/dashboard/AntesDeCorrerBlock.tsx`.
- Montado en `src/pages/CostosPage.tsx` (DASHBOARDS › Govern › 6 · Costos), **entre las tarjetas de arriba y «Gasto estimado en el tiempo»**, solo en los alcances de oficina (`!esProyectos`). Déjalo en ese lugar. No es una sección nueva: no agregues botón ni ruta en el menú.

## Qué ya hizo Claude y qué falta

| Pieza | Estado |
|---|---|
| Carga de datos y «sin datos = no se muestra» | ✅ hecho |
| Selector Pequeño · Mediano · Grande (con `role="radio"`) | ✅ hecho, mejora el estilo |
| Tres tarjetas mínimo, típico y máximo | 🟡 hechas con colores de Tailwind sueltos (`emerald`, `amber`, `rose`); pásalas a los tokens y al naranja DevMinus |
| Tabla por departamento con ⚠ del freno | 🟡 falta la columna **Pasos**, la columna **Rango** (punto 4) y la **fila de total** al pie |
| Encabezado | 🟡 muestra `pregunta`; falta la etiqueta «Nuevo» y la línea del punto 1 |
| «Estimado frente a real» | 🟡 hoy es una lista; pásala a tabla y agrega la etiqueta «Después» |
| Avisos | ✅ hecho |
| Estados | 🟡 falta el de **error** (una línea, sin romper la página) |

Puedes reescribir el componente por dentro todo lo que haga falta, pero **conserva su nombre, su archivo y el lugar donde se monta**.

## Los datos

- Pídelos **además** de `costos`, siempre con el alcance `oficina-ai`: `fetchSectionData("oficina-ai", "antes-de-correr")`. Llegan de `/__dashboard/real/oficina-ai/antes-de-correr.json` y, si no existe, de `/__dashboard/ejemplo/oficina-ai/antes-de-correr.ejemplo.json`.
- Si no llega ninguno, **no muestres el bloque** y deja el resto de Costos igual.
- El formato completo está en el contrato §17. Lo esencial: `tamanos[]`, `tamano_por_defecto`, `por_tamano.<tamano>.filas[]` y `.total`, `base.texto`, `frente_a_real[]`, `avisos[]`.

## Cómo debe quedar (lista completa)

1. **Encabezado:** título «Antes de correr», una etiqueta pequeña «Nuevo» y una línea: «Cuánto podría gastar cada departamento en un trabajo, antes de mandarlo. No gasta tokens.»
2. **Selector de tamaño del encargo:** Pequeño · Mediano · Grande (empieza en `tamano_por_defecto`). Botones de verdad, accesibles con teclado, con el elegido marcado. Cambia solo lo que se ve; no pide nada al servidor.
3. **Tres tarjetas de resumen** con `total.tokens`: Mínimo («todo sale bien»), Típico («una corrección», el más destacado, con `≈ US$ … de referencia` pequeño debajo) y Máximo («cortado por el freno»).
4. **Tabla** en una `<table>` de verdad, una fila por elemento de `filas[]`, **en el orden en que llegan**: Departamento (`nombre`), Pasos (`pasos.minimo`–`pasos.maximo`), Mínimo, Típico (en negrita), Máximo (freno), y una columna **Rango**: barra del mínimo al máximo con una marca en el típico, todas las filas en la misma escala (la del `tokens.freno` más alto). Fila de total al pie. En pantallas angostas, la tabla se desplaza dentro de su caja.
5. **Avisos:** `base.texto` y cada uno de `avisos[]`, como notas cortas debajo de la tabla.
6. **«Estimado frente a real»** debajo del bloque, con la etiqueta «Después»: si `frente_a_real` está vacío, «Sin corridas reales todavía. Aparece sola con la primera.»; si trae filas, una tabla con Departamento, Estimado (típico), Real (mediana), Corridas y Desvío (`desvio_pct` con signo, por ejemplo «+15,2 %»).
7. **Estados:** cargando (esqueleto), sin datos (el bloque no aparece) y error (una línea, sin romper la página).

## Branding

Los tokens de `src/styles/globals.css` y los componentes que ya existen en Costos. Números en la fuente monoespaciada que ya usa la página, con punto de miles («129.132»). Mínimo verde, típico naranja DevMinus y máximo rojo, **con distinta luminosidad** (que se distingan en blanco y negro) y siempre con su palabra al lado: nunca solo el color. Claro y oscuro con contraste AA. Sin degradados de fondo ni emojis.

## No cambies

- Lo que Costos ya muestra (tarjetas, gráfico, tabla por agente, escenarios) ni de dónde lo saca.
- Ningún botón que corra o calcule algo: correr un trabajo se hace desde la terminal.
- Los textos de `base.texto` y `avisos[]`: muéstralos tal cual llegan.
- `vite.config.ts`, el puente del Chat RAG y los archivos de `3-claude/`.

## Ampliación del 2026-12-21: «Después» (A114)

Debajo de «Antes de correr» ya hay una versión mínima de **«Después · ¿qué tan bien pronosticamos?»** en `src/components/dashboard/DespuesBlock.tsx` (la monta `AntesDeCorrerBlock` cuando llega `despues`). Compara cada corrida con el pronóstico que se guardó al lanzarla y muestra cómo se ajusta solo. Maqueta aprobada: https://claude.ai/artifact/9xeg4YWnYgc1KtXkW8Fi4c · Formato: contrato §17, apartado `despues`.

Mejóralo igual que el resto: tokens del branding en vez de los colores sueltos de Tailwind (`emerald`, `orange`, `rose`), la franja de la zona buena y las barras con distinta luminosidad, el gráfico accesible (hoy es `role="img"` con una etiqueta), y la «corrida de cerca» con mejor tipografía. Conserva el nombre del componente y lo que dice cada texto de ayuda. Con `despues.resumen.corridas_medidas` en 0 debe verse «Sin corridas reales todavía».

## Cómo se revisa lo que hagas

1. Con `python -I 3-claude/memoria/dashboard.py` encendido una vez (genera los datos reales) y sin él (usa el ejemplo), Costos muestra el bloque en los dos casos.
2. Al cambiar el tamaño cambian los números de AI Engineering y Frontend; los demás pueden quedar iguales.
3. Borrando los dos archivos, Costos se ve como antes, sin el bloque y sin errores en la consola.
4. Con teclado se llega al selector y se cambia de tamaño.
5. `npm run build` pasa.
