# Catálogo de dashboards de la oficina · v1.0 · 2026-12-06

El proyecto tiene **22 dashboards** en el Atlas de AI Engineering (el 0 «Inicio», del 1 al 20 y el Σ «Esfuerzo»), con su teoría. Verificado en el código de `1-gemini/visual/dashboard/` y en `3-claude/memoria/` el 2026-12-06; los datos reales son una instantánea del 2026-11-27.

## Resumen

| Estado de los datos | Cuántos | % | Qué significa |
|---|---|---|---|
| **Datos del proyecto** | 5 | 23 % | Tiene generador de Claude y un archivo con datos del proyecto. Es una instantánea del 2026-11-27: hay que volver a generarla. |
| **Generador propio** | 4 | 18 % | Claude ya tiene el programa que lo alimenta; no verifiqué si hoy hay datos publicados. |
| **Solo ejemplo** | 12 | 55 % | La pantalla existe y se llena con datos de ejemplo del contrato. Falta el generador real. |
| **Sin verificar** | 1 | 5 % | No comprobé de dónde salen sus datos hoy. |

Todos tienen pantalla construida por Gemini. Solo **5 de 22 (23 %)** se alimentan hoy de datos del proyecto; el resto se ve con datos de ejemplo del contrato o espera su generador.

**Clase:** *Informativo* = se mira; *Accionable* = pide una decisión; *Mixto* = ambas.

**Ámbito:** el menú del dashboard general muestra 11 (Inicio, 1–7, 12, 19 y 20); los otros 11 viven solo en el Atlas de AI Engineering.

## Vista general

_Dónde empezar: cómo va todo y qué te espera._

### 0 · Inicio

- **Pregunta que responde:** ¿Cómo va todo hoy y qué espera mi decisión?
- **Clase:** Mixto · **Dónde está:** General y AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Cuatro indicadores: decisiones pendientes, fichas y rúbricas sin aprobar, alertas activas y gasto de hoy; Bandeja de decisiones del piso; Balance de gasto en tokens y dólares; Actividad reciente de los agentes; Tokens de cada corrida frente al tope.
- **En palabras simples:** Es la portada del tablero de un avión: de un vistazo ves si algo está en rojo y qué te toca decidir a ti.
- **En términos técnicos:** *Command center* o resumen ejecutivo, con la cola de aprobaciones humanas (*human-in-the-loop*) arriba y los indicadores de gasto debajo.
- **Para qué sirve:** Que lo primero que veas cada día sea lo que necesita una persona, no una lista de todo lo que existe.

### 9 · Archivador

- **Pregunta que responde:** ¿Dónde están los documentos del piso?
- **Clase:** Informativo · **Dónde está:** Solo AI Engineering · **Datos:** Generador propio
- **Qué muestra:** Árbol por oficina y orquestación; Archivos de cada corrida, marcados como entregable o interno; Archivos que esperan aprobación.
- **En palabras simples:** El archivo del edificio: cada trabajo deja sus papeles y aquí se ve cuáles son el entregable y cuáles son borradores.
- **En términos técnicos:** Registro de artefactos (*artifact registry*) por corrida. Solo lee nombres, tamaños y fechas; nunca abre el contenido, porque puede traer datos de repositorios.
- **Para qué sirve:** Encontrar lo que produjo cada corrida sin abrir carpetas a mano.

### 11 · Tablero

- **Pregunta que responde:** ¿En qué fase va el plan de AI Engineering?
- **Clase:** Informativo · **Dónde está:** Solo AI Engineering · **Datos:** Generador propio
- **Qué muestra:** Resumen de la fábrica; Repositorio en trabajo; Antes y después por repositorio.
- **En palabras simples:** El tablero de obra: en qué etapa va el proyecto y qué cambió en cada repositorio.
- **En términos técnicos:** Tablero de proyecto de dos puertas: la fábrica (objetivo 1) y los repositorios externos (objetivo 2), con comparación antes/después.
- **Para qué sirve:** Ver el avance del plan y el efecto real sobre cada repositorio.

