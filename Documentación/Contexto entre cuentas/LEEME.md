# Contexto entre cuentas de Claude

Cómo no perder el contexto del proyecto cuando se trabaja con más de una cuenta de Claude (hoy dos, que se alternan por semanas). El documento de esta carpeta es la guía general; este `LEEME` dice cómo la aplica **este** proyecto.

| Documento | Qué es |
|---|---|
| `estrategias_contexto_claude_v1.0_2026-11-21.md` | La guía original, sin cambios: la memoria debe vivir en el repositorio y no en la cuenta |

## Cómo lo aplica este proyecto

| La guía pide | En este proyecto |
|---|---|
| `CLAUDE.md` | Existe, en la raíz. Ahora incluye cómo arrancar una sesión y las reglas contra las alucinaciones |
| `DECISIONS.md` | Es `DECISIONES.md`: lo aceptado, lo rechazado y lo aplazado, cada uno con su porqué |
| `HANDOFF.md` | Es la sección **«Estado actual y siguiente paso»**, al principio de `NOTAS.md`. No hay un archivo aparte: uno nuevo en la raíz lo bloquearía el chequeo de zonas |
| `TODO.md` o `ROADMAP.md` | Los pendientes en orden van dentro de esa misma sección; las ideas aplazadas, en `DECISIONES.md` |
| Git como memoria | Commits que empiezan con `[claude]`; al arrancar se lee `git log -20` |
| Prompt fijo de arranque | Abajo |
| Memoria en el repositorio | Parcial. La memoria completa vive en el computador de Juanse (carpeta de Claude), compartida entre las cuentas, y no entra al repositorio porque lleva preferencias personales. Lo esencial para continuar está en `NOTAS.md` |

## Prompt fijo para abrir una sesión

> Antes de tocar nada, lee `NOTAS.md` (estado actual), `DECISIONES.md`, tu memoria (empieza por la nota «EMPEZAR AQUÍ» más reciente) y `git log -20`. Resúmeme en 5 líneas el estado del proyecto y espera mi confirmación. Si algo no coincide con el código, manda el código.

Si el resumen sale mal, se corrige antes de que escriba nada.

## Dónde este proyecto se aparta de la guía

- **«Siempre hacer commit y push».** Aquí commit, PR y merge solo con la aprobación de Juanse, y nunca se hace push de la rama de Gemini (`gemini/…`). Lo que va a `main` entra por pull request.
- **«Escribir `#` guarda la línea en `CLAUDE.md`».** No se usa: `CLAUDE.md` son las reglas del proyecto, y las notas van a la memoria o a `NOTAS.md`.
- **«Usar la cuenta vieja para escribir el traspaso».** Se aplica: antes de cambiar de cuenta, la cuenta que vivió el trabajo actualiza `NOTAS.md`.

## Al cerrar cada sesión

Actualizar la sección «Estado actual y siguiente paso» de `NOTAS.md`, agregar una entrada fechada abajo con lo que se aprendió, y hacer commit y PR cuando Juanse lo apruebe. Si solo queda en el computador, otro equipo no lo ve.
