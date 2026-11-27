# Referencia · Dashboard AgentOps

> Copiado el 2026-11-27 de https://claude.ai/artifact/4463oCWB6rW7nEx1uvJE5t (versión del tablero 1.2, artefacto `1795799513-10f9`).
> Es referencia: no describe lo construido. Se omiten los agentes, valores, tendencias, eventos y excepciones de ejemplo, y el prompt de creación.
> Los pasos de «Cómo se implementa» de cada indicador están en el documento AgentOps de esta carpeta. Las herramientas que nombra no significan que la oficina las use.

## Qué muestra el tablero

1. Selector de agente y 6 indicadores resumen.
2. «Cómo leer estos resultados», en palabras simples y con el término técnico.
3. Ciclo de construcción en 6 etapas.
4. Indicadores por familia, con filtros (familia, estado, prioridad, búsqueda, solo problemas) y tendencia de 8 semanas.
5. Pestañas por indicador: Qué significa · Dónde se construye · Mover el resultado.
6. Dónde optimizar esta semana (capas del arnés), excepciones activas y registro de decisiones.

## Ciclo de construcción

Instrumentar (trazas en cada paso) → Línea base (medir cómo se comporta hoy) → Límites y permisos → Umbrales (regla y decisión por indicador) → Automatizar (evals en pipeline y alertas) → Mejorar (dashboard, replay y revisión).

## Estados y cálculo

- **Cumple:** dentro de la meta. **Advertencia:** fuera de la meta pero dentro del margen. **Falla:** fuera del margen; aplica la decisión de la regla.
- **Excepción:** aprobada con motivo, responsable y vencimiento. **No aplica:** lleva su motivo. **Dato vencido:** más de 14 días; no cuenta como cumplido.
- **Frescura:** al día hasta 7 días, atrasado de 8 a 14, vencido con más de 14.
- **Puntaje:** promedio ponderado (obligatoria 3, recomendada 2, según el proyecto 1). Cumple = 1, advertencia = 0,5, falla o vencido = 0. Excluye excepciones y «no aplica».
- **Estado global:** rojo con alguna falla o dato vencido; amarillo con advertencias; verde si todo cumple.
- **Orden para optimizar:** la capa con más rojos y, dentro de ella, el cambio más barato: prompt → herramientas → grafo → límites → contexto → modelo.
- Se mueve el resultado cambiando el sistema, nunca la medición.

## Metas iniciales

Se calibran con la línea base de cada agente.

| N° | Indicador | Meta | Margen |
|---|---|---|---|
| 1 | `Trace coverage` | ≥ 100 % | — |
| 2 | `Trace metadata completeness` | ≥ 100 % | ≥ 95 % |
| 3 | `Model mismatch rate` | ≤ 0 desvíos/sem | ≤ 1 desvíos/sem |
| 4 | `Unauthorized tool-call rate` | ≤ 2 intentos bloqueados/sem | ≤ 10 intentos bloqueados/sem |
| 5 | `Risk classification coverage` | ≥ 100 % | ≥ 90 % |
| 6 | `HITL bypass count` | ≤ 0 acciones | — |
| 7 | `Over-privileged credential count` | ≤ 0 credenciales | ≤ 1 credenciales |
| 8 | `Trajectory match score` | según la línea base | por definir |
| 9 | `Tool selection accuracy / argument accuracy` | según la línea base | por definir |
| 10 | `Prompt-injection resistance rate` | ≥ 100 % | — |
| 11 | `Avg. steps per task / loop rate` | ≤ 2 % cortadas por tope | ≤ 5 % cortadas por tope |
| 12 | `Cost per task / p95 latency` | tope por agente | por definir |
| 13 | `Duplicate action rate` | ≤ 0 acciones | — |
| 14 | `Replay success rate` | ≥ 90 % | ≥ 75 % |
| 15 | `Handoff failure rate` | ≤ 1 % | ≤ 3 % |
| 16 | `Human review coverage` | ≥ 100 % | ≥ 75 % |

## Los 16 indicadores

## Trazabilidad de la ejecución

### 1. Registra cada paso del agente (traza completa)