### Σ · Esfuerzo: sin y con framework

- **Pregunta que responde:** ¿Cuánto esfuerzo falta para tener todo medido sin framework, y cuánto se ahorraría con Langfuse?
- **Clase:** Informativo · **Dónde está:** Solo AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Piezas por construir sin framework, cada una con talla S, M o L (1, 3 y 8 puntos); Cuáles de esas piezas ya las da Langfuse; Lo que ya existe y no suma.
- **En palabras simples:** Una calculadora de «¿lo construyo yo o lo compro hecho?»: suma el trabajo que falta y muestra cuánto se evitaría con un framework.
- **En términos técnicos:** Comparación construir contra comprar (*build vs buy*) entre la réplica propia y Langfuse, la plataforma de observabilidad (trazas, costo por llamada, anotación, comparación de experimentos, buscador, alertas), con tallas de esfuerzo en puntos.
- **Para qué sirve:** Decidir si compensa seguir construyendo la réplica o conectar un framework.

## Build · construir

_Qué agentes hay, cómo trabajan y qué los protege._

### 1 · Agentes

- **Pregunta que responde:** ¿Quién hace qué en el piso, con qué modelo y cuánto contexto paga?
- **Clase:** Mixto · **Dónde está:** General y AI Engineering · **Datos:** Datos del proyecto
- **Qué muestra:** Lista de agentes con rol, modelo, versión de su ficha y estado de aprobación; Gasto por agente y qué parte del total se lleva; Filtros de decisión: Opus sin probar, agentes caros con errores, herramientas que nunca usa; Costo de cada llamada por agente.
- **En palabras simples:** La nómina del equipo: quién trabaja, qué cargo tiene, cuánto cobra (en tokens) y si su contrato (la ficha) está aprobado.
- **En términos técnicos:** Inventario de agentes (*agent registry*) con asignación de modelo (*right-sizing*: el modelo más barato que alcanza), versión de prompt y costo por agente.
- **Para qué sirve:** Decidir qué agente optimizar primero y cuáles pueden bajar a un modelo más barato.

### 2 · Loops

- **Pregunta que responde:** ¿Cómo corre un encargo por la fábrica y cómo fueron las corridas?
- **Clase:** Mixto · **Dónde está:** General y AI Engineering (también uno por departamento) · **Datos:** Datos del proyecto
- **Qué muestra:** Grafo de la orquestación: pasos y vueltas de corrección; Loops del piso con su estado (construido, diseñado, pendiente, no aplica); Pasos sin revisor y pasos que sobran; Corridas y la trayectoria de cada decisión por dentro.
- **En palabras simples:** El plano de la línea de montaje: por qué estaciones pasa el trabajo, dónde lo revisan y cuántas veces se devuelve para corregirlo.
- **En términos técnicos:** Orquestación de agentes como grafo, con ciclo de corrección entre quien escribe y quien revisa (*generator–evaluator loop*); máximo 3 vueltas. Indicador clave: aprobadas al primer intento (*first-pass yield*).
- **Para qué sirve:** Ver si el trabajo sale bien a la primera o gasta tokens dando vueltas.

### 3 · Arnés

- **Pregunta que responde:** ¿Qué topes y permisos protegen a los agentes?
- **Clase:** Mixto · **Dónde está:** General y AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Topes de gasto; Permisos por agente; Guardia: acciones negadas y cambios deshechos fuera de ruta; Memoria episódica, semántica y procedimental; Checklist del arnés (13 puntos).
- **En palabras simples:** Los frenos, el cinturón y las barreras: lo que impide que un agente gaste de más, toque lo que no debe o se descontrole.
- **En términos técnicos:** *Harness* / *guardrails*: topes (*budgets*), mínimo privilegio (*least privilege*), guardia que niega y deshace, y tres memorias (episódica = lo que pasó, semántica = lo que se sabe, procedimental = cómo se hace).
- **Para qué sirve:** Confiar en que un agente falla de forma segura, no de forma cara.

