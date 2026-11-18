/**
 * ============================================================================
 * TABLERO DEL PROYECTO «DOS PUERTAS» · LA FÁBRICA Y LOS REPOSITORIOS
 * ============================================================================
 * Reglas:
 *  - Todo texto proveniente del JSON se inserta con `textContent`, nunca `innerHTML`.
 *  - Cero datos quemados: todo se lee del contrato `paneles-proyecto` y de los
 *    agentes de `panel-agentes` (`ai-engineering`).
 *  - Formato de números en español (`es-ES`: miles con punto, decimales con coma).
 */

export const FABRICA_TABS = [
  { id: 'agentes', label: 'Agentes' },
  { id: 'arnes', label: 'Arnés' },
  { id: 'llm', label: 'LLM' },
  { id: 'llmops', label: 'LLMOps' },
  { id: 'evals', label: 'Evals' },
  { id: 'rubricas', label: 'Rúbricas' }
];

export const REPO_TABS = [
  { id: 'agentes', label: 'Agentes' },
  { id: 'arnes', label: 'Arnés' },
  { id: 'llm', label: 'LLM' },
  { id: 'llmops', label: 'LLMOps' },
  { id: 'evals', label: 'Evals' },
  { id: 'cambios', label: 'Cambios' }
];

const KANBAN_ORDER = ['cola', 'trabajando', 'decision', 'terminado'];

const nfInt = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });
const nfDec = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });

export function fmtNum(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  return Number.isInteger(n) ? nfInt.format(n) : nfDec.format(n);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function makeModelPill(rawModel) {
  const txt = String(rawModel || 'sonnet');
  const lower = txt.toLowerCase();
  const isOpus = lower.includes('opus');
  const cls = isOpus ? 'py-pill py-pill--opus' : 'py-pill py-pill--sonnet';
  return el('span', cls, txt.toUpperCase());
}

function makeEstadoPill(estadoRaw) {
  const e = String(estadoRaw || '').toLowerCase();
  if (e === 'activo' || e === 'ok' || e === 'aprobado') {
    return el('span', 'py-pill py-pill--ok', estadoRaw);
  }
  if (e === 'pendiente' || e === 'medio' || e === 'borrador') {
    return el('span', 'py-pill py-pill--medio', estadoRaw);
  }
  if (e === 'mal') {
    return el('span', 'py-pill py-pill--mal', estadoRaw);
  }
  return el('span', 'py-pill py-pill--muted', estadoRaw || '—');
}

function initialsOf(name) {
  const parts = String(name || 'AG')
    .replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9 ]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => !['de', 'y', 'en', 'la', 'el', 'del'].includes(w.toLowerCase()));
  if (!parts.length) return 'AG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function renderSpendMeter(title, usedValue, capValue) {
  const card = el('div', 'py-card');
  card.appendChild(el('h3', 'py-card-title', title));

  const used = Number(usedValue || 0);
  const cap = Number(capValue || 1);
  const pct = cap > 0 ? Math.min(100, Math.round((used / cap) * 100)) : 0;

  const head = el('div', 'py-meter-head');
  const left = el('span', '', `${fmtNum(used)} de ${fmtNum(cap)} tokens`);
  left.style.color = 'var(--tb-text-main)';
  left.style.fontWeight = '600';
  const right = el('span', 'tb-tabular', `${fmtNum(pct)} % del tope`);
  right.style.color = 'var(--py-accent-text)';
  right.style.fontWeight = '700';
  head.appendChild(left);
  head.appendChild(right);
  card.appendChild(head);

  const track = el('div', 'py-meter-track');
  const fill = el('div', 'py-meter-fill');
  fill.style.width = `${pct}%`;
  track.appendChild(fill);
  card.appendChild(track);
  return card;
}

function renderEmptyBlockNotice(repoEstado) {
  const box = el('div', 'py-empty-state');
  const t = el('div', '', 'Este repositorio todavía no tiene esta información');
  t.style.fontSize = '15px';
  t.style.fontWeight = '700';
  t.style.color = 'var(--tb-text-main)';
  t.style.marginBottom = '6px';
  const sub = el(
    'p',
    '',
    repoEstado === 'cola'
      ? 'Está en cola: se llena después del escaneo del Analista.'
      : 'No usa IA en esta parte. La primera mejora sería medirla.'
  );
  sub.style.margin = '0';
  sub.style.fontSize = '13.5px';
  sub.style.color = 'var(--tb-text-muted)';
  box.appendChild(t);
  box.appendChild(sub);
  return box;
}

