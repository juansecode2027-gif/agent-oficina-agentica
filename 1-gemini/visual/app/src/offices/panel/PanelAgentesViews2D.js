/**
 * ============================================================================
 * VISTAS 2D Y CONSTRUCTORES DE DATOS DEL PANEL DE AGENTES DEL PROYECTO
 * ============================================================================
 * REGLA ESTRICTA:
 * - Cero nombres de agentes, departamentos, pasos o explicaciones quemados en
 *   el código. Todo se construye dinámicamente a partir del JSON recibido.
 * - Cada vista que llegue vacía muestra un estado vacío claro, nunca datos
 *   inventados.
 */

export function escapeHtml(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Renderiza los 4 puntos de estado de los loops (1 a 4) en la tarjeta del agente:
 * - `construido`: encendido (relleno sólido con el color del loop)
 * - `diseñado`: con contorno (borde del color del loop, fondo transparente)
 * - `pendiente`: gris
 * - `no-aplica`: tachado
 */
export function renderLoopDotsHtml(loops = []) {
  const byN = new Map((loops || []).map((l) => [Number(l.n), l]));
  const items = [1, 2, 3, 4].map((n) => {
    const loop = byN.get(n) || { n, estado: 'pendiente', color: '#94a3b8', nombre: `Loop ${n}` };
    const estado = String(loop.estado || 'pendiente');
    const color = escapeHtml(loop.color || '#7F77DD');
    const title = escapeHtml(`${loop.nombre || `Loop ${n}`}: ${estado}`);

    let dotClass = 'pa-loop-dot--pendiente';
    let inlineStyle = '';
    if (estado === 'construido') {
      dotClass = 'pa-loop-dot--construido';
      inlineStyle = `background:${color};border-color:${color};`;
    } else if (estado === 'diseñado') {
      dotClass = 'pa-loop-dot--disenado';
      inlineStyle = `border-color:${color};color:${color};`;
    } else if (estado === 'no-aplica') {
      dotClass = 'pa-loop-dot--no-aplica';
    }

    return `
      <span
        class="pa-loop-dot ${dotClass}"
        style="${inlineStyle}"
        title="${title}"
        aria-label="${title}"
      >
        <span class="pa-loop-dot-num">L${n}</span>
      </span>
    `;
  });

  return `<div class="pa-loop-dots" role="group" aria-label="Estado de los 4 loops">${items.join('')}</div>`;
}

/**
 * Agrupa y ordena los agentes de un departamento en columnas siguiendo el orden
 * de `orquestaciones[0].pasos` (de izquierda a derecha).
 */
export function buildOrderedAgentColumns(departamento) {
  const agentes = Array.isArray(departamento?.agentes) ? departamento.agentes : [];
  if (!agentes.length) return [];

  const pasosOrq = Array.isArray(departamento?.orquestaciones?.[0]?.pasos)
    ? departamento.orquestaciones[0].pasos
    : [];

  const agentById = new Map(agentes.map((a) => [a.id, a]));
  const placedAgentIds = new Set();
  const columns = [];

  pasosOrq.forEach((paso, idx) => {
    const stepAgents = (paso.agentes || [])
      .map((agId) => agentById.get(agId))
      .filter((ag) => ag && !placedAgentIds.has(ag.id));

    if (stepAgents.length > 0) {
      stepAgents.forEach((ag) => placedAgentIds.add(ag.id));
      columns.push({
        stepOrder: idx + 1,
        stepId: paso.id,
        stepName: paso.nombre || paso.id,
        stepType: paso.tipo || 'paso',
        parallelGroup: paso.grupo_paralelo || null,
        optional: Boolean(paso.opcional),
        agents: stepAgents
      });
    }
  });

  // Si algún agente no apareció en el primer paso o viene sin orquestación, se agrega al final
  const remaining = agentes.filter((a) => !placedAgentIds.has(a.id));
  if (remaining.length > 0) {
    columns.push({
      stepOrder: columns.length + 1,
      stepId: 'otros',
      stepName: remaining[0]?.pasos?.[0] || 'Proceso',
      stepType: 'paso',
      parallelGroup: null,
      optional: false,
      agents: remaining
    });
  }

  return columns;
}

/**
 * Construye la grilla de columnas de agentes ordenadas por su paso en el proceso,
 * con la flecha de luz que recorre las columnas de izquierda a derecha.
 */
export function renderDepartmentAgentsColumnsHtml(departamento) {
  const agentes = Array.isArray(departamento?.agentes) ? departamento.agentes : [];
  if (!agentes.length) {
    return `
      <div class="pa-empty-state" data-testid="empty-department-agents">
        <div class="pa-empty-title">Sin agentes todavía</div>
        <p class="pa-empty-sub">Este departamento tiene <code>agentes: []</code> en el JSON publicado.</p>
      </div>
    `;
  }

  const columns = buildOrderedAgentColumns(departamento);
  const orqName = departamento?.orquestaciones?.[0]?.nombre || departamento?.nombre || '';
  const orqSource = departamento?.orquestaciones?.[0]?.fuente || '';

  const colsHtml = columns
    .map(
      (col, colIdx) => `
      <div class="pa-step-column" data-step-id="${escapeHtml(col.stepId)}">
        <div class="pa-step-col-header">
          <span class="pa-step-col-index">Paso ${colIdx + 1}</span>
          <strong class="pa-step-col-title">${escapeHtml(col.stepName)}</strong>
          ${
            col.parallelGroup
              ? `<span class="pa-step-col-tag">${escapeHtml(col.parallelGroup)}</span>`
              : ''
          }
        </div>
        <div class="pa-step-col-cards">
          ${col.agents
            .map((ag) => {
              const fam = String(ag.modelo?.familia || '').toLowerCase();
              const modelClass = fam.includes('opus')
                ? 'pa-model-badge--opus'
                : 'pa-model-badge--sonnet';
              return `
                <button
                  type="button"
                  class="pa-agent-card"
                  data-agent-id="${escapeHtml(ag.id)}"
                  aria-label="Abrir ficha de ${escapeHtml(ag.nombre)}"
                >
                  <div class="pa-agent-card-top">
                    <span class="pa-agent-name">${escapeHtml(ag.nombre)}</span>
                    ${
                      fam
                        ? `<span class="pa-model-badge ${modelClass}">${escapeHtml(fam)}</span>`
                        : ''
                    }
                  </div>
                  <p class="pa-agent-func" title="${escapeHtml(ag.funcion || '')}">
                    ${escapeHtml(ag.funcion || '')}
                  </p>
                  <div class="pa-agent-card-foot">
                    ${renderLoopDotsHtml(ag.loops)}
                    <span class="pa-agent-steps-pill">${escapeHtml((ag.pasos || []).join(' · '))}</span>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `
    )
    .join('<div class="pa-step-col-arrow" aria-hidden="true"><span>→</span></div>');

  return `
    <div class="pa-dept-flow-wrap">
      <div class="pa-dept-flow-banner">
        <div class="pa-dept-flow-meta">
          <strong>Flujo de proceso: ${escapeHtml(orqName)}</strong>
          ${orqSource ? `<code class="pa-source-code">${escapeHtml(orqSource)}</code>` : ''}
        </div>
        <div class="pa-loop-legend" aria-label="Leyenda de estados de los loops">
          <span><i class="pa-leg-dot pa-leg-dot--construido"></i> construido</span>
          <span><i class="pa-leg-dot pa-leg-dot--disenado"></i> diseñado</span>
          <span><i class="pa-leg-dot pa-leg-dot--pendiente"></i> pendiente</span>
          <span><i class="pa-leg-dot pa-leg-dot--no-aplica"></i> no-aplica</span>
        </div>
      </div>

      <!-- Flecha de luz animada que recorre las columnas de izquierda a derecha -->
      <div class="pa-light-arrow-track" aria-hidden="true">
        <div class="pa-light-arrow-beam"></div>
      </div>

      <div class="pa-step-columns-scroll" role="region" aria-label="Columnas de agentes por paso">
        ${colsHtml}
      </div>
    </div>
  `;
}

/**
 * Extrae las piezas interactivas del Arnés del agente a partir del JSON
 * para alimentar tanto los anillos 3D como las tarjetas interactivas.
 */
export function extractHarnessPieces(agent, colores = {}) {
  const arnes = agent?.arnes || {};
  const pieces = [];

  // 1. Herramientas agrupadas por `tipo`
  const herramientas = Array.isArray(arnes.herramientas) ? arnes.herramientas : [];
  herramientas.forEach((h) => {
    const tipo = h.tipo || 'lectura';
    pieces.push({
      id: `tool-${h.id}`,
      nombre: h.nombre || h.id,
      categoria: `Herramienta · ${tipo}`,
      grupo: `herramientas:${tipo}`,
      ring: 1,
      forma: 'caja',
      color: colores.verificacion || '#1D9E75',
      simple: h.simple || '',
      tecnico: `id: ${h.id} · tipo: ${tipo}`
    });
  });

  // 2. Rutas permitidas y prohibidas
  const incluye = Array.isArray(arnes.rutas?.incluye) ? arnes.rutas.incluye : [];
  const excluye = Array.isArray(arnes.rutas?.excluye) ? arnes.rutas.excluye : [];
  pieces.push({
    id: 'rutas-edicion',
    nombre: 'Rutas y permisos',
    categoria: `Rol: ${agent?.rol || 'sin rol'}`,
    grupo: 'limites',
    ring: 2,
    forma: 'octaedro',
    color: colores.limites || '#BA7517',
    simple:
      incluye.length > 0
        ? `Puede editar en: ${incluye.join(', ')}. Prohibido tocar: ${
            excluye.length ? excluye.join(', ') : 'el resto del proyecto'
          }.`
        : 'No tiene rutas de edición directa de código asignadas (solo lectura o documentos de su paso).',
    tecnico: `rol="${agent?.rol || ''}" · rutas.incluye=[${incluye.join(', ')}] · rutas.excluye=[${excluye.join(', ')}]`
  });

  // 3. Topes de tokens y vueltas máximas
  const topeLlamada = arnes.topes?.por_llamada ?? agent?.modelo?.tope_por_llamada;
  const vueltasMax = arnes.vueltas_maximas;
  if (topeLlamada !== undefined || vueltasMax !== undefined) {
    pieces.push({
      id: 'topes-vueltas',
      nombre: 'Topes y vueltas',
      categoria: `${topeLlamada ? `${Number(topeLlamada).toLocaleString('es-CO')} tok` : ''} · máx ${vueltasMax ?? '-'} vueltas`,
      grupo: 'limites',
      ring: 2,
      forma: 'rombo',
      color: colores.limites || '#BA7517',
      simple: `Freno de consumo para que cada llamada no pase de ${Number(
        topeLlamada || 0
      ).toLocaleString('es-CO')} tokens y el ciclo de corrección tenga máximo ${vueltasMax ?? 0} vueltas.`,
      tecnico: `arnes.topes.por_llamada = ${topeLlamada ?? 'null'}; arnes.vueltas_maximas = ${vueltasMax ?? 'null'}`
    });
  }

  // 4. Trazas
  if (arnes.trazas) {
    pieces.push({
      id: 'trazas',
      nombre: 'Trazas',
      categoria: arnes.trazas.encendidas ? 'Siempre encendidas' : 'Apagadas',
      grupo: 'trazas',
      ring: 3,
      forma: 'cilindro',
      color: colores.registro || '#378ADD',
      simple: arnes.trazas.encendidas
        ? 'Cada llamada y cada herramienta usada por este agente queda anotada automáticamente.'
        : 'Las trazas están desactivadas para este agente.',
      tecnico: `arnes.trazas.encendidas = ${Boolean(arnes.trazas.encendidas)} · destino: ${
        arnes.trazas.donde || ''
      }`
    });
  }

  // 5. Memoria y RAG
  const ragCorpora = Array.isArray(arnes.memoria?.rag) ? arnes.memoria.rag : [];
  pieces.push({
    id: 'memoria-rag',
    nombre: 'Memoria y RAG',
    categoria: ragCorpora.length ? `Corpus: ${ragCorpora.join(', ')}` : 'Sin corpus RAG asignado',
    grupo: 'memoria',
    ring: 3,
    forma: 'cilindro',
    color: colores.agente || '#7F77DD',
    simple: ragCorpora.length
      ? `Consulta por significado y texto el corpus ${ragCorpora.join(', ')} recibiendo fragmentos con cita.`
      : 'Este agente no consulta un corpus RAG en su arnés.',
    tecnico: `arnes.memoria.rag = [${ragCorpora.join(', ')}]`
  });

  // 6. Quién lo revisa (`revisado_por` y `revision`)
  const revisores = Array.isArray(agent?.revisado_por) ? agent.revisado_por : [];
  pieces.push({
    id: 'revisado-por',
    nombre: 'Quién lo revisa',
    categoria: revisores.length ? revisores.join(', ') : 'Aprobación en grafo',
    grupo: 'revision',
    ring: 3,
    forma: 'octaedro',
    color: colores.persona || '#D85A30',
    simple:
      agent?.revision ||
      (revisores.length
        ? `Su entrega la revisan: ${revisores.join(', ')}.`
        : 'No tiene revisor agente directo en el grafo; pasa por la aprobación correspondiente.'),
    tecnico: `revisado_por = [${revisores.join(', ')}]`
  });

  return pieces;
}

/**
 * Vista 3 · LLM (`modelo.familia`, `modelo.tope_por_llamada`, `modelo.por_que`)
 */
export function renderLLMViewHtml(agent) {
  const modelo = agent?.modelo;
  if (!modelo || (!modelo.familia && !modelo.tope_por_llamada && !modelo.por_que)) {
    return `
      <div class="pa-empty-state">
        <div class="pa-empty-title">Sin configuración de modelo LLM</div>
        <p class="pa-empty-sub">Este agente no trae datos en <code>modelo</code>.</p>
      </div>
    `;
  }

  const fam = String(modelo.familia || '').toUpperCase();
  const tope =
    modelo.tope_por_llamada !== undefined && modelo.tope_por_llamada !== null
      ? `${Number(modelo.tope_por_llamada).toLocaleString('es-CO')} tokens`
      : 'Sin tope declarado';

  return `
    <div class="pa-view-section">
      <div class="pa-llm-grid">
        <div class="pa-stat-card">
          <span class="pa-stat-label">Familia del modelo</span>
          <strong class="pa-stat-big">${escapeHtml(fam || 'No especificado')}</strong>
        </div>
        <div class="pa-stat-card">
          <span class="pa-stat-label">Tope por llamada</span>
          <strong class="pa-stat-big">${escapeHtml(tope)}</strong>
        </div>
      </div>
      <div class="pa-explain-box">
        <h4>Por qué se eligió este modelo (<code>modelo.por_que</code>)</h4>
        <p>${escapeHtml(modelo.por_que || 'Sin explicación registrada en los datos.')}</p>
      </div>
    </div>
  `;
}

/**
 * Vista 4 · Prompt (`prompt[]` en tarjetas plegables)
 */
export function renderPromptViewHtml(agent) {
  const sections = Array.isArray(agent?.prompt) ? agent.prompt : [];
  if (!sections.length) {
    return `
      <div class="pa-empty-state">
        <div class="pa-empty-title">Sin secciones de prompt</div>
        <p class="pa-empty-sub">Este agente tiene <code>prompt: []</code> en el JSON.</p>
      </div>
    `;
  }

  return `
    <div class="pa-view-section">
      <div class="pa-prompt-toolbar">
        <span>${sections.length} secciones de la ficha del agente</span>
        <div class="pa-prompt-actions">
          <button type="button" class="pa-btn-secondary" data-prompt-toggle="open">Abrir todas</button>
          <button type="button" class="pa-btn-secondary" data-prompt-toggle="close">Cerrar todas</button>
        </div>
      </div>
      <div class="pa-prompt-list">
        ${sections
          .map(
            (sec, idx) => `
          <details class="pa-prompt-card" ${idx < 2 ? 'open' : ''}>
            <summary class="pa-prompt-summary">
              <span class="pa-prompt-num">${idx + 1}</span>
              <span class="pa-prompt-title">${escapeHtml(sec.titulo || '')}</span>
            </summary>
            <pre class="pa-prompt-body">${escapeHtml(sec.texto || '')}</pre>
          </details>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

/**
 * Vista 5 · Proceso: el grafo de la orquestación en 2D, con los pasos de este
 * agente (`agente.pasos`) resaltados, quién le entrega trabajo y a quién se lo
 * pasa, y las devoluciones por corrección (`vuelve_a`) con línea punteada.
 */
export function renderProcesoViewHtml(agent, departamento) {
  const pasos = Array.isArray(departamento?.orquestaciones?.[0]?.pasos)
    ? departamento.orquestaciones[0].pasos
    : [];

  if (!pasos.length) {
    return `
      <div class="pa-empty-state">
        <div class="pa-empty-title">Sin grafo de orquestación</div>
        <p class="pa-empty-sub">Este departamento no incluye pasos en <code>orquestaciones</code>.</p>
      </div>
    `;
  }

  const agentStepSet = new Set(agent?.pasos || []);
  const agentNameById = new Map(
    (departamento?.agentes || []).map((a) => [a.id, a.nombre || a.id])
  );

  // Agrupamos pasos en columnas lógicas (si comparten `grupo_paralelo` consecutivo van en la misma columna)
  const columns = [];
  pasos.forEach((p) => {
    const prev = columns[columns.length - 1];
    if (p.grupo_paralelo && prev && prev.parallelGroup === p.grupo_paralelo) {
      prev.steps.push(p);
    } else {
      columns.push({
        parallelGroup: p.grupo_paralelo || null,
        steps: [p]
      });
    }
  });

  // Calculamos quién le entrega trabajo (columna anterior a la del agente) y a quién se lo pasa (columna siguiente)
  const upstreamSteps = [];
  const downstreamSteps = [];
  columns.forEach((col, colIdx) => {
    const hasThisAgent = col.steps.some((s) => agentStepSet.has(s.id));
    if (hasThisAgent) {
      if (colIdx > 0) {
        columns[colIdx - 1].steps.forEach((s) => upstreamSteps.push(s));
      }
      if (colIdx < columns.length - 1) {
        columns[colIdx + 1].steps.forEach((s) => downstreamSteps.push(s));
      }
    }
  });

  // Coordenadas 2D para dibujar el grafo SVG con flechas continuas y `vuelve_a` punteadas
  const colW = 185;
  const rowH = 74;
  const padX = 28;
  const padY = 38;
  const maxRows = Math.max(1, ...columns.map((c) => c.steps.length));
  const svgW = Math.max(760, padX * 2 + columns.length * colW);
  const svgH = Math.max(240, padY * 2 + maxRows * rowH + 64);

  const stepCoords = new Map();
  columns.forEach((col, cIdx) => {
    const x = padX + cIdx * colW;
    col.steps.forEach((st, rIdx) => {
      const y = padY + rIdx * rowH;
      stepCoords.set(st.id, { x, y, w: 152, h: 54, colIdx: cIdx, rowIdx: rIdx, step: st });
    });
  });

  // Flechas de avance entre columnas consecutivas
  const forwardLinesSvg = [];
  for (let c = 0; c < columns.length - 1; c++) {
    const curCol = columns[c];
    const nextCol = columns[c + 1];
    curCol.steps.forEach((sA) => {
      nextCol.steps.forEach((sB) => {
        const a = stepCoords.get(sA.id);
        const b = stepCoords.get(sB.id);
        if (!a || !b) return;
        const Highlight = agentStepSet.has(sA.id) || agentStepSet.has(sB.id);
        const x1 = a.x + a.w;
        const y1 = a.y + a.h * 0.5;
        const x2 = b.x;
        const y2 = b.y + b.h * 0.5;
        forwardLinesSvg.push(
          `<path d="M ${x1} ${y1} C ${(x1 + x2) * 0.5} ${y1}, ${(x1 + x2) * 0.5} ${y2}, ${x2} ${y2}" fill="none" stroke="${
            Highlight ? '#4b8dff' : '#94a3b8'
          }" stroke-width="${Highlight ? '2.4' : '1.3'}" opacity="${Highlight ? '0.95' : '0.45'}" marker-end="url(#pa-arrow)" />`
        );
      });
    });
  }

  // Devoluciones por corrección o rechazo (`vuelve_a[]`) con línea punteada
  const correctionArcsSvg = [];
  const correctionSummaryItems = [];
  pasos.forEach((st) => {
    const vuelve = Array.isArray(st.vuelve_a) ? st.vuelve_a : [];
    vuelve.forEach((v, vIdx) => {
      const fromBox = stepCoords.get(st.id);
      const toBox = stepCoords.get(v.destino);
      if (!fromBox || !toBox) return;

      const isRelevant = agentStepSet.has(st.id) || agentStepSet.has(v.destino);
      correctionSummaryItems.push({
        from: st.nombre || st.id,
        to: v.destino,
        cuando: v.cuando || 'corrige',
        isRelevant
      });

      const x1 = fromBox.x + fromBox.w * 0.5;
      const y1 = fromBox.y + fromBox.h;
      const x2 = toBox.x + toBox.w * 0.5;
      const y2 = toBox.y + toBox.h;
      const arcDepth = svgH - 18 - (vIdx % 3) * 10;

      correctionArcsSvg.push(
        `<path d="M ${x1} ${y1} Q ${(x1 + x2) * 0.5} ${arcDepth} ${x2} ${y2}" fill="none" stroke="${
          isRelevant ? '#D85A30' : '#cbd5e1'
        }" stroke-width="${
          isRelevant ? '2.2' : '1.2'
        }" stroke-dasharray="6 4" opacity="${isRelevant ? '0.95' : '0.4'}" marker-end="url(#pa-arrow-corr)" />`
      );
    });
  });

  const nodesSvg = Array.from(stepCoords.values())
    .map(({ x, y, w, h, step }) => {
      const isMine = agentStepSet.has(step.id);
      const isUpstream = upstreamSteps.some((u) => u.id === step.id);
      const isDownstream = downstreamSteps.some((d) => d.id === step.id);

      const fill = isMine
        ? '#7F77DD'
        : isUpstream || isDownstream
          ? '#e0e7ff'
          : '#ffffff';
      const stroke = isMine
        ? '#4c1d95'
        : step.tipo === 'revision'
          ? '#1D9E75'
          : step.tipo === 'aprobacion'
            ? '#D85A30'
            : '#94a3b8';
      const textFill = isMine ? '#ffffff' : '#1b2333';
      const subFill = isMine ? '#e2e8f0' : '#475569';
      const agLabel =
        (step.agentes || []).map((id) => agentNameById.get(id) || id).join(', ') || step.tipo;

      return `
        <g transform="translate(${x}, ${y})">
          <rect width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${
            isMine ? '3' : '1.6'
          }" />
          <text x="10" y="22" fill="${textFill}" font-size="13" font-weight="700" font-family="Segoe UI, sans-serif">
            ${escapeHtml(String(step.nombre || step.id).slice(0, 20))}
          </text>
          <text x="10" y="41" fill="${subFill}" font-size="11" font-family="ui-monospace, monospace">
            ${escapeHtml(String(agLabel).slice(0, 22))}
          </text>
        </g>
      `;
    })
    .join('');

  const formatStepNeighbors = (list) => {
    if (!list.length) return 'Inicio / Fin del flujo';
    return list
      .map((s) => {
        const who = (s.agentes || []).map((id) => agentNameById.get(id) || id).join(', ');
        return `${s.nombre || s.id}${who ? ` (${who})` : ''}`;
      })
      .join(' · ');
  };

  return `
    <div class="pa-view-section">
      <div class="pa-handoff-grid">
        <div class="pa-handoff-card">
          <span class="pa-stat-label">Quién le entrega trabajo</span>
          <strong>${escapeHtml(formatStepNeighbors(upstreamSteps))}</strong>
        </div>
        <div class="pa-handoff-card pa-handoff-card--active">
          <span class="pa-stat-label">Pasos de este agente</span>
          <strong>${escapeHtml((agent?.pasos || []).join(', ') || 'Ninguno')}</strong>
        </div>
        <div class="pa-handoff-card">
          <span class="pa-stat-label">A quién se lo pasa</span>
          <strong>${escapeHtml(formatStepNeighbors(downstreamSteps))}</strong>
        </div>
      </div>

      <div class="pa-process-svg-scroll">
        <svg viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" role="img" aria-label="Grafo 2D de la orquestación">
          <defs>
            <marker id="pa-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#4b8dff" />
            </marker>
            <marker id="pa-arrow-corr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D85A30" />
            </marker>
          </defs>
          ${forwardLinesSvg.join('')}
          ${correctionArcsSvg.join('')}
          ${nodesSvg}
        </svg>
      </div>

      <div class="pa-process-legend">
        <span><i class="pa-line-solid"></i> Flujo normal entre pasos</span>
        <span><i class="pa-line-dashed"></i> Devolución por corrección / rechazo (<code>vuelve_a</code>)</span>
      </div>
    </div>
  `;
}