### 16 · Avance

- **Pregunta que responde:** ¿Qué le falta al piso para estar terminado?
- **Clase:** Accionable · **Dónde está:** Solo AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Los 7 puntos de la decisión A86; Departamentos terminados y puntos completos; Qué sigue y qué espera a Juanse.
- **En palabras simples:** La lista de «qué falta para entregar»: siete puntos que el piso debe cumplir antes de dar el siguiente.
- **En términos técnicos:** Tablero de progreso contra una definición de terminado (*definition of done*) de siete puntos.
- **Para qué sirve:** Saber qué construir primero y no abrir un frente nuevo sin cerrar el anterior.

## Test · probar

_¿Lo que se construyó funciona y no empeora?_

### 5 · Evals

- **Pregunta que responde:** ¿El piso pasa su examen y no empeora con cada cambio?
- **Clase:** Accionable · **Dónde está:** General y AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Rúbricas del piso; Cobertura del examen; Experimentos; Calidad por corrida y línea base; Puerta: versión nueva contra la vigente; Calificar trabajo real en pantalla.
- **En palabras simples:** El boletín de notas: cada cambio se examina antes de aceptarlo, y se compara con la nota anterior para no retroceder.
- **En términos técnicos:** Evaluaciones (*evals*): rúbricas, conjunto de examen (*golden set*), calificador (*LLM-as-judge*), línea base y prueba de regresión como puerta de calidad (*quality gate*). Costo por tarea completada con calidad.
- **Para qué sirve:** Saber si un cambio mejora o empeora, con un número y no con una impresión.

### 13 · Memoria y Evals

- **Pregunta que responde:** ¿Cómo responde el RAG del piso?
- **Clase:** Informativo · **Dónde está:** Solo AI Engineering · **Datos:** Generador propio
- **Qué muestra:** Monitor del RAG: acierto de recuperación frente a la meta; Preguntas que fallan; Búsquedas con citas por corrida; Fragmentos recuperados.
- **En palabras simples:** El examen de la biblioteca: se hacen preguntas con respuesta conocida y se mide cuántas veces el buscador trae el documento correcto.
- **En términos técnicos:** Monitor de *RAG* (Retrieval-Augmented Generation): tasa de acierto de recuperación (*hit rate@k*) sobre un conjunto de preguntas de examen, más la memoria episódica de las corridas.
- **Para qué sirve:** Saber si el buscador sigue encontrando lo que debe cuando crece la documentación.

### 17 · Calidad contra costo

- **Pregunta que responde:** ¿Cuál es el modelo más barato que pasa el examen?
- **Clase:** Accionable · **Dónde está:** Solo AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Nota contra tokens por versión y modelo; Modelo más barato que aprueba; Ahorro posible; Respuestas lado a lado.
- **En palabras simples:** Comparar precio y nota: no siempre el modelo caro es necesario; aquí se ve el más barato que aun así aprueba.
- **En términos técnicos:** Frontera calidad–costo (*Pareto*): cada modelo y versión se ubica por nota y por tokens para elegir el más barato que supera el umbral.
- **Para qué sirve:** Bajar de modelo solo donde la calidad lo permite, con evidencia.

## Deploy · publicar

_Qué versión está vigente y si las pruebas pasan antes de publicar._

### 12 · Pipeline CI/CD

