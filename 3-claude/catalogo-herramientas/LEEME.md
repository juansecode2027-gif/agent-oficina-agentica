# Catálogo de herramientas

Un solo lugar para lo que se puede usar. **Si no está aquí, no se usa:** se registra una solicitud y Juanse decide (planeación v1.9, sección 8.4).

Hay dos catálogos distintos:

| Catálogo | Qué guarda | Archivo | Se ve en |
|---|---|---|---|
| **Tecnologías** | Con qué se construye: el stack por defecto y sus alternativas | [`tecnologias.json`](tecnologias.json) | Hangar H1 · Stack tecnológico por defecto |
| **Herramientas de agente** | Qué acciones puede hacer un agente: leer, editar, compilar, correr pruebas | [`herramientas/`](herramientas/) | La ficha de cada agente |

- `solicitudes/`: lo que un agente necesitó y no estaba en el catálogo. Las llena el motor (no frenan la corrida) con un contador y con qué parte del trabajo quedó sin hacer; Juanse las decide en la aprobación final.
- Quién lleva cada herramienta: `3-claude/arnes/permisos-por-rol/`.
- El stack por defecto es el de hellominus.com (decisión A35). Cuando un repositorio ya tiene otra tecnología, se trabaja con la que tiene.
