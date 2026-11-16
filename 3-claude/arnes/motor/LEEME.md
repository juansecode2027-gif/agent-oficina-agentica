# Motor mínimo del arnés

Corre el loop de **un piso** (nivel 2 del arnés, decisión A18). Es código determinístico: **no llama a Claude**. Recibe un *ejecutor* que hace el trabajo de cada paso; hoy solo existe el simulado.

| Archivo | Qué hace |
|---|---|
| `motor.py` | Recorre el grafo: pasos en orden, grupos en paralelo, loops de corrección, puertas de aprobación y pausa |
| `perfil.py` | Lee el encabezado de un perfil de agente (id, rol, modelo, tope) |
| `topes.py` | Tope por llamada (40.000) y por trabajo `(agentes + 6) × 40.000` |
| `comparador.py` | Pruebas de regresión (A67): compara las corridas de un mismo caso con dos versiones de una ficha, una rúbrica o un modelo y escribe el reporte «mejoró / empeoró / igual». Lee el historial, no gasta tokens y no aplica nada |
| `trazas.py` | Escribe la memoria episódica en tres capas y tapa secretos |
| `permisos.py` | Permisos por rol: qué herramientas del catálogo lleva cada agente, qué rutas puede editar y la validación de las reglas (quien escribe nunca verifica, rutas sin pisarse) |
| `aprobacion.py` | Aprobación humana: terminal, fija (pruebas) o por el estado (la responde otro canal) |
| `estado.py` | SQLite: cola, aprobaciones pendientes con «gana la primera respuesta», índice de trazas y consultas |
| `cola.py` | Cola de repositorios, máximo 3 activos, sobre SQLite |
| `estado_cli.py` | Consola: ver y responder aprobaciones, ver la cola, indexar y consultar trazas |
| `ejecutor.py` | Interfaz del ejecutor, el ejecutor simulado y `EjecutorFallo` (la corrida termina como `fallida`; no se inventa un resultado). El resultado puede traer `eventos` que el motor deja en la traza |
| `copia.py` | Copia de trabajo por corrida (`git worktree` con rama propia): los agentes nunca tocan el repositorio original. Ve y deshace cambios contra el commit de partida |
| `solicitudes.py` | Registro de solicitudes: lo que un agente necesitó y no tenía. Un archivo por pedido, con contador y con la parte del trabajo que quedó sin hacer. No frena la corrida: llega a Juanse en la aprobación final |
| `guardia.py` | Guardia de herramientas: decide por agente, ruta y comando exacto si puede usar una herramienta. Sirve de hook `PreToolUse` para Claude Code y deja un registro de cada decisión |
| `simular.py` | Corre un piso completo con agentes simulados |
| `pruebas/` | 65 pruebas sin gastar tokens |

El grafo de cada piso vive en `3-claude/arnes/grafo/<piso>.json` y se escribe a partir de su `orquestaciones/*.md`. Existen los de `recepcion-triaje`, `marketing-digital` (libros y videos), `frontend-ux`, `backend-apis`, `datos-sql` y `ai-engineering`.

## Comandos (desde la raíz del repositorio)

```
python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -v
python -I 3-claude/arnes/motor/simular.py recepcion-triaje --auto
python -I 3-claude/arnes/motor/simular.py recepcion-triaje --auto --falla-revision 4   # escala

# aprobación por el estado: la corrida espera y la respondes desde otra terminal
python -I 3-claude/arnes/motor/simular.py recepcion-triaje --por-estado
python -I 3-claude/arnes/motor/estado_cli.py pendientes                  # el Centro ve todo
python -I 3-claude/arnes/motor/estado_cli.py pendientes --piso recepcion-triaje   # una oficina ve lo suyo
python -I 3-claude/arnes/motor/estado_cli.py responder 1 si --desde centro
python -I 3-claude/arnes/motor/estado_cli.py consultas                   # tokens por piso y agente, correcciones
```

## Corridas recuperables (decisión A68, punto O6)

