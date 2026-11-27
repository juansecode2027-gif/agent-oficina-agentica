# Prompt para Gemini · Dashboard 19 · Buenas prácticas LLMOps (general, todo el proyecto)

> Redactado por Claude el 2026-11-26 a pedido de Juanse; reemplaza el borrador del 2026-11-25. Decisión P55.
> Datos: `2-contrato/datos-ejemplo/dashboard/oficina-ai/buenas-practicas.ejemplo.json` (lo genera `3-claude/memoria/buenas_practicas.py`).
> Referencia visual: artefacto «Dashboard de buenas prácticas LLMOps» (el dueño adjunta capturas). Sus proyectos y clientes inventados no se usan.

## Prompt

~~~~markdown
CONTEXTO
Trabajas SOLO en 1-gemini/. Escena 3D y Atlas: 1-gemini/visual/app. Dashboard web: 1-gemini/visual/dashboard (puerto 5174).
Vas a construir el dashboard general 19 · Buenas prácticas LLMOps: cuántas de las 63 prácticas (10 familias) cumple cada departamento de TODO el proyecto y qué falta primero. Es la plantilla general: hoy solo AI Engineering está medido y sus datos llegan solos desde el generador de Claude; los demás departamentos salen «sin datos todavía» y se llenan cuando se midan.
Las capturas adjuntas son la referencia de diseño y de estructura (tres vistas, tarjetas, tabla por familia, panel de detalle). NO copies sus datos: sus proyectos, clientes, responsables, commits y herramientas son inventados.

ANTES DE EMPEZAR
1. Haz commit de lo que tengas pendiente en tu rama, dime qué hay sin commit y espera mi confirmación.
2. git fetch origin y git merge origin/main en una rama gemini/dashboard-19-general que parta de tu rama actual de dashboards (así conservas el botón AI Eng). Confirma que existe 2-contrato/datos-ejemplo/dashboard/oficina-ai/buenas-practicas.ejemplo.json. Si git se niega por archivos sin seguimiento, avísame y no los borres.
3. Si ya construiste algo del dashboard 19 general, dímelo y reutilízalo.

DATOS (no inventes ninguno ni los escribas en el código)
- Búscalo con la cascada de siempre: /__dashboard/real/oficina-ai/buenas-practicas.json y, si no existe, el ejemplo (con el aviso «datos de ejemplo»). version !== 1: aviso y no se dibuja.
- Raíz: titulo, pregunta, numero 19, fase govern, clase accionable, estado_datos, hoy, kpis[6] (valor, formato, estado, detalle; porcentaje viene como 0.445) y bloques:
  · fuente{catalogo{version,fuente}, nota}  · umbrales{pesos, frescura_dias, confirmacion_manual_dias, excepcion_por_vencer_dias}
  · familias[10]{nombre,corto}  · catalogo[63]{n,nombre,familia,corto,prioridad,por_que}
  · departamentos[8]{id,nombre,estado(medido|sin-datos),estado_global(rojo|amarillo|verde|sin-datos),etiqueta_global,cumplimiento,fecha,via,dias,frescura{id,etiqueta},resumen{cumple,parcial,falla,no-aplica},obligatorias,obligatorias_en_falla[],excepciones_activas,excepciones_por_vencer,pendientes,ruta}
  · evaluaciones{<departamento>}{fecha,via,nota,origen,historial[]{fecha,cumplimiento},que_resolver_primero[]{orden,practicas[],accion,junto_con},familias[10] con conteos,practicas[63]{n,estado,estado_original,como_se_comprueba,detalle,excepcion},excepciones[]}
  · alertas[]{orden,tipo,departamento,practica,titulo,detalle}  · excepciones[]  · repositorios{estado,nota}
- El nombre, la familia, la prioridad y el por qué de cada práctica salen de `catalogo`; se cruzan por `n`.
- Estados posibles de una práctica: cumple, parcial, falla, no-aplica, excepcion, pendiente. Un valor null se muestra «sin datos todavía», nunca 0.
- Muestra siempre bloques.fuente.nota.

PARTE A · DASHBOARD WEB
Ruta nueva `buenas-practicas` (?alcance=oficina-ai&route=buenas-practicas), número 19, en la barra lateral, la paleta Ctrl+K y el encabezado. Tres pestañas:
1. «Departamentos» (la vista portafolio de la referencia):
   - Los 6 kpis.
   - Tabla de los 8 departamentos: departamento, estado global, cumplimiento con barra, obligatorias en falla, parciales, excepciones (activas y por vencer), pendientes, última revisión, frescura. Filtros por estado global y frescura, y buscador. Orden: rojo, amarillo, verde, sin datos. Clic en un departamento medido abre la pestaña 2; uno sin datos muestra «sin datos todavía» y no inventa nada.
   - Al lado, «Alertas activas» (bloques.alertas).
   - Debajo, una tarjeta «Repositorios externos» con bloques.repositorios.nota en estado vacío.
