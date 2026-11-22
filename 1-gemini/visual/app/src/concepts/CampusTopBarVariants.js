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

export class CampusTopBarVariants {
  constructor(app) {
    this.app = app;
    this.navParam = new URLSearchParams(window.location.search).get('nav'); // '1' | '2' | null
    this.activeMenu = null; // 'campus' | 'departamentos' | 'dashboards' | 'ver' | null
    this.model2Selection = {
      category: 'campus',
      index: 0,
      item: null
    };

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
    return this.navParam === '1' || this.navParam === '2';
  }

  get model() {
    return this.navParam === '2' ? 2 : 1;
  }

  init() {
    if (!this.isEnabled) return;
    this.setupTopBarDOM();
    this.createFloatingMenuContainer();
    this.createSecondaryCicdStrip();
    this.bindGlobalShortcuts();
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
        <div class="flex items-center gap-0.5 bg-black/40 border border-white/10 rounded-lg p-0.5 font-mono text-[10px] mr-1">
          <a href="?concept=concept4&nav=1" class="px-2 py-0.5 rounded transition no-underline ${this.navParam === '1' ? 'bg-amber-500/35 text-amber-300 font-bold border border-amber-400/40' : 'text-slate-400 hover:text-white'}" title="Activar Modelo 1: Menús Grandes">Modelo 1</a>
          <a href="?concept=concept4&nav=2" class="px-2 py-0.5 rounded transition no-underline ${this.navParam === '2' ? 'bg-sky-500/35 text-sky-300 font-bold border border-sky-400/40' : 'text-slate-400 hover:text-white'}" title="Activar Modelo 2: Lista y Vista Previa">Modelo 2</a>
        </div>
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
    if (!this.isEnabled) return;
    const strip = document.getElementById('cicd-secondary-floating-bar');
    if (!strip) return;
    const isCicd = stageId === 'linea-cicd-campus' || this.app.currentConceptId === 'linea-cicd';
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

    if (this.model === 1) {
      this.renderModel1(container, menuKey);
    } else {
      this.renderModel2(container, menuKey);
    }
  }

  // =========================================================================
  // 4. MODELO 1: «BARRA CON MENÚS GRANDES»
  // =========================================================================

  renderModel1(container, menuKey) {
    if (menuKey === 'campus') {
      this.renderModel1Campus(container);
    } else if (menuKey === 'departamentos') {
      this.renderModel1Departamentos(container);
    } else if (menuKey === 'dashboards') {
      this.renderModel1Dashboards(container);
    } else if (menuKey === 'ver') {
      this.renderModel1Ver(container);
    }
  }