Una corrida que se corta (Ctrl+C, un apagón, un paso que falla o la pausa) se retoma **sin volver a pagar lo que ya se hizo**.

- **Puntos de control** (`puntos_control.py`): después de cada grupo de pasos que termina (un paso solo, o un grupo en paralelo completo) se guarda el resultado completo de cada paso y una foto de la copia en Git (`copia.instantanea`, en `refs/puntos-de-control/…`, sin mover la rama). Cada respuesta tuya a una aprobación también se guarda. Viven en `arnes/estado-local/corridas/<id>/puntos-de-control/`, que Git ignora y el respaldo mensual sí copia.
- **Reanudar**: el motor recorre el grafo desde el principio con lo guardado, sin llamar a ningún agente ni escribir en la traza, y así rehace su estado exacto: vueltas, opcionales activados, router, presupuesto y correcciones pendientes. Al primer pedido que no está guardado sigue en vivo y anota `corrida_reanudada` (de qué estado venía, cuántos pasos y aprobaciones se recuperaron, tokens ya gastados y qué paso se cortó).
- **Repetir un paso no duplica nada** (O8): antes de seguir, la copia vuelve a la foto del último punto (`copia.restaurar`), así que lo que el paso cortado dejó a medias se deshace.
- **La traza no se edita**: la reanudación escribe un tramo nuevo, `<corrida>--r1.jsonl`, con la numeración siguiente. `leer()` devuelve todos los tramos juntos; el índice SQLite y el historial los tratan como una sola corrida.
- **Si algo cambió** entre el corte y la reanudación (el grafo, una ficha que cambia el flujo o las reglas del router), el motor lo detecta (`ReanudacionDesviada`) y no sigue: mezclar dos corridas daría datos falsos.
- **Historial**: una corrida sin cierre se exporta con estado «sin cerrar»; una reanudada lleva `reanudaciones` y `pasos_cortados` (los que se pagaron y no dejaron resultado; sus tokens no se conocen porque el proceso murió antes de contarlos).
- Se reanuda una corrida **interrumpida, pausada o fallida**. Aprobada, rechazada y escalada ya son una decisión; con tope, hay que lanzarla de nuevo con un tope mayor.

Límite honesto: lo que estaba a medias al cortarse se repite entero. Un grupo en paralelo se guarda solo cuando terminan todos sus pasos; si se corta con uno hecho y otro no, se repiten los dos.

## Reglas que hace cumplir

- Máximo 3 vueltas por loop de corrección; a la siguiente, `escalada`. El grafo no puede pedir más de 3.
- La corrección vuelve solo al agente responsable, no a todo el piso.
- **Revisores en paralelo** (por ejemplo el Tester y el Revisor de Frontend y Backend): el motor junta los hallazgos que bloquean de todos, no solo del primero. Cuenta una sola vuelta, manda cada hallazgo a su responsable y, después de corregir, **vuelve a correr a todos los revisores del grupo**, porque la corrección pudo romper algo que otro ya había dado por bueno.
- **Rechazo que reabre** (`si_rechaza` en una puerta): si Juanse rechaza, el trabajo se reabre desde el paso indicado y cuenta como una vuelta (máximo 3, después `escalada`). Sin `si_rechaza`, el rechazo termina la corrida. El destino tiene que ser un paso anterior a la puerta.
- **Puerta solo si hay dudas** (`si_preguntas`): el motor se detiene a esperar a Juanse únicamente si algún agente dejó `preguntas` en su resultado; si no, la puerta se omite y queda anotado.
- **Paso opcional** (`opcional`): corre solo si el resultado de un paso anterior lo activó (`activar`); si no, queda anotado como omitido. Lo decide el Líder en su plan. Si un revisor pide el trabajo de un opcional, ese opcional se activa; y un opcional que nadie activó no pide su aprobación previa.
- **Repetir desde el destino** (`repite_desde_destino` en `corrige`): una corrección reabre todo desde el paso al que vuelve, incluidas las puertas. Se usa en Datos: un cambio de diseño obliga a repetir la prueba en la copia y la aprobación antes de tocar datos reales.
- Tope de tokens por llamada y por trabajo; al pasarse, la corrida termina en `tope`.
- Interruptor de pausa: si existe `3-claude/arnes/estado-local/PAUSA`, la corrida se detiene antes del siguiente paso.
- Aprobación: un paso puede pedirla antes de ejecutarse (`aprobacion_antes`, para el piso Datos) o ser una puerta (`aprobacion`). Sin respuesta afirmativa, la corrida termina en `rechazada`. Por el estado, gana la primera respuesta, queda registrado desde dónde (`terminal`, `oficina` o `centro`) y, si nadie responde en el tiempo máximo, vence y cuenta como rechazada.
- Alcance por piso: una oficina solo ve y responde lo de su piso; el Centro, todo. Una oficina que intenta responder otro piso recibe un error y no cambia nada.
- **Las trazas están siempre encendidas:** el motor no se puede crear sin una traza (un `None` lo rechaza) y emite un evento por cada paso, corrección, aprobación y fin de corrida. No existe modo «sin trazas». El ejecutor real hereda la regla.
- Cada evento queda en la traza cruda. Se guardan cantidades y nombres; el único texto libre es `resumen` (280 caracteres, secretos tapados).
- Orden de las trazas: cada una se guarda en `<capa>/<oficina>/<orquestación>/`; el motor rechaza una traza que no sea de la oficina de su grafo.

