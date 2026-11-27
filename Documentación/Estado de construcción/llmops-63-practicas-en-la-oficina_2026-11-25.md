# Las 63 prácticas LLMOps aplicadas a la oficina

**2026-11-25** · Clasificación de Claude (Opus) con lo verificado en `main`. Es el paso 1 del futuro dashboard 19 · Buenas prácticas LLMOps (P55).

> Cada fila dice si la práctica aplica a la oficina, cómo se comprobaría aquí y qué hay hoy. **«Cubierta» significa que existe la pieza, no que esté probada con corridas reales:** AI Engineering todavía no tiene ninguna. El catálogo de referencia está en `Documentación/LLMOPS - AGENTOPS - MLOPS/LLMOps/Documentación/`.

## Resumen

| | ✅ Cubierta | 🟡 Parcial | ❌ Falta | ➖ No aplica hoy |
|---|---|---|---|---|
| **Todas (63)** | 26 | 20 | 12 | 5 |
| **Obligatorias (17)** | 8 | 7 | 2 | 0 |

## Obligatorias que fallan o están a medias

| N.º | Práctica | Estado | Qué falta |
|---|---|---|---|
| 8 | Versiona cada prompt | 🟡 Parcial | Fichas con versión y registro de aprobaciones; falta construir la política A91 |
| 14 | Arma un dataset de evaluación (golden dataset) | 🟡 Parcial | Golden del RAG (0,812) y 4 casos de AI Engineering; falta que cada piso tenga su examen |
| 20 | Pruebas de regresión en cada cambio (regression testing) | 🟡 Parcial | Comparador de regresión existe, pero no corre en cada cambio ni en el pipeline |
| 36 | Reintentos con espera creciente (retries + exponential backoff) | 🟡 Parcial | Claude Code reintenta la llamada; falta reintentar el paso (P37) |
| 40 | Fija la versión del modelo (model pinning) | ❌ Falta | Las fichas usan el alias `opus` o `sonnet`, no una versión fija |
| 42 | Defiéndete del prompt injection | 🟡 Parcial | Repositorios de Juanse de confianza (A32); sin detector para repositorios ajenos |
| 46 | Protege datos sensibles en las trazas (masking / redaction) | 🟡 Parcial | Secretos tapados en las trazas; datos personales no (P41) |
| 56 | Separa los entornos | 🟡 Parcial | Copia de trabajo aislada por corrida; prueba y real se separan con A91 |
| 59 | Revisa trazas reales cada semana (error analysis) | ❌ Falta | No hay corridas reales que revisar |

## Cómo se comprobaría aquí

El catálogo supone LangSmith o Langfuse. La oficina tiene **trazas, historial, registro de versiones y evals propios**, así que «plataforma propia» significa leer esos archivos.

| Cómo | Cuántas |
|---|---|
| código | 29 |
| manual | 16 |
| plataforma propia | 12 |
| — | 5 |
| plataforma | 1 |

## Las 63, por familia

### Diseño y arquitectura

✅ 6 · 🟡 0 · ❌ 0 · ➖ 1

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 1 | Define la tarea antes que el modelo | Obligatoria | ✅ Cubierta | código | `criterios-de-exito.md` del piso y los casos con su resultado esperado |
| 2 | Empieza simple (cadena antes que agente) | Recomendada | ✅ Cubierta | manual | Regla 2 del piso: código antes que un modelo, un agente antes que varios |
| 3 | Separa la lógica del prompt | Obligatoria | ✅ Cubierta | código | Las instrucciones viven en fichas `.md`, separadas del motor |
| 4 | Diseña con estado explícito | Recomendada | ✅ Cubierta | código | Estado del motor y grafo con pasos, vueltas y aprobaciones |
| 5 | Pide salidas estructuradas | Obligatoria | ✅ Cubierta | código | El ejecutor exige una salida con esquema JSON (`ESQUEMA_RESULTADO`) |
| 6 | Que cada pieza haga una sola cosa | Recomendada | ✅ Cubierta | manual | Un agente por rol; 17 pasos en el grafo |
| 7 | Abstrae al proveedor | Según el proyecto | ➖ No aplica hoy | — | Solo Claude por decisión del proyecto; no se prevé cambiar de proveedor |

### Prompts

✅ 2 · 🟡 3 · ❌ 1 · ➖ 0

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 8 | Versiona cada prompt | Obligatoria | 🟡 Parcial | código | Fichas con versión y registro de aprobaciones; falta construir la política A91 |
| 9 | Etiqueta los entornos | Recomendada | 🟡 Parcial | código | A91 separa corridas de prueba y reales; falta construirla |
| 10 | Usa plantillas con variables | Recomendada | ✅ Cubierta | código | El ejecutor arma el mensaje del paso con datos variables sobre una ficha fija |
| 11 | Da ejemplos dentro del prompt (few-shot) | Recomendada | ❌ Falta | manual | Las fichas no traen ejemplos de salida (por revisar si hacen falta) |
| 12 | Separa instrucciones de datos | Recomendada | 🟡 Parcial | manual | Lo externo entra como dato; sin delimitadores ni detector |
| 13 | Documenta el porqué de cada regla | Recomendada | ✅ Cubierta | manual | Cada regla y decisión lleva su motivo (`DECISIONES.md`, reglas del piso) |