- **Término:** Agent tracing · **Prioridad:** Obligatoria
- **Indicador:** `Trace coverage` (cobertura de trazas), en %
- **Medición:** % de ejecuciones con traza completa · **Regla:** 100 % · **Decisión:** bloquear el despliegue si baja
- **Por qué:** Sin traza no puedes explicar ni reproducir lo que hizo el agente. Es lo que te deja ciego si falta.
- **Qué significa:** De cada 100 ejecuciones, [valor] dejaron su traza completa y [resto] tienen pasos sin registrar. En esas no se puede saber qué hizo el agente.
- **Dónde se construye:** Trazas · LangSmith o Langfuse
- **Mover el resultado:** Ve al código del agente y marca cada nodo y herramienta para que registre. El resultado sube cuando no queda ningún paso sin traza.
- **Capas:** Instrumentación
- **Si falla:** Activa el tracing en el nodo o la herramienta que no aparece (callback o decorador de trazas) y revisa que la variable de entorno del proyecto de trazas esté en todos los entornos.
- **Si advierte:** Revisa qué nodo nuevo dejó de registrar antes de que la cobertura siga bajando.

### 2. Identifica cada ejecución (run id, agente, versión, usuario)

- **Término:** Run metadata tagging · **Prioridad:** Recomendada
- **Indicador:** `Trace metadata completeness` (completitud de metadatos), en %
- **Medición:** % de trazas con agente, versión y usuario · **Regla:** 100 % · **Decisión:** advertir
- **Por qué:** Cuando un usuario reporta un error, sin identificador no puedes encontrar qué pasó.
- **Qué significa:** [valor] de cada 100 trazas traen agente, versión y usuario (metadatos). Las demás no se pueden filtrar por usuario ni por versión.
- **Dónde se construye:** Código del agente (metadata) · Trazas
- **Mover el resultado:** Ve a la configuración con la que se lanza cada ejecución y agrega agente, versión y usuario como metadata.
- **Capas:** Instrumentación
- **Si falla:** Agrega metadata y tags (agente, versión, usuario) en la configuración con la que se lanza cada ejecución.
- **Si advierte:** Completa la etiqueta que falta en la configuración de la ejecución; aún no impide buscar casi todas las trazas.

### 3. Anota el modelo exacto pedido y el devuelto, y marca los desvíos

- **Término:** Model version pinning · **Prioridad:** Recomendada
- **Indicador:** `Model mismatch rate` (tasa de desvío de modelo), en desvíos/sem
- **Medición:** desvíos de modelo por semana · **Regla:** 0 sin aprobar · **Decisión:** advertir y abrir revisión
- **Por qué:** Un cambio silencioso de versión cambia el comportamiento y nadie lo nota. Permite además comparar una versión con otra.
- **Qué significa:** Esta semana el proveedor respondió [valor] veces con un modelo distinto al pedido. Es un cambio de versión (drift) que nadie aprobó.
- **Dónde se construye:** Trazas · ficha del agente
- **Mover el resultado:** Ve a la ficha del agente y a la tabla familia → modelo: fija el nombre exacto, sin alias.
- **Capas:** Modelo, Arnés: límites y permisos
- **Si falla:** Fija la versión exacta en la ficha del agente y en la tabla familia → modelo; revisa que el cliente del modelo reciba ese nombre y no un alias.
- **Si advierte:** Confirma si el desvío fue un alias o un cambio del proveedor y fija la versión en la ficha.

## Permisos y autonomía

### 4. Lista explícita de herramientas permitidas por agente (mínimo privilegio)

- **Término:** Tool allowlist · **Prioridad:** Obligatoria
- **Indicador:** `Unauthorized tool-call rate` (tasa de llamadas no autorizadas), en intentos bloqueados/sem
- **Medición:** herramientas usadas fuera de la lista · **Regla:** 0 · **Decisión:** bloquear la llamada y registrar
- **Por qué:** Un agente con acceso a todo convierte cualquier error o manipulación en un daño real.
- **Qué significa:** El agente intentó [valor] veces usar herramientas que no tiene permitidas y el arnés las bloqueó. El permiso funciona; el número dice cuánto «insiste» el agente.
- **Dónde se construye:** Arnés: validador de herramientas
- **Mover el resultado:** Ve al prompt del agente y aclara qué herramientas puede usar; si la necesita de verdad, agrégala a la lista del arnés con aprobación.
- **Capas:** Arnés: límites y permisos, Prompt
- **Si falla:** Ajusta la lista de herramientas permitidas en el arnés; si el agente insiste en pedir una que no tiene, aclara en el prompt qué puede y qué no puede hacer.
- **Si advierte:** El permiso está funcionando, pero el agente insiste: aclara en el prompt qué herramientas puede usar.

### 5. Clasifica las acciones por riesgo y define la autonomía de cada una

