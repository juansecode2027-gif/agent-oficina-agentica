# Listado para dashboards

> **Nota (2026-12-07):** esta fue la primera lista, de 7 dashboards. Hoy el proyecto tiene **22 dashboards**: ver `Documentación/Estado de construcción/catalogo-dashboards_v1.0_2026-12-06.md`. Los indicadores de estos 7 siguen siendo la referencia.

Qué indicadores muestra cada dashboard, por qué medirlos y cómo impactan los costos y la optimización de procesos

Versión 1.0 2026-11-13 7 dashboards 70 indicadores Decisión A51

## 1. Introducción

Qué es este documento El listado de los dashboards del proyecto y de los indicadores que cada uno debe mostrar. Para cada indicador dice qué mide, cómo se calcula, de dónde sale, en qué estado está, por qué importa y cómo impacta en los costos y en la optimización de procesos. Arnés trae además dos paneles propios, el de RAG y el de control de alucinaciones, con su análisis y cómo se verían. Es una definición para decidir qué construir; ninguna cifra de aquí se ha medido con una corrida real todavía.

### Por qué medir

El proyecto tiene dos objetivos: **(1)** construir una arquitectura de agentes y orquestaciones medida en tokens y en optimización de procesos, y **(2)** extraer repositorios para mejorar su cumplimiento y sus indicadores de tokens y de procesos. En los dos, lo que no se mide no se puede mejorar: sin números, cambiar un modelo, una instrucción o un paso del flujo es adivinar.

Medir sirve para tres cosas concretas. **Costos:** saber dónde se gasta (por corrida, agente, modelo y repositorio) para ahorrar donde más pesa y sin perder calidad. **Procesos:** saber dónde el trabajo se atasca o se repite (vueltas, devoluciones, pasos de más) para mejorar el flujo. **Confianza:** saber si lo que entrega el equipo es verdad (fuentes verificadas, criterios decididos por código) antes de que llegue a ti o a un cliente.

### Cómo se lee cada indicador

| Campo | Qué dice |
|---|---|
| Qué mide | La explicación en palabras simples. |
| Cómo se calcula | La fórmula o el dato técnico. |
| De dónde sale | El monitor, archivo o medición del que sale el dato. |
| Meta o alerta | El valor que se busca. Cuando dice «propuesta», es mi sugerencia y la fijas tú; las demás ya están decididas en el proyecto. |
| Estado | Listo el dato existe hoy · Con corrida real la fórmula existe y falta que corra el sistema · Por construir falta construir algo. |
| Objetivo | A cuál de los dos objetivos del proyecto sirve: el 1 (la arquitectura), el 2 (los repositorios) o ambos. |

Honestidad sobre los datos Hoy no hay ninguna corrida real, así que todo indicador con estado «Con corrida real» aparece como «sin datos todavía» en el dashboard. Los costos en dólares son estimaciones de Claude Code con el plan de Juanse: sirven para comparar, no para facturar.

## 2. Dashboard «Inicio»

Pregunta ¿Cómo va todo y qué espera mi decisión?

Para quién Juanse, cada vez que abre el dashboard

Ruta `inicio`

Color Azul (el de hoy)

Por qué existe este dashboard Es la puerta de entrada. En diez segundos tiene que decir si algo exige atención y llevar a la sección correcta. Por eso muestra pocos números, los que resumen a todos los demás.

### Indicadores (4)

#### Costo por tarea completada con calidad (indicador principal) Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuánto cuesta, en promedio, que el equipo termine un trabajo bien hecho.
- **Cómo se calcula:** USD (o tokens) de las corridas aprobadas ÷ corridas aprobadas cuya calidad se mantiene a menos de 1 punto de la línea base.
- **De dónde sale:** Costos + Evals (historial de corridas)
- **Meta o alerta:** Que baje sin que la calidad caiga más de 1 punto.

Por qué importa Es el único número que junta costo y calidad. Bajar el gasto a costa de la calidad no lo mejora.

Impacto en costos Es la cifra que resume todo el sistema de costos: si baja de verdad, el ahorro es real y no una ilusión por entregar peor.

Impacto en procesos Cada experimento (modelo, ficha, flujo) se juzga por si mueve este número.

#### Esperan tu decisión Objetivos 1 y 2 Listo

- **Qué mide:** Cuántas cosas están paradas hasta que tú respondas.
- **Cómo se calcula:** Aprobaciones pendientes: corridas, fichas y rúbricas sin aprobar, activar el router, solicitudes de herramientas.
- **De dónde sale:** Estado en SQLite + registro de versiones aprobadas
- **Meta o alerta:** Ninguna con más de 3 días de espera (propuesta).

Por qué importa Todo pasa por tu aprobación. Lo que se queda esperando frena el trabajo y deja corridas a medias.

Impacto en costos Una corrida parada no gasta tokens, pero retrasa el resultado y, si el contexto cambia mientras espera, puede obligar a repetir pasos.

Impacto en procesos Mide el cuello de botella humano: cuánto tarda en aprobarse cada cosa.

#### Alertas activas Objetivos 1 y 2 Listo

- **Qué mide:** Cuántas cosas están fuera de lo esperado.
- **Cómo se calcula:** Conteo de alertas: acierto del RAG bajo la meta, router frenado, tope cerca o superado, fichas cambiadas sin aprobar.
- **De dónde sale:** Todos los monitores
- **Meta o alerta:** Cero.

Por qué importa Un solo lugar para ver lo que se salió de control sin abrir seis tableros.

Impacto en costos Las alertas de tope y de router saltan antes de gastar de más, no después.

Impacto en procesos Ordena qué arreglar primero.

#### Cambio frente a la línea base Objetivos 1 y 2 Con corrida real

- **Qué mide:** Si el proyecto va mejor o peor que al empezar.
- **Cómo se calcula:** (costo por tarea actual − costo por tarea de la línea base) ÷ la línea base, con la calidad al lado.
- **De dónde sale:** Evals (necesita una línea base)
- **Meta o alerta:** Negativo (baja) con la calidad estable.

Por qué importa Sin un punto de partida no se sabe si un cambio sirvió o fue casualidad.

Impacto en costos Convierte el gasto de un número suelto en una tendencia que se puede defender.

Impacto en procesos Cierra el ciclo del Loop 4: probar, medir, quedarse con lo que mejora.

## 3. Dashboard «1 · Agentes»

Pregunta ¿Quién hace qué, con qué modelo y qué versión?

Para quién Quien diseña o ajusta los agentes

Ruta `agentes`

Color Violeta

Por qué existe este dashboard Los agentes son la fuente del gasto y de la calidad. Este tablero responde quién gasta, quién se equivoca y qué prompt (ficha) está en uso. Sin esto, mejorar el sistema es adivinar.

### Indicadores (5)

#### Agentes por modelo Objetivo 1 Listo

- **Qué mide:** Cuántos agentes usan Opus, Sonnet o Haiku.
- **Cómo se calcula:** Conteo de fichas por modelo, junto al modelo que el router propondría.
- **De dónde sale:** Fichas de los agentes (panel-agentes)
- **Meta o alerta:** Opus solo donde la decisión es difícil de deshacer (criterio C2).

Por qué importa El modelo es la palanca de costo más grande: un paso con Opus cuesta unas 2 o 3 veces uno con Sonnet (0,15 frente a 0,05 a 0,08 USD, estimado).