function renderGoalFrameShell({
  isRepos,
  backLabel,
  onBack,
  titleText,
  onTitleClick,
  goalText,
  tabs,
  activeTab,
  onTabClick,
  isExample,
  bodyNode
}) {
  const frame = el('section', isRepos ? 'py-frame py-frame--repos' : 'py-frame');
  const head = el('div', 'py-frame-head');

  const topRow = el('div', 'py-frame-top');
  const backBtn = el('button', 'py-back-btn', backLabel);
  backBtn.type = 'button';
  backBtn.addEventListener('click', onBack);
  topRow.appendChild(backBtn);

  if (isExample) {
    topRow.appendChild(el('span', 'py-example-badge', 'datos de ejemplo'));
  }
  head.appendChild(topRow);

  const titleBtn = el('button', 'py-title-btn');
  titleBtn.type = 'button';
  titleBtn.appendChild(el('span', '', titleText));
  if (activeTab === 'resumen') {
    const activeChip = el('span', 'py-pill py-pill--muted', 'Resumen');
    titleBtn.appendChild(activeChip);
  }
  titleBtn.addEventListener('click', onTitleClick);
  head.appendChild(titleBtn);

  if (goalText) {
    head.appendChild(el('p', 'py-goal-text', goalText));
  }

  if (Array.isArray(tabs) && tabs.length) {
    const tabBar = el('nav', 'py-tabs');
    tabBar.setAttribute('aria-label', 'Secciones del objetivo');
    tabs.forEach((tab) => {
      const btn = el('button', `py-tab${activeTab === tab.id ? ' is-active' : ''}`, tab.label);
      btn.type = 'button';
      if (activeTab === tab.id) btn.setAttribute('aria-current', 'page');
      btn.addEventListener('click', () => onTabClick(tab.id));
      tabBar.appendChild(btn);
    });
    head.appendChild(tabBar);
  }

  const body = el('div', 'py-frame-body');
  if (bodyNode) body.appendChild(bodyNode);

  frame.appendChild(head);
  frame.appendChild(body);
  return frame;
}

function makeSolidKpiIcon(kind) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'tb-kpi-icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const specs = {
    users: [
      ['path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }],
      ['circle', { cx: '9', cy: '7', r: '4' }],
      ['path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }],
      ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }]
    ],
    pulse: [['polyline', { points: '22 12 18 12 15 21 9 3 6 12 2 12' }]],
    cpu: [
      ['rect', { x: '4', y: '4', width: '16', height: '16', rx: '2' }],
      ['rect', { x: '9', y: '9', width: '6', height: '6' }]
    ],
    shield: [['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }]],
    folder: [['path', { d: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z' }]]
  };

  (specs[kind] || specs.cpu).forEach(([tag, attrs]) => {
    const s = document.createElementNS(ns, tag);
    Object.keys(attrs).forEach((k) => s.setAttribute(k, attrs[k]));
    svg.appendChild(s);
  });
  return svg;
}

function renderDoorCard({ doorNum, kicker, title, desc, stats, isRepos, secondaryLabel, onSecondary, onEnter }) {
  const card = el('div', isRepos ? 'py-door py-door--repos' : 'py-door');
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  const stripe = el('div', 'py-door-stripe');
  stripe.appendChild(el('span', 'py-door-num tb-tabular', String(doorNum)));
  stripe.appendChild(el('span', 'py-door-kicker', kicker));
  card.appendChild(stripe);

  const body = el('div', 'py-door-body');
  body.appendChild(el('h2', 'py-door-title', title));
  body.appendChild(el('p', 'py-door-desc', desc));

  const statsGrid = el('div', 'py-door-stats');
  stats.forEach((st) => {
    const box = el('div', `tb-kpi-solid ${st.tone || 'sky'}`);
    const textWrap = el('div');
    textWrap.appendChild(el('div', 'tb-kpi-num tb-tabular', st.value));
    textWrap.appendChild(el('div', 'tb-kpi-lbl', st.label));
    if (st.sub) textWrap.appendChild(el('div', 'tb-kpi-sub', st.sub));
    box.appendChild(textWrap);
    box.appendChild(makeSolidKpiIcon(st.icon || 'cpu'));
    statsGrid.appendChild(box);
  });
  body.appendChild(statsGrid);
  card.appendChild(body);

  const footer = el('div', 'py-door-footer');
  if (secondaryLabel && typeof onSecondary === 'function') {
    const secBtn = el('button', 'py-back-btn', secondaryLabel);
    secBtn.type = 'button';
    secBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      onSecondary();
    });
    footer.appendChild(secBtn);
  }
  footer.appendChild(el('span', 'py-door-enter', 'Entrar →'));
  card.appendChild(footer);

  card.addEventListener('click', onEnter);
  card.addEventListener('keydown', (ev) => {
    if (ev.target !== card) return;
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      onEnter();
    }
  });
  return card;
}

