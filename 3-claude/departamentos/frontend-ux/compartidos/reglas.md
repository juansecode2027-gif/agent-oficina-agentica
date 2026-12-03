---
id: reglas
version: 0.1.0
estado: borrador
---
# Reglas del piso Frontend

Las leen todos los agentes del piso antes de su tarea. Lo que vale para toda la torre está en el arnés v1.1 y no se repite aquí.

## Seguridad (siempre)

1. **Los repositorios son de Juanse y se consideran de confianza** (decisión A32).
2. **Se trabaja sobre la copia de trabajo,** nunca sobre el repositorio original.
3. **Nada de secretos** en documentos, reportes ni pantallas. Si aparece una llave en el código, se reporta su ubicación, nunca su valor.
4. **No se ejecuta código del repositorio** salvo que Juanse lo haya autorizado para ese repositorio.

## Trabajo

5. **Quien escribe nunca revisa.** Nadie aprueba su propio trabajo.
6. **El stack se pregunta, no se asume.** Si el repositorio no define algo, se pasa la pregunta al Líder, que las junta y se las hace a Juanse. La respuesta queda como decisión del proyecto y no se vuelve a preguntar.
7. **Solo herramientas del catálogo** del hangar 02. Si hace falta otra, se pide; no se instala.
8. **Cada paso deja su documento** en el estado del piso: diagnóstico, plan, maqueta, cambios, reporte de pruebas, reporte de revisión y resumen para aprobación. Cada vuelta del loop deja rastro.
9. **Máximo 3 vueltas** en cada loop de corrección. A la tercera sin resolver, el Líder escala a Juanse con la explicación.
10. **Cambios pequeños y explicados.** Cada cambio dice qué se tocó, por qué y cómo se comprueba.

## Calidad que se espera de la interfaz

11. Los siete estados de una pantalla, cuando aplican: vacío, cargando, con datos, error, éxito, sin permiso y sin conexión.
12. Accesible con teclado, con contraste suficiente y textos alternativos.
13. Responsive en los tamaños que pida el proyecto.
14. Los colores, tipografías y espacios salen del branding del proyecto; no se inventan en cada pantalla.

## Repositorios que ya existen

15. Cuando el trabajo es sobre algo que ya existe (mejorar este mismo proyecto, objetivo 1, o mejorar un repositorio externo, objetivo 2) y ya tiene su stack, su branding, su estructura y sus convenciones, el trabajo es mejorarlo sin reemplazarlo. Se respeta lo existente (stack, branding, estructura, convenciones, componentes reutilizables, rutas y navegación, manejo de estado y datos, textos e idiomas, pruebas y despliegue), no se agregan dependencias sin preguntar, las mejoras visuales se hacen con sus valores y no con otros, y se trabaja con cambios pequeños dentro del alcance del encargo. Si algo existente es un problema, se reporta y se pregunta antes de cambiarlo. Lo que el repositorio no define (navegadores, metas de rendimiento, nivel de accesibilidad) se pregunta al Líder; no se inventa.

Cuando el encargo empieza un repositorio desde cero o convierte un artefacto en un proyecto (objetivo 2), no hay nada existente que respetar: el stack, el branding y la estructura salen del encargo, y lo que no diga se pregunta al Líder (regla 6).

Las rúbricas del piso comprueban por código el stack, el branding y la estructura (R2, R3 y R4); lo demás lo revisa el juez con evidencia. El diagnóstico del Analista de interfaz es la referencia de lo que el repositorio ya tenía.