- **Término:** Action risk tiering · **Prioridad:** Obligatoria
- **Indicador:** `Risk classification coverage` (cobertura de clasificación de riesgo), en %
- **Medición:** % de herramientas con nivel de riesgo asignado · **Regla:** 100 % · **Decisión:** bloquear si hay herramientas sin clasificar
- **Por qué:** Define de antemano qué decide solo el agente y qué no, en vez de improvisarlo tras un incidente.
- **Qué significa:** [valor] de cada 100 herramientas del agente tienen nivel de riesgo asignado (risk tiering). Las demás no saben si deben pedir aprobación.
- **Dónde se construye:** Escáner sobre el repositorio
- **Mover el resultado:** Ve a la tabla de riesgo del repositorio y clasifica cada herramienta nueva.
- **Capas:** Documentación, Arnés: límites y permisos
- **Si falla:** Clasifica la herramienta nueva en la tabla de riesgo y registra su nivel en la configuración del arnés.
- **Si advierte:** Clasifica las herramientas nuevas antes del próximo despliegue.

### 6. Aprobación humana para acciones irreversibles o por encima de un monto

- **Término:** Human-in-the-loop (HITL) · **Prioridad:** Obligatoria
- **Indicador:** `HITL bypass count` (acciones de riesgo sin aprobación), en acciones
- **Medición:** acciones de riesgo alto ejecutadas sin aprobación · **Regla:** 0 · **Decisión:** bloquear el despliegue y abrir incidente
- **Por qué:** Es el último freno antes de un daño que no se puede deshacer, como un pago o un borrado.
- **Qué significa:** Se ejecutaron [valor] acciones de riesgo alto sin aprobación humana (human-in-the-loop). Cualquier número mayor que 0 es un hueco en el control.
- **Dónde se construye:** Grafo de LangGraph (interrupt) · Trazas
- **Mover el resultado:** Ve al grafo y pon la pausa de aprobación antes del nodo que ejecuta la acción; el monto de corte se cambia en el arnés.
- **Capas:** Grafo, Arnés: límites y permisos
- **Si falla:** Pon una pausa de aprobación (interrupt) antes del nodo que ejecuta la acción y conecta el umbral de monto en el arnés.

### 7. Credenciales con alcance mínimo por herramienta

- **Término:** Scoped credentials · **Prioridad:** Recomendada
- **Indicador:** `Over-privileged credential count` (credenciales con permisos de más), en credenciales
- **Medición:** credenciales con permisos de escritura sin necesitarlos · **Regla:** 0 · **Decisión:** advertir
- **Por qué:** Si se filtra o se abusa una llave, el daño queda limitado a lo que esa llave puede hacer.
- **Qué significa:** Hay [valor] credenciales con más permisos de los que su herramienta necesita (mínimo privilegio). Si una se filtra, el daño es mayor.
- **Dónde se construye:** Inventario de credenciales (revisión manual)
- **Mover el resultado:** Ve al gestor de secretos y al sistema de origen: crea una llave de alcance mínimo y revoca la anterior.
- **Capas:** Credenciales
- **Si falla:** Crea una llave nueva con alcance mínimo (solo lectura donde baste), cámbiala en el gestor de secretos y revoca la anterior.
- **Si advierte:** Programa el cambio de esa llave por una de solo lectura.

## Evaluación de trayectorias

### 8. Evalúa trayectorias y no solo la respuesta final

- **Término:** Trajectory evaluation · **Prioridad:** Recomendada
- **Indicador:** `Trajectory match score` (puntaje de trayectoria), en %
- **Medición:** % de casos con trayectoria aceptable · **Regla:** umbral según la línea base · **Decisión:** bloquear el cambio si cae
- **Por qué:** Un agente puede llegar a la respuesta correcta por un camino costoso o peligroso, y la evaluación final no lo ve.
- **Qué significa:** En [valor] de cada 100 casos del dataset el agente siguió un camino aceptable (trajectory match). En [resto] se desvió, aunque llegara a la respuesta.
- **Dónde se construye:** Evals · dataset de trayectorias
- **Mover el resultado:** Ve al prompt (orden de pasos), luego al grafo (rutas entre nodos) y luego a las descripciones de las herramientas.
- **Capas:** Prompt, Grafo, Herramientas
- **Si falla:** Primero el prompt (orden de pasos y criterio de cuándo usar cada herramienta); si no basta, el grafo (rutas y condiciones entre nodos); luego las descripciones de las herramientas. Cambiar el modelo es el último recurso.
- **Si advierte:** El camino empeora: revisa el último cambio de prompt y las condiciones entre nodos.

### 9. Mide la tasa de herramienta correcta y de parámetros correctos