function renderPortada(data, isExample, callbacks) {
  const wrap = el('div', 'py-wrap');

  const head = el('div', 'tb-title-row');
  const titleWrap = el('div');
  titleWrap.appendChild(el('h1', 'tb-h1', 'Oficina DevMinus · AI Engineering y LLMOps'));
  titleWrap.appendChild(
    el('p', 'tb-subtitle', 'El proyecto tiene dos objetivos. Cada uno tiene su propio panel.')
  );
  head.appendChild(titleWrap);
  if (isExample) {
    head.appendChild(el('span', 'py-example-badge', 'datos de ejemplo'));
  }
  wrap.appendChild(head);

  const r = data.fabrica?.resumen || {};
  const repos = Array.isArray(data.repositorios) ? data.repositorios : [];
  const waitingDecisionCount = repos.filter((rp) => rp.estado === 'decision').length;

  const grid = el('div', 'py-doors-grid');

  grid.appendChild(
    renderDoorCard({
      doorNum: 1,
      kicker: 'La fábrica',
      title: 'La arquitectura de agentes',
      desc: data.fabrica?.objetivo || '',
      isRepos: false,
      stats: [
        {
          value: fmtNum(r.agentes_total),
          label: 'Agentes',
          sub: `${fmtNum(r.agentes_opus)} Opus · ${fmtNum(r.agentes_sonnet)} Sonnet`,
          tone: 'red',
          icon: 'users'
        },
        {
          value: fmtNum(r.tokens_medidos),
          label: 'Tokens medidos',
          sub: 'medidos en pruebas',
          tone: 'amber',
          icon: 'pulse'
        },
        {
          value: fmtNum(r.rubricas),
          label: 'Rúbricas',
          sub: 'criterios activos',
          tone: 'sky',
          icon: 'shield'
        }
      ],
      secondaryLabel: 'Panel métricas (#proyecto/fabrica)',
      onSecondary: () => callbacks.navigateProyecto('fabrica', 'resumen'),
      onEnter: () => callbacks.navigateDept('ai-engineering', 'resumen')
    })
  );

  grid.appendChild(
    renderDoorCard({
      doorNum: 2,
      kicker: 'Los repositorios',
      title: 'Mejorar y construir repositorios',
      desc: 'Traer repositorios y mejorarlos o construirlos con los agentes, midiendo su gasto de tokens y sus procesos.',
      isRepos: true,
      stats: [
        {
          value: fmtNum(repos.length),
          label: 'Repositorios',
          sub: 'en seguimiento',
          tone: 'violet',
          icon: 'folder'
        },
        {
          value: fmtNum(waitingDecisionCount),
          label: 'Tu decisión',
          sub: 'esperando respuesta',
          tone: 'amber',
          icon: 'pulse'
        },
        {
          value: 'Hasta 3',
          label: 'Activos',
          sub: 'a la vez',
          tone: 'cream',
          icon: 'cpu'
        }
      ],
      onEnter: () => callbacks.navigateProyecto('repos')
    })
  );

  wrap.appendChild(grid);
  return wrap;
}

function renderStatCard(label, numText, subText, tone = 'sky', iconKind = 'cpu') {
  const card = el('div', `tb-kpi-solid ${tone}`);
  const wrap = el('div');
  wrap.appendChild(el('div', 'tb-kpi-num tb-tabular', numText));
  wrap.appendChild(el('div', 'tb-kpi-lbl', label));
  if (subText) wrap.appendChild(el('div', 'tb-kpi-sub', subText));
  card.appendChild(wrap);
  card.appendChild(makeSolidKpiIcon(iconKind));
  return card;
}

