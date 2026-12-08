# Dashboards de LLMOps

El listado de indicadores cubre todo el proyecto, no solo LLMOps.

Documentación de los dashboards del proyecto (la parte visual la construye Gemini; los datos los genera Claude, contrato A51 en `2-contrato/dashboard.md`).

| Archivo | Qué es |
|---|---|
| `listado-para-dashboards_v1.0_2026-11-13.md` / `.html` | La primera lista (hoy el proyecto tiene 22 dashboards, ver el catálogo en `Documentación/Estado de construcción/`): 7 dashboards (Inicio, Agentes, Loops, Arnés, LLM/LLMOps, Evals y Costos) con sus 70 indicadores: qué mide, cómo se calcula, de dónde sale, su estado, por qué importa y cómo impacta en los costos y en la optimización de procesos. Arnés trae dos paneles propios, el de **RAG** (18 indicadores en esa versión; hoy el dashboard del RAG tiene 92, en `Documentación/RAG/Documentación RAG/dashboard-rag_v2.1_2026-12-03.md`) y el de **control de alucinaciones** (13), con su análisis, cómo se verían y qué falta construir. Incluye cómo cambian para repositorios externos y el orden recomendado para construirlos |
| `referencia-dashboard-buenas-practicas-llmops_2026-11-27.md` | Referencia del artefacto del dashboard de buenas prácticas: vistas, reglas de cálculo y, por práctica, cómo se verifica y dónde se guarda. Sin sus datos de ejemplo |

Es una definición para decidir qué construir. Ninguna cifra se ha medido todavía con una corrida real. Para leerlo se usa el `.md`, que es también el que indexa el RAG de la oficina.
