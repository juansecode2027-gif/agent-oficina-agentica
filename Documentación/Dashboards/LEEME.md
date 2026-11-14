# Dashboards

Documentación de los dashboards del proyecto (la parte visual la construye Gemini; los datos los genera Claude, contrato A51 en `2-contrato/dashboard.md`).

| Archivo | Qué es |
|---|---|
| `listado-para-dashboards_v1.0_2026-11-13.html` | Los 7 dashboards (Inicio, Agentes, Loops, Arnés, LLM/LLMOps, Evals y Costos) con sus 70 indicadores: qué mide, cómo se calcula, de dónde sale, su estado, por qué importa y cómo impacta en los costos y en la optimización de procesos. Arnés trae dos paneles propios, el de **RAG** (18 indicadores) y el de **control de alucinaciones** (13), con su análisis, cómo se verían y qué falta construir. Incluye cómo cambian para repositorios externos y el orden recomendado para construirlos |

Es una definición para decidir qué construir. Ninguna cifra se ha medido todavía con una corrida real. El RAG de la oficina solo indexa `.md`, así que el HTML no entra a su búsqueda.