Impacto en costos Hoy 3 agentes usan Opus. Pasarlos a Sonnet ahorraría entre 17,9 % y 33,3 % de un recorrido mínimo, si la calidad aguanta (por probar).

Impacto en procesos Guía el experimento E01 (modelo por rol) y la activación del router.

#### Fichas aprobadas Objetivos 1 y 2 Listo

- **Qué mide:** Cuántos agentes tienen su instrucción revisada y aprobada por ti.
- **Cómo se calcula:** Fichas con estado «vigente» en el registro de versiones aprobadas ÷ total (decisión A49).
- **De dónde sale:** Registro procedimental
- **Meta o alerta:** 100 % antes de una corrida real.

Por qué importa Si un prompt cambia sin que lo sepas, no puedes saber a qué atribuir un cambio de costo o de calidad.

Impacto en costos Evita comparar costos de versiones distintas creyendo que son la misma.

Impacto en procesos Disciplina de versiones: es la base para comparar fichas (E02) y para el Loop 4.

#### Costo y tokens por agente (última corrida) Objetivo 1 Con corrida real

- **Qué mide:** Quién gasta más.
- **Cómo se calcula:** Tokens y USD estimado de los pasos de cada agente, tomados del historial de la última corrida.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Ningún agente con más del 25 % del gasto (propuesta).

Por qué importa Pocos agentes concentran la mayor parte del gasto. Se optimiza donde más pesa.

Impacto en costos Señala dónde ahorrar primero.

Impacto en procesos Prioriza qué ficha reescribir.

#### Devoluciones por agente Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuántas veces el trabajo de un agente fue devuelto por un revisor.
- **Cómo se calcula:** Hallazgos que bloquean por responsable ÷ pasos de ese agente (correcciones del historial).
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Que baje con el tiempo.

Por qué importa Un agente que se devuelve siempre tiene una ficha o un modelo inadecuados.

Impacto en costos Cada devolución es una vuelta de corrección: repetir pasos gasta tokens.

Impacto en procesos Marca qué agente mejorar con el experimento de versión de ficha (E02).

#### Carga por agente Objetivo 1 Listo

- **Qué mide:** Cuántos pasos tiene cada agente.
- **Cómo se calcula:** Pasos del grafo por agente; opcionales frente a fijos.
- **De dónde sale:** Grafo de la orquestación
- **Meta o alerta:** Sin agentes sobrecargados ni sin trabajo (propuesta).

Por qué importa Un agente sobrecargado es un cuello de botella; uno con casi nada es candidato a fusionarse con otro.

Impacto en costos Un agente sin trabajo es costo de mantenimiento sin retorno.

Impacto en procesos Insumo para el experimento E05 (quitar o juntar pasos).

## 4. Dashboard «2 · Loops»

Pregunta ¿Cómo corre el trabajo y cómo fueron las corridas?

Para quién Quien vigila el funcionamiento día a día

Ruta `loops`

Color Cian

Por qué existe este dashboard Un loop es el ciclo de trabajo, revisión y corrección. Este tablero muestra si ese ciclo termina bien y cuánto retrabajo hace, porque el retrabajo es el gasto que más se puede evitar.

### Indicadores (5)

#### Corridas y cómo terminaron Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuántas corridas hubo y cuántas salieron bien.
- **Cómo se calcula:** Conteo por estado final: aprobada, escalada, tope, fallida, rechazada.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Aprobadas al menos el 80 % (propuesta).

Por qué importa Una corrida que escala o falla gasta tokens sin entregar valor.

Impacto en costos Los tokens de las corridas no aprobadas son gasto perdido.

Impacto en procesos Una tasa baja indica un flujo o una ficha mal diseñados.

#### Vueltas de corrección (media) Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuántas veces vuelve el trabajo atrás.
- **Cómo se calcula:** Promedio de vueltas por corrida (el máximo permitido es 3).
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Una vuelta o menos (propuesta).

Por qué importa Cada vuelta repite pasos. Es el mejor termómetro de la calidad del primer intento.

Impacto en costos Cada vuelta suma los tokens de los pasos repetidos: es el retrabajo.

Impacto en procesos Marca qué parte del proceso falla antes de llegar al revisor.

#### Revisiones aprobadas al primer intento Objetivos 1 y 2 Con corrida real

- **Qué mide:** De cada 10 revisiones, cuántas pasan sin devolución.
- **Cómo se calcula:** Revisiones del primer intento sin hallazgos que bloquean ÷ revisiones.
- **De dónde sale:** Historial de corridas (calificación de rúbricas)
- **Meta o alerta:** Al menos el 80 % (propuesta).

Por qué importa Dice si los constructores entregan bien a la primera.

Impacto en costos Cada revisión devuelta cuesta un recorrido más.

Impacto en procesos Si es baja, el problema está en la ficha del constructor, no en el revisor.

#### Tiempo por corrida y por paso Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuánto tarda.
- **Cómo se calcula:** Mediana (p50) y percentil 95 de la duración de la corrida y de cada paso.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Ningún paso con un p95 tres veces mayor que su mediana (propuesta).

Por qué importa Los pasos lentos son cuellos de botella y suelen esconder reintentos.

Impacto en costos El tiempo no es plata dentro del plan, pero un paso lento suele gastar más turnos y más tokens.

Impacto en procesos Muestra qué paso paralelizar o recortar.

#### Pasos opcionales activados y usados Objetivo 1 Con corrida real

- **Qué mide:** Cuántos pasos opcionales corrieron y cuántos hacían falta.
- **Cómo se calcula:** Opcionales activados por el plan ÷ disponibles; los que el router quitó; los que un revisor pidió de vuelta.
- **De dónde sale:** Historial de corridas (bloque del router)
- **Meta o alerta:** Que los pasos pedidos de vuelta sean menos del 20 % de los quitados.

Por qué importa Cada paso innecesario es un recorrido de agente pagado en vano.

Impacto en costos Cada opcional suma el costo de un agente.

Impacto en procesos Es el dato con el que se decide si el router puede quitar pasos.

## 5. Dashboard «3 · Arnés»

Pregunta ¿Qué hace funcionar a los agentes y qué los protege?

Para quién Quien responde por la seguridad y la calidad del sistema

Ruta `arnes`

Color Naranja

Por qué existe este dashboard El arnés son los topes, los permisos, la memoria, el RAG y los controles. No se ve cuando funciona, pero es lo que evita gastos descontrolados, datos inventados y cambios fuera de lugar.

### Indicadores (5)

#### Fuentes verificadas frente a inventadas Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuántas afirmaciones de los agentes se comprueban contra datos reales.
- **Cómo se calcula:** Evento `` por corrida: verificadas, falsas y sin comprobar (decisión A55).
- **De dónde sale:** Trazas y historial
- **Meta o alerta:** Cero falsas.

Por qué importa Un dato inventado hace más daño que un «no sé».

Impacto en costos Cada afirmación falsa devuelve el trabajo: una vuelta más.

Impacto en procesos Mide la confianza en el resultado antes de que llegue a ti o al cliente.

#### Criterios decididos por código Objetivo 1 Con corrida real

- **Qué mide:** Qué parte de la revisión la hace un programa y no un modelo.
- **Cómo se calcula:** Criterios `` ÷ criterios totales de la rúbrica (decisión A54).
- **De dónde sale:** Trazas y historial
- **Meta o alerta:** Que suba con el tiempo: lo objetivo, en código.

