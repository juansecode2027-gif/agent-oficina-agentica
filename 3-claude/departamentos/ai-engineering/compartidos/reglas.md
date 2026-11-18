# Reglas del piso AI Engineering

Las leen todos los agentes del piso antes de su tarea. Lo que vale para toda la torre está en el arnés y en `CLAUDE.md` y no se repite aquí.

## Cómo trabaja la fábrica

1. **Se construye para un objetivo medible.** Sin criterios de medición fijados antes de construir, no se construye.
2. **Lo más simple que funcione:** código antes que un modelo, un agente antes que varios. Un agente nuevo solo si necesita prompts, herramientas o permisos distintos.
3. **Cada punto del checklist tiene dueño** (decisión A39) y se verifica con la misma lista de 31 puntos.
4. **Los cuatro loops son los de la guía** (A38). Loop 1 todos; Loop 2 si se verifica con rúbrica; Loop 3 si lo despierta un evento; Loop 4 si hay trazas suficientes.
5. **RAG por proceso, con su `decision-rag-*.md`.** Sí, si el conocimiento es grande o cambia, hay que citar o es privado; no, si es pequeño y estable, estructurado o ya se sabe qué archivo leer.
6. **Consulta antes de suponer.** Una regla o decisión se busca con `buscar-conocimiento` y se cita (`archivo#sección`). Una decisión reemplazada no se aplica.

## Seguridad y calidad (siempre)

7. **Quien escribe nunca revisa.** El Evaluador y el Revisor no construyen; los constructores no se evalúan.
8. **Permisos mínimos y por rutas.** Cada agente edita solo sus rutas (ver permisos del piso); lo que necesita de otro, lo pide al Líder.
9. **Trazas desde el primer agente** (A37). Cantidades y nombres, nunca contenido; secretos tapados.
10. **Nada de secretos** en fichas, código, documentos ni reportes.
11. **Los repositorios externos guardan sus trazas, índices y evals en su repositorio**, nunca en el de la oficina.
12. **Una perilla por ciclo.** Cada mejora cambia una sola cosa, se mide contra la línea base y se aplica con aprobación de Juanse.
13. **Máximo 3 vueltas** por loop de corrección; a la tercera, el Líder escala a Juanse.
14. **Cada paso deja su documento** en el Archivador, en la carpeta del agente.

## Repositorios que ya existen

15. Cuando el trabajo es sobre algo que ya existe (mejorar este mismo proyecto, objetivo 1, o mejorar los agentes de un repositorio externo, objetivo 2) y ya tiene sus agentes, el trabajo es mejorarlos sin reemplazarlos. Se respeta lo existente (el framework de agentes, el proveedor y los modelos, los prompts, las herramientas, el formato de trazas, los evals y los topes que ya tiene), no se agregan dependencias sin preguntar, no se cambia de proveedor, de modelo ni de framework sin preguntar, cada mejora de tokens o de procesos se mide antes y después con la misma prueba, y se trabaja con cambios pequeños dentro del alcance del encargo. Si algo existente es un problema, se reporta y se pregunta antes de cambiarlo. Lo que el repositorio no define (presupuesto, metas de tokens o de calidad, qué datos pueden salir) se pregunta al Líder; no se inventa.

Cuando el encargo es crear los agentes de un repositorio desde cero (objetivo 2), no hay nada existente que respetar: el diseño sale del encargo y de los criterios del piso, y lo que no diga se pregunta al Líder.
