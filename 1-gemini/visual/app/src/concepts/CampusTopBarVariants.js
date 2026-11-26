/**
 * ============================================================================
 * DEVMINUS · REORGANIZACIÓN DE LA BARRA SUPERIOR (MODELOS 1 Y 2)
 * ============================================================================
 * Implementa las variantes:
 *   ?concept=concept4&nav=1 -> Modelo 1: «Barra con menús grandes» (Concepto A refinado)
 *   ?concept=concept4&nav=2 -> Modelo 2: «Barra con lista y vista previa» (Master-detail)
 *
 * Sin &nav= (o valor distinto), la barra se mantiene exactamente como hoy.
 * Flota sobre la escena 3D, respeta márgenes y nunca tapa el riel izquierdo (56px),
 * el selector de pisos derecho (56px), el minimapa inferior ni el botón del helicóptero.
 */

import * as THREE from 'three';
import { DASHBOARDS_LISTA } from './dashboards_lista.js';
import { TORRE_DEPARTMENTS_META_4 } from './concept4_data.js';
import { CampusAtlasLateral } from './CampusAtlasLateral.js';

export class CampusTopBarVariants {
  constructor(app) {
    this.app = app;
    this.navParam = new URLSearchParams(window.location.search).get('nav'); // '1' | '2' | null
    this.activeMenu = null; // 'campus' | 'departamentos' | 'dashboards' | 'ver' | null

    // Estructura de las 6 zonas del campus
    this.campusZones = [
      {
        id: 'sede',
        title: 'Sede',
        color: '#f59e0b',
        items: [
          { id: 'rascacielos-corporativo', name: 'Torre DevMinus (770 m)', sub: 'Sede central · 140 pisos', type: 'stage', x: 0, z: 0 },
          { id: 'entrada-devminus', name: 'Entrada DEVMINUS', sub: 'Acceso monumental y pórticos', type: 'stage', x: -60, z: 785 }
        ]
      },
      {
        id: 'centro',
        title: 'Centro',
        color: '#5b9bd5',
        items: [
          { id: 'hangar-operaciones', name: 'Centro de Operaciones', sub: 'Hangar central de mando', type: 'stage', x: 0, z: 540 },
          { id: 'hangar-archivador', name: 'Archivador General', sub: 'Fichas técnicas y memoria', type: 'stage', x: -140, z: -140 },
          { id: 'hangar-memoria', name: 'Memoria', sub: 'Memoria semántica y RAG', type: 'stage', x: 140, z: -140 },
          { id: 'hangar-evals', name: 'Evals', sub: 'Evaluación continua y gates', type: 'stage', x: 140, z: 140 },
          { id: 'hangar-rag', name: 'RAG', sub: 'Indexación vectorial y contexto', type: 'stage', x: -140, z: 140 }
        ]
      },
      {
        id: 'construccion',
        title: 'Construcción',
        color: '#4f7cac',
        items: [
          { id: 'hangar-frontend-01', name: '01 · Frontend', sub: 'UI, React y componentes', type: 'stage', x: -443.2, z: 490 },
          { id: 'hangar-backend-02', name: '02 · Backend', sub: 'APIs, orquestación y endpoints', type: 'stage', x: -443.2, z: 215 },
          { id: 'hangar-db-03', name: '03 · Base de Datos', sub: 'Modelado relacional y esquemas', type: 'stage', x: -443.2, z: -60 },
          { id: 'bodega-harness', name: '04 · Arnés + Agente', sub: 'Contrato de ejecución y robot IA', type: 'stage', x: -443.2, z: -90 }
        ]
      },
      {
        id: 'entrega',
        title: 'Entrega · CI/CD',
        color: '#00d2ff',
        items: [
          { id: 'linea-cicd-campus', name: '05 · Línea CI/CD (GitHub Actions)', sub: 'Línea aérea de 840 m (18 estaciones)', type: 'stage', x: 540, z: 200 },
          { id: 'cicd-phase-A', name: 'Fase A · Arranque', sub: 'Estaciones 1 y 2 · Trigger & Checkout', type: 'cicd_phase', phaseKey: 'A', x: 540, z: -200 },
          { id: 'cicd-phase-B', name: 'Fase B · Quality Gate', sub: 'Estaciones 3 a 10 · Lint, tests y seguridad', type: 'cicd_phase', phaseKey: 'B', x: 540, z: -50 },
          { id: 'cicd-phase-C', name: 'Fase C · Build', sub: 'Estaciones 11 a 13 · Docker, binarios y push', type: 'cicd_phase', phaseKey: 'C', x: 540, z: 180 },
          { id: 'cicd-phase-D', name: 'Fase D · Deploy', sub: 'Estaciones 14 a 16 · Aprobación y canary', type: 'cicd_phase', phaseKey: 'D', x: 540, z: 360 },
          { id: 'cicd-phase-E', name: 'Fase E · Monitoring', sub: 'Estaciones 17 y 18 · Telemetría en vivo', type: 'cicd_phase', phaseKey: 'E', x: 540, z: 520 },
          { id: 'cicd-phase-T', name: 'Fase T · Reporting', sub: 'Pantalla final monumental de 90x50m', type: 'cicd_phase', phaseKey: 'T', x: 540, z: 620 }
        ]
      },
      {
        id: 'laboratorios',
        title: 'Laboratorios',
        color: '#3f7fe0',
        items: [
          { id: 'edificio-spacex', name: 'SpaceX (Grok)', sub: 'Laboratorio IA · Nave y robot Grok', type: 'stage', x: -839.2, z: -335 },
          { id: 'edificio-google', name: 'Google (Gemini)', sub: 'Laboratorio IA · Modelos multimodales', type: 'stage', x: -839.2, z: -60 },
          { id: 'edificio-openai', name: 'OpenAI (ChatGPT)', sub: 'Laboratorio IA · GPT reasoning y codegen', type: 'stage', x: -839.2, z: 215 },
          { id: 'edificio-anthropic', name: 'Anthropic (Claude)', sub: 'Laboratorio IA · Sonnet y Opus tooling', type: 'stage', x: -839.2, z: 490 },
          { id: 'edificio-binance', name: 'Binance Core', sub: 'Laboratorio IA · Infraestructura blockchain', type: 'stage', x: -839.2, z: 765 }
        ]
      },
      {
        id: 'frameworks',
        title: 'Frameworks IA',
        color: '#8e7cc3',
        items: [
          { id: 'campus-frameworks-main', name: 'Campus Frameworks · Principal', sub: 'Hangar central de 60 m con patio de honor', type: 'stage', x: 1000, z: 40 },
          { id: 'campus-langchain', name: 'LangChain', sub: 'Composición de cadenas y herramientas', type: 'stage', x: 914, z: 180 },
          { id: 'campus-langgraph', name: 'LangGraph', sub: 'Grafos cíclicos con estado persistente', type: 'stage', x: 1086, z: 180 },
          { id: 'campus-langfuse', name: 'Langfuse', sub: 'Observabilidad de traces y latencia', type: 'stage', x: 914, z: 320 },
          { id: 'campus-langsmith', name: 'LangSmith', sub: 'Evals y dataset benchmarks en nube', type: 'stage', x: 1086, z: 320 }
        ]
      }
    ];

    // Mapeo de oficinas 3D navegables por departamento
    this.office3DMap = {
      'ai-engineering': { concept: 'oficina-ai', name: 'AI Engineering y LLMOps' },
      'frontend-ux': { concept: 'oficina-frontend', name: 'Frontend' },
      'backend-apis': { concept: 'oficina-backend', name: 'Backend' },
      'qa-pruebas': { concept: 'oficina-qa', name: 'QA y pruebas' },
      'seguridad': { concept: 'oficina-ciberseguridad&diseno=travertino', name: 'Ciberseguridad' }
    };
  }