/**
 * Vista 6 · Evals y trazas (`evals.indicadores` y `metricas`).
 * Si vienen vacíos: «Todavía no hay corridas reales de este agente».
 */
export function renderEvalsViewHtml(agent) {
  const indicadores = Array.isArray(agent?.evals?.indicadores) ? agent.evals.indicadores : [];
  const metricas =
    agent?.metricas && typeof agent.metricas === 'object' && Object.keys(agent.metricas).length > 0
      ? agent.metricas
      : null;

  if (indicadores.length === 0 && !metricas) {
    return `
      <div class="pa-empty-state" data-testid="empty-agent-evals">
        <div class="pa-empty-title">Todavía no hay corridas reales de este agente</div>
        <p class="pa-empty-sub">
          <code>evals.indicadores</code> está vacío y <code>metricas</code> es <code>null</code> en el JSON actual.
        </p>
      </div>
    `;
  }

  return `
    <div class="pa-view-section">
      ${
        indicadores.length > 0
          ? `
        <h4>Indicadores de evaluación (<code>evals.indicadores</code>)</h4>
        <div class="pa-evals-grid">
          ${indicadores
            .map(
              (ind) => `
            <div class="pa-stat-card">
              <span class="pa-stat-label">${escapeHtml(ind.nombre || ind.id || '')}</span>
              <strong class="pa-stat-big">${escapeHtml(ind.valor ?? '-')}</strong>
            </div>
          `
            )
            .join('')}
        </div>
      `
          : ''
      }
      ${
        metricas
          ? `
        <h4>Métricas de trazas (<code>metricas</code>)</h4>
        <pre class="pa-prompt-body">${escapeHtml(JSON.stringify(metricas, null, 2))}</pre>
      `
          : ''
      }
    </div>
  `;
}

