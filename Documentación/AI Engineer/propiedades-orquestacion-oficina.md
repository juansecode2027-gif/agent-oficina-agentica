# Propiedades de la orquestación de la oficina

Qué tiene la orquestación de la oficina y conviene tener presente al construir el arnés de un piso. Es una lista propia del proyecto, **aparte de los 31 puntos del checklist** (`checklist-ingenieria-agentica-teoria.md`), que se queda como está. Redactada el 2026-11-17.

| # | Propiedad | En palabras simples | Cómo lo tenemos | Estado |
|---|---|---|---|---|
| O10 | Patrón de orquestación | Cómo se organizan: en fila, en paralelo o con un Líder que reparte | Un grafo fijo por piso (`3-claude/arnes/grafo/`): pasos en fila, grupos en paralelo y un Líder que activa los pasos opcionales. La fábrica de AI Engineering tiene 17 pasos | ✅ |
| O11 | Verificación cruzada | Quien escribe nunca revisa; otro agente califica con una rúbrica | Regla 5 de las reglas de cada piso. Los permisos lo hacen cumplir en las herramientas: quien edita código no corre pruebas y quien corre pruebas no edita. El motor **no comprueba** en el grafo que el revisor sea otro agente distinto del que escribió | ✅ en permisos · ◐ en el grafo |
| O12 | Topes globales del flujo | Presupuesto de tokens del trabajo completo y máximo de vueltas de corrección | (agentes del piso + 6) × 40.000 tokens por trabajo y máximo 3 vueltas. Al llegar al tope, la corrida **se detiene** con estado «tope»; no sigue ni termina sola. Nunca gasta más del tope | ✅ |
| O13 | Trabajo en paralelo sin pisarse | Si dos agentes construyen a la vez, sus partes no chocan | Las rutas de dos agentes que escriben no se pisan (el motor lo valida) y el paralelo se usa solo donde los datos no se mezclan. **No hay un paso que junte partes**, porque no hace falta si las rutas son distintas. La guardia deshace lo que cae fuera de las rutas de todos los agentes del piso, pero no lo atribuye a un agente concreto. «Cero conflictos» es un objetivo, aún sin medir | ◐ |
| O14 | Traza del flujo completo | Un solo hilo que conecta los pasos de todos los agentes de una tarea | Una traza por corrida, con numeración continua entre todos los agentes, incluso si la corrida se reanuda (A68) | ✅ |
| O15 | Corridas recuperables | Un corte no pierde lo ya hecho | Puntos de control tras cada grupo de pasos y cada aprobación; `correr_fabrica.py --reanudar` retoma sin volver a pagar (A68). Lo que estaba a medias al cortarse se repite entero | ✅ solo con agentes simulados |

**Lo que se busca con ellas, y todavía no está comprobado:** que los errores se atrapen antes de llegar a Juanse (O11) y que no haya conflictos entre agentes en paralelo (O13). Eso solo se puede afirmar con corridas reales.
