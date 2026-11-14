# Kit de medición por departamento

**Versión 1.0 · 2026-11-13 · Propuesta de Claude para que Juanse la apruebe. No construye nada.**

## 1. Para qué sirve

El objetivo es **entrenar a cada departamento para que cada vez sea más óptimo**: que gaste menos tokens, que se equivoque menos y que entregue mejor trabajo.

Con Claude, «entrenar» no quiere decir cambiar el modelo por dentro. Quiere decir **mejorar con evidencia lo que rodea al modelo**:

| Lo que se mejora | Dónde vive | Ejemplo |
|---|---|---|
| Las instrucciones de cada agente | Su ficha en `departamentos/<piso>/agentes/` | Quitarle pasos que no usa, aclarar qué entrega |
| Cómo se califica su trabajo | Las rúbricas del piso | Un criterio que el código puede comprobar solo |
| El modelo de cada agente | La ficha y el router | Pasar un agente de Opus a Sonnet si la calidad se mantiene |
| Sus herramientas | `arnes/permisos-por-rol/<piso>.json` | Quitarle una que nunca usa |
| Su memoria | El RAG (`3-claude/rag/`) | Que encuentre la regla correcta sin leer archivos enteros |

Quien hace esas mejoras es la **fábrica de AI Engineering** (A39): construye y mejora los agentes de los demás pisos. Cada mejora la apruebas tú.

## 2. El ciclo de mejora

| # | Paso | Qué ocurre | Hoy |
|---|---|---|---|
| 1 | Medir | Cada corrida deja tokens, costo, devoluciones, fuentes falsas y calificación en el historial (A48) | ✅ Sirve a cualquier piso |
| 2 | Diagnosticar | El tablero de Agentes muestra qué agente gasta más, a cuál le devuelven el trabajo y quién inventa fuentes (A60) | ✅ Cubre los 8 departamentos |
| 3 | Proponer un cambio | AI Engineering propone una versión nueva de una ficha, una rúbrica o un modelo | ◐ Falta la primera corrida real |
| 4 | Probar | Se corre el mismo caso con la versión vieja y con la nueva, y se comparan | ❌ Faltan los casos y el comparador |
| 5 | Aprobar y versionar | Tú apruebas y el registro anota qué versión rige (A49) | ✅ |
| 6 | Repetir solo | Una mejora periódica sin que la pidas (Loop 3) | ❌ Aplazado (P35) |

Los pasos 1, 2 y 5 ya son comunes a todos los departamentos. **Lo que cambia de un departamento a otro es el paso 4: qué significa «bien hecho» en su trabajo.** Eso es este kit.

## 3. Lo común y lo propio

**Lo común (ya existe, no se toca por departamento):** el motor y su grafo, los loops 1 y 2 (ejecución y correcciones, hasta 3 vueltas), el rechazo que reabre, los topes, las trazas, el historial, el registro de versiones, el verificador de fuentes, el tablero y el respaldo.

**Lo propio (el kit, se escribe una vez por departamento):** las cinco piezas de la sección 4.

Ejemplo de hoy: Frontend ya corre con el motor (su grafo de 12 pasos sale con `correr_fabrica.py frontend-ux`), pero **sin criterios ni rúbricas**. El Loop 2 existe, pero no tiene con qué calificar.

## 4. Las cinco piezas

### Pieza 1 · Criterios de éxito
- **Qué es:** cuándo una corrida del departamento salió bien, con un número.
- **Archivo:** `3-claude/departamentos/<piso>/criterios-de-exito.md`, una tabla Markdown con criterio, meta y cómo se mide. La de AI Engineering (A43) es el modelo.
- **Partes:** unos criterios **comunes** a todos los pisos (corrida aprobada, revisiones aprobadas al primer intento ≥ 70 %, vueltas ≤ 1, tokens dentro del tope, cero cambios fuera de las rutas permitidas, pruebas en verde) y unos **propios** del piso.
- **Ejemplo de Frontend:** accesibilidad AA, los 7 estados presentes en cada pantalla tocada, responsive en los tamaños pedidos, colores solo por tokens y pruebas de componentes en verde.
- **Para los evals:** permite el eval de **proceso y costo** («¿la corrida salió bien y cuánto costó?»).
- **Cambio de código necesario:** el lanzador hoy califica contra los criterios de AI Engineering (línea 90 de `correr_fabrica.py`). Hay que hacer que lea los del piso que corre. Es un cambio pequeño.

### Pieza 2 · Rúbricas
- **Qué es:** cómo se califica cada paso de revisión.
- **Archivo:** `3-claude/departamentos/<piso>/rubricas/<paso>.md`, con el mismo formato que las de AI Engineering: criterios con código (E1, E2…), si bloquean o no, quién es responsable de corregir y la columna **Comprueba** (`código` o `juez`, A54).
- **Ejemplo de Frontend:** tres rúbricas, una por paso de revisión: `revision-diseno.md`, `pruebas.md` y `calidad.md`.
- **Regla:** todo lo que se pueda comprobar con código, lo comprueba el código (por ejemplo, «las pruebas pasan» o «no hay colores escritos a mano»). El juez solo califica lo que necesita criterio.
- **Para los evals:** permite el eval de **calidad por paso**.

