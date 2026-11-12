# Indicadores Evals

**Qué mide un experimento para optimizar procesos y costos.**

**Versión 1.0 · 2026-11-11 · Estado: definición para tener en cuenta (ningún experimento se ha corrido todavía).**

## Índice

1. Introducción
2. Indicador principal: costo por tarea completada con calidad sostenida
   - 2.1 Qué es
   - 2.2 Cómo sería el experimento
   - 2.3 Qué resultado entregaría
   - 2.4 Para qué se hace
   - 2.5 Cómo se podría mejorar el resultado
3. Los indicadores que entrega el experimento
4. Experimentos para optimizar procesos y costos
   - 4.1 Catálogo inicial
   - 4.2 La tarjeta de experimento
5. Dónde vive y qué falta
   - 5.1 Dónde vive
   - 5.2 Qué falta para medirlos

## 1. Introducción

Un **experimento** de evals compara dos o más versiones de algo del sistema (un modelo, un prompt, un contexto, un paso del flujo) con **la misma prueba**, y entrega números para decidir cuál adoptar.

Esta página define **qué números entrega**, empezando por el principal: el **costo por tarea completada con calidad sostenida**. Responde a los dos objetivos del proyecto: gastar menos tokens y tener mejores procesos, tanto en los agentes de la fábrica como en los repositorios que entren.

Es una definición para tener en cuenta y decidir. Todavía **no se ha corrido ningún experimento real**: los números de los ejemplos están marcados y no son mediciones.

## 2. Indicador principal: costo por tarea completada con calidad sostenida

> `costo por tarea completada = costo total de todos los intentos (agente, juez y reintentos) ÷ tareas completadas con calidad igual o mayor al umbral`

> calidad sostenida: una variante solo cuenta si su calidad no baja más de **1 punto** frente a la línea base. Un ahorro que cuesta calidad no es un ahorro.

### 2.1 Qué es

Es lo que cuesta cada resultado que **sí sirve**, no cada llamada. Una llamada barata que obliga a repetir no ahorra nada.

La palabra «sostenida» pone la condición: el número solo vale si la calidad no se cayó. Por eso el indicador viene siempre con dos cifras: cuánto cuesta y cuánto vale lo que se obtuvo.

La teoría de evals del proyecto lo llama el «indicador estrella de costos» (`evals-teoria.md`, 5.15) y dice que sirve para comparar modelos: el más barato por intento puede salir más caro por tarea aprobada.

### 2.2 Cómo sería el experimento

1. **Elegir la perilla.** Una sola cosa cambia por experimento (regla 12 del piso). Ejemplo: el modelo del Revisor de seguridad, de Opus a Sonnet.
2. **Fijar la prueba.** Entre 6 y 10 pasos con respuesta verificable, siempre los mismos: una foto fija de un repositorio en un commit, un trabajo con fallas conocidas, un secreto sembrado a propósito.
3. **Medir la línea base.** Correr la prueba con la versión actual y guardar sus indicadores antes de cambiar nada.
4. **Correr las variantes.** Cada variante con exactamente la misma entrada, **3 veces** cada una. El ejecutor ya acepta el modelo como parámetro y corre en la máquina local con el plan de Juanse.
5. **Calificar.** Con la rúbrica del paso. Lo verificable por código (¿encontró el secreto sembrado?) se califica por comparación exacta, sin juez; lo abierto lo califica un modelo distinto del que se prueba.
6. **Calcular los indicadores.** Un script determinístico, sin llamar a Claude, lee las trazas y las calificaciones y calcula la tabla de la sección 3.
7. **Decidir.** La variante gana si cumple la regla de decisión (indicador 10). Se anota en la tabla de modelos y se guarda el resultado con su fecha.

**Cuánto costaría**

Seis pasos × tres modelos × tres repeticiones son **54 corridas**. Con pasos mínimos, solo los pasos cuestan unos US$3,6 a 4,1 estimados por Claude Code; con un juez Opus calificando todo, unos **US$12**. Calificando por código lo verificable, baja a un rango de US$4 a 7.

Con pasos reales, que son más largos, de 3 a 5 veces eso. Son estimados de Claude Code, no una factura: con un plan de suscripción lo que cuenta es el consumo del límite. No se corre sin visto bueno de Juanse.

### 2.3 Qué resultado entregaría