### Evaluación (evals)

✅ 2 · 🟡 3 · ❌ 4 · ➖ 0

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 14 | Arma un dataset de evaluación (golden dataset) | Obligatoria | 🟡 Parcial | plataforma propia | Golden del RAG (0,812) y 4 casos de AI Engineering; falta que cada piso tenga su examen |
| 15 | Incluye casos difíciles (edge cases) | Recomendada | ❌ Falta | plataforma propia | Los casos no incluyen casos difíciles |
| 16 | Combina tipos de evaluador | Recomendada | ✅ Cubierta | código | Rúbricas con criterios por código y por juez |
| 17 | Usa rúbricas concretas | Recomendada | ✅ Cubierta | manual | 87 criterios concretos en AI Engineering |
| 18 | Calibra al juez | Según el proyecto | ❌ Falta | plataforma propia | Juez sin calibrar con anotaciones de Juanse |
| 19 | Evalúa offline y online | Según el proyecto | 🟡 Parcial | plataforma propia | Offline: examen y comparador; online: no hay corridas reales |
| 20 | Pruebas de regresión en cada cambio (regression testing) | Obligatoria | 🟡 Parcial | código | Comparador de regresión existe, pero no corre en cada cambio ni en el pipeline |
| 21 | Evalúa la trayectoria de los agentes (trajectory evaluation) | Según el proyecto | ❌ Falta | plataforma propia | El grafo y las trazas existen; nadie evalúa la trayectoria |
| 22 | Haz crecer el dataset con producción (data flywheel) | Recomendada | ❌ Falta | plataforma propia | Convertir fallas en casos es P39, aplazado |

### Observabilidad y trazabilidad

✅ 3 · 🟡 3 · ❌ 0 · ➖ 0

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 23 | Traza todo (tracing) | Obligatoria | ✅ Cubierta | plataforma propia | Motor de trazas desde el primer agente (A37) |
| 24 | Usa trazas anidadas (spans) | Recomendada | 🟡 Parcial | plataforma propia | Trazas por paso; sin anidar llamadas dentro de un paso |
| 25 | Agrega metadatos | Recomendada | ✅ Cubierta | plataforma propia | Oficina, orquestación, corrida, versión y huella de lo usado |
| 26 | Agrupa por sesión (sessions / threads) | Recomendada | ✅ Cubierta | plataforma propia | Las trazas se agrupan por corrida |
| 27 | Captura feedback del usuario (user feedback scores) | Según el proyecto | 🟡 Parcial | manual | La aprobación de Juanse es la señal; no se guarda como calificación |
| 28 | Arma un dashboard de métricas clave | Recomendada | 🟡 Parcial | manual | Dashboards dibujados; casi todos con datos de ejemplo |

### Costos y rendimiento

