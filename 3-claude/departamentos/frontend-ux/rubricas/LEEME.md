# Rúbricas del Loop 2 de Frontend

Una rúbrica es la lista exacta de criterios con la que un revisor califica el trabajo de los ingenieros en un paso de revisión del grafo. **La rúbrica se llama como el paso** (`<paso>.md`), así el ejecutor la encuentra sola. Tienen el mismo formato que las de AI Engineering (ver su `LEEME.md`): columna **Comprueba** (`código` o `juez`, decisión A54) y gravedad `bloquea`, `importante` o `sugerencia`.

| Archivo | Paso | Quién califica | Qué mira |
|---|---|---|---|
| [revision-diseno.md](revision-diseno.md) | `revision-diseno` | Diseñador UX/UI | Que el branding no cambie y que la mejora visual sea real, con el branding del repositorio |
| [pruebas.md](pruebas.md) | `pruebas` | Tester Frontend | Que lo que ya funcionaba siga funcionando y que lo nuevo quede probado |
| [calidad.md](calidad.md) | `calidad` | Revisor de calidad | Que el stack y la estructura no cambien, que compile, que quede documentado y que sea seguro |

## Para qué caso son

Son las rúbricas de **mejorar un repositorio que ya tiene su frontend** (objetivo 2), con la regla confirmada por Juanse: **se respetan su stack, su branding y su estructura, y las mejoras visuales parten de ahí**. Para un proyecto nuevo (familias y catálogo, P36) habrá otra rúbrica, como enfoque aparte.

## Cuenta

21 criterios: 11 de código y 10 de juez; 13 bloquean. Más 4 indicadores que se miden pero no califican. Las comprobaciones de código están en `3-claude/arnes/motor/comprobaciones.py`.

## Versiones

Cada rúbrica lleva su `version` en el encabezado y su historial al final. Cambiar una rúbrica es cambiar la memoria procedimental: con aprobación de Juanse.