El experimento entrega una tabla con una fila por variante y los indicadores en columnas, el ganador resaltado y una decisión escrita. Para leerla, este es un **ejemplo inventado, no una medición**:

| Variante | Corridas | Aprobadas | Calidad | Costo total (US$) | Costo por tarea completada (US$) | Ahorro | ¿Cumple? |
|---|---|---|---|---|---|---|---|
| Opus (línea base) | 18 | 17 | 92,0 | 2,70 | 0,159 | — | Línea base |
| Sonnet | 18 | 16 | 91,4 | 1,17 | 0,073 | −54 % | Sí: calidad −0,6 (dentro de 1 punto) |
| Haiku | 18 | 9 | 70,0 | 0,40 | 0,044 | −72 % | No: calidad −22 puntos |

- Haiku sale el más barato por tarea, pero **pierde por calidad**: aprueba la mitad de las tareas y rompe la tolerancia de 1 punto. No se adopta.
- Sonnet ahorra un 54 % por tarea y la calidad cae 0,6 puntos, dentro de la tolerancia. Es el candidato a «modelo mínimo suficiente» para ese paso, y se confirma con consistencia (indicador 9) antes de decidir.
- Como referencia real (no del experimento): con los costos estimados que ya medimos, pasar los 3 agentes que hoy usan Opus a Sonnet bajaría el costo de un recorrido mínimo entre un 18 % y un 33 %. Ese es el techo del ahorro posible por cambiar de modelo; el experimento dice cuánto de eso se puede cobrar sin perder calidad.

### 2.4 Para qué se hace

1. **Justificar con datos.** Hoy los 3 Opus se pagan por una regla. El experimento dice si Sonnet alcanza en cada rol.
2. **Gastar menos tokens**, que es el objetivo 1: cambiar de modelo es una de las palancas más fuertes y esta es la forma de probarla sin suposiciones.
3. **Medir la repetibilidad:** como la temperatura no se puede fijar con Claude Code, las repeticiones dicen cuánto varía una respuesta.
4. **Mejorar los repositorios, objetivo 2:** el mismo método, con las pruebas de cada repositorio, produce su «antes y después».
5. **Alimentar las rúbricas y el Loop 4:** el criterio «modelo mínimo suficiente, probado» del enfoque de tokens apunta a este resultado, y el analista de trazas podrá proponer el siguiente experimento.

### 2.5 Cómo se podría mejorar el resultado

1. **Bajar el costo de cada intento.** Un modelo menor donde alcance; reutilizar el prompt fijo (caché); pasar menos contexto entre pasos; pedir salidas más cortas; menos turnos por paso.
2. **Subir la aprobación al primer intento.** Fichas (prompts) más claras y con ejemplos; rúbricas con criterios verificables; la herramienta correcta disponible; salida con esquema para evitar reformateos.
3. **Evitar reintentos y vueltas.** Salida estructurada, topes de turnos y de tokens, y una condición de parada clara. Cada vuelta evitada baja el costo por tarea completada.
4. **Cambiar una sola perilla por ciclo.** Si se cambian dos cosas a la vez no se sabe cuál produjo la mejora. Los ganadores se combinan después, cada uno medido.
5. **Combinar por tipo de paso.** El modelo menor en los pasos sencillos y el potente solo donde la decisión es difícil de deshacer. Es el resultado esperado del primer experimento.
6. **Reducir el ruido.** Más casos y más repeticiones. Con 3 repeticiones se reporta rango y consistencia, no solo el promedio, y un ahorro dentro del ruido no se declara ganador.

## 3. Los indicadores que entrega el experimento

El **1** es el principal; los demás lo explican y lo condicionan. La columna «Teoría» remite a las fórmulas de `evals-teoria.md`.