### Pieza 3 · Casos de prueba
- **Qué es:** los encargos típicos del departamento, con lo que se espera de ellos. Es la materia prima de los evals y lo que hace comparables dos versiones.
- **Archivo:** `3-claude/evals/<piso>/casos.json`, con la misma forma que el golden set del RAG (`3-claude/rag/evals/golden-biblioteca-oficina.json`):

```json
{
  "piso": "frontend-ux",
  "version": "0.1.0",
  "repositorio": "<repositorio de prueba de Juanse>",
  "casos": [
    {
      "id": "f01",
      "encargo": "Agregar una pantalla de perfil con sus 7 estados",
      "categoria": "pantalla-nueva",
      "tamano": "pequeno",
      "esperado": ["criterios de éxito que deben quedar en ✅", "archivos que se espera que cambien"],
      "no_debe": ["cambiar archivos fuera de src/", "instalar paquetes sin aprobación"]
    }
  ]
}
```

- **Cuántos:** de 3 a 5 por departamento para empezar. **Pequeños y repetibles**, para que cada corrida gaste poco y la comparación sea justa.
- **Para los evals:** sin casos no hay eval de **comparación entre versiones**. Esta pieza activa el candidato P16 (evals propios por oficina).

### Pieza 4 · Reglas del router
- **Qué es:** qué agente podría usar un modelo más barato y qué pasos se pueden saltar según el tamaño del encargo.
- **Archivo:** las reglas del piso en el formato de `3-claude/arnes/topes/reglas-router.json` (A50, A57).
- **Cuándo:** **al final**, cuando haya datos. Primero en modo sombra (solo anota lo que haría), y se activa solo con 5 corridas o más y el experimento E01. Nunca se activa solo.

### Pieza 5 · Comparador de versiones (no existe: decisión de Juanse)
- **Qué es:** el programa que corre **el mismo caso** con la versión vieja y con la nueva de una ficha (o de una rúbrica, o de un modelo) y dice cuál ganó.
- **Cómo funcionaría:**
  1. Toma un caso de `casos.json` y dos versiones del registro (A49).
  2. Corre el caso con cada versión, cada uno en su copia de trabajo.
  3. Compara la calificación, los tokens, las devoluciones y las fuentes falsas.
  4. Escribe el resultado en `3-claude/evals/<piso>/comparaciones/`, como el informe del RAG en `rag/evals/resultados/`.
  5. **No aplica nada**: la versión ganadora la apruebas tú.
- **Costo:** dos corridas por caso. Con 3 casos son 6 corridas de un departamento. Gasta del plan y se corre solo con tu visto bueno.
- **Por qué importa:** es la pieza que **cierra el ciclo**. Sin ella se puede medir y diagnosticar, pero no probar que un cambio mejoró algo.
- **Estado:** candidato aplazado (P34). Su condición es tener las piezas 1 a 3 de al menos un departamento y una corrida real terminada.

## 5. Qué evals habilita el kit

| Tipo de eval | Qué responde | Lo hace posible | Hoy |
|---|---|---|---|
| Proceso y costo | ¿La corrida salió bien? ¿Cuánto costó? | Pieza 1 + historial | ◐ Solo AI Engineering tiene criterios |
| Calidad por paso | ¿El trabajo de cada agente cumple? | Pieza 2 | ◐ El juez no está calibrado |
| Fuentes | ¿El agente inventa? | Verificador de fuentes (A55) | ✅ Común a todos |
| Comparación entre versiones | ¿La versión nueva es mejor que la vieja? | Piezas 3 y 5 | ❌ |
| Modelo | ¿Un modelo más barato mantiene la calidad? | Piezas 3 y 5 + E01 | ❌ |

## 6. Antes de confiar en los números

1. **Calibrar al juez.** El juez es otro agente. Si no está calibrado, «mejorar» puede ser solo cambiar lo que el juez premia. Se hace con casos con defectos plantados, que Claude arma y Juanse revisa, unos 10 (pieza 3 del Loop 2). Va **antes** de comparar versiones.
2. **Juntar suficientes corridas.** Con 1 o 2 corridas, una mediana no dice nada. El router pide 5. Una comparación con un solo caso es una anécdota, no una prueba.
3. **No mover dos cosas a la vez.** Si cambian la ficha y el modelo en la misma comparación, no se sabe cuál mejoró. Una perilla por ciclo, como se hizo con el RAG (A56).

## 7. El orden, empezando por Frontend