- **Pregunta que responde:** ¿Pasan las pruebas que tocan al piso antes de publicar?
- **Clase:** Accionable · **Dónde está:** General y AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Pasos del pipeline; Pruebas que tocan al piso; Cumplimiento LLMOps; Despliegues por semana y tiempo hasta publicar; Evals en línea sobre lo publicado.
- **En palabras simples:** La inspección antes de salir de fábrica: cada cambio pasa una serie de revisiones y solo sale si todas dan verde.
- **En términos técnicos:** *CI/CD*: integración continua (compila y prueba) y entrega continua (publica), con puertas de evals y métricas de entrega (frecuencia de despliegue, tiempo de entrega).
- **Para qué sirve:** Publicar con frecuencia sin romper lo que ya funciona.

### 14 · Versiones

- **Pregunta que responde:** ¿Qué versión de cada pieza del piso está vigente?
- **Clase:** Informativo · **Dónde está:** Solo AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Fichas y rúbricas con su versión; Qué se aprobó y qué está sin probar; Versión usada en cada corrida; Versiones de prompt en el framework.
- **En palabras simples:** El control de versiones de la receta: qué receta usa cada cocinero hoy y quién la aprobó.
- **En términos técnicos:** Versionado de prompts, fichas y rúbricas (*prompt versioning*) con aprobación humana y trazabilidad de qué versión corrió en cada ejecución.
- **Para qué sirve:** Reproducir una corrida y volver atrás si una versión nueva empeora.

## Monitor · vigilar

_Qué está pasando ahora y qué falló._

### 4 · LLM / LLMOps

- **Pregunta que responde:** ¿Qué modelo usa cada paso y dónde se van los tokens?
- **Clase:** Mixto · **Dónde está:** General y AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Modelo por agente y versión de su ficha; Router: pasos que sobran y su costo; Latencia por paso (mediana y p95); Aciertos de caché por llamada; Versionado; Checklist LLMOps.
- **En palabras simples:** El cuadro de mandos del motor: qué modelo se usa en cada paso, cuánto tarda y cuánto gasta.
- **En términos técnicos:** *LLMOps*: enrutamiento de modelos (*routing*), latencia p50/p95, uso de tokens, aciertos de caché (*cache hits*) y observabilidad por llamada.
- **Para qué sirve:** Bajar el costo sin bajar la calidad, y detectar pasos lentos.

### 8 · Panel de agentes

- **Pregunta que responde:** ¿Qué agente trabaja ahora y en qué paso?
- **Clase:** Informativo · **Dónde está:** Solo AI Engineering · **Datos:** Generador propio
- **Qué muestra:** Puestos del piso; Orquestación con sus pasos; Detalle de lo que hace cada agente por dentro; Repositorios en cola.
- **En palabras simples:** La pantalla de la sala de control: quién está ocupado, en qué paso va y qué le sigue.
- **En términos técnicos:** Tablero de estado en vivo (*live status board*): agentes → loops → pasos, con arnés, modelo y prompt de cada uno.
- **Para qué sirve:** Entender de un vistazo qué está pasando en el piso mientras corre.

### 15 · Trazas y alertas

- **Pregunta que responde:** ¿Qué falló en el piso y cuándo se disparó el gasto?
- **Clase:** Accionable · **Dónde está:** Solo AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Corridas sobre el tope y pasos fallidos; Cuello de botella; Árbol de cada traza con buscador; Alertas automáticas.
- **En palabras simples:** La caja negra del avión: queda el registro paso a paso de cada corrida, y suena una alarma si algo se sale de lo normal.
- **En términos técnicos:** Observabilidad: trazas (*traces*) con sus pasos (*spans*), búsqueda y alertas por umbral (corridas sobre el tope, pasos fallidos).
- **Para qué sirve:** Investigar un fallo sin adivinar y enterarte antes de que salga caro.

### 18 · Eficiencia

- **Pregunta que responde:** ¿Qué agente gasta más por trabajo aprobado?
- **Clase:** Accionable · **Dónde está:** Solo AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Tokens por trabajo aprobado y por agente; El que más gasta y el que más devuelve; Gasto por herramienta.
- **En palabras simples:** No importa cuánto gasta un agente, sino cuánto gasta por cada trabajo que quedó bien.
- **En términos técnicos:** Costo por tarea exitosa (*cost per successful task*): tokens divididos por trabajos aprobados, por agente y por herramienta.
- **Para qué sirve:** Encontrar dónde se desperdicia: agentes que gastan mucho y entregan poco.