| Nº | Indicador | Cómo se calcula | Para qué sirve | Teoría | Hoy |
|--:|---|---|---|---|---|
| 1 | **Costo por tarea completada con calidad sostenida** | Costo total de todos los intentos ÷ tareas completadas con calidad ≥ umbral, siempre que la calidad no baje más de 1 punto frente a la línea base | El indicador principal: responde si ahorramos sin perder | 5.15 | ◐ Parcial |
| 2 | **Ahorro %** | (costo por tarea de la línea base − costo por tarea de la variante) ÷ costo por tarea de la línea base | Lo que baja el costo, en porcentaje | 5.15 | ◐ Parcial |
| 3 | **Calidad (0 a 100)** | Criterios de la rúbrica cumplidos ÷ total; con defectos sembrados, cuántos encontró y cuántos falsos positivos dio | Saber si el resultado sirve | 5.1 y 5.2 | ❌ Falta |
| 4 | **Calidad sostenida (diferencia en puntos)** | Calidad de la variante − calidad de la línea base. La tolerancia es de 1 punto | El freno: impide aceptar un ahorro que cuesta calidad | 5.2 | ❌ Falta |
| 5 | **Costo por paso** | Tokens nuevos más caché y costo estimado por Claude Code | Ver dónde se gasta | 5.15 | ✅ Se mide hoy |
| 6 | **Tiempo por paso** | Segundos por paso; mediana (p50) y percentil 95 | La parte de «proceso»: cuánto se espera | 5.14 | ✅ Se mide hoy |
| 7 | **Turnos por paso** | Cuántas vueltas dio el agente dentro del paso | Detectar pasos que dan demasiadas vueltas | 5.10 | ✅ Se mide hoy |
| 8 | **Tasa de éxito** | Pasos que terminan sin error, sin agotar turnos y sin fallar ÷ pasos totales | Fiabilidad del proceso | 5.16 | ✅ Se mide hoy |
| 9 | **Consistencia** | Qué tanto varía el resultado en las repeticiones: porcentaje de repeticiones dentro de ±1 punto de la mediana | La repetibilidad que la temperatura no deja fijar | — | ❌ Falta |
| 10 | **Decisión** | La variante gana si calidad ≥ línea base − 1 punto, ahorra algo y su consistencia es ≥ 80 % | Convertir los números en una decisión escrita | — | ❌ Falta |

## 4. Experimentos para optimizar procesos y costos

El mismo molde sirve para cualquier optimización, no solo de modelos, y para los repositorios con sus propias pruebas.

### 4.1 Catálogo inicial

| Id | Experimento | Perilla | Para qué |
|---|---|---|---|
| E01 | Modelo por rol | Opus, Sonnet o Haiku | Gastar menos por paso |
| E02 | Versión de la ficha | Prompt v1 contra v2 | Mejor calidad o menos tokens |
| E03 | Contexto | Qué se pasa entre pasos | Menos tokens de entrada |
| E04 | Caché | Con o sin reutilizar el prompt fijo | Menos costo por llamada |
| E05 | Flujo | Quitar o juntar pasos | Menos pasos y vueltas |

### 4.2 La tarjeta de experimento

1. Hipótesis (por ejemplo: «Sonnet alcanza en el Revisor de seguridad»)
2. La única perilla que cambia
3. Línea base, medida antes
4. Variante o variantes
5. La prueba: el conjunto fijo de casos
6. Indicadores de la sección 3
7. Resultado y decisión: adoptar, descartar o repetir

## 5. Dónde vive y qué falta

### 5.1 Dónde vive

| Pieza | Dónde | Dueño |
|---|---|---|
| El experimento (casos, corridas y resultados) | Evals: `3-claude/evals/`, la ruta del Evaluador de IA | Evaluador de IA |
| El script que corre las variantes | `3-claude/agentes-sdk/` (llama a Claude) | Evaluador de IA |
| El cálculo de los indicadores | Un script determinístico, sin llamadas a Claude | Evaluador de IA |
| La tabla con el modelo elegido por rol | `3-claude/arnes/topes/` | Ingeniero de modelo y costo |
| Cómo se ve | Panel de La fábrica: el experimento en «5 · Evals» (pestaña «Experimentos») y la tabla de modelos en «3 · LLM» | Gemini lo dibuja; Claude publica los datos |

### 5.2 Qué falta para medirlos

1. **Calidad** (3 y 4): necesita la primera corrida real y las rúbricas medidas.
2. **Costo por tarea completada** (1 y 2): necesita saber qué tareas aprobaron, o sea, la calidad.
3. **Consistencia** (9): necesita repeticiones del mismo paso.
4. **Decisión** (10): necesita lo anterior.
5. **El script de cálculo y la tarjeta de experimento**: por construir, gratis (no llaman a Claude).
6. **El bloque de datos del panel** (`experimentos`): toca el contrato y va en una rama `humano/`.

Relacionado: `Documentación/Evals/evals-teoria.md` (las 16 fórmulas), decisiones A44 (rúbricas) y P32 (enfoque de rúbricas) en `DECISIONES.md`.
