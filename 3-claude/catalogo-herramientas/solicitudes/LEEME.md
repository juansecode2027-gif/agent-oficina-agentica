# Solicitudes de herramientas y permisos

Lo que un agente necesitó y no tenía: una herramienta, un comando, un paquete o una ruta. **No frena la corrida** (decisión A42): el agente sigue con lo que sí puede hacer, la solicitud queda aquí y Juanse la decide junto con la aprobación final.

## Cómo se llenan

Las llena el motor al terminar cada corrida; los agentes no escriben aquí. Vienen de dos fuentes:

| Origen | Qué es |
|---|---|
| `guardia` | Un hecho: la guardia le negó algo al agente. Lleva el tipo (`ruta`, `comando`, `paquete` o `herramienta`) y el motivo |
| `agente` | Lo que el agente dice que necesitaba, con para qué lo quería y **qué parte de su trabajo quedó sin hacer** |

Un archivo por pedido distinto (`paquete-lodash.md`, `comando-npm-run-lint.md`…). Si el mismo pedido llega otra vez, no se crea otro: se suma al contador y a la tabla de cuándo se pidió.

## Qué trae cada archivo

- **Encabezado:** tipo, qué se pidió, estado, cuántas veces, primera y última vez, y quiénes lo pidieron.
- **Cuándo se pidió:** una fila por vez (fecha, corrida, paso, agente, origen y motivo).
- **Qué parte del trabajo quedó sin hacer:** lo que el agente no pudo completar por no tenerlo. Sirve para retomarlo cuando se decida.
- **Para qué lo necesitaba.**
- **Decisión de Juanse:** la escribe Juanse.

## Cómo se decide

En la aprobación final, Juanse ve todas las solicitudes de la corrida agrupadas, con quién las pidió y qué quedó sin hacer. Para decidir una, cambia `estado` en su archivo a `aprobada`, `rechazada` o `aplazada` y escribe el motivo en «Decisión de Juanse». El motor **nunca pisa** el estado ni la decisión. Si aprueba, el Ingeniero de herramientas y permisos la añade al catálogo y a los permisos del piso.

El contador sirve para decidir con datos: un pedido que llega muchas veces merece entrar al catálogo; uno que llegó una vez, quizá no.

Para completar solo la parte que quedó sin hacer, sin repetir toda la corrida: aprueba la solicitud aquí y corre `correr_fabrica.py --reanudar <corrida> --completar <paso> --real` (P30, decisión A68). Si alguna solicitud de ese paso no está `aprobada`, no corre.