Por qué importa El código es gratis, repetible y no se cansa.

Impacto en costos Cada criterio que pasa del juez al código ahorra tokens del juez.

Impacto en procesos Hace la revisión más consistente entre corridas.

#### Uso de los topes Objetivos 1 y 2 Con corrida real

- **Qué mide:** Qué tan cerca está el trabajo de sus límites.
- **Cómo se calcula:** Tokens usados ÷ tope (40.000 por llamada, 120.000 por paso, 720.000 por trabajo); turnos ÷ 30; vueltas ÷ 3; corridas cortadas por tope.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Menos del 80 % del tope y ninguna corrida cortada.

Por qué importa El tope protege tu plan de un gasto descontrolado.

Impacto en costos Es el freno del sistema de costos.

Impacto en procesos Un tope que se alcanza siempre pide rediseñar ese paso.

#### Permisos negados y cambios deshechos Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuántas veces un agente intentó algo que no podía.
- **Cómo se calcula:** Eventos de la guardia: herramientas negadas y cambios fuera de ruta deshechos.
- **De dónde sale:** Trazas
- **Meta o alerta:** Cero cambios deshechos.

Por qué importa Demasiados permisos negados significan permisos mal dimensionados; cambios deshechos significan intentos fuera de zona.

Impacto en costos Un agente que choca con una pared gasta tokens en intentos que no sirven.

Impacto en procesos Muestra qué permiso falta o sobra.

#### Puntos completos del checklist Objetivos 1 y 2 Listo

- **Qué mide:** Cuánto del arnés está construido.
- **Cómo se calcula:** 13 puntos (A1 a A8 y S1 a S5): completo, parcial o falta.
- **De dónde sale:** Checklist de ingeniería agéntica
- **Meta o alerta:** Completar los necesarios, en el orden acordado.

Por qué importa Es el mapa de lo que falta para tener un sistema confiable.

Impacto en costos Sirve para decidir en qué invertir tiempo.

Impacto en procesos Evita construir de más lo que no hace falta.

### Panel de RAG: que los agentes encuentren la respuesta sin leer todo (18 indicadores)

De qué trata El RAG es el buscador que le da a cada agente los fragmentos de documentación que necesita, con su cita. Este panel dice si encuentra lo correcto, cuánto cuesta, si se mantiene con el tiempo y cómo lo usan los agentes. Sale de la medición del RAG (``), de los archivos de `` y de las trazas de las corridas.

#### A · ¿Encuentra la respuesta?

#### Acierto (hit rate) Objetivos 1 y 2 Listo

- **Qué mide:** De cada 10 preguntas, cuántas encuentran su respuesta entre los resultados.
- **Cómo se calcula:** Hit Rate@k sobre las 32 preguntas de oro: la fuente esperada aparece entre los k resultados. Meta 0,8 (decisión A6). Con trozos de 900 y k=8: 0,844.
- **De dónde sale:** Medición del RAG (``)
- **Meta o alerta:** 0,8 o más.

Por qué importa Si el RAG falla, el agente inventa o tiene que leer los documentos completos.

Impacto en costos Un RAG que acierta evita que cada agente lea archivos enteros: es la base del ahorro.

Impacto en procesos Cae solo cuando el corpus crece, así que se mide cada vez que entran muchos documentos.

#### Posición de la respuesta (MRR) Objetivo 1 Listo

- **Qué mide:** Si la respuesta buena sale de primera o enterrada entre los resultados.
- **Cómo se calcula:** Promedio de 1 ÷ posición de la primera fuente correcta (0 si no aparece). Hoy 0,567.
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** Que suba con el tiempo (propuesta: 0,6 o más).

Por qué importa Un acierto en la posición 8 sirve menos que uno en la 1: el agente suele leer primero lo de arriba.

Impacto en costos Con mejor posición se puede devolver menos (k más bajo) y gastar menos tokens.

Impacto en procesos Indica si hace falta reordenar los resultados con un modelo aparte.

#### Precisión del contexto Objetivo 1 Listo

- **Qué mide:** Cuánto de lo que devuelve el RAG sirve.
- **Cómo se calcula:** Fracción de los resultados que pertenecen a un archivo esperado. Hoy 0,34.
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** Que suba sin bajar el acierto (propuesta).

Por qué importa Los resultados que no sirven son tokens leídos en vano y pueden distraer al agente.

Impacto en costos Cada resultado inútil cuesta tokens de entrada en cada consulta.

Impacto en procesos Señala corpus con ruido: documentos que compiten por la misma pregunta.

#### Cobertura del contexto Objetivo 1 Listo

- **Qué mide:** Cuántas de las fuentes que hacían falta llegaron.
- **Cómo se calcula:** Fuentes esperadas encontradas ÷ fuentes esperadas, por pregunta. Hoy 0,73.
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** 0,75 o más (propuesta).

Por qué importa Si falta una de las fuentes, la respuesta queda incompleta aunque acierte otra.

Impacto en costos Una fuente que falta lleva al agente a leer archivos enteros.

Impacto en procesos Insumo para decidir el tamaño del trozo y cuántos resultados devolver.

#### Preguntas que fallan Objetivo 1 Listo

- **Qué mide:** Cuáles preguntas no encuentran su fuente y en qué posición quedó.
- **Cómo se calcula:** Lista del detalle de la medición: id, pregunta, si acierta, posición de la primera fuente correcta y tokens. Hoy: q01, q11, q18, q27 y q29.
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** Que la lista se acorte.

Por qué importa Es la lista exacta de qué corregir: en unos casos falla el texto del documento y en otros el buscador.

Impacto en costos Cada pregunta que falla es un riesgo de que el agente lea archivos completos.

Impacto en procesos Insumo del Loop 4: elegir la siguiente perilla a mover.

#### B · ¿Cuánto cuesta?

#### Ahorro de tokens Objetivo 1 Listo

- **Qué mide:** Cuánto se ahorra frente a leer los archivos completos.
- **Cómo se calcula:** 1 − (tokens que devuelve el RAG ÷ tokens de leer los archivos esperados). Meta 80 % o más. Hoy 89,3 %.
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** 80 % o más.

Por qué importa Es la prueba de valor: si no ahorra, el RAG se quita.

Impacto en costos Es ahorro directo en cada consulta.

Impacto en procesos Se mide junto al acierto: devolver más resultados acierta más pero ahorra menos.

#### Tokens por consulta Objetivo 1 Listo

- **Qué mide:** Cuánto texto devuelve cada pregunta.
- **Cómo se calcula:** Promedio de tokens devueltos por consulta, junto a los que costaría leer los archivos completos (hoy 1.026 frente a 9.573).
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** Que baje sin perder acierto.

Por qué importa Es el costo real de usar el RAG una vez.

Impacto en costos Se multiplica por cada consulta de cada agente de cada corrida.

Impacto en procesos Permite comparar perillas (tamaño del trozo, cantidad de resultados) por costo.

#### Latencia (p50 y p95) Objetivo 1 Listo

- **Qué mide:** Cuánto tarda en responder.
- **Cómo se calcula:** Mediana y percentil 95 de milisegundos por consulta. Hoy unos 175 ms.
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** Menos de 1 segundo (propuesta).

Por qué importa Un buscador lento frena a los agentes en cada paso.