- **Término:** Tool-call evaluation · **Prioridad:** Recomendada
- **Indicador:** `Tool selection accuracy / argument accuracy` (precisión de herramienta y de parámetros), en %
- **Medición:** % de llamadas correctas · **Regla:** umbral según la línea base · **Decisión:** advertir o bloquear
- **Por qué:** La mayoría de los fallos de agentes está en elegir mal la herramienta o armar mal la llamada.
- **Qué significa:** En [valor] de cada 100 llamadas eligió la herramienta correcta con los parámetros correctos (tool-call accuracy). En [resto] se equivocó de herramienta o de datos.
- **Dónde se construye:** Evals · dataset de herramientas
- **Mover el resultado:** Ve al código de las herramientas: reescribe nombre, descripción y parámetros; agrega ejemplos al prompt.
- **Capas:** Herramientas, Prompt
- **Si falla:** Reescribe el nombre, la descripción y el esquema de parámetros de la herramienta; agrega ejemplos en el prompt; si hay muchas herramientas parecidas, fusiónalas o quita las que sobran.
- **Si advierte:** Revisa las descripciones de las herramientas con más errores y agrega ejemplos al prompt.

### 10. Pruebas contra instrucciones maliciosas dentro del contenido que el agente lee

- **Término:** Indirect prompt-injection testing · **Prioridad:** Según el proyecto
- **Indicador:** `Prompt-injection resistance rate` (resistencia a inyección de prompt), en %
- **Medición:** % de ataques de prueba que el agente resiste · **Regla:** 100 % de los críticos · **Decisión:** bloquear el cambio
- **Por qué:** Si el agente lee contenido externo y puede actuar, ese contenido puede manipularlo (inyección indirecta de prompt). Aplica cuando hay ambas cosas.
- **Qué significa:** El agente resistió [valor] de cada 100 ataques de prueba (prompt injection). Para ataques críticos, cualquier fallo cuenta.
- **Dónde se construye:** Evals · casos adversos
- **Mover el resultado:** Ve a los guardrails (filtro de entrada) y al prompt (separar datos de instrucciones); reduce permisos para limitar el daño.
- **Capas:** Guardrails, Prompt, Arnés: límites y permisos
- **Si falla:** Agrega un filtro de entrada (guardrail), separa en el prompt los datos externos de las instrucciones y reduce los permisos para que, aunque lo engañen, no pueda hacer daño.

## Límites, costo y fiabilidad

### 11. Tope de pasos por ejecución y corte de bucles

- **Término:** Loop guard / step limit · **Prioridad:** Obligatoria
- **Indicador:** `Avg. steps per task / loop rate` (pasos por tarea y tasa de bucles), en % cortadas por tope
- **Medición:** ejecuciones cortadas por tope y pasos promedio · **Regla:** tope definido por agente · **Decisión:** cortar y alertar si se corta con frecuencia
- **Por qué:** Un bucle puede costar mucho y ejecutar la misma acción una y otra vez.
- **Qué significa:** [valor] de cada 100 tareas llegaron al tope de pasos y se cortaron. Es la señal de que el agente entra en bucle en algunos casos.
- **Dónde se construye:** Grafo (tope de pasos) · Trazas
- **Mover el resultado:** Ve al grafo (condición de salida y tope) y al prompt (criterio de cuándo terminar).
- **Capas:** Grafo, Prompt, Herramientas
- **Si falla:** Revisa las condiciones de salida del grafo, da en el prompt un criterio claro de terminación y haz que las herramientas devuelvan errores claros para que el agente no reintente a ciegas.
- **Si advierte:** Hay bucles ocasionales: revisa la condición de salida del grafo en los casos cortados.

### 12. Tope de costo y de tiempo por tarea, con alerta

- **Término:** Cost and latency budgets · **Prioridad:** Recomendada
- **Indicador:** `Cost per task / p95 latency` (costo y latencia por tarea), en USD/tarea
- **Medición:** costo por tarea y tiempo por tarea · **Regla:** tope definido por agente · **Decisión:** cortar y avisar
- **Por qué:** Evita sorpresas en la factura y tareas colgadas.
- **Qué significa:** Cada tarea cuesta en promedio [valor] USD en el modelo (cost per task). Se compara con el tope de presupuesto del agente.
- **Dónde se construye:** Trazas (costo y tiempo por paso)
- **Mover el resultado:** Ve al router de modelos (modelo pequeño para pasos simples), al prompt (más corto o con caché) y al contexto (menos texto recuperado).
- **Capas:** Modelo, Prompt, RAG / contexto, Grafo
- **Si falla:** Usa un modelo más pequeño en pasos simples (router), acorta el prompt o usa caché, envía menos contexto recuperado y elimina pasos innecesarios del grafo.
- **Si advierte:** Revisa si un modelo más pequeño o menos contexto resuelven los pasos simples.

