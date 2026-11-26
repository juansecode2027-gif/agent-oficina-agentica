# Prompt para Gemini · Dashboards de AI Engineering (fase 2)

Fecha: 2026-11-26 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/` · Va después de `gemini-atlas-boton-dashboards-ai-engineering.md`

---

Hola, Gemini. Ya existe el botón «AI Eng» del Atlas, que abre el dashboard con `&departamento=ai-engineering`. Ahora toca **construir esos dashboards**: los mismos 20 del general, con solo los datos del piso AI Engineering y LLMOps, y una pantalla extra de **Esfuerzo**. Juanse quiere que se vea **muy limpio, muy ordenado y agradable a la vista, sin perder el branding**.

## Los datos ya están

Claude dejó un archivo por dashboard en `2-contrato/datos-ejemplo/dashboard/ai-engineering/`:

- `indice.ejemplo.json`: los 20, con número, ruta, título, fase y clase.
- `<ruta>.ejemplo.json` (por ejemplo `llmops.ejemplo.json`): `titulo`, `pregunta`, `fase`, `clase`, `kpis[]` y `bloques[]`.
- `esfuerzo.ejemplo.json`: la comparación entre hacerlo sin framework y con Langfuse.

El alcance es `ai-engineering`. Úsalo con el mismo mecanismo de `DashboardDataSource.ts`: primero lo real (`3-claude/memoria/feed/dashboard/ai-engineering/`) y después el ejemplo. **No inventes cifras.** Si un valor viene `null`, se muestra «—» con su detalle.

**Cada indicador y cada bloque trae `origen`**, y eso es lo más importante de la pantalla:

| `origen` | Qué significa | Cómo se ve |
|---|---|---|
| `real` | Ya hay dato hoy | Normal, color pleno |
| `generador` | Sale de archivos; falta el programa que los lee | Normal, con etiqueta |
| `corridas` | Saldrá sin framework cuando la fábrica corra | Valor «—» y una nota corta de qué aparecerá |
| `framework` | Solo existe con Langfuse | Atenuado en modo «Sin framework»; normal en «Con Langfuse» |

Cada bloque trae `tipo` (`tabla`, `barras`, `kv`, `lista`, `texto`, `vacio`, `pasos`, `puestos`, `avance`, `practicas`, `familias`), `ancho` (`medio` o `completo`), su `contenido` y `como_se_construye` (qué pieza hay que hacer a mano, su talla y si ya existe, y qué reemplazaría el framework).

## Dirección visual: limpio, ordenado y amable con la vista

**Branding: no se toca.**
- Usa solo los tokens de `src/styles/globals.css` (`--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--action`, `--chart-1..5`, `--state-*`). **No agregues colores sueltos.**
- El naranja DevMinus `#F26B21` queda solo en la marca, en la píldora de «Datos del piso» y en el elemento activo de la barra lateral.
- Se mantienen las mismas fuentes, el modo claro y el oscuro.

**Colores de origen: suaves, nunca chillones.**
- Los cuatro orígenes son puntos de 8 px y etiquetas pequeñas, no fondos de tarjeta completos.
- Define 4 tokens nuevos en `globals.css`, con versión clara y oscura, desaturados y con contraste AA sobre `--surface`: `--origen-real` (verde salvia), `--origen-generador` (ámbar suave), `--origen-corridas` (azul pizarra) y `--origen-framework` (lila).
- El piso AI Engineering usa un violeta `#a855f7`, solo en una línea de 2 px del encabezado y en la etiqueta «PISO».

**Estructura de la página (igual en los 20):**
1. **Encabezado** con `SectionHeader`:
   - Una sola línea con el título, la píldora «Datos del piso», la fase con su color y la clase (informativo, mixto o accionable).
   - Debajo, la `pregunta` en `--text-muted`.
   - A la derecha, un **control segmentado** de dos opciones: «Sin framework» y «Con Langfuse». Se recuerda entre pantallas.
2. **Leyenda de origen**: una sola fila discreta, con los 4 puntos y su nombre.
3. **Fila de indicadores**: de 4 a 5 tarjetas del **mismo alto y ancho**.
   - Cada una lleva la etiqueta arriba, el valor grande en mono y el detalle abajo, separado por una línea fina.
   - El punto de origen va en la esquina superior derecha.
4. **Bloques** en una rejilla de 12 columnas: `medio` ocupa 6 y `completo` ocupa 12. La separación es de 24 px entre todo y el padding interno de 20 px.
   - Cada bloque tiene el título a la izquierda y la etiqueta de origen a la derecha.
   - Abajo lleva una franja plegable **«Cómo se construye»**, cerrada por defecto: «A mano: …» y «Con Langfuse: …».
