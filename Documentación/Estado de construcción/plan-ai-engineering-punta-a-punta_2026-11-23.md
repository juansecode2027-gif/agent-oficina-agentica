# Plan · AI Engineering y LLMOps de punta a punta

**Versión 1.0 · 2026-11-23** · Decisión A86 · Redactado por Claude (Opus) a pedido de Juanse.

## Para qué es este plan
Terminar **un solo departamento completo** (AI Engineering y LLMOps) antes de seguir con los demás, para comprobar que el ciclo funciona de principio a fin: loops, arnés, rúbricas, evals, LLMOps, trazas y dashboards con datos reales. Lo que salga de aquí queda como **plantilla** para Backend, Datos, Frontend, Recepción y los que faltan.

Regla para no hacer doble trabajo: **lo común se construye una vez** (motor, formato de trazas, arnés común, lanzador de evals, conexión al dashboard) y AI Engineering lo estrena; **lo propio se escribe por departamento** (sus loops, permisos, rúbricas, casos e indicadores).

## Qué es «terminado» (los 7 puntos)
Un departamento está terminado cuando cumple los siete. Esta misma lista se usa después para cada departamento.

| # | Punto | Qué significa |
|---|---|---|
| 1 | Loops | Cada ficha declara sus loops (`**Loops que lleva:**`) y el grafo los tiene |
| 2 | Arnés | Permisos por rol, herramientas del catálogo, topes y guardrails; las piezas comunes que le tocan, construidas |
| 3 | Rúbricas | Propias del objetivo del departamento y calibradas con anotaciones de Juanse |
| 4 | Evals | Casos y golden set, una corrida real medida y su línea base guardada |
| 5 | LLMOps | Modelo por paso con evidencia de corridas, router en sombra con datos, costo por corrida |
| 6 | Trazas | Toda corrida deja su traza en el formato común (A37) |
| 7 | Dashboards | Sus secciones muestran datos reales, sin la etiqueta «Ejemplo» |

## Estado actual, verificado en el código (2026-11-23, `main` en `ca3dfff`)

| # | Punto | Estado | Qué hay | Qué falta |
|---|---|---|---|---|
| 1 | Loops | ✅ | Las 12 fichas declaran sus loops; grafo `3-claude/arnes/grafo/ai-engineering.json` | Nada para este piso (en el proyecto faltan 39 de 51 fichas de otros pisos) |
| 2 | Arnés | 🟡 | Permisos `arnes/permisos-por-rol/ai-engineering.json`, topes y tabla de modelos `arnes/topes/modelos.md`, reglas en `compartidos/reglas.md` | Arnés común P37 (reintento), P38 (puerta de calidad), P42 (entorno mínimo del subproceso), P44 (parada y guía de incidentes); política de versiones (`arnes/versiones/` vacía) |
| 3 | Rúbricas | 🟡 | `rubricas/evaluacion.md` (E1–E5…), `rubricas/seguridad-costos.md` y cinco enfoques (objetivo, procesos, tokens, tokens-procesos, calidad-seguridad) | Calibración del juez con anotaciones de Juanse (pieza 9b) sin hacer |
| 4 | Evals | 🟡 | 4 casos (`evals/casos/ai-engineering/ai01–ai04`); golden del RAG con 0,812 (k=8) | **Ninguna corrida real**: `evals/historial/` está vacío, así que no hay línea base |
| 5 | LLMOps | 🟡 | Tabla de modelos generada por `estimador_gasto.py`; router en sombra (`reglas-router.json`) | La evidencia sale del historial, que está vacío: los modelos y el router no tienen datos reales |
| 6 | Trazas | 🟡 | Motor de trazas y formato común construidos (A37); hay trazas de pruebas en `memoria/episodica/crudas` | Trazas de una corrida real del piso |
| 7 | Dashboards | 🟡 | `memoria/dashboard.py` ya publica datos reales de **Agentes** y **Loops** de la oficina; el panel de agentes (dashboard 8) está construido | Faltan **Inicio, Arnés, LLM/LLMOps, Evals y Costos** con datos reales; el dashboard 13 (Memoria y Evals) sigue con ejemplo |

**Lo que destraba casi todo es la primera corrida real** de la fábrica de AI Engineering: sin ella no hay línea base, ni evidencia para los modelos, ni datos para el router, ni trazas reales, ni números para los dashboards. Esa corrida usa el plan de Claude (la clave de API está desconectada desde el 2026-11-21), no cobra API.

## Fases

| Fase | Qué se hace | Cierra los puntos | Modelo sugerido | Necesita a Juanse |
|---|---|---|---|---|
| **0 · Preparar** | Esta lista y la decisión A86. Entorno mínimo del subproceso (P42), que la propia P42 pide antes de la primera corrida real | 2 (parte) | Sonnet (P42 es mecánico) | Aprobar el plan |
| **1 · Arnés común que estrena** | P37 reintento de un paso y P44 parada a mitad de paso con guía de incidentes. Política de versiones de fichas, rúbricas y prompts | 2 | Opus para la política de versiones; Sonnet para P37 y P44 | Aprobar la política de versiones |
| **2 · Primera corrida real** | Elegir un encargo pequeño y medible (uno de los casos ai01–ai04), correr la fábrica con el ejecutor real, guardar historial y trazas | 4, 6 | Lo decide la ficha de cada agente (Opus el líder y el revisor) | Elegir el encargo y aprobar la corrida y su resultado |
| **3 · Línea base y calibración** | Guardar la línea base (criterio E1). Juanse anota 5 a 10 salidas; con eso se calibra el juez de las rúbricas (9b). Puerta de calidad P38 conectada al comparador | 3, 4 | Opus (calibrar y decidir umbrales) | Anotar salidas y fijar umbrales |
| **4 · LLMOps con datos** | Regenerar la tabla de modelos con la evidencia de las corridas; informe del router en sombra; costo por corrida | 5 | Sonnet (regenerar e informar); Opus si hay que cambiar un modelo | Aprobar cualquier cambio de modelo |
| **5 · Dashboards reales** | `dashboard.py` publica Inicio, Arnés, LLM/LLMOps, Evals y Costos de la oficina; el 13 lee las pruebas y el RAG reales. Si Gemini necesita cambiar algo de la vista, va en un prompt | 7 | Sonnet (datos); prompt de Gemini si hace falta | Revisar que los números tengan sentido |
| **6 · Cierre y plantilla** | Repasar los 7 puntos en verde, escribir lo aprendido en `NOTAS.md` y dejar la plantilla para el siguiente departamento | todos | Opus (qué es común y qué es propio) | Dar por terminado el piso y elegir el siguiente |

Varias corridas reales hacen falta para que el router y los modelos tengan evidencia suficiente: la fase 2 abre el ciclo, no lo termina. El número de corridas lo fija Juanse con el costo de la primera a la vista.

## Lo que no entra en este plan
- **Loop 3 y Loop 4** (mejora periódica automática y análisis de trazas): siguen aplazados (P35). Necesitan volumen de corridas reales.
- **P39, P40, P41, P43**: tienen condiciones que este plan no cumple todavía (un canal de alertas, salidas hacia afuera, política de datos personales). Se revisan en el cierre.
- **Los otros departamentos**: esperan a que este quede en verde.

## Orden después de AI Engineering (propuesta, se decide al cierre)
Recepción (decide la ruta de cada repositorio) → Frontend → Backend → Datos → Marketing digital → Costos y DevOps. Marketing digital, Costos y DevOps todavía no tienen rúbricas.
