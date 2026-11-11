# AI Engineer

Documentación de teoría sobre **qué debe tener un agente** y **dónde va cada decisión al construirlo**. Es contexto del proyecto: la usan los agentes de AI Engineering (la fábrica de agentes) cuando diseñan, construyen y revisan agentes, loops y orquestaciones.

Cada documento está en dos versiones: el `.md` es la que leen los agentes (menos tokens) y el `.html` es la misma versión para leerla en el navegador. Si cambia el HTML, hay que regenerar el `.md`.

| Archivo | Qué es |
|---|---|
| [agente-listado-v1.0-2026-11-11.md](agente-listado-v1.0-2026-11-11.md) | **El listado de punta a punta:** 88 conceptos numerados de lo que debe tener un agente, cada uno con su pertenencia (LLM, Arnés, RAG, LLMOps o Previo) |
| [agente-listado-v1.0-2026-11-11.html](agente-listado-v1.0-2026-11-11.html) | El mismo listado con su formato original |
| [checklist-ingenieria-agentica-teoria.md](checklist-ingenieria-agentica-teoria.md) | El checklist de 31 puntos (M, A, O, L y S): dónde va cada decisión, qué significa, cómo implementarla y qué se obtiene |
| [checklist-ingenieria-agentica-teoria.html](checklist-ingenieria-agentica-teoria.html) | El mismo checklist con su formato original |

## Qué trae el listado

| Sección | Conceptos |
|---|---|
| 3. Definición del agente | 1 a 5 |
| 4. LLM | 6 a 10 |
| 5. Los cuatro loops | 11 a 14 (Loop 1), 15 a 18 (Loop 2), 19 a 22 (Loop 3), 23 a 26 (Loop 4) |
| 6. Ingeniería de contexto | 27 a 32 |
| 7. RAG | 33 a 42 |
| 8. Herramientas | 43 a 49 |
| 9. Memoria | 50 a 54 |
| 10. Planeación y multiagente | 55 a 59 |
| 11. Control humano y seguridad | 60 a 66 |
| 12. Observabilidad | 67 a 71 |
| 13. Evals | 72 a 77 |
| 14. Despliegue y operación | 78 a 84 |
| 15. Integración con el negocio | 85 a 88 |

Cuántos conceptos tiene cada etiqueta: Arnés 47, LLMOps 32, LLM 17, RAG 11 y Previo 5, de 88 (un concepto puede tener más de una etiqueta). El **arnés** es el contenedor de lo que corre y **LLMOps** rodea todo el ciclo de vida.

## Cómo se relaciona con el resto del proyecto

- **Checklist y listado se complementan.** El checklist organiza las decisiones de construcción en 31 puntos; el listado enumera los 88 conceptos de un agente. Hoy el Analista de IA diagnostica contra los 31 puntos del checklist (decisión A39); el listado todavía no está en su ficha.
- **Los cuatro loops** del listado (sección 5) son los de `Documentación/Loop y trazas/`: Loop 1 el agente, Loop 2 la verificación, Loop 3 los eventos y Loop 4 la mejora con trazas.
- **El RAG** del listado (sección 7) se explica con más detalle en `Documentación/RAG/`, y su implementación en esta oficina está en `3-claude/rag/`.

## Sobre los ejemplos

El checklist es de solo teoría. El listado **conserva los ejemplos del original**: un agente de inventario con un ERP en la sección 2, dos ejemplos en la sección 3 y los conectores de la sección 15. Sirven para entender el concepto, pero no son parte del proyecto. Si se quieren quitar, se hace en las dos versiones.

En el HTML, la fila 61 (*Input guardrails*) muestra las etiquetas `<em>` escritas como texto. En el `.md` ya está corregido.
