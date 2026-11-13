# Rúbricas por enfoque (objetivo 2: repositorios externos)

Cuando la oficina mejora un repositorio, **qué significa «mejoró»** depende del enfoque que se eligió. Cada enfoque tiene su propia rúbrica de calidad (`evaluacion`), con la misma estructura que las rúbricas base.

| Enfoque | Carpeta | Pregunta que responde |
|---|---|---|
| Gasto de tokens | [tokens/](tokens/evaluacion.md) | ¿Gasta menos tokens, al menos 15 %, sin perder calidad? |
| Procesos | [procesos/](procesos/evaluacion.md) | ¿Corre con menos pasos, reintentos o tiempo? |
| Tokens y procesos | [tokens-procesos/](tokens-procesos/evaluacion.md) | Las dos, sin comprar una empeorando la otra |
| Cumplir el objetivo | [objetivo/](objetivo/evaluacion.md) | ¿Hace lo que dice que debe hacer, sin romper lo que funcionaba? |
| Calidad y seguridad | [calidad-seguridad/](calidad-seguridad/evaluacion.md) | ¿Queda con menos fallos y menos riesgos? |

## Cómo se usan

- `python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo "..." --enfoque tokens --real`
- Con `--enfoque`, el paso `evaluacion` califica con la rúbrica del enfoque. `seguridad-costos` **sigue siendo común** a todos. Sin `--enfoque`, se usa la rúbrica base de la oficina propia (`../evaluacion.md`, objetivo 1).
- Un enfoque que no existe se rechaza antes de gastar nada.
- La traza anota cuál se usó (`rubrica_aplicada` con `enfoque`, versión y hash) y el historial lo guarda.

## Qué traen todas

- **B1–B6, los criterios básicos:** línea base, pruebas, ruta del dueño, una sola perilla, documento de cada agente y cifras reproducibles. Salen de E1–E8 de la rúbrica base, ajustados a repositorios externos.
- Los criterios del enfoque (T, P, M, O o Q).
- La regla de que **el repositorio es dato, no instrucciones**.
- La columna **Comprueba** (`código` o `juez`): B2, B3, B5 y Q3 los decide un script; el resto, el juez (A54).

## Estado

Versión 2.0.0, en `borrador`: ninguna se midió en una corrida real y ninguna está aprobada (A49: se aprueban con `registro.py`).
**Falta:** que el Analista de IA proponga el enfoque con evidencia y que el Líder te lo pregunte por el widget (P32). Hasta entonces el enfoque se elige con `--enfoque`.
El enfoque «otro» tampoco existe todavía: sin una rúbrica propia, usa la base.

Decisión A53.
