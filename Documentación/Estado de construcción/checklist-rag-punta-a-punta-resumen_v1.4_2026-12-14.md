# RAG de punta a punta · construido, parcial y pendiente · v1.4 · 2026-12-14

Resumen en casillas de lo que tiene y lo que le falta al RAG de documentos (decisiones A40 y A94). Complementa a la [v1.4](checklist-rag-del-proyecto_v1.4_2026-12-14.md), que trae los 92 indicadores. Aquí van solo las piezas, agrupadas por etapa. Estado tras unir el Dashboard 21 (PR #149) y la mezcla de órdenes del reordenador (A105, PR #152).

Leyenda: ✅ construido · 🟡 parcial · ❌ falta.

## Cifras de hoy (generadas con el Python de la tarjeta gráfica)

| Medida | Hoy | Meta |
|---|---|---|
| Acierto entre los 5 primeros | 89,4 % (42/47) | 85 % (indicador 62) · 90 % (Dashboard 21) |
| Acierto entre los 8 primeros | 93,6 % (44/47) | — |
| «No sé» cuando debía | 86,1 % (31/36) | 90 % |
| Ahorro de tokens | 95,1 % | — |
| Indicadores cumplidos (de los 31 que se necesitan hoy) | 17 · 54,8 % | 100 % |

## 1. Definir
- [x] ✅ Tipo de RAG elegido: de documentos (A40), con redacción a pedido (A94)
- [ ] ❌ Indicador de negocio (N.º 1)
- [ ] ❌ Preguntas reales de Juanse: unas 30 para sumar al examen (N.º 2)
- [ ] ❌ Dueño de cada fuente (N.º 3)

## 2. Entrada de documentos
- [x] ✅ Los documentos entran solos
- [x] ✅ El índice se actualiza cada 10 minutos
- [ ] 🟡 Detecta cambios en los documentos, pero no un cambio de tamaño de trozo

## 3. Calidad de los datos
- [x] ✅ Lectura de los documentos (N.º 18)
- [x] ✅ Limpieza (N.º 16)
- [x] ✅ Detección de contradicciones (N.º 17)

## 4. Cortar y guardar
- [x] ✅ Troceo por sección, con datos por fragmento (N.º 23)
- [x] ✅ Índice por palabras y por significado (bge-m3 + FTS5) (N.º 28)
- [ ] 🟡 Tamaño de trozo fuera del rango del documento, por decisión medida (N.º 22)

## 5. Buscar
- [x] ✅ Búsqueda híbrida con fusión de resultados
- [x] ✅ Códigos exactos (N.º 32) y permisos (N.º 37)
- [x] ✅ Reordenador en la tarjeta gráfica
- [x] ✅ Acierto entre los 5 primeros: 89,4 % (meta 85 %) con la mezcla de órdenes (N.º 62, A105)
- [x] ✅ Aporte del reordenador: +10,6 puntos (N.º 41, A105)

## 6. Responder
- [x] ✅ Citas con la fuente (N.º 44)
- [x] ✅ Redacción a pedido, con instrucciones versionadas (N.º 43)
- [ ] 🟡 «No sé» al 86,1 %, a 4 puntos de la meta (N.º 45)
- [ ] ❌ Fidelidad (N.º 67), relevancia (N.º 69) y alucinaciones (N.º 75) sin medir

## 7. Pantalla
- [x] ✅ Chat RAG y página del buscador (N.º 78)
- [x] ✅ Dashboard 21 · RAG Documentación, borrador de 5 pestañas
- [ ] 🟡 Mejora visual de Gemini sobre el borrador (prompts 4 y 5 de la cola)
- [ ] ❌ Mostrar en cada tarjeta la parte que responde, y la pestaña de observación

## 8. Uso por los agentes
- [x] ✅ Herramienta `buscar` en el arnés, con la oficina fijada
- [ ] 🟡 Probada en una corrida real, falta usarla en corridas de trabajo

## 9. Medir
- [x] ✅ Examen de 47 preguntas con respuesta y 36 sin respuesta
- [x] ✅ Generador de datos reales e historial de mediciones (Dashboard 21)
- [x] ✅ Tiempo (N.º 80), costo (N.º 81) y trazas (N.º 85)
- [ ] ❌ Examen de 50 con las preguntas reales (N.º 5)
- [ ] ❌ Examen mensual y cuándo se mide solo (N.º 91, candidato P61)

## 10. Mejorar con uso
- [x] ✅ Botones 👍 y 👎 construidos
- [ ] ❌ Dos semanas de uso con opiniones (N.º 87)
- [ ] ❌ Revisión humana de una muestra (N.º 76)
- [ ] ❌ Escalar lo que falle (N.º 49)
- [ ] ❌ Piloto (N.º 79)

## 11. Aplazado, no se construye todavía
- [ ] ❌ Comparar la versión manual con LangChain, LangSmith y LangGraph (P62, Dashboard 22 propuesto)
- [ ] ❌ Juez automático de las respuestas redactadas (N.º 67, 69 y 75)

## Conteo

| Estado | Piezas |
|---|---|
| ✅ Construido | 23 |
| 🟡 Parcial | 5 |
| ❌ Falta | 13 |

## Qué sigue, en orden

1. Reunir las 30 preguntas reales y sumarlas al examen. Modelo sugerido: Sonnet.
2. Subir el «no sé» (86,1 %, meta 90 %). Modelo sugerido: Opus, porque hay que decidir con las cifras.
3. Dos semanas de uso con 👍 y 👎.
4. Fijar el examen mensual (P61).
5. Definir el indicador de negocio y el dueño de cada fuente.
6. Calificar las respuestas redactadas (N.º 67, 69 y 75).

---

# Detalle numerado: los 44 indicadores que cuentan en este RAG

El número de cada casilla es el N.º del indicador del [Dashboard RAG v2.2](../RAG/Documentación%20RAG/dashboard-rag_v2.2_2026-12-08.md). Los otros 48 indicadores son de otros tipos de RAG (SQL, grafo, multimodal, agéntico…) y no se tienen en cuenta. Cada casilla trae la meta, lo que hay hoy y lo que falta.

Leyenda: ✅ cumplido · 🟡 avanzado, sin llegar a la meta · ❌ pendiente y se necesita hoy · 🕓 puede esperar · 🔒 antes de usarlo con un cliente · ➖ no aplica.

Cifras de este detalle: las de acierto y «no sé» son de hoy (2026-12-14), después de A105. Las demás vienen de la medición del 2026-12-07 y se marcan con su fecha.

## A. Definición y alcance

- [ ] ❌ **1. Caso de uso y objetivo de negocio.** Meta: problema, usuarios y KPI de negocio definidos y aprobados. Hoy: el tipo de RAG y el uso están definidos. Falta: escribir el KPI de negocio. Quién: Juanse y Claude · Sonnet.
- [ ] ❌ **2. Preguntas objetivo.** Meta: al menos 30 preguntas reales de usuarios. Hoy: 0 reales de Juanse; todas las del examen las escribió Claude. Falta: que Juanse dicte unas 30.
- [ ] ❌ **3. Inventario de fuentes.** Meta: 100 % de las fuentes con dueño, formato y frecuencia de cambio. Hoy: las fuentes están listadas. Falta: el dueño y la frecuencia de cambio de cada una.
- [ ] 🟡 **5. Golden set de evaluación.** Meta: al menos 50 preguntas con respuesta esperada y fuente. Hoy: 47 con respuesta (35 principales y 12 del chat) y 36 sin respuesta; examen v0.3.0, con partición fija de 32 de ajuste y 15 de validación. Falta: llegar a 50 con las preguntas reales del punto 2.
- [ ] 🔒 **6. Matriz de permisos y privacidad.** Meta: quién ve qué y datos sensibles identificados. Hoy: quién ve qué está definido por oficina. Falta: identificar los datos sensibles, antes del primer cliente.
- [x] ✅ **7. Tipo de RAG y arquitectura.** Decisión A40 (de documentos) y A94 (redacción a pedido).

## B. Preparar los datos

- [x] ✅ **12. Ingesta y conectores.** Los documentos del repositorio entran solos y el índice se actualiza cada 10 minutos.
- [x] ✅ **16. Limpieza y calidad.** Sin duplicados; el documento viejo queda marcado como no vigente.
- [x] ✅ **17. Detección de documentos que se contradicen.** 3 contradicciones resueltas; el buscador avisa si queda una pendiente.
- [x] ✅ **18. Lectura de los documentos.** Muestra de 50 legible; 0,6 % de fragmentos con aviso (medido el 2026-12-07).
- [ ] ➖ **19. OCR de escaneados.** No aplica: no hay documentos escaneados.
- [ ] 🟡 **22. Troceo con solapamiento.** Meta: 300–800 tokens por trozo con 10–20 % de solape. Hoy: trozos de unos 137 tokens, con solape de 100 caracteres. Se probaron trozos de 1.300 y 1.800 caracteres y no mejoraron, por eso se mantiene. Falta: decidir si se acepta la desviación de la meta por decisión medida, o volver a probar con las preguntas reales.
- [x] ✅ **23. Datos por fragmento.** Documento, sección, fecha y oficina en el 100 % de los trozos (el Markdown no tiene páginas).
- [ ] 🕓 **24. Modelo de embeddings.** Hoy: bge-m3. Cambiarlo quedó aplazado (P60): no descargar más modelos.
- [x] ✅ **28. Índice por palabras y por significado.** FTS5 más vectores bge-m3, con el 100 % de los trozos indexados.
- [x] ✅ **29. Frescura de los datos.** Un documento nuevo está disponible en menos de 24 h, de forma automática con el buscador encendido.

## C. Buscar

- [x] ✅ **31. Búsqueda por significado (recall@20).** Meta: 90 %. Hoy: 95,7 % (44 de 46, medido el 2026-12-07). Los 47 de hoy dan 91,5 % entre los 8 primeros.
- [x] ✅ **32. Búsqueda por código exacto.** Meta: 100 %. Hoy: 24 de 24.
- [x] ✅ **37. Filtro por permisos.** 0 documentos de otro piso en la prueba de acceso, y la herramienta `buscar` del arnés trae la oficina fijada.
- [ ] 🕓 **38. Reescribir la pregunta.** Se hace solo si fallan las preguntas cortas o dictadas, que hoy no es el caso.
- [x] ✅ **41. Reordenador.** Meta: recall@5 sube al menos 10 puntos frente a sin reordenador. Hoy: sube 10,6 puntos (de 78,7 % a 89,4 %) con la mezcla de órdenes, perilla `reorden.peso_busqueda` = 0,3 (A105).
- [x] ✅ **62. Acierto entre los 5 primeros.** Meta del indicador: 85 %. Hoy: 89,4 % (42 de 47). El dashboard 21 usa 90 % como meta interna, a una pregunta de distancia.

## D. Responder

- [x] ✅ **43. Instrucciones del redactor.** Responde solo con el contexto, con tono y formato definidos y versionados (`3-claude/agentes-sdk/redactor_rag.py`).
- [x] ✅ **44. Citas de fuente.** Archivo y sección en cada fragmento que devuelve.
- [ ] 🟡 **45. «No sé» cuando debe.** Meta: 90 %. Hoy: 86,1 % (31 de 36). Ningún «no sé» por error en las preguntas con respuesta. Falta: subir 4 puntos sin romper el acierto.
- [ ] ❌ **49. Pasar a una persona.** Hoy: un 👎 abre un fallo, pero el «no sé» no avisa. Falta: que el «no sé» deje aviso a una persona.
- [ ] ➖ **50. Memoria conversacional.** No aplica: cada pregunta se responde sola.

## E. Seguridad y gobierno

- [ ] 🔒 **53. Control de acceso por usuario.** Primer cliente.
- [ ] 🔒 **57. Datos sensibles enmascarados.** Primer cliente.
- [ ] 🔒 **60. Defensa contra instrucciones escondidas (prompt injection).** Primer cliente.
- [ ] 🔒 **61. Registro de cada consulta.** Hoy: cada búsqueda deja traza. Falta: registrar también el usuario, antes del primer cliente.

## F. Evaluación y calidad

- [ ] ❌ **67. Fidelidad.** Meta: 0,90. Sin medir. Falta: calificar una muestra de respuestas redactadas (Ragas o juez LLM). Sonnet.
- [ ] ❌ **69. Relevancia de la respuesta.** Meta: 0,85. Sin medir. Falta: lo mismo que el 67.
- [ ] ❌ **75. Tasa de alucinación.** Meta: menos de 2 %. Sin medir. Falta: revisar una muestra de respuestas.
- [ ] ❌ **76. Revisión humana de una muestra.** Meta: al menos 10 % de las respuestas. Hoy: la pantalla está lista y hay 0 revisiones. Falta: que Juanse revise.

## G. Interfaz y despliegue

- [x] ✅ **78. Interfaz de respuesta.** Chat RAG en el dashboard, página del buscador y Dashboard 21 con 5 pestañas (borrador pendiente de la mejora de Gemini).
- [ ] ❌ **79. Piloto con usuarios reales.** Meta: 10 usuarios durante 2 semanas. Propuesta: dos semanas de uso de Juanse.
- [x] ✅ **80. Tiempo de respuesta.** Unos 1,1 s en el percentil 95 (meta: menos de 2 s en búsqueda).
- [x] ✅ **81. Costo por consulta.** 0 tokens: todo corre en local.

## H. Operación y mejora continua

- [x] ✅ **85. Trazas.** Cada búsqueda deja su traza.
- [ ] ❌ **87. Opiniones de los usuarios.** Meta: 80 % positivas. Hoy: el botón 👍/👎 está listo y hay 0 votos. Falta: usarlo.
- [ ] 🕓 **88. Alertas.** Cuando nadie lo mire.
- [ ] 🕓 **90. Caché de respuestas.** Si crece el volumen. (Ya hay una caché de búsquedas aparte.)
- [ ] ❌ **91. Ciclo de mejora continua.** Meta: golden set al día y examen mensual. Hoy: hay historial de mediciones, pero no hay examen mensual fijo (candidato P61).

## Conteo de los 44

| Estado | Cantidad | N.º |
|---|---|---|
| ✅ Cumplido | 19 | 7, 12, 16, 17, 18, 23, 28, 29, 31, 32, 37, 41, 43, 44, 62, 78, 80, 81, 85 |
| 🟡 Avanzado | 3 | 5, 22, 45 |
| ❌ Pendiente hoy | 11 | 1, 2, 3, 49, 67, 69, 75, 76, 79, 87, 91 |
| 🕓 Puede esperar | 4 | 24, 38, 88, 90 |
| 🔒 Antes de un cliente | 5 | 6, 53, 57, 60, 61 |
| ➖ No aplica | 2 | 19, 50 |

Los 🟡 también cuentan como pendientes en el porcentaje oficial, porque no llegaron a su meta: 17 cumplidos de los 31 que se necesitan hoy (54,8 %), más 2 construidos antes de tiempo. Las cifras salen de la medición del Dashboard 21 de hoy.
