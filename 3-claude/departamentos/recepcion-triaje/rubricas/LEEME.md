# Rúbricas del Loop 2 de Recepción

Una rúbrica es la lista exacta de criterios con la que un revisor califica el trabajo de un paso de revisión del grafo. **La rúbrica se llama como el paso** (`<paso>.md`), así el ejecutor la encuentra sola. Tiene el mismo formato que las de los demás pisos: columna **Comprueba** (`código` o `juez`, decisión A54) y gravedad `bloquea`, `importante` o `sugerencia`.

| Archivo | Paso | Quién califica | Qué mira |
|---|---|---|---|
| [revision.md](revision.md) | `revision` | Revisor de ruta | Que la ficha se pueda ejecutar tal cual, que el encargo le diga a cada piso qué hacer sin agregar nada y que la ruta tenga sentido frente al repositorio |

## Cuenta

18 criterios: 10 de código y 8 de juez; 14 bloquean. Ids propios del piso, sin repetir los de otros pisos (decisión A79): **F** (la ficha) y **A** (el encargo, el diagnóstico, la ruta y la seguridad). Las comprobaciones de código están en `3-claude/arnes/motor/comprobaciones.py`.

## Por qué la ficha se revisa casi toda por código

La ficha tiene un formato fijo (`compartidos/ficha-de-ruta.md`) y casi todo lo que la hace ejecutable se puede comprobar sin juicio: que los pisos existan, que el orden sea el de la regla 9, que cada etapa arranque con la aprobación de la anterior, que el tope sea el del piso y que diga el modo. El juez queda para lo que sí pide criterio: si la ruta cubre lo que Juanse pidió, si es coherente con el diagnóstico y si el encargo no agrega nada.

## Lo que todavía no se comprueba

- **Que la ruta se ejecute de verdad:** el arnés que lanza las etapas de la ficha, una tras otra, todavía no existe.
- **Las alertas del diagnóstico** (A9) las califica el juez: el código no sabe si una frase del repositorio es una instrucción dirigida a agentes.

## Versiones

Cada rúbrica lleva su `version` en el encabezado y su historial al final. Cambiar una rúbrica es cambiar la memoria procedimental: con aprobación de Juanse.