### 20 · AgentOps · 16 prácticas

- **Pregunta que responde:** ¿Qué hace cada agente, con qué permiso, cuánto cuesta y se puede investigar cuando falla?
- **Clase:** Accionable · **Dónde está:** General (8 departamentos) y AI Engineering · **Datos:** Datos del proyecto
- **Qué muestra:** Prácticas construidas y evaluadas; Indicadores medidos y puntaje de indicadores; Obligatorias sin construir; Compartidas con LLMOps; Familias, capas y catálogo.
- **En palabras simples:** Lo mismo que LLMOps pero para agentes que actúan: permisos, rastro de lo que hicieron y costo por acción.
- **En términos técnicos:** *AgentOps*: 16 prácticas en 5 familias. Las que son «iguales» a LLMOps toman su estado de allí (cambia en un lado, cambia en el otro); las «relacionadas» tienen estado propio; las «solo AgentOps» no existen en LLMOps.
- **Para qué sirve:** Gobernar agentes que ejecutan acciones, no solo responden.

## Govern · gobernar

_Gasto, reglas y decisiones que solo toma una persona._

### 6 · Costos

- **Pregunta que responde:** ¿Cuánto se gasta y cuánto queda del presupuesto?
- **Clase:** Mixto · **Dónde está:** General y AI Engineering · **Datos:** Solo ejemplo
- **Qué muestra:** Tokens, costo estimado y costo por corrida; Presupuesto y alertas; Por agente, por loop y por modelo; Serie en el tiempo; Escenarios de modelo; Costo de cada llamada.
- **En palabras simples:** El extracto bancario de los agentes: en qué se fue la plata y si vas a llegar a fin de mes.
- **En términos técnicos:** Costo = tokens de entrada y salida × precio del modelo, desglosado por agente, loop y modelo (*cost attribution*), con presupuesto y alertas.
- **Para qué sirve:** Frenar un gasto antes de que se dispare y decidir dónde optimizar.

### 7 · Claude Enterprise (simulación)

- **Pregunta que responde:** ¿Cuánto costaría la oficina si cada agente fuera una persona con su asiento de Claude Enterprise?
- **Clase:** Informativo · **Dónde está:** General y AI Engineering · **Datos:** Datos del proyecto
- **Qué muestra:** Costo del mes con Enterprise; Parte que son asientos y vacantes ociosas; Costo por vacante usada; Proyección al cierre del mes; Agentes en sus puestos de trabajo.
- **En palabras simples:** Una calculadora «¿y si contratáramos personas?»: no es plata gastada, es una comparación para decidir qué plan conviene.
- **En términos técnicos:** Simulación (*what-if*): asientos de plan por persona más uso a precio de API, con topes por organización y por departamento. Está marcada como SIMULACIÓN y no es gasto real.
- **Para qué sirve:** Decidir si conviene pagar por asientos o solo por uso de API.

### 10 · Decisiones

- **Pregunta que responde:** ¿Qué del piso espera mi aprobación?
- **Clase:** Accionable · **Dónde está:** Solo AI Engineering · **Datos:** Sin verificar
- **Qué muestra:** Pendientes y cuáles bloquean el trabajo; Avisos; Historial de decisiones del piso; Aprobaciones lentas.
- **En palabras simples:** La bandeja de «pendientes de firma»: nada se aplica hasta que una persona lo apruebe aquí.
- **En términos técnicos:** Cola de aprobación humana (*human-in-the-loop gate*) con antigüedad y urgencia; mide cuánto tarda cada decisión.
- **Para qué sirve:** Que ningún cambio avance sin tu visto bueno y que nada se quede olvidado.