✅ 2 · 🟡 3 · ❌ 0 · ➖ 2

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 29 | Usa el modelo más barato que pase tus evals | Recomendada | 🟡 Parcial | código | Tabla de modelos; sin evidencia de corridas |
| 30 | Enruta por dificultad (model routing) | Según el proyecto | 🟡 Parcial | código | Router en sombra: decide y anota, sin datos reales |
| 31 | Cachea | Según el proyecto | ✅ Cubierta | plataforma | Claude Code cachea solo |
| 32 | Controla el contexto (context window management) | Recomendada | ✅ Cubierta | código | Tope de instrucciones fijas (24.000 caracteres) y tokens por llamada |
| 33 | Pon presupuestos y alertas | Recomendada | 🟡 Parcial | código | Topes por llamada, paso y corrida; presupuesto de 2.000 USD sin unir (PR #90); sin alertas (P40) |
| 34 | Usa streaming | Según el proyecto | ➖ No aplica hoy | — | No hay usuario esperando la respuesta en tiempo real |
| 35 | Procesa en lote lo no urgente (batch API) | Según el proyecto | ➖ No aplica hoy | — | Las corridas no usan la API por lotes |

### Confiabilidad

✅ 2 · 🟡 2 · ❌ 2 · ➖ 0

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 36 | Reintentos con espera creciente (retries + exponential backoff) | Obligatoria | 🟡 Parcial | código | Claude Code reintenta la llamada; falta reintentar el paso (P37) |
| 37 | Ten un modelo de respaldo (fallbacks) | Recomendada | ❌ Falta | código | Sin modelo de respaldo |
| 38 | Pon timeouts y máximo de pasos | Obligatoria | ✅ Cubierta | código | Tiempo por paso, máximo de turnos y vueltas |
| 39 | Valida la salida y repárala (output parsing + retry) | Recomendada | ✅ Cubierta | código | Esquema validado y vuelta de corrección cuando el revisor encuentra fallas |
| 40 | Fija la versión del modelo (model pinning) | Obligatoria | ❌ Falta | código | Las fichas usan el alias `opus` o `sonnet`, no una versión fija |
| 41 | Degrada con gracia (graceful degradation) | Recomendada | 🟡 Parcial | código | Pausa y `--reanudar`; sin respuesta alternativa |

### Seguridad y guardrails

✅ 3 · 🟡 3 · ❌ 1 · ➖ 0

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 42 | Defiéndete del prompt injection | Obligatoria | 🟡 Parcial | manual | Repositorios de Juanse de confianza (A32); sin detector para repositorios ajenos |
| 43 | Mínimo privilegio en herramientas | Obligatoria | ✅ Cubierta | código | Permisos por rol y guardia que niega lo no permitido |
| 44 | Humano en el bucle para acciones sensibles (human-in-the-loop) | Obligatoria | ✅ Cubierta | código | Aprobación de Juanse antes de aplicar y puertas en el grafo |
| 45 | Filtra entrada y salida (input/output guardrails) | Recomendada | 🟡 Parcial | código | Guardia de herramientas sí; filtro de salida no (P43) |
| 46 | Protege datos sensibles en las trazas (masking / redaction) | Obligatoria | 🟡 Parcial | código | Secretos tapados en las trazas; datos personales no (P41) |
| 47 | Gestiona bien los secretos | Obligatoria | ✅ Cubierta | código | Guardia niega `.env`, entorno mínimo (P42) y escáner de claves en el pipeline |
| 48 | Haz red teaming | Según el proyecto | ❌ Falta | manual | Sin pruebas de ataque |

### RAG (recuperación de documentos)

✅ 4 · 🟡 0 · ❌ 1 · ➖ 0

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 49 | Evalúa la recuperación por separado de la generación | Según el proyecto | ✅ Cubierta | plataforma propia | Acierto de recuperación medido aparte con su golden |
| 50 | Cuida el chunking | Según el proyecto | ✅ Cubierta | código | Troceo definido en el indexador |
| 51 | Mide la fidelidad (faithfulness / groundedness) | Según el proyecto | ❌ Falta | plataforma propia | No se mide la fidelidad de las respuestas |
| 52 | Mantén el índice actualizado | Según el proyecto | ✅ Cubierta | código | Indexación incremental |
| 53 | Cita las fuentes en la respuesta | Según el proyecto | ✅ Cubierta | manual | Regla 6: citar `archivo#sección` |

### Despliegue y ciclo de vida (CI/CD)

✅ 0 · 🟡 3 · ❌ 0 · ➖ 2

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 54 | Integración continua para LLM | Recomendada | 🟡 Parcial | código | Pipeline con pruebas, zonas, claves y compilación; sin evals |
| 55 | Despliegue gradual (canary / A/B testing) | Según el proyecto | ➖ No aplica hoy | — | No hay producción con usuarios |
| 56 | Separa los entornos | Obligatoria | 🟡 Parcial | código | Copia de trabajo aislada por corrida; prueba y real se separan con A91 |
| 57 | Versiona todo junto (reproducibility) | Recomendada | 🟡 Parcial | código | La traza anota versión y huella; falta A91 para reproducir |
| 58 | Vigila la deriva (drift monitoring) | Según el proyecto | ➖ No aplica hoy | — | No hay producción que vigilar |

### Equipo y proceso

✅ 2 · 🟡 0 · ❌ 3 · ➖ 0

| N.º | Práctica | Prioridad | Estado | Cómo aquí | Qué hay o qué falta |
|---|---|---|---|---|---|
| 59 | Revisa trazas reales cada semana (error analysis) | Obligatoria | ❌ Falta | manual | No hay corridas reales que revisar |
| 60 | Clasifica los errores por tipo | Recomendada | ❌ Falta | manual | Sin clasificación de errores |
| 61 | Documenta las decisiones | Según el proyecto | ✅ Cubierta | manual | `DECISIONES.md` y `NOTAS.md` |
| 62 | Define dueños | Según el proyecto | ✅ Cubierta | manual | Cada punto del checklist tiene dueño (A39) |
| 63 | Mide el impacto de negocio, no solo métricas técnicas | Recomendada | ❌ Falta | manual | No se mide el impacto |

## Qué haría primero

1. **Fijar la versión del modelo (40)**: es obligatoria, falla y es barata. Las fichas pasarían de `opus` y `sonnet` a `claude-opus-5-5` y `claude-sonnet-5-5`, versionadas por A91.
2. **Construir A91** (política de versiones): sube 8, 9, 56 y 57.
3. **Reintento del paso (P37)**: completa la 36.
4. **Primera corrida real**: sin ella no avanzan 14, 19, 29, 30 ni 59.
5. **Regresión en el pipeline (20 y 54)** cuando haya línea base.
6. Después, el **escáner** de las que se leen en el código y el **dashboard 19**.