  get isEnabled() {
    return this.app.currentConceptId === 'concept4' || this.navParam === '1' || this.navParam === '2';
  }

  get isAtlasActive() {
    return (
      this.isEnabled &&
      this.navParam !== '1' &&
      this.navParam !== '2' &&
      !this.app.conceptConfig?.isDepartmentOffice
    );
  }

  get model() {
    return this.isAtlasActive ? 'atlas' : 1;
  }

  init() {
    this.createSecondaryCicdStrip();

    if (this.isAtlasActive) {
      this.applyAtlasUI();
      return;
    }

    if (this.isEnabled && (this.navParam === '1' || this.navParam === '2')) {
      this.setupTopBarDOM();
      this.createFloatingMenuContainer();
      this.bindGlobalShortcuts();
    }
  }

  /**
   * Aplica de forma idempotente la interfaz del Atlas Lateral en Campus (concept4)
   */
  applyAtlasUI() {
    if (!this.atlas) {
      this.atlas = new CampusAtlasLateral(this.app, this);
    }
    this.atlas.init();

    // Asegurar que elementos antiguos queden ocultos
    const oldMenuContainer = document.getElementById('topbar-floating-menu-container');
    if (oldMenuContainer) oldMenuContainer.classList.add('hidden');

    const strip = document.getElementById('cicd-secondary-floating-bar');
    if (strip) {
      strip.classList.add('hidden');
      strip.classList.remove('flex');
    }
  }

