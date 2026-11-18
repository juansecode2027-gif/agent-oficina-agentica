/**
 * ============================================================================
 * WIDGET DE DECISIONES · «HOJA AZUL HIELO» DENTRO DEL TABLERO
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
    fold: [['path', { d: 'm9 18 6-6-6-6' }]],
    chevronLeft: [['path', { d: 'm15 18-6-6 6-6' }]],
    chevronRight: [['path', { d: 'm9 18 6-6-6-6' }]],
    help: [
      ['circle', { cx: '12', cy: '12', r: '9' }],
      ['path', { d: 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3' }],
      ['path', { d: 'M12 17h.01' }]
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

function formatRelativeTime(iso, refNowMs) {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const base = Number.isFinite(refNowMs) ? refNowMs : Date.now();
  const diffSec = Math.max(0, Math.round((base - ts) / 1000));
  if (diffSec < 45) return 'ahora';
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `hace ${diffHours} h`;
  const diffDays = Math.round(diffHours / 24);
  return `hace ${diffDays} d`;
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
      filterMode: 'todas', // 'todas' | 'detienen' | 'esperar'
      testMode: 'pendientes', // 'pendientes' | 'cargando' | 'vacia' | 'enviando' | 'respondida' | 'vencida' | 'error'
      devMode: false,
      showShortcuts: false,
      loading: false,
      scopeMode: 'office',
      scopeDeptId: null,
      loadResult: null,
      pendientes: [],
      avisos: [],
      historial: [],
      referenceNowMs: null,
      knownPendingIds: new Set(),
      newDecisionFlash: false,
      liveAnnounceText: '',
      selectedDecisionId: null,
      drafts: {},
      contextExpanded: {},
      lastPayload: null,
      transientStatus: null, // 'enviando' | 'respondida' | null
      lastConfirmedBanner: null, // { summary, targetNextId }
      elapsedSeconds: 0
    };

    this.launcherBtn = null;
    this.panelEl = null;
    this.liveRegionEl = null;
    this.mounted = false;
    this.tickTimer = null;
    this._bodyScrollEl = null;
  }

  loadSavedViewState() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'plegado' || saved === 'desplegado' || saved === 'ampliado') {
        if (saved === 'ampliado' && window.innerWidth <= 880) return 'desplegado';
        return saved;
      }
    } catch (_err) {
      // Sin acceso a localStorage
    }
    return 'plegado';
  }

  saveViewState(nextState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextState);
    } catch (_err) {
      // Ignorado de forma segura
    }
  }

  mount() {
    if (this.mounted || !this.overlayRootEl) return;
    this.mounted = true;

    this.liveRegionEl = el('div', 'db-sr-live');
    this.liveRegionEl.setAttribute('aria-live', 'polite');
    this.liveRegionEl.setAttribute('aria-atomic', 'true');
    this.overlayRootEl.appendChild(this.liveRegionEl);

    this.launcherBtn = el('button', 'db-launcher hidden');
    this.launcherBtn.id = 'db-launcher-btn';
    this.launcherBtn.type = 'button';
    this.launcherBtn.setAttribute('aria-label', 'Abrir Bandeja de la oficina');
    this.launcherBtn.addEventListener('click', () => {
      this.state.newDecisionFlash = false;
      this.setViewState('desplegado');
    });

    this.panelEl = el('aside', 'db-panel hidden');
    this.panelEl.id = 'db-bandeja-panel';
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

  announcePolite(msg) {
    this.state.liveAnnounceText = msg || '';
    if (this.liveRegionEl) {
      this.liveRegionEl.textContent = this.state.liveAnnounceText;
    }
  }

  async refreshData() {
    this.state.loading = true;
    this.render();

    const res = await this.repository.load();
    this.state.loading = false;
    this.state.loadResult = res;

    if (res.ok && res.data) {
      const nextPend = structuredClone(res.data.pendientes || []);
      const hadKnown = this.state.knownPendingIds.size > 0;
      const newcomers = nextPend.filter((d) => !this.state.knownPendingIds.has(d.id));
      nextPend.forEach((d) => this.state.knownPendingIds.add(d.id));

      this.state.pendientes = nextPend;
      this.state.avisos = structuredClone(res.data.avisos || []);
      this.state.historial = structuredClone(res.data.historial || []);
      const genMs = res.data.generado ? Date.parse(res.data.generado) : NaN;
      this.state.referenceNowMs =
        res.isExampleData && Number.isFinite(genMs) ? genMs : Date.now();

      if (hadKnown && newcomers.length > 0 && this.state.viewState === 'plegado') {
        this.state.newDecisionFlash = true;
        this.announcePolite(
          `Llegó una nueva decisión pendiente: ${newcomers[0].titulo || newcomers.length}`
        );
      }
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
    this.state.showShortcuts = false;
    this.saveViewState(resolved);
    if (resolved === 'ampliado' && !this.state.selectedDecisionId) {
      const sorted = this.getFilteredPendientes();
      if (sorted.length) this.state.selectedDecisionId = sorted[0].id;
    }
    this.render();
  }

  /**
   * Consumido por `TableroAgentesOverlay` al pulsar Esc.
   * @returns {boolean} true si consumió la tecla Esc.
   */
  handleEscape() {
    if (this.state.viewState === 'plegado') return false;
    if (this.state.showShortcuts) {
      this.state.showShortcuts = false;
      this.render();
      return true;
    }
    if (this.state.viewState === 'desplegado' && this.state.activeTab === 'pendientes' && this.getOpenDecision()) {
      this.state.selectedDecisionId = null;
      this.render();
      return true;
    }
    this.setViewState('plegado');
    this.launcherBtn?.focus();
    return true;
  }

  handleKeyDown(ev) {
    if (this.state.viewState === 'plegado') return false;
    const active = document.activeElement;
    const inPanel = Boolean(active && this.panelEl?.contains(active));
    const isText = Boolean(active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA'));

    // Ctrl+Enter confirma desde cualquier sitio dentro del panel abierto (incluida textarea)
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
      const openDec = this.state.activeTab === 'pendientes' ? this.getOpenDecision() : null;
      if (openDec && this.isDraftValid(openDec)) {
        ev.preventDefault();
        this.confirmDecision(openDec);
        return true;
      }
    }

    if (isText) return false;
    if (!inPanel && ev.target !== document.body && !this.overlayRootEl?.contains(ev.target)) {
      return false;
    }

    // Teclas 1..9 eligen opción cuando hay una decisión abierta en Pendientes
    const openDec = this.state.activeTab === 'pendientes' ? this.getOpenDecision() : null;
    if (openDec && /^[1-9]$/.test(ev.key) && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      const idx = Number(ev.key) - 1;
      const optBtns = Array.from(this.panelEl.querySelectorAll('[data-db-option="true"]'));
      if (optBtns[idx]) {
        ev.preventDefault();
        optBtns[idx].click();
        return true;
      }
    }

    const rows = Array.from(this.panelEl.querySelectorAll('.db-list-row[data-db-dec-id]'));

    // j / k o flechas recorren las tarjetas de la lista
    if (ev.key === 'j' || ev.key === 'k' || ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (!rows.length) return false;
      ev.preventDefault();
      const idx = rows.indexOf(active);
      const delta = ev.key === 'j' || ev.key === 'ArrowDown' ? 1 : -1;
      const next = idx < 0 ? 0 : (idx + delta + rows.length) % rows.length;
      rows[next].focus();
      return true;
    }

    if (ev.key === 'Enter') {
      if (rows.includes(active)) {
        ev.preventDefault();
        active.click();
        return true;
      }
    }

    if (ev.key === ' ' && active?.dataset?.dbOption === 'true') {
      ev.preventDefault();
      active.click();
      return true;
    }

    return false;
  }

  getAllScopePendientes() {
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

  getFilteredPendientes() {
    const all = this.getAllScopePendientes();
    if (this.state.filterMode === 'detienen') return all.filter((d) => Boolean(d.bloquea));
    if (this.state.filterMode === 'esperar') return all.filter((d) => !d.bloquea);
    return all;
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
    const vis = this.getFilteredPendientes();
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
    const summaryText = this.summarizeChoice(decision, payload);
    this.state.lastPayload = payload;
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
      const remaining = this.getAllScopePendientes();
      const nextBlocking = remaining.find((p) => Boolean(p.bloquea)) || remaining[0] || null;
      this.state.selectedDecisionId = null;
      this.state.transientStatus = 'respondida';
      this.state.lastConfirmedBanner = {
        summary: summaryText,
        targetNextId: nextBlocking ? nextBlocking.id : null
      };
      this.announcePolite(`Decisión respondida: ${summaryText}`);
      this.render();
    }, 500);
  }

  deferDecision(decision) {
    const idx = this.state.pendientes.findIndex((p) => p.id === decision.id);
    if (idx < 0) return;
    if (this.state.viewState === 'desplegado') {
      this.state.selectedDecisionId = null;
    } else {
      const nextList = this.getFilteredPendientes().filter((p) => p.id !== decision.id);
      this.state.selectedDecisionId = nextList.length ? nextList[0].id : null;
    }
    this.render();
  }

  makeAvatarNode(identity, small = false) {
    const av = el('span', small ? 'db-avatar db-avatar--sm' : 'db-avatar');
    av.style.background = identity.color || '#1A7FD0';
    if (identity.isMotor) {
      av.appendChild(createSvgIcon('motor', small ? 15 : 19));
    } else {
      av.textContent = identity.initials;
    }
    return av;
  }

  makeCategoryPill(catId) {
    const meta = CATEGORY_META[catId] || CATEGORY_META.otro;
    const pill = el('span', `db-cat-pill ${meta.cls}`);
    pill.appendChild(el('span', 'db-cat-dot'));
    pill.appendChild(createSvgIcon(meta.icon, 13));
    pill.appendChild(el('span', '', meta.label));
    return pill;
  }

  makeWhoSubtitle(identity) {
    const parts = [identity.deptName];
    if (identity.model) parts.push(String(identity.model).toUpperCase());
    return parts.filter(Boolean).join(' · ');
  }

  renderDecisionDetail(decision, filteredList) {
    const stack = el('div', 'db-detail-stack');
    const identity = resolveAgentIdentity(decision.origen?.agente, decision.origen?.piso);
    const isExpired = decision.estado === 'vencida';

    // Barra superior de navegación: ← Pendientes + Decisión X de N (‹ anterior / siguiente ›)
    const navRow = el('div', 'db-detail-nav');
    if (this.state.viewState !== 'ampliado') {
      const backBtn = el('button', 'db-ctrl-btn');
      backBtn.type = 'button';
      backBtn.appendChild(createSvgIcon('chevronLeft', 14));
      backBtn.appendChild(el('span', '', 'Pendientes'));
      backBtn.addEventListener('click', () => {
        this.state.selectedDecisionId = null;
        this.render();
      });
      navRow.appendChild(backBtn);
    }

    const posIdx = filteredList.findIndex((d) => d.id === decision.id);
    if (posIdx >= 0 && filteredList.length > 0) {
      const pager = el('div', 'db-pager');
      pager.appendChild(el('span', '', `Decisión ${posIdx + 1} de ${filteredList.length}`));

      const prevBtn = el('button', 'db-icon-btn');
      prevBtn.type = 'button';
      prevBtn.style.width = '28px';
      prevBtn.style.height = '28px';
      prevBtn.disabled = posIdx <= 0;
      prevBtn.setAttribute('aria-label', 'Decisión anterior');
      prevBtn.title = 'Anterior';
      prevBtn.appendChild(createSvgIcon('chevronLeft', 14));
      prevBtn.addEventListener('click', () => {
        if (posIdx > 0) {
          this.state.selectedDecisionId = filteredList[posIdx - 1].id;
          this.render();
        }
      });

      const nextBtn = el('button', 'db-icon-btn');
      nextBtn.type = 'button';
      nextBtn.style.width = '28px';
      nextBtn.style.height = '28px';
      nextBtn.disabled = posIdx >= filteredList.length - 1;
      nextBtn.setAttribute('aria-label', 'Siguiente decisión');
      nextBtn.title = 'Siguiente';
      nextBtn.appendChild(createSvgIcon('chevronRight', 14));
      nextBtn.addEventListener('click', () => {
        if (posIdx < filteredList.length - 1) {
          this.state.selectedDecisionId = filteredList[posIdx + 1].id;
          this.render();
        }
      });

      pager.appendChild(prevBtn);
      pager.appendChild(nextBtn);
      navRow.appendChild(pager);
    }
    stack.appendChild(navRow);

    // TARJETA 1: QUIÉN PREGUNTA
    const c1 = el('section', 'db-block-card');
    c1.appendChild(el('div', 'db-block-kicker', 'QUIÉN PREGUNTA'));

    const whoTop = el('div', 'db-who-top');
    const whoId = el('div', 'db-who-id');
    whoId.appendChild(this.makeAvatarNode(identity, false));

    const whoText = el('div');
    whoText.appendChild(el('div', 'db-who-name', identity.name));
    whoText.appendChild(el('div', 'db-who-sub', this.makeWhoSubtitle(identity)));
    whoId.appendChild(whoText);
    whoTop.appendChild(whoId);

    const timeEl = el('span', 'db-time-rel', formatRelativeTime(decision.creada, this.state.referenceNowMs));
    timeEl.title = formatClock(decision.creada);
    whoTop.appendChild(timeEl);
    c1.appendChild(whoTop);

    const runParts = [];
    if (decision.origen?.corrida) runParts.push(`Corrida ${decision.origen.corrida}`);
    if (decision.origen?.paso) runParts.push(`paso ${decision.origen.paso}`);
    if (decision.origen?.repositorio) runParts.push(`repositorio ${decision.origen.repositorio}`);
    if (runParts.length) {
      c1.appendChild(el('div', 'db-run-line', runParts.join(' · ')));
    }
    c1.appendChild(el('div', 'db-juanse-line', 'Te pregunta a ti, Juanse'));
    stack.appendChild(c1);

    // TARJETA 2: QUÉ TE PREGUNTA
    const c2 = el('section', 'db-block-card');
    c2.appendChild(el('div', 'db-block-kicker', 'QUÉ TE PREGUNTA'));
    const c2Tags = el('div', 'db-row-tags');
    c2Tags.appendChild(this.makeCategoryPill(decision.categoria));
    if (isExpired) {
      c2Tags.appendChild(
        el('span', 'db-state-pill db-state--red', `Vencida · regla ${decision.si_vence || 'rechazar'}`)
      );
    } else {
      c2Tags.appendChild(
        el(
          'span',
          `db-state-pill ${decision.bloquea ? 'db-state--amber' : 'db-state--green'}`,
          decision.bloquea ? 'Detiene el trabajo hasta que respondas' : 'El trabajo sigue mientras decides'
        )
      );
    }
    c2.appendChild(c2Tags);
    c2.appendChild(el('h3', 'db-question-title', decision.titulo));

    if (!isExpired && typeof decision.vence_en_segundos === 'number') {
      const expPill = el('span', 'db-state-pill db-state--amber');
      expPill.style.marginTop = '4px';
      expPill.appendChild(createSvgIcon('reloj', 13));
      const expTxt = el('span', '', formatRemaining(decision.vence_en_segundos, this.state.elapsedSeconds));
      expTxt.setAttribute('data-db-expiry', String(decision.vence_en_segundos));
      expPill.appendChild(expTxt);
      c2.appendChild(expPill);
    }
    stack.appendChild(c2);

    // TARJETA 3: POR QUÉ
    if (decision.contexto) {
      const c3 = el('section', 'db-block-card');
      c3.appendChild(el('div', 'db-block-kicker', 'POR QUÉ'));
      const isExpanded = Boolean(this.state.contextExpanded[decision.id]);
      const p = el('p', `db-context-text${isExpanded ? '' : ' is-clamped'}`, decision.contexto);
      c3.appendChild(p);
      if (decision.contexto.length > 150) {
        const moreBtn = el('button', 'db-link-btn', isExpanded ? 'Ver menos' : 'Ver más');
        moreBtn.type = 'button';
        moreBtn.addEventListener('click', () => {
          this.state.contextExpanded[decision.id] = !isExpanded;
          this.render();
        });
        c3.appendChild(moreBtn);
      }
      stack.appendChild(c3);
    }

    // TARJETA 4: TUS OPCIONES
    const c4 = el('section', 'db-block-card');
    c4.appendChild(el('div', 'db-block-kicker', 'TUS OPCIONES'));

    if (isExpired) {
      c4.appendChild(
        el(
          'div',
          'db-state-pill db-state--red',
          `Decisión vencida sin respuesta (${decision.si_vence || 'rechazar'}). Nunca se aprueba nada solo.`
        )
      );
      stack.appendChild(c4);
      return stack;
    }

    const draft = this.getDraft(decision);
    if (decision.tipo === 'una' || decision.tipo === 'varias') {
      const min = Number.isInteger(decision.minimo) ? decision.minimo : 1;
      const maxAllowed = decision.tipo === 'varias' ? decision.maximo || 99 : 1;

      if (decision.tipo === 'varias') {
        const help = el('div', 'db-multi-help');
        const n = draft.opciones.length;
        help.appendChild(
          el(
            'span',
            '',
            `Elige de ${min} a ${maxAllowed} · ${n} ${n === 1 ? 'elegida' : 'elegidas'}`
          )
        );
        if (n >= maxAllowed) {
          help.appendChild(el('span', 'db-max-note', `Máximo alcanzado (${maxAllowed}). Quita una para elegir otra.`));
        }
        c4.appendChild(help);
      }

      const grid = el('div', 'db-options-grid');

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
        if (idx < 9) btn.setAttribute('aria-keyshortcuts', String(idx + 1));
        if (atMax) btn.setAttribute('aria-disabled', 'true');

        const topRow = el('div', 'db-option-top');
        if (op.recomendada) {
          topRow.appendChild(el('span', 'db-rec-badge', '★ Recomendada por el agente'));
        } else {
          topRow.appendChild(el('span', ''));
        }
        if (idx < 9) {
          topRow.appendChild(el('span', 'db-option-key', String(idx + 1)));
        }
        btn.appendChild(topRow);

        const head = el('div', 'db-option-head');
        const ic = el('span', 'db-option-icon');
        ic.appendChild(createSvgIcon(op.icono || 'neutro', 16));
        head.appendChild(ic);
        const title = el('span', '', op.titulo);
        title.style.fontWeight = '600';
        title.style.fontSize = '13.5px';
        head.appendChild(title);
        btn.appendChild(head);

        if (op.detalle) {
          const det = el('div', '', op.detalle);
          det.style.fontSize = '12.5px';
          det.style.color = 'var(--db-text-secondary)';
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
          effLbl.style.color = 'var(--db-accent)';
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
      c4.appendChild(grid);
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
        btn.setAttribute('aria-keyshortcuts', String(idx + 1));

        const topRow = el('div', 'db-option-top');
        topRow.appendChild(el('span', ''));
        topRow.appendChild(el('span', 'db-option-key', String(idx + 1)));
        btn.appendChild(topRow);

        const head = el('div', 'db-option-head');
        const ic = el('span', 'db-option-icon');
        ic.appendChild(createSvgIcon(choice.id === 'si' ? 'check' : 'x', 16));
        head.appendChild(ic);
        const title = el('span', '', choice.label);
        title.style.fontWeight = '600';
        title.style.fontSize = '13.5px';
        head.appendChild(title);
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
      c4.appendChild(grid);
    } else if (decision.tipo === 'texto') {
      const ta = el('textarea', 'db-textarea');
      ta.placeholder = 'Escribe tu respuesta para el agente…';
      ta.value = draft.texto || '';
      ta.addEventListener('input', () => {
        draft.texto = ta.value;
        this.syncFooterOnly(decision);
      });
      c4.appendChild(ta);
    }

    if (decision.permite_otra && decision.tipo !== 'texto') {
      const wrap = el('div', '');
      wrap.style.marginTop = '10px';
      const lbl = el('label', '', 'Otra respuesta');
      lbl.style.display = 'block';
      lbl.style.fontSize = '12.5px';
      lbl.style.fontWeight = '500';
      lbl.style.color = 'var(--db-text-secondary)';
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
      c4.appendChild(wrap);
    }

    stack.appendChild(c4);
    return stack;
  }

  syncFooterOnly(decision) {
    const footer = this.panelEl?.querySelector('#db-decision-footer');
    if (!footer) return;
    const confirmBtn = footer.querySelector('#db-btn-confirm');
    const choiceEl = footer.querySelector('#db-footer-choice');
    const isSending = this.state.transientStatus === 'enviando' || this.state.testMode === 'enviando';
    if (confirmBtn) {
      confirmBtn.textContent = isSending ? 'Enviando…' : 'Confirmar';
      confirmBtn.disabled = !this.isDraftValid(decision);
    }
    if (choiceEl) {
      const preview = this.buildPayload(decision);
      const summary = this.summarizeChoice(decision, preview);
      choiceEl.textContent = summary ? `Elegiste: ${summary}` : 'Elige una opción para confirmar';
    }
  }

  syncScrollShadow() {
    const body = this._bodyScrollEl;
    const footer = this.panelEl?.querySelector('#db-decision-footer');
    if (!body || !footer) return;
    const hasMoreBelow = body.scrollHeight - body.scrollTop - body.clientHeight > 4;
    footer.classList.toggle('has-scroll-shadow', hasMoreBelow);
  }

  renderFilterBar(allPendientes) {
    const detienen = allPendientes.filter((d) => Boolean(d.bloquea)).length;
    const esperar = allPendientes.filter((d) => !d.bloquea).length;

    const bar = el('div', 'db-filter-bar');
    [
      { id: 'todas', label: `Todas (${allPendientes.length})` },
      { id: 'detienen', label: `Detienen el trabajo (${detienen})` },
      { id: 'esperar', label: `Pueden esperar (${esperar})` }
    ].forEach((f) => {
      const btn = el(
        'button',
        `db-filter-pill${this.state.filterMode === f.id ? ' is-active' : ''}`,
        f.label
      );
      btn.type = 'button';
      btn.dataset.dbFilter = f.id;
      btn.setAttribute('aria-pressed', String(this.state.filterMode === f.id));
      btn.addEventListener('click', () => {
        this.state.filterMode = f.id;
        const nextList = this.getFilteredPendientes();
        if (this.state.selectedDecisionId && !nextList.some((d) => d.id === this.state.selectedDecisionId)) {
          this.state.selectedDecisionId = nextList[0]?.id || null;
        }
        this.render();
      });
      bar.appendChild(btn);
    });
    return bar;
  }

  renderPendientesList(visList, activeId) {
    const listWrap = el('div', 'db-list');
    visList.forEach((dec) => {
      const identity = resolveAgentIdentity(dec.origen?.agente, dec.origen?.piso);
      const isSelected = dec.id === activeId;
      const row = el('button', `db-list-row${isSelected ? ' is-active' : ''}`);
      row.type = 'button';
      row.dataset.dbDecId = dec.id;

      const head = el('div', 'db-row-head');
      head.appendChild(this.makeAvatarNode(identity, false));
      const meta = el('div');
      meta.style.minWidth = '0';
      meta.appendChild(el('div', 'db-row-who-name', identity.name));
      meta.appendChild(el('div', 'db-row-who-sub', this.makeWhoSubtitle(identity)));
      head.appendChild(meta);
      row.appendChild(head);

      row.appendChild(el('div', 'db-row-title', dec.titulo));

      const foot = el('div', 'db-row-foot');
      const tags = el('div', 'db-row-tags');
      tags.appendChild(this.makeCategoryPill(dec.categoria));
      if (dec.bloquea) {
        tags.appendChild(el('span', 'db-state-pill db-state--amber', 'Detiene el trabajo'));
      } else {
        tags.appendChild(el('span', 'db-state-pill db-state--green', 'El trabajo sigue'));
      }
      foot.appendChild(tags);

      const rel = el(
        'span',
        'db-time-rel',
        formatRelativeTime(dec.creada, this.state.referenceNowMs)
      );
      rel.title = formatClock(dec.creada);
      foot.appendChild(rel);

      row.appendChild(foot);
      row.addEventListener('click', () => {
        this.state.lastConfirmedBanner = null;
        this.state.transientStatus = null;
        this.state.selectedDecisionId = dec.id;
        this.render();
      });
      listWrap.appendChild(row);
    });
    return listWrap;
  }

  renderSkeletonCards() {
    const wrap = el('div', 'db-list');
    for (let i = 0; i < 3; i++) {
      const sk = el('div', 'db-skeleton');
      sk.setAttribute('aria-hidden', 'true');
      const b1 = el('div', 'db-skel-bar');
      b1.style.width = '45%';
      const b2 = el('div', 'db-skel-bar');
      b2.style.width = '88%';
      const b3 = el('div', 'db-skel-bar');
      b3.style.width = '62%';
      sk.append(b1, b2, b3);
      wrap.appendChild(sk);
    }
    return wrap;
  }

  render() {
    if (!this.mounted || !this.launcherBtn || !this.panelEl) return;

    const allPend = this.getAllScopePendientes();
    const filteredPend = this.getFilteredPendientes();
    const blockingCount = allPend.filter((d) => Boolean(d.bloquea)).length;
    const isPlegado = this.state.viewState === 'plegado';
    const isAmpliado = this.state.viewState === 'ampliado';

    this.overlayRootEl.classList.toggle('has-bandeja-open', !isPlegado);
    this.overlayRootEl.classList.toggle('has-bandeja-desplegado', this.state.viewState === 'desplegado');

    // Pestaña plegada abajo a la derecha
    this.launcherBtn.textContent = '';
    this.launcherBtn.classList.toggle('hidden', !isPlegado);
    this.launcherBtn.classList.toggle('is-new-flash', Boolean(isPlegado && this.state.newDecisionFlash));
    this.launcherBtn.appendChild(createSvgIcon('inbox', 16));
    this.launcherBtn.appendChild(el('span', 'db-launcher-label', 'Bandeja'));
    if (blockingCount > 0) {
      this.launcherBtn.appendChild(el('span', 'db-launcher-dot'));
    }
    const badge = el('span', `db-count-pill${allPend.length === 0 ? ' is-zero' : ''}`, String(allPend.length));
    this.launcherBtn.appendChild(badge);

    this.panelEl.classList.toggle('hidden', isPlegado);
    this.panelEl.classList.toggle('is-ampliado', isAmpliado);
    if (isPlegado) return;

    this.panelEl.textContent = '';

    // 1. CABECERA FIJA
    const header = el('header', 'db-header');
    const hTop = el('div', 'db-header-top');

    const titleWrap = el('div');
    titleWrap.appendChild(el('h2', 'db-title', 'Bandeja de la oficina'));
    const deptMeta = resolveDepartmentMeta(this.state.scopeDeptId);
    const scopeLine = el('div', 'db-scope-line');
    const dot = el('span', 'db-scope-dot');
    dot.style.backgroundColor = deptMeta.color || '#1A7FD0';
    scopeLine.appendChild(dot);
    scopeLine.appendChild(el('span', '', deptMeta.name));
    if (this.state.loadResult?.isExampleData) {
      scopeLine.appendChild(el('span', 'db-example-note', '· datos de ejemplo'));
    }
    titleWrap.appendChild(scopeLine);
    hTop.appendChild(titleWrap);

    const hActions = el('div', 'db-header-actions');

    const helpBtn = el('button', 'db-icon-btn');
    helpBtn.type = 'button';
    helpBtn.setAttribute('aria-label', 'Atajos de teclado');
    helpBtn.setAttribute('aria-expanded', String(this.state.showShortcuts));
    helpBtn.title = 'Atajos de teclado (?)';
    helpBtn.appendChild(createSvgIcon('help', 16));
    helpBtn.addEventListener('click', () => {
      this.state.showShortcuts = !this.state.showShortcuts;
      this.render();
    });
    hActions.appendChild(helpBtn);

    if (this.state.showShortcuts) {
      const pop = el('div', 'db-shortcuts-popover');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Atajos de teclado');
      [
        ['j / k o ↑ / ↓', 'Recorrer lista'],
        ['Enter', 'Abrir decisión'],
        ['1 – 9', 'Elegir opción'],
        ['Ctrl + Enter', 'Confirmar'],
        ['Esc', 'Volver / Plegar']
      ].forEach(([keyTxt, descTxt]) => {
        const r = el('div', 'db-shortcuts-row');
        r.appendChild(el('span', '', descTxt));
        r.appendChild(el('kbd', 'db-kbd', keyTxt));
        pop.appendChild(r);
      });
      hActions.appendChild(pop);
    }

    if (window.innerWidth > 560) {
      const expandBtn = el('button', 'db-icon-btn db-expand-btn');
      expandBtn.type = 'button';
      expandBtn.setAttribute('aria-label', isAmpliado ? 'Reducir bandeja' : 'Ampliar bandeja');
      expandBtn.title = isAmpliado ? 'Reducir' : 'Ampliar';
      expandBtn.appendChild(createSvgIcon(isAmpliado ? 'shrink' : 'expand', 16));
      expandBtn.addEventListener('click', () => {
        this.setViewState(isAmpliado ? 'desplegado' : 'ampliado');
      });
      hActions.appendChild(expandBtn);
    }

    const foldBtn = el('button', 'db-icon-btn');
    foldBtn.type = 'button';
    foldBtn.setAttribute('aria-label', 'Plegar bandeja');
    foldBtn.title = 'Plegar (Esc)';
    foldBtn.appendChild(createSvgIcon('fold', 16));
    foldBtn.addEventListener('click', () => this.setViewState('plegado'));
    hActions.appendChild(foldBtn);

    hTop.appendChild(hActions);
    header.appendChild(hTop);

    const statusLine = el('div', 'db-status-line');
    if (allPend.length === 0) {
      statusLine.appendChild(el('span', 'db-state-pill db-state--green', '0 pendientes · trabajo libre'));
    } else {
      statusLine.appendChild(
        el('span', '', `${allPend.length} ${allPend.length === 1 ? 'pendiente' : 'pendientes'}`)
      );
      if (blockingCount > 0) {
        statusLine.appendChild(
          el(
            'span',
            'db-state-pill db-state--amber',
            `${blockingCount} ${blockingCount === 1 ? 'detiene el trabajo' : 'detienen el trabajo'}`
          )
        );
      }
    }
    header.appendChild(statusLine);

    // 2. PESTAÑAS CON SUBRAYADO DE 3 PX Y CONTADOR RELLENO
    const tabs = el('nav', 'db-tabs');
    const visAvisos = this.getVisibleAvisos();
    const visHist = this.getVisibleHistorial();
    [
      { id: 'pendientes', label: 'Pendientes', count: allPend.length },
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
    this._bodyScrollEl = body;
    body.addEventListener('scroll', () => this.syncScrollShadow());

    if (this.state.loading || this.state.testMode === 'cargando') {
      body.appendChild(this.renderSkeletonCards());
    } else if (this.state.testMode === 'error' || !this.state.loadResult?.ok) {
      const errBox = el('section', 'db-block-card');
      errBox.appendChild(
        el(
          'div',
          'db-state-pill db-state--red',
          this.state.loadResult?.errorMessage || 'Error de conexión con el puente local.'
        )
      );
      const retry = el('button', 'db-btn-confirm', 'Reintentar');
      retry.type = 'button';
      retry.style.marginTop = '12px';
      retry.addEventListener('click', () => {
        this.state.testMode = 'pendientes';
        this.refreshData();
      });
      errBox.appendChild(retry);
      body.appendChild(errBox);
    } else {
      if (this.state.transientStatus === 'enviando' || this.state.testMode === 'enviando') {
        const sBanner = el('div', 'db-state-pill db-state--amber', 'Enviando…');
        sBanner.style.marginBottom = '10px';
        body.appendChild(sBanner);
      }

      if (
        (this.state.transientStatus === 'respondida' || this.state.testMode === 'respondida') &&
        this.state.lastConfirmedBanner
      ) {
        const okCard = el('section', 'db-success-card');
        okCard.style.marginBottom = '12px';
        const okTitle = el(
          'div',
          '',
          `Respondida: ${this.state.lastConfirmedBanner.summary || 'criterio guardado'}`
        );
        okTitle.style.fontWeight = '600';
        okTitle.style.fontSize = '14px';
        okCard.appendChild(okTitle);

        const okActions = el('div', 'db-row-tags');
        const nextId = this.state.lastConfirmedBanner.targetNextId;
        if (nextId && allPend.some((p) => p.id === nextId)) {
          const nextBtn = el('button', 'db-btn-confirm', 'Siguiente decisión');
          nextBtn.type = 'button';
          nextBtn.style.flex = '0 0 auto';
          nextBtn.addEventListener('click', () => {
            this.state.transientStatus = null;
            this.state.lastConfirmedBanner = null;
            this.state.filterMode = 'todas';
            this.state.selectedDecisionId = nextId;
            this.render();
          });
          okActions.appendChild(nextBtn);
        }
        const histLink = el('button', 'db-link-btn', 'Ver en historial');
        histLink.type = 'button';
        histLink.style.marginTop = '0';
        histLink.addEventListener('click', () => {
          this.state.transientStatus = null;
          this.state.lastConfirmedBanner = null;
          this.state.activeTab = 'historial';
          this.render();
        });
        okActions.appendChild(histLink);
        okCard.appendChild(okActions);
        body.appendChild(okCard);
      } else if (this.state.testMode === 'respondida') {
        const rBanner = el('div', 'db-state-pill db-state--green', 'Respondida');
        rBanner.style.marginBottom = '10px';
        body.appendChild(rBanner);
      }

      if (this.state.activeTab === 'pendientes') {
        const openDec = this.getOpenDecision();

        if (this.state.testMode === 'vencida' && openDec) {
          body.appendChild(this.renderDecisionDetail(openDec, filteredPend));
        } else if (!allPend.length) {
          body.appendChild(
            el('div', 'db-empty-card', 'No hay nada pendiente. Los agentes siguen trabajando.')
          );
        } else if (isAmpliado) {
          const split = el('div', 'db-split');
          const leftCol = el('div');
          leftCol.appendChild(this.renderFilterBar(allPend));
          if (filteredPend.length) {
            leftCol.appendChild(this.renderPendientesList(filteredPend, openDec?.id));
          } else {
            leftCol.appendChild(el('div', 'db-empty-card', 'Ninguna decisión coincide con este filtro.'));
          }
          split.appendChild(leftCol);
          if (openDec) split.appendChild(this.renderDecisionDetail(openDec, filteredPend));
          body.appendChild(split);
        } else if (openDec) {
          body.appendChild(this.renderDecisionDetail(openDec, filteredPend));
        } else {
          body.appendChild(this.renderFilterBar(allPend));
          if (filteredPend.length) {
            body.appendChild(this.renderPendientesList(filteredPend, null));
          } else {
            body.appendChild(el('div', 'db-empty-card', 'Ninguna decisión coincide con este filtro.'));
          }
        }
      } else if (this.state.activeTab === 'avisos') {
        if (!visAvisos.length) {
          body.appendChild(el('div', 'db-empty-card', 'No hay avisos nuevos en este alcance.'));
        } else {
          const list = el('div', 'db-list');
          visAvisos.forEach((av) => {
            const identity = resolveAgentIdentity(av.de, av.piso);
            const row = el('article', 'db-list-row');
            row.style.cursor = 'default';

            const head = el('div', 'db-row-foot');
            const idWrap = el('div', 'db-row-head');
            idWrap.appendChild(this.makeAvatarNode(identity, true));
            const who = el('div');
            who.appendChild(el('div', 'db-row-who-name', identity.name));
            who.appendChild(el('div', 'db-row-who-sub', this.makeWhoSubtitle(identity)));
            idWrap.appendChild(who);
            head.appendChild(idWrap);

            const hr = el(
              'span',
              'db-time-rel',
              formatRelativeTime(av.ts, this.state.referenceNowMs)
            );
            hr.title = formatClock(av.ts);
            head.appendChild(hr);
            row.appendChild(head);

            const txt = el('div', '', av.texto);
            txt.style.fontSize = '13px';
            txt.style.color = 'var(--db-text-secondary)';
            row.appendChild(txt);

            if (av.decision) {
              const link = el('button', 'db-link-btn', 'Ver la decisión →');
              link.type = 'button';
              link.addEventListener('click', () => {
                this.state.activeTab = 'pendientes';
                this.state.filterMode = 'todas';
                this.state.selectedDecisionId = av.decision;
                this.render();
              });
              row.appendChild(link);
            }
            list.appendChild(row);
          });
          body.appendChild(list);
        }
      } else {
        if (!visHist.length) {
          body.appendChild(el('div', 'db-empty-card', 'Todavía no hay decisiones respondidas aquí.'));
        } else {
          const list = el('div', 'db-list');
          visHist.forEach((item) => {
            const identity = resolveAgentIdentity(item.origen?.agente, item.origen?.piso);
            const row = el('article', 'db-list-row');
            row.style.cursor = 'default';

            const top = el('div', 'db-row-foot');
            const idWrap = el('div', 'db-row-head');
            idWrap.appendChild(this.makeAvatarNode(identity, true));
            const who = el('div');
            who.appendChild(el('div', 'db-row-who-name', identity.name));
            who.appendChild(el('div', 'db-row-who-sub', this.makeWhoSubtitle(identity)));
            idWrap.appendChild(who);
            top.appendChild(idWrap);

            const hr = el(
              'span',
              'db-time-rel',
              formatRelativeTime(item.respuesta?.respondida || item.creada, this.state.referenceNowMs)
            );
            hr.title = formatClock(item.respuesta?.respondida || item.creada);
            top.appendChild(hr);
            row.appendChild(top);

            row.appendChild(el('div', 'db-row-title', item.titulo));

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
    }

    // Interruptor diminuto «Modo desarrollador» al final de la hoja
    const devRow = el('div', 'db-dev-footer-row');
    const devBtn = el('button', 'db-dev-switch');
    devBtn.type = 'button';
    devBtn.setAttribute('role', 'switch');
    devBtn.setAttribute('aria-checked', String(this.state.devMode));
    devBtn.appendChild(el('span', 'db-dev-knob'));
    devBtn.appendChild(el('span', '', 'Modo desarrollador'));
    devBtn.addEventListener('click', () => {
      this.state.devMode = !this.state.devMode;
      this.render();
    });
    devRow.appendChild(devBtn);
    body.appendChild(devRow);

    if (this.state.devMode) {
      const devBox = el('div', 'db-dev-drawer');
      devBox.appendChild(el('div', 'db-block-kicker', 'Modo desarrollador · Estados de prueba'));

      const stateRow = el('div', 'db-row-tags');
      [
        { id: 'pendientes', label: 'Con pendientes' },
        { id: 'cargando', label: 'Cargando' },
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
          sb.style.borderColor = 'var(--db-accent)';
          sb.style.color = 'var(--db-accent)';
          sb.style.background = 'var(--db-accent-soft)';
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

      const openDecForPayload = this.getOpenDecision();
      const payload = openDecForPayload
        ? this.buildPayload(openDecForPayload)
        : this.state.lastPayload || {
            decision: 'dec-0007',
            opciones: ['tokens-y-procesos'],
            texto: null,
            desde: 'oficina',
            piso: this.state.scopeDeptId || 'ai-engineering',
            respondida: new Date().toISOString()
          };
      const pre = el('pre', 'db-dev-pre', JSON.stringify(payload, null, 2));
      devBox.appendChild(pre);
      body.appendChild(devBox);
    }

    this.panelEl.appendChild(body);

    // 4. BARRA DE ACCIONES FIJA ABAJO
    const openDec =
      this.state.activeTab === 'pendientes' && !this.state.loading && this.state.testMode !== 'cargando'
        ? this.getOpenDecision()
        : null;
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

      const isSending = this.state.transientStatus === 'enviando' || this.state.testMode === 'enviando';
      const confirmBtn = el('button', 'db-btn-confirm', isSending ? 'Enviando…' : 'Confirmar');
      confirmBtn.id = 'db-btn-confirm';
      confirmBtn.type = 'button';
      confirmBtn.disabled = !this.isDraftValid(openDec);
      confirmBtn.addEventListener('click', () => this.confirmDecision(openDec));

      btnRow.appendChild(laterBtn);
      btnRow.appendChild(confirmBtn);
      foot.appendChild(btnRow);
      this.panelEl.appendChild(foot);
    }

    // 5. CAJA PARA ESCRIBIR AL LÍDER DEL PISO (#CFDFF2)
    const leader = getLeaderForFloor(this.state.scopeDeptId || 'ai-engineering');
    const leaderForm = el('form', 'db-leader-box');
    const targetRow = el('div', 'db-leader-target');
    targetRow.appendChild(this.makeAvatarNode(leader, true));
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

    requestAnimationFrame(() => this.syncScrollShadow());
  }
}