function renderFabricaTabContent(data, subTab, proyectoResult, uiState, callbacks) {
  const fab = data.fabrica || {};
  const frag = document.createDocumentFragment();

  if (subTab === 'resumen') {
    const r = fab.resumen || {};
    const grid = el('div', 'tb-kpi-4');
    grid.appendChild(
      renderStatCard(
        'Agentes totales',
        fmtNum(r.agentes_total),
        `${fmtNum(r.agentes_opus)} Opus · ${fmtNum(r.agentes_sonnet)} Sonnet`,
        'red',
        'users'
      )
    );
    grid.appendChild(
      renderStatCard(
        'Tokens medidos',
        fmtNum(r.tokens_medidos),
        `Tope por llamada: ${fmtNum(r.tope_llamada)}`,
        'amber',
        'pulse'
      )
    );
    grid.appendChild(
      renderStatCard(
        'Recuperación RAG',
        fmtNum(r.rag_hit),
        `Meta: ${fmtNum(r.rag_meta)}`,
        'sky',
        'cpu'
      )
    );
    grid.appendChild(
      renderStatCard(
        'Checklist listo',
        `${fmtNum(r.checklist?.listos)} de ${fmtNum(r.checklist?.necesarios)}`,
        `${fmtNum(r.rubricas)} rúbricas definidas`,
        'violet',
        'shield'
      )
    );
    frag.appendChild(grid);
    frag.appendChild(renderSpendMeter('Gasto frente al tope de un trabajo', r.tokens_medidos, r.tope_trabajo));
    return frag;
  }

  if (subTab === 'agentes') {
    const agents = Array.isArray(proyectoResult.fabricaAgents) ? proyectoResult.fabricaAgents : [];
    if (!agents.length) {
      const empty = el('div', 'py-empty-state', 'Sin fichas cargadas en panel-agentes.');
      frag.appendChild(empty);
      return frag;
    }

    const grid = el('div', 'py-agents-grid');
    agents.forEach((ag) => {
      const card = el('button', 'py-agent-card');
      card.type = 'button';

      const head = el('div', 'py-agent-head');
      head.appendChild(el('div', 'py-agent-avatar', initialsOf(ag.nombre || ag.id)));
      const info = el('div');
      info.appendChild(el('div', 'py-agent-name', ag.nombre || ag.id));
      info.appendChild(el('div', 'py-agent-role', ag.funcion || ag.rol || ''));
      head.appendChild(info);
      card.appendChild(head);

      const meta = el('div', 'py-agent-meta');
      const modelId =
        ag.modelo && typeof ag.modelo === 'object'
          ? ag.modelo.familia || ag.modelo.id || ag.modelo.nombre
          : ag.modelo;
      meta.appendChild(makeModelPill(modelId || 'sonnet'));

      const stepList = Array.isArray(ag.pasos) ? ag.pasos.join(', ') : '';
      if (stepList) {
        meta.appendChild(el('span', 'py-pill py-pill--muted', `Pasos: ${stepList}`));
      }

      const cap =
        ag.modelo?.tope_por_llamada ||
        ag.arnes?.topes?.tokens_por_llamada ||
        ag.arnes?.topes?.por_llamada ||
        ag.arnes?.topes?.tokens ||
        ag.tope_tokens ||
        fab.resumen?.tope_llamada;
      if (cap) {
        meta.appendChild(el('span', 'py-pill py-pill--muted', `Tope: ${fmtNum(cap)}`));
      }

      card.appendChild(meta);
      card.addEventListener('click', () => {
        if (typeof callbacks.onOpenAgentSheet === 'function') {
          callbacks.onOpenAgentSheet(proyectoResult.fabricaDeptId || 'ai-engineering', ag.id);
        }
      });
      grid.appendChild(card);
    });

    frag.appendChild(grid);
    return frag;
  }

  if (subTab === 'arnes') {
    const ar = fab.arnes || {};
    const accGrid = el('div', 'py-acc-grid');

    const makeAcc = (key, title, renderBody) => {
      const box = el('div', 'py-acc-card');
      const open = Boolean(uiState.harnessOpen[key]);
      const btn = el('button', 'py-acc-btn');
      btn.type = 'button';
      btn.setAttribute('aria-expanded', String(open));
      btn.appendChild(el('span', '', title));
      btn.appendChild(el('span', '', open ? '▴' : '▾'));
      btn.addEventListener('click', () => {
        uiState.harnessOpen[key] = !open;
        callbacks.rerender();
      });
      box.appendChild(btn);

      if (open) {
        const body = el('div', 'py-acc-body');
        renderBody(body);
        box.appendChild(body);
      }
      return box;
    };

    accGrid.appendChild(
      makeAcc('loops', 'Loops', (body) => {
        (ar.loops || []).forEach((lp) => {
          const row = el('div', 'py-kv-row');
          const left = el('div');
          const title = el('div', '', lp.nombre);
          title.style.fontWeight = '700';
          left.appendChild(title);
          if (lp.detalle) {
            const det = el('div', '', lp.detalle);
            det.style.fontSize = '12.5px';
            det.style.color = 'var(--tb-text-muted)';
            left.appendChild(det);
          }
          row.appendChild(left);
          row.appendChild(makeEstadoPill(lp.estado));
          body.appendChild(row);
        });
      })
    );

    accGrid.appendChild(
      makeAcc('proceso', 'Proceso', (body) => {
        const chain = el('div', 'py-steps-chain');
        (ar.pasos || []).forEach((step, idx) => {
          chain.appendChild(el('span', 'py-step-node', `${idx + 1}. ${step}`));
        });
        body.appendChild(chain);
      })
    );

    accGrid.appendChild(
      makeAcc('permisos', 'Permisos y topes', (body) => {
        (ar.capas || []).forEach((capa) => {
          const row = el('div', 'py-kv-row');
          const left = el('div');
          const name = el('div', '', capa.nombre);
          name.style.fontWeight = '700';
          left.appendChild(name);
          if (capa.detalle) {
            const det = el('div', '', capa.detalle);
            det.style.fontSize = '12.5px';
            det.style.color = 'var(--tb-text-muted)';
            left.appendChild(det);
          }
          row.appendChild(left);
          body.appendChild(row);
        });
        const tp = ar.topes || {};
        const topesRow = el('div', 'py-kv-row');
        topesRow.appendChild(el('span', '', 'Topes'));
        topesRow.appendChild(
          el(
            'span',
            'py-pill py-pill--muted tb-tabular',
            `${fmtNum(tp.por_llamada)}/llamada · ${fmtNum(tp.por_trabajo)}/trabajo · ${fmtNum(tp.vueltas_max)} vueltas`
          )
        );
        body.appendChild(topesRow);
      })
    );

    frag.appendChild(accGrid);

    const mem = ar.memoria || {};
    const memCard = el('div', 'py-card');
    memCard.appendChild(el('h3', 'py-card-title', 'Memoria y RAG'));
    const memStats = el('div', 'py-stat-grid py-stat-grid--3');
    memStats.style.marginBottom = '0';
    memStats.appendChild(
      renderStatCard('Tipos de memoria', (mem.tipos || []).join(' · ') || '—', null, 'sky', 'cpu')
    );
    memStats.appendChild(renderStatCard('Trozos en RAG', fmtNum(mem.trozos_rag), null, 'violet', 'folder'));
    memStats.appendChild(renderStatCard('Embeddings', mem.embeddings || '—', null, 'cream', 'shield'));
    memCard.appendChild(memStats);
    frag.appendChild(memCard);
    return frag;
  }

  if (subTab === 'llm') {
    const llm = fab.llm || {};
    const reparto = Array.isArray(llm.reparto) ? llm.reparto : [];
    const totalAg = reparto.reduce((acc, x) => acc + Number(x.agentes || 0), 0) || 1;

    const barCard = el('div', 'py-card');
    barCard.appendChild(el('h3', 'py-card-title', 'Reparto de modelos'));
    const stacked = el('div', 'py-stacked-bar');
    reparto.forEach((item) => {
      const seg = el(
        'div',
        String(item.modelo).toLowerCase().includes('opus')
          ? 'py-stack-seg--opus'
          : 'py-stack-seg--sonnet'
      );
      seg.style.width = `${(Number(item.agentes || 0) / totalAg) * 100}%`;
      stacked.appendChild(seg);
    });
    barCard.appendChild(stacked);

    const kv = el('div', 'py-kv-list');
    reparto.forEach((item) => {
      const row = el('div', 'py-kv-row');
      const left = el('div');
      left.style.display = 'flex';
      left.style.alignItems = 'center';
      left.style.gap = '10px';
      left.appendChild(makeModelPill(item.modelo));
      left.appendChild(el('span', '', item.para || ''));
      row.appendChild(left);
      row.appendChild(el('span', 'tb-tabular', `${fmtNum(item.agentes)} agentes`));
      kv.appendChild(row);
    });
    barCard.appendChild(kv);
    frag.appendChild(barCard);

    const costs = Array.isArray(llm.costo_paso_minimo) ? llm.costo_paso_minimo : [];
    const opusCost = costs.find((c) => String(c.modelo).toLowerCase().includes('opus'));
    const sonnetCost = costs.find((c) => String(c.modelo).toLowerCase().includes('sonnet'));
    const statGrid = el('div', 'py-stat-grid py-stat-grid--3');
    statGrid.appendChild(
      renderStatCard('Paso mínimo Opus', opusCost ? `${opusCost.usd} USD` : '—', 'Modelo líder/diseño', 'amber', 'cpu')
    );
    statGrid.appendChild(
      renderStatCard('Paso mínimo Sonnet', sonnetCost ? `${sonnetCost.usd} USD` : '—', 'Modelo análisis/construcción', 'sky', 'cpu')
    );
    statGrid.appendChild(
      renderStatCard(
        'Tope por llamada',
        fmtNum(fab.resumen?.tope_llamada || fab.arnes?.topes?.por_llamada),
        'Límite configurado',
        'violet',
        'shield'
      )
    );
    frag.appendChild(statGrid);

    if (llm.nota) {
      const nota = el('p', '', llm.nota);
      nota.style.margin = '4px 0 0';
      nota.style.fontSize = '12.5px';
      nota.style.color = 'var(--tb-text-muted)';
      frag.appendChild(nota);
    }
    return frag;
  }

  if (subTab === 'llmops') {
    const ops = fab.llmops || {};
    const grid = el('div', 'tb-kpi-4');
    grid.appendChild(renderStatCard('Tokens en pruebas', fmtNum(ops.tokens_pruebas), null, 'red', 'pulse'));
    const secRange = Array.isArray(ops.segundos_por_paso)
      ? `${fmtNum(ops.segundos_por_paso[0])}–${fmtNum(ops.segundos_por_paso[1])} s`
      : fmtNum(ops.segundos_por_paso);
    grid.appendChild(renderStatCard('Segundos por paso', secRange, null, 'amber', 'pulse'));
    const cacheRange = Array.isArray(ops.cache_leida_por_paso)
      ? `${fmtNum(ops.cache_leida_por_paso[0])}–${fmtNum(ops.cache_leida_por_paso[1])}`
      : fmtNum(ops.cache_leida_por_paso);
    grid.appendChild(renderStatCard('Caché leída por paso', cacheRange, 'tokens en caché', 'sky', 'cpu'));
    grid.appendChild(renderStatCard('Trazas', ops.trazas || '—', null, 'violet', 'shield'));
    frag.appendChild(grid);
    frag.appendChild(renderSpendMeter('Gasto frente al tope de un trabajo', ops.tokens_pruebas, ops.tope_trabajo));
    return frag;
  }

  if (subTab === 'rubricas') {
    const rubricas = Array.isArray(fab.evals?.rubricas) ? fab.evals.rubricas : [];
    const rubCard = el('div', 'py-card');
    const headTitle = el('h3', 'py-card-title', 'Rúbricas de calificación');
    headTitle.appendChild(el('span', 'py-pill py-pill--muted tb-tabular', `${fmtNum(rubricas.length)} definidas`));
    rubCard.appendChild(headTitle);

    if (rubricas.length) {
      const rubList = el('div', 'py-kv-list');
      rubricas.forEach((rb) => {
        const row = el('div', 'py-kv-row');
        const left = el('div');
        const title = el('div', '', `${rb.id || '—'} · v${rb.version || '1.0.0'}`);
        title.style.fontWeight = '700';
        left.appendChild(title);
        const sub = el('div', '', `${fmtNum(rb.criterios)} criterios · Revisor: ${rb.revisor || '—'}`);
        sub.style.fontSize = '12.5px';
        sub.style.color = 'var(--tb-text-muted)';
        left.appendChild(sub);
        row.appendChild(left);
        row.appendChild(makeEstadoPill(rb.estado));
        rubList.appendChild(row);
      });
      rubCard.appendChild(rubList);
    }

    const emptyNotice = el(
      'div',
      'py-empty-state',
      'El catálogo de criterios por enfoque llega en la próxima versión'
    );
    emptyNotice.style.marginTop = rubricas.length ? '14px' : '0';
    emptyNotice.style.padding = rubricas.length ? '18px 16px' : '32px 20px';
    emptyNotice.style.color = 'var(--tb-text-muted)';
    emptyNotice.style.fontSize = '13.5px';
    rubCard.appendChild(emptyNotice);

    frag.appendChild(rubCard);
    return frag;
  }

  // evals
  const ev = fab.evals || {};
  const rubCard = el('div', 'py-card');
  rubCard.appendChild(el('h3', 'py-card-title', 'Rúbricas'));
  const rubList = el('div', 'py-kv-list');
  (ev.rubricas || []).forEach((rb) => {
    const row = el('div', 'py-kv-row');
    const left = el('div');
    const title = el('div', '', `${rb.id} · v${rb.version}`);
    title.style.fontWeight = '700';
    left.appendChild(title);
    const sub = el('div', '', `${fmtNum(rb.criterios)} criterios · Revisor: ${rb.revisor || '—'}`);
    sub.style.fontSize = '12.5px';
    sub.style.color = 'var(--tb-text-muted)';
    left.appendChild(sub);
    row.appendChild(left);
    row.appendChild(makeEstadoPill(rb.estado));
    rubList.appendChild(row);
  });
  rubCard.appendChild(rubList);
  frag.appendChild(rubCard);

  const rag = ev.rag || {};
  const ragCard = el('div', 'py-card');
  ragCard.appendChild(el('h3', 'py-card-title', 'Medidor del RAG'));
  const hitPct = Math.min(100, Math.round(Number(rag.hit || 0) * 100));
  const metaPct = Math.min(100, Math.round(Number(rag.meta || 0) * 100));

  const mHead = el('div', 'py-meter-head');
  mHead.appendChild(el('span', '', `Recuperación actual: ${fmtNum(rag.hit)} (${fmtNum(hitPct)} %)`));
  mHead.appendChild(
    el('span', '', `Meta: ${fmtNum(rag.meta)} · Ahorro de contexto: ${fmtNum(rag.ahorro_pct)} %`)
  );
  ragCard.appendChild(mHead);

  const track = el('div', 'py-meter-track');
  const fill = el('div', 'py-meter-fill');
  fill.style.width = `${hitPct}%`;
  const pin = el('div', 'py-rag-goal-pin');
  pin.style.left = `${metaPct}%`;
  pin.title = `Meta ${fmtNum(rag.meta)}`;
  track.appendChild(fill);
  track.appendChild(pin);
  ragCard.appendChild(track);

  if (Array.isArray(rag.fallan) && rag.fallan.length) {
    const failTitle = el('div', '', 'Preguntas que fallan');
    failTitle.style.marginTop = '16px';
    failTitle.style.marginBottom = '8px';
    failTitle.style.fontSize = '13px';
    failTitle.style.fontWeight = '600';
    failTitle.style.color = 'var(--tb-text-muted)';
    ragCard.appendChild(failTitle);

    const chips = el('div', 'py-chips-row');
    rag.fallan.forEach((qid) => chips.appendChild(el('span', 'py-pill py-pill--mal', qid)));
    ragCard.appendChild(chips);
  }
  frag.appendChild(ragCard);
  return frag;
}