Impacto en costos El tiempo no cuesta tokens, pero un paso lento suele terminar leyendo más.

Impacto en procesos Si sube, hay que revisar el tamaño del índice.

#### Tasa de error Objetivos 1 y 2 Listo

- **Qué mide:** Cuántas consultas fallan por problemas técnicos.
- **Cómo se calcula:** Consultas con error ÷ consultas. Hoy 0 %.
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** 0 %.

Por qué importa Una falla silenciosa hace que el agente trabaje sin su fuente.

Impacto en costos Un error obliga a repetir el paso.

Impacto en procesos Avisa de un índice dañado o de un modelo de embeddings que no carga.

#### Veredicto de la prueba de valor Objetivos 1 y 2 Listo

- **Qué mide:** Si el RAG se queda o se quita.
- **Cómo se calcula:** Pasa si el acierto es 0,8 o más y el ahorro es 80 % o más.
- **De dónde sale:** Medición del RAG
- **Meta o alerta:** Pasa.

Por qué importa Es la regla del proyecto para justificar el RAG.

Impacto en costos Si no pasa, cada consulta cuesta sin ahorrar.

Impacto en procesos Dispara la afinación, una perilla por ciclo.

#### C · ¿Se mantiene con el tiempo?

#### Evolución del acierto Objetivos 1 y 2 Listo

- **Qué mide:** Cómo cambió el acierto con el tiempo.
- **Cómo se calcula:** Serie de las mediciones guardadas en `` (fecha, modo, k, acierto, ahorro), con una marca en cada cambio de perilla.
- **De dónde sale:** Archivos de resultados del RAG
- **Meta o alerta:** Sin caídas largas sin explicar.

Por qué importa El 13 de noviembre se vio que el acierto bajaba solo al crecer el corpus (de 0,81 a 0,75); sin la serie no se nota.

Impacto en costos Evita descubrir tarde que el RAG dejó de ahorrar.

Impacto en procesos Convierte la afinación en un hábito medible.

#### Historial de perillas Objetivo 1 Listo

- **Qué mide:** Qué se cambió y qué efecto tuvo.
- **Cómo se calcula:** Tabla de ciclos: perilla, valor, efecto en el acierto y en los tokens (una perilla por ciclo, regla 12).
- **De dónde sale:** Archivos de resultados del RAG
- **Meta o alerta:** Cada cambio con su medición.

Por qué importa Evita cambios por intuición.

Impacto en costos Muestra cuánto cuesta cada punto de acierto: subir k a 8 costó un 58 % más de tokens; los trozos de 900 los bajaron un 21 %.

Impacto en procesos Es el registro del Loop 4 aplicado al RAG.

#### Tamaño del corpus Objetivos 1 y 2 Listo

- **Qué mide:** Cuánto texto hay indexado.
- **Cómo se calcula:** Documentos, trozos y tokens totales del índice (hoy 144 documentos y 2.623 trozos de 900 caracteres).
- **De dónde sale:** Resumen del indexador (falta publicarlo al dashboard)
- **Meta o alerta:** Vigilar el crecimiento: más documentos, menos acierto.

Por qué importa Cuanto más crece, más fácil es que los documentos buenos queden lejos.

Impacto en costos Más trozos, más tiempo para indexar: reindexar todo tarda unos 22 minutos.

Impacto en procesos Avisa cuándo reindexar y cuándo podar documentos repetidos.

#### Índice desactualizado Objetivos 1 y 2 Por construir

- **Qué mide:** Documentos nuevos o cambiados que todavía no están en el índice.
- **Cómo se calcula:** Comparar el hash de cada archivo del corpus con el que guarda el índice.
- **De dónde sale:** Índice del RAG frente a los archivos (por construir)
- **Meta o alerta:** Cero.

Por qué importa Un agente que busca en un índice viejo cita información vieja.

Impacto en costos Evita reindexar todo por descuido.

Impacto en procesos Dispara la reindexación incremental.

#### Días desde la última medición Objetivos 1 y 2 Listo

- **Qué mide:** Cuánto hace que no se mide el acierto.
- **Cómo se calcula:** Hoy menos la fecha de la última medición guardada.
- **De dónde sale:** Archivos de resultados del RAG
- **Meta o alerta:** Menos de 14 días, y después de cada cambio grande del corpus (propuesta).

Por qué importa El acierto cambia solo: una medición vieja miente.

Impacto en costos Una medición barata evita un RAG que dejó de ahorrar.

Impacto en procesos Es el recordatorio de la rutina de medición.

#### D · ¿Cómo lo usan los agentes de verdad?

#### Consultas por corrida y por agente Objetivos 1 y 2 Con corrida real

- **Qué mide:** Quién usa el RAG y cuánto.
- **Cómo se calcula:** Eventos `` de las trazas, agrupados por corrida y por agente.
- **De dónde sale:** Trazas de las corridas
- **Meta o alerta:** Que consulten los agentes que deben consultar.

Por qué importa Un agente que nunca consulta está leyendo archivos enteros o inventando.

Impacto en costos Mide el gasto real del RAG, no el de la prueba.

Impacto en procesos Muestra a qué ficha hay que pedirle que consulte más.

#### Tasa de «no sé» Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuántas veces el RAG no encontró nada.
- **Cómo se calcula:** Búsquedas con `` verdadero ÷ búsquedas (el parecido más alto queda bajo el umbral de 0,42).
- **De dónde sale:** Trazas de las corridas
- **Meta o alerta:** Baja, pero no cero: un «no sé» honesto es mejor que una cita falsa.

Por qué importa Un «no sé» alto indica huecos en la documentación.

Impacto en costos Cada «no sé» suele terminar en lectura de archivos.

Impacto en procesos Lista qué documentación hay que escribir.

#### Documentos más citados Objetivos 1 y 2 Con corrida real

- **Qué mide:** Qué fuentes sostienen el trabajo.
- **Cómo se calcula:** Conteo de `` por archivo y sección en las búsquedas.
- **De dónde sale:** Trazas de las corridas
- **Meta o alerta:** Sin dependencia excesiva de un solo documento (propuesta).

Por qué importa Un documento muy citado tiene que estar siempre correcto y al día.

Impacto en costos Prioriza qué documentos mantener cortos y precisos.

Impacto en procesos Señala documentos que conviene dividir.

#### Análisis

Lo que mostró la afinación del 13 de noviembre El acierto había bajado a 0,75 sin que nadie tocara el RAG: la documentación creció y los textos buenos quedaron más lejos. Se probó una perilla por ciclo con las mismas 32 preguntas. Los trozos más chicos fueron la mejor perilla: suben el acierto y además bajan los tokens, porque cada resultado pesa la mitad.

| Configuración | Acierto | Ahorro de tokens | Tokens por consulta |
|---|---|---|---|
| Antes (trozos de 1.800, k=5) | 0,750 | 91,1 % | 856 |
| Perilla 1: k=8 | 0,812 | 85,8 % | 1.355 |
| Perilla 2: trozos de 900, k=5 | 0,812 | 93,0 % | 673 |
| Trozos de 900, k=6 | 0,812 | 91,9 % | 782 |
| **Hoy: trozos de 900, k=8** | **0,844** | **89,3 %** | **1.026** |

