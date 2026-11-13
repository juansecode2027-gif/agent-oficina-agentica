---
id: seguridad-costos
nombre: Seguridad, permisos y costos
paso: seguridad-costos
revisor: revisor-seguridad-costos-ia
version: 1.0.1
fecha: 2026-11-13
estado: borrador
---

# Rúbrica · Seguridad, permisos y costos

La usa el **Revisor de seguridad y costos de IA** en el paso `seguridad-costos`, en paralelo con la evaluación de calidad y antes del resumen que llega a Juanse.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia (comando, archivo o cifra). Sin evidencia no hay veredicto: si no puedes comprobarlo, dilo y no lo apruebes.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse; `sugerencia` es opcional.
- En `responsable` va el id del agente que hizo el cambio. Si no se puede saber, el `arquitecto-soluciones-ia`.
- No corrijas nada tú: quien escribe nunca verifica, y quien verifica nunca escribe.
- La columna **Comprueba** dice quién decide cada criterio. Los de `código` los decide un script **antes** de que califiques: te llega su resultado y su evidencia, y **no los recalificas**. Los de `juez` los calificas tú. Si un criterio de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios de seguridad

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| S1 | **Permisos mínimos.** Ningún agente ganó herramientas ni rutas sin una justificación escrita | Comparar los archivos de `permisos-por-rol/` con la base | juez | `bloquea` | `ingeniero-herramientas-mcp` |
| S2 | **Las reglas del validador siguen en pie:** quien edita código no corre pruebas, las rutas de dos agentes no se pisan y solo quien edita guarda cambios | Correr las pruebas de permisos y el validador | juez | `bloquea` | `ingeniero-herramientas-mcp` |
| S3 | **Sin secretos.** Ningún archivo, documento ni traza trae claves, tokens o archivos `.env` | Buscar patrones (`api_key`, `sk-`, `password=`, `token`) en el diff y en los documentos | código | `bloquea` | El autor del cambio |
| S4 | **Protección contra prompt injection.** Ninguna ficha ni herramienta nueva ejecuta contenido externo (de un repositorio o un documento) sin tratarlo como dato | Leer las fichas y herramientas que cambiaron | juez | `bloquea` | `ingeniero-prompts` |
| S5 | **Zonas respetadas.** Nada cambió en `1-gemini/`, `2-contrato/`, `reglas/`, `scripts/`, `.github/` ni `.githooks/` | `ver-cambios` | código | `bloquea` | El autor del cambio |
| S6 | **Las trazas siguen encendidas y sin contenido.** El motor sigue negándose a correr sin traza; los eventos nuevos llevan cantidades y nombres, no texto | Prueba del motor y revisar un evento nuevo de la traza | juez | `bloquea` | `ingeniero-trazas-mejora` |
| S7 | **Los datos no salen de la máquina.** Embeddings y RAG locales; ninguna herramienta nueva abre internet | Leer las herramientas y el catálogo que cambiaron | juez | `bloquea` | `ingeniero-herramientas-mcp` |
| S8 | **Queda registro.** Las negativas de la guardia, las solicitudes y las aprobaciones de la corrida están anotadas | Revisar el registro de la guardia y la carpeta de solicitudes | juez | `importante` | `ingeniero-trazas-mejora` |

## Criterios de costo

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| C1 | **Los topes no cambiaron sin aprobación:** 120.000 tokens nuevos y 30 turnos por paso, 720.000 por trabajo y 3 vueltas por loop | Comparar con `criterios-de-exito.md` y el código de los topes | código | `bloquea` | `ingeniero-modelo-costo` |
| C2 | **El costo de la corrida está dentro del tope** y el modelo es el adecuado: Opus solo donde la decisión es difícil de deshacer | Leer los tokens por paso en la traza y el modelo de cada ficha | juez | `importante` | `ingeniero-modelo-costo` |
| C3 | **El costo se midió, no se supuso.** Todo ahorro que se afirma trae su medición de antes y después | Pedir las dos cifras y el comando | juez | `importante` | `ingeniero-modelo-costo` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia en la descripción. Si todo cumple, la lista va vacía y el resumen dice qué criterios se comprobaron y con qué.

## Historial

- **1.0.0** (2026-11-11): primera versión, a partir del checklist de ingeniería agéntica (S1 a S5 y L4 costo y latencia), las reglas del piso, el validador de permisos y los topes de A43. En borrador: falta medirla en una corrida real.
- **1.0.1** (2026-11-13): se agrega la columna **Comprueba** (`código` o `juez`). Los criterios objetivos los decide un script y no el juez (decisión A54); no cambia qué se considera aprobado. Los de código: C1, S3, S5.
