# Prompt para Gemini · Dashboard 19 · Buenas prácticas: orden visual de la pestaña Detalle

Fecha: 2026-12-23. Aprobado por Juanse a partir de la maqueta de antes y después: https://claude.ai/artifact/Xr2YoJCybjSkeEvrWQvmf3 (tablero «Después · propuesta»).

Archivo: `1-gemini/visual/dashboard/src/pages/BuenasPracticasPage.tsx`, pestaña 2 (Detalle). Los datos no cambian: siguen saliendo de `buenas-practicas.json` como dice `gemini-dashboard-19-buenas-practicas.md`. Este prompt **reemplaza solo la parte visual** de la cabecera, las tarjetas de conteo, «Qué resolver primero», los filtros y la tabla del Detalle. Lo demás de ese prompt sigue igual.

**Estado:** Claude ya lo construyó por excepción aprobada por Juanse (rama `humano/buenas-practicas-orden-visual`). Tu trabajo es **pulirlo** (espacios, alineación, modo oscuro, responsive) sin romper la regla de color ni volver a las pastillas. Las ayudas nuevas están arriba de `formatCumplimientoPct`: `EstadoInsignia`, `EstadoGlobalInsignia`, `PrioridadTexto`, `LineaEscaneo`, `resumenEstados`, `tabDeptClass`, `segClass`.

## Por qué

Hoy todo pesa lo mismo: el naranja significa a la vez «botón», «elegido» y «atrasado», y departamentos, filtros, enlaces y estados tienen la misma forma de pastilla. El ojo no sabe qué se toca ni qué está mal.

## La regla de color (la más importante)

| Color | Solo significa | Dónde |
|---|---|---|
| Naranja de marca (`action`) | «Puedes actuar aquí / esto está elegido» | pestaña de departamento activa, interruptor encendido, botón principal |
| Rojo | Falla | estado |
| Ámbar | Parcial o atrasado | estado y frescura |
| Verde | Cumple | estado |
| Gris | No aplica, pendiente, información | todo lo demás |

Pendiente y Excepción conservan su color actual solo donde aparezcan (insignia), pero no ocupan espacio cuando están en 0.

## Tres formas de control, cada una con su forma

1. **Pestañas** para el departamento: texto con subrayado naranja de 2 px solo en la activa; sin pastillas. Altura táctil de 44 px; se desplazan en horizontal si no caben.
2. **Botones segmentados** para Familia, Prioridad y Verificación: un contenedor gris con los botones dentro; el elegido es blanco con sombra suave y texto en semibold (no naranja). Familia muestra las 5 primeras y un «Más ▾» con el resto.
3. **Insignias** para los estados: fondo suave, sin borde, no parecen botones.

«Solo problemas» es un interruptor (`role="switch"`), y «Limpiar filtros» un enlace de texto. Los tres grupos de filtros, el interruptor y el enlace van juntos en una sola franja gris.

## Cada bloque

1. **Cabecera.**
   - A la izquierda: el nombre del departamento, el score grande (≈ 44 px, monoespaciada) con la insignia «En rojo / En amarillo / En verde» al lado, y una sola línea debajo: «Último escaneo 25-nov · hace 28 días · atrasado» (punto y palabra en ámbar solo si está atrasado).
   - A la derecha: botón secundario «Detalles» (ícono ⓘ) que despliega responsable, perfil, vía, commit, versión de política y la nota de clasificación manual.
   - Tendencia: con **una sola medición**, en lugar de la gráfica va un recuadro punteado con «La tendencia aparece con la 2.ª medición». Con 2 o más, la gráfica de barras de siempre (hasta 8).
2. **Estado de las prácticas.** Las 6 tarjetas se cambian por **una barra horizontal** partida por colores (falla, parcial, cumple, no aplica, y pendiente/excepción si son > 0) con su leyenda y números. Cada segmento y cada ítem de la leyenda **siguen filtrando la tabla** al hacer clic (como hacían las tarjetas). Los estados en 0 se ocultan, con la nota «Pendiente y Excepción en 0: no se muestran».
3. **Qué resolver primero.** Se mantiene la lista numerada. A la derecha de cada fila, en lugar de las pastillas, un resumen en texto con color de estado («1 en falla», «4 parciales», «1 en falla · 4 parciales») y una flecha. Al hacer clic se despliega la lista de números de práctica como enlaces que llevan a su fila (como hoy).
4. **Tabla.**
   - **Sin la columna Frescura** cuando todas las filas tienen la misma frescura que el departamento (ya está en la cabecera). Si alguna fila es distinta, se marca solo esa, con un punto ámbar junto a la fecha.
   - Prioridad como texto con un punto (negro = obligatoria, gris = el resto), no pastilla negra rellena.
   - El Estado es lo único con color en la fila.
   - Letra de las filas: 13 px; encabezados 12 px sin mayúsculas sostenidas.
   - Los encabezados de familia se mantienen (plegables, con conteo), pero en una sola línea sobria: nombre, «7 prácticas», y «✓ sin problemas» o «2 en falla» en su color.

## Lo que no cambia

- Los datos, los nombres de los campos, el orden de las columnas que quedan y el panel de detalle de la práctica.
- Las pestañas Departamentos y Excepciones (por ahora; si esto gusta, se aplica después).
- Modo claro y oscuro: todo con los tokens del tema (`dark:`), nada de colores fijos.
- Accesibilidad: botones reales, `aria-pressed` en los segmentados, `aria-expanded` en «Detalles» y en las filas de «Qué resolver primero», contraste 4.5:1 en los textos grises.

## Segunda parte · estructura de la página (2026-12-23)

Juanse aprobó el tablero «Después v2 · estructura» de la misma maqueta y Claude ya lo construyó (rama `humano/buenas-practicas-estructura`). Púlelo sin volver a las pestañas:

- **Título «Buenas prácticas»** con el selector **LLMOps | AgentOps** compacto (`BuenasPracticasTabSwitcher` con `variante="compacto"`; las otras páginas siguen con la variante grande) y **un solo aviso** que junta `fuente.nota` y «sin corridas reales» (`SectionHeader` con `ocultarAvisoParcial`).
- **Columna de departamentos a la izquierda, todos como pares**: «Todos · comparar» arriba, los 8 departamentos con el mismo estilo y su marca (score con el color del estado, o «sin medir»), y «Registro de excepciones» al final. El elegido se marca en naranja suave. **AI Engineering es uno más**, no el padre de los otros. Reemplaza las pestañas Departamentos · Detalle · Excepciones y la fila de departamentos.
- **Detalle**: una sola tarjeta de resumen (score y escaneo a la izquierda, estado de las prácticas con «Detalles» a la derecha); debajo, **«Qué resolver primero» y «Excepciones» del departamento lado a lado**; al final, la tabla. Un departamento sin medir muestra su nombre, «Sin medir todavía» y qué aparecerá cuando se mida.
- **Todos · comparar**: las cifras sin pastilla (el color va en el número), filtros segmentados y en la tabla **los sin medir plegados en una sola fila** («7 departamentos sin medir todavía»). Las alertas van debajo de la tabla.
- Los parámetros de la URL (`tab`, `departamento`, `practica`, `enfoque`) siguen funcionando igual.
