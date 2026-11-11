# AI Engineer

Documentación de teoría sobre **qué debe tener un agente** y **dónde va cada decisión al construirlo**. Es contexto del proyecto: la usan los agentes de AI Engineering (la fábrica de agentes) cuando diseñan, construyen y revisan agentes, loops y orquestaciones.

Cada documento está en dos versiones: el `.md` es la que leen los agentes (menos tokens) y el `.html` es la misma versión para leerla en el navegador. Si cambia el HTML, hay que regenerar el `.md`.

| Archivo | Qué es |
|---|---|
| [agente-listado-v1.0-2026-11-11.md](agente-listado-v1.0-2026-11-11.md) | **El listado de punta a punta:** 88 conceptos numerados de lo que debe tener un agente, cada uno con su pertenencia (LLM, Arnés, RAG, LLMOps o Previo). Al final, **el checklist del proyecto** (sección 17) |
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

## El checklist del proyecto (sección 17 del listado)

La sección 17 marca, para cada uno de los 88 conceptos, si **ya lo llevamos** (✅ o ❌) y si **es necesario** para esta etapa (🔴 o ⚪). Está pensado para la parte del proyecto que construye los agentes: el departamento AI Engineering corriendo en la máquina local de Juanse.

- Es una **foto del 2026-11-11** y es la única parte del listado que cambia con el proyecto. Se actualiza en el HTML y se regenera el `.md`.
- **Estado de esa foto:** llevamos 45 de 88. De los 63 conceptos necesarios, llevamos 44 y faltan 19.
- Incluye el avance por sección y los 22 necesarios que faltan, agrupados por para qué sirven.
- Cuenta lo que existe en el repositorio al momento de marcarlo, incluido el ejecutor con Claude Code (rama `claude/arnes-ejecutor-claude-code`).

## Cómo se relaciona con el resto del proyecto

- **Checklist y listado se complementan.** El checklist organiza las decisiones de construcción en 31 puntos; el listado enumera los 88 conceptos de un agente. Hoy el Analista de IA diagnostica contra los 31 puntos del checklist (decisión A39); el listado todavía no está en su ficha.
- **Los cuatro loops** del listado (sección 5) son los de `Documentación/Loop y trazas/`: Loop 1 el agente, Loop 2 la verificación, Loop 3 los eventos y Loop 4 la mejora con trazas.
- **El RAG** del listado (sección 7) se explica con más detalle en `Documentación/RAG/`, y su implementación en esta oficina está en `3-claude/rag/`.

## Sobre los ejemplos

El checklist de 31 puntos y las secciones 1 a 16 del listado son de **solo teoría**; la sección 17 es el estado del proyecto. Del listado se quitaron los ejemplos del negocio: el párrafo del agente de inventario con un ERP concreto (sección 2), los ejemplos de los conceptos 1 y 2 y los nombres propios de sistemas del concepto 85, que ahora dice solo «ERP, CRM, correo, WhatsApp». Se dejaron los ejemplos generales que ayudan a entender cada concepto: nombres de herramientas (LangSmith, pgvector, FastAPI), canales y tipos de sistema. También se dejó, en el concepto 66, el nombre de la norma de datos personales (Habeas Data, Ley 1581), porque es el concepto mismo.

El HTML y el `.md` quedan iguales en esto. La versión original del listado, con esos ejemplos, no se guardó en el proyecto.

En el HTML, la fila 61 (*Input guardrails*) muestra las etiquetas `<em>` escritas como texto. En el `.md` ya está corregido.
