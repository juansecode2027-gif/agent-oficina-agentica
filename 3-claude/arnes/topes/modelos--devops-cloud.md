# Modelos por agente · DevOps y LLMOps de producción

> Generado por `estimador_gasto.py --escribir` a partir de las fichas de `departamentos/devops-cloud/agentes/` y del historial de corridas (`evals/historial/`). **No se edita a mano**: se cambia la ficha o `evidencia-modelos.json` y se vuelve a generar. Una prueba comprueba que este archivo no se quede distinto de las fichas.

## La regla

El modelo más barato que cumpla: **Opus** para liderar, diseñar y revisar seguridad (decisiones difíciles de deshacer); **Sonnet** para quienes escriben, analizan o revisan a volumen; **Haiku** para lo mecánico (hoy ningún agente lo usa). La temperatura **no se puede fijar** con Claude Code: el determinismo se logra con reglas en código, salida estructurada y rúbricas.

## La tabla (punto M1 del checklist)

| Agente | Modelo | Tope por llamada | Por qué | Costo por paso (US$) | Latencia por paso | Acierto al primer intento | Evidencia |
|---|---|--:|---|--:|--:|--:|---|
| Ingeniero de plataforma | Sonnet | 40.000 | Escribe, analiza o revisa a buen volumen dentro del tope por llamada; el revisor siempre es otro agente. | 0,05 a 0,08 (prueba de humo) | 9 a 18 s (prueba de humo) | sin datos todavía | pendiente: experimento E01 |
| Líder DevOps | Opus | 40.000 | Decide o revisa cosas difíciles de deshacer (diseño, plan, seguridad), así que se paga el modelo más capaz. | ≈ 0,15 (prueba de humo) | 9 a 18 s (prueba de humo) | sin datos todavía | pendiente: experimento E01 |
| Revisor de despliegue | Opus | 40.000 | Decide o revisa cosas difíciles de deshacer (diseño, plan, seguridad), así que se paga el modelo más capaz. | ≈ 0,15 (prueba de humo) | 9 a 18 s (prueba de humo) | — (revisa: su acierto se mide al calibrar al juez) | pendiente: experimento E01 |
| Diagnosticador de incidentes | Sonnet | 40.000 | Escribe, analiza o revisa a buen volumen dentro del tope por llamada; el revisor siempre es otro agente. | 0,05 a 0,08 (prueba de humo) | 9 a 18 s (prueba de humo) | sin datos todavía | pendiente: experimento E01 |

4 agentes: 2 en Opus y 2 en Sonnet. Con datos de corridas reales: 0 de 4.

## De dónde sale cada columna

| Columna | Con corridas reales | Mientras no las hay |
|---|---|---|
| Costo por paso | La mediana del costo de sus pasos en el historial (equivalente en API) | El costo de un paso mínimo medido en la prueba de humo, **por modelo, no por agente** |
| Latencia por paso | La mediana y el máximo de la duración de sus pasos | El rango de la prueba de humo, para cualquier modelo |
| Acierto al primer intento | Qué parte de sus corridas terminó sin que una revisión le devolviera el trabajo | Sin datos. Los que solo revisan se miden al calibrar al juez |
| Evidencia | Lo que diga el experimento E01 para ese agente | Pendiente: la asignación es por regla, no por medición |

La prueba de humo es del 2026-11-11 (pruebas reales con Claude Code 2.1.322 (prueba_de_humo.py --real y la prueba del Analista)); sirve para comparar, no para facturar.

## Cuánto se podría ahorrar cambiando de modelo

Suma un paso mínimo por agente (lo que se midió). Los tres casos usan el costo bajo, medio y alto de un paso con Sonnet. **Es el techo del ahorro posible, no una promesa**: si la calidad se mantiene lo dice el experimento de modelos.

| Escenario | Costo del recorrido (US$, medio) | Cambio: caso optimista | Cambio: caso medio | Cambio: caso pesimista |
|---|--:|--:|--:|--:|
| Hoy | 0,430 | 0 % | 0 % | 0 % |
| Pasar los 2 Opus a Sonnet | 0,260 | −50,0 % | −39,5 % | −30,4 % |
| Pasar a Sonnet: Líder DevOps | 0,345 | −25,0 % | −19,8 % | −15,2 % |
| Pasar a Sonnet: Revisor de despliegue | 0,345 | −25,0 % | −19,8 % | −15,2 % |

## Cómo se llena la evidencia

1. Se corre el experimento **E01 · Modelo por rol** (ver `Documentación/Evals/indicadores-evals-v1.0-2026-11-11.md`): los mismos casos con cada modelo, tres veces cada uno, calificados con la rúbrica del piso.
2. Una variante gana si su calidad no baja más de 1 punto frente a la línea base, ahorra algo y su consistencia es de al menos 80 %.
3. El resultado se anota en `evidencia-modelos.json` (por agente: fecha y resumen) y se regenera este archivo. Hoy no hay ninguno: **todas las asignaciones son por regla, no por medición**.
