# Prompt para Gemini · Dashboard 21 · RAG Documentación

> Redactado por Claude el 2026-12-09 a pedido de Juanse. Contrato: `2-contrato/dashboard.md` §16.
> Datos: `2-contrato/datos-ejemplo/dashboard/ai-engineering/rag-documentacion.ejemplo.json` y `oficina-ai/rag-documentacion.ejemplo.json`.
> Referencia visual: `Documentación/RAG/Documentación RAG/dashboard-rag_v2.2_2026-12-08.html` (pestaña «Documentos» y, en «Pipeline y tablas», la sección «7. Tabla de ejemplo»). Úsala para la estructura; NO copies sus textos ni sus casos del CRM.

## Prompt

~~~~markdown
CONTEXTO
Trabajas SOLO en 1-gemini/. Dashboard web: 1-gemini/visual/dashboard (puerto 5174). Atlas: 1-gemini/visual/app.
Vas a construir el dashboard 21 · «Dashboard RAG Documentación»: cómo va el buscador de la documentación de la oficina (un RAG de tipo Documentos). Solo números: indicadores y una tabla. Nada de teoría ni explicaciones largas: la teoría ya vive en la documentación y se enlaza.

ANTES DE EMPEZAR
1. Haz commit de lo que tengas pendiente, dime qué era y espera mi confirmación. Prefijo [gemini] en los commits.
2. git fetch origin y git merge origin/main en una rama gemini/dashboard-21-rag-documentacion. Confirma que existen los dos ejemplos de arriba y que indice.ejemplo.json de AI Engineering trae el número 21.

DÓNDE APARECE
- Atlas, panel «Dashboards»: número 21, fase «Monitor · Vigilar», en «Viven en esta fase», clase Accionable, optimiza «Proceso». Agrégalo en dashboards_lista.js y dashboards_fases.js (queMirar: «Acierto de la búsqueda», «Indicadores pendientes»). Se abre en pestaña nueva: http://localhost:5174/?alcance=oficina-ai&route=rag-documentacion.
- Dashboard web: ruta `rag-documentacion` en el alcance oficina-ai y en el Atlas de AI Engineering.
- El nombre visible es exactamente «Dashboard RAG Documentación».

DATOS (no inventes ninguno ni los escribas en el código)
- Cascada de siempre: /__dashboard/real/<alcance>/rag-documentacion.json y, si no existe, el ejemplo con el aviso «datos de ejemplo». version !== 1: aviso y no se dibuja.
- La forma completa está en 2-contrato/dashboard.md §16.
- Un null se muestra «sin calificar» o «—», nunca 0 ni rojo.

QUÉ CONSTRUIR (dos pestañas, nada más)

Pestaña 1 · «Indicadores»
1. Los kpis arriba, como tarjetas: valor grande, unidad, meta (si viene) y detalle en una línea. null = «sin medir todavía».
2. Una barra con resumen_estados (cumplido, pendiente, puede esperar, antes de un cliente, no aplica) con su número.
3. Los 44 indicadores agrupados por las 8 familias (plegables), como la pestaña «Documentos» de la referencia. Por fila: n, indicador, meta, prioridad (chip) y estado:
   Cumplido ✓ verde · Pendiente ✕ rojo · Puede esperar 🕓 gris · Antes de un cliente 🔒 ámbar · No aplica — gris. `adelantado: true` agrega el chip «adelantado». El `detalle` va en texto pequeño debajo del estado.
4. Filtros: estado, prioridad, familia, buscador y «Solo pendientes».

Pestaña 2 · «Tabla»
1. La tabla de calificación con TODAS las columnas de bloques.tabla.columnas, agrupadas como la referencia: Orden · Caso · Qué y quién califica · Respuestas y búsqueda · 1 Código · 2 Juez LLM · Control · 3 Humano · Resultado.
2. Filtros arriba: Tipo de calificador, Estrato, Veredicto final, Dónde falló, y «Limpiar filtros». Texto «Mostrando N de M filas».
3. veredicto_final: correcto (verde) · incorrecto (rojo) · null «sin calificar» (gris punteado). donde_fallo como chip: Búsqueda · Datos · Respuesta.
4. La tabla se desplaza dentro de su caja; la primera columna queda fija.

Al pie de las dos pestañas, una sola línea con enlaces: «Teoría: Dashboard RAG v2.2 · Estado: checklist del RAG» (rutas en bloques.fuente).

ESTILO
Mismo estilo de las demás secciones del dashboard, claro y oscuro, responsive a 390 px. Todo texto de los datos se pinta como texto, nunca como HTML.

AL TERMINAR
npm run build sin errores en las dos apps. Dime qué probar y en qué ruta.
~~~~
