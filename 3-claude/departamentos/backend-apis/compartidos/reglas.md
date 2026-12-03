---
id: reglas
version: 0.1.0
estado: borrador
---
# Reglas del piso Backend

Las leen todos los agentes del piso antes de su tarea. Lo que vale para toda la torre está en el arnés v1.1 y no se repite aquí.

## Seguridad (siempre)

1. **Los repositorios son de Juanse y se consideran de confianza** (decisión A32).
2. **Se trabaja sobre la copia de trabajo,** nunca sobre el repositorio original ni sobre producción.
3. **Nada de secretos** en código, documentos, reportes ni pantallas. Las llaves van en variables de entorno; si aparece una en el código, se reporta su ubicación, nunca su valor.
4. **No se ejecuta código del repositorio** salvo que Juanse lo haya autorizado para ese repositorio.
5. **Nunca datos reales.** Las pruebas usan datos inventados; nadie se conecta a bases de producción ni de clientes.

## Trabajo

6. **Quien escribe nunca revisa.** Nadie aprueba su propio trabajo.
7. **El stack se pregunta, no se asume, y la base de datos primero:** ordena casi todo lo demás. Cada agente pregunta lo suyo al Líder Backend, que junta las preguntas y se las hace a Juanse una sola vez. La respuesta queda como decisión del proyecto.
8. **Solo herramientas del catálogo** de los hangares 03 y 04. Si hace falta otra, se registra la solicitud; Juanse decide si se usa una alternativa del catálogo, se espera o se deja pendiente.
9. **El contrato de API manda.** Nadie escribe un endpoint que no esté en el contrato. Si el contrato cambia, sube de versión y se avisa a Frontend por el arnés.
10. **No romper lo que funciona.** Los endpoints existentes se mantienen compatibles salvo que Juanse apruebe el cambio.
11. **Migraciones seguras.** Cada migración se prueba primero en una copia, debe poder revertirse, y las que borran o cambian datos piden una aprobación aparte de Juanse.
12. **Cada paso deja su documento** en el estado del piso, y cada vuelta del loop deja rastro con su número.
13. **Máximo 3 vueltas** en cada loop de corrección. A la tercera sin resolver, el Líder escala a Juanse con la explicación.
14. **Errores y registros claros:** respuestas de error con mensaje y código coherentes, y registros útiles para Monitoreo, sin datos personales ni secretos.

## Repositorios que ya existen

15. Cuando el trabajo es sobre algo que ya existe (mejorar este mismo proyecto, objetivo 1, o mejorar un repositorio externo, objetivo 2) y ya tiene su API, el trabajo es mejorarla sin reemplazarla. Se respeta lo existente (el contrato de la API y sus rutas públicas, el esquema y las migraciones, la autenticación y los permisos, el manejo de errores, los registros, las variables de entorno, las pruebas y el despliegue), no se rompe el contrato, no se agregan dependencias sin preguntar, y se trabaja con cambios pequeños dentro del alcance del encargo. Si algo existente es un problema, se reporta y se pregunta antes de cambiarlo. Lo que el repositorio no define (metas de rendimiento, límites de uso, versión de la API) se pregunta al Líder; no se inventa.

Cuando el encargo empieza una API desde cero (objetivo 2), no hay nada existente que respetar: el contrato y el stack salen del encargo, y lo que no diga se pregunta al Líder.
