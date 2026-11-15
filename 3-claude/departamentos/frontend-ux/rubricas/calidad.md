---
id: calidad
nombre: Calidad sin cambiar el stack ni la estructura
paso: calidad
revisor: revisor-calidad
version: 1.0.0
fecha: 2026-11-14
estado: borrador
---

# Rúbrica · Calidad sin cambiar el stack ni la estructura

La usa el **Revisor de calidad** en el paso `calidad`, en paralelo con las pruebas. Al mejorar un repositorio existente (objetivo 2), **el stack y la estructura se respetan**; además, lo entregado compila, queda documentado con su antes y su después, y es seguro.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia. Sin evidencia no hay veredicto.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse.
- No corrijas nada tú: quien escribe nunca verifica.
- La columna **Comprueba** dice quién decide. Los de `código` llegan ya decididos y no se recalifican; los de `juez` los calificas tú. Si uno de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| R1 | **El diagnóstico documenta el stack, el branding y la estructura** que el repositorio ya tenía: es la referencia de todo lo demás | `diagnostico.md` tiene esas tres partes | código | `bloquea` | `analista-interfaz` |
| R2 | **El stack no cambia:** ninguna dependencia nueva, quitada o con cambio de versión mayor sin aprobación | Comparar `package.json` antes y después | código | `bloquea` | `ingeniero-componentes` |
| R4 | **La estructura no cambia:** ningún archivo movido, renombrado ni borrado, salvo que el plan lo pida | Los cambios desde la base no tienen borrados ni renombres | código | `bloquea` | `ingeniero-componentes` |
| N1 | **Compila y tipa sin errores** | Correr el revisor de tipos de TypeScript en la copia, sin instalar nada | código | `bloquea` | `ingeniero-componentes` |
| N3 | **Cada cambio está en la ruta de su dueño** (por ejemplo, el Tester solo toca pruebas) | Los cambios contra los permisos por rol del piso | código | `bloquea` | `ingeniero-componentes` |
| N5 | **Sin secretos** en el código ni en los documentos | Buscar patrones de secretos en lo agregado, sin mostrar su valor | código | `bloquea` | `ingeniero-componentes` |
| N6 | **Nada de lo que los agentes afirman contradice los datos:** cada fuente citada existe y dice lo que afirmaron | Control de alucinaciones (A55) | código | `bloquea` | `ingeniero-componentes` |
| M6 | **El antes y el después quedan documentados:** cada ingeniero que cambió algo lo explica en su `cambios-<agente>.md` con un «Antes» y un «Después» | Leer los documentos de los ingenieros | código | `bloquea` | `ingeniero-componentes` |
| N4 | **El alcance es proporcional al plan:** no se rediseñó ni se reescribió lo que no se pidió | Comparar los cambios con las tareas del plan | juez | `importante` | `ingeniero-componentes` |

## Indicadores del repositorio (no se califican)

Se miden antes y después, para mostrar en el dashboard cuánto mejoró el repositorio. No devuelven trabajo.

| Indicador | Qué debería pasar |
|---|---|
| Colores escritos a mano | Bajar |
| Peso del paquete (build) | No crecer más de un 10 %; más que eso es una alerta |
| Pantallas con todos sus estados | Subir |
| Problemas de contraste | Bajar |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia.

## Historial

- **1.0.0** (2026-11-14): primera versión (decisión A64). Los indicadores todavía no se calculan: quedan definidos para cuando el lanzador mida el repositorio antes y después.