  /**
   * Restaura la interfaz propia cuando se entra a una oficina 3D
   */
  restoreOfficeUI() {
    if (this.atlas) {
      this.atlas.closeExplorer(false);
    }

    // Ocultar riel y drawer del atlas
    const rail = document.getElementById('sector-rail-wrapper');
    if (rail) {
      rail.classList.add('hidden');
      rail.classList.remove('md:flex');
      rail.innerHTML = '';
    }

    const drawer = document.getElementById('sector-drawer');
    if (drawer) {
      drawer.classList.add('hidden');
      drawer.classList.remove('flex');
    }

    // Ocultar franja secundaria de CI/CD
    const strip = document.getElementById('cicd-secondary-floating-bar');
    if (strip) {
      strip.classList.add('hidden');
      strip.classList.remove('flex');
    }

    const topBar = document.getElementById('hud-top-bar');
    if (topBar) {
      // Restaurar controles visibles en oficinas
      const viewsDropdown = document.getElementById('views-dropdown-container');
      if (viewsDropdown) viewsDropdown.classList.remove('hidden');

      const btnOpenTablero = document.getElementById('btn-open-tablero-top');
      if (btnOpenTablero) btnOpenTablero.classList.remove('hidden');

      const timePresetContainer = topBar.querySelector('.lg\\:inline-flex');
      if (timePresetContainer) timePresetContainer.classList.remove('hidden');

      const utilityContainer = topBar.querySelector('.xl\\:flex');
      if (utilityContainer) utilityContainer.classList.remove('hidden');

      // Botón buscar compacto tradicional si existía
      const searchBtn = document.getElementById('btn-quick-search-top');
      if (searchBtn) {
        searchBtn.className = 'w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 hover:text-white transition flex items-center justify-center shrink-0 cursor-pointer shadow-md';
        searchBtn.setAttribute('aria-label', 'Buscar (Ctrl+K)');
        searchBtn.innerHTML = `
          <svg class="w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        `;
      }
    }
  }

  onNavRecorded(entry) {
    this.atlas?.onNavRecorded?.(entry);
  }

  onConceptLoaded(conceptId) {
    const isOffice = Boolean(this.app.conceptConfig?.isDepartmentOffice);
    if (this.isAtlasActive) {
      this.applyAtlasUI();
    } else if (isOffice) {
      this.restoreOfficeUI();
    } else if (this.atlas) {
      this.atlas.closeExplorer(false);
    }
  }

  onFavoritesChanged() {
    this.atlas?.onFavoritesChanged?.();
  }

  onBreadcrumbClick(label, idx, entry) {
    if (this.atlas) {
      this.atlas.onBreadcrumbClick(label, idx, entry);
    } else if (idx === 0) {
      this.app.navigation?.goHome();
    }
  }

  executeDashboardByNumber(num) {
    const dash = DASHBOARDS_LISTA.find((d) => Number(d.number) === Number(num));
    if (dash) {
      this.atlas?.closeExplorer?.(false);
      this.executeDashboard(dash);
    }
  }

  // =========================================================================
  // 1. REESTRUCTURACIÓN DEL DOM DE LA BARRA SUPERIOR
  // =========================================================================