function formatRepoHeadlineMetric(ind) {
  if (!ind) return { big: 'Todavía sin medir', sub: '' };
  const nameLower = String(ind.nombre || '').toLowerCase();
  const antes = Number(ind.antes);
  const ahora = Number(ind.ahora);
  if (nameLower.includes('tokens por tarea') && Number.isFinite(antes) && antes > 0 && Number.isFinite(ahora)) {
    const diffPct = Math.round(((ahora - antes) / antes) * 100);
    return {
      big: `${fmtNum(diffPct)} %`,
      sub: `${fmtNum(antes)} → ${fmtNum(ahora)} ${ind.nombre}`
    };
  }
  return {
    big: `${fmtNum(ind.antes)} → ${fmtNum(ind.ahora)}`,
    sub: ind.nombre || ''
  };
}

function renderReposBoard(data, isExample, callbacks) {
  const wrap = el('div', 'py-wrap');
  const labels = data.estados_repositorio || {};
  const repos = Array.isArray(data.repositorios) ? data.repositorios : [];

  const boardNode = el('div');
  const kanban = el('div', 'py-kanban');

  KANBAN_ORDER.forEach((colKey) => {
    const colRepos = repos.filter((r) => r.estado === colKey);
    const col = el('div', 'py-kanban-col');

    const head = el('div', 'py-kanban-head');
    head.appendChild(el('h3', 'py-kanban-title', labels[colKey] || colKey));
    head.appendChild(el('span', 'py-pill py-pill--muted tb-tabular', fmtNum(colRepos.length)));
    col.appendChild(head);

    if (!colRepos.length) {
      const empty = el('div', '', 'Ninguno todavía');
      empty.style.fontSize = '13px';
      empty.style.color = 'var(--tb-text-dim)';
      empty.style.padding = '16px 4px';
      col.appendChild(empty);
    } else {
      colRepos.forEach((rp) => {
        const card = el('button', 'py-repo-card');
        card.type = 'button';
        card.appendChild(el('div', 'py-repo-name', rp.nombre || rp.id));
        card.appendChild(el('span', 'py-pill py-pill--muted', rp.enfoque || '—'));

        const metric = formatRepoHeadlineMetric(rp.indicador);
        card.appendChild(el('div', 'py-repo-metric tb-tabular', metric.big));
        if (metric.sub) {
          const sub = el('div', '', metric.sub);
          sub.style.fontSize = '12.5px';
          sub.style.color = 'var(--tb-text-muted)';
          card.appendChild(sub);
        }

        card.addEventListener('click', () => callbacks.navigateProyecto('repo', rp.id, 'resumen'));
        col.appendChild(card);
      });
    }

    kanban.appendChild(col);
  });

  boardNode.appendChild(kanban);
  const footNote = el('p', '', 'Máximo 3 activos a la vez');
  footNote.style.margin = '14px 0 0';
  footNote.style.fontSize = '12.5px';
  footNote.style.color = 'var(--tb-text-muted)';
  boardNode.appendChild(footNote);

  const frame = renderGoalFrameShell({
    isRepos: true,
    backLabel: '← Dos objetivos',
    onBack: () => callbacks.navigateProyecto('portada'),
    titleText: 'Los repositorios',
    onTitleClick: () => callbacks.navigateProyecto('repos'),
    goalText: 'Tablero de seguimiento por estado: cada repositorio conserva su propia arquitectura de Agentes, Arnés, LLM, LLMOps y Evals.',
    tabs: null,
    activeTab: null,
    onTabClick: null,
    isExample,
    bodyNode: boardNode
  });

  wrap.appendChild(frame);
  return wrap;
}