## Control de alucinaciones (decisión A55, punto A7)

Un modelo a veces inventa con seguridad. La defensa tiene cuatro partes:

1. **Se le pide responder solo con datos** que leyó en un archivo, una medición o una herramienta, nunca de memoria (está en las instrucciones de todos los agentes).
2. **Su resultado trae `fuentes`:** cada cifra, archivo, decisión o cita que afirma en su resumen, con su referencia.
3. **El código verifica cada fuente contra los datos reales** (`verificador_fuentes.py`, sin llamar a Claude):

| Tipo | Se comprueba |
|---|---|
| `archivo` | La ruta existe en la copia de trabajo y, si trae `contiene`, ese texto aparece |
| `cifra` | El archivo JSON de la medición existe, la `clave` existe y su valor coincide con el que el agente dijo (acepta `0,781`, `78,1 %` y `1.402.000`) |
| `decision` | El id (`A47`) existe en `DECISIONES.md` y no está tachado |
| `cita` | `ruta#sección` existe, como las que devuelve el RAG |

   Cada fuente sale **verificada**, **falsa** o **sin comprobar**; esta última nunca cuenta como verificada. Una referencia no puede salirse de la copia (`..` o rutas absolutas salen falsas).
4. **«No sé» y «supuesto» están permitidos;** afirmar sin fuente no.

La traza anota `fuentes_verificadas` (solo cantidades e índices, nunca el texto) y el detalle queda en `verificacion-fuentes-<paso>-<intento>.json` de la carpeta del agente. El criterio de código **E9** (y **B7** en los enfoques) lo usan los revisores: si alguna fuente es falsa, **bloquea y el trabajo vuelve a quien la afirmó**. El último intento de cada agente reemplaza al anterior: si corrige, lo falso de antes ya no cuenta.

**Límite honesto:** verifica lo que el agente **cita**. Lo que afirma sin citar no lo ve el código; eso lo mira el juez (E7/B6). Y si nadie cita fuentes, E9 queda «sin comprobar» y se lo deja al juez, nunca se da por cumplido.

## Criterios de código (decisión A54)

`comprobaciones.py` decide por código los criterios objetivos de las rúbricas, antes de que el juez califique. Cada rúbrica marca en su columna **Comprueba** cuáles son de `código` y cuáles de `juez`.