Se eligió k=8 sobre k=5 por margen: con k=5 el acierto es 26 de 32 y basta fallar una pregunta más para quedar bajo la meta de 0,8. Cuesta unos 350 tokens más por consulta. Esta tabla es justo lo que mostraría el indicador «Historial de perillas».

#### Cómo se vería el panel
1. **Arriba, cuatro tarjetas:** acierto (con su meta), ahorro de tokens, tokens por consulta e índice al día.
2. **Un gráfico:** evolución del acierto con una marca en cada cambio de perilla. Es el que muestra lo que se descubrió el 13 de noviembre.
3. **Una lista:** las preguntas que fallan, con su posición.
4. **Más abajo, sin datos hasta que haya corridas:** el uso real (consultas, «no sé», documentos más citados).

#### Para tus dos objetivos

**Objetivo 1 (la arquitectura de agentes):** Dice si el RAG sigue ahorrando tokens y si todavía acierta. Cuando algo baje avisa antes de que los agentes empiecen a leer de más o a inventar.

**Objetivo 2 (los repositorios externos):** Cada repositorio externo tiene su propio índice en su propio repositorio. En el alcance Proyectos el mismo panel se repetiría por repositorio, para compararlos: un repositorio sin buscador gasta más para entenderse.

#### Qué falta construir
> Esta lista es del panel del dashboard y es del 2026-11-13. El estado actual del RAG está en el [checklist del RAG](../../../Estado%20de%20construcci%C3%B3n/checklist-rag-del-proyecto_v1.3_2026-12-08.md).

- Un monitor `` que publique al dashboard lo que ya existe (mediciones y trazas); no gasta tokens.
- El indicador de índice desactualizado, que es lo único nuevo de verdad.
- Ampliar el contrato (el bloque `` de Arnés) y escribir el prompt para Gemini.
- Reindexar todo con `` antes de la primera corrida real.

### Panel de control de alucinaciones: que lo que afirman los agentes sea verdad (13 indicadores)

De qué trata Un modelo a veces inventa con seguridad. Desde la decisión A55, cada agente cita las fuentes de sus afirmaciones (archivo, cifra, decisión o cita) y un programa las comprueba contra los datos reales. Este panel mide cuánto inventan, dónde, cuánto cuesta y si algo falso puede llegar hasta ti o hasta un cliente. Su casa es Arnés porque es una protección del sistema; las demás secciones muestran su parte (ver la tabla del final).

#### A · ¿Los agentes inventan?

#### Tasa de fuentes falsas Objetivos 1 y 2 Con corrida real

- **Qué mide:** De lo que los agentes afirman con fuente, cuánto no se sostiene.
- **Cómo se calcula:** Fuentes falsas ÷ fuentes citadas, por corrida (evento ``, verificador de fuentes, decisión A55).
- **De dónde sale:** Trazas e historial de corridas
- **Meta o alerta:** Cero.

Por qué importa Un dato inventado hace más daño que un «no sé». Es el indicador principal de este panel.

Impacto en costos Cada fuente falsa devuelve el trabajo a su autor: una vuelta más de tokens.

Impacto en procesos Mide la confianza en el resultado antes de que llegue a ti o a un cliente.

#### Fuentes citadas por corrida Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuántas afirmaciones llegan con su fuente.
- **Cómo se calcula:** Fuentes citadas por paso, agente y corrida; y cuántos pasos citaron al menos una.
- **De dónde sale:** Trazas e historial de corridas
- **Meta o alerta:** Que citen todos los pasos que afirman datos (propuesta).

Por qué importa El código solo verifica lo que se cita: si nadie cita, el control no ve nada.

Impacto en costos Un control ciego es un control que no ahorra vueltas.

Impacto en procesos Indica a qué ficha hay que pedirle que cite mejor.

#### Fuentes sin comprobar Objetivos 1 y 2 Con corrida real

- **Qué mide:** Afirmaciones que el código no pudo decidir.
- **Cómo se calcula:** Fuentes `` ÷ fuentes citadas (por ejemplo, un repositorio sin ``, o un archivo demasiado grande).
- **De dónde sale:** Trazas e historial de corridas
- **Meta o alerta:** Baja con el tiempo.

Por qué importa Es el punto ciego del control: nunca cuenta como verificada.

Impacto en costos Lo que queda sin comprobar lo califica el juez, que cuesta tokens.

Impacto en procesos Muestra qué comprobaciones faltan por escribir.

#### Falsas por tipo de fuente Objetivos 1 y 2 Por construir

- **Qué mide:** Dónde se equivocan más: en archivos, cifras, decisiones o citas.
- **Cómo se calcula:** Fuentes falsas agrupadas por tipo. Hoy el historial no guarda el tipo: falta agregar un conteo por tipo.
- **De dónde sale:** Detalle de la verificación (por construir en el historial)
- **Meta o alerta:** Que ningún tipo concentre las falsas.

Por qué importa Inventar una cifra es más grave que citar mal una sección.

Impacto en costos Orienta qué instrucción reforzar en las fichas.

Impacto en procesos Insumo para el experimento de versión de ficha (E02).

#### B · ¿Dónde inventan?

#### Falsas por agente y por departamento Objetivos 1 y 2 Con corrida real

- **Qué mide:** Quién inventa más.
- **Cómo se calcula:** Fuentes falsas ÷ fuentes citadas, agrupadas por agente y por departamento (el historial ya trae agente y paso).
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Ningún agente por encima del promedio de forma sostenida (propuesta).

Por qué importa Un agente que inventa siempre tiene una ficha o un modelo inadecuados.

Impacto en costos Concentra la corrección en pocos agentes.

Impacto en procesos Marca qué ficha mejorar primero.

#### Falsas por modelo Objetivo 1 Con corrida real

- **Qué mide:** Si Sonnet inventa más que Opus.
- **Cómo se calcula:** Fuentes falsas ÷ fuentes citadas, por modelo del paso.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Que bajar de modelo no suba la tasa de falsas.

Por qué importa Es el dato que falta para decidir si el modelo barato basta en cada rol.

Impacto en costos Si un modelo barato inventa más, el ahorro se paga en vueltas.

Impacto en procesos Alimenta el experimento E01 y la activación del router.

#### C · ¿Cuánto cuesta?

#### Corridas devueltas por fuentes falsas Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuántas veces el criterio E9 devolvió el trabajo.
- **Cómo se calcula:** Corridas donde `` (o ``) aparece entre los criterios que no cumplen y bloquean.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Cero.

Por qué importa Es el costo visible de la alucinación: trabajo que ya estaba hecho y hay que rehacer.

Impacto en costos Cada devolución suma los tokens de los pasos repetidos.

Impacto en procesos Muestra cuántas corridas se frenan por esta causa.

#### Costo del retrabajo por alucinación Objetivo 1 Con corrida real

- **Qué mide:** Cuántos tokens y dólares se gastan en rehacer lo que tenía una fuente falsa.
- **Cómo se calcula:** Tokens de los pasos repetidos tras un bloqueo E9 ÷ tokens de la corrida (aproximado a partir de las vueltas).
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Menos del 5 % de los tokens (propuesta).

Por qué importa Es el gasto evitable por diseño.

Impacto en costos Se suma al «costo del retrabajo» del dashboard de Costos.

Impacto en procesos Dice cuánto ahorraría cada punto de tasa de falsas que se elimine.

#### Vueltas para corregir una falsa Objetivo 1 Con corrida real