function renderRepoDetailContent(repo, labels, subTab) {
  const frag = document.createDocumentFragment();

  if (subTab === 'resumen') {
    const ind = repo.indicador;
    const grid = el('div', 'py-stat-grid py-stat-grid--3');
    grid.appendChild(
      renderStatCard(
        ind?.nombre || 'Indicador principal',
        ind ? `${fmtNum(ind.antes)} → ${fmtNum(ind.ahora)}` : 'Todavía sin medir',
        repo.meta ? `Meta: ${repo.meta}` : null,
        'violet',
        'pulse'
      )
    );
    grid.appendChild(renderStatCard('Enfoque', repo.enfoque || '—', null, 'sky', 'cpu'));
    grid.appendChild(
      renderStatCard('Estado', labels[repo.estado] || repo.estado || '—', repo.rama ? `Rama: ${repo.rama}` : 'Sin rama asignada', 'amber', 'shield')
    );
    frag.appendChild(grid);

    const agCard = el('div', 'py-card');
    agCard.appendChild(el('h3', 'py-card-title', 'Agentes de la fábrica asignados'));
    if (Array.isArray(repo.agentes_fabrica) && repo.agentes_fabrica.length) {
      const chips = el('div', 'py-chips-row');
      repo.agentes_fabrica.forEach((name) => chips.appendChild(el('span', 'py-pill py-pill--sonnet', name)));
      agCard.appendChild(chips);
    } else {
      const none = el('span', '', 'Todavía sin agentes asignados');
      none.style.color = 'var(--tb-text-muted)';
      agCard.appendChild(none);
    }
    frag.appendChild(agCard);
    return frag;
  }

  const sectionVal = repo[subTab];
  if (sectionVal === null || sectionVal === undefined) {
    frag.appendChild(renderEmptyBlockNotice(repo.estado));
    return frag;
  }

  if (subTab === 'agentes') {
    const list = el('div', 'py-kv-list');
    sectionVal.forEach((ag) => {
      const row = el('div', 'py-kv-row');
      const left = el('div');
      const nm = el('div', '', ag.nombre);
      nm.style.fontWeight = '700';
      left.appendChild(nm);
      if (ag.detalle) {
        const dt = el('div', '', ag.detalle);
        dt.style.fontSize = '12.5px';
        dt.style.color = 'var(--tb-text-muted)';
        left.appendChild(dt);
      }
      row.appendChild(left);
      row.appendChild(makeModelPill(ag.modelo));
      list.appendChild(row);
    });
    frag.appendChild(list);
    return frag;
  }

  if (subTab === 'arnes') {
    const list = el('div', 'py-kv-list');
    sectionVal.forEach((item) => {
      const row = el('div', 'py-kv-row');
      row.appendChild(el('span', '', item.aspecto));
      const right = el('div');
      right.style.display = 'flex';
      right.style.alignItems = 'center';
      right.style.gap = '10px';
      const val = el('span', '', item.valor);
      val.style.fontWeight = '600';
      right.appendChild(val);
      right.appendChild(makeEstadoPill(item.estado));
      row.appendChild(right);
      list.appendChild(row);
    });
    frag.appendChild(list);
    return frag;
  }

  if (subTab === 'llm') {
    const list = el('div', 'py-kv-list');
    sectionVal.forEach((item) => {
      const row = el('div', 'py-kv-row');
      const left = el('div');
      left.style.display = 'flex';
      left.style.alignItems = 'center';
      left.style.gap = '10px';
      left.appendChild(makeModelPill(item.modelo));
      left.appendChild(el('span', '', item.uso || ''));
      row.appendChild(left);
      const note = el('span', '', item.nota || '');
      note.style.color = 'var(--tb-text-muted)';
      row.appendChild(note);
      list.appendChild(row);
    });
    frag.appendChild(list);
    return frag;
  }

  if (subTab === 'llmops') {
    const grid = el('div', 'py-compare-grid');
    sectionVal.forEach((ind) => {
      const card = el('div', 'py-card');
      card.style.marginBottom = '0';
      card.appendChild(el('h3', 'py-card-title', ind.nombre));
      const maxVal = Math.max(Number(ind.antes || 0), Number(ind.ahora || 0), 1);

      const makeRow = (labelText, value, fillClass) => {
        const wrapRow = el('div', 'py-compare-row');
        const head = el('div', 'py-meter-head');
        head.style.marginBottom = '2px';
        head.appendChild(el('span', '', labelText));
        head.appendChild(el('span', 'tb-tabular', fmtNum(value)));
        const track = el('div', 'py-compare-track');
        const fill = el('div', fillClass);
        fill.style.width = `${Math.round((Number(value || 0) / maxVal) * 100)}%`;
        track.appendChild(fill);
        wrapRow.appendChild(head);
        wrapRow.appendChild(track);
        return wrapRow;
      };

      card.appendChild(makeRow('Antes', ind.antes, 'py-compare-fill--before'));
      card.appendChild(makeRow('Después', ind.ahora, 'py-compare-fill--after'));
      grid.appendChild(card);
    });
    frag.appendChild(grid);
    return frag;
  }

  if (subTab === 'evals') {
    const list = el('div', 'py-kv-list');
    sectionVal.forEach((item) => {
      const row = el('div', 'py-kv-row');
      row.appendChild(el('span', '', item.nombre));
      const right = el('div');
      right.style.display = 'flex';
      right.style.alignItems = 'center';
      right.style.gap = '10px';
      const val = el('span', '', item.valor);
      val.style.fontWeight = '600';
      right.appendChild(val);
      right.appendChild(makeEstadoPill(item.estado));
      row.appendChild(right);
      list.appendChild(row);
    });
    frag.appendChild(list);
    return frag;
  }

  // cambios
  const ch = sectionVal;
  const stats = el('div', 'py-stat-grid py-stat-grid--3');
  stats.appendChild(renderStatCard('Rama', repo.rama || '—', null, 'sky', 'folder'));
  stats.appendChild(renderStatCard('Archivos propuestos', fmtNum(ch.archivos), null, 'amber', 'cpu'));
  const stateCard = renderStatCard('Estado de cambios', ch.estado || '—', 'Nada se une a main sin tu aprobación', 'violet', 'shield');
  stats.appendChild(stateCard);
  frag.appendChild(stats);

  const listCard = el('div', 'py-card');
  listCard.appendChild(el('h3', 'py-card-title', 'Lo que se propone tocar'));
  const kv = el('div', 'py-kv-list');
  (ch.lista || []).forEach((line, i) => {
    const row = el('div', 'py-kv-row');
    row.appendChild(el('span', '', `${i + 1}. ${line}`));
    kv.appendChild(row);
  });
  listCard.appendChild(kv);

  const notice = el('p', '', 'Nada se une a main sin tu aprobación');
  notice.style.margin = '14px 0 0';
  notice.style.fontSize = '13px';
  notice.style.fontWeight = '600';
  notice.style.color = '#FFD075';
  listCard.appendChild(notice);
  frag.appendChild(listCard);
  return frag;
}

