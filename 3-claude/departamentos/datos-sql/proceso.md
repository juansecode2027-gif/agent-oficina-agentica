# Piso Datos · el proceso de datos frente a lo que tenemos

**Estado:** propuesta de Claude, 2026-11-04, por confirmar con Juanse. Es lo que muestra la pantalla gigante del piso.

| # | Paso | Quién lo hace hoy | Estado |
|---|---|---|---|
| 1 | Diagnóstico de datos | Analista de datos | Cubierto |
| 2 | Diseño del modelo | Arquitecto de datos | Cubierto |
| 3 | Respaldo antes de tocar | Ingeniero de migración de datos (escribe el guion) · Juanse lo hace | Cubierto |
| 4 | Prueba en una copia | Ingeniero de migración de datos (scripts y guion) · Juanse los aplica | Cubierto |
| 5 | Migración con aprobación | Ingeniero de migración de datos (guion) · Juanse la aplica | Cubierto |
| 6 | Verificar que no se perdió información | Revisor de rendimiento y seguridad de datos | Cubierto |
| 7 | Rendimiento e índices | Revisor de rendimiento y seguridad de datos | Cubierto |
| 8 | Datos sensibles y respaldos | Revisor de rendimiento y seguridad de datos | Cubierto |
| 9 | Reportes y tableros | Es tarea del piso, pero no tiene un agente propio | **Parcial** |
| 10 | Procesos continuos (ETL) | Sin agente hasta que se active P3 | **Sin dueño** |
| 11 | Calidad de datos: duplicados y faltantes | Sin agente hasta que se active P3 | **Sin dueño** |
| 12 | Aprobación | Líder de datos | Cubierto |

**Resumen:** 9 cubiertos, 1 parcial y 2 sin dueño. Los pasos 10 y 11 se cubrirán al activar P3 (ETL y calidad de datos).
