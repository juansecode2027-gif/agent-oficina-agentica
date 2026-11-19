# Piso Recepción y triaje · el proceso frente a lo que tenemos

**Estado:** propuesta de Claude, 2026-11-04, actualizada el 2026-11-19 (A82), por confirmar con Juanse. Es lo que muestra la pantalla gigante del piso.

| # | Paso | Quién lo hace | Estado |
|---|---|---|---|
| 1 | Recibir repositorio, instrucciones y adjuntos por el panel | Juanse, en el panel de chat | **Parcial**: las instrucciones entran como texto; los adjuntos esperan el puente del widget (P31) |
| 2 | Copia de trabajo del repositorio | Arnés del proyecto | Cubierto (la crea la fábrica al correr) |
| 3 | Análisis del repositorio: stack, partes que existen y señales de cada piso | Analista de repositorio | Cubierto |
| 4 | Encargo: instrucciones y artefacto convertidos en prompt de trabajo | Redactor de encargo | Cubierto |
| 5 | Preguntas (máximo 2 por ronda), respondidas en su propia puerta | Líder de recepción · Juanse | Cubierto |
| 6 | Ruta: qué pisos (solo los disponibles), en qué orden y con qué modo | Líder de recepción | Cubierto |
| 7 | Programación de etapas: modo, qué recibe y entrega cada una, arranque, tope y entregas entre pisos | Líder de recepción | Cubierto |
| 8 | Encargo por piso: una sección por cada piso de la ruta, con su modo | Redactor de encargo | Cubierto |
| 9 | Revisión de la ruta con la rúbrica | Revisor de ruta | Cubierto |
| 10 | Aprobación de la ficha de ruta; si se rechaza, se vuelve a armar | Juanse | Cubierto |
| 11 | Ejecución programada: cada etapa arranca al aprobarse la anterior | Arnés del proyecto (por construir) | **Parcial** |
| 12 | Seguimiento del recorrido en el panel y en la torre | Arnés y parte visual de Gemini (por construir) | **Parcial** |

**Resumen:** 9 cubiertos y 3 parciales. Los parciales dependen del puente del widget, de la ejecución de la ficha piso por piso y de la escena de Gemini, no de agentes nuevos.