| Comprobación | Criterios | Qué mira |
|---|---|---|
| Secretos | S3, Q3 | Patrones de llaves, tokens y contraseñas en lo agregado (commits, cambios y archivos nuevos) y archivos `.env`; la evidencia nunca trae el valor. En carpetas de pruebas un parecido se reporta sin fallar |
| Zonas | S5 | Nada cambió en `1-gemini/`, `2-contrato/`, `reglas/`, `scripts/`, `.github/` ni `.githooks/` |
| Rutas del dueño | E5, B3 | Cada cambio está en la ruta de algún agente que trabajó |
| Documentos | E6, B5 | Cada agente que edita código dejó `cambios-<agente>.md` |
| Topes | C1 | `TOPE_PASO`, `MAX_TURNOS`, `TOPE_LLAMADA`, `MARGEN_AGENTES` y las vueltas máximas de los grafos siguen en lo aprobado |
| Pruebas | E3, B2 | Corre las de la copia (si el lanzador las pasó); si no hay quien las corra, las califica el juez |

El resultado manda sobre lo que diga el juez, y lo que falla abre su corrección con gravedad y responsable de la rúbrica. El resultado «no pude comprobarlo» nunca cuenta como cumplido. La traza anota `por_codigo` y `sin_comprobar_por_codigo` (solo ids), y la evidencia queda en `comprobaciones-<paso>-<intento>.json` de la carpeta del agente.

## Router (decisión A50, en modo sombra)

`router.py` decide, según el tamaño del encargo, **qué modelo usa cada paso** y **qué pasos opcionales sobran**. Las reglas están en
`3-claude/arnes/topes/reglas-router.json` y no llaman a Claude.

- El plan del Líder (en el grafo, `"mide_tamano": true`) devuelve `tamano`: `pequeno`, `mediano` o `grande`.
- La ficha dice el modelo **máximo**: el router solo baja, nunca sube. No bajan los revisores, el paso que mide ni los agentes de `nunca_bajan`.
- **Escalar si falla:** lo que una revisión devuelve vuelve con el modelo de la ficha.
- De los opcionales que activa el plan (del más importante al menos importante) se quedan los primeros `maximo_opcionales[tamano]`. Lo que pide un revisor al corregir corre siempre.
- **Modo sombra (hoy):** decide y anota en la traza (`tamano_medido`, `ruta_modelo`, `ruta_pasos`) sin cambiar nada. El historial guarda los tokens y el costo reales de lo que habría quitado o bajado: así se mide el ahorro antes de arriesgar calidad.
- Se activa con `"modo": "activo"` o agente por agente con `activo_por_agente` (omitir pasos solo con el piso entero activo). Cambiar las reglas es cambiar la memoria procedimental: solo con aprobación de Juanse.
- `correr_fabrica.py --sin-router` corre sin él.

### Activarlo con datos y frenarlo solo (decisión A57)
Activar el router es apostar con calidad, así que se decide con datos. `router_informe.py` lee el historial de corridas y dice, por agente y para los pasos opcionales, si ya conviene activarlo:

```
python -I 3-claude/arnes/motor/router_informe.py               # el informe
python -I 3-claude/arnes/motor/router_informe.py --propuesta   # qué cambiaría en reglas-router.json (no lo escribe)
```

- **Un agente se recomienda para activar** si cumple las tres condiciones de `reglas-router.json → activacion`: al menos 5 corridas en sombra donde el router lo habría bajado, evidencia del experimento E01 (con la calidad dentro de la tolerancia de 1 punto y al menos 10 casos) y un ahorro que valga la pena (0,02 USD por corrida). Si E01 dice que la calidad baja más de la tolerancia, la recomendación es «no activar».
- **Los pasos opcionales** se recomiendan si hay 5 corridas con pasos de sobra, los revisores pidieron de vuelta como máximo el 20 % de lo que el router habría quitado, y quitarlos ahorra al menos el 5 % de los tokens.
- **Nunca activa nada.** Activar es cambiar `reglas-router.json`, y eso lo aprueba Juanse (memoria procedimental, A49).
- **Freno (`reglas-router.json → freno`):** con el router activo, si en las últimas 3 corridas activas alguna terminó escalada, en tope o fallida, o la calidad bajó más de 1 punto frente a las corridas en sombra, o los revisores tuvieron que pedir de vuelta 2 pasos o más que el router había quitado, el lanzador lo **devuelve a sombra solo**, avisa por qué en la terminal, lo anota en la traza (`router_freno`) y espera a que Juanse lo vuelva a activar.
- El informe también dice el ahorro real (corridas activas frente a corridas en sombra del mismo tamaño), la diferencia de calidad y cuántos pasos quitados hubo que traer de vuelta.
- Hoy no hay ninguna corrida real: el informe responde «esperar» a todo y dice cuántas corridas y qué experimento faltan.
## Lo que falta (en este orden)

