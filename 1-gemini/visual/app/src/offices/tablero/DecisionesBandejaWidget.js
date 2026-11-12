/**
 * ============================================================================
 * WIDGET DE DECISIONES v2 · BANDEJA DE LA OFICINA DENTRO DEL TABLERO
 * ============================================================================
 * Vive dentro de `#tablero-agentes-overlay` con tres estados de despliegue
 * (`plegado`, `desplegado`, `ampliado`), filtrado por piso actual y total
 * fidelidad al contrato (`2-contrato/decisiones.md`).
 * Todo texto de datos o usuario se inserta con `textContent`, nunca `innerHTML`.
 */

import {
  DecisionesRepository,
  resolveAgentIdentity,
  resolveDepartmentMeta,
  getLeaderForFloor
} from '../datasource/DecisionesDataSource.js';

const STORAGE_KEY = 'devminus.bandeja.viewState';
const SVG_NS = 'http://www.w3.org/2000/svg';

const CATEGORY_META = {
  rubrica: { label: 'Rúbrica', cls: 'db-cat--rubrica', icon: 'rubrica' },
  aprobacion: { label: 'Aprobación', cls: 'db-cat--aprobacion', icon: 'aprobacion' },
  'solicitud-herramienta': {
    label: 'Solicitud de herramienta',
    cls: 'db-cat--herramienta',
    icon: 'solicitud-herramienta'
  },
  pregunta: { label: 'Pregunta', cls: 'db-cat--pregunta', icon: 'pregunta' },
  otro: { label: 'Otro', cls: 'db-cat--otro', icon: 'otro' }
};

