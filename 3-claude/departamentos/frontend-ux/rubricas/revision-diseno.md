---
id: revision-diseno
nombre: Diseño que respeta el branding del repositorio
paso: revision-diseno
revisor: disenador-ux-ui
version: 1.0.0
fecha: 2026-11-14
estado: borrador
---

# Rúbrica · Diseño que respeta el branding del repositorio

La usa el **Diseñador UX/UI** en el paso `revision-diseno`, después de que los ingenieros construyeron. Es la rúbrica de **mejorar un repositorio que ya tiene su frontend** (objetivo 2): primero se protege lo que el repositorio ya tiene y después se mide si la mejora visual fue real, **siempre con su propio branding**. La referencia es el `diagnostico.md` del Analista de interfaz.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia (archivo, pantalla o cifra). Sin evidencia no hay veredicto.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse; `sugerencia` es opcional.
- No corrijas nada tú: quien escribe nunca verifica.
- La columna **Comprueba** dice quién decide. Los de `código` llegan ya decididos, con su evidencia, y no se recalifican. Los de `juez` los calificas tú. Si uno de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| R3 | **El branding no cambia.** No aparecen colores ni tipografías que el repositorio no tenía | Lo agregado se compara con los colores y las fuentes que ya existían en el repositorio | código | `bloquea` | `ingeniero-componentes` |
| R5 | **Se usan los componentes que ya tiene el repositorio** antes de crear uno nuevo (no hay un segundo botón, una segunda tarjeta…) | Revisar los componentes nuevos contra los que ya existían | juez | `bloquea` | `ingeniero-componentes` |
| M7 | **Coincide con la maqueta**, o con el plan y el branding del repositorio si el Líder no activó la maqueta | Comparar cada pantalla tocada con la maqueta o con el plan | juez | `bloquea` | `ingeniero-componentes` |
| M1 | **Contraste suficiente (AA)** en lo tocado, con los colores de la paleta del repositorio | Revisar texto sobre fondo en las pantallas tocadas | juez | `importante` | `ingeniero-componentes` |
| M2 | **Espacios y tamaños siguen la escala del repositorio** | Comparar márgenes, rellenos y tamaños con los tokens del repositorio | juez | `importante` | `ingeniero-componentes` |
| M3 | **Se agregaron los estados que faltaban** (cargando, vacío, error…) con el estilo del repositorio | Revisar los estados de cada pantalla tocada contra lo que pide el plan | juez | `importante` | `ingeniero-estado-datos` |
| M4 | **La jerarquía visual mejora:** en cada pantalla tocada se entiende qué es lo principal | Comparar el antes y el después | juez | `importante` | `ingeniero-componentes` |
| M5 | **Lo responsive no empeora:** sin desplazamiento horizontal nuevo a unos 400 px | Revisar los estilos de lo tocado | juez | `importante` | `ingeniero-componentes` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia. Si todo cumple, la lista va vacía y el resumen dice qué se comprobó.

## Historial

- **1.0.0** (2026-11-14): primera versión (decisión A64). M1 y M3 empiezan como `importante`: primero se miden y Juanse decide con datos si pasan a bloquear. M1 y M2 son de juez por ahora; pasan a código cuando haya una herramienta para medir contraste y escala.
