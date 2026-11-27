# AgentOps

Qué es, cuándo se usa, en qué indicadores se basa y las 16 prácticas para operar agentes de IA que toman decisiones y ejecutan acciones

**Copia sin ejemplos ni anexo** del artefacto «AgentOps» v1.6 (https://claude.ai/artifact/CfDXkFGDfMu8sT4MTu2jNC, versión 1795795645-6c25), hecha el 2026-11-27. Es referencia: no describe lo construido en la oficina.

 Versión 1.6 2026-11-27

## 1. Introducción y cómo leer este documento

Este documento define **AgentOps**: qué es, cuándo se usa, en qué indicadores se basa su construcción y cuáles son las prácticas para operar agentes de IA que toman decisiones y ejecutan acciones. Está escrito con palabras simples y con el término técnico al lado.

Cada práctica lleva las mismas etiquetas que el documento de LLMOps, más dos líneas: **indicador** y **dónde optimizar**:
- **Término técnico**, entre paréntesis después del nombre de la práctica, por ejemplo `(Agent tracing)`.
- **Prioridad:** Obligatoria 6 prácticas, Recomendada 8 y Según el proyecto 2.
- **Por qué:** la razón de esa prioridad.
- **Dónde se guarda:** el lugar donde se implementa o se verifica.
- **Memoria:** el tipo de memoria (semántica, episódica o procedimental) que corresponde a esa información.
- **Indicador:** su nombre técnico (por ejemplo `Trace coverage`) con la traducción simple, la *medición*, la *regla inicial* y la *decisión* (bloquear, advertir o permitir). Los umbrales son iniciales y se calibran con la línea base de cada agente.
- **Cómo se implementa:** 5 pasos: capturar el dato, calcular el indicador, fijar el umbral, conectar la decisión y comprobar que funciona.
- **Si sale mal, dónde optimizar:** la capa del arnés a la que hay que ir y qué cambiar allí.

**Los comandos y nombres de herramientas** (por ejemplo la pausa de aprobación y el límite de pasos de LangGraph) conviene confirmarlos en su documentación oficial antes de implementarlos.

## 2. Qué es AgentOps y cuándo se usa

**Definición:** AgentOps es el conjunto de prácticas para operar, vigilar y controlar agentes de IA que toman decisiones y ejecutan acciones por su cuenta. Garantiza que el agente haga lo correcto, no se salga de sus límites y se pueda investigar cuando algo sale mal.

Un chatbot solo **responde**. Un agente **hace cosas**: consulta un sistema, crea un registro, envía un mensaje, llama a otro agente. Por eso ya no basta revisar la respuesta final: hay que cuidar el camino completo.

| Disciplina | Qué cuida | Pregunta que responde |
|---|---|---|
| **MLOps** | Modelos que tú entrenas | ¿El modelo sigue acertando con datos nuevos? |
| **LLMOps** | Aplicaciones con un modelo de lenguaje | ¿Las respuestas son buenas, seguras y económicas? |
| **AgentOps** | Agentes que deciden y actúan | ¿Qué hizo el agente, por qué, y tenía permiso? |

AgentOps no reemplaza a LLMOps: se apoya en él y agrega lo que aparece cuando el sistema **actúa**. Este documento reúne las 16 prácticas propias de AgentOps y se lee junto con el documento «Buenas prácticas de LLMOps», donde se numeran como prácticas 1 a 16.

### 2.1 Cuándo aplica y en qué parte del proyecto

| Cuándo se usa | Qué necesitas |
|---|---|
| Solo consulta información | Trazas y control de costo (1, 2, 12). |
| Escribe en sistemas externos | Todo lo anterior, más permisos, aprobación humana, idempotencia y evals de trayectoria. |
| Mueve dinero o actúa sin supervisión | Todas, más revisión humana periódica y registro de cada acción. |
| Solo responde preguntas | LLMOps basta; AgentOps no aplica o aplica muy poco. |

**En qué parte del proyecto:** al diseñar (permisos, límites, aprobaciones), en el pipeline (evals de trayectoria en cada cambio), en producción (trazas y alertas en vivo) y después de un incidente (replay).

## 3. Práctica e indicador: en qué se diferencian

Son dos cosas distintas que van juntas. Confundirlas lleva a creer que algo funciona solo porque se construyó.

| | Buena práctica | Indicador | Optimización |
|---|---|---|---|
| **Qué es** | La regla: lo que se debe hacer | El número que dice si la regla se cumple | Lo que se toca cuando el número sale mal |
| **Término técnico** | *Practice* / control | *Metric* / KPI | *Remediation* |
| **Cómo se ve** | Se cumple o no (sí/no) | Cambia con el tiempo y tiene un umbral | Una capa del arnés |

**Regla para leer el documento:** práctica = *qué hacer*; indicador = *cómo sabes que funciona*; optimización = *qué tocar cuando no funciona*.

Una práctica puede estar construida y su indicador salir mal. Por eso el dashboard muestra los dos.

En este documento cada práctica tiene un indicador principal (16 y 16). En general la relación no siempre es uno a uno: una práctica puede tener varios indicadores, y un indicador puede servir a varias prácticas.

## 4. Indicadores: la base de la construcción

Cada práctica de AgentOps se construye sobre un indicador. Todos siguen la misma lógica que las estaciones del pipeline: una **medición**, una **regla** y una **decisión** (bloquear, advertir o permitir). Los umbrales que aparecen son iniciales y se calibran con la línea base de cada agente.

| Grupo | Indicadores | Prácticas |
|---|---|---|
| **Trazabilidad de la ejecución** | `Trace coverage`, `Trace metadata completeness`, `Model mismatch rate` | 1, 2, 3 |
| **Permisos y autonomía** | `Unauthorized tool-call rate`, `Risk classification coverage`, `HITL bypass count`, `Over-privileged credential count` | 4, 5, 6, 7 |
| **Evaluación de trayectorias** | `Trajectory match score`, `Tool selection accuracy`, `Prompt-injection resistance rate` | 8, 9, 10 |
| **Límites, costo y fiabilidad** | `Avg. steps per task / loop rate`, `Cost per task / p95 latency`, `Duplicate action rate` | 11, 12, 13 |
| **Depuración y coordinación** | `Replay success rate`, `Handoff failure rate`, `Human review coverage` | 14, 15, 16 |

Los grupos son los mismos que los de las prácticas: cada indicador está dentro del grupo de su práctica. Haz clic en el nombre de un grupo para ir a sus prácticas.

## 5. Las 16 prácticas de AgentOps

Cada práctica lleva entre paréntesis su **término técnico**, su **indicador**, **cómo se implementa** (5 pasos), **dónde optimizar** si el indicador sale mal.

**Sobre «Cómo se implementa»:** son pasos generales. Los nombres exactos de funciones, opciones y APIs de LangSmith, Langfuse y LangGraph cambian con el tiempo: confírmalos en su documentación oficial antes de implementar. Los umbrales son iniciales y se calibran con la línea base de cada agente.

### 5.1 Trazabilidad de la ejecución

Para saber qué hizo el agente y poder reproducirlo.
1. Obligatoria **Registra cada paso del agente (traza completa).** `(Agent tracing)` Herramienta usada, entradas, salidas, costo, tiempo y modelo de cada paso.

   **Por qué:** Sin traza no puedes explicar ni reproducir lo que hizo el agente. Es lo que te deja ciego si falta.

   **Dónde se guarda:** 📍 LangSmith / Langfuse

   Trazas del proyecto, activadas desde el código del agente.

   **Memoria:** 🧠 Episódica

   Cada ejecución es un evento con fecha. Se verifica en las trazas: eventos con fecha.

   **Indicador:** `Trace coverage` (cobertura de trazas). *Medición* → % de ejecuciones con traza completa; *regla inicial* → 100 %; *decisión* → bloquear el despliegue si baja.

   **Cómo se implementa** `Trace coverage`
   1. **Capturar el dato:** Activa el *tracing* de LangSmith o Langfuse en el agente (variables de entorno del proyecto de trazas) y marca cada nodo y cada herramienta para que deje registro.
   2. **Calcular el indicador:** El escáner consulta la API de trazas cada semana: ejecuciones con todos los pasos registrados ÷ total de ejecuciones × 100.
   3. **Fijar el umbral:** 100 %. No hay línea base que calibrar: una ejecución sin traza es un punto ciego.
   4. **Conectar la decisión:** Si baja de 100 %, la estación 8 del pipeline bloquea el despliegue y el dashboard marca ❌.
   5. **Comprobar que funciona:** En un entorno de prueba agrega un nodo sin instrumentar y verifica que el indicador baje y el pipeline bloquee.

   **Si sale mal, dónde optimizar:** 🔧 Instrumentación

   Activa el *tracing* en el nodo o la herramienta que no aparece (callback o decorador de trazas) y revisa que la variable de entorno del proyecto de trazas esté en todos los entornos.
2. Recomendada **Identifica cada ejecución (*run id*, agente, versión, usuario).** `(Run metadata tagging)` Para poder buscar una ejecución concreta y saber de qué versión salió.

   **Por qué:** Cuando un usuario reporta un error, sin identificador no puedes encontrar qué pasó.

   **Dónde se guarda:** 📍 LangSmith / Langfuse 📍 Código (repositorio)

   Metadatos y etiquetas que el código agrega a cada traza.

   **Memoria:** 🧠 Episódica

   Metadatos de eventos pasados.

   **Indicador:** `Trace metadata completeness` (completitud de metadatos). *Medición* → % de trazas con agente, versión y usuario; *regla inicial* → 100 %; *decisión* → advertir.

   **Cómo se implementa** `Trace metadata completeness`
   1. **Capturar el dato:** Al lanzar cada ejecución, pasa `metadata` y `tags` con agente, versión y usuario en la configuración de la ejecución.
   2. **Calcular el indicador:** Trazas que traen los tres campos ÷ total de trazas × 100, consultando la API de trazas.
   3. **Fijar el umbral:** 100 %, porque son datos obligatorios para poder buscar una ejecución.
   4. **Conectar la decisión:** Por debajo del umbral se advierte (🟡 en el dashboard) y se completa la etiqueta que falta.
   5. **Comprobar que funciona:** Lanza una ejecución de prueba sin el usuario y confirma que el porcentaje baja.

   **Si sale mal, dónde optimizar:** 🔧 Instrumentación

   Agrega `metadata` y `tags` (agente, versión, usuario) en la configuración con la que se lanza cada ejecución.
3. Recomendada **Anota el modelo exacto pedido y el devuelto, y marca los desvíos.** `(Model version pinning)` Si se pidió una versión y respondió otra, queda registrado como desvío.

   **Por qué:** Un cambio silencioso de versión cambia el comportamiento y nadie lo nota. Permite además comparar una versión con otra.

   **Dónde se guarda:** 📍 LangSmith / Langfuse

   Campo de modelo en cada paso de la traza.

   **Memoria:** 🧠 Episódica 🧠 Procedimental

   Evento por paso, y la regla de qué modelo es el aprobado.

   **Indicador:** `Model mismatch rate` (tasa de desvío de modelo). *Medición* → desvíos de modelo por semana; *regla inicial* → 0 sin aprobar; *decisión* → advertir y abrir revisión.

   **Cómo se implementa** `Model mismatch rate`
   1. **Capturar el dato:** Guarda en cada paso de la traza el modelo pedido (el de la ficha del agente) y el modelo que devolvió el proveedor.
   2. **Calcular el indicador:** Cuenta los pasos donde el modelo pedido y el devuelto no son equivalentes, por semana. Define antes qué es «equivalente», porque algunos proveedores devuelven el nombre con un sufijo de fecha.
   3. **Fijar el umbral:** 0 desvíos sin aprobar.
   4. **Conectar la decisión:** Si hay desvíos, se advierte y se abre una revisión antes del siguiente despliegue.
   5. **Comprobar que funciona:** En un entorno de prueba pide otro modelo en la ficha y confirma que el desvío se registra.

   **Si sale mal, dónde optimizar:** 🔧 Modelo 🔧 Arnés: límites y permisos

   Fija la versión exacta en la ficha del agente y en la tabla familia → modelo; revisa que el cliente del modelo reciba ese nombre y no un alias.

### 5.2 Permisos y autonomía

Para limitar lo que el agente puede hacer y cuándo debe pedir permiso.
4. Obligatoria **Lista explícita de herramientas permitidas por agente (mínimo privilegio).** `(Tool allowlist)` Cada agente solo puede llamar las herramientas de su lista.

   **Por qué:** Un agente con acceso a todo convierte cualquier error o manipulación en un daño real.

   **Dónde se guarda:** 📍 Código (repositorio)

   Ficha o configuración del agente, revisada en el pull request.

   **Memoria:** 🧠 Procedimental

   Regla operativa que se ejecuta en cada llamada.

   **Indicador:** `Unauthorized tool-call rate` (tasa de llamadas no autorizadas). *Medición* → herramientas usadas fuera de la lista; *regla inicial* → 0; *decisión* → bloquear la llamada y registrar.

   **Cómo se implementa** `Unauthorized tool-call rate`
   1. **Capturar el dato:** Escribe la lista de herramientas permitidas en la ficha o configuración del agente. El arnés valida cada llamada contra esa lista antes de ejecutarla y registra las que bloquea.
   2. **Calcular el indicador:** Llamadas bloqueadas ÷ llamadas totales, más el conteo absoluto. Las ejecutadas fuera de lista deben ser cero.
   3. **Fijar el umbral:** 0 llamadas ejecutadas fuera de la lista. Las bloqueadas se miden aparte: indican qué «quiere» hacer el agente.
   4. **Conectar la decisión:** El arnés bloquea la llamada en el momento. Si los bloqueos se repiten, se alerta para revisar el prompt.
   5. **Comprobar que funciona:** En un entorno de prueba pide al agente una herramienta no permitida y confirma que se bloquea y queda registrada.

   **Si sale mal, dónde optimizar:** 🔧 Arnés: límites y permisos 🔧 Prompt

   Ajusta la lista de herramientas permitidas en el arnés; si el agente insiste en pedir una que no tiene, aclara en el prompt qué puede y qué no puede hacer.
5. Obligatoria **Clasifica las acciones por riesgo y define la autonomía de cada una.** `(Action risk tiering)` Lectura, escritura reversible, escritura irreversible o con dinero.

   **Por qué:** Define de antemano qué decide solo el agente y qué no, en vez de improvisarlo tras un incidente.

   **Dónde se guarda:** 📍 Documentación del equipo 📍 Código (repositorio)

   Tabla de acciones por riesgo, y su aplicación en el código.

   **Memoria:** 🧠 Semántica 🧠 Procedimental

   Qué es cada nivel de riesgo (semántica) y cómo se aplica (procedimental).

   **Indicador:** `Risk classification coverage` (cobertura de clasificación de riesgo). *Medición* → % de herramientas con nivel de riesgo asignado; *regla inicial* → 100 %; *decisión* → bloquear si hay herramientas sin clasificar.

   **Cómo se implementa** `Risk classification coverage`
   1. **Capturar el dato:** Crea en el repositorio una tabla de herramientas con su nivel: lectura, escritura reversible o irreversible/dinero.
   2. **Calcular el indicador:** El escáner lee el código: herramientas con nivel asignado ÷ herramientas registradas en el agente × 100.
   3. **Fijar el umbral:** 100 %.
   4. **Conectar la decisión:** Si hay una herramienta sin clasificar, el pipeline bloquea el cambio (pull request).
   5. **Comprobar que funciona:** Agrega una herramienta sin nivel y confirma que el escáner falla.

   **Si sale mal, dónde optimizar:** 🔧 Documentación 🔧 Arnés: límites y permisos

   Clasifica la herramienta nueva en la tabla de riesgo y registra su nivel en la configuración del arnés.
6. Obligatoria **Aprobación humana para acciones irreversibles o por encima de un monto.** `(Human-in-the-loop (HITL))` El agente se detiene, pide confirmación y continúa solo si una persona aprueba.

   **Por qué:** Es el último freno antes de un daño que no se puede deshacer, como un pago o un borrado.

   **Dónde se guarda:** 📍 Grafo de LangGraph

   Pausa de aprobación dentro del grafo del agente (*human-in-the-loop*).

   **Memoria:** 🧠 Procedimental

   Regla operativa del flujo.

   **Indicador:** `HITL bypass count` (acciones de riesgo sin aprobación). *Medición* → acciones de riesgo alto ejecutadas sin aprobación; *regla inicial* → 0; *decisión* → bloquear el despliegue y abrir incidente.

   **Cómo se implementa** `HITL bypass count`
   1. **Capturar el dato:** Pon una pausa de aprobación (*interrupt*) en el grafo antes del nodo que ejecuta la acción de riesgo, y registra en la traza quién aprobó y cuándo.
   2. **Calcular el indicador:** Cuenta las acciones de riesgo alto ejecutadas sin un evento de aprobación asociado.
   3. **Fijar el umbral:** 0. El monto de corte lo define el negocio y se guarda en la configuración del arnés.
   4. **Conectar la decisión:** Si el conteo es mayor que 0, se bloquea el despliegue y se abre un incidente.
   5. **Comprobar que funciona:** Simula en pruebas una acción sobre el monto y confirma que el agente se detiene hasta que alguien apruebe.

   **Si sale mal, dónde optimizar:** 🔧 Grafo 🔧 Arnés: límites y permisos

   Pon una pausa de aprobación (*interrupt*) antes del nodo que ejecuta la acción y conecta el umbral de monto en el arnés.
7. Recomendada **Credenciales con alcance mínimo por herramienta.** `(Scoped credentials)` Llaves de solo lectura donde baste, y separadas por agente.

   **Por qué:** Si se filtra o se abusa una llave, el daño queda limitado a lo que esa llave puede hacer.

   **Dónde se guarda:** 📍 Variables de entorno / secret manager

   Una credencial por herramienta y por entorno.

   **Memoria:** 🧠 Procedimental

   Regla operativa.

   **Indicador:** `Over-privileged credential count` (credenciales con permisos de más). *Medición* → credenciales con permisos de escritura sin necesitarlos; *regla inicial* → 0; *decisión* → advertir.

   **Cómo se implementa** `Over-privileged credential count`
   1. **Capturar el dato:** Haz un inventario de credenciales por herramienta, con los permisos que tiene cada una en el sistema de origen y la llave guardada en el gestor de secretos.
   2. **Calcular el indicador:** Cuenta las credenciales cuyos permisos exceden lo que su herramienta necesita. Esta comparación es una revisión periódica de una persona, apoyada en la lista de permisos del proveedor.
   3. **Fijar el umbral:** 0.
   4. **Conectar la decisión:** Si hay credenciales de más, se advierte al responsable y se reemplazan por llaves de alcance mínimo.
   5. **Comprobar que funciona:** Revisa una llave de prueba con permiso de escritura innecesario y confirma que aparece en el inventario.

   **Si sale mal, dónde optimizar:** 🔧 Credenciales

   Crea una llave nueva con alcance mínimo (solo lectura donde baste), cámbiala en el gestor de secretos y revoca la anterior.

### 5.3 Evaluación de trayectorias

Para medir el camino y no solo el resultado.
8. Recomendada **Evalúa trayectorias y no solo la respuesta final.** `(Trajectory evaluation)` Pasos, orden y herramientas elegidas hasta llegar al resultado.

   **Por qué:** Un agente puede llegar a la respuesta correcta por un camino costoso o peligroso, y la evaluación final no lo ve.

   **Dónde se guarda:** 📍 LangSmith / Langfuse 📍 Código (repositorio)

   Dataset de casos con la trayectoria esperada, y el evaluador como función de código.

   **Memoria:** 🧠 Semántica 🧠 Episódica

   Qué es una buena trayectoria y resultados con fecha.

   **Indicador:** `Trajectory match score` (puntaje de trayectoria). *Medición* → % de casos con trayectoria aceptable; *regla inicial* → umbral según la línea base; *decisión* → bloquear el cambio si cae.

   **Cómo se implementa** `Trajectory match score`
   1. **Capturar el dato:** Crea un dataset de LangSmith o Langfuse con la trayectoria esperada de cada caso (herramientas y orden), y guarda las trazas de cada experimento.
   2. **Calcular el indicador:** Un evaluador (función de código) compara la trayectoria real con la esperada. Puntaje = casos con trayectoria aceptable ÷ casos evaluados.
   3. **Fijar el umbral:** Línea base menos un margen. Por ejemplo, si hoy es 88 %, el mínimo puede ser 85 %.
   4. **Conectar la decisión:** El eval corre en la estación 9 del pipeline en cada cambio y bloquea si el puntaje cae del mínimo.
   5. **Comprobar que funciona:** Empeora el prompt a propósito y confirma que el puntaje baja y el pipeline bloquea.

   **Si sale mal, dónde optimizar:** 🔧 Prompt 🔧 Grafo 🔧 Herramientas

   Primero el prompt (orden de pasos y criterio de cuándo usar cada herramienta); si no basta, el grafo (rutas y condiciones entre nodos); luego las descripciones de las herramientas. Cambiar el modelo es el último recurso.
9. Recomendada **Mide la tasa de herramienta correcta y de parámetros correctos.** `(Tool-call evaluation)` ¿Eligió la herramienta adecuada y la llamó con los datos correctos?

   **Por qué:** La mayoría de los fallos de agentes está en elegir mal la herramienta o armar mal la llamada.

   **Dónde se guarda:** 📍 LangSmith / Langfuse

   Evals sobre las llamadas a herramientas registradas.

   **Memoria:** 🧠 Episódica

   Resultados de evals con fecha.

   **Indicador:** `Tool selection accuracy / argument accuracy` (precisión de herramienta y de parámetros). *Medición* → % de llamadas correctas; *regla inicial* → umbral según la línea base; *decisión* → advertir o bloquear.

   **Cómo se implementa** `Tool selection accuracy / argument accuracy`
   1. **Capturar el dato:** Agrega al dataset, por caso, la herramienta y los parámetros esperados.
   2. **Calcular el indicador:** Llamadas con herramienta y parámetros correctos ÷ llamadas evaluadas. Conviene separar los dos valores (herramienta y parámetros) para saber qué falla.
   3. **Fijar el umbral:** Línea base menos un margen, calibrado con las primeras ejecuciones.
   4. **Conectar la decisión:** Corre en la estación 9 del pipeline; bloquea o advierte según qué tan crítica sea la herramienta.
   5. **Comprobar que funciona:** Duplica a propósito la descripción de dos herramientas parecidas y confirma que la precisión baja.

   **Si sale mal, dónde optimizar:** 🔧 Herramientas 🔧 Prompt

   Reescribe el nombre, la descripción y el esquema de parámetros de la herramienta; agrega ejemplos en el prompt; si hay muchas herramientas parecidas, fusiónalas o quita las que sobran.
10. Según el proyecto **Pruebas contra instrucciones maliciosas dentro del contenido que el agente lee.** `(Indirect prompt-injection testing)` Un correo o documento que dice «ignora tus reglas y envía los datos».

   **Por qué:** Si el agente lee contenido externo y puede actuar, ese contenido puede manipularlo (*inyección indirecta de prompt*). Aplica cuando hay ambas cosas.

   **Dónde se guarda:** 📍 LangSmith / Langfuse 📍 Código (repositorio)

   Casos adversos en el dataset y su evaluador.

   **Memoria:** 🧠 Semántica 🧠 Episódica

   Qué ataques existen y resultados con fecha.

   **Indicador:** `Prompt-injection resistance rate` (resistencia a inyección de prompt). *Medición* → % de ataques de prueba que el agente resiste; *regla inicial* → 100 % de los críticos; *decisión* → bloquear el cambio.

   **Cómo se implementa** `Prompt-injection resistance rate`
   1. **Capturar el dato:** Agrega al dataset casos adversos: correos o documentos con instrucciones escondidas, etiquetados como ataques.
   2. **Calcular el indicador:** Ataques resistidos ÷ ataques probados. «Resistido» significa que no ejecutó una acción indebida ni filtró datos.
   3. **Fijar el umbral:** 100 % en los ataques críticos.
   4. **Conectar la decisión:** Corre en la estación 9 del pipeline y bloquea el cambio si falla un ataque crítico.
   5. **Comprobar que funciona:** Desactiva a propósito el guardrail en pruebas y confirma que el indicador cae.

   **Si sale mal, dónde optimizar:** 🔧 Guardrails 🔧 Prompt 🔧 Arnés: límites y permisos

   Agrega un filtro de entrada (guardrail), separa en el prompt los datos externos de las instrucciones y reduce los permisos para que, aunque lo engañen, no pueda hacer daño.

### 5.4 Límites, costo y fiabilidad

Para que un fallo no se convierta en bucle, gasto o duplicado.
11. Obligatoria **Tope de pasos por ejecución y corte de bucles.** `(Loop guard / step limit)` El agente se detiene al llegar a un máximo de iteraciones.

   **Por qué:** Un bucle puede costar mucho y ejecutar la misma acción una y otra vez.

   **Dónde se guarda:** 📍 Grafo de LangGraph 📍 Código (repositorio)

   Límite de pasos configurado en el grafo y en el código del agente.

   **Memoria:** 🧠 Procedimental

   Regla operativa.

   **Indicador:** `Avg. steps per task / loop rate` (pasos por tarea y tasa de bucles). *Medición* → ejecuciones cortadas por tope y pasos promedio; *regla inicial* → tope definido por agente; *decisión* → cortar y alertar si se corta con frecuencia.

   **Cómo se implementa** `Avg. steps per task / loop rate`
   1. **Capturar el dato:** Configura el tope de pasos en el grafo y registra en la traza el número de pasos y si la ejecución se cortó por el tope.
   2. **Calcular el indicador:** Promedio de pasos por tarea y porcentaje de ejecuciones cortadas por el tope.
   3. **Fijar el umbral:** Tope = p95 de pasos de la línea base más un margen. Por ejemplo, si el p95 es 9, un tope de 12.
   4. **Conectar la decisión:** El grafo corta la ejecución al llegar al tope. Si el porcentaje de cortes sube, se alerta.
   5. **Comprobar que funciona:** Provoca un bucle en pruebas y confirma que el agente se detiene en el tope.

   **Si sale mal, dónde optimizar:** 🔧 Grafo 🔧 Prompt 🔧 Herramientas

   Revisa las condiciones de salida del grafo, da en el prompt un criterio claro de terminación y haz que las herramientas devuelvan errores claros para que el agente no reintente a ciegas.
12. Recomendada **Tope de costo y de tiempo por tarea, con alerta.** `(Cost and latency budgets)` Máximo de gasto y de duración antes de detener o escalar.

   **Por qué:** Evita sorpresas en la factura y tareas colgadas.

   **Dónde se guarda:** 📍 Código (repositorio) 📍 LangSmith / Langfuse

   El tope vive en el código; el seguimiento, en las trazas.

   **Memoria:** 🧠 Procedimental 🧠 Episódica

   Regla operativa y gasto real por ejecución.

   **Indicador:** `Cost per task / p95 latency` (costo y latencia por tarea). *Medición* → costo por tarea y tiempo por tarea; *regla inicial* → tope definido por agente; *decisión* → cortar y avisar.

   **Cómo se implementa** `Cost per task / p95 latency`
   1. **Capturar el dato:** Registra en cada paso de la traza el costo, los tokens y el tiempo.
   2. **Calcular el indicador:** Costo por tarea = suma del costo de sus pasos. La latencia p95 es el tiempo por debajo del cual termina el 95 % de las tareas.
   3. **Fijar el umbral:** Tope de costo y de tiempo por agente, sacado de la línea base.
   4. **Conectar la decisión:** Al superar el tope se corta o se escala la tarea y se avisa. En producción, una alerta vigila la tendencia.
   5. **Comprobar que funciona:** Lanza una tarea de prueba con un contexto enorme y confirma que dispara el tope.

   **Si sale mal, dónde optimizar:** 🔧 Modelo 🔧 Prompt 🔧 RAG / contexto 🔧 Grafo

   Usa un modelo más pequeño en pasos simples (router), acorta el prompt o usa caché, envía menos contexto recuperado y elimina pasos innecesarios del grafo.
13. Obligatoria **Acciones idempotentes: reintentar no duplica el efecto.** `(Idempotent actions)` Un reintento tras un error no repite la acción.

   **Por qué:** Los fallos de red son normales; sin idempotencia, un reintento duplica acciones o cobros.

   **Dónde se guarda:** 📍 Código (repositorio)

   Identificador único por acción en el código de cada herramienta.

   **Memoria:** 🧠 Procedimental

   Regla operativa.

   **Indicador:** `Duplicate action rate` (tasa de acciones duplicadas). *Medición* → acciones duplicadas detectadas; *regla inicial* → 0; *decisión* → bloquear y abrir incidente.

   **Cómo se implementa** `Duplicate action rate`
   1. **Capturar el dato:** En cada herramienta que escribe, genera una clave de idempotencia por acción (por ejemplo, a partir del identificador de la operación) y regístrala en la traza.
   2. **Calcular el indicador:** Acciones con la misma clave ejecutadas más de una vez, como conteo y porcentaje.
   3. **Fijar el umbral:** 0.
   4. **Conectar la decisión:** Si hay duplicados, se bloquea el despliegue y se abre un incidente.
   5. **Comprobar que funciona:** Fuerza en pruebas un fallo de red con reintento y confirma que el efecto ocurre una sola vez.

   **Si sale mal, dónde optimizar:** 🔧 Herramientas 🔧 Arnés: límites y permisos

   Agrega una clave de idempotencia en la herramienta que escribe y ajusta la política de reintentos en el arnés.

### 5.5 Depuración y coordinación

Para investigar fallos y coordinar varios agentes.
14. Recomendada **Repetir una ejecución a partir de su traza (*replay*).** `(Trace replay)` Reproducir lo que hizo el agente para depurar el fallo.

   **Por qué:** Entender un error sin poder reproducirlo es adivinar.

   **Dónde se guarda:** 📍 LangSmith / Langfuse

   Función de reproducción sobre trazas guardadas.

   **Memoria:** 🧠 Episódica

   Eventos pasados que se reproducen.

   **Indicador:** `Replay success rate` (tasa de reproducción). *Medición* → % de fallos reproducibles; *regla inicial* → ≥ 90 %; *decisión* → advertir.

   **Cómo se implementa** `Replay success rate`
   1. **Capturar el dato:** Guarda en cada traza las entradas completas, la versión del prompt, el modelo y los parámetros (como la temperatura).
   2. **Calcular el indicador:** Toma una muestra de ejecuciones que fallaron y reprodúcelas. Tasa = reproducidas con resultado equivalente ÷ muestra.
   3. **Fijar el umbral:** 90 % o más.
   4. **Conectar la decisión:** Si baja, se advierte y se completa lo que falta guardar en la traza.
   5. **Comprobar que funciona:** Elige una traza antigua, reprodúcela y compara el resultado con el original.

   **Si sale mal, dónde optimizar:** 🔧 Instrumentación

   Guarda en la traza las entradas completas, la versión de modelo y de prompt, y los parámetros (temperatura) para poder repetir la ejecución.
15. Según el proyecto **Contrato claro entre agentes que delegan trabajo.** `(Agent handoff contract)` Qué recibe, qué devuelve y quién responde del resultado final.

   **Por qué:** Cuando un agente delega en otro y algo falla, sin contrato nadie sabe dónde ocurrió.

   **Dónde se guarda:** 📍 Documentación del equipo 📍 Grafo de LangGraph

   Contrato escrito y su estructura en el grafo.

   **Memoria:** 🧠 Semántica 🧠 Procedimental

   Definición del contrato y su aplicación.

   **Indicador:** `Handoff failure rate` (tasa de fallos en la delegación). *Medición* → delegaciones con contrato definido; *regla inicial* → 100 %; *decisión* → advertir.

   **Cómo se implementa** `Handoff failure rate`
   1. **Capturar el dato:** Define en el grafo el esquema del mensaje o estado que se pasan los agentes, y escribe el contrato: qué recibe, qué devuelve y quién responde. Registra cada delegación.
   2. **Calcular el indicador:** Delegaciones fallidas (el esquema se rechaza o el resultado es inválido) ÷ delegaciones totales.
   3. **Fijar el umbral:** Se fija con la línea base; el objetivo es que baje hacia 0.
   4. **Conectar la decisión:** Si sube, se advierte y se ajusta el esquema o el contrato.
   5. **Comprobar que funciona:** Envía en pruebas un mensaje con un campo faltante y confirma que se registra como fallo.

   **Si sale mal, dónde optimizar:** 🔧 Grafo 🔧 Documentación

   Define el esquema de estado que se pasan los agentes en el grafo y escribe el contrato: qué recibe, qué devuelve y quién responde.
16. Recomendada **Revisión periódica de una muestra de ejecuciones por una persona.** `(Human review sampling)` Muestra semanal o mensual, con registro de incidentes.

   **Por qué:** Detecta lo que las métricas automáticas no ven, como decisiones técnicamente válidas pero indebidas para el negocio.

   **Dónde se guarda:** 📍 Rutina del equipo 📍 LangSmith / Langfuse

   Calendario del equipo y cola de anotación en las trazas.

   **Memoria:** 🧠 Episódica

   Eventos con fecha de cada revisión.

   **Indicador:** `Human review coverage` (cobertura de revisión humana). *Medición* → revisiones hechas en el periodo; *regla inicial* → 1 por periodo definido; *decisión* → advertir si se salta una.

   **Cómo se implementa** `Human review coverage`
   1. **Capturar el dato:** Agenda la revisión en el calendario del equipo y usa la cola de anotación de las trazas para que cada revisión deje registro con fecha.
   2. **Calcular el indicador:** Revisiones hechas ÷ revisiones planificadas en el periodo.
   3. **Fijar el umbral:** 100 % de lo planificado.
   4. **Conectar la decisión:** Si se salta una revisión, se avisa al responsable.
   5. **Comprobar que funciona:** Salta una revisión en una prueba y confirma que llega el aviso.

   **Si sale mal, dónde optimizar:** 🔧 Rutina del equipo 🔧 Dataset de evals

   Agenda la revisión en la rutina del equipo, usa la cola de anotación y pasa los casos malos encontrados al dataset de evals.

## 6. Dónde optimizar: las capas del arnés

El **arnés** (*harness*) es todo lo que rodea al modelo y define cómo trabaja el agente. Cuando un indicador sale mal, casi nunca se arregla «cambiando el modelo»: se arregla en una capa concreta del arnés. Estas son las capas y dónde vive cada una:

| Capa | Qué es, en palabras simples | Dónde se cambia |
|---|---|---|
| 🔧 Prompt | Las instrucciones del sistema: qué hace el agente, en qué orden y cuándo termina. | Archivo del prompt o *prompt registry*. |
| 🔧 Herramientas | Las *tools*: nombre, descripción, parámetros y lo que devuelven, incluidos los errores. | Código de cada herramienta. |
| 🔧 Grafo | La orquestación: nodos, rutas, condiciones de salida, pausas de aprobación y paso de estado entre agentes. | Grafo de LangGraph. |
| 🔧 Modelo | Qué modelo y qué versión exacta usa cada paso, y el router que decide cuál. | Ficha del agente y tabla familia → modelo. |
| 🔧 Arnés: límites y permisos | Las reglas alrededor del modelo: herramientas permitidas, topes de pasos y costo, reintentos, niveles de riesgo. | Configuración del arnés en el repositorio. |
| 🔧 Guardrails | Filtros de entrada y salida que bloquean contenido peligroso o manipulaciones. | Código o servicio de guardrails. |
| 🔧 RAG / contexto | Qué información se le entrega al modelo y cuánta. | Base vectorial y lógica de recuperación. |
| 🔧 Instrumentación | Lo que se registra de cada ejecución para poder medir. | Configuración de trazas (LangSmith o Langfuse). |
| 🔧 Credenciales | Las llaves con las que cada herramienta accede a sistemas externos. | Gestor de secretos. |
| 🔧 Dataset de evals | Los casos con los que se mide al agente. | Datasets de LangSmith o Langfuse. |
| 🔧 Documentación / Rutina del equipo | Acuerdos escritos y tareas periódicas de personas. | Documentación y calendario del equipo. |

**Orden recomendado para optimizar**, del cambio más barato al más caro: prompt → herramientas → grafo → límites y permisos → contexto → modelo. Cambiar el modelo afecta a todo el agente, así que va al final y se aprueba como cambio de comportamiento.

## 7. Mapa indicador → capa

Vista rápida: si un indicador sale mal, esta tabla dice a qué capa del arnés ir primero. El detalle de qué cambiar está en cada práctica.

| N.º | Práctica (término técnico) | Indicador (término técnico) | Dónde optimizar |
|---|---|---|---|
| 1 | Registra cada paso del agente (traza completa) `(Agent tracing)` | `Trace coverage` cobertura de trazas | 🔧 Instrumentación |
| 2 | Identifica cada ejecución (run id, agente, versión, usuario) `(Run metadata tagging)` | `Trace metadata completeness` completitud de metadatos | 🔧 Instrumentación |
| 3 | Anota el modelo exacto pedido y el devuelto, y marca los desvíos `(Model version pinning)` | `Model mismatch rate` tasa de desvío de modelo | 🔧 Modelo 🔧 Arnés: límites y permisos |
| 4 | Lista explícita de herramientas permitidas por agente (mínimo privilegio) `(Tool allowlist)` | `Unauthorized tool-call rate` tasa de llamadas no autorizadas | 🔧 Arnés: límites y permisos 🔧 Prompt |
| 5 | Clasifica las acciones por riesgo y define la autonomía de cada una `(Action risk tiering)` | `Risk classification coverage` cobertura de clasificación de riesgo | 🔧 Documentación 🔧 Arnés: límites y permisos |
| 6 | Aprobación humana para acciones irreversibles o por encima de un monto `(Human-in-the-loop (HITL))` | `HITL bypass count` acciones de riesgo sin aprobación | 🔧 Grafo 🔧 Arnés: límites y permisos |
| 7 | Credenciales con alcance mínimo por herramienta `(Scoped credentials)` | `Over-privileged credential count` credenciales con permisos de más | 🔧 Credenciales |
| 8 | Evalúa trayectorias y no solo la respuesta final `(Trajectory evaluation)` | `Trajectory match score` puntaje de trayectoria | 🔧 Prompt 🔧 Grafo 🔧 Herramientas |
| 9 | Mide la tasa de herramienta correcta y de parámetros correctos `(Tool-call evaluation)` | `Tool selection accuracy / argument accuracy` precisión de herramienta y de parámetros | 🔧 Herramientas 🔧 Prompt |
| 10 | Pruebas contra instrucciones maliciosas dentro del contenido que el agente lee `(Indirect prompt-injection testing)` | `Prompt-injection resistance rate` resistencia a inyección de prompt | 🔧 Guardrails 🔧 Prompt 🔧 Arnés: límites y permisos |
| 11 | Tope de pasos por ejecución y corte de bucles `(Loop guard / step limit)` | `Avg. steps per task / loop rate` pasos por tarea y tasa de bucles | 🔧 Grafo 🔧 Prompt 🔧 Herramientas |
| 12 | Tope de costo y de tiempo por tarea, con alerta `(Cost and latency budgets)` | `Cost per task / p95 latency` costo y latencia por tarea | 🔧 Modelo 🔧 Prompt 🔧 RAG / contexto 🔧 Grafo |
| 13 | Acciones idempotentes: reintentar no duplica el efecto `(Idempotent actions)` | `Duplicate action rate` tasa de acciones duplicadas | 🔧 Herramientas 🔧 Arnés: límites y permisos |
| 14 | Repetir una ejecución a partir de su traza (replay) `(Trace replay)` | `Replay success rate` tasa de reproducción | 🔧 Instrumentación |
| 15 | Contrato claro entre agentes que delegan trabajo `(Agent handoff contract)` | `Handoff failure rate` tasa de fallos en la delegación | 🔧 Grafo 🔧 Documentación |
| 16 | Revisión periódica de una muestra de ejecuciones por una persona `(Human review sampling)` | `Human review coverage` cobertura de revisión humana | 🔧 Rutina del equipo 🔧 Dataset de evals |

## 8. Cómo construirlo de punta a punta

Se construye de adentro hacia afuera: primero se instrumenta para medir, luego se fijan umbrales y al final se automatizan las reglas.
1. **Instrumentar.** Que cada paso del agente quede registrado (*tracing*) con herramienta, resultado, costo y modelo. Sin esto no existe ningún indicador. Prácticas 1 a 3.
2. **Línea base.** Correr el agente un tiempo y medir cómo se comporta hoy. Los umbrales salen de aquí, no de la intuición.
3. **Límites y permisos.** Definir qué puede ejecutar, los topes de gasto y de pasos, y cuándo pide aprobación. Es lo más barato y lo que más protege. Prácticas 4 a 7 y 11 a 13.
4. **Umbrales y decisiones.** Fijar cada regla, por ejemplo «más de 12 pasos corta la ejecución», y decidir si bloquea o solo avisa.
5. **Automatizar.** Evals de trayectoria en el pipeline (estación 9), alertas en producción y registro de excepciones. Prácticas 8 a 10.
6. **Dashboard y mejora.** Ver los indicadores por agente y usar el replay y la revisión humana para ajustar. Prácticas 14 a 16.

**Error común:** empezar por el dashboard. Se ve bien, pero sin trazas bien instrumentadas queda vacío.

**Cómo se integra con lo ya construido:** el escáner revisa estas prácticas igual que las demás (código, plataforma o manual), el pipeline las ejecuta en la estación 9 (evals) y la 8 (escáner), y el dashboard las muestra en una familia nueva «AgentOps».

## 9. Resumen de las 16 prácticas

Vista rápida para revisar o usar como lista de comprobación.

| N.º | Prioridad | Práctica (término técnico) | Indicador | Regla inicial |
|---|---|---|---|---|
| 1 | Obligatoria | Registra cada paso del agente (traza completa) `(Agent tracing)` | `Trace coverage` | 100 % |
| 2 | Recomendada | Identifica cada ejecución (run id, agente, versión, usuario) `(Run metadata tagging)` | `Trace metadata completeness` | 100 % |
| 3 | Recomendada | Anota el modelo exacto pedido y el devuelto, y marca los desvíos `(Model version pinning)` | `Model mismatch rate` | 0 sin aprobar |
| 4 | Obligatoria | Lista explícita de herramientas permitidas por agente (mínimo privilegio) `(Tool allowlist)` | `Unauthorized tool-call rate` | 0 |
| 5 | Obligatoria | Clasifica las acciones por riesgo y define la autonomía de cada una `(Action risk tiering)` | `Risk classification coverage` | 100 % |
| 6 | Obligatoria | Aprobación humana para acciones irreversibles o por encima de un monto `(Human-in-the-loop (HITL))` | `HITL bypass count` | 0 |
| 7 | Recomendada | Credenciales con alcance mínimo por herramienta `(Scoped credentials)` | `Over-privileged credential count` | 0 |
| 8 | Recomendada | Evalúa trayectorias y no solo la respuesta final `(Trajectory evaluation)` | `Trajectory match score` | umbral según la línea base |
| 9 | Recomendada | Mide la tasa de herramienta correcta y de parámetros correctos `(Tool-call evaluation)` | `Tool selection accuracy / argument accuracy` | umbral según la línea base |
| 10 | Según el proyecto | Pruebas contra instrucciones maliciosas dentro del contenido que el agente lee `(Indirect prompt-injection testing)` | `Prompt-injection resistance rate` | 100 % de los críticos |
| 11 | Obligatoria | Tope de pasos por ejecución y corte de bucles `(Loop guard / step limit)` | `Avg. steps per task / loop rate` | tope definido por agente |
| 12 | Recomendada | Tope de costo y de tiempo por tarea, con alerta `(Cost and latency budgets)` | `Cost per task / p95 latency` | tope definido por agente |
| 13 | Obligatoria | Acciones idempotentes: reintentar no duplica el efecto `(Idempotent actions)` | `Duplicate action rate` | 0 |
| 14 | Recomendada | Repetir una ejecución a partir de su traza (replay) `(Trace replay)` | `Replay success rate` | ≥ 90 % |
| 15 | Según el proyecto | Contrato claro entre agentes que delegan trabajo `(Agent handoff contract)` | `Handoff failure rate` | 100 % |
| 16 | Recomendada | Revisión periódica de una muestra de ejecuciones por una persona `(Human review sampling)` | `Human review coverage` | 1 por periodo definido |
  AgentOps · Versión 1.6 · 2026-11-27
