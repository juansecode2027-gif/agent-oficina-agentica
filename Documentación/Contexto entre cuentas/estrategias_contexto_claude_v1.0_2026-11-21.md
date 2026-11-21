# Estrategias para no perder el contexto al cambiar de cuenta de Claude

*Versión 1.0 · 2026-11-21*

La memoria del proyecto vive en el repositorio, no en la cuenta: guía práctica para Claude Code.

## 1. Idea central

Todo lo que está en archivos del repositorio lo lee cualquier cuenta de Claude que conectes, hoy o después. Por eso la **memoria debe vivir en el repo y no en la cuenta**.

## 2. Archivos de contexto en el repo

### 2.1 CLAUDE.md (raíz del repo)
- Claude Code lo lee solo al inicio de cada sesión, sin importar la cuenta.
- Incluye el stack, la estructura de carpetas, los comandos (correr, testear, desplegar), convenciones y reglas del tipo «nunca toques X».
- Si aún no existe, `/init` genera una primera versión leyendo el código; luego se ajusta a mano.

### 2.2 HANDOFF.md (resumen de cada sesión)
- Antes de cerrar una sesión pide: *«Actualiza HANDOFF.md con lo que hicimos, lo que quedó a medias, los bugs conocidos y el siguiente paso.»*
- Que sobrescriba la parte de «estado actual» y agregue una entrada fechada abajo.
- Es justo lo que falta al cambiar de cuenta.

### 2.3 DECISIONS.md (decisiones y porqués)
- Ejemplos: «Usamos Supabase y no Firebase porque…», «La auth va por X».
- Evita que la cuenta nueva reabra o deshaga decisiones ya tomadas.

### 2.4 TODO.md / ROADMAP.md
- Lista de lo hecho, en progreso y pendiente, con casillas.
- Evita que Claude invente tareas o repita trabajo.

## 3. Hábitos de trabajo

### 3.1 Git como memoria
- Commits pequeños con mensajes que digan qué cambió y por qué.
- Al arrancar, pedir que lea `git log -20` y `git diff`: es historia real, no inventada.

### 3.2 Prompt fijo para arrancar cada sesión
> Antes de tocar código, lee CLAUDE.md, HANDOFF.md, DECISIONS.md y `git log -20`. Resúmeme en 5 líneas el estado del proyecto y espera mi confirmación.

Si el resumen sale mal, se corrige antes de que escriba código: es la mejor defensa contra las alucinaciones.

### 3.3 Reglas contra las alucinaciones (dentro de CLAUDE.md)
- «Si no sabes algo del proyecto, pregunta; no asumas.»
- «Verifica en el código antes de afirmar que algo existe.»
- «Usa plan mode para cambios grandes.»

### 3.4 Sesiones cortas y enfocadas
- Una tarea por sesión.
- Usar `/compact` o `/clear` cuando la conversación se alargue.
- Los contextos largos y mezclados también producen alucinaciones.

## 4. Rescatar el contexto de la cuenta vieja

- La memoria y los chats de la cuenta vieja no pasan a la cuenta nueva.
- Cuando se renueven los tokens, usar la cuenta vieja una última vez para que escriba el HANDOFF.md completo.
- Si trabajaste en el mismo computador, Claude Code guarda las sesiones localmente (`~/.claude/projects`). Con `claude --resume` quizá se vean desde la cuenta nueva; no es seguro, pero vale la pena probar.

## 5. Extras opcionales

### 5.1 Proyecto de claude.ai en la cuenta nueva
Subir CLAUDE.md, HANDOFF.md y DECISIONS.md como conocimiento del proyecto, para los chats fuera de Code.

### 5.2 Automatización
- Un hook de Claude Code al terminar la sesión puede recordar actualizar HANDOFF.md o agregar una entrada al log.
- En Claude Code, escribir `#` al inicio de un mensaje guarda esa línea en la memoria del proyecto (CLAUDE.md).

## 6. ¿Con qué cuenta se crean los archivos?

No hace falta pasar nada de una cuenta a otra: los archivos se guardan en el repositorio y cualquier cuenta que lo conecte los lee. Lo que importa es con cuál cuenta se escriben.

| Opción | Cuándo usarla |
|---|---|
| **Cuenta vieja (recomendada)** | Cuando se renueven los tokens: tiene el contexto de lo construido. Que escriba CLAUDE.md, HANDOFF.md y DECISIONS.md, y hacer commit y push. |
| **Cuenta nueva** | Si no se puede esperar: que lea el código y el `git log` y genere los archivos. Revisarlos y corregir lo falso, porque no vivió la historia y puede inventar detalles. |

**Siempre hacer commit y push** después de crear o actualizar los archivos; si solo quedan en el computador, otra máquina no los ve.

## 7. Flujo resumido

1. Escribir CLAUDE.md, HANDOFF.md y DECISIONS.md (idealmente con la cuenta vieja).
2. Commit y push al repositorio.
3. Conectar la cuenta nueva y arrancar con el prompt fijo.
4. Corregir el resumen inicial si hay errores.
5. Al cerrar cada sesión: actualizar HANDOFF.md, commit y push.
