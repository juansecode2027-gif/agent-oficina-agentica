# Pipelines CI/CD

Documentación del pipeline CI/CD de la oficina y de su tablero de indicadores. Son tres artefactos que creó Juanse con Claude, guardados aquí el 2026-11-20. Los textos están en **HTML** (el original, para leer) y en **Markdown** (para que los agentes lo lean con menos tokens); el 3D es solo HTML.

| Documento | Versión | Archivos | Origen |
|---|---|---|---|
| **Pipeline CI/CD**: qué es, fases, 18 estaciones y paso a paso de construcción, más el despliegue en proyectos que operan en local | v1.3 · 2026-11-19 | `v1.3_2026-11-19_pipeline-ci-cd.html` y `.md` | `https://claude.ai/artifact/DDv3yv2Dj6tiBiZK2E15Uh` |
| **Dashboard Pipeline CI/CD**: modelo del tablero de indicadores, con datos de muestra y el prompt con el que se creó | v1.0 · 2026-11-20 | `v1.0_2026-11-20_dashboard-pipeline-ci-cd.md`, `--indicadores.json`, `--historial.json` y `--pagina.html` | `https://claude.ai/artifact/JZAdcXRg3ajWBAGvtsfQTd` |
| **Pipeline CI/CD 3D**: la línea de producción en 3D con las 18 estaciones y tres escenarios (cambio aprobado, falla en evals y rollback); explicación visual | v1.0 · 2026-11-19 | `v1.0_2026-11-19_pipeline-ci-cd-3d.html` (solo HTML: es interactivo; necesita internet para cargar la librería 3D y la tipografía) | `https://claude.ai/artifact/XWaYxGKQKtjaHcFezxKdiU` |

## Lo que cita el documento y todavía no está

La sección 16 del documento v1.3 lista lo que falta para construir el pipeline: `ci.yml` completo, la guía de `deploy.sh` y `smoke.sh`, la guía de evals y línea base, la plantilla `llmops.yaml`, el catálogo `practices.yaml`, el runbook de incidentes y la guía de migraciones. También cita el documento «Buenas prácticas de LLMOps» (63 prácticas), que **no está en este repositorio**.
