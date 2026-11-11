# Criterios de éxito de la fábrica

Cuándo una corrida de la fábrica de agentes salió bien, con un número. Los fijó Juanse el 2026-11-11 (decisión A43). El lanzador (`3-claude/agentes-sdk/correr_fabrica.py`) califica cada corrida contra ellos al terminar y los muestra con ✅ o ❌.

| Criterio | Meta | Cómo se mide |
|---|---|---|
| Corrida aprobada por Juanse | Estado `aprobada` | El estado final de la corrida |
| Revisiones aprobadas al primer intento | ≥ 70 % | Las trazas: cuántas de las revisiones no tuvieron que devolver trabajo |
| Vueltas de corrección | ≤ 1 de las 3 permitidas | El motor |
| Tokens por corrida | ≤ 720.000 | El tope por trabajo, (agentes + 6) × 40.000 |
| Cambios fuera de las rutas permitidas | 0 | La guardia y la revisión con Git |
| Pruebas del proyecto en la copia | 100 % en verde | Se corren al terminar, dentro de la copia de trabajo |

Un criterio sin poder medirse aparece como ➖, nunca como ✅: no se finge un verde.

## Por encargo

Cada encargo trae además su propia meta, que mide el Evaluador con la misma prueba antes y después. El encargo de la primera prueba es mejorar el RAG: pasar el hit rate de 0,81 a 0,90 o más sin bajar el ahorro de tokens del 80 % (`medir-rag`, corpus `biblioteca-oficina`).

## Topes que acompañan a los criterios

- **Por paso:** 120.000 tokens nuevos (un paso mínimo ya gasta de 10.000 a 18.000 solo de arranque) y 30 turnos.
- **Por trabajo:** 720.000 tokens.
- **Por tiempo:** 20 minutos por paso.

Si un paso se pasa de cualquiera de los topes, la corrida termina como `tope` o `fallida` con el motivo; no se inventa un resultado.
