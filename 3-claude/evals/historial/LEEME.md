# Historial de corridas

Un archivo `<corrida>.json` por corrida de la fábrica, escrito por `3-claude/arnes/motor/historial.py` al terminar (decisión A48).
**Sí va en Git**: es lo que sobrevive si se pierde el computador, y con lo que se calculan la calidad por corrida, el costo por tarea
completada y la comparación entre versiones de fichas, rúbricas y modelos.

## Qué lleva
Corrida, piso, estado, vueltas, tokens, duración; por paso: agente, modelo, intento, tokens, turnos, tiempo, costo estimado, versión de la ficha,
rúbrica (nombre, versión y hash) y su calificación criterio por criterio (ids, cumple o no, sin calificar, calidad); correcciones y aprobaciones.

## Qué NO lleva (a propósito)
El resumen de cada paso, los documentos de los agentes, el nombre del repositorio (solo un código de 8 letras), rutas ni evidencia de hallazgos.
Todo eso puede traer datos de los repositorios analizados y vive solo en la máquina (trazas crudas y `arnes/estado-local/`, ignorados por Git).

## Cómo se usa
- Se escribe solo con cada corrida real. Para repetirlo o recuperar una corrida vieja: `python -I 3-claude/arnes/motor/historial.py <corrida>`.
- No lo edites a mano: si algo está mal, se corrige el código y se vuelve a exportar.
- Lo que no va aquí (trazas crudas y documentos) se respalda cada mes en el disco externo: `python -I 3-claude/arnes/respaldo.py <disco>`.
