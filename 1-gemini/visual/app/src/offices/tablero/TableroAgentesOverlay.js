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

const SIDEBAR_STORAGE = {
  goal: 'devminus:tablero:sidebar-goal:v2',
  repo: 'devminus:tablero:sidebar-repo:v2',
  collapsed: 'devminus:tablero:sidebar-collapsed:v2'
};

const FLOOR_CODES = new Map([
  ['recepcion-triaje', 'RE'],
  ['frontend-ux', 'FR'],
  ['backend-apis', 'BA'],
  ['datos-sql', 'DA'],
  ['ai-engineering', 'AI'],
  ['marketing-digital', 'MK'],
  ['devops-cloud', 'DO'],
  ['costos-eficiencia', 'CO']
]);

const FABRICA_RAIL_STEPS = [
  { id: 'resumen', num: null, label: 'Resumen', sub: 'Portada', dotted: true },
  { id: 'agentes', num: '1', label: 'Agentes', sub: 'El equipo y su ficha', countKey: 'fabricaAgentes' },
  { id: 'arnes', num: '2', label: 'Arnés', sub: 'Loops, permisos y topes' },
  { id: 'llm', num: '3', label: 'LLM', sub: 'Modelos y costo' },
  { id: 'llmops', num: '4', label: 'LLMOps', sub: 'Tokens, tiempo y trazas' },
  { id: 'evals', num: '5', label: 'Evals', sub: 'RAG, mediciones y experimentos' },
  { id: 'rubricas', num: '6', label: 'Rúbricas', sub: 'Con qué se califica', countKey: 'fabricaRubricas' }
];

const REPO_RAIL_STEPS = [
  { id: 'resumen', num: null, label: 'Resumen', sub: 'Portada', dotted: true },
  { id: 'agentes', num: '1', label: 'Agentes', sub: 'Lo que el repo ya tiene', countKey: 'repoAgentes' },
  { id: 'arnes', num: '2', label: 'Arnés', sub: 'Caché, contexto y topes' },
  { id: 'llm', num: '3', label: 'LLM', sub: 'Modelos que usa' },
  { id: 'llmops', num: '4', label: 'LLMOps', sub: 'Tokens y pasos, antes y después' },
  { id: 'evals', num: '5', label: 'Evals', sub: 'Pruebas y calidad' },
  { id: 'cambios', num: '6', label: 'Cambios', sub: 'Rama y aprobación' }
];

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (_err) {
    return null;
  }
}

function writeStorage(key, val) {
  try {
    window.localStorage.setItem(key, String(val));
  } catch (_err) {
    // Ignorado de forma segura
  }
}

