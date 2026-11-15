---
id: pruebas
nombre: Pruebas que protegen lo que ya funcionaba
paso: pruebas
revisor: tester-frontend
version: 1.0.0
fecha: 2026-11-14
estado: borrador
---

# Rúbrica · Pruebas que protegen lo que ya funcionaba

La usa el **Tester Frontend** en el paso `pruebas`, en paralelo con la revisión de calidad. Al mejorar un repositorio existente (objetivo 2), lo primero es **no romper lo que ya funcionaba**; lo segundo, que lo nuevo quede probado.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia (comando, archivo o cifra). Sin evidencia no hay veredicto.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse.
- No corrijas el código de la aplicación para que una prueba pase.
- La columna **Comprueba** dice quién decide. Los de `código` llegan ya decididos y no se recalifican; los de `juez` los calificas tú. Si uno de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| N2 | **Las pruebas que ya existían siguen pasando** | Correr las pruebas del proyecto en la copia de trabajo | código | `bloquea` | `ingeniero-componentes` |
| P1 | **Lo tocado tiene pruebas:** si se cambiaron componentes o pantallas, hay pruebas nuevas o actualizadas | Comparar los archivos de interfaz cambiados con los archivos de pruebas cambiados | código | `bloquea` | `tester-frontend` |
| P2 | **Se prueban los casos de error y de vacío** de lo tocado | Leer las pruebas nuevas | juez | `importante` | `tester-frontend` |
| P3 | **Cada falla dice cómo reproducirla y quién la arregla** | Leer `reporte-pruebas.md` | juez | `importante` | `tester-frontend` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia, más `reporte-pruebas.md`.

## Historial

- **1.0.0** (2026-11-14): primera versión (decisión A64). Que el Tester solo toque pruebas lo vigila N3 (rutas por dueño), en la rúbrica de calidad.
