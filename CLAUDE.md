# Oficina agéntica DevMinus Dubái

Este archivo complementa el `CLAUDE.md` del laboratorio (reglas universales). No lo repite.

## Objetivo

Una oficina virtual 3D con departamentos de agentes dentro de una torre en Dubái. Se conecta un repositorio, el CEO (avatar de Juanse) lo asigna al piso que corresponde y un equipo de agentes lo mejora en loops, con aprobación humana antes de aplicar cualquier cambio. La parte visual la construye Gemini y la lógica la construye Claude, en este mismo repositorio.

## Alcance de esta fase

Preparar la estructura y el contrato entre las dos herramientas. La lógica operativa de los loops todavía no está diseñada: no la inventes. El contexto completo está en `Documentación/Planeación del proyecto/` (planeación v1.9, arnés compartido v1.0, prompts de Gemini).

## Las tres zonas

| Zona | Dueño | Tu relación con ella |
|---|---|---|
| `1-gemini/` | Gemini | **No edites.** Léela si necesitas integrarte con ella |
| `2-contrato/` | Compartida | Cambia solo con aprobación del dueño. Puedes redactar el cambio, pero en una rama `humano/` |
| `3-claude/` | Claude | Es tu zona |

Protegidas, no las edites sin que el dueño lo pida: `scripts/`, `reglas/`, `.github/`, `.githooks/`. La documentación (`Documentación/`) es contexto: léela y, si el dueño lo pide, agrega documentos nuevos.

## Excepción a la plantilla del laboratorio

La plantilla pide `agentes-sdk/` en la raíz. Aquí vive en `3-claude/agentes-sdk/`, por decisión del 2026-11-01: así todo lo que se hace con Claude queda en una sola carpeta y se ve de un vistazo qué hizo cada herramienta. **No lo muevas a la raíz.** `scripts/` sí se queda en la raíz, porque es código neutral que usan las dos herramientas y los candados.

Los agentes que hoy se piensan para Gemini (candidato aplazado) irán en `1-gemini/agentes-gemini/`, no en `agentes-sdk/`: esa carpeta es solo para agentes que usan el SDK de Claude.

## Convenciones

- Ramas: `claude/<tema>` para tu trabajo. Cambios al contrato, reglas o scripts: rama `humano/<tema>`.
- Commits: empiezan con `[claude]`.
- Antes de cambiar la estructura de carpetas: proponer, esperar el visto bueno y solo entonces crear. Después corre `python scripts/estructura.py revisar` para actualizar `ESTRUCTURA.md`.
- Los identificadores de pisos, departamentos y puestos son por función (`ai-engineering`), no por número, y no cambian una vez fijados.
- El arnés habla solo por el contrato y no depende del modelo.
- Las trazas se encienden desde el primer agente y no se apagan: toda corrida deja su traza (decisión A37). Ver `3-claude/memoria/LEEME.md`.
- Los repos de clientes no se transfieren a la organización ni se tratan como propios: solo se les da acceso.
- Los repositorios que analiza la oficina son de Juanse y se consideran de confianza (decisión A32, 2026-11-06).
- Cada candidato a automatizar que aparezca sobre la marcha va a `DECISIONES.md` como aplazado, no se construye.

## Al empezar una sesión

Antes de tocar nada: lee `NOTAS.md` (estado actual), `DECISIONES.md`, tu memoria (empieza por la nota «EMPEZAR AQUÍ» más reciente) y `git log -20`. Resume el estado en 5 líneas y espera la confirmación de Juanse. Si algo no coincide con el código, manda el código.

## Contra las alucinaciones

- Si no sabes algo del proyecto, pregunta; no asumas.
- Verifica en el código antes de afirmar que algo existe o está hecho.
- Cambios grandes: propón primero y espera el visto bueno.
- La memoria puede estar desactualizada: comprueba cualquier archivo, rama o estado que cite antes de recomendarlo.

## Dónde mirar primero

`LEEME.md` (mapa y convenciones) · `DECISIONES.md` (qué se aceptó, qué quedó aplazado) · `NOTAS.md` (bitácora y estado actual) · `ESTRUCTURA.md` (qué carpetas tienen contenido). Cómo no perder el contexto al cambiar de cuenta de Claude: `Documentación/Contexto entre cuentas/`.
