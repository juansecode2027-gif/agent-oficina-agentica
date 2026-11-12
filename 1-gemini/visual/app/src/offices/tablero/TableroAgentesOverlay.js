/**
 * ============================================================================
 * CAPA FULLSCREEN · «TABLERO DE AGENTES DEVMINUS» (RÉPLICA FOX ADMIN DASHBOARD)
 * ============================================================================
 * Se abre desde la aplicación real (oficina AI Engineering o barra superior),
 * pausa el WebGL mientras está abierta y se alimenta en vivo de los feeds
 * (`/__panel-agentes/real.json` y `/__panel-agentes/loop.json`) más el catálogo
 * completo de los 8 departamentos.
 */

import { TABLERO_TOPICS, TABLERO_SHARED, BASELINE_DEPARTMENTS, loadTableroData } from './tablero_data.js';
import {
  buildStepsLineSvg,
  buildComboChartSvg,
  buildLoopsRingsSvg,
  buildModelsDonutSvg
} from './tablero_charts.js';
import { injectTableroStylesOnce } from './tablero_styles.js';
import { PanelesProyectoRepository } from '../datasource/PanelesProyectoDataSource.js';
import { FABRICA_TABS, REPO_TABS, renderProyectoStage } from './proyecto_views.js';
import { DecisionesBandejaWidget } from './DecisionesBandejaWidget.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initialsOf(name) {
  const parts = String(name)
    .replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9 ]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => !['de', 'y', 'en', 'la', 'el', 'del'].includes(w.toLowerCase()));
  if (!parts.length) return 'AG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export class TableroAgentesOverlay {
  constructor(options = {}) {
    this.onOpenStateChange = options.onOpenStateChange || null;
    this.onOpenAgentSheet = options.onOpenAgentSheet || null;
    this.proyectoRepository = options.proyectoRepository || new PanelesProyectoRepository();
    this.proyectoResult = null;
    this.isOpen = false;
    this.rootEl = null;
    this.bandejaWidget = null;

    this.departments = structuredClone(BASELINE_DEPARTMENTS);
    this.deptById = new Map(this.departments.map((d) => [d.id, d]));
    this.liveFeedConnected = false;
    this.liveRunsCount = 0;

    this.state = {
      mode: 'office',
      deptId: 'ai-engineering',
      topicId: 'resumen',
      selectedAgentIdx: 0,
      summaryDetailIdx: null,
      chartLeftMode: 'orden',
      chartRightMode: 'combo',
      searchQuery: '',
      foldOthers: false,
      proyectoRoute: { view: 'portada', tab: 'resumen', repoId: null },
      proyectoHarnessOpen: { loops: true, proceso: false, permisos: false }
    };

    injectTableroStylesOnce();
    this.bindGlobalEvents();
  }

  bindGlobalEvents() {
    this._onKeyDown = (ev) => {
      if (!this.isOpen) return;
      if (window.__panelAgentesModal?.isOpen) return;

      const isTypingTarget = ev.target && ['INPUT', 'TEXTAREA'].includes(ev.target.tagName);
      if (ev.key === 'Escape') {
        if (isTypingTarget && !ev.target.closest('#db-bandeja-panel')) return;
        ev.preventDefault();
        ev.stopPropagation();
        if (this.rootEl?.querySelector('#tb-sidebar')?.classList.contains('open')) {
          this.closeMobileMenu();
        } else if (this.bandejaWidget?.handleEscape()) {
          return;
        } else if (this.state.mode === 'proyecto') {
          const r = this.state.proyectoRoute;
          if (r.view === 'repo' && r.tab !== 'resumen') {
            this.navigateProyecto('repo', r.repoId, 'resumen');
          } else if (r.view === 'repo') {
            this.navigateProyecto('repos');
          } else if (r.view === 'repos') {
            this.navigateProyecto('portada');
          } else if (r.view === 'fabrica' && r.tab !== 'resumen') {
            this.navigateProyecto('fabrica', 'resumen');
          } else if (r.view === 'fabrica') {
            this.navigateProyecto('portada');
          } else {
            this.close();
          }
        } else {
          this.close();
        }
        return;
      }

      if (this.bandejaWidget?.handleKeyDown(ev)) return;
      if (isTypingTarget) return;

      if (this.state.mode === 'proyecto') {
        const r = this.state.proyectoRoute;
        if (r.view === 'fabrica') {
          const tabIds = ['resumen', ...FABRICA_TABS.map((t) => t.id)];
          const idx = tabIds.indexOf(r.tab);
          if (ev.key === 'ArrowRight' && idx < tabIds.length - 1) {
            ev.preventDefault();
            this.navigateProyecto('fabrica', tabIds[idx + 1]);
          } else if (ev.key === 'ArrowLeft' && idx > 0) {
            ev.preventDefault();
            this.navigateProyecto('fabrica', tabIds[idx - 1]);
          }
        } else if (r.view === 'repo') {
          const tabIds = ['resumen', ...REPO_TABS.map((t) => t.id)];
          const idx = tabIds.indexOf(r.tab);
          if (ev.key === 'ArrowRight' && idx < tabIds.length - 1) {
            ev.preventDefault();
            this.navigateProyecto('repo', r.repoId, tabIds[idx + 1]);
          } else if (ev.key === 'ArrowLeft' && idx > 0) {
            ev.preventDefault();
            this.navigateProyecto('repo', r.repoId, tabIds[idx - 1]);
          }
        }
        return;
      }

      if (this.state.mode === 'dept') {
        const d = this.deptById.get(this.state.deptId);
        if (!d || d.empty) return;
        const idx = TABLERO_TOPICS.findIndex((t) => t.id === this.state.topicId);
        if (ev.key === 'ArrowRight' && idx < TABLERO_TOPICS.length - 1) {
          ev.preventDefault();
          this.navigate('dept', d.id, TABLERO_TOPICS[idx + 1].id);
        } else if (ev.key === 'ArrowLeft' && idx > 0) {
          ev.preventDefault();
          this.navigate('dept', d.id, TABLERO_TOPICS[idx - 1].id);
        }
      }
    };

    this._onHashChange = () => {
      if (!this.isOpen) return;
      this.parseHash();
      this.render();
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('hashchange', this._onHashChange);
  }

  ensureShellDom() {
    if (this.rootEl) return this.rootEl;

    const el = document.createElement('div');
    el.id = 'tablero-agentes-overlay';
    el.className = 'tb-overlay hidden';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Tablero de agentes DevMinus');
    el.innerHTML = `
      <div class="tb-backdrop" id="tb-backdrop"></div>
      <div class="tb-shell">
        <aside class="tb-sidebar" id="tb-sidebar" aria-label="Navegación de departamentos DevMinus">
          <div class="tb-sidebar-profile">
            <div class="tb-profile-avatar" aria-hidden="true">DM</div>
            <div>
              <div class="tb-profile-name">DevMinus</div>
              <div class="tb-profile-status"><span class="tb-online-dot"></span>Online</div>
            </div>
          </div>

          <div class="tb-search-wrap">
            <div class="tb-search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input type="search" id="tb-search-input" class="tb-search-input" placeholder="Buscar piso..." aria-label="Buscar departamento" />
            </div>
          </div>

          <nav class="tb-sidebar-nav" aria-label="Menú principal">
            <button type="button" class="tb-proyecto-nav-btn" id="tb-btn-proyecto">
              <span>Proyecto · Dos puertas</span>
              <span aria-hidden="true">›</span>
            </button>
            <button type="button" class="tb-nav-btn" id="tb-btn-overview">
              <span class="tb-nav-left">
                <svg class="tb-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                </svg>
                <span class="tb-nav-label">Toda la oficina</span>
              </span>
              <span class="tb-nav-chevron" aria-hidden="true">›</span>
            </button>

            <div class="tb-sidebar-lbl">
              <span id="tb-pisos-lbl">Pisos · 8</span>
              <button type="button" class="tb-unfold-btn" id="tb-btn-unfold" hidden>Ver todos</button>
            </div>

            <div class="tb-binder-list" id="tb-binder-list"></div>
          </nav>

          <div class="tb-sidebar-footer" id="tb-sidebar-footer">DevMinus · Panel de agentes © 2026</div>
        </aside>

        <main class="tb-main" id="tb-main">
          <div class="tb-topbar-mobile">
            <button type="button" class="tb-menu-btn" id="tb-open-menu" aria-controls="tb-sidebar" aria-expanded="false">
              ☰ Menú DevMinus
            </button>
            <span class="tb-dept-pill"><span class="tb-online-dot"></span>Online</span>
          </div>

          <div class="tb-breadcrumb" id="tb-breadcrumb"></div>
          <section class="tb-stage" id="tb-stage" aria-live="polite"></section>
          <footer class="tb-pager-footer" id="tb-pager-footer"></footer>

          <aside class="tb-right-dock" id="tb-right-dock" aria-label="Atajos rápidos del piso" hidden>
            <button type="button" class="tb-dock-btn cyan" data-tb-dock-topic="resumen" title="Ir a Resumen" aria-label="Resumen">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>
            </button>
            <button type="button" class="tb-dock-btn red" data-tb-dock-topic="loops" title="Ir a Loops" aria-label="Loops">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>
            </button>
            <button type="button" class="tb-dock-btn amber" data-tb-dock-topic="proceso" title="Ir a Proceso" aria-label="Proceso">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            </button>
          </aside>
        </main>
      </div>
    `;

    document.body.appendChild(el);
    this.rootEl = el;
    this.bandejaWidget = new DecisionesBandejaWidget(el);
    this.bandejaWidget.mount();
    window.__bandejaWidget = this.bandejaWidget;

    el.querySelector('#tb-btn-proyecto')?.addEventListener('click', () => this.navigateProyecto('portada'));
    el.querySelector('#tb-btn-overview').addEventListener('click', () => this.navigate('office'));
    el.querySelector('#tb-btn-unfold').addEventListener('click', () => {
      this.state.foldOthers = false;
      this.renderSidebar();
    });
    el.querySelector('#tb-search-input').addEventListener('input', (ev) => {
      this.state.searchQuery = ev.target.value || '';
      this.renderSidebar();
    });
    el.querySelectorAll('[data-tb-dock-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = this.deptById.get(this.state.deptId) || this.departments[0];
        if (!d.empty) this.navigate('dept', d.id, btn.getAttribute('data-tb-dock-topic'));
      });
    });
    el.querySelector('#tb-open-menu').addEventListener('click', () => {
      el.querySelector('#tb-sidebar').classList.add('open');
      el.querySelector('#tb-backdrop').classList.add('open');
      el.querySelector('#tb-open-menu').setAttribute('aria-expanded', 'true');
    });
    el.querySelector('#tb-backdrop').addEventListener('click', () => this.closeMobileMenu());

    return el;
  }

  closeMobileMenu() {
    if (!this.rootEl) return;
    this.rootEl.querySelector('#tb-sidebar')?.classList.remove('open');
    this.rootEl.querySelector('#tb-backdrop')?.classList.remove('open');
    this.rootEl.querySelector('#tb-open-menu')?.setAttribute('aria-expanded', 'false');
  }

  async open(initialHash = '') {
    const root = this.ensureShellDom();
    this.isOpen = true;
    root.classList.remove('hidden');

    if (typeof this.onOpenStateChange === 'function') {
      this.onOpenStateChange(true);
    }

    const [loaded, proyectoLoaded] = await Promise.all([
      loadTableroData(),
      this.proyectoRepository.load(),
      this.bandejaWidget ? this.bandejaWidget.refreshData() : Promise.resolve(null)
    ]);
    this.departments = loaded.departments;
    this.deptById = new Map(this.departments.map((d) => [d.id, d]));
    this.liveFeedConnected = loaded.liveFeedConnected;
    this.liveRunsCount = loaded.liveRunsCount;
    this.proyectoResult = proyectoLoaded;

    if (initialHash) {
      window.location.hash = initialHash;
    } else if (!window.location.hash) {
      window.location.hash = '#proyecto';
    }

    this.parseHash();
    this.render();
    root.scrollTop = 0;
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.closeMobileMenu();

    if (this.rootEl) {
      this.rootEl.classList.add('hidden');
    }

    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    if (typeof this.onOpenStateChange === 'function') {
      this.onOpenStateChange(false);
    }
  }

  hasKnownHash(rawHash = window.location.hash) {
    const raw = String(rawHash || '').replace(/^#/, '').trim();
    if (!raw) return false;
    if (raw === 'toda-la-oficina' || raw === 'proyecto' || raw.startsWith('proyecto/')) return true;
    const [deptSlug] = raw.split('/');
    return this.deptById.has(deptSlug);
  }

  parseHash() {
    const raw = window.location.hash.replace(/^#/, '').trim();
    if (raw === 'proyecto' || raw.startsWith('proyecto/')) {
      this.state.mode = 'proyecto';
      this.state.foldOthers = false;
      this.state.summaryDetailIdx = null;
      const parts = raw.split('/').filter(Boolean);

      if (parts.length === 1) {
        this.state.proyectoRoute = { view: 'portada', tab: 'resumen', repoId: null };
        return;
      }

      if (parts[1] === 'fabrica') {
        const sub = parts[2] || 'resumen';
        const valid = sub === 'resumen' || FABRICA_TABS.some((t) => t.id === sub);
        this.state.proyectoRoute = {
          view: 'fabrica',
          tab: valid ? sub : 'resumen',
          repoId: null
        };
        return;
      }

      if (parts[1] === 'repos') {
        if (!parts[2]) {
          this.state.proyectoRoute = { view: 'repos', tab: 'resumen', repoId: null };
          return;
        }
        const repoId = decodeURIComponent(parts[2]);
        const sub = parts[3] || 'resumen';
        const valid = sub === 'resumen' || REPO_TABS.some((t) => t.id === sub);
        this.state.proyectoRoute = {
          view: 'repo',
          tab: valid ? sub : 'resumen',
          repoId
        };
        return;
      }

      this.state.proyectoRoute = { view: 'portada', tab: 'resumen', repoId: null };
      return;
    }

    if (!raw || raw === 'toda-la-oficina') {
      this.state.mode = 'office';
      this.state.foldOthers = false;
      this.state.summaryDetailIdx = null;
      return;
    }

    const [deptSlug, topicSlug] = raw.split('/');
    const dept = this.deptById.get(deptSlug);
    if (!dept) {
      this.state.mode = 'office';
      this.state.foldOthers = false;
      this.state.summaryDetailIdx = null;
      return;
    }

    this.state.mode = 'dept';
    this.state.deptId = dept.id;
    this.state.foldOthers = true;
    this.state.selectedAgentIdx = 0;
    this.state.summaryDetailIdx = null;
    this.state.topicId = dept.empty
      ? 'resumen'
      : TABLERO_TOPICS.some((t) => t.id === topicSlug)
        ? topicSlug
        : 'resumen';
  }

  navigateProyecto(view, arg1, arg2) {
    let targetHash = '#proyecto';
    if (view === 'fabrica') {
      targetHash = arg1 && arg1 !== 'resumen' ? `#proyecto/fabrica/${arg1}` : '#proyecto/fabrica';
    } else if (view === 'repos') {
      targetHash = '#proyecto/repos';
    } else if (view === 'repo' && arg1) {
      const slug = encodeURIComponent(arg1);
      targetHash = arg2 && arg2 !== 'resumen' ? `#proyecto/repos/${slug}/${arg2}` : `#proyecto/repos/${slug}`;
    }

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      this.parseHash();
      this.render();
    }
    this.closeMobileMenu();
    if (this.rootEl) this.rootEl.scrollTop = 0;
  }

  navigate(mode, deptId, topicId) {
    const targetHash =
      mode === 'office'
        ? '#toda-la-oficina'
        : this.deptById.get(deptId)?.empty
          ? `#${deptId}`
          : `#${deptId}/${topicId || 'resumen'}`;

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      this.parseHash();
      this.render();
    }
    this.closeMobileMenu();
    if (this.rootEl) this.rootEl.scrollTop = 0;
  }

  agentStatusChip(dept, ag) {
    if (Array.isArray(ag.loops)) {
      if (ag.loops.every((x) => x === 'no aplica')) return { cls: 'no-aplica', label: 'No aplica' };
      if (ag.loops[0] === 'diseñado' && !ag.loops.includes('pendiente')) return { cls: 'disenado', label: 'Diseñado' };
      if (ag.loops.includes('pendiente')) return { cls: 'pendiente', label: 'Pendiente' };
      return { cls: 'disenado', label: 'Diseñado' };
    }
    return dept.progress.loops
      ? { cls: 'disenado', label: 'Diseñado' }
      : { cls: 'pendiente', label: 'Pendiente' };
  }

  renderSidebar() {
    const root = this.rootEl;
    if (!root) return;

    root.querySelector('#tb-btn-proyecto')?.setAttribute('aria-current', this.state.mode === 'proyecto' ? 'page' : 'false');
    root.querySelector('#tb-btn-overview').setAttribute('aria-current', this.state.mode === 'office' ? 'page' : 'false');
    root.querySelector('#tb-btn-unfold').hidden = !(this.state.mode === 'dept' && this.state.foldOthers);
    root.querySelector('#tb-pisos-lbl').textContent = `Pisos · ${this.departments.length}`;

    const q = this.state.searchQuery.trim().toLowerCase();
    const filtered = q
      ? this.departments.filter((d) => d.name.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q))
      : this.departments;

    const listEl = root.querySelector('#tb-binder-list');
    if (!filtered.length) {
      listEl.innerHTML = `<div style="padding:10px 12px;font-size:11.5px;color:var(--tb-text-dim);">Sin coincidencias para «${esc(this.state.searchQuery)}»</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((d) => {
        const isOpen = this.state.mode === 'dept' && this.state.deptId === d.id;
        const isFolded = this.state.mode === 'dept' && this.state.foldOthers && !isOpen;
        const subHtml =
          isOpen && !d.empty
            ? `<div class="tb-binder-sub" role="group" aria-label="Temas de ${esc(d.name)}">
                ${TABLERO_TOPICS.map(
                  (t) => `
                  <button
                    type="button"
                    class="tb-sub-topic-btn"
                    data-tb-nav-dept="${d.id}"
                    data-tb-nav-topic="${t.id}"
                    aria-current="${this.state.topicId === t.id ? 'page' : 'false'}"
                  >
                    <span class="tb-sub-dot"></span>
                    <span>${t.label}</span>
                  </button>`
                ).join('')}
              </div>`
            : '';

        return `
          <div class="tb-binder ${isOpen ? 'is-open' : ''} ${isFolded ? 'is-folded' : ''} ${d.empty ? 'is-empty' : ''}" style="--tb-dept-color:${d.color};">
            <button
              type="button"
              class="tb-nav-btn"
              data-tb-select-dept="${d.id}"
              aria-expanded="${isOpen ? 'true' : 'false'}"
            >
              <span class="tb-nav-left">
                <svg class="tb-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg>
                <span class="tb-dept-dot"></span>
                <span class="tb-nav-label">${esc(d.name)}</span>
              </span>
              <span class="tb-nav-chevron" aria-hidden="true">›</span>
            </button>
            ${subHtml}
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-tb-select-dept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-tb-select-dept');
        this.navigate('dept', id, this.state.deptId === id ? this.state.topicId : 'resumen');
      });
    });

    listEl.querySelectorAll('[data-tb-nav-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.navigate('dept', btn.getAttribute('data-tb-nav-dept'), btn.getAttribute('data-tb-nav-topic'));
      });
    });
  }

  renderOfficeOverview() {
    const totalAgents = this.departments.reduce((sum, d) => sum + d.agents.length, 0);
    const r = TABLERO_SHARED.rag;
    const tr = TABLERO_SHARED.traces;
    const ts = TABLERO_SHARED.tests;
    const rp = TABLERO_SHARED.repos;

    return `
      <div class="tb-title-row">
        <div>
          <h1 class="tb-h1">Toda la oficina</h1>
          <p class="tb-subtitle">Panorama de los ${this.departments.length} departamentos e infraestructura real de DevMinus.</p>
        </div>
        <span class="tb-dept-pill"><span class="tb-online-dot"></span>${this.liveFeedConnected ? 'Feed real activo · ' : ''}6 pisos activos · 2 sin poblar</span>
      </div>

      <div class="tb-kpi-4">
        <div class="tb-kpi-solid red">
          <div>
            <div class="tb-kpi-num tb-tabular">${totalAgents}</div>
            <div class="tb-kpi-lbl">Agentes totales</div>
            <div class="tb-kpi-sub">6 pisos activos · 2 vacíos</div>
          </div>
          <svg class="tb-kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>
        <div class="tb-kpi-solid amber">
          <div>
            <div class="tb-kpi-num tb-tabular">${r.hitRate}</div>
            <div class="tb-kpi-lbl">Memoria y RAG</div>
            <div class="tb-kpi-sub">meta ${r.hitGoal} · ahorro ${r.savings}</div>
          </div>
          <svg class="tb-kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
        </div>
        <div class="tb-kpi-solid sky">
          <div>
            <div class="tb-kpi-num tb-tabular">${this.liveRunsCount}</div>
            <div class="tb-kpi-lbl">Trazas reales</div>
            <div class="tb-kpi-sub">${tr.status}</div>
          </div>
          <svg class="tb-kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
        </div>
        <div class="tb-kpi-solid violet">
          <div>
            <div class="tb-kpi-num tb-tabular">0</div>
            <div class="tb-kpi-lbl">Repositorios</div>
            <div class="tb-kpi-sub">${rp.label}</div>
          </div>
          <svg class="tb-kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
        </div>
      </div>

      <div class="tb-panel" style="margin-bottom:16px;">
        <div class="tb-panel-head">
          <h2 class="tb-panel-title">Los ${this.departments.length} departamentos · agentes y avance</h2>
          <span class="tb-chip no-aplica">${this.liveRunsCount} corridas reales</span>
        </div>
        <div class="tb-table-wrap">
          <table class="tb-table">
            <thead>
              <tr>
                <th>Departamento</th>
                <th>Capacidad</th>
                <th>Agentes / Pasos</th>
                <th>Etapas listas</th>
                <th style="text-align:right;">Abrir</th>
              </tr>
            </thead>
            <tbody>
              ${this.departments
                .map((d) => {
                  const done = [d.progress.fichas, d.progress.proceso, d.progress.permisos, d.progress.loops].filter(Boolean).length;
                  const pct = Math.round((d.agents.length / 13) * 100);
                  return `
                    <tr>
                      <td>
                        <div class="tb-row-agent-cell">
                          <span class="tb-sq-icon" style="background:${d.color};">${d.folio}</span>
                          <div>
                            <span class="tb-row-agent-name">${esc(d.name)}</span>
                            <span class="tb-row-agent-sub">${esc(d.summary)}</span>
                          </div>
                        </div>
                      </td>
                      <td style="min-width:140px;">
                        <div style="height:6px;background:var(--tb-bg-app);border:1px solid var(--tb-border);border-radius:3px;overflow:hidden;">
                          <div style="height:100%;width:${pct}%;background:${d.color};"></div>
                        </div>
                      </td>
                      <td class="tb-tabular" style="color:var(--tb-text-main);">${d.empty ? 'sin agentes todavía' : `${d.agents.length} ag. · ${d.stepsCount} pasos`}</td>
                      <td>
                        <span class="tb-chip ${done === 4 ? 'disenado' : done > 0 ? 'pendiente' : 'no-aplica'}">
                          ${done} de 4 etapas
                        </span>
                      </td>
                      <td style="text-align:right;">
                        <button type="button" class="tb-sq-arrow" data-tb-jump-dept="${d.id}" aria-label="Abrir ${esc(d.name)}">›</button>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="tb-cols-2">
        <div class="tb-panel">
          <div class="tb-panel-head">
            <h2 class="tb-panel-title">Memoria y RAG</h2>
            <span class="tb-chip disenado">${r.chunks} trozos</span>
          </div>
          <div class="tb-panel-body" style="display:grid;gap:10px;font-size:12.5px;">
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--tb-border);padding-bottom:7px;"><span style="color:var(--tb-text-muted);">Hit rate (meta ${r.hitGoal})</span><strong class="tb-tabular">${r.hitRate}</strong></div>
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--tb-border);padding-bottom:7px;"><span style="color:var(--tb-text-muted);">Ahorro de tokens</span><strong class="tb-tabular">${r.savings}</strong></div>
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--tb-border);padding-bottom:7px;"><span style="color:var(--tb-text-muted);">Trozos / documentos</span><strong class="tb-tabular">${r.chunks} de ${r.docs}</strong></div>
            <div style="display:flex;justify-content:space-between;"><span style="color:var(--tb-text-muted);">Latencia p50</span><strong class="tb-tabular">${r.p50}</strong></div>
          </div>
        </div>
        <div class="tb-panel">
          <div class="tb-panel-head">
            <h2 class="tb-panel-title">Pruebas y trazas</h2>
            <span class="tb-chip pendiente">${ts.realAgents}</span>
          </div>
          <div class="tb-panel-body" style="display:grid;gap:10px;font-size:12.5px;">
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--tb-border);padding-bottom:7px;"><span style="color:var(--tb-text-muted);">Motor</span><strong class="tb-tabular">${ts.motor}</strong></div>
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--tb-border);padding-bottom:7px;"><span style="color:var(--tb-text-muted);">Monitores</span><strong class="tb-tabular">${ts.monitors}</strong></div>
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--tb-border);padding-bottom:7px;"><span style="color:var(--tb-text-muted);">RAG</span><strong class="tb-tabular">${ts.ragBase} + ${ts.ragQuestions} preguntas</strong></div>
            <div style="display:flex;justify-content:space-between;"><span style="color:var(--tb-text-muted);">Agentes reales</span><strong>${ts.realAgents}</strong></div>
          </div>
        </div>
      </div>
    `;
  }

  renderSummaryPage(d) {
    const p = d.progress;
    const doneCount = [p.fichas, p.proceso, p.permisos, p.loops].filter(Boolean).length;
    const detailIdx = this.state.summaryDetailIdx !== null ? Math.min(this.state.summaryDetailIdx, d.agents.length - 1) : null;
    const sel = detailIdx !== null ? d.agents[detailIdx] : null;

    return `
      <div class="tb-title-row">
        <div>
          <h1 class="tb-h1"><span class="tb-dept-dot" style="width:10px;height:10px;"></span>${esc(d.name)}</h1>
          <p class="tb-subtitle">${esc(d.summary)}</p>
        </div>
        <span class="tb-dept-pill">Expediente ${d.folio} · Resumen${d.liveConnected ? ' · Feed vivo' : ''}</span>
      </div>

      <!-- 1. FILA SUPERIOR DE 4 TARJETAS SÓLIDAS -->
      <div class="tb-kpi-4">
        <div class="tb-kpi-solid red">
          <div>
            <div class="tb-kpi-num tb-tabular">${d.agents.length}</div>
            <div class="tb-kpi-lbl">Agentes</div>
            <div class="tb-kpi-sub">fichas en este piso</div>
          </div>
          <svg class="tb-kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>

        <div class="tb-kpi-solid amber">
          <div>
            <div class="tb-kpi-num tb-tabular">${d.stepsCount}</div>
            <div class="tb-kpi-lbl">Pasos</div>
            <div class="tb-kpi-sub">${d.lanes.length > 1 ? 'en 2 carriles' : 'en el proceso'}</div>
          </div>
          <svg class="tb-kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
        </div>

        <div class="tb-kpi-solid sky">
          <div>
            <div class="tb-kpi-num tb-tabular">${d.opus} / ${d.sonnet}</div>
            <div class="tb-kpi-lbl">Opus / Sonnet</div>
            <div class="tb-kpi-sub">modelos asignados</div>
          </div>
          <svg class="tb-kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>
        </div>

        <div class="tb-kpi-solid violet">
          <div>
            <div class="tb-kpi-num tb-tabular">${d.jobCap}</div>
            <div class="tb-kpi-lbl">Tope por trabajo</div>
            <div class="tb-kpi-sub">tokens · 40.000/llamada</div>
          </div>
          <svg class="tb-kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
      </div>

      <!-- 2. DOS PANELES DE GRÁFICOS LADO A LADO -->
      <div class="tb-charts-2">
        <div class="tb-panel">
          <div class="tb-panel-head">
            <h2 class="tb-panel-title">Pasos por agente</h2>
            <div class="tb-ctrl-row">
              <button type="button" class="tb-ctrl-pill ${this.state.chartLeftMode === 'orden' ? 'active' : ''}" data-tb-left-mode="orden">Orden proceso</button>
              <button type="button" class="tb-ctrl-pill ${this.state.chartLeftMode === 'mayor' ? 'active' : ''}" data-tb-left-mode="mayor">Mayor carga</button>
            </div>
          </div>
          <div class="tb-panel-body">
            <div class="tb-chart-legend">
              <span class="tb-leg-item"><span class="tb-leg-swatch" style="background:#42A9F2;"></span>Pasos asignados en el grafo</span>
            </div>
            ${buildStepsLineSvg(d, this.state.chartLeftMode, esc)}
          </div>
        </div>

        <div class="tb-panel">
          <div class="tb-panel-head">
            <h2 class="tb-panel-title">Agentes por rol y Pasos por rol</h2>
            <div class="tb-ctrl-row">
              <button type="button" class="tb-ctrl-pill ${this.state.chartRightMode === 'combo' ? 'active' : ''}" data-tb-right-mode="combo">Barras + Áreas</button>
              <button type="button" class="tb-ctrl-pill ${this.state.chartRightMode === 'areas' ? 'active' : ''}" data-tb-right-mode="areas">Solo áreas</button>
            </div>
          </div>
          <div class="tb-panel-body">
            <div class="tb-chart-legend">
              <span class="tb-leg-item"><span class="tb-leg-swatch" style="background:#42A9F2;"></span>Agentes por rol</span>
              <span class="tb-leg-item"><span class="tb-leg-swatch" style="background:#FFB020;"></span>Pasos por rol</span>
              <span class="tb-leg-item"><span class="tb-leg-swatch" style="background:#E03A5C;"></span>Opus / Revisión</span>
            </div>
            ${buildComboChartSvg(d, this.state.chartRightMode, esc)}
          </div>
        </div>
      </div>

      <!-- 3. FILA INFERIOR EN TRES COLUMNAS -->
      <div class="tb-bottom-3">
        <div class="tb-stack-col">
          <div class="tb-cream-card">
            <div class="tb-cream-head">
              <span class="tb-cream-kicker">Avance</span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#EA8C15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="18" y1="20" x2="18" y2="10"></line>
                <line x1="12" y1="20" x2="12" y2="4"></line>
                <line x1="6" y1="20" x2="6" y2="14"></line>
              </svg>
            </div>
            <div class="tb-cream-val tb-tabular">${doneCount} de 4 etapas</div>
            <div class="tb-cream-sub">Fichas · Proceso · Permisos · Loops</div>
            <div class="tb-cream-bars">
              <span class="tb-cream-bar-cell ${p.fichas ? 'on' : ''}"></span>
              <span class="tb-cream-bar-cell ${p.proceso ? 'on' : ''}"></span>
              <span class="tb-cream-bar-cell ${p.permisos ? 'on' : ''}"></span>
              <span class="tb-cream-bar-cell ${p.loops ? 'on' : ''}"></span>
            </div>
          </div>

          <div class="tb-dark-exec-card">
            <div class="tb-exec-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
            </div>
            <div>
              <div style="font-size:13px;font-weight:500;color:var(--tb-text-main);">Ejecutor real: pendiente</div>
              <div style="font-size:11.5px;color:var(--tb-text-muted);margin-top:3px;">${this.liveRunsCount} corridas reales · Trazas encendidas</div>
            </div>
          </div>
        </div>

        <div class="tb-panel">
          <div class="tb-panel-head">
            <h2 class="tb-panel-title">Agentes del piso</h2>
            <span class="tb-chip sonnet">${d.agents.length} fichas</span>
          </div>
          <div class="tb-table-wrap">
            <table class="tb-table">
              <thead>
                <tr>
                  <th>Agente</th>
                  <th>Función</th>
                  <th>Estado loops</th>
                  <th style="text-align:right;">Detalle</th>
                </tr>
              </thead>
              <tbody>
                ${d.agents
                  .map((ag, idx) => {
                    const chip = this.agentStatusChip(d, ag);
                    const isSel = detailIdx === idx;
                    return `
                      <tr>
                        <td>
                          <div class="tb-row-agent-cell">
                            <span class="tb-sq-icon" style="background:${d.color};">${initialsOf(ag.name)}</span>
                            <div>
                              <span class="tb-row-agent-name">${esc(ag.name)}</span>
                              <span class="tb-row-agent-sub">${esc(ag.model.toUpperCase())} · ${esc(ag.steps)}</span>
                            </div>
                          </div>
                        </td>
                        <td style="color:var(--tb-text-muted);">${esc(ag.group)}</td>
                        <td><span class="tb-chip ${chip.cls}">${chip.label}</span></td>
                        <td style="text-align:right;">
                          <button type="button" class="tb-sq-arrow ${isSel ? 'active' : ''}" data-tb-summary-detail="${idx}" aria-label="Ver detalle de ${esc(ag.name)}">›</button>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="tb-stack-col">
          <div class="tb-violet-card">
            <div>
              <h2 style="margin:0;font-size:16px;font-weight:600;color:#FFFFFF;">Recorre el flujo</h2>
              <p style="margin:6px 0 0;font-size:12px;line-height:1.48;color:rgba(255,255,255,0.88);">${d.stepsCount} pasos en orden real, ${d.lanes.length > 1 ? 'en 2 carriles,' : 'con paralelos,'} revisiones y puertas de Juanse.</p>
            </div>
            <button type="button" class="tb-btn-white" data-tb-jump-topic="proceso">Ver el proceso</button>
            <svg viewBox="0 0 200 72" width="100%" style="display:block;margin-top:4px;" aria-hidden="true">
              <rect x="6" y="20" width="44" height="28" rx="4" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.65)" stroke-width="1.2"/>
              <path d="M50 34H78M122 34H150" stroke="rgba(255,255,255,0.75)" stroke-width="1.5" stroke-dasharray="3 2"/>
              <rect x="78" y="14" width="44" height="40" rx="4" fill="rgba(255,255,255,0.24)" stroke="#FFFFFF" stroke-width="1.4"/>
              <circle cx="100" cy="34" r="6" fill="#FFFFFF"/>
              <rect x="150" y="20" width="44" height="28" rx="4" fill="rgba(255,176,32,0.35)" stroke="#FFB020" stroke-width="1.5"/>
            </svg>
          </div>

          <div class="tb-cyan-card">
            <div style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.88;font-weight:500;">Permisos y topes</div>
            <div style="font-size:15px;font-weight:600;margin-top:3px;">Permisos ${esc(d.permissionsStatus)}</div>
            <div style="font-size:11.5px;opacity:0.9;margin-top:2px;">Máx. 3 vueltas · Loops ${esc(d.loopsStatus)}</div>
          </div>
        </div>
      </div>

      ${
        sel
          ? `
          <div class="tb-detail-sheet" role="region" aria-label="Detalle de ${esc(sel.name)}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="tb-sq-icon" style="background:${d.color};width:36px;height:36px;">${initialsOf(sel.name)}</span>
                <div>
                  <div style="font-size:10.5px;color:var(--tb-sky);text-transform:uppercase;font-weight:600;">${esc(sel.group)}</div>
                  <h3 style="margin:0;font-size:15px;font-weight:600;">${esc(sel.name)}</h3>
                </div>
              </div>
              <span class="tb-chip ${sel.model}">${sel.model}</span>
            </div>
            <p style="margin:10px 0 0;font-size:13.5px;color:var(--tb-text-main);">${esc(sel.fn)}</p>
            <div class="tb-detail-meta">
              <div><div class="tb-meta-lbl">Pasos en el proceso</div><div>${esc(sel.steps)}</div></div>
              <div><div class="tb-meta-lbl">Quién lo revisa</div><div>${esc(sel.reviewers || 'Sin revisor declarado (rol revisor o puerta humana)')}</div></div>
              ${sel.tools !== undefined ? `<div><div class="tb-meta-lbl">Herramientas</div><div>${sel.tools} herramientas</div></div>` : ''}
            </div>
          </div>`
          : ''
      }
    `;
  }

  renderAgentsPage(d) {
    const leaders = d.agents.filter((a) => a.group === 'Coordina');
    const rest = d.agents.filter((a) => a.group !== 'Coordina');
    const order = ['Lee y revisa', 'Diseña', 'Escribe contenido', 'Construye', 'Produce', 'Prueba y mide', 'Publica'];
    const grouped = new Map();
    rest.forEach((a) => {
      if (!grouped.has(a.group)) grouped.set(a.group, []);
      grouped.get(a.group).push(a);
    });
    const sortedGroups = Array.from(grouped.keys()).sort((a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)));

    const selIdx = Math.min(this.state.selectedAgentIdx, Math.max(0, d.agents.length - 1));
    const sel = d.agents[selIdx];

    const cardHtml = (ag) => {
      const idx = d.agents.indexOf(ag);
      return `
        <button type="button" class="tb-agent-btn ${ag.group === 'Coordina' ? 'leader' : ''} ${idx === selIdx ? 'selected' : ''}" data-tb-agent-idx="${idx}" aria-pressed="${idx === selIdx ? 'true' : 'false'}">
          <span class="tb-sq-icon" style="background:${d.color};">${initialsOf(ag.name)}</span>
          <span style="min-width:0;flex:1;">
            <span style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="font-weight:500;font-size:13px;color:var(--tb-sky);">${esc(ag.name)}</strong>
              <span class="tb-chip ${ag.model}">${ag.model}</span>
            </span>
            <p class="tb-one-liner">${esc(ag.fn)}</p>
          </span>
        </button>
      `;
    };

    return `
      <div class="tb-title-row">
        <div>
          <h1 class="tb-h1">Organigrama de ${esc(d.name)}</h1>
          <p class="tb-subtitle">Agrupados por función real. Toca cualquier tarjeta para inspeccionar su detalle debajo.</p>
        </div>
        <span class="tb-dept-pill">${d.agents.length} agentes</span>
      </div>

      <div class="tb-org-leader">${leaders.map(cardHtml).join('')}</div>

      <div class="tb-org-cols">
        ${sortedGroups
          .map(
            (g) => `
            <div class="tb-org-col">
              <div class="tb-org-head"><span>${esc(g)}</span><span>${grouped.get(g).length}</span></div>
              ${grouped.get(g).map(cardHtml).join('')}
            </div>`
          )
          .join('')}
      </div>

      ${
        sel
          ? `
          <div class="tb-detail-sheet" role="region" aria-label="Detalle del agente">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="tb-sq-icon" style="background:${d.color};width:38px;height:38px;">${initialsOf(sel.name)}</span>
                <div>
                  <div style="font-size:10.5px;color:var(--tb-sky);text-transform:uppercase;font-weight:600;">${esc(sel.group)}</div>
                  <h2 style="margin:0;font-size:16px;font-weight:600;">${esc(sel.name)}</h2>
                </div>
              </div>
              <span class="tb-chip ${sel.model}">${sel.model}</span>
            </div>
            <p style="margin:10px 0 0;font-size:13.5px;line-height:1.55;color:var(--tb-text-main);">${esc(sel.fn)}</p>
            <div class="tb-detail-meta">
              <div><div class="tb-meta-lbl">Pasos en el proceso</div><div>${esc(sel.steps)}</div></div>
              <div><div class="tb-meta-lbl">Quién lo revisa</div><div>${esc(sel.reviewers || 'Sin revisor declarado (rol revisor o puerta humana)')}</div></div>
              ${sel.tools !== undefined ? `<div><div class="tb-meta-lbl">Herramientas</div><div>${sel.tools} herramientas</div></div>` : ''}
            </div>
          </div>`
          : ''
      }
    `;
  }

  renderStepBox(st) {
    const cls = [
      'tb-step-card',
      st.kind === 'revision' ? 'is-revision' : '',
      st.kind === 'juanse' ? 'is-juanse' : '',
      st.optional ? 'is-optional' : ''
    ].join(' ');
    const tags = [];
    if (st.kind === 'revision') tags.push({ txt: 'revisión', cls: 'pendiente' });
    if (st.kind === 'juanse') tags.push({ txt: 'aprobación de Juanse', cls: 'pendiente' });
    if (st.optional) tags.push({ txt: 'opcional', cls: 'no-aplica' });
    return `
      <div class="${cls}">
        <div style="font-size:10px;color:var(--tb-text-dim);font-weight:600;">PASO ${st.num}</div>
        <div style="font-size:13px;font-weight:500;color:var(--tb-text-main);margin:2px 0;">${esc(st.name)}</div>
        <div style="font-size:11.5px;color:var(--tb-text-muted);">${esc(st.actor)}</div>
        ${
          tags.length
            ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;">${tags.map((t) => `<span class="tb-chip ${t.cls}" style="font-size:9.5px;padding:1px 6px;">${t.txt}</span>`).join('')}</div>`
            : ''
        }
      </div>
    `;
  }

  renderProcessPage(d) {
    const lanesHtml = d.lanes
      .map((lane) => {
        const chunks = [];
        let i = 0;
        while (i < lane.steps.length) {
          const st = lane.steps[i];
          if (st.group) {
            const grpName = st.group;
            const grpSteps = [];
            while (i < lane.steps.length && lane.steps[i].group === grpName) {
              grpSteps.push(lane.steps[i]);
              i++;
            }
            chunks.push(`
              <div class="tb-parallel-box">
                <span class="tb-parallel-lbl">${esc(grpName)} · en paralelo</span>
                <div class="tb-parallel-items">${grpSteps.map((s) => this.renderStepBox(s)).join('')}</div>
              </div>
            `);
          } else {
            chunks.push(this.renderStepBox(st));
            i++;
          }
        }
        const joined = chunks.join('<span class="tb-arrow-link" aria-hidden="true">→</span>');
        return `
          <div class="tb-lane">
            <h2 class="tb-lane-heading">${esc(lane.title)}</h2>
            <div class="tb-flow-row">${joined}</div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="tb-title-row">
        <div>
          <h1 class="tb-h1">Flujo de ${esc(d.name)}</h1>
          <p class="tb-subtitle">Secuencia exacta de pasos, grupos en paralelo, revisiones y puertas de aprobación de Juanse.</p>
        </div>
        <span class="tb-dept-pill">${d.stepsCount} pasos totales</span>
      </div>

      <div class="tb-panel">
        <div class="tb-panel-body">
          <div class="tb-proc-legend">
            <span class="tb-leg-dot"><span class="tb-leg-sample"></span>Paso estándar</span>
            <span class="tb-leg-dot"><span class="tb-leg-sample rev"></span>Revisión</span>
            <span class="tb-leg-dot"><span class="tb-leg-sample juanse"></span>Aprobación de Juanse</span>
            <span class="tb-leg-dot"><span class="tb-leg-sample opt"></span>Opcional</span>
          </div>
          ${lanesHtml}
        </div>
      </div>
    `;
  }

  renderLoopsPage(d) {
    const declared = d.loopsStatus === 'declarados en las fichas';
    const rings = [
      { r: 42, title: 'Loop 1 · Agente', desc: 'Cada agente piensa, actúa, observa y verifica su propio trabajo antes de entregarlo.' },
      { r: 74, title: 'Loop 2 · Verificación', desc: 'Un revisor distinto o el evaluador contrasta con los criterios antes de aprobar.' },
      { r: 106, title: 'Loop 3 · Eventos', desc: 'Las trazas registran cada llamada, paso, duración y corrección sin ocultarlos.' },
      { r: 138, title: 'Loop 4 · Mejora', desc: 'Analiza las trazas históricas para proponer ajustes a prompts, reglas y arnés.' }
    ];

    const cls = (st) => (st === 'diseñado' ? 'disenado' : st === 'pendiente' ? 'pendiente' : 'no-aplica');

    return `
      <div class="tb-title-row">
        <div>
          <h1 class="tb-h1">Loops de ${esc(d.name)}</h1>
          <p class="tb-subtitle">${
            declared
              ? 'Loops declarados en las fichas del piso. Ninguno está construido todavía por falta de ejecutor real.'
              : 'Este piso todavía no declara sus loops en las fichas: los 4 aparecen pendientes.'
          }</p>
        </div>
        <span class="tb-chip ${declared ? 'disenado' : 'pendiente'}">${esc(d.loopsStatus)}</span>
      </div>

      <div class="tb-panel" style="margin-bottom:16px;">
        <div class="tb-panel-body tb-split-2 ${declared ? '' : 'is-dimmed'}">
          <div>${buildLoopsRingsSvg(rings)}</div>
          <div style="display:grid;gap:10px;">
            ${rings
              .map(
                (rk) => `
              <div style="background:var(--tb-bg-panel-alt);border:1px solid var(--tb-border);border-left:3px solid var(--tb-sky);border-radius:var(--tb-radius);padding:10px 13px;">
                <div style="font-size:12px;color:var(--tb-sky);font-weight:600;">${rk.title}</div>
                <div style="font-size:12.5px;color:var(--tb-text-main);margin-top:2px;">${rk.desc}</div>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="tb-panel">
        <div class="tb-panel-head">
          <h2 class="tb-panel-title">Matriz agentes × loops (ningún loop construido todavía)</h2>
        </div>
        <div class="tb-table-wrap">
          <table class="tb-table">
            <thead>
              <tr><th>Agente</th><th>L1 · Agente</th><th>L2 · Verificación</th><th>L3 · Eventos</th><th>L4 · Mejora</th></tr>
            </thead>
            <tbody>
              ${d.agents
                .map((ag) => {
                  const l = ag.loops || ['pendiente', 'pendiente', 'pendiente', 'pendiente'];
                  return `<tr><td style="color:var(--tb-sky);font-weight:500;">${esc(ag.name)}</td>${l.map((st) => `<td><span class="tb-chip ${cls(st)}">${st}</span></td>`).join('')}</tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  renderHarnessPage(d) {
    const permOk = d.permissionsStatus === 'escritos';
    const withTools = d.agents.filter((a) => typeof a.tools === 'number');
    const toolMin = withTools.length ? Math.min(...withTools.map((a) => a.tools)) : null;
    const toolMax = withTools.length ? Math.max(...withTools.map((a) => a.tools)) : null;

    const layers = [
      { name: '1. Ficha (prompt)', badge: 'Escritas ✓', ok: true, detail: `${d.agents.length} fichas definidas con función, pasos y criterios.` },
      { name: '2. Permisos por rol', badge: permOk ? 'Escritos ✓' : 'Por escribir', ok: permOk, detail: permOk ? 'Reglas por rol escritas y separadas por lectura/escritura.' : 'Faltan escribir las reglas explícitas de permisos por rol.' },
      { name: '3. Herramientas', badge: withTools.length ? `${toolMin} a ${toolMax} por agente` : 'Sin conteo aún', ok: withTools.length > 0, detail: withTools.length ? 'Catálogo asignado por ficha según su rol en el piso.' : 'Cantidad por agente pendiente de declarar en fichas.' },
      { name: '4. Rutas que puede editar', badge: permOk ? 'Acotadas ✓' : 'Por definir', ok: permOk, detail: 'Lectores inspeccionan; constructores escriben únicamente en su copia de trabajo.' },
      { name: '5. Topes de tokens', badge: `${d.jobCap} trabajo`, ok: true, detail: `40.000 por llamada · (${d.agents.length} + 6) × 40.000 = ${d.jobCap} por trabajo.` },
      { name: '6. Vueltas y trazas', badge: '3 vueltas · Trazas ON', ok: true, detail: `Máximo 3 vueltas de corrección; trazas siempre encendidas (${this.liveRunsCount} corridas reales).` }
    ];

    return `
      <div class="tb-title-row">
        <div>
          <h1 class="tb-h1">Arnés de ${esc(d.name)}</h1>
          <p class="tb-subtitle">Las seis capas de control que protegen y delimitan cada agente del piso.</p>
        </div>
        <span class="tb-chip ${permOk ? 'disenado' : 'pendiente'}">Permisos ${esc(d.permissionsStatus)}</span>
      </div>

      <div class="tb-panel">
        <div class="tb-panel-body tb-harness-grid">
          ${layers
            .slice(0, 3)
            .map(
              (ly) => `
            <div class="tb-layer-box">
              <div class="tb-layer-head">
                <strong style="font-size:13px;font-weight:500;">${ly.name}</strong>
                <span class="tb-chip ${ly.ok ? 'disenado' : 'pendiente'}">${ly.badge}</span>
              </div>
              <p style="margin:0;font-size:12px;color:var(--tb-text-muted);">${ly.detail}</p>
            </div>`
            )
            .join('')}

          <div class="tb-harness-core">
            <span style="font-size:10.5px;color:var(--tb-violet-text);text-transform:uppercase;font-weight:600;">Núcleo controlado</span>
            <strong style="font-size:17px;font-weight:600;">Agente de ${esc(d.name)}</strong>
            <span style="font-size:12px;color:var(--tb-text-muted);">Ejecutor real pendiente en toda la oficina</span>
          </div>

          ${layers
            .slice(3)
            .map(
              (ly) => `
            <div class="tb-layer-box">
              <div class="tb-layer-head">
                <strong style="font-size:13px;font-weight:500;">${ly.name}</strong>
                <span class="tb-chip ${ly.ok ? 'disenado' : 'pendiente'}">${ly.badge}</span>
              </div>
              <p style="margin:0;font-size:12px;color:var(--tb-text-muted);">${ly.detail}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  renderModelsPage(d) {
    const opusAgents = d.agents.filter((a) => a.model === 'opus');
    const sonnetAgents = d.agents.filter((a) => a.model === 'sonnet');
    const donut = buildModelsDonutSvg(opusAgents.length, d.agents.length);

    return `
      <div class="tb-title-row">
        <div>
          <h1 class="tb-h1">Modelos en ${esc(d.name)}</h1>
          <p class="tb-subtitle">Opus cubre decisiones y arquitectura difícil de deshacer; Sonnet cubre ejecución a volumen.</p>
        </div>
        <span class="tb-dept-pill">${d.opus} Opus · ${d.sonnet} Sonnet</span>
      </div>

      <div class="tb-panel" style="margin-bottom:16px;">
        <div class="tb-panel-body tb-split-2">
          <div style="text-align:center;">${donut.svg}</div>
          <div style="display:grid;gap:12px;">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;">
                <span style="color:var(--tb-violet-text);font-weight:500;">Opus (${d.opus})</span>
                <span style="color:var(--tb-sky);font-weight:500;">Sonnet (${d.sonnet})</span>
              </div>
              <div style="height:10px;border-radius:4px;background:#42A9F2;overflow:hidden;">
                <div style="height:100%;width:${donut.pct}%;background:#7C5CF2;"></div>
              </div>
            </div>
            <p style="margin:0;color:var(--tb-text-muted);font-size:13px;line-height:1.55;">
              <strong style="color:var(--tb-text-main);">Opus</strong>: coordinar el piso, diseñar arquitecturas o planes y auditar seguridad o cumplimiento.<br/>
              <strong style="color:var(--tb-text-main);">Sonnet</strong>: construir, redactar y revisar a volumen dentro de 40.000 tokens por llamada.
            </p>
          </div>
        </div>
      </div>

      <div class="tb-cols-2">
        <div class="tb-panel">
          <div class="tb-panel-head">
            <h2 class="tb-panel-title">Usan Opus (${opusAgents.length})</h2>
            <span class="tb-chip opus">opus</span>
          </div>
          <div class="tb-panel-body" style="display:grid;gap:8px;">
            ${opusAgents
              .map(
                (a) => `<div style="padding:9px 11px;border-radius:var(--tb-radius);background:var(--tb-bg-panel-alt);border:1px solid var(--tb-border);"><strong style="color:var(--tb-sky);font-weight:500;">${esc(a.name)}</strong><span style="display:block;font-size:11.5px;color:var(--tb-text-muted);">${esc(a.group)} · ${esc(a.steps)}</span></div>`
              )
              .join('')}
          </div>
        </div>
        <div class="tb-panel">
          <div class="tb-panel-head">
            <h2 class="tb-panel-title">Usan Sonnet (${sonnetAgents.length})</h2>
            <span class="tb-chip sonnet">sonnet</span>
          </div>
          <div class="tb-panel-body" style="display:grid;gap:8px;">
            ${sonnetAgents
              .map(
                (a) => `<div style="padding:9px 11px;border-radius:var(--tb-radius);background:var(--tb-bg-panel-alt);border:1px solid var(--tb-border);"><strong style="color:var(--tb-sky);font-weight:500;">${esc(a.name)}</strong><span style="display:block;font-size:11.5px;color:var(--tb-text-muted);">${esc(a.group)} · ${esc(a.steps)}</span></div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  renderEmptyPage(d) {
    return `
      <div class="tb-empty-sheet">
        <div class="tb-sq-icon" style="background:${d.color};width:44px;height:44px;margin:0 auto 14px;font-size:14px;">
          ${d.folio}
        </div>
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:var(--tb-text-dim);font-weight:600;">Piso reservado</div>
        <h1 style="margin:6px 0 8px;font-size:24px;font-weight:600;color:var(--tb-text-main);">${esc(d.name)}</h1>
        <p style="margin:0 auto 16px;color:var(--tb-text-muted);max-width:420px;">${esc(d.summary)}</p>
        <span class="tb-chip no-aplica" style="font-size:12px;padding:4px 12px;">sin agentes todavía</span>
      </div>
    `;
  }

  renderBreadcrumbAndFooter() {
    const root = this.rootEl;
    if (!root) return;

    const crumbEl = root.querySelector('#tb-breadcrumb');
    const footerEl = root.querySelector('#tb-pager-footer');
    const dockEl = root.querySelector('#tb-right-dock');

    if (this.state.mode === 'proyecto') {
      dockEl.hidden = true;
      const r = this.state.proyectoRoute;
      let crumbLabel = 'Proyecto · Dos puertas';
      let dotColor = '#42A9F2';
      if (r.view === 'fabrica') {
        crumbLabel = r.tab === 'resumen' ? 'Proyecto › La fábrica › Resumen' : `Proyecto › La fábrica › ${r.tab}`;
        dotColor = '#42A9F2';
      } else if (r.view === 'repos') {
        crumbLabel = 'Proyecto › Los repositorios';
        dotColor = '#7C5CF2';
      } else if (r.view === 'repo') {
        crumbLabel =
          r.tab === 'resumen'
            ? `Proyecto › Repositorios › ${r.repoId}`
            : `Proyecto › Repositorios › ${r.repoId} › ${r.tab}`;
        dotColor = '#7C5CF2';
      }

      crumbEl.textContent = '';
      const leftSpan = document.createElement('span');
      leftSpan.className = 'tb-crumb-left';
      const dot = document.createElement('span');
      dot.className = 'tb-crumb-dot';
      dot.style.background = dotColor;
      const lbl = document.createElement('span');
      lbl.textContent = crumbLabel;
      leftSpan.appendChild(dot);
      leftSpan.appendChild(lbl);

      const rightSpan = document.createElement('span');
      rightSpan.className = 'tb-crumb-right';
      const hashSpan = document.createElement('span');
      hashSpan.className = 'tb-crumb-hash';
      hashSpan.textContent = window.location.hash || '#proyecto';
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'tb-close-3d-btn';
      closeBtn.id = 'tb-close-btn';
      closeBtn.textContent = '← Volver a oficina 3D';
      closeBtn.addEventListener('click', () => this.close());
      rightSpan.appendChild(hashSpan);
      rightSpan.appendChild(closeBtn);
      crumbEl.appendChild(leftSpan);
      crumbEl.appendChild(rightSpan);

      footerEl.textContent = '';
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'tb-pager-btn';
      allBtn.id = 'tb-proyecto-to-office';
      allBtn.textContent = 'Ver los 8 departamentos (#toda-la-oficina) →';
      allBtn.addEventListener('click', () => this.navigate('office'));
      const hint = document.createElement('span');
      hint.style.fontSize = '12px';
      hint.style.color = 'var(--tb-text-muted)';
      hint.textContent = 'Esc retrocede un nivel · Botón Atrás compatible';
      footerEl.appendChild(hint);
      footerEl.appendChild(allBtn);
      return;
    }

    if (this.state.mode === 'office') {
      dockEl.hidden = true;
      crumbEl.innerHTML = `
        <span class="tb-crumb-left"><span class="tb-crumb-dot" style="background:#42A9F2;"></span><span>Toda la oficina</span></span>
        <span class="tb-crumb-right">
          <span class="tb-crumb-hash">#toda-la-oficina</span>
          <button type="button" class="tb-close-3d-btn" id="tb-close-btn">← Volver a oficina 3D</button>
        </span>
      `;
      footerEl.innerHTML = `
        <span style="font-size:12px;color:var(--tb-text-muted);">Elige un piso en la barra lateral para ver su Resumen y temas.</span>
        <button type="button" class="tb-pager-btn" id="tb-first-dept">Abrir Recepción →</button>
      `;
      crumbEl.querySelector('#tb-close-btn')?.addEventListener('click', () => this.close());
      footerEl.querySelector('#tb-first-dept')?.addEventListener('click', () => this.navigate('dept', 'recepcion-triaje', 'resumen'));
      return;
    }

    const d = this.deptById.get(this.state.deptId);
    const topic = TABLERO_TOPICS.find((t) => t.id === this.state.topicId) || TABLERO_TOPICS[0];

    if (d.empty) {
      dockEl.hidden = true;
      crumbEl.innerHTML = `
        <span class="tb-crumb-left"><span class="tb-crumb-dot"></span><span>${esc(d.name)} › Estado vacío</span></span>
        <span class="tb-crumb-right">
          <span class="tb-crumb-hash">#${d.id}</span>
          <button type="button" class="tb-close-3d-btn" id="tb-close-btn">← Volver a oficina 3D</button>
        </span>
      `;
      footerEl.innerHTML = '<button type="button" class="tb-pager-btn" id="tb-back-all">← Volver a Toda la oficina</button><span></span>';
      crumbEl.querySelector('#tb-close-btn')?.addEventListener('click', () => this.close());
      footerEl.querySelector('#tb-back-all')?.addEventListener('click', () => this.navigate('office'));
      return;
    }

    dockEl.hidden = false;
    crumbEl.innerHTML = `
      <span class="tb-crumb-left"><span class="tb-crumb-dot"></span><span>${esc(d.name)} › ${topic.label}</span></span>
      <span class="tb-crumb-right">
        <span class="tb-crumb-hash">#${d.id}/${topic.id}</span>
        <button type="button" class="tb-close-3d-btn" id="tb-close-btn">← Volver a oficina 3D</button>
      </span>
    `;
    crumbEl.querySelector('#tb-close-btn')?.addEventListener('click', () => this.close());

    const idx = TABLERO_TOPICS.findIndex((t) => t.id === topic.id);
    const prev = idx > 0 ? TABLERO_TOPICS[idx - 1] : null;
    const next = idx < TABLERO_TOPICS.length - 1 ? TABLERO_TOPICS[idx + 1] : null;

    footerEl.innerHTML = `
      <button type="button" class="tb-pager-btn" id="tb-btn-prev" ${prev ? '' : 'disabled'}>← ${prev ? prev.label : 'Inicio del piso'}</button>
      <span style="font-size:11.5px;color:var(--tb-text-dim);">${idx + 1} / ${TABLERO_TOPICS.length} · Usa ← y → del teclado</span>
      <button type="button" class="tb-pager-btn" id="tb-btn-next" ${next ? '' : 'disabled'}>${next ? next.label : 'Fin del piso'} →</button>
    `;

    footerEl.querySelector('#tb-btn-prev')?.addEventListener('click', () => prev && this.navigate('dept', d.id, prev.id));
    footerEl.querySelector('#tb-btn-next')?.addEventListener('click', () => next && this.navigate('dept', d.id, next.id));
  }

  render() {
    if (!this.rootEl) return;

    const shell = this.rootEl.querySelector('.tb-shell');
    if (shell) {
      shell.classList.toggle('tb-shell--proyecto', this.state.mode === 'proyecto');
    }

    this.bandejaWidget?.setScope(this.state.mode, this.state.deptId);
    this.renderSidebar();

    const stage = this.rootEl.querySelector('#tb-stage');
    if (this.state.mode === 'proyecto') {
      const r = this.state.proyectoRoute;
      this.rootEl.style.setProperty(
        '--tb-dept-color',
        r.view === 'repos' || r.view === 'repo' ? '#7C5CF2' : '#42A9F2'
      );
      renderProyectoStage(stage, this.proyectoResult, r, { harnessOpen: this.state.proyectoHarnessOpen }, {
        navigateProyecto: (view, arg1, arg2) => this.navigateProyecto(view, arg1, arg2),
        navigateDept: (deptId, topicId) => this.navigate('dept', deptId, topicId),
        rerender: () => this.render(),
        onOpenAgentSheet: (deptId, agentId) => {
          if (typeof this.onOpenAgentSheet === 'function') {
            this.onOpenAgentSheet(deptId, agentId);
          }
        }
      });
    } else if (this.state.mode === 'office') {
      this.rootEl.style.setProperty('--tb-dept-color', '#42A9F2');
      stage.innerHTML = this.renderOfficeOverview();
      stage.querySelectorAll('[data-tb-jump-dept]').forEach((btn) => {
        btn.addEventListener('click', () => this.navigate('dept', btn.getAttribute('data-tb-jump-dept'), 'resumen'));
      });
    } else {
      const d = this.deptById.get(this.state.deptId) || this.departments[0];
      this.rootEl.style.setProperty('--tb-dept-color', d.color);

      if (d.empty) {
        stage.innerHTML = this.renderEmptyPage(d);
      } else if (this.state.topicId === 'resumen') {
        stage.innerHTML = this.renderSummaryPage(d);
        stage.querySelectorAll('[data-tb-jump-topic]').forEach((btn) => {
          btn.addEventListener('click', () => this.navigate('dept', d.id, btn.getAttribute('data-tb-jump-topic')));
        });
        stage.querySelectorAll('[data-tb-left-mode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.state.chartLeftMode = btn.getAttribute('data-tb-left-mode');
            this.render();
          });
        });
        stage.querySelectorAll('[data-tb-right-mode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.state.chartRightMode = btn.getAttribute('data-tb-right-mode');
            this.render();
          });
        });
        stage.querySelectorAll('[data-tb-summary-detail]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-tb-summary-detail'));
            this.state.summaryDetailIdx = this.state.summaryDetailIdx === idx ? null : idx;
            this.render();
          });
        });
      } else if (this.state.topicId === 'agentes') {
        stage.innerHTML = this.renderAgentsPage(d);
        stage.querySelectorAll('[data-tb-agent-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.state.selectedAgentIdx = Number(btn.getAttribute('data-tb-agent-idx'));
            this.render();
          });
        });
      } else if (this.state.topicId === 'proceso') {
        stage.innerHTML = this.renderProcessPage(d);
      } else if (this.state.topicId === 'loops') {
        stage.innerHTML = this.renderLoopsPage(d);
      } else if (this.state.topicId === 'arnes') {
        stage.innerHTML = this.renderHarnessPage(d);
      } else if (this.state.topicId === 'modelos') {
        stage.innerHTML = this.renderModelsPage(d);
      }
    }

    this.renderBreadcrumbAndFooter();
  }
}