2. «Detalle» (la vista proyecto de la referencia), con selector de departamento (parámetro departamento en la URL; por defecto ai-engineering):
   - Cabecera: nombre, estado global, cumplimiento, última revisión y vía (manual o escáner), frescura y tendencia desde historial (con un solo punto, dilo: «una sola medición»).
   - Tarjetas de conteo por estado (falla, parcial, pendiente, excepción, cumple, no aplica) que filtran la tabla.
   - «Qué resolver primero», con los números como chips que llevan a la fila.
   - Tabla «Prácticas por familia»: 10 grupos plegables con su conteo; filtros por familia, prioridad, cómo se comprueba, «solo problemas» y buscador. Dentro de cada familia: obligatorias primero.
   - Panel de detalle de la práctica: nombre, prioridad, estado, por qué importa, qué hay o qué falta (detalle), cómo se comprueba, fecha y excepción si la hay.
3. «Excepciones»: registro ordenado por vencimiento. Hoy está vacío: muestra el estado vacío con su explicación.
Al pie, la leyenda de estados, de frescura (umbrales.frescura_dias) y la regla del cumplimiento (umbrales.pesos).
- &enfoque=puerta: abre Detalle filtrado en obligatorias en falla o parciales, título «Puerta: lo que frena publicar».
- &enfoque=vigilar: abre Departamentos con las alertas arriba, título «Vigilar: qué se salió de la regla».
- No pongas botones que escriban o confirmen nada: el dashboard solo lee.
- Estados con color Y texto o símbolo: cumple ✓ verde, parcial ◐ ámbar, falla ✕ rojo, excepción ◇ violeta, pendiente ○ azul, no aplica — gris, sin datos gris. Lo que no aplica o no tiene datos nunca va en verde.
- Mismo estilo que las demás secciones del dashboard (tema, claro y oscuro, responsive a 390 px con las tablas desplazables dentro de su caja).

PARTE B · ATLAS GENERAL (1-gemini/visual/app/src/concepts/dashboards_lista.js y dashboards_fases.js)
1. Dashboard 19 en DASHBOARDS_LISTA: nombre «Buenas prácticas LLMOps», tipo web, url http://localhost:5174/?alcance=oficina-ai&route=buenas-practicas, pregunta «¿Cuántas de las 63 prácticas cumple cada departamento y qué falta primero?».
2. En DASHBOARDS_POR_FASE:
   - Casa en Govern: queMirar «Obligatorias en falla · Cumplimiento por departamento · Qué resolver primero».
   - Enfoque en Monitor (enfoqueId vigilar), en «Con el enfoque de esta fase»: queMirar «Departamentos en rojo · Revisiones atrasadas · Excepciones por vencer».
   - Enfoque en Deploy (enfoqueId puerta): queMirar «Obligatorias que frenan publicar».
3. Clasificación: claseHoy accionable, clasePrevista accionable, optimiza [proceso, agentes], previsto «Escáner automático en cada pull request».
4. «Todos por número» pasa a 0–19 y los contadores de cada fase se actualizan solos.
El botón AI Eng y su 19 no cambian: ya leen ai-engineering/practicas.json.

NO HAGAS
- No cambies números, rutas o fases de los otros dashboards, ni otras secciones del Atlas, el riel, el minimapa o el helicóptero.
- No uses los datos de las capturas ni inventes cifras, responsables, commits o fechas.
- No agregues dependencias sin preguntar. No pongas claves en ningún archivo.

PRUEBAS Y AL TERMINAR
npm run build en las dos apps, commits [gemini]. Cuéntame con capturas:
1. Departamentos: 8 filas, 1 medido; cumplimiento 44,5 %, en rojo, obligatorias en falla 40 y 59; los otros 7 «sin datos todavía».
2. Detalle de AI Engineering: 63 prácticas en 10 familias; 26 cumplen, 20 parciales, 12 fallan, 5 no aplican; «Confiabilidad» muestra 6.
3. &enfoque=puerta y &enfoque=vigilar.
4. Atlas general: la 19 en Govern, su enfoque en Monitor y en Deploy; «Todos por número» llega a 19.
5. Corre `python -I 3-claude/memoria/dashboard.py` (solo ejecutarlo, no lo edites) y confirma que el dashboard deja de decir «datos de ejemplo».
6. El botón AI Eng y las demás secciones siguen igual.
~~~~