| # | Paso | Gasta del plan | Necesita |
|---|---|---|---|
| 1 | Aprobar este kit | No | Tu visto bueno |
| 2 | Responder las 6 preguntas de Frontend (sección 9) | No | Tú |
| 3 | Claude escribe el encargo para AI Engineering | No | — |
| 4 | **Primera corrida real de AI Engineering:** escribe las piezas 1, 2 y 3 de Frontend y mejora sus fichas | Sí | Tu visto bueno |
| 5 | Hacer que el lanzador lea los criterios del piso que corre | No | — |
| 6 | Calibrar al juez | Sí, poco | Tu revisión de unos 10 casos |
| 7 | **Primera corrida de Frontend** sobre el repositorio de prueba | Sí | Tu visto bueno |
| 8 | Decidir el comparador (pieza 5) | — | Tu decisión |
| 9 | Repetir con Backend, Datos y Marketing digital con la misma plantilla | Sí | Tu visto bueno por departamento |

## 8. Dónde se guarda todo

Es el diseño de persistencia ya acordado (A48):
- **En Git:** el historial limpio de cada corrida (`3-claude/evals/historial/`), los criterios, las rúbricas, los casos y los informes de comparación.
- **Solo en tu equipo:** las trazas crudas y las copias de trabajo.
- **Cada mes:** respaldo al disco externo con `python -I 3-claude/arnes/respaldo.py <disco>` y luego `--verificar`.

## 9. Respuestas de Juanse para Frontend (2026-11-13)

| # | Punto | Respuesta |
|---|---|---|
| 1 | Repositorio de prueba | **Uno nuevo, hecho a propósito**: una app pequeña de React con defectos plantados (colores escritos a mano, pantallas sin estados, fallos de accesibilidad). Es repetible, gasta poco y sirve para los casos de prueba y para calibrar al juez. Lo arma Claude. Después, uno de Juanse para ver cómo rinde en lo real |
| 2 | Qué es «bien hecho» | Además de los criterios comunes (sección 4, pieza 1), **un criterio propio: compila y tipa sin errores** (el build pasa y TypeScript da 0 errores; lo comprueba el código). **Quedan fuera por ahora:** colores solo por tokens, accesibilidad AA y los 7 estados con responsive. Consecuencia: los defectos de color y accesibilidad que se planten en el repositorio de prueba no tendrán un criterio que los mida hasta que se sumen |
| 3 | Stack por defecto | **React 18 + Vite 5, TypeScript, React Router 6, Zustand, Tailwind + CSS Modules y Supabase JS** (A35). Sigue abierta una discrepancia: los estándares de revisión del proyecto mencionan solo CSS Modules. Se mantiene A35 |
| 4 | Encargos típicos (casos de prueba) | **Tres:** (a) pantalla nueva con sus estados; (b) pasar colores escritos a mano a tokens; (c) **el flujo real**: Juanse inyecta un artefacto (link y HTML, A33) y el grupo de Frontend lo convierte al stack con un branding específico. Hoy (b) solo se mide con el criterio de compilación, las pruebas y el juez |
| 4b | Brandings | Hoy el branding se pregunta en el paso 4 del proceso. Pasa a ser **un catálogo de brandings elegido según el tipo de proyecto** (landing, dashboard y otros). **Se empieza con uno**: el del dashboard (el sistema de color B con la plantilla shadcn). Los otros dos entran cuando Juanse los diseñe. Candidato aplazado: P36 |
| 5 | Herramientas | **Los permisos de `frontend-ux.json` quedan como están.** Cada paquete nuevo pide aprobación y la corrida sigue sin él (A42). No se agrega herramienta de capturas: el responsive, cuando se mida, será revisión del juez |
| 6 | Tope de gasto | **El de la fórmula del arnés: 520.000 tokens por corrida** ((7 agentes + 6) × 40.000), con 120.000 por paso y 30 turnos. Se ajusta después de ver la primera corrida |

### Respuestas sobre el kit
| # | Punto | Respuesta |
|---|---|---|
| 8 | Comparador de versiones (pieza 5) | **Aplazado (P34)** hasta tener criterios, rúbricas y casos de Frontend, el juez calibrado y una corrida real terminada |
| 9 | Presupuesto diario de tokens | **300.000, provisional.** Una corrida de AI Engineering (hasta 720.000) lo pasaría en un día y el tablero avisaría en ámbar y rojo. Se ajusta con el gasto real después de las primeras corridas |

### Lo que falta
7. **Aprobar el kit tal como está.** Se decide al leer este documento.

## 10. Lo que queda aplazado

Anotado en `DECISIONES.md`:
- **P34 · Comparador de versiones** (pieza 5).
- **P35 · Mejora periódica automática (Loop 3)**: que el ciclo corra solo, por ejemplo de madrugada. Lo aplazaste el 2026-11-12. Su condición es que el comparador exista y que haya mejoras aprobadas con evidencia en al menos un departamento.