### 19 · LLMOps · 63 buenas prácticas

- **Pregunta que responde:** ¿Cuántas de las 63 buenas prácticas de LLMOps cumple el piso?
- **Clase:** Accionable · **Dónde está:** General (8 departamentos) y AI Engineering · **Datos:** Datos del proyecto
- **Qué muestra:** Cumplimiento ponderado; Obligatorias en falla, parciales y que no aplican hoy; Las 63 por familia (10 familias); Qué resolver primero; Escáner en cada cambio.
- **En palabras simples:** La lista de chequeo del mecánico: 63 puntos de buenas prácticas y cuántos están cumplidos. Los obligatorios pesan más.
- **En términos técnicos:** Cumplimiento ponderado: obligatoria vale 3, recomendada 2; «parcial» vale 0; no cuentan las que no aplican ni las que tienen excepción vigente. Un departamento sin evaluación sale «sin datos todavía», nunca en verde.
- **Para qué sirve:** Saber qué falta para operar bien un sistema con modelos de lenguaje y en qué orden resolverlo.

## Lo que existe pero no es un dashboard numerado

| Qué | Tipo | Qué es | Estado |
|---|---|---|---|
| **Chat RAG** | Herramienta, no dashboard | Panel lateral del dashboard (general y AI Engineering) que busca en la documentación y muestra fragmentos con su cita; no redacta ni gasta tokens. Construido por Claude (A93); Gemini lo rediseña. | En main |
| **RAG Observability** | Pestaña del buscador | Mide la salud del RAG: calidad de recuperación, uso, 👍/👎, revisión humana por muestreo, ciclo de mejora y versionado de documentos. Hoy en la página local del buscador; prompt 3 de la cola para llevarla al Chat RAG. | Servidor en main (PR #121); falta la pantalla del dashboard |
| **Dashboard del RAG (92 indicadores)** | Documentado, sin pantalla | Documento con 92 indicadores por tipo de RAG; a este proyecto le corresponden los 44 de documentos (ver `Documentación/Estado de construcción/checklist-rag-del-proyecto_v1.0_2026-12-07.md`). Fuente: `Documentación/RAG/Documentación RAG/dashboard-rag_v2.1_2026-12-03.md`. | Solo documento |
| **Control de alucinaciones (13 indicadores)** | Documentado, sin pantalla | Indicadores para medir cuánto afirma un agente sin respaldo en una fuente. | Idea; sin pantalla |
| **Dashboard de MLOps** | Documentado, sin pantalla | Documento de indicadores de MLOps en `Documentación/LLMOPS - AGENTOPS - MLOPS/MLOps/Dashboards/`. | Solo documento |
| **Cuentas, frameworks y gastos** | Idea aplazada | Un solo lugar con los frameworks en uso, las cuentas de pago activas y su costo. | Idea; sin construir |
| **Alcance «Proyectos»** | Contrato, sin generador | El mismo recorrido para los repositorios externos (objetivo 2), con vista conjunta de todos. El generador dice que falta. | Falta |

**No cuentan:** 13 «páginas demo» de la plantilla Shadcn en el menú (workspaces, product, users, kanban, chat, ai-chat, 4 formularios, react-query, icons, pro). No son dashboards del proyecto.

## Dónde se verificó

- Lista, fases y clases: `1-gemini/visual/dashboard/src/lib/aiEngConstants.ts` y `2-contrato/datos-ejemplo/dashboard/ai-engineering/indice.ejemplo.json`.
- Preguntas, indicadores y bloques: los `*.ejemplo.json` de esa misma carpeta y el contrato `2-contrato/dashboard.md`.
- Datos reales y generadores: `3-claude/memoria/dashboard.py`, `agentops.py`, `buenas_practicas.py`, `panel_agentes.py`, `archivador.py` y `paneles_proyecto.py`; archivos en `3-claude/memoria/feed/dashboard/` (Git los ignora).