  setupTopBarDOM() {
    const topBar = document.getElementById('hud-top-bar');
    if (!topBar) return;

    // A. Reemplazar el botón ancho "Ir a... Ctrl+K" por un icono compacto de lupa
    const oldQuickSearch = document.getElementById('btn-quick-search-top');
    if (oldQuickSearch) {
      oldQuickSearch.className = 'w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 hover:text-white transition flex items-center justify-center shrink-0 cursor-pointer shadow-md';
      oldQuickSearch.title = 'Buscar en todo el mapa (Ctrl+K o /)';
      oldQuickSearch.innerHTML = `
        <svg class="w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      `;
    }

    // B. Ocultar los botones antiguos que ahora se absorben en las pestañas
    const btnOpenTablero = document.getElementById('btn-open-tablero-top');
    if (btnOpenTablero) btnOpenTablero.classList.add('hidden');

    const viewsDropdown = document.getElementById('views-dropdown-container');
    if (viewsDropdown) viewsDropdown.classList.add('hidden');

    // Ocultar controles directos de atmósfera y utilidades en barra principal (pasan a menú "Ver")
    const timePresetContainer = topBar.querySelector('.lg\\:inline-flex');
    if (timePresetContainer) timePresetContainer.classList.add('hidden');

    const utilityContainer = topBar.querySelector('.xl\\:flex');
    if (utilityContainer) utilityContainer.classList.add('hidden');

    // Ocultar selector de diseño frontend y controles cicd directos de la barra principal
    const cicdDirect = document.getElementById('cicd-controls-bar');
    if (cicdDirect) cicdDirect.classList.add('hidden');

    // C. Insertar contenedor de pestañas principales en el centro de la barra
    let navTabs = document.getElementById('topbar-nav-tabs');
    if (!navTabs) {
      navTabs = document.createElement('div');
      navTabs.id = 'topbar-nav-tabs';
      navTabs.className = 'flex items-center gap-1.5 shrink-0 bg-white/5 border border-white/10 rounded-xl p-1';

      navTabs.innerHTML = `
        <button id="navtab-campus" type="button" class="nav-main-tab px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 transition flex items-center gap-1.5 cursor-pointer">
          <span>Campus</span>
          <span class="text-[10px] text-slate-400">▾</span>
        </button>
        <button id="navtab-departamentos" type="button" class="nav-main-tab px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 transition flex items-center gap-1.5 cursor-pointer">
          <span>Departamentos</span>
          <span class="text-[10px] text-slate-400">▾</span>
        </button>
        <button id="navtab-dashboards" type="button" class="nav-main-tab px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 transition flex items-center gap-1.5 cursor-pointer">
          <span>Dashboards</span>
          <span class="text-[10px] text-slate-400">▾</span>
        </button>
      `;

      // Insertar antes del lado derecho
      topBar.appendChild(navTabs);
    }

    // D. Insertar botón "Ver" en el extremo derecho
    let btnVer = document.getElementById('navtab-ver');
    if (!btnVer) {
      btnVer = document.createElement('button');
      btnVer.id = 'navtab-ver';
      btnVer.type = 'button';
      btnVer.className = 'px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-medium text-slate-200 hover:text-white transition flex items-center gap-1.5 cursor-pointer shadow-md ml-auto';
      btnVer.innerHTML = `
        <svg class="w-3.5 h-3.5 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
        <span>Ver</span>
        <span class="text-[10px] text-slate-400">▾</span>
      `;
      topBar.appendChild(btnVer);
    }

    // E. Escuchadores de las pestañas
    document.getElementById('navtab-campus')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMenu('campus');
    });
    document.getElementById('navtab-departamentos')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMenu('departamentos');
    });
    document.getElementById('navtab-dashboards')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMenu('dashboards');
    });
    document.getElementById('navtab-ver')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMenu('ver');
    });

    // Clic fuera cierra el menú
    document.addEventListener('click', (e) => {
      const container = document.getElementById('topbar-floating-menu-container');
      const tabs = document.getElementById('topbar-nav-tabs');
      const btnV = document.getElementById('navtab-ver');
      if (
        this.activeMenu &&
        container &&
        !container.contains(e.target) &&
        !tabs?.contains(e.target) &&
        !btnV?.contains(e.target)
      ) {
        this.closeMenu();
      }
    });
  }

  // =========================================================================
  // 2. CONTENEDOR DEL MENÚ FLOTANTE Y SEGUNDA FRANJA CI/CD
  // =========================================================================

  createFloatingMenuContainer() {
    let menuEl = document.getElementById('topbar-floating-menu-container');
    if (!menuEl) {
      menuEl = document.createElement('div');
      menuEl.id = 'topbar-floating-menu-container';
      // MÁRGENES ESTRICTOS: left-18 (72px) y right-18 (72px) para NUNCA tapar el riel izquierdo ni el selector de pisos
      // max-h controlado para nunca tapar el minimapa ni el helicóptero
      menuEl.className = 'hidden fixed top-16 left-[72px] right-[72px] max-w-[1360px] mx-auto z-40 rounded-2xl hud-glass-strong shadow-2xl border border-white/15 overflow-hidden transition-all duration-200 pointer-events-auto';
      document.body.appendChild(menuEl);
    }
  }

  createSecondaryCicdStrip() {
    let strip = document.getElementById('cicd-secondary-floating-bar');
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'cicd-secondary-floating-bar';
      strip.className = 'hidden fixed top-[68px] left-1/2 -translate-x-1/2 z-20 items-center gap-1.5 px-3 py-1 rounded-xl hud-glass-strong border border-cyan-500/40 shadow-xl pointer-events-auto transition-all';
      strip.innerHTML = `
        <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 mr-1 flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
          05 · CI/CD
        </span>
        <div class="h-3.5 w-px bg-white/20"></div>
        <span class="text-[10px] uppercase font-bold text-slate-300">Fases:</span>
        <div class="flex items-center gap-1">
          <button data-strip-phase="A" class="px-2 py-0.5 rounded text-[11px] font-bold text-white bg-[#0a5cff]/80 hover:bg-[#0a5cff] transition">A</button>
          <button data-strip-phase="B" class="px-2 py-0.5 rounded text-[11px] font-bold text-white bg-[#d81b60]/80 hover:bg-[#d81b60] transition">B</button>
          <button data-strip-phase="C" class="px-2 py-0.5 rounded text-[11px] font-bold text-white bg-[#e09b00]/80 hover:bg-[#e09b00] transition">C</button>
          <button data-strip-phase="D" class="px-2 py-0.5 rounded text-[11px] font-bold text-white bg-[#0097b2]/80 hover:bg-[#0097b2] transition">D</button>
          <button data-strip-phase="E" class="px-2 py-0.5 rounded text-[11px] font-bold text-white bg-[#6d4aff]/80 hover:bg-[#6d4aff] transition">E</button>
          <button data-strip-phase="T" class="px-2 py-0.5 rounded text-[11px] font-bold text-white bg-[#3a4352] hover:bg-[#4a5568] transition">T</button>
        </div>
        <div class="h-3.5 w-px bg-white/20 mx-1"></div>
        <span class="text-[10px] uppercase font-bold text-slate-300">Escenarios:</span>
        <div class="flex items-center gap-1">
          <button data-strip-scenario="pass" class="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/25 text-emerald-300 border border-emerald-400/50 hover:bg-emerald-500/40 transition">▶ Aprobado</button>
          <button data-strip-scenario="fail" class="px-2 py-0.5 rounded text-[11px] font-medium text-slate-300 hover:text-white hover:bg-red-500/20 transition">⚠ Falla evals</button>
          <button data-strip-scenario="roll" class="px-2 py-0.5 rounded text-[11px] font-medium text-slate-300 hover:text-white hover:bg-purple-500/20 transition">↶ Rollback</button>
        </div>
        <div class="h-3.5 w-px bg-white/20 mx-1"></div>
        <button id="btn-strip-cicd-neighbors" class="px-2 py-0.5 rounded text-[11px] font-medium bg-white/10 text-slate-200 border border-white/20 hover:bg-white/20 transition">
          🏢 Ver vecinos
        </button>
      `;
      document.body.appendChild(strip);

      // Eventos de la franja secundaria
      strip.querySelectorAll('[data-strip-phase]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = btn.getAttribute('data-strip-phase');
          this.app.navigation?.selectCicdPhase(p, true);
        });
      });
      strip.querySelectorAll('[data-strip-scenario]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const s = btn.getAttribute('data-strip-scenario');
          this.app.builder?.cicdLine?.applyScenario?.(s);
        });
      });
      document.getElementById('btn-strip-cicd-neighbors')?.addEventListener('click', () => {
        if (this.app.builder?.cicdLine) {
          const visible = !this.app.builder.cicdLine.neighborsVisible;
          this.app.builder.cicdLine.setNeighborsVisibility(visible);
        }
      });
    }
  }

  onStageChanged(stageId) {
    const strip = document.getElementById('cicd-secondary-floating-bar');
    if (!strip) return;
    const isCicd =
      (this.app.currentConceptId === 'concept4' && stageId === 'linea-cicd-campus') ||
      this.app.currentConceptId === 'linea-cicd';
    strip.classList.toggle('hidden', !isCicd);
    strip.classList.toggle('flex', isCicd);
  }

  // =========================================================================
  // 3. CONTROL DE APERTURA Y CIERRE DE MENÚS
  // =========================================================================

  toggleMenu(menuKey) {
    if (this.activeMenu === menuKey) {
      this.closeMenu();
    } else {
      this.openMenu(menuKey);
    }
  }

  closeMenu() {
    this.activeMenu = null;
    const container = document.getElementById('topbar-floating-menu-container');
    if (container) {
      container.classList.add('hidden');
      container.innerHTML = '';
    }
    this.highlightActiveTab(null);
  }

  highlightActiveTab(menuKey) {
    const tabs = ['campus', 'departamentos', 'dashboards', 'ver'];
    tabs.forEach((k) => {
      const btn = document.getElementById(k === 'ver' ? 'navtab-ver' : `navtab-${k}`);
      if (!btn) return;
      const isActive = k === menuKey;
      btn.classList.toggle('bg-white/20', isActive);
      btn.classList.toggle('text-white', isActive);
      btn.classList.toggle('border-amber-400/50', isActive);
    });
  }

  openMenu(menuKey) {
    this.activeMenu = menuKey;
    this.highlightActiveTab(menuKey);
    const container = document.getElementById('topbar-floating-menu-container');
    if (!container) return;

    container.classList.remove('hidden');
    this.renderMenu(container, menuKey);
  }

  // =========================================================================
  // 4. MENÚS FLOTANTES DEFINITIVOS (MODELO 1 · MENÚS GRANDES)
  // =========================================================================

  renderMenu(container, menuKey) {
    if (menuKey === 'campus') {
      this.renderMenuCampus(container);
    } else if (menuKey === 'departamentos') {
      this.renderMenuDepartamentos(container);
    } else if (menuKey === 'dashboards') {
      this.renderMenuDashboards(container);
    } else if (menuKey === 'ver') {
      this.renderMenuVer(container);
    }
  }

  renderMenuCampus(container) {
    container.innerHTML = `
      <div class="p-4 bg-[#090d18]/95 backdrop-blur-xl">
        <div class="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
            <span class="font-title text-sm font-bold text-white tracking-wide">Campus Sovereign Cyber-Foundry</span>
            <span class="text-xs text-slate-400 font-mono">· 6 Zonas Operativas</span>
          </div>
          <span class="text-[11px] text-slate-400 font-mono">Clic directo para viajar</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          ${this.campusZones
            .map((zone) => `
              <div class="flex flex-col gap-1.5 p-2 rounded-xl bg-white/[0.03] border border-white/10">
                <div class="font-title text-xs font-bold uppercase tracking-wider pb-1 mb-1 border-b border-white/10 flex items-center justify-between" style="color: ${zone.color}">
                  <span>${zone.title}</span>
                  <span class="font-mono text-[10px] text-slate-500">${zone.items.length}</span>
                </div>
                <div class="flex flex-col gap-1">
                  ${zone.items
                    .map(
                      (item) => `
                    <button
                      type="button"
                      data-model1-nav="${item.type}"
                      data-target-id="${item.id}"
                      data-phase-key="${item.phaseKey || ''}"
                      class="w-full text-left p-1.5 rounded-lg hover:bg-white/10 border border-transparent hover:border-white/15 transition flex flex-col group cursor-pointer"
                    >
                      <span class="text-xs font-semibold text-white group-hover:text-amber-300 transition truncate">${item.name}</span>
                      <span class="text-[10px] text-slate-400 truncate">${item.sub}</span>
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `)
            .join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-model1-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-model1-nav');
        const targetId = btn.getAttribute('data-target-id');
        const phaseKey = btn.getAttribute('data-phase-key');
        this.executeTravel({ type, id: targetId, phaseKey });
      });
    });
  }

  renderMenuDepartamentos(container) {
    const depts = [...TORRE_DEPARTMENTS_META_4].reverse(); // De arriba abajo (P140 -> P1)

    container.innerHTML = `
      <div class="p-4 bg-[#090d18]/95 backdrop-blur-xl">
        <div class="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-sky-400"></span>
            <span class="font-title text-sm font-bold text-white tracking-wide">Torre DevMinus · 140 Pisos</span>
            <span class="text-xs text-slate-400 font-mono">· 590 m cuerpo / 770 m aguja · 13 Departamentos</span>
          </div>
          <span class="text-[11px] text-slate-400 font-mono">De arriba hacia abajo</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-[65vh] overflow-y-auto pr-1">
          ${depts
            .map((d) => {
              const officeMeta = this.office3DMap[d.id];
              return `
              <div
                data-dept-id="${d.id}"
                data-floor="${d.pStart}"
                class="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 transition flex flex-col justify-between gap-2 group cursor-pointer"
              >
                <div>
                  <div class="flex items-center justify-between gap-1 mb-1">
                    <span class="px-1.5 py-0.5 rounded bg-black/40 border border-white/15 font-mono text-[11px] font-bold" style="color: ${d.color}">
                      ${d.pisos}
                    </span>
                    <span class="font-mono text-[10px] text-slate-400">${Math.round(d.yBottom)}–${Math.round(d.yTop)} m</span>
                  </div>
                  <div class="text-xs font-bold text-white group-hover:text-amber-300 transition leading-snug">
                    ${d.nombre}
                  </div>
                </div>
                <div class="flex items-center justify-between pt-1 border-t border-white/5">
                  <span class="text-[10px] text-slate-400 font-mono">${d.pEnd - d.pStart + 1} pisos</span>
                  ${
                    officeMeta
                      ? `<a href="?concept=${officeMeta.concept}" class="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 text-[10px] font-bold font-mono no-underline transition" title="Recorrer oficina 3D por dentro">Oficina 3D</a>`
                      : `<span class="text-[10px] text-slate-500 font-mono">Piso torre</span>`
                  }
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-dept-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return; // Permitir link directo a oficina
        const deptId = card.getAttribute('data-dept-id');
        this.executeTravel({ type: 'department', deptId });
      });
    });
  }

  renderMenuDashboards(container) {
    container.innerHTML = `
      <div class="p-4 bg-[#090d18]/95 backdrop-blur-xl">
        <div class="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
            <span class="font-title text-sm font-bold text-white tracking-wide">Dashboards y Monitores (0 a 13)</span>
            <span class="text-xs text-slate-400 font-mono">· Consolas de Telemetría</span>
          </div>
          <div class="flex items-center gap-2">
            <a
              href="http://localhost:5174/?route=inicio"
              target="_blank"
              class="px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-xs font-semibold text-sky-200 no-underline transition flex items-center gap-1"
            >
              <span>Abrir dashboard principal ↗</span>
            </a>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-[65vh] overflow-y-auto pr-1">
          ${DASHBOARDS_LISTA.map(
            (d) => `
            <div
              data-dashboard-num="${d.number}"
              class="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 transition flex flex-col justify-between gap-1.5 group cursor-pointer"
            >
              <div>
                <div class="flex items-center justify-between gap-1 mb-1">
                  <span class="px-1.5 py-0.5 rounded bg-black/40 border border-white/15 font-mono text-[11px] font-bold text-amber-300">
                    N.º ${d.number}
                  </span>
                  <span class="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono text-[9px] font-semibold">
                    ${d.tag}
                  </span>
                </div>
                <div class="text-xs font-bold text-white group-hover:text-amber-300 transition leading-snug">
                  ${d.name}
                </div>
                <div class="text-[10px] text-slate-400 mt-1 line-clamp-2">
                  ${d.summary}
                </div>
              </div>
              <div class="pt-1.5 border-t border-white/5 flex items-center justify-between gap-1.5 text-[10px] font-mono text-sky-300">
                <span class="truncate">${d.destText}</span>
                <div class="flex items-center gap-1.5 shrink-0">
                  ${
                    d.secondaryAction
                      ? `<button type="button" data-dashboard-secondary="${d.number}" class="px-1.5 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 text-[9px] font-bold font-mono transition cursor-pointer" title="Volar a la pantalla monumental de 90 × 50 m en la escena 3D">${d.secondaryLabel || 'Ver en la escena 3D'}</button>`
                      : ''
                  }
                  <span>↗</span>
                </div>
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-dashboard-secondary]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const num = parseInt(btn.getAttribute('data-dashboard-secondary'), 10);
        const dash = DASHBOARDS_LISTA.find((d) => d.number === num);
        if (dash && dash.secondaryAction) {
          this.executeDashboard({ ...dash, type: '3d_screen', action: dash.secondaryAction });
        }
      });
    });

    container.querySelectorAll('[data-dashboard-num]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-dashboard-secondary]')) return;
        const num = parseInt(card.getAttribute('data-dashboard-num'), 10);
        const dash = DASHBOARDS_LISTA.find((d) => d.number === num);
        if (dash) this.executeDashboard(dash);
      });
    });
  }

  renderMenuVer(container) {
    const curAtm = this.app.currentAtmosphere || 'noon';

    container.innerHTML = `
      <div class="p-4 bg-[#090d18]/95 backdrop-blur-xl max-w-md ml-auto">
        <div class="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
          <span class="font-title text-xs font-bold uppercase tracking-wider text-white">Menú Ver</span>
          <span class="text-[10px] text-slate-400 font-mono">Entorno y Pantalla</span>
        </div>

        <!-- Atmósfera -->
        <div class="mb-3">
          <div class="text-[10px] font-mono uppercase text-slate-400 mb-1.5">Atmósfera</div>
          <div class="grid grid-cols-3 gap-1.5">
            <button data-ver-atm="noon" class="px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${curAtm === 'noon' ? 'bg-amber-500/25 text-amber-200 border-amber-400/50' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}">Mediodía</button>
            <button data-ver-atm="sunset" class="px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${curAtm === 'sunset' ? 'bg-amber-500/25 text-amber-200 border-amber-400/50' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}">Atardecer</button>
            <button data-ver-atm="night" class="px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${curAtm === 'night' ? 'bg-amber-500/25 text-amber-200 border-amber-400/50' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}">Noche</button>
          </div>
        </div>

        <!-- Visualización -->
        <div class="mb-3">
          <div class="text-[10px] font-mono uppercase text-slate-400 mb-1.5">Visualización</div>
          <div class="flex flex-col gap-1">
            <button id="btn-ver-xray" class="w-full text-left px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 flex items-center justify-between transition">
              <span>Techos retráctiles (X-Ray)</span>
              <span class="font-mono text-[10px] ${this.app.globalXRayMode ? 'text-amber-400 font-bold' : 'text-slate-500'}">${this.app.globalXRayMode ? 'ON' : 'OFF'}</span>
            </button>
            <button id="btn-ver-labels" class="w-full text-left px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 flex items-center justify-between transition">
              <span>Etiquetas flotantes 3D</span>
              <span class="font-mono text-[10px] ${this.app.showLabels ? 'text-amber-400 font-bold' : 'text-slate-500'}">${this.app.showLabels ? 'ON' : 'OFF'}</span>
            </button>
            <button id="btn-ver-cinematic" class="w-full text-left px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 flex items-center justify-between transition">
              <span>Modo cinemático (Ocultar UI)</span>
              <span class="font-mono text-[10px] text-slate-400">Tecla H</span>
            </button>
          </div>
        </div>

        <!-- Herramientas -->
        <div class="mb-3">
          <div class="text-[10px] font-mono uppercase text-slate-400 mb-1.5">Herramientas</div>
          <div class="grid grid-cols-2 gap-1.5">
            <button id="btn-ver-screenshot" class="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 flex items-center justify-center gap-1.5 transition">
              <span>📷 Captura HD</span>
            </button>
            <button id="btn-ver-shortcuts" class="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-amber-300 font-semibold flex items-center justify-center gap-1 transition">
              <span>⌨ Atajos (?)</span>
            </button>
          </div>
        </div>

        <!-- Versiones anteriores -->
        <div class="pt-2 border-t border-white/10">
          <div class="text-[10px] font-mono uppercase text-slate-400 mb-1.5">Versiones anteriores (Conceptos 1 a 3)</div>
          <div class="flex flex-col gap-1">
            <a href="?concept=concept1" class="px-2.5 py-1 rounded-lg hover:bg-white/10 text-xs text-slate-300 flex items-center justify-between no-underline transition">
              <span>Concepto 1 · Isla Costera</span>
              <span class="font-mono text-[10px] text-slate-500">C1</span>
            </a>
            <a href="?concept=concept2" class="px-2.5 py-1 rounded-lg hover:bg-white/10 text-xs text-slate-300 flex items-center justify-between no-underline transition">
              <span>Concepto 2 · Desierto 1.5 km</span>
              <span class="font-mono text-[10px] text-slate-500">C2</span>
            </a>
            <a href="?concept=concept3" class="px-2.5 py-1 rounded-lg hover:bg-white/10 text-xs text-slate-300 flex items-center justify-between no-underline transition">
              <span>Concepto 3 · Herradura</span>
              <span class="font-mono text-[10px] text-slate-500">C3</span>
            </a>
          </div>
        </div>
      </div>
    `;

    // Eventos de Ver
    container.querySelectorAll('[data-ver-atm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const atm = btn.getAttribute('data-ver-atm');
        this.app.applyAtmospherePreset(atm);
        this.renderMenuVer(container);
      });
    });
    document.getElementById('btn-ver-xray')?.addEventListener('click', () => {
      document.getElementById('btn-toggle-xray')?.click();
      this.renderMenuVer(container);
    });
    document.getElementById('btn-ver-labels')?.addEventListener('click', () => {
      document.getElementById('btn-toggle-labels')?.click();
      this.renderMenuVer(container);
    });
    document.getElementById('btn-ver-cinematic')?.addEventListener('click', () => {
      this.closeMenu();
      document.getElementById('btn-toggle-cinematic')?.click();
    });
    document.getElementById('btn-ver-screenshot')?.addEventListener('click', () => {
      this.closeMenu();
      document.getElementById('btn-screenshot-hd')?.click();
    });
    document.getElementById('btn-ver-shortcuts')?.addEventListener('click', () => {
      this.closeMenu();
      this.app.navigation?.openShortcutsHelp();
    });
  }

  // =========================================================================
  // 5. EJECUCIÓN DE VIAJES Y DISPARO DE PANELES
  // =========================================================================

  executeTravel({ type, id, phaseKey, deptId }) {
    this.closeMenu();

    if (type === 'stage' && id) {
      this.app.selectStage(id, false);
    } else if (type === 'cicd_phase' && phaseKey) {
      this.app.navigation?.selectCicdPhase(phaseKey, true);
    } else if (type === 'department' && deptId) {
      this.app.navigation?.flyToTowerDepartment(deptId);
    }
  }

  executeDashboard(dash) {
    this.closeMenu();
    if (!dash || dash.porCrear || dash.isPorCrear) return;

    if (dash.type === 'external_dashboard') {
      const urlToOpen = dash.targetUrl || dash.url;
      if (urlToOpen) {
        window.open(urlToOpen, '_blank', 'noopener');
      }
      return;
    }

    try {
      const locUrl = new URL(window.location.href);
      if (dash.departamento) {
        locUrl.searchParams.set('departamento', dash.departamento);
      } else {
        locUrl.searchParams.delete('departamento');
      }
      window.history.replaceState({}, '', locUrl.toString());
    } catch (_e) {}

    if (dash.action === 'openPanelAgentes') {
      this.app.panelAgentesModal?.open();
    } else if (dash.action === 'openArchivadorModal') {
      this.app.openArchivadorModal?.();
    } else if (dash.action === 'openDecisionesWidget') {
      this.app.tableroOverlay?.open('#decisiones');
    } else if (dash.action === 'openTableroAgentes') {
      this.app.tableroOverlay?.open();
    } else if (dash.action === 'flyToCicdScreen') {
      // Vuelo a la pantalla final de la línea CI/CD
      const camPos = new THREE.Vector3(540, 45, 720);
      const lookTarget = new THREE.Vector3(540, 35, 620);
      this.app.flyToView(camPos, lookTarget, false);
      this.app.navigation?.recordNav({
        type: 'cicd_screen',
        id: 'cicd-pantalla-final',
        label: 'CI/CD · Pantalla Final (Fase T)',
        crumbs: ['Campus', '05 · CI/CD', 'Pantalla Final'],
        ir: 'linea-cicd-campus'
      });
    } else if (dash.action === 'flyToMemoriaEvals') {
      this.app.applyViewPreset('memoria');
    }
  }

  // =========================================================================
  // 7. ATAJOS DE TECLADO GLOBALES
  // =========================================================================

  bindGlobalShortcuts() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.activeMenu) {
        this.closeMenu();
      }
    });
  }
}
