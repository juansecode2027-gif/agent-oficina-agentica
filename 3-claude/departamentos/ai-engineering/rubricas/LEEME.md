# Rúbricas del Loop 2 de AI Engineering

Una rúbrica es **la lista exacta de criterios** con la que un revisor califica el trabajo de los constructores en un paso de revisión del grafo. Sin rúbrica, «revisar» es una opinión; con ella, cada veredicto lleva su criterio y su evidencia, y se puede medir cuántas veces falla cada uno (concepto 16 del listado de agentes).

## Qué hay aquí

| Archivo | Paso del grafo | Quién califica | Qué mira |
|---|---|---|---|
| [evaluacion.md](evaluacion.md) | `evaluacion` | Evaluador de IA | Calidad frente a la línea base: ¿mejoró, se midió igual, pasan las pruebas? |
| [seguridad-costos.md](seguridad-costos.md) | `seguridad-costos` | Revisor de seguridad y costos de IA | Permisos mínimos, secretos, zonas, trazas, datos locales y topes |

Para los repositorios externos hay además **rúbricas por enfoque** en [`enfoques/`](enfoques/LEEME.md) (decisión A53): el paso `evaluacion` usa la del enfoque elegido y `seguridad-costos` sigue siendo común.

**La rúbrica se llama como el paso** (`<paso>.md`). Así el ejecutor la encuentra solo: cuando corre un paso de revisión, le entrega al revisor la rúbrica de ese paso, completa, junto con su versión.

## Cómo califica el revisor

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia (un comando, un archivo o una cifra). Sin evidencia no hay veredicto: si no puede comprobar un criterio, lo dice, y no lo aprueba.
- La gravedad la fija la rúbrica: `bloquea` devuelve el trabajo al responsable con una nota; `importante` queda en el resumen para Juanse; `sugerencia` es opcional.
- Solo `bloquea` abre una vuelta de corrección, con el máximo de 3 vueltas del loop.
- El revisor **no corrige nada**: quien escribe nunca verifica, y quien verifica nunca escribe.
- **Lo objetivo lo decide el código, no el juez** (decisión A54). La columna **Comprueba** de cada tabla dice `código` o `juez`. Antes de que el revisor califique, un script (`3-claude/arnes/motor/comprobaciones.py`) decide los criterios de código y le entrega resultado y evidencia; el revisor no los recalifica. Si el script falla o no puede comprobar algo (por ejemplo, el repositorio no tiene la prueba), el criterio **no se da por cumplido**: vuelve al juez con el aviso. Lo que el código encuentra mal abre su corrección como cualquier hallazgo. Hoy son de código: `E3`/`B2` (pruebas), `E5`/`B3` (rutas del dueño), `E6`/`B5` (documento de cada agente), `S3`/`Q3` (secretos), `S5` (zonas protegidas), `C1` (topes) y `E9`/`B7` (ninguna afirmación contradice los datos reales, A55); el resto es del juez. Una prueba exige que lo marcado `código` tenga su comprobación y al revés.
- Además de los hallazgos, devuelve **todos los criterios de la rúbrica, uno por id, con si cumple** (y su gravedad si no). Eso queda en la traza como el evento `calificacion_rubrica`: ids, sí o no y totales, **nunca texto**. Un criterio que el revisor no nombra queda como **«sin calificar»**, no como cumplido: así una lista de hallazgos vacía deja de significar a la vez «todo bien» y «no se revisó». Es lo que permite calcular la calidad de una corrida.
- **Los ids no se repiten entre pisos** (decisión A79). El sistema busca la comprobación automática de un criterio por su id, así que un mismo id con dos significados en dos pisos correría la comprobación equivocada sin avisar. Por eso los criterios de proceso de los enfoques `procesos` y `tokens-procesos` usan **W1–W6** y los de ahorro honesto **H1–H3** (antes P y M, que ya usaba Frontend y el checklist de modelos). Dentro de AI Engineering, cada enfoque es su propia rúbrica y puede repetir ids con los otros enfoques. Una prueba vigila que ningún piso repita ids con otro.

## Versiones

Cada rúbrica lleva su `version` en el encabezado, con el formato `mayor.menor.parche`, y su historial al final.

| Cambio | Sube |
|---|---|
| Cambia la redacción sin cambiar qué se considera aprobado | el parche (1.0.0 → 1.0.1) |
| Un criterio nuevo, o un criterio que cambia de gravedad | el menor (1.0.0 → 1.1.0) |
| Un criterio sale, o cambia lo que cuenta como aprobado | el mayor (1.0.0 → 2.0.0) |

- Todo cambio sube la versión y se anota en el historial con la fecha y el porqué. **No se edita una rúbrica sin subir su versión.**
- **Cada corrida deja en su traza qué versión de la rúbrica usó** (evento `rubrica_aplicada`, con la versión y un hash corto del texto exacto). Así un resultado se puede leer con la vara que se usó en ese momento y no se recalifican las corridas anteriores.
- Las edita el Evaluador de IA (es su ruta) y las aprueba Juanse. Las rúbricas nacen en `borrador` y pasan a `vigente` cuando se miden en una corrida real y Juanse las aprueba.

## Qué falta

Las dos están escritas pero **todavía no se han medido en una corrida real**. La primera corrida de la fábrica dirá si los criterios se pueden comprobar con las herramientas que tiene cada revisor, o si hay que ajustarlos.

Decisión A44.