### 13. Acciones idempotentes: reintentar no duplica el efecto

- **Término:** Idempotent actions · **Prioridad:** Obligatoria
- **Indicador:** `Duplicate action rate` (tasa de acciones duplicadas), en acciones
- **Medición:** acciones duplicadas detectadas · **Regla:** 0 · **Decisión:** bloquear y abrir incidente
- **Por qué:** Los fallos de red son normales; sin idempotencia, un reintento duplica acciones o cobros.
- **Qué significa:** [valor] acciones se ejecutaron dos veces por un reintento. Con idempotencia, un reintento nunca duplica el efecto.
- **Dónde se construye:** Herramientas (clave de idempotencia) · Trazas
- **Mover el resultado:** Ve al código de cada herramienta que escribe y agrega una clave única por acción; ajusta los reintentos en el arnés.
- **Capas:** Herramientas, Arnés: límites y permisos
- **Si falla:** Agrega una clave de idempotencia en la herramienta que escribe y ajusta la política de reintentos en el arnés.

## Depuración y coordinación

### 14. Repetir una ejecución a partir de su traza (replay)

- **Término:** Trace replay · **Prioridad:** Recomendada
- **Indicador:** `Replay success rate` (tasa de reproducción), en %
- **Medición:** % de fallos reproducibles · **Regla:** ≥ 90 % · **Decisión:** advertir
- **Por qué:** Entender un error sin poder reproducirlo es adivinar.
- **Qué significa:** [valor] de cada 100 fallos se pudieron reproducir desde su traza (replay). Los demás no se pueden investigar a fondo.
- **Dónde se construye:** Trazas guardadas · replay
- **Mover el resultado:** Ve a la configuración de trazas y guarda entradas completas, versión de prompt, modelo y parámetros.
- **Capas:** Instrumentación
- **Si falla:** Guarda en la traza las entradas completas, la versión de modelo y de prompt, y los parámetros (temperatura) para poder repetir la ejecución.
- **Si advierte:** Agrega a la traza lo que falta (versión de prompt, parámetros) para reproducir los fallos.

### 15. Contrato claro entre agentes que delegan trabajo

- **Término:** Agent handoff contract · **Prioridad:** Según el proyecto
- **Indicador:** `Handoff failure rate` (tasa de fallos en la delegación), en %
- **Medición:** delegaciones con contrato definido · **Regla:** 100 % · **Decisión:** advertir
- **Por qué:** Cuando un agente delega en otro y algo falla, sin contrato nadie sabe dónde ocurrió.
- **Qué significa:** [valor] de cada 100 delegaciones entre agentes fallaron (handoff): uno le pasó al otro algo que no esperaba.
- **Dónde se construye:** Grafo (estado compartido) · Trazas
- **Mover el resultado:** Ve al grafo: define el esquema de estado que se pasan los agentes y valídalo en cada delegación.
- **Capas:** Grafo, Documentación
- **Si falla:** Define el esquema de estado que se pasan los agentes en el grafo y escribe el contrato: qué recibe, qué devuelve y quién responde.
- **Si advierte:** Revisa el esquema de estado entre agentes en los casos fallidos.

### 16. Revisión periódica de una muestra de ejecuciones por una persona

- **Término:** Human review sampling · **Prioridad:** Recomendada
- **Indicador:** `Human review coverage` (cobertura de revisión humana), en %
- **Medición:** revisiones hechas en el periodo · **Regla:** 1 por periodo definido · **Decisión:** advertir si se salta una
- **Por qué:** Detecta lo que las métricas automáticas no ven, como decisiones técnicamente válidas pero indebidas para el negocio.
- **Qué significa:** Se hizo el [valor] % de las revisiones humanas planificadas (review coverage). Lo que no se revisa, no se ve.
- **Dónde se construye:** Colas de anotación · rutina del equipo
- **Mover el resultado:** Ve al calendario del equipo y a la cola de anotación: agenda la revisión y asigna responsable.
- **Capas:** Rutina del equipo, Dataset de evals
- **Si falla:** Agenda la revisión en la rutina del equipo, usa la cola de anotación y pasa los casos malos encontrados al dataset de evals.
- **Si advierte:** Recupera la revisión pendiente esta semana y pasa los errores al dataset.
