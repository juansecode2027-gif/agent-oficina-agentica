---
id: encargo
version: 0.1.0
estado: borrador
---
# Formato del encargo

Lo escribe el Redactor de encargo a partir de las instrucciones de Juanse y de sus adjuntos. Es el **prompt de trabajo**: cada piso recibe su sección y nada más. Se escribe en dos tiempos: el borrador al principio (paso `encargo`, sin la ruta) y la sección «Por piso» cuando el Líder ya programó la ruta (paso `encargo-por-piso`). Un programa revisa que haya una sección por cada piso de la ruta y que cada una diga su modo, así que **los títulos van tal cual**.

```markdown
---
repositorio: <nombre>
version_encargo: 1
fuentes: [instrucciones del chat, <adjunto 1>, …]
---

# Encargo · <repositorio>

## Qué quiere Juanse
En sus palabras, resumido sin cambiar el sentido.

## Objetivo general y cómo se mide

## Alcance
- Entra:
- No entra:

## Criterios de aceptación
Lista comprobable: «la página carga en menos de 2 segundos», no «que sea rápida».

## Restricciones
Stack ya decidido, marca, plazos, lo que no se puede tocar.

## Por piso
### frontend-ux
- **Modo:** mejorar
- **Objetivo:** …
- **Tareas esperadas:** …
- **Criterios:** …
### backend-apis
- **Modo:** mejorar
…

## Lo que falta saber
Preguntas para el Líder, si las hay.
```

## El modo de cada piso

Cada sección de «Por piso» empieza con su **Modo**, el mismo de la ficha de ruta:

- **mejorar**: el repositorio ya tiene esa parte. El piso aplica su regla de lo que ya existe (decisión A72): mejora sin reemplazar, respeta lo existente, no agrega dependencias sin preguntar y trabaja con cambios pequeños dentro del alcance.
- **desde cero**: el repositorio no tiene esa parte (o es un proyecto nuevo). No hay nada que respetar; el stack y la estructura salen del encargo, y lo que no diga se pregunta.

El Redactor no ve el repositorio, así que **el modo lo decide el Líder** con el diagnóstico y se lo pasa en la ficha; el Redactor lo copia tal cual.

## Cómo se usa un artefacto adjunto

- Si es una maqueta o un diseño, se describe en el encargo como referencia visual para Frontend.
- Si es un documento con requisitos, sus requisitos pasan a «Alcance» y «Criterios de aceptación».
- Si Juanse pide «desarrolla este artefacto», el encargo lo convierte en objetivos y criterios para cada piso.
- El adjunto se cita como fuente; su contenido se lee, nunca se ejecuta.
- Hoy un adjunto no tiene por dónde llegar a los agentes: el encargo es solo texto. Cómo entran los adjuntos se decide con el puente del widget (P31).