  renderModel1Campus(container) {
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

  renderModel1Departamentos(container) {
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

  renderModel1Dashboards(container) {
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
              <div class="pt-1.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-sky-300">
                <span class="truncate">${d.destText}</span>
                <span>↗</span>
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-dashboard-num]').forEach((card) => {
      card.addEventListener('click', () => {
        const num = parseInt(card.getAttribute('data-dashboard-num'), 10);
        const dash = DASHBOARDS_LISTA.find((d) => d.number === num);
        if (dash) this.executeDashboard(dash);
      });
    });
  }

  renderModel1Ver(container) {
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
        this.renderModel1Ver(container);
      });
    });
    document.getElementById('btn-ver-xray')?.addEventListener('click', () => {
      document.getElementById('btn-toggle-xray')?.click();
      this.renderModel1Ver(container);
    });
    document.getElementById('btn-ver-labels')?.addEventListener('click', () => {
      document.getElementById('btn-toggle-labels')?.click();
      this.renderModel1Ver(container);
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
  // 5. MODELO 2: «BARRA CON LISTA Y VISTA PREVIA» (MASTER-DETAIL)
  // =========================================================================

  renderModel2(container, menuKey) {
    if (menuKey === 'ver') {
      // El menú Ver mantiene su formato compacto
      this.renderModel1Ver(container);
      return;
    }

    this.model2Selection.category = menuKey;
    this.model2Selection.index = 0;

    container.innerHTML = `
      <div class="flex flex-col md:flex-row h-[70vh] max-h-[600px] bg-[#090d18]/95 backdrop-blur-xl">
        <!-- Columna Izquierda: Buscador + Lista compacta -->
        <div class="w-full md:w-[360px] flex flex-col border-b md:border-b-0 md:border-r border-white/10 bg-black/25">
          <div class="p-3 border-b border-white/10">
            <div class="relative">
              <input
                id="model2-search-input"
                type="text"
                placeholder="Filtrar ${menuKey} en vivo..."
                class="w-full px-3 py-1.5 pl-8 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400 transition"
              />
              <span class="absolute left-2.5 top-2 text-slate-400 text-xs">🔍</span>
            </div>
          </div>
          <div id="model2-items-list" class="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
            <!-- Rellenado dinámicamente -->
          </div>
        </div>

        <!-- Columna Derecha: Vista Previa y Confirmación -->
        <div id="model2-preview-pane" class="flex-1 flex flex-col justify-between p-5 overflow-y-auto">
          <!-- Rellenado dinámicamente según lo seleccionado -->
        </div>
      </div>
    `;

    const searchInput = document.getElementById('model2-search-input');
    searchInput?.focus();

    const updateList = (filterText = '') => {
      this.populateModel2List(filterText);
    };

    searchInput?.addEventListener('input', (e) => {
      updateList(e.target.value);
    });

    // Flechas de navegación y Enter
    searchInput?.addEventListener('keydown', (e) => {
      const items = this.getModel2FilteredItems(searchInput.value);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.model2Selection.index = Math.min(items.length - 1, this.model2Selection.index + 1);
        this.refreshModel2Selection(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.model2Selection.index = Math.max(0, this.model2Selection.index - 1);
        this.refreshModel2Selection(items);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const sel = items[this.model2Selection.index];
        if (sel) this.confirmModel2Travel(sel);
      }
    });

    updateList('');
  }

  getModel2FilteredItems(filterText = '') {
    const q = filterText.toLowerCase().trim();
    const cat = this.model2Selection.category;

    if (cat === 'campus') {
      const all = [];
      this.campusZones.forEach((z) => {
        z.items.forEach((it) => all.push({ ...it, zoneTitle: z.title, zoneColor: z.color }));
      });
      if (!q) return all;
      return all.filter((it) => it.name.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q) || it.zoneTitle.toLowerCase().includes(q));
    } else if (cat === 'departamentos') {
      const all = [...TORRE_DEPARTMENTS_META_4].reverse();
      if (!q) return all;
      return all.filter((d) => d.nombre.toLowerCase().includes(q) || d.pisos.toLowerCase().includes(q));
    } else if (cat === 'dashboards') {
      if (!q) return DASHBOARDS_LISTA;
      return DASHBOARDS_LISTA.filter((d) => d.name.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q) || String(d.number) === q);
    }
    return [];
  }

  populateModel2List(filterText = '') {
    const listEl = document.getElementById('model2-items-list');
    if (!listEl) return;
    const items = this.getModel2FilteredItems(filterText);
    listEl.innerHTML = '';

    if (items.length === 0) {
      listEl.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">Sin resultados</div>`;
      this.renderModel2Preview(null);
      return;
    }

    if (this.model2Selection.index >= items.length) {
      this.model2Selection.index = 0;
    }

    items.forEach((item, idx) => {
      const isSelected = idx === this.model2Selection.index;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `w-full text-left p-2 rounded-xl transition flex items-center justify-between gap-2 border cursor-pointer ${
        isSelected
          ? 'bg-amber-500/20 border-amber-400/50 text-white shadow-lg'
          : 'bg-white/[0.02] border-transparent hover:bg-white/10 text-slate-300 hover:text-white'
      }`;

      if (this.model2Selection.category === 'campus') {
        btn.innerHTML = `
          <div class="min-w-0">
            <div class="text-xs font-semibold truncate ${isSelected ? 'text-amber-300' : 'text-white'}">${item.name}</div>
            <div class="text-[10px] text-slate-400 truncate">${item.zoneTitle} · ${item.sub}</div>
          </div>
          <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${item.zoneColor}"></span>
        `;
      } else if (this.model2Selection.category === 'departamentos') {
        const officeMeta = this.office3DMap[item.id];
        btn.innerHTML = `
          <div class="min-w-0">
            <div class="text-xs font-semibold truncate ${isSelected ? 'text-amber-300' : 'text-white'}">${item.nombre}</div>
            <div class="text-[10px] text-slate-400 truncate">${item.pisos} · ${Math.round(item.yBottom)}m</div>
          </div>
          ${officeMeta ? `<span class="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px] font-mono font-bold shrink-0">3D</span>` : ''}
        `;
      } else if (this.model2Selection.category === 'dashboards') {
        btn.innerHTML = `
          <div class="min-w-0">
            <div class="text-xs font-semibold truncate ${isSelected ? 'text-amber-300' : 'text-white'}">${item.name}</div>
            <div class="text-[10px] text-slate-400 truncate">#${item.number} · ${item.destText}</div>
          </div>
          <span class="font-mono text-[10px] text-amber-400 font-bold">#${item.number}</span>
        `;
      }

      btn.addEventListener('click', () => {
        this.model2Selection.index = idx;
        this.refreshModel2Selection(items);
      });

      listEl.appendChild(btn);
    });

    this.renderModel2Preview(items[this.model2Selection.index]);
  }

  refreshModel2Selection(items) {
    const listEl = document.getElementById('model2-items-list');
    if (!listEl) return;
    const buttons = listEl.querySelectorAll('button');
    buttons.forEach((b, idx) => {
      const isSelected = idx === this.model2Selection.index;
      b.className = `w-full text-left p-2 rounded-xl transition flex items-center justify-between gap-2 border cursor-pointer ${
        isSelected
          ? 'bg-amber-500/20 border-amber-400/50 text-white shadow-lg'
          : 'bg-white/[0.02] border-transparent hover:bg-white/10 text-slate-300 hover:text-white'
      }`;
    });
    this.renderModel2Preview(items[this.model2Selection.index]);
  }

  renderModel2Preview(item) {
    const pane = document.getElementById('model2-preview-pane');
    if (!pane) return;

    if (!item) {
      pane.innerHTML = `<div class="text-slate-400 text-xs">Selecciona un elemento de la lista.</div>`;
      return;
    }

    const cat = this.model2Selection.category;

    if (cat === 'campus') {
      const cx = item.x !== undefined ? Math.round(item.x) : 0;
      const cz = item.z !== undefined ? Math.round(item.z) : 0;

      // Minimapa visual en SVG
      const mapW = 320;
      const mapH = 180;
      const scale = 0.11;
      const oX = mapW * 0.5;
      const oY = mapH * 0.45;
      const dotX = oX + cx * scale;
      const dotY = oY + cz * scale;

      pane.innerHTML = `
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <span class="px-2 py-0.5 rounded-md bg-white/10 text-xs font-mono font-bold" style="color: ${item.zoneColor}">
              Zona: ${item.zoneTitle}
            </span>
            <span class="font-mono text-xs text-slate-400">Coord: (${cx}, ${cz})</span>
          </div>

          <h3 class="font-title text-xl font-bold text-white tracking-wide">${item.name}</h3>
          <p class="text-xs text-slate-300 leading-relaxed">${item.sub}</p>

          <!-- Minimapa interactivo de vista previa -->
          <div class="relative w-full h-44 rounded-xl bg-black/60 border border-white/10 overflow-hidden flex items-center justify-center">
            <svg viewBox="0 0 ${mapW} ${mapH}" class="w-full h-full">
              <!-- Ejes de referencia -->
              <line x1="${oX}" y1="0" x2="${oX}" y2="${mapH}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
              <line x1="0" y1="${oY}" x2="${mapW}" y2="${oY}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
              <!-- Torre Central -->
              <circle cx="${oX}" cy="${oY}" r="12" fill="rgba(242,107,33,0.2)" stroke="#f26b21" stroke-width="1.2" />
              <text x="${oX}" y="${oY + 3.5}" text-anchor="middle" font-size="7" fill="#f26b21" font-weight="bold">TORRE</text>
              <!-- Punto Destino Pulsante -->
              <circle cx="${dotX}" cy="${dotY}" r="14" fill="${item.zoneColor}" fill-opacity="0.25" class="animate-ping" />
              <circle cx="${dotX}" cy="${dotY}" r="6" fill="${item.zoneColor}" stroke="#ffffff" stroke-width="1.5" />
            </svg>
            <div class="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 font-mono text-[9px] text-slate-400">
              Ubicación en campus
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-white/10 flex items-center justify-between">
          <span class="text-xs text-slate-400 font-mono">Presiona Enter o haz clic para viajar</span>
          <button id="btn-model2-confirm" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs tracking-wide shadow-xl transition flex items-center gap-2 cursor-pointer">
            <span>Ir a ${item.name}</span>
            <span>↵</span>
          </button>
        </div>
      `;
    } else if (cat === 'departamentos') {
      const officeMeta = this.office3DMap[item.id];
      const floorSpan = item.pEnd - item.pStart + 1;
      const pctBottom = ((item.yBottom / 590) * 100).toFixed(1);
      const pctHeight = ((item.height / 590) * 100).toFixed(1);

      pane.innerHTML = `
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <span class="px-2.5 py-0.5 rounded-md font-mono text-xs font-bold" style="background-color: ${item.color}25; color: ${item.color}; border: 1px solid ${item.color}60">
              ${item.pisos}
            </span>
            <span class="font-mono text-xs text-slate-400">Altura: ${Math.round(item.yBottom)}m a ${Math.round(item.yTop)}m</span>
          </div>

          <h3 class="font-title text-xl font-bold text-white tracking-wide">${item.nombre}</h3>
          <p class="text-xs text-slate-300">Rango vertical de ${floorSpan} pisos en la Torre DevMinus (770 m).</p>

          <!-- Silueta SVG de la Torre DevMinus destacando el bloque -->
          <div class="relative w-full h-44 rounded-xl bg-black/60 border border-white/10 p-3 flex items-center justify-center gap-6">
            <div class="relative w-16 h-36 bg-slate-900 border border-white/20 rounded-t-sm overflow-hidden flex flex-col justify-end">
              <!-- Aguja superior -->
              <div class="absolute -top-6 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-amber-400"></div>
              <!-- Piso destacado -->
              <div
                class="absolute left-0 right-0 border-y border-white"
                style="bottom: ${pctBottom}%; height: ${Math.max(6, pctHeight * 1.5)}%; background-color: ${item.color}; box-shadow: 0 0 12px ${item.color}"
              ></div>
            </div>

            <div class="flex flex-col gap-1 text-xs">
              <div class="font-mono text-amber-300 font-bold">${item.pisos}</div>
              <div class="text-white font-semibold">${item.nombre}</div>
              <div class="text-slate-400 font-mono text-[11px]">${floorSpan} plantas de oficinas</div>
              ${
                officeMeta
                  ? `<div class="mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold">★ Oficina 3D Interactiva Disponible</div>`
                  : `<div class="mt-2 text-slate-500 font-mono text-[10px]">Pisos de torre exterior</div>`
              }
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-white/10 flex items-center justify-between">
          <span class="text-xs text-slate-400 font-mono">Presiona Enter o haz clic para viajar</span>
          <button id="btn-model2-confirm" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-black font-bold text-xs tracking-wide shadow-xl transition flex items-center gap-2 cursor-pointer">
            <span>Ir al ${item.pisos}</span>
            <span>↵</span>
          </button>
        </div>
      `;
    } else if (cat === 'dashboards') {
      pane.innerHTML = `
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <span class="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/40 font-mono text-xs font-bold">
              Dashboard N.º ${item.number}
            </span>
            <span class="px-2 py-0.5 rounded bg-white/10 font-mono text-xs text-amber-400">${item.tag}</span>
          </div>

          <h3 class="font-title text-xl font-bold text-white tracking-wide">${item.name}</h3>

          <div class="p-3 rounded-xl bg-black/40 border border-white/10 flex flex-col gap-2">
            <div>
              <div class="font-mono text-[10px] uppercase font-bold text-sky-400 mb-0.5">¿Qué responde este dashboard?</div>
              <div class="text-xs text-slate-200 leading-relaxed font-sans">${item.whatItAnswers}</div>
            </div>
            <div class="pt-2 border-t border-white/5">
              <div class="font-mono text-[10px] uppercase font-bold text-slate-400 mb-0.5">¿Dónde se abre?</div>
              <div class="text-xs text-amber-200 font-mono">${item.destText}</div>
            </div>
          </div>

          <p class="text-xs text-slate-400 leading-relaxed">${item.summary}</p>
        </div>

        <div class="pt-4 border-t border-white/10 flex items-center justify-between">
          <span class="text-xs text-slate-400 font-mono">Presiona Enter para abrir</span>
          <button id="btn-model2-confirm" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-black font-bold text-xs tracking-wide shadow-xl transition flex items-center gap-2 cursor-pointer">
            <span>Abrir ${item.name}</span>
            <span>↵</span>
          </button>
        </div>
      `;
    }

    document.getElementById('btn-model2-confirm')?.addEventListener('click', () => {
      this.confirmModel2Travel(item);
    });
  }

  confirmModel2Travel(item) {
    const cat = this.model2Selection.category;
    if (cat === 'campus') {
      this.executeTravel({ type: item.type, id: item.id, phaseKey: item.phaseKey });
    } else if (cat === 'departamentos') {
      this.executeTravel({ type: 'department', deptId: item.id });
    } else if (cat === 'dashboards') {
      this.executeDashboard(item);
    }
  }

  // =========================================================================
  // 6. EJECUCIÓN DE VIAJES Y DISPARO DE PANELES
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

    if (dash.type === 'external_dashboard') {
      window.open(dash.url, '_blank');
    } else if (dash.action === 'openPanelAgentes') {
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
