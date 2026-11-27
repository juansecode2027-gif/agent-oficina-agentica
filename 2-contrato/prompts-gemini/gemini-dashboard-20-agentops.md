# Prompt para Gemini · Dashboard 20 · AgentOps (conectado al 19 de LLMOps)

> Redactado por Claude el 2026-11-27 a pedido de Juanse. Decisión A92.
> Datos: `2-contrato/datos-ejemplo/dashboard/ai-engineering/agentops.ejemplo.json` y `oficina-ai/agentops.ejemplo.json` (los genera `3-claude/memoria/agentops.py`).
> Referencia visual: artefacto «Dashboard AgentOps» v1.2 (el dueño adjunta capturas). Sus agentes, valores, tendencias, eventos y excepciones son inventados y no se usan.

## Prompt

~~~~markdown
CONTEXTO
Trabajas SOLO en 1-gemini/. Dashboard web: 1-gemini/visual/dashboard (puerto 5174). Atlas: 1-gemini/visual/app.
Vas a construir el dashboard 20 · AgentOps: las 16 prácticas para operar agentes que deciden y actúan, cada una con su indicador. Se construye en AI Engineering y se ve en el general de la oficina.
Lo nuevo frente a otros dashboards: 8 de sus prácticas son IGUALES a prácticas del 19 (Buenas prácticas LLMOps). Están conectadas: su estado sale de la evaluación de LLMOps, así que lo que cambia en un dashboard se ve en el otro. Tú solo muestras lo que llega en los datos; nunca copies estados de un dashboard al otro en el código.
Las capturas del artefacto son la referencia de diseño y estructura. NO copies sus datos.

ANTES DE EMPEZAR
1. Haz commit de lo que tengas pendiente, dime qué era y espera mi confirmación. Usa siempre el prefijo [gemini] en los commits.
2. git fetch origin y git merge origin/main en una rama gemini/dashboard-20-agentops. Confirma que existen los dos ejemplos de arriba y que indice.ejemplo.json de AI Engineering trae el número 20.

DATOS (no inventes ninguno ni los escribas en el código)
- Cascada de siempre: /__dashboard/real/<alcance>/agentops.json y, si no existe, el ejemplo con el aviso «datos de ejemplo». version !== 1: aviso y no se dibuja.
- Raíz: titulo, pregunta, numero 20, fase monitor, clase accionable, estado_datos, hoy, kpis[6] y bloques.
- bloques comunes: fuente{nombre, version, nota} · umbrales · ciclo[6] · familias[5]{id,nombre} · capas[] · senas{} · catalogo[16].
- catalogo[n]: n, familia, practica, termino, prioridad, por_que, vinculo_llmops{tipo,llmops[]}, indicador{tecnico,simple,unidad,direccion,meta,margen,medicion,regla,decision}, indicador_secundario (solo la 4), que_significa, donde_se_construye, mover_resultado, capas[], si_falla, si_advierte, como_se_implementa[5].
- AI Engineering: bloques.evaluacion{practicas[16], resumen_practicas, evaluadas, heredadas_de_llmops, indicadores_medidos, puntaje_indicadores, obligatorias_sin_construir[]}.
- General: bloques.departamentos[8]{id,nombre,estado(con-datos|sin-datos),construidas,evaluadas,indicadores_medidos,obligatorias_sin_construir,puntaje_indicadores,ruta} y bloques.evaluaciones{<departamento>} con la misma forma que la de AI Engineering.
- Cada fila de evaluacion.practicas trae: n, practica{estado,etiqueta,fuente(llmops|agentops),llmops_n,detalle,evidencia,fecha_revision,ultimo_cambio}, indicador{…del catálogo, estado,etiqueta,valor,fecha,historial[],frescura}, indicador_secundario (solo la 4), vinculo_llmops{tipo,llmops[],etiqueta} y lectura.
- Un null se muestra «sin datos todavía» o «—», nunca 0.

LA REGLA MÁS IMPORTANTE: CONSTRUIDA NO ES MEDIDA
Cada práctica tiene DOS estados distintos y se muestran SIEMPRE los dos, uno al lado del otro, con su rótulo:
- «Práctica»: practica.etiqueta → Construida ✓ (verde) · Construida en parte ◐ (ámbar) · Sin construir ✕ (rojo) · No aplica — (gris) · Sin evaluar todavía ○ (gris).
- «Indicador»: indicador.etiqueta → Sin medir todavía ○ (gris con borde punteado) · Cumple ✓ (verde) · Advertencia ◐ (ámbar) · Falla ✕ (rojo) · Dato vencido ⏱ (café) · Medido · sin meta (gris).
- Una práctica construida con su indicador sin medir NUNCA se pinta toda en verde: el verde va solo en la píldora «Práctica».
- Debajo del nombre técnico del indicador, una línea pequeña con la meta: «Meta ≥ 100 % · margen ≥ 95 %» (meta o margen null = «se fija con la línea base»).
- Arriba de la tabla, una nota fija: «Construida = la práctica existe. Medida = su indicador tiene un número. Hoy no hay corridas reales: ningún indicador está medido.» (tómala de los datos cuando indicadores_medidos sea 0).

LA SEÑA DEL VÍNCULO CON LLMOPS
- vinculo_llmops.tipo «igual»: etiqueta rellena con ícono de cadena 🔗 y el texto vinculo_llmops.etiqueta («También en LLMOps · N° 23»). Al lado del estado de la práctica, el texto pequeño «estado tomado de LLMOps».
- «relacionada»: etiqueta con borde punteado y «≈» («Relacionada con LLMOps · N° 33»).
- «solo-agentops»: etiqueta gris «Solo AgentOps».
- La etiqueta es un enlace: lleva al 19 de AI Engineering con la práctica abierta (?alcance=ai-engineering&route=practicas&practica=N) o al 19 general (?alcance=oficina-ai&route=buenas-practicas&practica=N).
- Filtro nuevo de chips «Vínculo»: Todas · También en LLMOps · Relacionadas · Solo AgentOps.

