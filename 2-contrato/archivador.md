# Contrato del panel del Archivador · v1 (borrador, 2026-11-18)

Contrato entre Claude (genera los datos) y Gemini (dibuja el panel dentro del hangar «Archivador General»). Aplica la decisión A34: el Archivador guarda lo que producen los agentes; las memorias solo apuntan a él.

- **Datos:** `3-claude/memoria/feed/archivador.json`, publicado por Claude junto con los demás monitores y listado en `indice.json`. Git lo ignora: se rehace con el publicador.
- **Formato:** `archivador.schema.json`.
- **Ejemplo para construir sin corridas reales:** `datos-ejemplo/archivador.ejemplo.json`.

## 1. Para qué sirve el panel

Responde cinco preguntas de Juanse, en este orden de importancia:

| # | Pregunta | Dónde se responde |
|---|---|---|
| 1 | ¿Hay algo que espere mi visto bueno? | Resumen (`esperan_aprobacion`) y el estado `espera_aprobacion` |
| 2 | ¿Dónde quedó el entregable de tal corrida? | Buscador y filtros sobre `archivos` |
| 3 | ¿Qué salió mal? | Estados en rojo y la marca `devuelto` |
| 4 | ¿Qué produjo cada oficina? | Árbol edificio → oficina → corrida |
| 5 | ¿Cuánto ocupa lo acumulado? | Resumen (`bytes`), para el respaldo mensual |

## 2. Reglas que no se negocian

1. **Solo lectura.** El panel nunca crea, borra, mueve ni edita archivos. Tampoco aprueba: para aprobar lleva al Tablero (`accion.tipo = "ir_al_tablero"`).
2. **Sin contenido.** El feed trae nombres, tamaños, fechas y estados, nunca el contenido de un documento: los documentos pueden traer datos de los repositorios.
3. **Rutas relativas.** `ruta` es relativa a la raíz de corridas. La raíz absoluta va una sola vez, en `raiz`, y nunca en los datos de ejemplo.
4. **Nada escrito a mano.** Los edificios, oficinas, agentes, tipos y estados salen de `filtros` y del árbol, no de listas fijas en el código visual.
5. **Datos de ejemplo rotulados.** Si `ejemplo` es `true`, el panel lo dice de forma visible («Datos de ejemplo»).

## 3. De dónde sale cada dato (para Claude)

| Dato | Fuente |
|---|---|
| Archivos | `<raíz de corridas>/<corrida>/documentos/<agente>/…` (lo que deja el ejecutor). No se leen `copia/` ni `puntos-de-control/` |
| `clase` | `entregable` si un evento `paso_terminado` de la traza lo nombra en `documento`; `interno` si no (instrucciones, salidas crudas y registros de la guardia) |
| Oficina, orquestación, paso | La traza de la corrida |
| Edificio | La tabla única de nombres (`3-claude/departamentos/nombres.json`, decisión A78), que dice a qué edificio pertenece cada oficina. El grupo vive en el índice, no en las carpetas (A34), porque los grupos cambian |
| Estado | El de la corrida (sección 4) |
| `devuelto` | Un evento `correccion` cuyo `vuelve_a` incluye el paso del archivo |
| `traza` | La corrida y el `seq` del `paso_terminado` que lo produjo |

## 4. Estados

Un archivo toma el estado de su corrida. Los identificadores no cambian.

| id | Significa | Color | Grupo |
|---|---|---|---|
| `espera_aprobacion` | Se pidió la aprobación de Juanse y no ha respondido | ámbar | atención |
| `en_curso` | La corrida no ha terminado y no espera a Juanse | ámbar | atención |
| `pausada` | La corrida se pausó y se puede reanudar | ámbar | atención |
| `aprobada` | Juanse la aprobó | verde | bien |
| `rechazada` | Juanse la rechazó | rojo | problema |
| `escalada` | Se agotaron las vueltas de corrección y pasó a Juanse | rojo | problema |
| `tope` | Se acabó el presupuesto de tokens | rojo | problema |
| `fallida` | Falló por un error | rojo | problema |
| `sin_traza` | Hay documentos pero no se encontró la traza | gris | desconocido |

`devuelto: true` es una marca aparte: el paso que produjo el archivo tuvo que corregirse al menos una vez, aunque la corrida terminara aprobada.

## 5. Lo que dibuja Gemini

1. **Resumen arriba:** archivos de hoy, cuántos esperan aprobación, cuántos con problema, peso total. Un clic en «esperan aprobación» filtra la tabla.
2. **Árbol a la izquierda:** edificio → oficina → corrida, colapsable, con el conteo y el color del estado más urgente de lo que contiene (problema > atención > bien > desconocido).
3. **Tabla al centro:** hora, oficina, corrida, agente, archivo y estado. Por defecto solo `entregable`; un interruptor muestra también los `interno`. Ordenada por fecha, lo más reciente primero.
4. **Filtros y buscador:** por edificio, oficina, agente, tipo y estado, y búsqueda por nombre de archivo o de corrida.
5. **Detalle al hacer clic en un archivo:** sus datos, el botón **Copiar ruta** (une `raiz` + `ruta`), el paso y el `seq` de la traza, y el botón **Ir al Tablero** si su estado es `espera_aprobacion`.
6. **Estado vacío:** si `archivos` está vacío, un mensaje claro («Todavía no hay corridas guardadas»), sin datos inventados.
7. **Truncado:** si `truncado` es `true`, avisar que se muestran los más recientes.

Abrir un documento desde el navegador no es posible con archivos locales: queda fuera de esta versión (ver sección 7).

## 6. Límites

- El feed lleva como máximo **2.000 archivos**, los más recientes. Si hay más, `truncado: true`; el resto sigue en disco. Un índice SQLite que los guarde todos queda para después.
- Los nombres de archivo se muestran tal cual; el panel los recorta visualmente si no caben.

## 7. Fuera de esta versión

- **Abrir el documento** desde el panel: necesita un servidor local que lo sirva. Se decide cuando el panel esté funcionando.
- **Guardar en los cinco niveles** (`edificio / oficina / corrida / agente / archivo`): hoy el indexador lee la estructura que ya existe sin mover nada (opción a). El cambio del lanzador viene después (opción b).
- **Comparar dos versiones** de un archivo entre corridas.