function createSvgIcon(name, size = 16) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const paths = {
    inbox: [
      ['polyline', { points: '22 12 16 12 14 15 10 15 8 12 2 12' }],
      ['path', { d: 'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z' }]
    ],
    expand: [
      ['polyline', { points: '15 3 21 3 21 9' }],
      ['polyline', { points: '9 21 3 21 3 15' }],
      ['line', { x1: '21', y1: '3', x2: '14', y2: '10' }],
      ['line', { x1: '3', y1: '21', x2: '10', y2: '14' }]
    ],
    shrink: [
      ['polyline', { points: '4 14 10 14 10 20' }],
      ['polyline', { points: '20 10 14 10 14 4' }],
      ['line', { x1: '14', y1: '10', x2: '21', y2: '3' }],
      ['line', { x1: '3', y1: '21', x2: '10', y2: '14' }]
    ],
    fold: [
      ['path', { d: 'm9 18 6-6-6-6' }]
    ],
    motor: [
      ['circle', { cx: '12', cy: '12', r: '3' }],
      ['path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' }]
    ],
    ahorro: [
      ['path', { d: 'M12 2v20' }],
      ['path', { d: 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' }]
    ],
    flujo: [
      ['circle', { cx: '5', cy: '6', r: '2.5' }],
      ['circle', { cx: '19', cy: '6', r: '2.5' }],
      ['circle', { cx: '12', cy: '18', r: '2.5' }],
      ['path', { d: 'M7.5 6h9M6.2 8.2l4.6 7.6M17.8 8.2l-4.6 7.6' }]
    ],
    balanza: [
      ['path', { d: 'M12 3v18M5 7h14M8 21h8' }],
      ['path', { d: 'M5 7 3 13a3 3 0 0 0 6 0L7 7M19 7l-2 6a3 3 0 0 0 6 0l-2-6' }]
    ],
    meta: [
      ['circle', { cx: '12', cy: '12', r: '9' }],
      ['circle', { cx: '12', cy: '12', r: '5' }],
      ['circle', { cx: '12', cy: '12', r: '1.5' }]
    ],
    escudo: [
      ['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z' }],
      ['path', { d: 'm9 12 2 2 4-4' }]
    ],
    lapiz: [
      ['path', { d: 'M12 20h9' }],
      ['path', { d: 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z' }]
    ],
    rubrica: [
      ['path', { d: 'M9 11l3 3L22 4' }],
      ['path', { d: 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' }]
    ],
    aprobacion: [
      ['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z' }],
      ['path', { d: 'm9 12 2 2 4-4' }]
    ],
    'solicitud-herramienta': [
      ['path', { d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z' }]
    ],
    pregunta: [
      ['circle', { cx: '12', cy: '12', r: '9' }],
      ['path', { d: 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3' }],
      ['path', { d: 'M12 17h.01' }]
    ],
    otro: [
      ['circle', { cx: '12', cy: '12', r: '8' }],
      ['path', { d: 'M12 8v8M8 12h8' }]
    ],
    neutro: [
      ['rect', { x: '4', y: '4', width: '16', height: '16', rx: '4' }],
      ['circle', { cx: '12', cy: '12', r: '3' }]
    ],
    reloj: [
      ['circle', { cx: '12', cy: '12', r: '9' }],
      ['path', { d: 'M12 7v5l3 2' }]
    ],
    check: [['path', { d: 'm5 12 5 5L20 7' }]],
    x: [['path', { d: 'M18 6 6 18M6 6l12 12' }]],
    send: [['path', { d: 'M22 2 11 13M22 2l-7 20-4-9-9-4Z' }]]
  };

  (paths[name] || paths.neutro).forEach(([tag, attrs]) => {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    svg.appendChild(node);
  });
  return svg;
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function formatClock(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

function formatRemaining(total, elapsed) {
  const rem = Math.max(0, Number(total) - elapsed);
  if (rem === 0) return 'Tiempo cumplido (nunca se aprueba solo)';
  const h = Math.floor(rem / 3600);
  const m = Math.floor((rem % 3600) / 60);
  const s = rem % 60;
  if (h >= 1) return `Quedan ${h} h ${String(m).padStart(2, '0')} min`;
  if (m >= 1) return `Quedan ${m} min ${String(s).padStart(2, '0')} s`;
  return `Quedan ${s} s`;
}

export class DecisionesBandejaWidget {
  constructor(overlayRootEl, options = {}) {
    this.overlayRootEl = overlayRootEl;
    this.repository = options.repository || new DecisionesRepository();

    this.state = {
      viewState: this.loadSavedViewState(), // 'plegado' | 'desplegado' | 'ampliado'
      activeTab: 'pendientes', // 'pendientes' | 'avisos' | 'historial'
      testMode: 'pendientes', // 'pendientes' | 'vacia' | 'enviando' | 'respondida' | 'vencida' | 'error'
      devMode: false,
      scopeMode: 'office', // 'office' | 'proyecto' | 'dept'
      scopeDeptId: null,
      loadResult: null,
      pendientes: [],
      avisos: [],
      historial: [],
      leaderMessages: [],
      selectedDecisionId: null,
      drafts: {},
      contextExpanded: {},
      lastPayload: null,
      transientStatus: null, // 'enviando' | 'respondida' | null
      lastConfirmedText: '',
      elapsedSeconds: 0
    };

    this.launcherBtn = null;
    this.panelEl = null;
    this.mounted = false;
    this.tickTimer = null;
  }

  loadSavedViewState() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'plegado' || saved === 'desplegado' || saved === 'ampliado') {
        if (saved === 'ampliado' && window.innerWidth <= 880) return 'desplegado';
        return saved;
      }
    } catch (_err) {
      // Silencioso si localStorage está bloqueado
    }
    return 'plegado';
  }

  saveViewState(nextState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextState);
    } catch (_err) {
      // Silencioso si localStorage está bloqueado
    }
  }

  mount() {
    if (this.mounted || !this.overlayRootEl) return;
    this.mounted = true;

    this.launcherBtn = document.createElement('button');
    this.launcherBtn.type = 'button';
    this.launcherBtn.className = 'db-launcher';
    this.launcherBtn.id = 'db-launcher-btn';
    this.launcherBtn.setAttribute('aria-label', 'Abrir bandeja de decisiones de la oficina');
    this.launcherBtn.addEventListener('click', () => {
      this.setViewState('desplegado');
    });

    this.panelEl = document.createElement('aside');
    this.panelEl.className = 'db-panel hidden';
    this.panelEl.id = 'db-bandeja-panel';
    this.panelEl.setAttribute('role', 'region');
    this.panelEl.setAttribute('aria-label', 'Bandeja de la oficina');

    this.overlayRootEl.appendChild(this.launcherBtn);
    this.overlayRootEl.appendChild(this.panelEl);

    if (!this.tickTimer) {
      this.tickTimer = window.setInterval(() => {
        this.state.elapsedSeconds += 1;
        if (!this.panelEl) return;
        this.panelEl.querySelectorAll('[data-db-expiry]').forEach((node) => {
          const total = Number(node.getAttribute('data-db-expiry'));
          if (Number.isFinite(total)) {
            node.textContent = formatRemaining(total, this.state.elapsedSeconds);
          }
        });
      }, 1000);
    }
  }

  async refreshData() {
    const res = await this.repository.load();
    this.state.loadResult = res;
    if (res.ok && res.data) {
      this.state.pendientes = structuredClone(res.data.pendientes || []);
      this.state.avisos = structuredClone(res.data.avisos || []);
      this.state.historial = structuredClone(res.data.historial || []);
    } else {
      this.state.pendientes = [];
      this.state.avisos = [];
      this.state.historial = [];
    }
    this.render();
  }

  setScope(mode, deptId) {
    this.state.scopeMode = mode;
    this.state.scopeDeptId = mode === 'dept' ? deptId : null;
    this.render();
  }

  setViewState(nextState) {
    let resolved = nextState;
    if (resolved === 'ampliado' && window.innerWidth <= 560) {
      resolved = 'desplegado';
    }
    this.state.viewState = resolved;
    this.saveViewState(resolved);
    if (resolved === 'ampliado' && !this.state.selectedDecisionId) {
      const sorted = this.getVisiblePendientes();
      if (sorted.length) this.state.selectedDecisionId = sorted[0].id;
    }
    this.render();
  }

  /**
   * Consumido por `TableroAgentesOverlay` al pulsar Esc.
   * @returns {boolean} true si consumió la tecla Esc plegando el panel.
   */
  handleEscape() {
    if (this.state.viewState === 'desplegado' || this.state.viewState === 'ampliado') {
      this.setViewState('plegado');
      this.launcherBtn?.focus();
      return true;
    }
    return false;
  }

  handleKeyDown(ev) {
    if (this.state.viewState === 'plegado') return false;
    const active = document.activeElement;
    if (!active || !this.panelEl?.contains(active)) return false;

    const isText = active.tagName === 'INPUT' || active.tagName === 'TEXTAREA';
    if (isText) return false;

    const rows = Array.from(this.panelEl.querySelectorAll('.db-list-row'));
    const opts = Array.from(this.panelEl.querySelectorAll('[data-db-option="true"]'));

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.key)) {
      const pool = opts.includes(active) ? opts : rows.includes(active) ? rows : opts.length ? opts : rows;
      if (!pool.length) return false;
      ev.preventDefault();
      const idx = pool.indexOf(active);
      const delta = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? 1 : -1;
      const next = idx < 0 ? 0 : (idx + delta + pool.length) % pool.length;
      pool[next].focus();
      return true;
    }

    if (ev.key === ' ' && active.dataset?.dbOption === 'true') {
      ev.preventDefault();
      active.click();
      return true;
    }

    if (ev.key === 'Enter') {
      if (rows.includes(active)) {
        ev.preventDefault();
        active.click();
        return true;
      }
      const openDec = this.getOpenDecision();
      if (openDec && this.isDraftValid(openDec)) {
        ev.preventDefault();
        this.confirmDecision(openDec);
        return true;
      }
    }

    return false;
  }

  getVisiblePendientes() {
    if (this.state.testMode === 'vacia') return [];
    const list = this.state.pendientes.filter((d) => {
      if (!this.state.scopeDeptId) return true;
      return d.origen?.piso === this.state.scopeDeptId;
    });
    return list.slice().sort((a, b) => {
      if (Boolean(a.bloquea) !== Boolean(b.bloquea)) {
        return a.bloquea ? -1 : 1;
      }
      return new Date(a.creada).getTime() - new Date(b.creada).getTime();
    });
  }

  getVisibleAvisos() {
    return this.state.avisos.filter((a) => {
      if (!this.state.scopeDeptId) return true;
      return !a.piso || a.piso === this.state.scopeDeptId;
    });
  }

  getVisibleHistorial() {
    return this.state.historial.filter((h) => {
      if (!this.state.scopeDeptId) return true;
      return h.origen?.piso === this.state.scopeDeptId;
    });
  }

  getOpenDecision() {
    if (this.state.testMode === 'vencida') {
      const sample = this.state.loadResult?.data?.pendientes?.[2] || this.state.pendientes[0];
      if (!sample) return null;
      const copy = structuredClone(sample);
      copy.estado = 'vencida';
      return copy;
    }
    const vis = this.getVisiblePendientes();
    if (!vis.length) return null;
    if (this.state.selectedDecisionId) {
      const found = vis.find((d) => d.id === this.state.selectedDecisionId);
      if (found) return found;
    }
    return this.state.viewState === 'ampliado' ? vis[0] : null;
  }

  getDraft(decision) {
    if (!this.state.drafts[decision.id]) {
      this.state.drafts[decision.id] = { opciones: [], texto: '' };
    }
    return this.state.drafts[decision.id];
  }

  isDraftValid(decision) {
    if (!decision || decision.estado === 'vencida') return false;
    if (this.state.transientStatus === 'enviando' || this.state.testMode === 'enviando') return false;
    const d = this.getDraft(decision);
    const txt = (d.texto || '').trim();
    if (decision.tipo === 'si-no') {
      return d.opciones.length === 1 && (d.opciones[0] === 'si' || d.opciones[0] === 'no');
    }
    if (decision.tipo === 'texto') {
      return txt.length > 0;
    }
    if (decision.tipo === 'una') {
      return d.opciones.length === 1 || Boolean(decision.permite_otra && txt.length > 0);
    }
    if (decision.tipo === 'varias') {
      const min = Number.isInteger(decision.minimo) ? decision.minimo : 1;
      const max = Number.isInteger(decision.maximo) ? decision.maximo : 99;
      const n = d.opciones.length;
      if (decision.permite_otra && txt.length > 0 && n === 0) return true;
      if (d.opciones.includes('otro') && txt.length === 0) return false;
      return n >= min && n <= max;
    }
    return false;
  }

  buildPayload(decision) {
    const d = this.getDraft(decision);
    const txt = (d.texto || '').trim();
    let opciones = [];
    let texto = null;
    if (decision.tipo === 'si-no') {
      opciones = d.opciones.slice(0, 1);
    } else if (decision.tipo === 'texto') {
      opciones = [];
      texto = txt;
    } else {
      opciones = d.opciones.slice();
      texto = txt.length > 0 ? txt : null;
    }
    return {
      decision: decision.id,
      opciones,
      texto,
      desde: 'oficina',
      piso: decision.origen?.piso || this.state.scopeDeptId || 'ai-engineering',
      respondida: new Date().toISOString()
    };
  }

  summarizeChoice(decision, payload) {
    if (!payload) return '';
    if (decision.tipo === 'si-no') {
      return payload.opciones?.[0] === 'si' ? 'Aprobar' : 'Rechazar';
    }
    if (decision.tipo === 'texto') {
      return payload.texto || '';
    }
    const labels = (payload.opciones || []).map((id) => {
      const found = (decision.opciones || []).find((o) => o.id === id);
      return found ? found.titulo : id;
    });
    if (payload.texto) labels.push(`"${payload.texto}"`);
    return labels.join(', ');
  }

  confirmDecision(decision) {
    if (!this.isDraftValid(decision)) return;
    const payload = this.buildPayload(decision);
    this.state.lastPayload = payload;
    this.state.lastConfirmedText = this.summarizeChoice(decision, payload);
    this.state.transientStatus = 'enviando';
    this.render();

    window.setTimeout(() => {
      const idx = this.state.pendientes.findIndex((p) => p.id === decision.id);
      if (idx >= 0) {
        const moved = this.state.pendientes.splice(idx, 1)[0];
        moved.estado = 'respondida';
        moved.respuesta = payload;
        this.state.historial.unshift(moved);
      }
      delete this.state.drafts[decision.id];
      const nextList = this.getVisiblePendientes();
      this.state.selectedDecisionId =
        this.state.viewState === 'ampliado' && nextList.length ? nextList[0].id : null;
      this.state.transientStatus = 'respondida';
      this.render();
    }, 500);
  }

  deferDecision(decision) {
    const idx = this.state.pendientes.findIndex((p) => p.id === decision.id);
    if (idx < 0) return;
    if (this.state.viewState === 'desplegado') {
      this.state.selectedDecisionId = null;
    } else {
      const nextList = this.getVisiblePendientes().filter((p) => p.id !== decision.id);
      this.state.selectedDecisionId = nextList.length ? nextList[0].id : null;
    }
    this.render();
  }

  makeAvatarNode(identity, large = false) {
    const av = el('span', large ? 'db-avatar db-avatar--lg' : 'db-avatar');
    av.style.background = identity.color || '#26385B';
    if (identity.isMotor) {
      av.appendChild(createSvgIcon('motor', large ? 20 : 15));
    } else {
      av.textContent = identity.initials;
    }
    return av;
  }

  makeCategoryPill(catId) {
    const meta = CATEGORY_META[catId] || CATEGORY_META.otro;
    const pill = el('span', `db-cat-pill ${meta.cls}`);
    pill.appendChild(createSvgIcon(meta.icon, 13));
    pill.appendChild(el('span', '', meta.label));
    return pill;
  }

  renderDecisionDetail(decision) {
    const card = el('article', 'db-detail-card');
    const identity = resolveAgentIdentity(decision.origen?.agente, decision.origen?.piso);
    const isExpired = decision.estado === 'vencida';

    // BLOQUE 1: QUIÉN PREGUNTA
    const b1 = el('div', 'db-block');
    b1.appendChild(el('div', 'db-block-kicker', 'QUIÉN PREGUNTA'));

    const whoTop = el('div', 'db-who-top');
    const whoId = el('div', 'db-who-id');
    whoId.appendChild(this.makeAvatarNode(identity, true));

    const whoText = el('div');
    whoText.appendChild(el('div', 'db-who-name', identity.name));

    const badges = el('div', 'db-who-badges');
    if (identity.shortRole) {
      badges.appendChild(el('span', 'db-cat-pill db-cat--otro', identity.shortRole));
    }
    badges.appendChild(el('span', 'db-cat-pill db-cat--otro', identity.deptName));
    if (identity.model) {
      const isOpus = String(identity.model).toLowerCase() === 'opus';
      badges.appendChild(
        el(
          'span',
          `py-pill ${isOpus ? 'py-pill--opus' : 'py-pill--sonnet'}`,
          String(identity.model).toUpperCase()
        )
      );
    }
    whoText.appendChild(badges);
    whoId.appendChild(whoText);
    whoTop.appendChild(whoId);

    const timeEl = el('span', '', formatClock(decision.creada));
    timeEl.style.fontSize = '12px';
    timeEl.style.color = 'var(--tb-text-dim)';
    timeEl.style.flexShrink = '0';
    whoTop.appendChild(timeEl);
    b1.appendChild(whoTop);

    const runParts = [];
    if (decision.origen?.corrida) runParts.push(`Corrida ${decision.origen.corrida}`);
    if (decision.origen?.paso) runParts.push(`paso ${decision.origen.paso}`);
    if (decision.origen?.repositorio) runParts.push(`repositorio ${decision.origen.repositorio}`);
    if (runParts.length) {
      b1.appendChild(el('div', 'db-run-line', runParts.join(' · ')));
    }
    b1.appendChild(el('div', 'db-juanse-line', 'Te pregunta a ti, Juanse'));
    card.appendChild(b1);

    // BLOQUE 2: QUÉ TE PREGUNTA
    const b2 = el('div', 'db-block');
    b2.appendChild(el('div', 'db-block-kicker', 'QUÉ TE PREGUNTA'));
    const b2Tags = el('div', 'db-row-tags');
    b2Tags.appendChild(this.makeCategoryPill(decision.categoria));
    if (isExpired) {
      b2Tags.appendChild(
        el('span', 'db-state-pill db-state--red', `Vencida · regla ${decision.si_vence || 'rechazar'}`)
      );
    } else {
      b2Tags.appendChild(
        el(
          'span',
          `db-state-pill ${decision.bloquea ? 'db-state--amber' : 'db-state--green'}`,
          decision.bloquea ? 'Detiene el trabajo hasta que respondas' : 'El trabajo sigue mientras decides'
        )
      );
    }
    b2.appendChild(b2Tags);
    b2.appendChild(el('h3', 'db-question-title', decision.titulo));

    if (!isExpired && typeof decision.vence_en_segundos === 'number') {
      const expPill = el('span', 'db-state-pill db-state--amber');
      expPill.appendChild(createSvgIcon('reloj', 13));
      const expTxt = el('span', '', formatRemaining(decision.vence_en_segundos, this.state.elapsedSeconds));
      expTxt.setAttribute('data-db-expiry', String(decision.vence_en_segundos));
      expPill.appendChild(expTxt);
      b2.appendChild(expPill);
    }
    card.appendChild(b2);

    // BLOQUE 3: POR QUÉ
    if (decision.contexto) {
      const b3 = el('div', 'db-block');
      b3.appendChild(el('div', 'db-block-kicker', 'POR QUÉ'));
      const isExpanded = Boolean(this.state.contextExpanded[decision.id]);
      const p = el('p', `db-context-text${isExpanded ? '' : ' is-clamped'}`, decision.contexto);
      b3.appendChild(p);
      if (decision.contexto.length > 150) {
        const moreBtn = el('button', 'db-link-btn', isExpanded ? 'Ver menos' : 'Ver más');
        moreBtn.type = 'button';
        moreBtn.addEventListener('click', () => {
          this.state.contextExpanded[decision.id] = !isExpanded;
          this.render();
        });
        b3.appendChild(moreBtn);
      }
      card.appendChild(b3);
    }

    // BLOQUE 4: TUS OPCIONES
    const b4 = el('div', 'db-block');
    b4.appendChild(el('div', 'db-block-kicker', 'TUS OPCIONES'));

    if (isExpired) {
      b4.appendChild(
        el(
          'div',
          'db-state-pill db-state--red',
          `Decisión vencida sin respuesta (${decision.si_vence || 'rechazar'}). Nunca se aprueba nada solo.`
        )
      );
      card.appendChild(b4);
      return card;
    }

    const draft = this.getDraft(decision);
    if (decision.tipo === 'una' || decision.tipo === 'varias') {
      const grid = el('div', 'db-options-grid');
      const maxAllowed = decision.tipo === 'varias' ? decision.maximo || 99 : 1;

      (decision.opciones || []).forEach((op, idx) => {
        const isSel = draft.opciones.includes(op.id);
        const atMax = decision.tipo === 'varias' && !isSel && draft.opciones.length >= maxAllowed;
        const btn = el(
          'button',
          `db-option-card${isSel ? ' is-selected' : ''}${atMax ? ' is-disabled' : ''}`
        );
        btn.type = 'button';
        btn.dataset.dbOption = 'true';
        btn.dataset.dbOptionIdx = String(idx);
        btn.setAttribute('aria-pressed', String(isSel));
        if (atMax) btn.setAttribute('aria-disabled', 'true');

        if (op.recomendada) {
          btn.appendChild(el('span', 'db-rec-badge', 'Recomendada por el agente'));
        }

        const head = el('div', 'db-option-head');
        const ic = el('span', 'db-option-icon');
        ic.appendChild(createSvgIcon(op.icono || 'neutro', 16));
        head.appendChild(ic);
        const title = el('span', '', op.titulo);
        title.style.fontWeight = '600';
        title.style.fontSize = '13px';
        head.appendChild(title);
        btn.appendChild(head);

        if (op.detalle) {
          const det = el('div', '', op.detalle);
          det.style.fontSize = '12px';
          det.style.color = 'var(--tb-text-muted)';
          btn.appendChild(det);
        }

        if (op.recomendada && Array.isArray(op.evidencia) && op.evidencia.length) {
          const ul = el('ul', 'db-evidence-list');
          op.evidencia.forEach((line) => ul.appendChild(el('li', '', line)));
          btn.appendChild(ul);
        }

        if (op.efecto) {
          const eff = el('div', 'db-effect-box');
          const effLbl = el('div', '', 'Qué pasa si la eliges:');
          effLbl.style.fontWeight = '600';
          effLbl.style.color = 'var(--tb-sky)';
          eff.appendChild(effLbl);
          eff.appendChild(el('div', '', op.efecto));
          btn.appendChild(eff);
        }

        btn.addEventListener('click', () => {
          if (this.state.transientStatus === 'enviando' || this.state.testMode === 'enviando') return;
          if (decision.tipo === 'una') {
            draft.opciones = isSel ? [] : [op.id];
          } else {
            if (isSel) {
              draft.opciones = draft.opciones.filter((id) => id !== op.id);
            } else if (draft.opciones.length < maxAllowed) {
              draft.opciones = draft.opciones.concat(op.id);
            }
          }
          this.render();
          requestAnimationFrame(() => {
            this.panelEl?.querySelector(`[data-db-option-idx="${idx}"]`)?.focus();
          });
        });

        grid.appendChild(btn);
      });
      b4.appendChild(grid);
    } else if (decision.tipo === 'si-no') {
      const grid = el('div', 'db-sino-grid');
      [
        { id: 'si', label: 'Aprobar' },
        { id: 'no', label: 'Rechazar' }
      ].forEach((choice, idx) => {
        const isSel = draft.opciones[0] === choice.id;
        const btn = el('button', `db-option-card${isSel ? ' is-selected' : ''}`);
        btn.type = 'button';
        btn.dataset.dbOption = 'true';
        btn.dataset.dbOptionIdx = String(idx);
        btn.setAttribute('aria-pressed', String(isSel));
        const head = el('div', 'db-option-head');
        const ic = el('span', 'db-option-icon');
        ic.appendChild(createSvgIcon(choice.id === 'si' ? 'check' : 'x', 16));
        head.appendChild(ic);
        head.appendChild(el('span', '', choice.label));
        btn.appendChild(head);
        btn.addEventListener('click', () => {
          if (this.state.transientStatus === 'enviando' || this.state.testMode === 'enviando') return;
          draft.opciones = isSel ? [] : [choice.id];
          this.render();
          requestAnimationFrame(() => {
            this.panelEl?.querySelector(`[data-db-option-idx="${idx}"]`)?.focus();
          });
        });
        grid.appendChild(btn);
      });
      b4.appendChild(grid);
    } else if (decision.tipo === 'texto') {
      const ta = el('textarea', 'db-textarea');
      ta.placeholder = 'Escribe tu respuesta para el agente…';
      ta.value = draft.texto || '';
      ta.addEventListener('input', () => {
        draft.texto = ta.value;
        this.syncFooterOnly(decision);
      });
      b4.appendChild(ta);
    }

    if (decision.permite_otra && decision.tipo !== 'texto') {
      const wrap = el('div', '');
      wrap.style.marginTop = '10px';
      const lbl = el('label', '', 'Otra respuesta');
      lbl.style.display = 'block';
      lbl.style.fontSize = '12px';
      lbl.style.color = 'var(--tb-text-muted)';
      lbl.style.marginBottom = '4px';
      const ta = el('textarea', 'db-textarea');
      ta.placeholder = 'Describe tu criterio propio…';
      ta.value = draft.texto || '';
      ta.addEventListener('input', () => {
        draft.texto = ta.value;
        this.syncFooterOnly(decision);
      });
      wrap.appendChild(lbl);
      wrap.appendChild(ta);
      b4.appendChild(wrap);
    }

    card.appendChild(b4);
    return card;
  }

  syncFooterOnly(decision) {
    const footer = this.panelEl?.querySelector('#db-decision-footer');
    if (!footer) return;
    const confirmBtn = footer.querySelector('#db-btn-confirm');
    const choiceEl = footer.querySelector('#db-footer-choice');
    if (confirmBtn) confirmBtn.disabled = !this.isDraftValid(decision);
    if (choiceEl) {
      const preview = this.buildPayload(decision);
      const summary = this.summarizeChoice(decision, preview);
      choiceEl.textContent = summary ? `Elegiste: ${summary}` : 'Elige una opción para confirmar';
    }
  }

  renderPendientesList(visList, activeId) {
    const listWrap = el('div', 'db-list');
    visList.forEach((dec) => {
      const identity = resolveAgentIdentity(dec.origen?.agente, dec.origen?.piso);
      const isSelected = dec.id === activeId;
      const row = el('button', `db-list-row${isSelected ? ' is-active' : ''}`);
      row.type = 'button';

      const top = el('div', 'db-row-top');
      top.appendChild(this.makeAvatarNode(identity, false));
      const meta = el('div');
      meta.style.minWidth = '0';
      const who = el('div', '');
      who.style.fontSize = '12px';
      who.style.fontWeight = '600';
      who.textContent = `${identity.name} · ${identity.deptName}`;
      meta.appendChild(who);
      meta.appendChild(el('div', 'db-row-title', dec.titulo));
      top.appendChild(meta);
      row.appendChild(top);

      const tags = el('div', 'db-row-tags');
      tags.appendChild(this.makeCategoryPill(dec.categoria));
      if (dec.bloquea) {
        tags.appendChild(el('span', 'db-state-pill db-state--amber', 'Detiene el trabajo'));
      }
      row.appendChild(tags);

      row.addEventListener('click', () => {
        this.state.selectedDecisionId = dec.id;
        this.state.transientStatus = null;
        this.render();
      });

      listWrap.appendChild(row);
    });
    return listWrap;
  }

  render() {
    if (!this.mounted || !this.launcherBtn || !this.panelEl) return;

    const visPend = this.getVisiblePendientes();
    const blockingCount = visPend.filter((p) => Boolean(p.bloquea)).length;
    const isOpen = this.state.viewState === 'desplegado' || this.state.viewState === 'ampliado';
    const isAmpliado = this.state.viewState === 'ampliado' && window.innerWidth > 560;

    this.overlayRootEl.classList.toggle('has-bandeja-open', isOpen);
    this.overlayRootEl.classList.toggle('has-bandeja-desplegado', this.state.viewState === 'desplegado');

    // Lanzador plegado
    this.launcherBtn.classList.toggle('hidden', isOpen);
    this.launcherBtn.textContent = '';
    this.launcherBtn.appendChild(createSvgIcon('inbox', 16));
    this.launcherBtn.appendChild(el('span', '', 'Bandeja'));
    if (blockingCount > 0) {
      this.launcherBtn.appendChild(el('span', 'db-launcher-dot'));
    }
    const pill = el(
      'span',
      `db-count-pill${visPend.length === 0 ? ' is-zero' : ''}`,
      String(visPend.length)
    );
    this.launcherBtn.appendChild(pill);

    // Panel desplegado / ampliado
    this.panelEl.classList.toggle('hidden', !isOpen);
    this.panelEl.classList.toggle('is-ampliado', isAmpliado);
    if (!isOpen) return;

    this.panelEl.textContent = '';

    // 1. CABECERA FIJA
    const header = el('header', 'db-header');
    const hTop = el('div', 'db-header-top');
    const hLeft = el('div');
    hLeft.appendChild(el('h2', 'db-title', 'Bandeja de la oficina'));
    const scopeLabel = this.state.scopeDeptId
      ? resolveDepartmentMeta(this.state.scopeDeptId).name
      : 'Toda la oficina';
    hLeft.appendChild(el('div', 'db-scope', scopeLabel));
    hTop.appendChild(hLeft);

    const hActions = el('div', 'db-header-actions');
    if (window.innerWidth > 560) {
      const expandBtn = el('button', 'db-ctrl-btn db-expand-btn');
      expandBtn.type = 'button';
      expandBtn.appendChild(createSvgIcon(isAmpliado ? 'shrink' : 'expand', 13));
      expandBtn.appendChild(el('span', '', isAmpliado ? 'Reducir' : 'Ampliar'));
      expandBtn.addEventListener('click', () => {
        this.setViewState(isAmpliado ? 'desplegado' : 'ampliado');
      });
      hActions.appendChild(expandBtn);
    }
    const foldBtn = el('button', 'db-ctrl-btn');
    foldBtn.type = 'button';
    foldBtn.appendChild(createSvgIcon('fold', 13));
    foldBtn.appendChild(el('span', '', 'Plegar'));
    foldBtn.addEventListener('click', () => this.setViewState('plegado'));
    hActions.appendChild(foldBtn);
    hTop.appendChild(hActions);
    header.appendChild(hTop);

    const statusLine = el('div', 'db-status-line');
    const summaryTxt =
      visPend.length === 0
        ? '0 pendientes · trabajo libre'
        : `${visPend.length} ${visPend.length === 1 ? 'pendiente' : 'pendientes'} · ${blockingCount} ${
            blockingCount === 1 ? 'detiene el trabajo' : 'detienen el trabajo'
          }`;
    statusLine.appendChild(el('span', '', summaryTxt));
    if (this.state.loadResult?.isExampleData) {
      statusLine.appendChild(el('span', 'py-example-badge', 'datos de ejemplo'));
    }
    header.appendChild(statusLine);

    const metaBar = el('div', 'db-header-meta-bar');
    const devBtn = el('button', 'db-dev-switch', 'Modo desarrollador');
    devBtn.type = 'button';
    devBtn.setAttribute('aria-pressed', String(this.state.devMode));
    devBtn.addEventListener('click', () => {
      this.state.devMode = !this.state.devMode;
      this.render();
    });
    metaBar.appendChild(devBtn);
    header.appendChild(metaBar);

    // 2. PESTAÑAS
    const tabs = el('nav', 'db-tabs');
    const visAvisos = this.getVisibleAvisos();
    const visHist = this.getVisibleHistorial();
    [
      { id: 'pendientes', label: 'Pendientes', count: visPend.length },
      { id: 'avisos', label: 'Avisos', count: visAvisos.length },
      { id: 'historial', label: 'Historial', count: visHist.length }
    ].forEach((t) => {
      const tb = el('button', `db-tab${this.state.activeTab === t.id ? ' is-active' : ''}`);
      tb.type = 'button';
      tb.appendChild(el('span', '', t.label));
      tb.appendChild(el('span', 'db-tab-badge', String(t.count)));
      tb.addEventListener('click', () => {
        this.state.activeTab = t.id;
        this.render();
      });
      tabs.appendChild(tb);
    });
    header.appendChild(tabs);
    this.panelEl.appendChild(header);

    // 3. CUERPO
    const body = el('div', 'db-body');

    if (this.state.testMode === 'error' || !this.state.loadResult?.ok) {
      const errBox = el('div', 'db-detail-card');
      const errBlk = el('div', 'db-block');
      errBlk.appendChild(
        el(
          'div',
          'db-state-pill db-state--red',
          this.state.loadResult?.errorMessage || 'Sin conexión con el puente local.'
        )
      );
      const retry = el('button', 'db-btn-confirm', 'Reintentar');
      retry.type = 'button';
      retry.style.marginTop = '10px';
      retry.addEventListener('click', () => {
        this.state.testMode = 'pendientes';
        this.refreshData();
      });
      errBlk.appendChild(retry);
      errBox.appendChild(errBlk);
      body.appendChild(errBox);
    } else {
      if (this.state.transientStatus === 'enviando' || this.state.testMode === 'enviando') {
        const sBanner = el('div', 'db-state-pill db-state--amber', 'Enviando…');
        sBanner.style.marginBottom = '10px';
        body.appendChild(sBanner);
      }
      if (this.state.transientStatus === 'respondida' || this.state.testMode === 'respondida') {
        const okTxt = this.state.lastConfirmedText
          ? `Respondida · Elegiste: ${this.state.lastConfirmedText}`
          : 'Respondida';
        const rBanner = el('div', 'db-state-pill db-state--green', okTxt);
        rBanner.style.marginBottom = '10px';
        body.appendChild(rBanner);
      }

      if (this.state.activeTab === 'pendientes') {
        const openDec = this.getOpenDecision();

        if (this.state.testMode === 'vencida' && openDec) {
          body.appendChild(this.renderDecisionDetail(openDec));
        } else if (!visPend.length) {
          const empty = el('div', 'py-empty-state');
          empty.appendChild(el('div', '', 'No hay nada pendiente. Los agentes siguen trabajando'));
          body.appendChild(empty);
        } else if (isAmpliado) {
          const split = el('div', 'db-split');
          split.appendChild(this.renderPendientesList(visPend, openDec?.id));
          if (openDec) split.appendChild(this.renderDecisionDetail(openDec));
          body.appendChild(split);
        } else if (openDec) {
          const backRow = el('div', '');
          backRow.style.marginBottom = '10px';
          const backBtn = el('button', 'db-ctrl-btn', '← Pendientes');
          backBtn.type = 'button';
          backBtn.addEventListener('click', () => {
            this.state.selectedDecisionId = null;
            this.render();
          });
          backRow.appendChild(backBtn);
          body.appendChild(backRow);
          body.appendChild(this.renderDecisionDetail(openDec));
        } else {
          body.appendChild(this.renderPendientesList(visPend, null));
        }
      } else if (this.state.activeTab === 'avisos') {
        const list = el('div', 'db-list');
        visAvisos.forEach((av) => {
          const identity = resolveAgentIdentity(av.de, av.piso);
          const row = el('article', 'db-list-row');
          row.style.cursor = 'default';
          const top = el('div', 'db-who-top');
          const idWrap = el('div', 'db-row-top');
          idWrap.appendChild(this.makeAvatarNode(identity, false));
          idWrap.appendChild(el('span', '', `${identity.name}`));
          top.appendChild(idWrap);
          const hr = el('span', '', formatClock(av.ts));
          hr.style.fontSize = '11px';
          hr.style.color = 'var(--tb-text-dim)';
          top.appendChild(hr);
          row.appendChild(top);

          const txt = el('div', '', av.texto);
          txt.style.fontSize = '12.5px';
          txt.style.color = 'var(--tb-text-muted)';
          row.appendChild(txt);

          if (av.decision) {
            const link = el('button', 'db-link-btn', 'Ver la decisión →');
            link.type = 'button';
            link.addEventListener('click', () => {
              this.state.activeTab = 'pendientes';
              this.state.selectedDecisionId = av.decision;
              this.render();
            });
            row.appendChild(link);
          }
          list.appendChild(row);
        });
        body.appendChild(list);
      } else {
        const list = el('div', 'db-list');
        visHist.forEach((item) => {
          const identity = resolveAgentIdentity(item.origen?.agente, item.origen?.piso);
          const row = el('article', 'db-list-row');
          row.style.cursor = 'default';
          const top = el('div', 'db-who-top');
          const idWrap = el('div', 'db-row-top');
          idWrap.appendChild(this.makeAvatarNode(identity, false));
          idWrap.appendChild(el('span', 'db-row-title', item.titulo));
          top.appendChild(idWrap);
          const hr = el('span', '', formatClock(item.respuesta?.respondida || item.creada));
          hr.style.fontSize = '11px';
          hr.style.color = 'var(--tb-text-dim)';
          top.appendChild(hr);
          row.appendChild(top);

          const tags = el('div', 'db-row-tags');
          tags.appendChild(
            el('span', 'db-state-pill db-state--green', `Elegiste: ${this.summarizeChoice(item, item.respuesta)}`)
          );
          if (item.respuesta?.desde) {
            tags.appendChild(el('span', 'db-cat-pill db-cat--otro', `desde ${item.respuesta.desde}`));
          }
          row.appendChild(tags);
          list.appendChild(row);
        });
        body.appendChild(list);
      }
    }

    if (this.state.devMode) {
      const devBox = el('div', 'db-dev-drawer');
      devBox.appendChild(el('div', 'db-block-kicker', 'Modo desarrollador · Estados de prueba'));

      const stateRow = el('div', 'db-row-tags');
      [
        { id: 'pendientes', label: 'Con pendientes' },
        { id: 'vacia', label: 'Vacía' },
        { id: 'enviando', label: 'Enviando' },
        { id: 'respondida', label: 'Respondida' },
        { id: 'vencida', label: 'Vencida' },
        { id: 'error', label: 'Error' }
      ].forEach((st) => {
        const sb = el('button', 'db-ctrl-btn', st.label);
        sb.type = 'button';
        sb.setAttribute('data-dev-state', st.id);
        if (this.state.testMode === st.id) {
          sb.style.borderColor = 'var(--tb-sky)';
          sb.style.color = 'var(--tb-sky)';
        }
        sb.addEventListener('click', () => {
          this.state.testMode = st.id;
          this.state.transientStatus = null;
          this.render();
        });
        stateRow.appendChild(sb);
      });
      devBox.appendChild(stateRow);

      const motorLabel = el('div', 'db-block-kicker', 'Lo que se enviaría al motor');
      motorLabel.style.marginTop = '10px';
      devBox.appendChild(motorLabel);

      const pre = el('pre', 'db-dev-pre');
      const payload = this.state.lastPayload || {
        decision: 'dec-0007',
        opciones: ['tokens-y-procesos'],
        texto: null,
        desde: 'oficina',
        piso: 'ai-engineering',
        respondida: new Date().toISOString()
      };
      pre.textContent = JSON.stringify(payload, null, 2);
      devBox.appendChild(pre);
      body.appendChild(devBox);
    }

    this.panelEl.appendChild(body);

    // 4. PIE FIJO DE DECISIÓN (solo si hay decisión abierta en Pendientes)
    const openDec = this.state.activeTab === 'pendientes' ? this.getOpenDecision() : null;
    if (openDec && openDec.estado !== 'vencida' && this.state.testMode !== 'error') {
      const foot = el('div', 'db-decision-footer');
      foot.id = 'db-decision-footer';
      const choiceLine = el('div', 'db-footer-choice');
      choiceLine.id = 'db-footer-choice';
      const preview = this.buildPayload(openDec);
      const summary = this.summarizeChoice(openDec, preview);
      choiceLine.textContent = summary ? `Elegiste: ${summary}` : 'Elige una opción para confirmar';
      foot.appendChild(choiceLine);

      const btnRow = el('div', 'db-footer-btns');
      const laterBtn = el('button', 'db-btn-secondary', 'Decidir después');
      laterBtn.type = 'button';
      laterBtn.addEventListener('click', () => this.deferDecision(openDec));

      const confirmBtn = el('button', 'db-btn-confirm', 'Confirmar');
      confirmBtn.id = 'db-btn-confirm';
      confirmBtn.type = 'button';
      confirmBtn.disabled = !this.isDraftValid(openDec);
      confirmBtn.addEventListener('click', () => this.confirmDecision(openDec));

      btnRow.appendChild(laterBtn);
      btnRow.appendChild(confirmBtn);
      foot.appendChild(btnRow);
      this.panelEl.appendChild(foot);
    }

    // 5. CAJA ESCRÍBELE AL LÍDER DEL PISO
    const leader = getLeaderForFloor(this.state.scopeDeptId || 'ai-engineering');
    const leaderForm = el('form', 'db-leader-box');
    const targetRow = el('div', 'db-leader-target');
    targetRow.appendChild(this.makeAvatarNode(leader, false));
    targetRow.appendChild(el('span', '', `Para: ${leader.name}`));
    leaderForm.appendChild(targetRow);

    const row = el('div', 'db-leader-row');
    const input = el('input', 'db-input');
    input.type = 'text';
    input.placeholder = 'Escríbele al líder del piso…';
    input.setAttribute('aria-label', 'Escríbele al líder del piso');
    const sendBtn = el('button', 'db-btn-confirm', 'Enviar');
    sendBtn.type = 'submit';
    sendBtn.style.flex = '0 0 auto';

    leaderForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const clean = input.value.trim();
      if (!clean) return;
      const msgPayload = {
        texto: clean,
        para: null,
        piso: this.state.scopeDeptId || 'ai-engineering',
        desde: 'oficina',
        enviado: new Date().toISOString()
      };
      this.state.lastPayload = msgPayload;
      this.state.avisos.unshift({
        id: `avi-local-${Date.now()}`,
        ts: msgPayload.enviado,
        nivel: 'info',
        de: leader.id,
        piso: msgPayload.piso,
        texto: `Mensaje enviado a ${leader.name}: ${clean}`
      });
      input.value = '';
      this.state.activeTab = 'avisos';
      this.render();
    });

    row.appendChild(input);
    row.appendChild(sendBtn);
    leaderForm.appendChild(row);
    this.panelEl.appendChild(leaderForm);
  }
}