- **Qué mide:** Cuánto tarda el agente en dejar de inventar.
- **Cómo se calcula:** Cantidad de intentos de un paso hasta que sus fuentes salen verificadas (el último intento reemplaza al anterior).
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Una vuelta (propuesta).

Por qué importa Si necesita 3, el control llega a escalar a ti.

Impacto en costos Cada vuelta extra repite tokens.

Impacto en procesos Mide si las correcciones del revisor son claras.

#### D · ¿Llega algo falso hasta ti o hasta un cliente?

#### Cifras de mejora verificadas Objetivo 2 Por construir

- **Qué mide:** Si lo que se dice haber logrado en un repositorio coincide con su medición.
- **Cómo se calcula:** Fuentes de tipo cifra (por ejemplo «el gasto bajó 20 %») verificadas ÷ fuentes de tipo cifra, contra la medición del repositorio.
- **De dónde sale:** Detalle de la verificación (por construir en el historial)
- **Meta o alerta:** 100 %.

Por qué importa Es la afirmación que más importa en el objetivo 2: decir que se ahorró algo que no se ahorró.

Impacto en costos Un ahorro que no existe es dinero mal medido.

Impacto en procesos Protege el cierre de cada mejora.

#### Afirmaciones falsas aprobadas Objetivos 1 y 2 Por construir

- **Qué mide:** Cuántas cosas falsas pasaron todos los controles y se aprobaron.
- **Cómo se calcula:** Falsas descubiertas después de aprobar, a partir de las anotaciones de Juanse sobre las corridas (capa de trabajo de la memoria episódica).
- **De dónde sale:** Anotaciones de Juanse (por construir)
- **Meta o alerta:** Cero.

Por qué importa Es la medida del daño real: lo que el control no detectó.

Impacto en costos Una falsa aprobada puede costar mucho más que las vueltas que evitó.

Impacto en procesos Dice dónde ampliar el verificador.

#### Fidelidad de la respuesta Objetivos 1 y 2 Por construir

- **Qué mide:** Si el agente dijo lo que decía la fuente que citó.
- **Cómo se calcula:** Afirmaciones con soporte ÷ afirmaciones totales (faithfulness), con un juez calibrado.
- **De dónde sale:** Juez calibrado (por construir, pieza 3 del Loop 2)
- **Meta o alerta:** 95 % o más con un juez calibrado.

Por qué importa Encontrar la fuente no basta: el agente tiene que usarla bien.

Impacto en costos Con un juez calibrado en 95 % o más se puede usar uno más barato.

Impacto en procesos Cierra el lazo entre buscar y responder.

#### Acuerdo del juez al detectar falsas Objetivos 1 y 2 Por construir

- **Qué mide:** Si el revisor encuentra las falsas que se conocen.
- **Cómo se calcula:** Acuerdo y falsos aprobados sobre casos con defectos plantados (pieza 3 del Loop 2).
- **De dónde sale:** Casos de calibración (por construir)
- **Meta o alerta:** 95 % o más, con pocos falsos aprobados.

Por qué importa Si el juez no ve lo falso, el control de lo que no se cita no sirve.

Impacto en costos Permite bajar el juez de modelo con respaldo.

Impacto en procesos Hace confiable la revisión de lo que no cita fuente.

#### Análisis

Qué cubre y qué no cubre este control El programa verifica **lo que el agente cita**: que el archivo exista y contenga lo citado, que la cifra coincida con la medición, que la decisión exista y no esté tachada, y que la sección citada exista. **No ve lo que se afirma sin citar**; eso lo mira el juez (criterio E7). Si nadie cita fuentes, el criterio E9 queda «sin comprobar» y nunca se da por cumplido. El último intento de cada agente reemplaza al anterior: si corrige, lo falso de antes ya no cuenta.

#### Dónde se ve cada indicador

| Dashboard | Qué muestra de este tema |
|---|---|
| **Arnés** (su casa) | El panel completo: tasa de fuentes falsas, fuentes citadas, sin comprobar y falsas por tipo. |
| Agentes | Una columna «fuentes falsas» en el catálogo, por agente y por departamento. |
| LLM / LLMOps | Falsas por modelo, junto al costo por modelo: es el dato que decide si se puede bajar de modelo. |
| Loops | Las devoluciones por E9 y las vueltas para corregir, dentro de «vueltas de corrección». |
| Evals | E9 entre los criterios que más fallan, la fidelidad y el acuerdo del juez. |
| Costos | El costo del retrabajo por alucinación, dentro del «costo del retrabajo». |
| Inicio | Una alerta cuando haya una o más fuentes falsas sin resolver. |

#### Cómo se vería el panel
1. **Arriba, tres tarjetas:** tasa de fuentes falsas (con su meta cero), fuentes citadas por corrida y fuentes sin comprobar.
2. **Un gráfico:** falsas por agente y por modelo, una barra por cada uno.
3. **Una lista:** las fuentes falsas de la última corrida, con su motivo, quién las afirmó y si ya se corrigieron.
4. **Más abajo:** costo del retrabajo por alucinación y, cuando existan, fidelidad y falsas aprobadas.

#### Para tus dos objetivos

**Objetivo 1 (la arquitectura de agentes):** Las alucinaciones cuestan tokens (cada una devuelve el trabajo y repite pasos) y estropean la medición: si un agente dice «el gasto bajó 20 %» y no es cierto, el indicador principal miente. «Falsas por modelo» además dice si el modelo barato basta, que es la pregunta del router y del experimento E01.

**Objetivo 2 (los repositorios externos):** Protege lo que se entrega sobre un repositorio. Decir que se ahorró algo que no se ahorró, o describir mal el código de un cliente, hace más daño que un «no sé». El indicador clave es «cifras de mejora verificadas»: cada ahorro que se afirma se compara con la medición del repositorio.

#### Qué falta construir
- Agregar al historial el conteo de fuentes por tipo (archivo, cifra, decisión, cita); hoy solo guarda totales.
- Un monitor que publique este panel al dashboard (los datos básicos ya salen del historial).
- Las anotaciones de Juanse para medir las falsas aprobadas, y los casos con defectos plantados para calibrar al juez (pieza 3 del Loop 2).
- Ampliar el contrato (bloque de Arnés) y escribir el prompt para Gemini.

## 6. Dashboard «4 · LLM / LLMOps»

Pregunta ¿Qué modelos se usan, cómo se enrutan y cómo se observan?

Para quién Quien optimiza el costo y el desempeño

Ruta `llmops`

Color Fucsia

Por qué existe este dashboard Aquí se ve cuánto gasta cada modelo, qué ahorraría el router y si todo queda registrado para poder medir. Es el tablero donde se decide cuándo bajar de modelo sin perder calidad.

### Indicadores (7)

#### Modo y estado del router Objetivo 1 Listo

- **Qué mide:** Si el router solo observa, está actuando o fue frenado.
- **Cómo se calcula:** Modo (sombra o activo), versión de las reglas y motivo del freno si lo hubo.
- **De dónde sale:** Reglas del router y trazas
- **Meta o alerta:** Nunca cambia de modo sin tu aprobación.

Por qué importa Un router activo cambia modelos y quita pasos: necesitas saber cuándo está haciéndolo.

Impacto en costos Define si el ahorro es teórico o real.

Impacto en procesos Un freno automático indica que algo se degradó.

