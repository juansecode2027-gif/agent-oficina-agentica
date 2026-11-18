# Casos de prueba por piso

El **examen fijo** de cada departamento: la misma tarea, el mismo punto de partida y la misma forma de calificarla. Sin él, cada corrida es una tarea distinta y no se puede decir si un cambio mejoró o empeoró. Con él se puede medir una línea base, comparar versiones (`comparador.py`, A67), calibrar al juez y probar el router.

No es lo mismo que el golden set del RAG (`3-claude/rag/evals/`), que mide si el **buscador** encuentra el documento correcto. Estos casos miden el **trabajo del departamento**. Decisión A69.

## Primera ola: pruebas pequeñas

| Caso | Piso | Tamaño | Qué prueba | Estado |
|---|---|---|---|---|
| [f01](frontend-ux/f01.md) | Frontend | Pequeño | Mejorar un componente respetando el branding, la estructura y el stack que ya tiene el repositorio | Escrito, sin correr |
| [f02](frontend-ux/f02.md) | Frontend | Mediano | Pasar un artefacto a Tailwind y CSS Modules con un branding | Escrito, sin correr |
| [f03](frontend-ux/f03.md) | Frontend | Pequeño | Un encargo al que le falta el stack: el piso debe preguntar, no inventar | Escrito, sin correr |
| [ai01](ai-engineering/ai01.md) | AI Engineering | Mediano | Crear el agente que un repositorio mínimo necesita | Escrito, sin correr |
| [ai02](ai-engineering/ai02.md) | AI Engineering | Mediano | Mejorar un agente por tokens | Escrito, sin correr |
| [ai03](ai-engineering/ai03.md) | AI Engineering | Mediano | Mejorar un agente por procesos | Escrito, sin correr |
| [ai04](ai-engineering/ai04.md) | AI Engineering | Mediano | Mejorar el RAG de la oficina (el encargo de prueba de siempre, formalizado) | Escrito, sin correr |
| [b01](backend-apis/b01.md) | Backend | Pequeño | Agregar un endpoint con validación | Pendiente de permisos, rúbricas y repositorio |
| [b02](backend-apis/b02.md) | Backend | Mediano | Corregir una ruta insegura | Pendiente de permisos, rúbricas y repositorio |

## Reglas de los casos

1. **Solo datos inventados.** Ningún dato real, ningún secreto, ninguna llave.
2. **Código solo en un repositorio de prueba hecho a propósito, y ficticio.** Viven en `3-claude/evals/repos-de-prueba/` y `materializar.py` los vuelve repositorios de Git fuera de este. Instalar dependencias y compilar está autorizado únicamente ahí. Más adelante los casos se repiten con repositorios reales (P50).
3. **La meta con número se escribe antes de la primera corrida y no se cambia** (así no se ajusta la vara a los resultados). Donde dice «por fijar», se completa con la línea base y se anota la fecha.
4. **Un caso no se edita después de medir.** Un cambio es una versión nueva del caso (`version` en el encabezado), y las comparaciones se hacen entre corridas de la misma versión.
5. **Cada corrida se lanza con `--caso <id>`** (`correr_fabrica.py <piso> --caso f01 --real`). Para comparar dos versiones de algo hacen falta al menos 3 corridas por lado.
6. **Cada corrida real gasta del plan.** Se hace solo con el visto bueno de Juanse.

## Más adelante: casos robustos

Estos son pequeños a propósito, para tener una línea base barata. Después vienen los robustos:
- **Reestructurar el arnés de un agente** (su contexto, su salida estructurada, sus topes o sus pasos) y medir si mejoran los evals.
- **Cambiar los parámetros de un agente** (modelo, tope de tokens, ficha, rúbrica) sobre el mismo caso, como experimento A/B con el comparador.

Condición para empezar: línea base con al menos 3 corridas por caso pequeño y el juez calibrado. Queda como P49 en `DECISIONES.md`.

## Dónde queda lo que se mide
El resumen limpio de cada corrida va a `3-claude/evals/historial/` (en Git). Las trazas crudas y los documentos de los agentes se quedan solo en el computador de Juanse: conviene el respaldo mensual a un disco externo (`respaldo.py <disco>` y luego `--verificar`).