export function renderProyectoStage(container, proyectoResult, route, uiState, callbacks) {
  container.textContent = '';

  if (!proyectoResult || !proyectoResult.ok || !proyectoResult.validVersion || !proyectoResult.data) {
    const errCard = el('div', 'py-empty-state');
    errCard.appendChild(el('h2', 'py-h1', 'No se pudo cargar el Tablero del proyecto'));
    const msg = el('p', 'py-lead', proyectoResult?.errorMessage || 'Datos no disponibles.');
    msg.style.margin = '10px auto 0';
    errCard.appendChild(msg);
    container.appendChild(errCard);
    return;
  }

  const data = proyectoResult.data;
  const isExample = Boolean(proyectoResult.isExampleData);

  if (route.view === 'portada') {
    container.appendChild(renderPortada(data, isExample, callbacks));
    return;
  }

  if (route.view === 'fabrica') {
    const wrap = el('div', 'py-wrap');
    const bodyNode = renderFabricaTabContent(data, route.tab, proyectoResult, uiState, callbacks);
    wrap.appendChild(
      renderGoalFrameShell({
        isRepos: false,
        backLabel: '← Dos objetivos',
        onBack: () => callbacks.navigateProyecto('portada'),
        titleText: 'La fábrica · Arquitectura de agentes',
        onTitleClick: () => callbacks.navigateProyecto('fabrica', 'resumen'),
        goalText: data.fabrica?.objetivo || '',
        tabs: FABRICA_TABS,
        activeTab: route.tab,
        onTabClick: (tabId) => callbacks.navigateProyecto('fabrica', tabId),
        isExample,
        bodyNode
      })
    );
    container.appendChild(wrap);
    return;
  }

  if (route.view === 'repos') {
    container.appendChild(renderReposBoard(data, isExample, callbacks));
    return;
  }

  // route.view === 'repo'
  const repos = Array.isArray(data.repositorios) ? data.repositorios : [];
  const repo = repos.find((r) => r.id === route.repoId);
  if (!repo) {
    const wrap = el('div', 'py-wrap');
    const nf = el('div', 'py-empty-state');
    nf.appendChild(el('h2', 'py-h1', 'Repositorio no encontrado'));
    const back = el('button', 'py-back-btn', '← Tablero');
    back.type = 'button';
    back.style.marginTop = '14px';
    back.addEventListener('click', () => callbacks.navigateProyecto('repos'));
    nf.appendChild(back);
    wrap.appendChild(nf);
    container.appendChild(wrap);
    return;
  }

  const wrap = el('div', 'py-wrap');
  const bodyNode = renderRepoDetailContent(repo, data.estados_repositorio || {}, route.tab);
  wrap.appendChild(
    renderGoalFrameShell({
      isRepos: true,
      backLabel: '← Tablero',
      onBack: () => callbacks.navigateProyecto('repos'),
      titleText: repo.nombre || repo.id,
      onTitleClick: () => callbacks.navigateProyecto('repo', repo.id, 'resumen'),
      goalText: repo.objetivo || '',
      tabs: REPO_TABS,
      activeTab: route.tab,
      onTabClick: (tabId) => callbacks.navigateProyecto('repo', repo.id, tabId),
      isExample,
      bodyNode
    })
  );
  container.appendChild(wrap);
}