#### Ahorro del router (posible y real) Objetivo 1 Con corrida real

- **Qué mide:** Cuánto ahorra el router, o cuánto ahorraría.
- **Cómo se calcula:** En sombra: tokens y USD de los pasos que sobraban. Activo: tokens de corridas activas frente a corridas en sombra del mismo tamaño (decisión A57).
- **De dónde sale:** Informe del router
- **Meta o alerta:** Al menos 5 % de los tokens, sin bajar la calidad más de 1 punto.

Por qué importa Es la prueba de que el router vale lo que cuesta mantenerlo.

Impacto en costos Es el ahorro medido y no el estimado.

Impacto en procesos Decide si se activa el router agente por agente.

#### Costo por modelo Objetivo 1 Con corrida real

- **Qué mide:** Cuánto del gasto va a Opus y cuánto a Sonnet.
- **Cómo se calcula:** Suma del costo estimado de cada paso por modelo, con sus tokens.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Que el gasto en Opus esté justificado (criterio C2).

Por qué importa Muestra el reparto real, que puede ser distinto del esperado.

Impacto en costos Si Opus pesa demasiado, el primer experimento es bajarlo.

Impacto en procesos Alimenta el experimento E01.

#### Caché reutilizada Objetivo 1 Con corrida real

- **Qué mide:** Cuánto texto repetido se reutiliza.
- **Cómo se calcula:** Tokens leídos de caché ÷ tokens de entrada.
- **De dónde sale:** Historial de corridas (``)
- **Meta o alerta:** Que suba con el tiempo.

Por qué importa Los prompts tienen partes fijas; reutilizarlas es más barato.

Impacto en costos Lo leído de caché cuesta una fracción de lo normal.

Impacto en procesos Muestra si los prompts están ordenados para aprovechar el caché (E04).

#### Duración por llamada y turnos por paso Objetivo 1 Con corrida real

- **Qué mide:** Cuánto tarda y cuántas vueltas da cada llamada.
- **Cómo se calcula:** Duración en ms y turnos del agente por paso.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Ningún paso cerca de los 30 turnos.

Por qué importa Muchos turnos suelen significar que el agente dio vueltas sin avanzar.

Impacto en costos Cada turno es un intercambio con el modelo: gasta tokens.

Impacto en procesos Señala pasos mal definidos.

#### Cobertura de trazas Objetivos 1 y 2 Listo

- **Qué mide:** Si cada corrida dejó su registro completo.
- **Cómo se calcula:** Corridas con traza cerrada ÷ corridas, y eventos por corrida (decisión A37).
- **De dónde sale:** Memoria episódica
- **Meta o alerta:** 100 %.

Por qué importa Sin traza no hay medición ni auditoría.

Impacto en costos Toda cifra de costo sale de las trazas.

Impacto en procesos Es la base de los evals y del Loop 4.

#### Versiones en uso Objetivos 1 y 2 Con corrida real

- **Qué mide:** Qué fichas, rúbricas y reglas usó cada corrida y si estaban aprobadas.
- **Cómo se calcula:** Cruce de la corrida con el registro de versiones aprobadas.
- **De dónde sale:** Registro procedimental + historial
- **Meta o alerta:** Todas aprobadas.

Por qué importa Un resultado se lee con la vara que se usó en ese momento.

Impacto en costos Evita atribuir mal un ahorro o un sobrecosto.

Impacto en procesos Hace reproducible cada corrida.

## 7. Dashboard «5 · Evals»

Pregunta ¿Los agentes mejoran?

Para quién Quien decide qué cambiar y qué conservar

Ruta `evals`

Color Esmeralda

Por qué existe este dashboard Es el tablero de la verdad. Todo lo demás cuenta qué pasó; este dice si está mejorando. Sin evals, cada cambio de modelo, ficha o flujo sería una opinión.

### Indicadores (7)

#### Costo por tarea completada con calidad (tendencia) Objetivos 1 y 2 Con corrida real

- **Qué mide:** La misma cifra principal, vista en el tiempo.
- **Cómo se calcula:** Costo por tarea de cada corrida, con su calidad, contra la línea base.
- **De dónde sale:** Costos + Evals
- **Meta o alerta:** Tendencia a la baja con la calidad estable.

Por qué importa Una cifra aislada no dice nada; la tendencia dice si el proyecto mejora.

Impacto en costos Muestra el efecto acumulado de todos los cambios.

Impacto en procesos Es el resultado del Loop 4.

#### Calidad media por corrida Objetivos 1 y 2 Con corrida real

- **Qué mide:** Qué tan bien salió el trabajo, de 0 a 100.
- **Cómo se calcula:** Criterios que cumplen ÷ criterios totales de la rúbrica, solo con calificación completa.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** No bajar más de 1 punto frente a la línea base.

Por qué importa Sin calidad, el costo no significa nada.

Impacto en costos Permite ahorrar sin miedo: si la calidad aguanta, el ahorro es válido.

Impacto en procesos Es la vara con que se juzga cada experimento.

#### Calificaciones completas Objetivos 1 y 2 Con corrida real

- **Qué mide:** Qué parte de las revisiones calificó todos los criterios.
- **Cómo se calcula:** Revisiones con `` verdadero ÷ revisiones.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** 100 %.

Por qué importa Una calidad calculada con criterios sin calificar sería falsa.

Impacto en costos Evita decidir ahorros con una medida incompleta.

Impacto en procesos Detecta revisores que olvidan criterios.

#### Acuerdo del juez con la verdad (calibración) Objetivos 1 y 2 Por construir

- **Qué mide:** Cuántas veces el revisor acierta cuando se conoce la respuesta.
- **Cómo se calcula:** Acuerdo y falsos aprobados sobre casos con defectos plantados (pieza 3 del Loop 2).
- **De dónde sale:** Casos de calibración (por construir)
- **Meta o alerta:** 95 % o más, con pocos falsos aprobados.

Por qué importa Si el juez se equivoca, la calidad medida no vale.

Impacto en costos Con 95 % o más se puede usar un juez más barato.

Impacto en procesos Hace confiable el Loop 2.

#### Criterios que más fallan Objetivos 1 y 2 Con corrida real

- **Qué mide:** Qué reglas se incumplen más.
- **Cómo se calcula:** Criterios `` por id sobre las corridas, ordenados.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Que los tres primeros cambien con el tiempo.

Por qué importa Es la lista exacta de qué mejorar.

Impacto en costos Cada criterio que falla suele costar una vuelta.

Impacto en procesos Es el insumo directo del Loop 4: elegir qué perilla mover.

#### Experimentos hechos (E00 a E05) Objetivos 1 y 2 Con corrida real

- **Qué mide:** Qué hemos probado y qué efecto tuvo.
- **Cómo se calcula:** Tarjeta de experimento: perilla, línea base, variantes, resultado y decisión.
- **De dónde sale:** Documento de indicadores de evals
- **Meta o alerta:** Una perilla por ciclo, con decisión registrada.

Por qué importa Evita cambios sin evidencia.

Impacto en costos E01 decide si se baja de modelo; E04, si el caché sirve.

Impacto en procesos E05 decide qué pasos quitar o juntar.

#### Casos de regresión que pasan Objetivos 1 y 2 Por construir

- **Qué mide:** Si lo que ya funcionaba sigue funcionando.
- **Cómo se calcula:** Casos guardados de corridas malas ÷ casos que hoy pasan.
- **De dónde sale:** Dataset de regresión (por construir)
- **Meta o alerta:** 100 %.

