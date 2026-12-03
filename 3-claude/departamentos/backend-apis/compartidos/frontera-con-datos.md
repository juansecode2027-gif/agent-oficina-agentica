---
id: frontera-con-datos
version: 0.1.0
estado: borrador
---
# Frontera entre Backend y Datos

Acordada en la conversación del 2026-10-30 (planeación v1.9, secciones 7.5 y 7.6).

| Caso | Quién lo hace |
|---|---|
| Modelos, consultas y migraciones del día a día de la aplicación | Backend (Ingeniero de persistencia) |
| Cambio pequeño atado a una función | Backend |
| Cambio grande sobre datos existentes, o una base usada por varias aplicaciones | Datos |
| Diseño grande de esquemas | Datos |
| Mover datos entre sistemas (ETL) | Datos |
| Analítica, reportes o tableros | Datos |

## Cómo se pasa un caso de un piso al otro

1. Si el Ingeniero de persistencia detecta que un cambio es grande, se detiene y avisa al Líder Backend.
2. El Líder Backend lo manda al piso Datos **por el arnés del proyecto**, nunca directo.
3. Backend sigue con lo que no depende de ese cambio y retoma cuando Datos entrega.

**Pendiente:** definir el aviso exacto entre los dos pisos cuando una migración pasa de uno al otro (está en la lista de lo que falta decidir).