1. **Ejecutor real** con `claude_agent_sdk`, en `3-claude/agentes-sdk/` (llama a Claude, así que va aparte). Debe cumplir: permisos por rol y copia de trabajo.
2. Estado del repositorio por corrida (documentos de cada paso) y entregas entre pisos por la ficha de ruta.
3. Aprobación por el panel visual (Gemini).
4. Script que lee las trazas y propone mejoras (memoria procedimental).

Límites de esta versión: una corrida cortada se reanuda desde el último grupo terminado (A68), no desde la mitad de un paso; la pausa se revisa entre pasos, no durante uno; el motor todavía no pide la cola (la usa quien lance las corridas).

## Pruebas de regresión (decisión A67, punto L3)

Responde: **¿este cambio mejoró o empeoró el trabajo del departamento?** Sirve para cualquier piso (AI Engineering, Frontend, Backend…).

**Cómo se hace una prueba, paso a paso**
1. Elige un caso pequeño y repetible (los casos de prueba de cada departamento, por ejemplo `f01`).
2. Corre ese caso **varias veces con la versión de antes**, marcándolo: `correr_fabrica.py frontend-ux --caso f01 --real`. Con 3 corridas por lado alcanza para una primera lectura.
3. Cambia lo que quieres probar (la ficha de un agente, una rúbrica o su modelo). La versión nueva queda anotada sola en la traza.
4. Corre el mismo caso **otras 3 veces**.
5. Compara: `python -I 3-claude/arnes/motor/comparador.py --piso frontend-ux --caso f01 --agente lider-frontend --a 0.1.0 --b 0.2.0 --escribir`. Con `--que modelo` compara modelos, y con `--corridas-a` y `--corridas-b` compara corridas que eliges por su id.

**Qué compara:** la calidad de la rúbrica, los tokens, el costo (equivalente en API), las devoluciones, las fuentes falsas, las vueltas y qué parte de las corridas se aprobó, más los tokens por agente.

**Qué dice**

| Veredicto | Cuándo |
|---|---|
| ❌ Empeoró | La calidad baja más de 1 punto, suben las devoluciones o las fuentes falsas, o baja la parte de corridas aprobadas. **Aunque ahorre tokens** |
| ✅ Mejoró | No empeoró en nada y la calidad sube al menos 1 punto o los tokens bajan al menos 5 % |
| ◐ Igual | Ninguna diferencia supera esas tolerancias |
| — Sin datos | A un lado le faltan corridas |

Con menos de 3 corridas por lado el veredicto lleva «poca evidencia». Un total de costo incompleto queda vacío, no en cero.

**Límites honestos**
- **Cada corrida real gasta de tu plan.** Una comparación son al menos 6 corridas por caso: se lanzan solo con el visto bueno de Juanse.
- **Es tan confiable como la rúbrica y el juez.** Mientras el juez no esté calibrado, la calidad es una señal, no una medida firme.
- **No aplica nada.** La versión ganadora la aprueba Juanse (`registro.py aprobar`).
- Las corridas de antes del 2026-11-15 no traen el caso: no se pueden agrupar por caso, solo por ids.
- Reportes en `3-claude/evals/comparaciones/<piso>/` (`.md` y `.json`).