Por qué importa Un cambio que arregla algo y rompe otra cosa no es una mejora.

Impacto en costos Evita pagar de nuevo errores ya corregidos.

Impacto en procesos Hace seguro mejorar sin romper.

## 8. Dashboard «6 · Costos»

Pregunta ¿Cuánto se gasta y dónde?

Para quién Quien responde por el presupuesto del plan

Ruta `costos`

Color Ámbar

Por qué existe este dashboard Mide el gasto en tokens y en dólares estimados por corrida, agente, modelo y repositorio. No se factura con estas cifras: sirven para comparar. Es el tablero que dice dónde conviene ahorrar primero.

### Indicadores (6)

#### Tokens y costo por corrida Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuánto gastó cada corrida.
- **Cómo se calcula:** Tokens totales y USD estimado (Claude Code) de cada corrida, con el total acumulado.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Dentro de los 720.000 tokens por trabajo.

Por qué importa Es la medida básica del gasto.

Impacto en costos Todo el sistema de costos se apoya en este número.

Impacto en procesos Permite comparar corridas antes y después de un cambio.

#### Uso del tope por trabajo Objetivos 1 y 2 Con corrida real

- **Qué mide:** Qué parte del límite se gastó.
- **Cómo se calcula:** Tokens de la corrida ÷ 720.000.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Menos del 80 %.

Por qué importa El tope es el último freno contra un gasto descontrolado.

Impacto en costos Una corrida que roza el tope ya gastó de más.

Impacto en procesos Un uso alto y constante pide rediseñar pasos.

#### Gasto por agente, modelo y loop Objetivo 1 Con corrida real

- **Qué mide:** Dónde se gasta.
- **Cómo se calcula:** Suma de tokens y USD por agente, por modelo y por loop.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Que ningún agente concentre más del 25 % (propuesta).

Por qué importa Pocos agentes y un modelo concentran casi todo el gasto.

Impacto en costos Dice dónde ahorrar primero.

Impacto en procesos Ordena el trabajo de optimización por impacto.

#### Costo del retrabajo Objetivos 1 y 2 Con corrida real

- **Qué mide:** Cuánto se gasta en repetir lo que ya se había hecho.
- **Cómo se calcula:** Tokens de los pasos repetidos por vueltas de corrección ÷ tokens de la corrida.
- **De dónde sale:** Historial de corridas
- **Meta o alerta:** Menos del 15 % (propuesta).

Por qué importa Es el gasto evitable por diseño: se podría no haber hecho.

Impacto en costos Cada punto de retrabajo que se elimina es ahorro directo.

Impacto en procesos Mide cuánto mejoraría el sistema con mejores fichas y revisiones.

#### Escenarios de modelo Objetivo 1 Listo

- **Qué mide:** Cuánto se ahorraría pasando de Opus a Sonnet.
- **Cómo se calcula:** Estimación sobre un recorrido mínimo con costos medidos: −17,9 %, −24,6 % y −33,3 % (pesimista, medio y optimista).
- **De dónde sale:** Estimador de gasto
- **Meta o alerta:** Que el ahorro estimado se confirme con el experimento E01.

Por qué importa Pone un número a la decisión más grande de costo.

Impacto en costos Es una estimación: no dice si la calidad se mantiene.

Impacto en procesos Prioriza qué probar primero en E01.

#### Costo por punto ahorrado en un repositorio Objetivo 2 Con corrida real

- **Qué mide:** Cuánto cuesta ahorrar un punto de gasto en un repositorio externo.
- **Cómo se calcula:** Tokens (o USD) de la oficina ÷ puntos porcentuales de ahorro logrados en el repositorio. Siempre se reporta aparte del gasto del propio repositorio (decisión A53).
- **De dónde sale:** Historial + medición del repositorio
- **Meta o alerta:** Que baje a medida que la oficina aprende.

Por qué importa Separa lo que gasta el repositorio de lo que cuesta mejorarlo.

Impacto en costos Dice si mejorar ese repositorio valió lo que costó.

Impacto en procesos Compara enfoques (tokens, procesos, calidad) por su rendimiento.

## 9. Variante «Proyectos» (objetivo 2)

Los siete dashboards son los mismos en los dos alcances del selector: Oficina Artificial Intelligence (objetivo 1) y Proyectos (objetivo 2). Cambia lo que se mide. Con repositorios externos aparece un segundo selector: *Todos los repositorios* o uno en concreto. Lo que se compara entre repositorios son solo datos derivados (códigos, tokens, versiones), nunca texto ni nombres de clientes.

| Dashboard | Qué cambia para repositorios externos |
|---|---|
| Inicio | Repositorios activos y por estado (en cola, trabajando, esperando tu decisión, terminado); costo por punto ahorrado; decisiones pendientes de los repositorios. |
| Agentes | Los agentes del piso que atiende cada repositorio (Frontend, Backend, Datos…), no solo los de AI Engineering. |
| Loops | Corridas, vueltas y tiempos por repositorio, y los pasos del enfoque elegido. |
| Arnés | El arnés de cada repositorio: sus topes, permisos, trazas y su propia memoria, para compararlos entre sí. |
| LLM / LLMOps | Modelo y gasto por repositorio, y si el router se aplicó. |
| Evals | Los criterios del enfoque elegido (tokens, procesos, objetivo, calidad y seguridad) y su calidad por repositorio. |
| Costos | El gasto del repositorio y el de la oficina, siempre separados; gasto total de todos los repositorios; costo por punto ahorrado. |

Por qué separar el gasto del repositorio y el de la oficina Mejorar un repositorio gasta tokens de la oficina; el repositorio gasta los suyos al funcionar. Si se mezclan, se pierde la pregunta clave del objetivo 2: ¿cuánto cuesta cada punto de ahorro que se le logra al repositorio? Por eso se reportan por separado y se divide uno por el otro.

## 10. Resumen y orden recomendado

| Dashboard | Indicadores | Listos | Con corrida real | Por construir |
|---|---|---|---|---|
| Inicio | 4 | 2 | 2 | 0 |
| Agentes | 5 | 3 | 2 | 0 |
| Loops | 5 | 0 | 5 | 0 |
| Arnés | 36 | 15 | 15 | 6 |
| LLM / LLMOps | 7 | 2 | 5 | 0 |
| Evals | 7 | 0 | 5 | 2 |
| Costos | 6 | 1 | 5 | 0 |
| **Total** | **70** | **23** | **39** | **8** |

### Orden recomendado para construirlos
1. **Primero los «Listos»:** ya tienen datos hoy (agentes, versiones aprobadas, RAG, escenarios de modelo, trazas). Sirven para ver el dashboard funcionando.
2. **La primera corrida real:** desbloquea los «Con corrida real», que son la mayoría. Es el paso que más valor da, porque llena casi todo de golpe.
3. **El script de indicadores:** calcula el costo por tarea con calidad y las tendencias a partir del historial de corridas. Sin él, los números de Costos y Evals no existen.
4. **Los «Por construir»:** los casos con defectos plantados (calibrar al juez) y el dataset de regresión.

Listado para dashboards · versión 1.0 · 2026-11-13. Es una definición para decidir: ninguna cifra se ha medido todavía con una corrida real.↑ Índice
