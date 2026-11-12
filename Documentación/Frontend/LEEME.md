# Frontend

Documentación de teoría de **Frontend**: la ruta para aprender y construir todo lo que la persona ve y toca en una aplicación (HTML, CSS, JavaScript, UX, UI y branding, frameworks, paneles, widgets y dashboards, movimiento y 3D, calidad profesional) y un proyecto final de un front que conversa con una oficina 3D de agentes de IA. Es contexto del proyecto, para quien diseñe, construya o revise trabajo visual. Gemini dibuja lo visual; este pensum es la referencia de qué hay que dominar y qué nivel de calidad se espera.

Cada documento está en dos versiones: el `.md` es la que leen los agentes (menos tokens) y el `.html` es la misma versión para leerla en el navegador, con una demostración interactiva. Si cambia el HTML, hay que regenerar el `.md`.

| Archivo | Qué es |
|---|---|
| [pensum-frontend_v1.1_2026-11-12.md](pensum-frontend_v1.1_2026-11-12.md) | **El pensum de punta a punta:** 8 fases (de la web y el entorno hasta el nivel experto), 46 temas con qué dominar, herramientas, tips de calidad visual y el aporte de UI y UX en cada uno, un checklist de calidad visual y el proyecto final |
| [pensum-frontend_v1.1_2026-11-12.html](pensum-frontend_v1.1_2026-11-12.html) | El mismo pensum con su formato original y la demostración interactiva de la oficina 3D |

## Cómo se trajo (2026-11-12)

El documento vino de una descarga de Juanse. Antes de dejarlo aquí se le quitó lo que podía mezclar contextos de otros proyectos:

- **Se quitaron 23 de los 46 ejemplos reales**, los de un sector concreto (constructoras, inmobiliarias, ERP, facturas, cotizaciones, cartera, cobranza, prospectos, obras). Se dejaron los 23 generales, que sirven para entender el concepto sin importar el negocio.
- **Se neutralizó la demostración interactiva:** sus cuatro agentes eran de leads, cobranza, reportes y atención de clientes, con datos de constructoras. Ahora son Entrada, Revisión, Reportes y Atención, con datos de ejemplo sin sector.
- **Se cambiaron unas pocas frases sueltas** que mencionaban un sector (por ejemplo «Crear cotización» ahora es «Guardar cambios») y la ruta de ejemplo `/oficina/leads` ahora es `/oficina/entrada`.
- **Se quitaron del `.md` los caracteres invisibles** que el HTML trae entre sus letras (más de 11.000): no se ven, pero ensucian la búsqueda del RAG y gastan tokens. El HTML los conserva tal como vino.

## A tener en cuenta

- El pensum recomienda un stack (React, Next.js, TypeScript y Tailwind). La app visual de este proyecto (`1-gemini/visual/app`) usa Vite y JavaScript sin framework: son decisiones distintas. El pensum es teoría de referencia, no una regla de cómo se construye aquí.
- La etiqueta del encabezado del HTML dice «Versión 1.0» y el nombre del archivo dice `v1.1`. Se dejó como vino.
- Para que `buscar-conocimiento` encuentre estos documentos hay que reindexar el RAG.
