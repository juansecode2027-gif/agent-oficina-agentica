# Agentes que llaman a Claude (corren en la máquina local)

Aquí vive todo lo que **llama a Claude**. Es la excepción a la plantilla del laboratorio (decisión del 2026-11-01): el código determinístico se queda en `3-claude/arnes/` y en `scripts/`; lo que le habla a un modelo se guarda aparte, aquí.

## Ejecutores

El motor del arnés (`3-claude/arnes/motor/`) no llama a Claude: recibe un **ejecutor** con un solo método, `ejecutar(perfil, paso, intento) -> Resultado`. Se cambia de ejecutor sin tocar el motor.

| Archivo | Quién hace el trabajo | Estado |
|---|---|---|
| `EjecutorSimulado` (en el motor) | Agentes de mentira, sin gastar tokens | Hecho, para las pruebas |
| `ejecutor_claude_code.py` | Claude Code (`claude -p`) con la sesión del plan de Juanse | **Hecho y probado con un Claude Code de mentira.** Falta la primera corrida real (decisión A41) |
| `ejecutor_sdk.py` | `claude_agent_sdk` con clave de API | Aplazado (P29) |

## Cómo corre un paso con Claude Code

1. **Copia de trabajo.** Antes de la corrida, `copia.py` crea un `git worktree` con rama propia. Los agentes trabajan ahí; el repositorio original no se toca.
2. **Una llamada por paso**, dentro de la copia: modelo de la ficha (opus o sonnet), la ficha y las reglas del piso como instrucciones, el encargo, lo que dejaron los pasos anteriores y las correcciones que pidieron los revisores.
3. **Solo sus herramientas** (`--tools`) en modo `dontAsk`: lo que no está permitido se niega.
4. **La guardia** (`guardia.py`) corre como hook antes de cada uso de herramienta: rutas por agente, comandos exactos del catálogo (sin `;`, `&&`, `|`, redirecciones), paquetes permitidos, nunca `.env` ni `.git`. Cada decisión queda en un registro por paso.
5. **Revisión con Git al terminar el paso:** lo que cambió fuera de las rutas de cualquier agente del piso se deshace y se anota en la traza. Se mira contra el commit de partida, así que también se ve lo que un agente guarde con `git commit`.
6. **El resultado** vuelve en un formato fijo (`resumen`, `documento`, `hallazgos`, `preguntas`, `activar`). Los hallazgos solo cuentan en pasos de revisión y `activar` solo acepta pasos opcionales que existen.
7. **Trazas:** cada paso deja sus permisos negados, las herramientas usadas, los turnos, la lectura de caché y el costo estimado. Cantidades y nombres, nunca contenido.

Si Claude Code falla, se pasa del tiempo o no entrega el formato pedido, la corrida termina como `fallida`. No se inventa un resultado.

## Reglas de seguridad

- Sin `ANTHROPIC_API_KEY` en el entorno del hijo: usa el plan, no la API. Nunca hay claves en archivos.
- Sin configuración personal ni `CLAUDE.md` ajeno (`--setting-sources` vacío, sin comandos ni MCP).
- Sin permisos escritos para el piso, el ejecutor no arranca (hoy: solo AI Engineering y Frontend).
- Sin internet para los agentes (sin `WebFetch` ni `WebSearch`; `git push` negado).

## Pruebas

```
python -I -m unittest discover -s 3-claude/agentes-sdk/pruebas -v
```

Usan un Claude Code de mentira: no gastan tokens ni usan el plan. Incluyen la fábrica completa (15 pasos) corriendo de punta a punta con el motor.

## Pendiente de verificar en la primera corrida real

- Que el hook `PreToolUse` use el protocolo esperado (código 2 niega).
- Que `--setting-sources ""` desactive la configuración personal.
- Que el plan permita este uso automatizado y cuánto de sus límites consume una corrida.
- El tope por paso (ver «Pendientes por decidir» en `DECISIONES.md`).