function normalizeSearch(str) {
  return String(str ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function appendHighlightedText(parentEl, text, query) {
  const src = String(text ?? '');
  const qNorm = normalizeSearch(query).trim();
  if (!qNorm) {
    parentEl.appendChild(document.createTextNode(src));
    return;
  }
  const srcLower = src.toLowerCase();
  const qLower = query.trim().toLowerCase();
  const idx = srcLower.indexOf(qLower);
  if (idx < 0) {
    parentEl.appendChild(document.createTextNode(src));
    return;
  }
  if (idx > 0) parentEl.appendChild(document.createTextNode(src.slice(0, idx)));
  const mark = document.createElement('mark');
  mark.className = 'tb-sr-mark';
  mark.textContent = src.slice(idx, idx + qLower.length);
  parentEl.appendChild(mark);
  if (idx + qLower.length < src.length) {
    parentEl.appendChild(document.createTextNode(src.slice(idx + qLower.length)));
  }
}

function repoStateDotColor(estado) {
  const e = String(estado || '').toLowerCase();
  if (e === 'terminado' || e === 'aprobado' || e === 'ok') return '#22C55E';
  if (e === 'decision') return '#FFB020';
  if (e === 'trabajando') return '#42A9F2';
  return '#8FA3C4';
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

    const savedCollapsed = readStorage(SIDEBAR_STORAGE.collapsed);
    const savedGoal = readStorage(SIDEBAR_STORAGE.goal);
    const savedRepo = readStorage(SIDEBAR_STORAGE.repo);

    this.state = {
      mode: 'office',
      deptId: 'ai-engineering',
      topicId: 'resumen',
      selectedAgentIdx: 0,
      summaryDetailIdx: null,
      chartLeftMode: 'orden',
      chartRightMode: 'combo',
      searchQuery: '',
      searchSelectedIdx: 0,
      searchOpen: false,
      foldOthers: false,
      rememberedGoal: savedGoal === 'repos' ? 'repos' : 'fabrica',
      rememberedRepoId: savedRepo || null,
      sidebarCollapsed:
        savedCollapsed === '1'
          ? true
          : savedCollapsed === '0'
            ? false
            : typeof window !== 'undefined' && window.innerWidth < 1100,
      userToggledCollapse: false,
      proyectoLoading: false,
      proyectoRoute: { view: 'portada', tab: 'resumen', repoId: null },
      proyectoHarnessOpen: { loops: true, proceso: false, permisos: false }
    };

    this.bandejaObserver = null;
    this.searchIndexEntries = [];

    injectTableroStylesOnce();
    this.bindGlobalEvents();
  }

  bindGlobalEvents() {
    this._onKeyDown = (ev) => {
      if (!this.isOpen) return;
      if (window.__panelAgentesModal?.isOpen) return;

      const searchInput = this.rootEl?.querySelector('#tb-search-input');
      const isSearchFocused = Boolean(searchInput && document.activeElement === searchInput);
      const isTypingTarget =
        ev.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target.tagName);

      if (isSearchFocused) {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          ev.stopPropagation();
          this.state.searchQuery = '';
          this.state.searchSelectedIdx = 0;
          this.state.searchOpen = false;
          searchInput.value = '';
          searchInput.blur();
          this.renderSearchResults();
          return;
        }
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
          if (this.searchIndexEntries.length) {
            ev.preventDefault();
            const delta = ev.key === 'ArrowDown' ? 1 : -1;
            const len = this.searchIndexEntries.length;
            this.state.searchSelectedIdx = (this.state.searchSelectedIdx + delta + len) % len;
            this.renderSearchResults();
          }
          return;
        }
        if (ev.key === 'Enter') {
          const picked = this.searchIndexEntries[this.state.searchSelectedIdx];
          if (picked) {
            ev.preventDefault();
            this.activateSearchEntry(picked);
          }
          return;
        }
      }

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

      // Atajo `/` para buscar
      if (ev.key === '/' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        ev.preventDefault();
        if (window.innerWidth <= 880) {
          this.openMobileMenu();
        } else if (this.state.sidebarCollapsed) {
          this.setSidebarCollapsed(false);
        }
        this.state.searchOpen = true;
        this.renderSearchResults();
        this.rootEl?.querySelector('#tb-search-input')?.focus();
        return;
      }

      // Atajo `[` para plegar/desplegar el panel izquierdo
      if (ev.key === '[' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        ev.preventDefault();
        if (window.innerWidth <= 880) {
          if (this.rootEl?.querySelector('#tb-sidebar')?.classList.contains('open')) {
            this.closeMobileMenu();
          } else {
            this.openMobileMenu();
          }
        } else {
          this.toggleSidebarCollapsed();
        }
        return;
      }

      // Atajos `1`..`6` saltan a la sección numerada dentro del objetivo activo
      if (/^[1-6]$/.test(ev.key) && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        ev.preventDefault();
        this.navigateGoalStepNumber(Number(ev.key));
        return;
      }

      if (this.state.mode === 'proyecto') {
        const r = this.state.proyectoRoute;
        if (r.view === 'fabrica') {
          const tabIds = FABRICA_RAIL_STEPS.map((t) => t.id);
          const idx = tabIds.indexOf(r.tab);
          if (ev.key === 'ArrowRight' && idx < tabIds.length - 1) {
            ev.preventDefault();
            this.navigateProyecto('fabrica', tabIds[idx + 1]);
          } else if (ev.key === 'ArrowLeft' && idx > 0) {
            ev.preventDefault();
            this.navigateProyecto('fabrica', tabIds[idx - 1]);
          }
        } else if (r.view === 'repo') {
          const tabIds = REPO_RAIL_STEPS.map((t) => t.id);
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

    this._onDocClick = (ev) => {
      if (!this.isOpen || !this.state.searchOpen) return;
      if (!ev.target?.closest?.('.tb-search-wrap')) {
        this.state.searchOpen = false;
        this.renderSearchResults();
      }
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('hashchange', this._onHashChange);
    document.addEventListener('click', this._onDocClick);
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
      <div class="tb-shell" id="tb-shell">
        <nav class="tb-sidebar" id="tb-sidebar" aria-label="Navegación principal del Tablero DevMinus">
          <div class="tb-sidebar-top">
            <div class="tb-sidebar-profile">
              <button type="button" class="tb-profile-link" id="tb-profile-link" title="Ir a portada Dos puertas (#proyecto)">
                <span class="tb-profile-avatar" aria-hidden="true">DM</span>
                <span class="tb-profile-text">
                  <span class="tb-profile-name">DevMinus</span>
                  <span class="tb-profile-status"><span class="tb-online-dot"></span>Online</span>
                </span>
              </button>
              <button type="button" class="tb-collapse-btn" id="tb-collapse-btn" title="Plegar panel (tecla [)" aria-label="Plegar panel lateral" aria-expanded="true">«</button>
            </div>

            <div class="tb-search-wrap">
              <div class="tb-search-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input type="search" id="tb-search-input" class="tb-search-input" placeholder="Buscar sección, repo o piso…" aria-label="Buscar sección, repositorio o piso" autocomplete="off" />
                <span class="tb-search-kbd" id="tb-search-kbd" aria-hidden="true">/</span>
              </div>
              <div class="tb-search-results" id="tb-search-results" role="listbox" aria-label="Resultados de búsqueda" hidden></div>
            </div>

            <div class="tb-goal-switch" role="group" aria-label="Objetivos del proyecto">
              <button type="button" class="tb-goal-btn" id="tb-goal-fabrica" data-tb-goal="fabrica" aria-pressed="false" title="1 · La fábrica (#proyecto/fabrica)">
                <span class="tb-goal-num">1</span>
                <span class="tb-goal-name">La fábrica</span>
              </button>
              <button type="button" class="tb-goal-btn" id="tb-goal-repos" data-tb-goal="repos" aria-pressed="false" title="2 · Repositorios (#proyecto/repos)">
                <span class="tb-goal-num">2</span>
                <span class="tb-goal-name">Repositorios</span>
              </button>
            </div>

            <div class="tb-ctx-card" id="tb-ctx-card"></div>
          </div>

          <div class="tb-rail-scroll-wrap" id="tb-rail-scroll-wrap">
            <div class="tb-rail-scroll" id="tb-rail-scroll">
              <div class="tb-rail-list" id="tb-rail-list"></div>
            </div>
          </div>

          <div class="tb-sidebar-bottom">
            <div class="tb-floors-wrap">
              <div class="tb-floors-head">
                <span id="tb-pisos-lbl">Pisos · 8</span>
                <button type="button" class="tb-overview-link" id="tb-btn-overview">Toda la oficina</button>
              </div>
              <div class="tb-floors-grid" id="tb-floors-grid"></div>
            </div>

            <button type="button" class="tb-bandeja-side-btn" id="tb-bandeja-side-btn" title="Abrir Bandeja de decisiones">
              <span class="tb-bandeja-side-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline>
                  <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
                </svg>
                <span class="tb-bandeja-side-label">Bandeja de decisiones</span>
              </span>
              <span class="tb-bandeja-side-right">
                <span class="tb-bandeja-block-dot" id="tb-bandeja-block-dot" hidden aria-hidden="true"></span>
                <span class="tb-bandeja-side-count tb-tabular is-zero" id="tb-bandeja-side-count">0</span>
              </span>
            </button>

            <div class="tb-sidebar-footer" id="tb-sidebar-footer">DevMinus · Panel de agentes © 2026</div>
          </div>
        </nav>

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

    // Mantener el botón de la Bandeja del panel izquierdo sincronizado con el launcher/panel de la Bandeja sin alterarla
    const syncBadge = () => this.updateSidebarBandejaBadge();
    this.bandejaObserver = new MutationObserver(() => syncBadge());
    const launcherEl = el.querySelector('#db-launcher-btn');
    const panelEl = el.querySelector('#db-bandeja-panel');
    if (launcherEl) this.bandejaObserver.observe(launcherEl, { childList: true, subtree: true, characterData: true, attributes: true });
    if (panelEl) this.bandejaObserver.observe(panelEl, { childList: true, subtree: true });

    el.querySelector('#tb-profile-link')?.addEventListener('click', () => this.navigateProyecto('portada'));
    el.querySelector('#tb-collapse-btn')?.addEventListener('click', () => {
      if (window.innerWidth <= 880) {
        this.closeMobileMenu();
      } else {
        this.toggleSidebarCollapsed();
      }
    });
    el.querySelector('#tb-goal-fabrica')?.addEventListener('click', () => {
      this.setRememberedGoal('fabrica');
      this.navigateProyecto('fabrica', 'resumen');
    });
    el.querySelector('#tb-goal-repos')?.addEventListener('click', () => {
      this.setRememberedGoal('repos');
      this.navigateProyecto('repos');
    });
    el.querySelector('#tb-btn-overview')?.addEventListener('click', () => this.navigate('office'));
    el.querySelector('#tb-bandeja-side-btn')?.addEventListener('click', () => {
      this.bandejaWidget?.setScope(this.state.mode, this.state.deptId);
      this.bandejaWidget?.setViewState('desplegado');
      this.closeMobileMenu();
      syncBadge();
    });

    const searchInput = el.querySelector('#tb-search-input');
    searchInput?.addEventListener('focus', () => {
      if ((searchInput.value || '').trim()) {
        this.state.searchOpen = true;
        this.renderSearchResults();
      }
    });
    searchInput?.addEventListener('input', (ev) => {
      this.state.searchQuery = ev.target.value || '';
      this.state.searchSelectedIdx = 0;
      this.state.searchOpen = Boolean(this.state.searchQuery.trim());
      this.renderSearchResults();
    });

    el.querySelector('#tb-rail-scroll')?.addEventListener('scroll', () => this.syncRailShadows());

    el.querySelectorAll('[data-tb-dock-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = this.deptById.get(this.state.deptId) || this.departments[0];
        if (!d.empty) this.navigate('dept', d.id, btn.getAttribute('data-tb-dock-topic'));
      });
    });
    el.querySelector('#tb-open-menu')?.addEventListener('click', () => this.openMobileMenu());
    el.querySelector('#tb-backdrop')?.addEventListener('click', () => this.closeMobileMenu());

    return el;
  }

  openMobileMenu() {
    if (!this.rootEl) return;
    this.rootEl.querySelector('#tb-sidebar')?.classList.add('open');
    this.rootEl.querySelector('#tb-backdrop')?.classList.add('open');
    this.rootEl.querySelector('#tb-open-menu')?.setAttribute('aria-expanded', 'true');
  }

  closeMobileMenu() {
    if (!this.rootEl) return;
    this.rootEl.querySelector('#tb-sidebar')?.classList.remove('open');
    this.rootEl.querySelector('#tb-backdrop')?.classList.remove('open');
    this.rootEl.querySelector('#tb-open-menu')?.setAttribute('aria-expanded', 'false');
  }

  setRememberedGoal(goal) {
    this.state.rememberedGoal = goal === 'repos' ? 'repos' : 'fabrica';
    writeStorage(SIDEBAR_STORAGE.goal, this.state.rememberedGoal);
  }

  setRememberedRepo(repoId) {
    this.state.rememberedRepoId = repoId || null;
    if (repoId) writeStorage(SIDEBAR_STORAGE.repo, repoId);
  }

  setSidebarCollapsed(collapsed, persist = true) {
    this.state.sidebarCollapsed = Boolean(collapsed);
    if (persist) {
      this.state.userToggledCollapse = true;
      writeStorage(SIDEBAR_STORAGE.collapsed, this.state.sidebarCollapsed ? '1' : '0');
    }
    this.renderSidebar();
  }

  toggleSidebarCollapsed() {
    this.setSidebarCollapsed(!this.state.sidebarCollapsed, true);
  }

  async open(initialHash = '') {
    const root = this.ensureShellDom();
    this.isOpen = true;
    root.classList.remove('hidden');

    if (typeof this.onOpenStateChange === 'function') {
      this.onOpenStateChange(true);
    }

    if (!this.state.userToggledCollapse && readStorage(SIDEBAR_STORAGE.collapsed) === null) {
      this.state.sidebarCollapsed = window.innerWidth < 1100;
    }

    if (initialHash) {
      window.location.hash = initialHash;
    } else if (!window.location.hash) {
      window.location.hash = '#proyecto';
    }

    this.parseHash();
    this.state.proyectoLoading = !this.proyectoResult;
    this.renderSidebar();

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
    this.state.proyectoLoading = false;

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
        this.setRememberedGoal('fabrica');
        return;
      }

      if (parts[1] === 'repos') {
        this.setRememberedGoal('repos');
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
        this.setRememberedRepo(repoId);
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

  getReposList() {
    const raw = this.proyectoResult?.data?.repositorios;
    return Array.isArray(raw) ? raw : [];
  }

  getEffectiveRepo(repos = this.getReposList()) {
    if (!repos.length) return null;
    if (this.state.mode === 'proyecto' && this.state.proyectoRoute.view === 'repo' && this.state.proyectoRoute.repoId) {
      const exact = repos.find((r) => r.id === this.state.proyectoRoute.repoId);
      if (exact) return exact;
    }
    if (this.state.rememberedRepoId) {
      const saved = repos.find((r) => r.id === this.state.rememberedRepoId);
      if (saved) return saved;
    }
    return repos[0];
  }

  getActiveGoalMode() {
    if (this.state.mode === 'proyecto') {
      const view = this.state.proyectoRoute.view;
      if (view === 'fabrica') return 'fabrica';
      if (view === 'repos' || view === 'repo') return 'repos';
    }
    return this.state.rememberedGoal || 'fabrica';
  }

  navigateGoalStepNumber(num) {
    const stepStr = String(num);
    const goal = this.getActiveGoalMode();
    if (goal === 'fabrica') {
      const found = FABRICA_RAIL_STEPS.find((s) => s.num === stepStr);
      if (found) this.navigateProyecto('fabrica', found.id);
      return;
    }
    const found = REPO_RAIL_STEPS.find((s) => s.num === stepStr);
    const repo = this.getEffectiveRepo();
    if (found && repo) {
      this.navigateProyecto('repo', repo.id, found.id);
    } else if (found) {
      this.navigateProyecto('repos');
    }
  }

  getStepCountValue(countKey, repo) {
    const data = this.proyectoResult?.ok ? this.proyectoResult.data : null;
    if (!data || !countKey) return null;
    if (countKey === 'fabricaAgentes') {
      const n = Number(data.fabrica?.resumen?.agentes_total);
      return Number.isFinite(n) ? n : null;
    }
    if (countKey === 'fabricaRubricas') {
      const arr = data.fabrica?.evals?.rubricas;
      if (Array.isArray(arr)) return arr.length;
      const n = Number(data.fabrica?.resumen?.rubricas);
      return Number.isFinite(n) ? n : null;
    }
    if (countKey === 'repoAgentes') {
      return Array.isArray(repo?.agentes) ? repo.agentes.length : null;
    }
    return null;
  }

  syncRailShadows() {
    const wrap = this.rootEl?.querySelector('#tb-rail-scroll-wrap');
    const scroller = this.rootEl?.querySelector('#tb-rail-scroll');
    if (!wrap || !scroller) return;
    wrap.classList.toggle('has-top-shadow', scroller.scrollTop > 2);
    wrap.classList.toggle(
      'has-bottom-shadow',
      scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 2
    );
  }

  updateSidebarBandejaBadge() {
    const countEl = this.rootEl?.querySelector('#tb-bandeja-side-count');
    const dotEl = this.rootEl?.querySelector('#tb-bandeja-block-dot');
    const btnEl = this.rootEl?.querySelector('#tb-bandeja-side-btn');
    if (!countEl || !dotEl || !btnEl) return;

    const list = this.bandejaWidget?.getAllScopePendientes?.() || [];
    const count = list.length;
    const blocking = list.some((d) => Boolean(d.bloquea));
    countEl.textContent = String(count);
    countEl.classList.toggle('is-zero', count === 0);
    dotEl.hidden = !blocking;
    btnEl.title = blocking
      ? `Bandeja de decisiones (${count} pendientes · detienen el trabajo)`
      : `Bandeja de decisiones (${count} pendientes)`;
  }

  buildSearchEntries(rawQuery) {
    const q = normalizeSearch(rawQuery).trim();
    if (!q) return [];

    const repos = this.getReposList();
    const repo = this.getEffectiveRepo(repos);
    const items = [];

    // 1. Secciones
    FABRICA_RAIL_STEPS.forEach((step) => {
      const label = step.num ? `${step.num} · ${step.label}` : step.label;
      const hay = normalizeSearch(`La fabrica ${label} ${step.sub}`);
      if (hay.includes(q)) {
        items.push({
          group: 'Secciones',
          title: label,
          sub: `1 · La fábrica · ${step.sub}`,
          action: () => this.navigateProyecto('fabrica', step.id)
        });
      }
    });

    if (repo) {
      REPO_RAIL_STEPS.forEach((step) => {
        const label = step.num ? `${step.num} · ${step.label}` : step.label;
        const hay = normalizeSearch(`Repositorios ${repo.nombre || repo.id} ${label} ${step.sub}`);
        if (hay.includes(q)) {
          items.push({
            group: 'Secciones',
            title: label,
            sub: `2 · Repositorios (${repo.nombre || repo.id}) · ${step.sub}`,
            action: () => this.navigateProyecto('repo', repo.id, step.id)
          });
        }
      });
    } else if (normalizeSearch('2 repositorios tablero').includes(q)) {
      items.push({
        group: 'Secciones',
        title: 'Tablero de repositorios',
        sub: '2 · Repositorios',
        action: () => this.navigateProyecto('repos')
      });
    }

    // 2. Repositorios
    const estadosMap = this.proyectoResult?.data?.estados_repositorio || {};
    repos.forEach((rp) => {
      const name = rp.nombre || rp.id;
      const stLabel = estadosMap[rp.estado] || rp.estado || '';
      const hay = normalizeSearch(`${name} ${rp.id} ${rp.enfoque || ''} ${stLabel}`);
      if (hay.includes(q)) {
        items.push({
          group: 'Repositorios',
          title: name,
          sub: `${rp.enfoque || 'Sin enfoque'}${stLabel ? ` · ${stLabel}` : ''}`,
          action: () => {
            this.setRememberedGoal('repos');
            this.setRememberedRepo(rp.id);
            this.navigateProyecto('repo', rp.id, 'resumen');
          }
        });
      }
    });

    // 3. Pisos
    if (normalizeSearch('Toda la oficina panorama').includes(q)) {
      items.push({
        group: 'Pisos',
        title: 'Toda la oficina',
        sub: `${this.departments.length} departamentos`,
        action: () => this.navigate('office')
      });
    }
    this.departments.forEach((d) => {
      const code = FLOOR_CODES.get(d.id) || initialsOf(d.name);
      const hay = normalizeSearch(`${code} ${d.name} ${d.summary || ''} ${d.folio || ''}`);
      if (hay.includes(q)) {
        items.push({
          group: 'Pisos',
          title: d.name,
          sub: `${code} · ${d.summary}`,
          action: () => this.navigate('dept', d.id, 'resumen')
        });
      }
    });

    return items;
  }

  activateSearchEntry(entry) {
    if (!entry) return;
    const input = this.rootEl?.querySelector('#tb-search-input');
    this.state.searchQuery = '';
    this.state.searchSelectedIdx = 0;
    this.state.searchOpen = false;
    if (input) input.value = '';
    this.renderSearchResults();
    entry.action();
  }

  renderSearchResults() {
    const dropEl = this.rootEl?.querySelector('#tb-search-results');
    const kbdEl = this.rootEl?.querySelector('#tb-search-kbd');
    if (!dropEl) return;

    const rawQ = this.state.searchQuery.trim();
    if (kbdEl) kbdEl.hidden = rawQ.length > 0;

    if (!this.state.searchOpen || !rawQ) {
      this.searchIndexEntries = [];
      dropEl.hidden = true;
      dropEl.textContent = '';
      return;
    }

    const entries = this.buildSearchEntries(rawQ);
    this.searchIndexEntries = entries;
    dropEl.hidden = false;
    dropEl.textContent = '';

    if (!entries.length) {
      const empty = document.createElement('div');
      empty.className = 'tb-sr-empty';
      empty.textContent = `Nada coincide con “${rawQ}”`;
      dropEl.appendChild(empty);
      return;
    }

    if (this.state.searchSelectedIdx >= entries.length) {
      this.state.searchSelectedIdx = 0;
    }

    const groupOrder = ['Secciones', 'Repositorios', 'Pisos'];
    let flatIdx = 0;
    groupOrder.forEach((grpName) => {
      const groupEntries = entries.filter((e) => e.group === grpName);
      if (!groupEntries.length) return;

      const hdr = document.createElement('div');
      hdr.className = 'tb-sr-group-lbl';
      hdr.textContent = grpName;
      dropEl.appendChild(hdr);

      groupEntries.forEach((item) => {
        const myIdx = flatIdx++;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tb-sr-item${myIdx === this.state.searchSelectedIdx ? ' is-selected' : ''}`;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(myIdx === this.state.searchSelectedIdx));

        const t = document.createElement('span');
        t.className = 'tb-sr-title';
        appendHighlightedText(t, item.title, rawQ);
        btn.appendChild(t);

        const s = document.createElement('span');
        s.className = 'tb-sr-sub';
        s.textContent = item.sub;
        btn.appendChild(s);

        btn.addEventListener('click', () => this.activateSearchEntry(item));
        dropEl.appendChild(btn);
      });
    });
  }

  renderSidebar() {
    const root = this.rootEl;
    if (!root) return;

    const shellEl = root.querySelector('#tb-shell');
    const collapseBtn = root.querySelector('#tb-collapse-btn');
    if (shellEl) {
      shellEl.classList.toggle('is-collapsed', Boolean(this.state.sidebarCollapsed));
    }
    if (collapseBtn) {
      const isCol = Boolean(this.state.sidebarCollapsed);
      collapseBtn.textContent = isCol ? '»' : '«';
      collapseBtn.title = isCol ? 'Desplegar panel (tecla [)' : 'Plegar panel (tecla [)';
      collapseBtn.setAttribute('aria-label', isCol ? 'Desplegar panel lateral' : 'Plegar panel lateral');
      collapseBtn.setAttribute('aria-expanded', String(!isCol));
    }

    const activeMode = this.state.mode;
    const pRoute = this.state.proyectoRoute;
    const isFabricaActive = activeMode === 'proyecto' && pRoute.view === 'fabrica';
    const isReposActive = activeMode === 'proyecto' && (pRoute.view === 'repos' || pRoute.view === 'repo');
    const displayGoal = isFabricaActive ? 'fabrica' : isReposActive ? 'repos' : this.state.rememberedGoal || 'fabrica';

    const fabricaBtn = root.querySelector('#tb-goal-fabrica');
    const reposBtn = root.querySelector('#tb-goal-repos');
    if (fabricaBtn) {
      fabricaBtn.classList.toggle('is-active', isFabricaActive);
      fabricaBtn.classList.toggle('is-remembered', !isFabricaActive && !isReposActive && activeMode !== 'dept' && displayGoal === 'fabrica');
      fabricaBtn.setAttribute('aria-pressed', String(isFabricaActive));
    }
    if (reposBtn) {
      reposBtn.classList.toggle('is-active', isReposActive);
      reposBtn.classList.toggle('is-remembered', !isFabricaActive && !isReposActive && activeMode !== 'dept' && displayGoal === 'repos');
      reposBtn.setAttribute('aria-pressed', String(isReposActive));
    }

    // 4. Tarjeta de contexto
    const ctxEl = root.querySelector('#tb-ctx-card');
    const repos = this.getReposList();
    const activeRepo = this.getEffectiveRepo(repos);
    const estadosMap = this.proyectoResult?.data?.estados_repositorio || {};

    if (ctxEl) {
      ctxEl.textContent = '';
      if (activeMode === 'dept') {
        const d = this.deptById.get(this.state.deptId) || this.departments[0];
        const row = document.createElement('div');
        row.className = 'tb-ctx-title-row';
        const dot = document.createElement('span');
        dot.className = 'tb-ctx-dot';
        dot.style.background = d.color;
        const ttl = document.createElement('span');
        ttl.className = 'tb-ctx-title';
        ttl.textContent = d.name;
        row.append(dot, ttl);
        ctxEl.appendChild(row);
        const sub = document.createElement('div');
        sub.className = 'tb-ctx-sub';
        sub.textContent = d.summary || `Folio ${d.folio}`;
        ctxEl.appendChild(sub);
      } else if (displayGoal === 'repos') {
        if (repos.length && activeRepo) {
          const selRow = document.createElement('div');
          selRow.className = 'tb-repo-select-row';
          const dot = document.createElement('span');
          dot.className = 'tb-ctx-dot';
          dot.style.background = repoStateDotColor(activeRepo.estado);

          const sel = document.createElement('select');
          sel.id = 'tb-repo-select';
          sel.className = 'tb-repo-select';
          sel.setAttribute('aria-label', 'Seleccionar repositorio');
          repos.forEach((rp) => {
            const opt = document.createElement('option');
            opt.value = rp.id;
            opt.textContent = rp.nombre || rp.id;
            opt.selected = rp.id === activeRepo.id;
            sel.appendChild(opt);
          });
          sel.addEventListener('change', (ev) => {
            const nextId = ev.target.value;
            this.setRememberedGoal('repos');
            this.setRememberedRepo(nextId);
            const nextTab = pRoute.view === 'repo' ? pRoute.tab : 'resumen';
            this.navigateProyecto('repo', nextId, nextTab);
          });

          selRow.append(dot, sel);
          ctxEl.appendChild(selRow);

          const statusText = estadosMap[activeRepo.estado] || activeRepo.estado || '';
          const sub = document.createElement('div');
          sub.className = 'tb-ctx-sub';
          sub.textContent = [activeRepo.enfoque, statusText].filter(Boolean).join(' · ') || 'Repositorio seleccionado';
          ctxEl.appendChild(sub);
        } else {
          const msg = document.createElement('div');
          msg.className = 'tb-ctx-sub';
          msg.textContent = 'Todavía no hay repositorios';
          ctxEl.appendChild(msg);

          const link = document.createElement('button');
          link.type = 'button';
          link.className = 'tb-ctx-link';
          link.textContent = 'Ver tablero';
          link.addEventListener('click', () => this.navigateProyecto('repos'));
          ctxEl.appendChild(link);
        }
      } else {
        const row = document.createElement('div');
        row.className = 'tb-ctx-title-row';
        const ttl = document.createElement('span');
        ttl.className = 'tb-ctx-title';
        ttl.textContent = dept?.name || 'AI Engineering y LLMOps';
        row.appendChild(ttl);
        ctxEl.appendChild(row);
        const sub = document.createElement('div');
        sub.className = 'tb-ctx-sub';
        sub.textContent = 'Arquitectura de agentes · tokens y procesos';
        ctxEl.appendChild(sub);
      }
    }

    // 5. Lista con riel de pasos
    const railEl = root.querySelector('#tb-rail-list');
    if (railEl) {
      railEl.textContent = '';

      if (this.state.proyectoLoading && activeMode !== 'dept') {
        railEl.style.removeProperty('--tb-rail-accent');
        for (let i = 0; i < 4; i++) {
          const sk = document.createElement('div');
          sk.className = 'tb-rail-skeleton';
          sk.setAttribute('aria-hidden', 'true');
          railEl.appendChild(sk);
        }
      } else if (activeMode === 'dept') {
        const d = this.deptById.get(this.state.deptId) || this.departments[0];
        railEl.style.setProperty('--tb-rail-accent', d.color || '#42A9F2');
        const topics = d.empty ? [TABLERO_TOPICS[0]] : TABLERO_TOPICS;
        topics.forEach((t, idx) => {
          const isCur = this.state.topicId === t.id;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tb-rail-row';
          btn.setAttribute('data-tb-rail-topic', t.id);
          btn.setAttribute('aria-current', isCur ? 'page' : 'false');
          btn.title = `${d.name} · ${t.label}`;

          const node = document.createElement('span');
          node.className = `tb-rail-node ${idx === 0 ? 'is-dotted' : 'is-dot'}`;
          node.setAttribute('aria-hidden', 'true');
          btn.appendChild(node);

          const txt = document.createElement('span');
          txt.className = 'tb-rail-text';
          const ttl = document.createElement('span');
          ttl.className = 'tb-rail-title';
          ttl.textContent = t.label;
          txt.appendChild(ttl);
          if (idx === 0) {
            const sb = document.createElement('span');
            sb.className = 'tb-rail-sub';
            sb.textContent = d.empty ? 'Piso reservado' : 'Portada';
            txt.appendChild(sb);
          }
          btn.appendChild(txt);

          btn.addEventListener('click', () => this.navigate('dept', d.id, t.id));
          railEl.appendChild(btn);
        });
      } else if (displayGoal === 'repos') {
        railEl.style.setProperty('--tb-rail-accent', '#7C5CF2');
        if (!repos.length) {
          const empty = document.createElement('div');
          empty.className = 'tb-rail-empty';
          empty.textContent = 'Sin repositorios activos aún.';
          railEl.appendChild(empty);
        } else {
          REPO_RAIL_STEPS.forEach((step) => {
            const isCur =
              activeMode === 'proyecto' &&
              ((step.id === 'resumen' && (pRoute.view === 'repos' || (pRoute.view === 'repo' && pRoute.tab === 'resumen'))) ||
                (pRoute.view === 'repo' && pRoute.tab === step.id));
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tb-rail-row';
            btn.setAttribute('data-tb-rail-step', step.id);
            btn.setAttribute('aria-current', isCur ? 'page' : 'false');
            btn.title = step.num ? `${step.num} · ${step.label} — tecla ${step.num}` : `${step.label} (${activeRepo?.nombre || 'Repositorios'})`;

            const node = document.createElement('span');
            node.className = `tb-rail-node${step.dotted ? ' is-dotted' : ''}`;
            node.textContent = step.num || '';
            btn.appendChild(node);

            const txt = document.createElement('span');
            txt.className = 'tb-rail-text';
            const ttl = document.createElement('span');
            ttl.className = 'tb-rail-title';
            ttl.textContent = step.label;
            const sb = document.createElement('span');
            sb.className = 'tb-rail-sub';
            sb.textContent = step.sub;
            txt.append(ttl, sb);
            btn.appendChild(txt);

            const countVal = this.getStepCountValue(step.countKey, activeRepo);
            if (countVal !== null) {
              const pill = document.createElement('span');
              pill.className = 'tb-rail-count';
              pill.textContent = String(countVal);
              btn.appendChild(pill);
            }

            btn.addEventListener('click', () => {
              this.setRememberedGoal('repos');
              if (activeRepo) {
                this.setRememberedRepo(activeRepo.id);
                this.navigateProyecto('repo', activeRepo.id, step.id);
              } else {
                this.navigateProyecto('repos');
              }
            });
            railEl.appendChild(btn);
          });
        }
      } else {
        railEl.style.setProperty('--tb-rail-accent', '#42A9F2');
        FABRICA_RAIL_STEPS.forEach((step) => {
          const isCur = isFabricaActive && pRoute.tab === step.id;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tb-rail-row';
          btn.setAttribute('data-tb-rail-step', step.id);
          btn.setAttribute('aria-current', isCur ? 'page' : 'false');
          btn.title = step.num ? `${step.num} · ${step.label} — tecla ${step.num}` : `${step.label} · 1 · La fábrica`;

          const node = document.createElement('span');
          node.className = `tb-rail-node${step.dotted ? ' is-dotted' : ''}`;
          node.textContent = step.num || '';
          btn.appendChild(node);

          const txt = document.createElement('span');
          txt.className = 'tb-rail-text';
          const ttl = document.createElement('span');
          ttl.className = 'tb-rail-title';
          ttl.textContent = step.label;
          const sb = document.createElement('span');
          sb.className = 'tb-rail-sub';
          sb.textContent = step.sub;
          txt.append(ttl, sb);
          btn.appendChild(txt);

          const countVal = this.getStepCountValue(step.countKey, null);
          if (countVal !== null) {
            const pill = document.createElement('span');
            pill.className = 'tb-rail-count';
            pill.textContent = String(countVal);
            btn.appendChild(pill);
          }

          btn.addEventListener('click', () => {
            this.setRememberedGoal('fabrica');
            this.navigateProyecto('fabrica', step.id);
          });
          railEl.appendChild(btn);
        });
      }
    }

    // 6. Pisos de la oficina · cuadrícula 4 x 2 + Toda la oficina
    const pisosLbl = root.querySelector('#tb-pisos-lbl');
    if (pisosLbl) pisosLbl.textContent = `Pisos · ${this.departments.length}`;

    const overviewBtn = root.querySelector('#tb-btn-overview');
    if (overviewBtn) {
      overviewBtn.setAttribute('aria-current', activeMode === 'office' ? 'page' : 'false');
    }

    const floorsGrid = root.querySelector('#tb-floors-grid');
    if (floorsGrid) {
      floorsGrid.textContent = '';
      this.departments.forEach((d) => {
        const code = FLOOR_CODES.get(d.id) || initialsOf(d.name);
        const isFloorActive = activeMode === 'dept' && this.state.deptId === d.id;
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = `tb-floor-tile${isFloorActive ? ' is-active' : ''}`;
        tile.style.setProperty('--tb-floor-color', d.color);
        tile.setAttribute('data-tb-floor-tile', d.id);
        tile.setAttribute('aria-current', isFloorActive ? 'page' : 'false');
        tile.title = d.id === 'ai-engineering' ? `${d.name} · es 1 · La fábrica` : d.name;

        const codeSpan = document.createElement('span');
        codeSpan.textContent = code;
        const dot = document.createElement('span');
        dot.className = 'tb-floor-dot';
        dot.setAttribute('aria-hidden', 'true');
        tile.append(codeSpan, dot);

        tile.addEventListener('click', () => this.navigate('dept', d.id, 'resumen'));
        floorsGrid.appendChild(tile);
      });
    }

    // 7. Sincronizar insignia de la Bandeja y resultados de búsqueda
    this.updateSidebarBandejaBadge();
    this.renderSearchResults();
    requestAnimationFrame(() => this.syncRailShadows());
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
        const step = FABRICA_RAIL_STEPS.find((s) => s.id === r.tab);
        const stepPart = step ? (step.num ? `${step.num} · ${step.label}` : step.label) : r.tab;
        crumbLabel = `1 · La fábrica › ${stepPart}`;
        dotColor = '#42A9F2';
      } else if (r.view === 'repos') {
        crumbLabel = '2 · Repositorios';
        dotColor = '#7C5CF2';
      } else if (r.view === 'repo') {
        const repoObj = this.getReposList().find((rp) => rp.id === r.repoId);
        const repoName = repoObj?.nombre || r.repoId;
        const step = REPO_RAIL_STEPS.find((s) => s.id === r.tab);
        const stepPart = step ? (step.num ? `${step.num} · ${step.label}` : step.label) : r.tab;
        crumbLabel =
          r.tab === 'resumen'
            ? `2 · Repositorios › ${repoName}`
            : `2 · Repositorios › ${repoName} › ${stepPart}`;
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
