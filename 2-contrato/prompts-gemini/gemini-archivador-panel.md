# Prompt para Gemini: panel del Archivador General (por dentro del hangar)

> Redactado por Claude el 2026-11-18 a pedido de Juanse. Depende del contrato `2-contrato/archivador.md` (rama `humano/contrato-archivador`): **únelo a `main` antes de pegar este prompt**, y haz `git merge main` en la rama de Gemini.

## Antes de pegarlo (para ti, no para Gemini)
1. Une a `main` el contrato del Archivador y haz `git merge main` en la rama de Gemini. Sin eso, Gemini no encuentra `archivador.md` ni el ejemplo.
2. Adjunta una captura del hangar «Archivador General» por fuera y, si la tienes, la del interior de Memoria como referencia de estilo de los monitores.
3. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Hangar «Archivador General»: el panel por dentro

## Qué te pido
El hangar «Archivador General» (`hangar-archivador`, código AR, en `concept4`) hoy está dibujado solo por fuera. Dibújale **el interior**: un panel de consulta de los documentos que producen los agentes, que le sirve a Juanse para saber qué espera su visto bueno, encontrar un entregable y ver qué salió mal. **Es solo lectura**: no crea, no borra, no mueve ni edita ningún archivo, y no aprueba nada.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`: léelos. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Léelo primero (no inventes nada)
- `2-contrato/archivador.md`: para qué sirve el panel, las reglas, los estados y lo que se dibuja.
- `2-contrato/archivador.schema.json`: el formato exacto de los datos.
- `2-contrato/datos-ejemplo/archivador.ejemplo.json`: datos de ejemplo para construir sin corridas reales.
- `1-gemini/visual/app/vite.config.js` y `src/concepts/concept4_memory_evals_datasource.js`: cómo ya entran al visor los datos de los demás paneles.

## De dónde salen los datos (mismo patrón que los otros paneles)
- **Real:** `3-claude/memoria/feed/archivador.json`, que publica Claude con `publicar.py`.
- **Ejemplo:** `2-contrato/datos-ejemplo/archivador.ejemplo.json`.
- Sírvelos con **rutas fijas** en el servidor de Vite, igual que `panel-agentes` (por ejemplo `/__archivador/real.json` y `/__archivador/ejemplo.json`): rutas escritas en el código, **nunca armadas con parámetros de la URL**.
- Si el real no existe o está vacío, usa el de ejemplo y muestra una insignia visible **«DATOS DE EJEMPLO»**. Si el campo `ejemplo` del JSON es `true`, también.
- Toda la información entra por una función o fuente de datos (como `Concept4MemoryEvalsDataSource`), no escrita a mano en la escena. Los edificios, oficinas, agentes, tipos y estados salen de `filtros` y de `arbol`.

## Lo que lleva el panel
1. **Resumen arriba:** archivos de hoy, cuántos esperan aprobación, cuántos con problema, peso total (en KB o MB legibles). Un clic en «esperan aprobación» filtra la tabla a esas corridas.
2. **Árbol a la izquierda:** edificio → oficina → corrida, colapsable, con el conteo de archivos y el color del estado más urgente de lo que contiene (`grupo_estado`). Un clic en un nodo filtra la tabla.
3. **Tabla al centro:** hora, oficina, corrida, agente, archivo y estado. Por defecto solo `clase = entregable`; un interruptor «Mostrar internos» agrega los demás. Lo más reciente primero. El estado lleva su color (verde, ámbar, rojo, gris) **y su nombre**: el color nunca es la única señal.
4. **Filtros y buscador:** por edificio, oficina, agente, tipo y estado, y búsqueda por nombre de archivo o de corrida. Un botón «Limpiar filtros».
5. **Detalle al hacer clic en un archivo:** nombre, tipo, tamaño, fecha, agente, paso y corrida; el botón **«Copiar ruta»** (une `raiz` + `ruta`; si `raiz` es `null`, copia solo la relativa); el evento de la traza (`traza.corrida` y `traza.seq`) como texto; y, si el estado es `espera_aprobacion`, el botón **«Ir al Tablero»**, que abre el Tablero del proyecto en la puerta que dice `accion.etiqueta`. Marca `devuelto: true` con una etiqueta «Corregido».
6. **Estado vacío:** si `archivos` está vacío, un mensaje claro («Todavía no hay corridas guardadas»), sin datos inventados.
7. **Truncado:** si `truncado` es `true`, avisa «Se muestran los 2.000 más recientes».

## Dónde se ve y cómo se llega
- Dentro del hangar, el panel se ve en uno o dos **monitores grandes en canvas**, como los de Memoria y las pantallas de las oficinas: se redibujan de 8 a 10 veces por segundo y solo si se están viendo.
- Al seleccionar el monitor se abre el **panel completo en 2D** (modal o pantalla propia, como el panel de agentes), que es donde se filtra, se busca y se hace clic. El monitor del hangar muestra solo el resumen y los últimos archivos.
- El panel debe ser **cómodo con cientos de filas**: lista virtualizada o paginada, sin construir todas las filas en el DOM.
- Que respete el modo claro y oscuro de los demás paneles.

## Lo que no se hace
- **Nada que escriba:** sin botones de borrar, editar, mover, renombrar ni aprobar. Para aprobar, solo el atajo al Tablero.
- **Nada con el contenido de los documentos:** los datos no lo traen; no intentes abrirlos ni previsualizarlos.
- **No escribas a mano** edificios, oficinas, agentes ni estados: salen de los datos.
- **No cambies** el exterior del hangar, su ubicación, el campus ni las demás oficinas.

## Calidad
- `npm run build` sin errores y la consola limpia.
- Dos pruebas con el ejemplo: con datos y con el arreglo `archivos` vaciado (estado vacío).
- Rendimiento: FPS, llamadas de dibujo y triángulos antes y después, dentro del hangar y en la vista aérea. Debe mantenerse en 60 FPS en `concept4`.
- Las etiquetas y los estados se leen sobre el fondo del monitor y en el panel 2D.

## Entrega
1. Capturas: el monitor dentro del hangar, el panel 2D con datos, con un filtro aplicado, el detalle de un archivo que espera aprobación, y el estado vacío.
2. Una tabla: elemento del contrato → dónde lo dibujaste (archivo).
3. Los archivos que tocaste y las rutas fijas nuevas del servidor.
4. Lo que cambiarías y tus dudas sobre el contrato.
~~~~
