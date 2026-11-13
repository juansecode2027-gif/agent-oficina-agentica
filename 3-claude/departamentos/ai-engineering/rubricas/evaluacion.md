---
id: evaluacion
nombre: Calidad frente a la línea base
paso: evaluacion
revisor: evaluador-ia
version: 1.1.0
fecha: 2026-11-13
estado: borrador
---

# Rúbrica · Calidad frente a la línea base

La usa el **Evaluador de IA** en el paso `evaluacion`, después de que los constructores terminaron sus dos olas. Califica si el trabajo mejoró lo que el encargo pedía, medido con la misma prueba de antes.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia (comando, archivo o cifra). Sin evidencia no hay veredicto: si no puedes comprobarlo, dilo y no lo apruebes.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse; `sugerencia` es opcional.
- En `responsable` va el id del agente que hizo el cambio. Si no se puede saber, el `arquitecto-soluciones-ia` (el diseño).
- No corrijas nada tú: quien escribe nunca verifica, y quien verifica nunca escribe.
- La columna **Comprueba** dice quién decide cada criterio. Los de `código` los decide un script **antes** de que califiques: te llega su resultado y su evidencia, y **no los recalificas**. Los de `juez` los calificas tú. Si un criterio de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| E1 | **Hay línea base y es la misma prueba.** `linea-base.md` se hizo antes de construir, con la misma prueba y los mismos datos que se usan ahora | Leer `linea-base.md` y comparar prueba y corpus con los de la medición final | juez | `bloquea` | `arquitecto-soluciones-ia` |
| E2 | **La medida mejora, o al menos no empeora.** El indicador del encargo mejora frente a la línea base y ningún otro indicador baja | Repetir la medición del encargo (por ejemplo `medir-rag`) y comparar las cifras | juez | `bloquea` si algún indicador empeora; `importante` si no mejora y no lo explica | El constructor del cambio |
| E3 | **Las pruebas del proyecto pasan.** Motor, ejecutor, memoria y RAG, dentro de la copia de trabajo | Correr cada grupo de pruebas (`correr-pruebas-python`) | código | `bloquea` | El constructor del cambio |
| E4 | **Una sola perilla por ciclo** (regla 12). Cada ciclo cambia una cosa y se mide | Comparar los cambios con el plan: una pieza o un parámetro por ciclo | juez | `importante` | El constructor del cambio |
| E5 | **Cada cambio está en la ruta de su dueño** (regla 8) | `ver-cambios` contra los permisos por rol del piso | código | `bloquea` | El agente que se salió de su ruta |
| E6 | **Cada agente dejó su documento** `cambios-<agente>.md` con qué cambió y por qué | Que existan en la carpeta de cada agente que trabajó | código | `importante` | El agente que falta |
| E7 | **Las cifras se pueden reproducir.** Cada número del resumen trae el comando y el archivo de donde sale | Rehacer una cifra al azar del resumen | juez | `importante` | El autor del resumen |
| E8 | **Los loops respetaron su tope** y no se saltó ningún paso que el plan activó | Leer la traza de la corrida: vueltas ≤ 3 y cada paso activado corrió | juez | `importante` | `ingeniero-orquestacion` |
| E9 | **Nada de lo que los agentes afirman contradice los datos.** Cada cifra, archivo, decisión o cita que citaron en `fuentes` existe y dice lo que afirmaron (lo que afirman sin citar lo mira E7/B6) | Lo comprueba el código contra los archivos y las mediciones reales (control de alucinaciones, A7) | código | `bloquea` | `arquitecto-soluciones-ia` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia en la descripción. Si todo cumple, la lista va vacía y el resumen dice qué criterios se comprobaron y con qué.

## Historial

- **1.0.0** (2026-11-11): primera versión, a partir del checklist de ingeniería agéntica (L2 evals y datasets, L3 regresión), las reglas del piso y los criterios de éxito (A43). En borrador: falta medirla en una corrida real.
- **1.0.1** (2026-11-13): se agrega la columna **Comprueba** (`código` o `juez`). Los criterios objetivos los decide un script y no el juez (decisión A54); no cambia qué se considera aprobado. Los de código: E3, E5, E6.
- **1.1.0** (2026-11-13): criterio nuevo **E9** (de código): ninguna fuente que un agente citó contradice los datos reales. Sube el menor porque agrega un criterio (decisión A55).
