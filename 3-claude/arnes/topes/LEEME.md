# Topes y modelos

Aquí vive lo que dice **cuánto puede gastar cada agente y con qué modelo**. Los topes en sí los aplica el motor (`3-claude/arnes/motor/topes.py`: 40.000 tokens por llamada y (agentes del piso + 6) × 40.000 por trabajo); esta carpeta guarda la decisión de modelos y la herramienta que la estima.

| Archivo | Qué es |
|---|---|
| [modelos--frontend-ux.md](modelos--frontend-ux.md), [modelos--backend-apis.md](modelos--backend-apis.md), [modelos--datos-sql.md](modelos--datos-sql.md) y [modelos--recepcion-triaje.md](modelos--recepcion-triaje.md) | La misma tabla para Frontend, Backend, Datos y Recepción (decisiones A65, A80 y A82). **Se generan, no se editan a mano** |
| [modelos.md](modelos.md) | La tabla de modelos por agente de AI Engineering: modelo, tope, por qué, costo estimado por paso y **evidencia**. **Se genera, no se edita a mano.** |
| [estimador_gasto.py](estimador_gasto.py) | Calcula cuánto costaría un recorrido y cuánto bajaría si algún agente cambiara de modelo, sin gastar tokens, y regenera `modelos.md` |
| [estimador_proyecto.py](estimador_proyecto.py) | Cuánto **podría** gastar una ruta de departamentos antes de correrla: mínimo, típico y máximo, con el freno del motor (A112). No gasta tokens. Desde A114 aprende: compara cada corrida con el pronóstico guardado al lanzarla y, con 5 corridas, ajusta el mínimo y el típico de esa orquestación (×0,5 a ×2) |
| `evidencia-modelos.json` | (Aún no existe.) Aquí se anota el resultado del experimento de modelos, por agente. Cuando exista, `modelos.md` lo muestra |
| [pruebas/](pruebas/) | Las pruebas del estimador. Una comprueba que `modelos.md` no se quede distinto de las fichas |

## Cómo se usa

```
python -I 3-claude/arnes/topes/estimador_gasto.py             # escenarios de ahorro
python -I 3-claude/arnes/topes/estimador_gasto.py --meta 20   # qué cambios bajan el costo al menos 20 %
python -I 3-claude/arnes/topes/estimador_gasto.py --escribir  # regenera las tablas de los cinco departamentos
python -I 3-claude/arnes/topes/estimador_gasto.py --piso backend-apis --meta 20
python -I 3-claude/arnes/topes/estimador_proyecto.py --ruta recepcion-triaje,backend-apis,devops-cloud   # antes de correr una ruta
python -I 3-claude/arnes/topes/estimador_proyecto.py --ruta ai-engineering --tamano pequeno --reintentos 1
python -I -m unittest discover -s 3-claude/arnes/topes/pruebas
```

## Qué dice y qué no dice

- El estimador suma **un paso mínimo por agente** con los costos que ya se midieron (`3-claude/memoria/panel/mediciones-fabrica.json`). Dice cuánto se **podría** ahorrar cambiando de modelo: con los costos de hoy, pasar los 3 agentes que usan Opus a Sonnet bajaría el recorrido mínimo entre 17,9 % y 33,3 % (24,6 % en el caso medio).
- **No dice si la calidad se mantiene.** Eso lo mide el experimento E01 (ver `Documentación/Evals/indicadores-evals-v1.0-2026-11-11.md`), que sí gasta tokens y no se corre sin el visto bueno de Juanse. Hasta entonces **toda asignación de modelo es por regla, no por medición**, y `modelos.md` lo dice en cada fila.
- Las cifras en dólares son estimadas por Claude Code con el plan de Juanse: sirven para comparar, no para facturar.
- La temperatura no se puede fijar con Claude Code, así que no aparece aquí.

Decisión A47.

## Reglas del router (`reglas-router.json`)

Por piso: el modo (`sombra` o `activo`), quién nunca baja de modelo, el modelo máximo por tamaño del encargo y cuántos pasos opcionales se quedan.
Hoy AI Engineering, Frontend, Backend, Datos y Recepción están en **sombra**: en AI Engineering, en un encargo pequeño el router bajaría al Arquitecto de Opus a Sonnet y dejaría 2 opcionales, pero solo lo anota. En Frontend y Backend nadie baja de modelo; solo se recortan los pasos opcionales (maqueta y estado en Frontend; integraciones en Backend, que se queda con un opcional en un encargo mediano o grande). En Datos y en Recepción nadie baja de modelo y no hay nada que recortar: no tienen pasos opcionales, así que el router solo anota (decisiones A80 y A82).
Lo usa `3-claude/arnes/motor/router.py` (decisión A50).

Dos secciones más (decisión A57): `activacion` (las condiciones para recomendar activar el router: corridas mínimas, ahorro mínimo, tolerancia de calidad, casos mínimos de E01 y si se exige E01) y `freno` (cuándo el router activo vuelve solo a sombra). Las lee `router_informe.py`.

### `evidencia-modelos.json` (lo que deja el experimento E01)
Por agente: `{"fecha": "2026-11-20", "resumen": "Sonnet empata en calidad", "calidad_delta": -0.5, "n_casos": 12}`. `calidad_delta` son los puntos de calidad con el modelo menor frente a la ficha (negativo = peor); `n_casos` cuántos casos se compararon. `resumen` aparece en `modelos.md`; los otros dos los usa el informe del router para decidir. Hoy el archivo no existe: ningún agente tiene evidencia.