/**
 * Pestaña 2 · Lista numerada de `repositorios[]`:
 * - `n`, `nombre`, `url` (se abre en pestaña nueva), `tipo` (crear / mejorar),
 *   `entrada`, `estado` y `piso`.
 * - Si viene vacía: «Ningún repositorio ha pasado por la oficina todavía».
 * - Todo lo que traiga `"ejemplo": true` lleva un letrero visible «EJEMPLO».
 */
export function renderRepositoriesListHtml(repositorios = []) {
  if (!Array.isArray(repositorios) || repositorios.length === 0) {
    return `
      <div class="pa-empty-state" data-testid="empty-repositories">
        <div class="pa-empty-title">Ningún repositorio ha pasado por la oficina todavía</div>
        <p class="pa-empty-sub">La lista <code>repositorios[]</code> llegó vacía en el JSON.</p>
      </div>
    `;
  }

  return `
    <div class="pa-repo-list" role="list">
      ${repositorios
        .map((repo) => {
          const isEjemplo = repo.ejemplo === true;
          const deptsCount = Array.isArray(repo.departamentos) ? repo.departamentos.length : 0;
          return `
            <div class="pa-repo-row" role="listitem" data-repo-id="${escapeHtml(repo.id)}">
              <div class="pa-repo-num">#${escapeHtml(repo.n ?? '')}</div>
              <div class="pa-repo-main">
                <div class="pa-repo-title-line">
                  <button
                    type="button"
                    class="pa-repo-open-btn"
                    data-open-repo-id="${escapeHtml(repo.id)}"
                  >
                    ${escapeHtml(repo.nombre || repo.id)}
                  </button>
                  ${
                    isEjemplo
                      ? `<span class="pa-badge-ejemplo" data-testid="repo-ejemplo-badge">EJEMPLO</span>`
                      : ''
                  }
                  <span class="pa-repo-chip pa-repo-chip--tipo">${escapeHtml(repo.tipo || '')}</span>
                  <span class="pa-repo-chip">${escapeHtml(repo.piso || '')}</span>
                  <span class="pa-repo-chip pa-repo-chip--estado">${escapeHtml(repo.estado || '')}</span>
                </div>
                <div class="pa-repo-meta-line">
                  <span>Entrada: <strong>${escapeHtml(repo.entrada || '-')}</strong></span>
                  ${
                    repo.url
                      ? `<a href="${escapeHtml(
                          repo.url
                        )}" target="_blank" rel="noopener noreferrer" class="pa-repo-ext-link">Abrir enlace del repositorio ↗</a>`
                      : ''
                  }
                  <span>Departamentos: <strong>${deptsCount}</strong></span>
                </div>
              </div>
              <div class="pa-repo-action">
                <button
                  type="button"
                  class="pa-btn-primary"
                  data-open-repo-id="${escapeHtml(repo.id)}"
                >
                  Ver agentes →
                </button>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

