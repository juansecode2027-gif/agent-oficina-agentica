---
id: pisos-disponibles
version: 0.2.0
estado: borrador
---
# Pisos disponibles para la ruta

La lee el Líder de recepción antes de programar, y el Revisor de ruta antes de revisar. **Solo se programan los pisos de la primera tabla**: tienen equipo de agentes, grafo y arnés. Una prueba (`test_recepcion.py`) comprueba que esta lista coincida con lo que existe en el repositorio y que cada tope sea el de la orquestación del piso; si un piso nuevo queda listo, esta lista se actualiza en el mismo cambio.

## Disponibles

En el orden de la ruta (regla 9). El tope por trabajo sale de la sección «Topes» de la orquestación de cada piso: es el que va en la ficha.

| Orden | Piso (id) | Nombre | Qué hace | Tope por trabajo |
|---|---|---|---|---|
| 1 | `frontend-ux` | Frontend y UX | Interfaces: componentes, estado y datos de la pantalla, diseño y pruebas de la interfaz | 520.000 |
| 2 | `datos-sql` | Datos y SQL | Cambios grandes sobre los datos: modelo, migraciones con respaldo y verificación. Solo si hay cambios grandes | 440.000 |
| 3 | `backend-apis` | Backend y APIs | API, servicios, persistencia e integraciones, con contrato versionado, seguridad y pruebas | 560.000 |
| 4 | `ai-engineering` | AI Engineering y LLMOps | Lo que usa modelos de IA: agentes, prompts, RAG, herramientas, trazas y evaluación. Solo si el repositorio usa IA | 720.000 |
| 5 | `devops-cloud` | DevOps y LLMOps de producción | Llevar a producción lo que los otros pisos ya terminaron: plan de despliegue, tubería, configuración de Vercel y lista de variables. Publicar lo hacen los scripts que corre Juanse. Solo si el encargo pide publicar | 360.000 |

## Todavía no disponibles (pendientes de construir)

Si el encargo los necesita, van en «Pisos que no participan, y por qué» como **pendiente de construir**, diciendo qué habrían hecho. Nunca se programan.

| Piso | Por qué no está |
|---|---|
| Ciberseguridad (con las pruebas de QA) | Sin equipo de agentes (candidato P2) |
| Costos y eficiencia (`costos-eficiencia`) | Sin equipo de agentes |

## Fuera de la ruta de Recepción

| Piso | Por qué |
|---|---|
| Marketing digital (`marketing-digital`) | Es un edificio aparte, con su propia entrada (decisión A24; entrada propia aplazada en P26). Recepción no le manda repositorios de software |
| Recepción y triaje (`recepcion-triaje`) | Es este mismo piso |

---
Historial: 0.2.0 (2026-12-12) DevOps pasa a disponible, al final de la ruta (A98 y A99). 0.1.0 (2026-11-19) primera versión (A82).