PARTE A · DASHBOARD 20 EN AI ENGINEERING (donde se construye)
Ruta `agentops` en el Atlas de AI Engineering (número 20, fase Monitor), leyendo ai-engineering/agentops.json. Mismo estilo que las demás secciones (claro y oscuro, responsive a 390 px, tablas desplazables dentro de su caja).
1. Los 6 kpis.
2. Ciclo de construcción en 6 pasos (bloques.ciclo), sin marcar etapa actual: «sin datos todavía».
3. «Indicadores por familia»: 5 grupos plegables. Por fila: N° y práctica (con su término técnico), prioridad, la seña del vínculo, las DOS píldoras (Práctica e Indicador), indicador técnico y simple con su meta, valor (o «sin medir todavía») y tendencia (historial; vacío = «sin historial»).
   - La práctica 4 muestra dos cifras en la misma fila: indicador (llamadas ejecutadas fuera de la lista) e indicador_secundario (intentos bloqueados).
   - Pestañas dentro de la fila, como la referencia: «Qué significa» (que_significa) · «Dónde se construye» (donde_se_construye) · «Mover el resultado» (mover_resultado, con las capas como chips).
   - Filtros: familia, estado de la práctica, estado del indicador, prioridad, vínculo, buscador y «Solo problemas».
4. Panel lateral al hacer clic (igual que el del 19): Práctica N · familia, las dos píldoras, la seña, por qué, qué hay o qué falta (practica.detalle) y evidencia, el indicador completo (medición, regla, decisión, meta y margen), si falla / si advierte, cómo se implementa (5 pasos numerados), capas y último cambio. ?practica=N en la URL abre el panel.
5. «Dónde optimizar»: las capas de los indicadores en falla o advertencia, en el orden umbrales.orden_para_optimizar. Si no hay ninguno medido: «Se calcula cuando haya indicadores medidos».
6. Al pie: leyenda de los dos estados, de la seña y la regla del puntaje (umbrales.pesos y umbrales.valor_estado).

PARTE B · DASHBOARD 20 GENERAL (se ve, no se trabaja)
Ruta `agentops` en el alcance oficina-ai, leyendo oficina-ai/agentops.json.
- Los 6 kpis y la tabla de los 8 departamentos: construidas, evaluadas (y cuántas heredadas de LLMOps), indicadores medidos, obligatorias sin construir y puntaje. Los sin datos dicen «sin datos todavía».
- Clic en un departamento con datos abre su detalle con la misma tabla de la Parte A (desde bloques.evaluaciones). La nota bloques.nota_general va arriba.

PARTE C · LA SEÑA INVERSA EN EL 19
En el 19 general (bloques.catalogo[n].agentops) y en el 19 de AI Engineering (bloque las-63-practicas-por-familia, practicas[n].agentops) llega el vínculo inverso: {tipo, agentops[], relacionadas[], etiqueta} o null.
- tipo «igual»: etiqueta rellena 🔗 «También en AgentOps · N° 1»; «relacionada»: borde punteado ≈. null: nada.
- Si «relacionadas» no está vacío, debajo y en pequeño: «Relacionada también con AgentOps · N° 5».
- La etiqueta lleva al 20 con la práctica abierta.
- Va en la fila de la tabla y en el panel de detalle. No cambies nada más del 19.

PARTE D · ATLAS
- AI Engineering: el 20 aparece en Monitor (lee el índice; si usas respaldo, agrégalo a AI_ENG_FALLBACK_INDICE).
- Atlas general (dashboards_lista.js y dashboards_fases.js): «AgentOps», tipo web, url http://localhost:5174/?alcance=oficina-ai&route=agentops, pregunta igual a la del JSON, casa en Monitor, queMirar «Obligatorias sin construir · Indicadores medidos · Compartidas con LLMOps». claseHoy y clasePrevista accionable. «Todos por número» llega a 20.

NO HAGAS
- No copies estados entre el 19 y el 20 en el código: todo sale de los datos.
- No pongas botones que escriban o confirmen nada: el dashboard solo lee.
- No uses los datos del artefacto ni inventes valores, tendencias, agentes o eventos.
- No cambies números, rutas o fases de otros dashboards. No agregues dependencias sin preguntar.

PRUEBAS Y AL TERMINAR
npm run build en las dos apps, commits [gemini]. Cuéntame con capturas:
1. AI Engineering: 6 kpis (5 construidas, 8 evaluadas con 8 heredadas, 0 medidos, obligatorias sin construir 5 y 13, 8 compartidas, puntaje sin datos).
2. La fila 1: «Construida» y «Sin medir todavía» lado a lado, con «También en LLMOps · N° 23».
3. Las filas 5 (relacionada), 9 (solo AgentOps) y 4 (dos cifras).
4. El panel de la práctica 3 y el salto desde su seña al 19 en la práctica 40.
5. En el 19, la práctica 23 con «También en AgentOps · N° 1» y la 44 con su línea de relacionadas.
6. El general con 8 departamentos (1 con datos) y la vista a 390 px, en claro y oscuro.
7. Corre `python -I 3-claude/memoria/dashboard.py` (solo ejecutarlo) y confirma que el 20 deja de decir «datos de ejemplo».
~~~~