5. **Vacíos honestos**: un bloque `vacio` usa `EmptyState`, con borde punteado y la frase de `que_mostrara`. Nunca va un gráfico falso.

**Barra lateral (en modo `departamento=ai-engineering`):**
- Arriba, una tarjeta fija «AI Engineering y LLMOps · 12 agentes» con la línea violeta.
- Debajo, los 20 dashboards **agrupados por fase**: Vista general, Build, Test, Deploy, Monitor y Govern.
  - Cada grupo lleva un título pequeño en mayúsculas y un punto del color de la fase.
  - En cada fila va el número en mono, alineado a la derecha y en una columna fija, y después el nombre.
- Al final, separado, el botón **«Σ Esfuerzo: sin y con framework»**.
- Un enlace «← Volver al general» quita el parámetro.

**Ritmo y orden:**
- Todo alineado a una sola rejilla.
- Los botones del mismo nivel tienen el mismo tamaño, con zonas táctiles de 40 px como mínimo.
- Un solo botón principal por pantalla, si hace falta.
- Nada de sombras pesadas, degradados ni bordes de colores a la izquierda. Usa jerarquía por tamaño, peso y espacio.

## Pantallas con trato especial

- **Inicio (0):**
  - Las 7 tarjetas de acceso, como hoy en el general, pero con datos del piso.
  - El saludo «Hola, Juanse. AI Engineering tiene 3 cosas esperando.».
  - Los 4 indicadores y la bandeja del piso.
- **Claude Enterprise (7):**
  - **Una sola pestaña, «AI Engineering y LLMOps»**, sin las de los demás departamentos.
  - El bloque `puestos` se dibuja como **12 puestos de trabajo**, en una rejilla de escritorios. Cada uno lleva el nombre del agente, su modelo y versión, el estado «en espera» y «20 USD/mes».
  - Los 20 asientos que se cobran se muestran como 12 ocupados y 8 vacíos, en gris.
- **Loops (2) y Panel de agentes (8):** el bloque `pasos` muestra los 17 pasos en orden y de izquierda a derecha, con saltos de línea.
  - Las 2 aprobaciones de Juanse van en ámbar, las olas en paralelo agrupadas y los 2 revisores marcados.
- **Prácticas por familia (`familias`, en 3, 4, 5, 10, 12, 13, 14 y 19):**
  - Arriba, filtros tipo chip: «Todas» más cada familia. Cada chip lleva su cantidad y una barrita apilada de cumple, parcial, falla y no aplica.
  - Debajo, una tabla con número, práctica, familia, prioridad (las obligatorias resaltadas) y estado.
  - En modo «Con Langfuse», una etiqueta pequeña «Langfuse ayuda» en las prácticas que traen `langfuse_ayuda: true`.
- **Esfuerzo (`esfuerzo.ejemplo.json`):**
  - Dos columnas iguales: «Todo sin framework» y «Con Langfuse», cada una con el total de puntos en grande.
  - Debajo, la lista de piezas con su talla (S, M o L) y sus puntos.
  - En la columna de Langfuse, las piezas que reemplaza aparecen tachadas y sus piezas propias en lila.
  - Al final van «Ya existen (no suman)» y un párrafo corto: «la base es igual en los dos caminos».

## Lo que NO debes hacer

- No inventes datos ni cambies los que vienen en los archivos.
- No toques los dashboards del general: este modo solo se activa con `departamento=ai-engineering`.
- No edites `2-contrato/`, `3-claude/`, `scripts/` ni `reglas/`. Si te falta un campo, pídelo.

## Cómo comprobarlo

1. `?route=inicio&departamento=ai-engineering` muestra la barra por fases, el encabezado con la píldora y el control segmentado, los indicadores alineados y los bloques en la rejilla.
2. Las 20 rutas y Esfuerzo cargan sin errores. Un bloque `vacio` nunca muestra un gráfico.
3. Al cambiar a «Con Langfuse», los indicadores y bloques `framework` dejan de verse atenuados. Las etiquetas «Langfuse ayuda» aparecen en las prácticas. La elección se mantiene al cambiar de pantalla.
4. Claude Enterprise muestra solo la pestaña de AI Engineering, con los 12 puestos.
5. Se ve bien en modo claro y oscuro, a 1440 px y a 400 px (la barra se pliega y la rejilla pasa a una columna).
6. Sin `departamento`, el general se ve exactamente igual que antes.
7. `npm run build` en `1-gemini/visual/dashboard` termina sin errores.

Commits con el prefijo `[gemini]`, en la rama `gemini/dashboards-ai-engineering`.
