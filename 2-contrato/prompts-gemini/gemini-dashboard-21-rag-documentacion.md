# Prompt para Gemini · Dashboard 21 · RAG Documentación (mejorar el borrador)

> Redactado por Claude el 2026-12-09 a pedido de Juanse. Contrato: `2-contrato/dashboard.md` §16. Decisión A95 (excepción de zona solo para el borrador).
> Datos: `2-contrato/datos-ejemplo/dashboard/ai-engineering/rag-documentacion.ejemplo.json` y `oficina-ai/rag-documentacion.ejemplo.json`.
> Referencia visual: `Documentación/RAG/Documentación RAG/dashboard-rag_v2.2_2026-12-08.html` (pestaña «Documentos» y, en «Pipeline y tablas», la sección «7. Tabla de ejemplo»). Úsala para la estructura; NO copies sus textos ni sus casos del CRM.

## Prompt

~~~~markdown
CONTEXTO
Trabajas SOLO en 1-gemini/. Dashboard web: 1-gemini/visual/dashboard (puerto 5174). Atlas: 1-gemini/visual/app.
Claude construyó un BORRADOR FUNCIONAL del dashboard 21 · «Dashboard RAG Documentación» (excepción de zona A95, solo para esto). Es el dashboard del buscador de la documentación de la oficina (un RAG de tipo Documentos): los 44 indicadores y la tabla de calificación. Solo números; la teoría vive en la documentación y se enlaza. TU TAREA: dejarlo bonito con el branding del dashboard, sin cambiar lo que muestra ni los datos.

ANTES DE EMPEZAR
1. Haz commit de lo que tengas pendiente, dime qué era y espera mi confirmación. Prefijo [gemini] en los commits.
2. git fetch origin y git merge origin/main en una rama gemini/dashboard-21-rag-documentacion. Confirma que existen los dos ejemplos de arriba y revisa el borrador: visual/dashboard/src/pages/RagDocumentacionPage.tsx.

LO QUE YA ESTÁ CONSTRUIDO (no lo rehagas: mejóralo)
- Ruta `rag-documentacion` en el dashboard (alcance oficina-ai y Atlas de AI Engineering): registrada en useDashboardStore.ts, DashboardLayout.tsx, AppSidebar.tsx (grupo Monitor), AppHeader.tsx, CommandPalette.tsx y aiEngConstants.ts.
- Entrada número 21 en el Atlas (visual/app/src/concepts: dashboards_lista.js, dashboards_fases.js y dashboards_ai_engineering.js), fase Monitor · Vigilar, clase Accionable.
- La página lee la cascada de siempre: /__dashboard/real/<alcance>/rag-documentacion.json y, si no existe, el ejemplo con el aviso «Datos de ejemplo».
- Pestaña «Indicadores»: tarjetas de kpis, conteo por estado, filtros (estado, prioridad, familia, buscador, solo pendientes) y los 44 indicadores en 8 familias plegables.
- Pestaña «Resultados del examen» (antes «Tabla»): una fila por pregunta del examen con todas sus columnas, primera columna fija, filtros (tipo de calificador, estrato, veredicto final, dónde falló) y «Limpiar filtros». Trae además 5 filas vacías «sin calificar» de las fases 7, 8 y 10, que todavía no se miden.
- Pestaña «Golden set»: el examen mismo, sin resultados: resumen (con respuesta, sin respuesta, del chat, reales de Juanse) y una fila por pregunta con tema, origen, tipo y fuente esperada. Nombre técnico: «Golden set · evaluación de recuperación».
- Pestaña «Configuración del pipeline»: los hiperparámetros con los que se midió (troceo, mezcla de búsqueda, k, umbral del «no sé», reordenador, modelo de embeddings), con valor actual, valor anterior, cuándo cambió, efecto en el acierto, indicador que mueve y dónde vive. El efecto solo se atribuye si cambió una sola perilla y los documentos no cambiaron; si no, dice «No se puede atribuir». Cada corrida de `3-claude/rag/dashboard_rag.py` guarda una medición con fecha para comparar con la anterior.

QUÉ MEJORAR
1. Diseño: el branding, tipografía, espaciado y color de las demás secciones. Claro y oscuro. Responsive a 390 px (las tablas se desplazan dentro de su caja).
2. Las tarjetas de kpis con más jerarquía y, donde hay meta, una barra o marca que muestre qué tan lejos está.
3. La tabla de calificación agrupada por encabezados como la referencia: Orden · Caso · Qué y quién califica · Respuestas y búsqueda · 1 Código · 2 Juez LLM · Control · 3 Humano · Resultado. Hoy son columnas planas.
4. Un panel lateral al tocar un indicador o una fila de la tabla, con todos sus campos (como el del dashboard 19).
5. Estados vacíos y de carga cuidados. Un null se muestra «sin calificar» o «—», nunca 0 ni rojo.
6. Accesibilidad: foco visible, tablas con encabezados y contraste suficiente.
7. El Chat RAG: hoy es una capa fija de 440 px y Claude hizo que la página se estreche cuando está abierto (DashboardLayout.tsx). Mejóralo: que el panel se pueda arrastrar, achicar o anclar, y que la página siga usable en pantallas angostas.
8. Las tablas anchas ya tienen botones ‹ › y barra de desplazamiento; refínalos con el branding y deja la primera columna fija.
9. Las cuatro pestañas ya tienen color propio (Indicadores fucsia/violeta, Resultados naranja, Golden set verde/turquesa, Configuración azul): déjalas igual de visibles y con tamaño grande, adaptadas al branding y a claro y oscuro. Juanse pidió que se vean «mucho más grandes y llamativas»; en 390 px que quepan sin cortarse.
10. Configuración del pipeline: que se lea de un vistazo qué perilla se movió desde la medición anterior (marca en la fila cambiada), con el efecto en el acierto al lado como una flecha ↑ ↓ y la leyenda «no se puede atribuir» en ámbar. No inventes datos: sin medición anterior, esas columnas van en «—». Un gráfico pequeño de la línea de tiempo del acierto cuando haya 3 o más mediciones.

REGLAS
- No cambies la forma de los datos ni el contrato (2-contrato/dashboard.md §16). Si algo hace falta, pídelo.
- No agregues teoría ni explicaciones largas: solo números. La teoría es un enlace al pie.
- Nombre visible exacto: «Dashboard RAG Documentación».
- Todo texto de los datos se pinta como texto, nunca como HTML.

AL TERMINAR
npm run build sin errores en las dos apps. Dime qué probar y en qué ruta (http://localhost:5174/?alcance=oficina-ai&route=rag-documentacion).
~~~~
