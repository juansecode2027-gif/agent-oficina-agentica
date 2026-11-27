/**
 * ============================================================================
 * DEVMINUS · ATLAS LATERAL (NAVEGACIÓN POR DEFECTO DEL CAMPUS CONCEPTO 4)
 * ============================================================================
 * Implementa el modelo «Atlas lateral» adaptado al branding oficial de DevMinus:
 * 1. Barra superior mínima (#hud-top-bar): Marca DM · DEVMINUS, Volver/Inicio/Adelante,
 *    migas clicables «Estás en: Zona › Lugar», estrella de favorito y botón «Buscar · Ctrl K».
 * 2. Riel vertical fusionado en #sector-rail-wrapper agrupado en 3 bloques:
 *    - NAVEGAR: Campus [6 zonas] (Alt+1), Torre [13] (Alt+2), Favoritos (Alt+4).
 *    - DASHBOARDS: General [19] (Alt+3), AI Eng [20] con franja violeta #a855f7 (Alt+6).
 *    - (Sin título): Escena (Alt+5).
 *    Con vidrio hud-glass, acento ámbar, 68 px de ancho y scroll vertical interno si la pantalla es baja.
 * 3. Explorador de 3 columnas en #sector-drawer (Categorías → Lista → Vista previa):
 *    - Ancho máx. ~940 px, márgenes que nunca tapan el minimapa ni el botón del helicóptero.
 *    - Responsive: 3 columnas (>=1100 px), 2 columnas con pestañas (768–1099 px),
 *      hoja inferior móvil (<768 px) desde el botón «☰ Navegar».
 *    - Mejoras UX: «Recientes» (últimos 5 lugares), sugerencia contextual «Ver su dashboard (n)»,
 *      navegación con flechas ↑/↓, Enter, doble clic y Escape con retorno de foco al riel.
 */

import * as THREE from 'three';
import { DASHBOARDS_LISTA } from './dashboards_lista.js';
import {
  FASES_ADLC,
  DASHBOARDS_POR_FASE,
  ESTADO_FASE_ETIQUETA,
  CLASIFICACION_DASHBOARDS,
  CLASE_DASHBOARD_META,
  OPTIMIZA_META,
  getClasificacionDashboard,
  normalizeEnfoqueId,
  buildDashboardCardKey,
  getDefaultDashboardFaseId,
  getDashboardBaseByNumber,
  enrichFaseCard,
  getTarjetasPorFase,
  getTodosDashboardsUnicos,
  getOtrasAparicionesDashboard
} from './dashboards_fases.js';
import {
  AI_ENG_DEPARTAMENTO_ID,
  AI_ENG_ACCENT_COLOR,
  AI_ENG_HEADER_META,
  DASHBOARDS_AI_ENG,
  getTarjetasAiEngPorFase,
  getTodosDashboardsAiEng
} from './dashboards_ai_engineering.js';
import { TORRE_DEPARTMENTS_META_4, PIPELINE_STAGES_4 } from './concept4_data.js';

export class CampusAtlasLateral {
  constructor(app, topBarController) {
    this.app = app;
    this.controller = topBarController;
    this.campusZones = topBarController.campusZones;
    this.office3DMap = topBarController.office3DMap;

    // Estado recordado del explorador
    this.isOpen = false;
    this.activeSection = 'campus'; // 'campus' | 'torre' | 'dashboards' | 'ai-eng' | 'favoritos' | 'escena'
    this.activeCategory = {
      campus: 'sede',
      torre: 'all',
      dashboards: null,
      'ai-eng': null,
      favoritos: 'todos',
      escena: 'todo'
    };
    this.selectedId = {
      campus: 'rascacielos-corporativo',
      torre: 'ai-engineering',
      dashboards: '13',
      'ai-eng': '5',
      favoritos: 0,
      escena: 'luz'
    };
    this.dashboardFilter = '';
    this.dashboardClaseFilter = 'todas'; // 'todas' | 'accionable' | 'mixto' | 'informativo'
    this.dashboardOptimizaFilter = 'todo'; // 'todo' | 'agentes' | 'proceso' | 'tokens'
    this.aiEngFilter = '';
    this.aiEngClaseFilter = 'todas';
    this.aiEngOptimizaFilter = 'todo';

    // Mapa contextual: lugar -> número de dashboard asociado
    this.placeDashboardMap = {
      'hangar-archivador': 9,
      'linea-cicd-campus': 12,
      'cicd-phase-A': 12,
      'cicd-phase-B': 12,
      'cicd-phase-C': 12,
      'cicd-phase-D': 12,
      'cicd-phase-E': 12,
      'cicd-phase-T': 12,
      'hangar-memoria': 13,
      'hangar-evals': 13,
      'rascacielos-corporativo': 8,
      'ai-engineering': 8,
      'hangar-operaciones': 10
    };

    // Todos los puntos del campus para el minimapa de vista previa
    this.allCampusPoints = [];
    this.campusZones.forEach((zone) => {
      zone.items.forEach((item) => {
        const st = PIPELINE_STAGES_4.find((s) => s.id === item.id);
        const code =
          st?.codeNumber ||
          (item.phaseKey ? `F${item.phaseKey}` : item.id === 'entrada-devminus' ? 'EN' : 'DM');
        this.allCampusPoints.push({
          ...item,
          zoneId: zone.id,
          zoneTitle: zone.title,
          zoneColor: zone.color,
          code
        });
      });
    });
  }

  init() {
    this.injectAtlasStyles();
    this.setupMinimalTopBar();
    this.setupVerticalRail();
    this.setupMobileNavButton();
    this.setupExplorerContainer();
    this.bindKeyboardShortcuts();
    this.syncInitialBreadcrumbs();
  }

  injectAtlasStyles() {
    if (document.getElementById('atlas-lateral-styles')) return;
    const style = document.createElement('style');
    style.id = 'atlas-lateral-styles';
    style.textContent = `
      #sector-drawer.atlas-explorer {
        transition: opacity 170ms cubic-bezier(0.16, 1, 0.3, 1), transform 170ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      #sector-rail-wrapper {
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      #sector-rail-wrapper::-webkit-scrollbar {
        display: none;
      }
      .atlas-card-enfoque-stripe {
        background-image: repeating-linear-gradient(
          -45deg,
          rgba(255, 255, 255, 0.032) 0px,
          rgba(255, 255, 255, 0.032) 7px,
          transparent 7px,
          transparent 14px
        );
      }
      /* Pista hover / select en tarjetas de dashboard */
      .atlas-dash-card-normal .atlas-dash-card-hint {
        display: none;
      }
      .atlas-dash-card-normal:hover .atlas-dash-card-env,
      .atlas-dash-card-normal[aria-selected="true"] .atlas-dash-card-env {
        display: none;
      }
      .atlas-dash-card-normal:hover .atlas-dash-card-hint,
      .atlas-dash-card-normal[aria-selected="true"] .atlas-dash-card-hint {
        display: inline;
      }
      @media (prefers-reduced-motion: reduce) {
        #sector-drawer.atlas-explorer {
          transition: none !important;
        }
      }
      /* >= 1100px: 3 columnas a la derecha del riel, sin tapar minimapa (220px der) ni helicóptero (abajo centro) */
      @media (min-width: 1100px) {
        #sector-drawer.atlas-explorer {
          top: 64px;
          left: 86px;
          bottom: 70px;
          width: min(990px, calc(100vw - 325px));
          max-width: calc(100vw - 325px);
        }
        .atlas-col-categories {
          width: 196px;
          display: flex;
          flex-direction: column;
        }
        .atlas-tabs-categories-compact {
          display: none;
        }
        .atlas-col-preview {
          width: 288px;
        }
      }
      /* 768px a 1099px: 2 columnas (lista + vista previa), categorías como pestañas arriba de la lista */
      @media (min-width: 768px) and (max-width: 1099px) {
        #sector-drawer.atlas-explorer {
          top: 64px;
          left: 86px;
          bottom: 70px;
          width: min(760px, calc(100vw - 315px));
          max-width: calc(100vw - 315px);
        }
        .atlas-col-categories {
          display: none;
        }
        .atlas-tabs-categories-compact {
          display: flex;
        }
        .atlas-col-preview {
          width: 255px;
        }
      }
      /* < 768px (Móvil): Hoja inferior con las 5 secciones arriba y columnas apiladas */
      @media (max-width: 767px) {
        #sector-drawer.atlas-explorer {
          top: 64px;
          left: 8px;
          right: 8px;
          bottom: 8px;
          width: auto;
          max-width: none;
          z-index: 45;
        }
        .atlas-col-categories {
          display: none;
        }
        .atlas-tabs-categories-compact {
          display: flex;
        }
        .atlas-body-grid {
          flex-direction: column;
          overflow-y: auto;
        }
        .atlas-col-list {
          flex: none;
          max-height: 46vh;
        }
        .atlas-col-preview {
          width: 100%;
          border-left: none !important;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }
      }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 1. BARRA SUPERIOR MÍNIMA (#hud-top-bar)
  // =========================================================================

  setupMinimalTopBar() {
    const topBar = document.getElementById('hud-top-bar');
    if (!topBar) return;

    // Hacer clicable la marca DM · DEVMINUS para ir a la vista general
    const brandBox = topBar.querySelector('.font-title.text-xs.font-bold');
    if (brandBox) {
      brandBox.classList.add('cursor-pointer', 'hover:bg-white/10', 'transition');
      brandBox.setAttribute('role', 'button');
      brandBox.setAttribute('tabindex', '0');
      brandBox.setAttribute('aria-label', 'Ir a la vista general del campus');
      brandBox.title = 'Ir a la vista general (Tecla H o 0)';
      brandBox.addEventListener('click', () => {
        this.closeExplorer();
        this.app.navigation?.goHome();
      });
    }

    // Mostrar siempre las migas de pan en la barra superior
    const crumbsBar = document.getElementById('breadcrumbs-bar');
    if (crumbsBar) {
      crumbsBar.className =
        'flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 font-mono max-w-[380px] sm:max-w-[460px] overflow-hidden whitespace-nowrap';
    }

    // Mover y estilizar el botón de búsqueda a la derecha como «Buscar · Ctrl K»
    const searchBtn = document.getElementById('btn-quick-search-top');
    if (searchBtn) {
      searchBtn.className =
        'ml-auto px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-medium text-slate-200 hover:text-white transition flex items-center gap-2 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';
      searchBtn.setAttribute('aria-label', 'Buscar en el campus (Ctrl+K)');
      searchBtn.innerHTML = `
        <svg class="w-3.5 h-3.5 text-amber-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <span>Buscar</span>
        <kbd class="px-1.5 py-0.5 rounded bg-black/40 border border-white/15 font-mono text-[10px] text-slate-300">Ctrl K</kbd>
      `;
      topBar.appendChild(searchBtn);
    }

    // Ocultar de la barra superior todo lo que pasa al riel o a Escena
    const toHideIds = [
      'btn-open-tablero-top',
      'views-dropdown-container',
      'more-dropdown-container',
      'cicd-controls-bar',
      'topbar-nav-tabs',
      'navtab-ver'
    ];
    toHideIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });

    const timePresetContainer = topBar.querySelector('.lg\\:inline-flex');
    if (timePresetContainer) {
      timePresetContainer.classList.remove('lg:inline-flex');
      timePresetContainer.classList.add('hidden');
    }

    const utilityContainer = topBar.querySelector('.xl\\:flex');
    if (utilityContainer) {
      utilityContainer.classList.remove('xl:flex');
      utilityContainer.classList.add('hidden');
    }
  }

  // =========================================================================
  // 2. RIEL VERTICAL FUSIONADO EN #sector-rail-wrapper
  // =========================================================================

  setupVerticalRail() {
    const rail = document.getElementById('sector-rail-wrapper');
    if (!rail) return;

    rail.className =
      'hidden md:flex fixed top-16 left-3 bottom-3 w-[68px] z-30 rounded-2xl hud-glass shadow-2xl flex-col items-center py-2.5 px-1.5 gap-1 pointer-events-auto select-none overflow-y-auto overflow-x-hidden';
    rail.removeAttribute('title');

    this.renderVerticalRailButtons();
  }

  renderVerticalRailButtons() {
    const rail = document.getElementById('sector-rail-wrapper');
    if (!rail) return;

    const favCount = this.app.navigation?.favorites?.length || 0;

    const items = [
      { sectionTitle: 'NAVEGAR' },
      {
        id: 'campus',
        label: 'Campus',
        badge: '6 zonas',
        shortcut: 'Alt+1',
        icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>`
      },
      {
        id: 'torre',
        label: 'Torre',
        badge: '13',
        shortcut: 'Alt+2',
        icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="6" y="2" width="12" height="20" rx="1.5"/><line x1="9" y1="6" x2="15" y2="6"/><line x1="9" y1="10" x2="15" y2="10"/><line x1="9" y1="14" x2="15" y2="14"/><line x1="10" y1="18" x2="14" y2="18"/></svg>`
      },
      {
        id: 'favoritos',
        label: 'Favoritos',
        badge: favCount > 0 ? String(favCount) : '',
        shortcut: 'Alt+4',
        icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="12 2.5 14.9 8.4 21.4 9.3 16.7 13.9 17.8 20.4 12 17.3 6.2 20.4 7.3 13.9 2.6 9.3 9.1 8.4 12 2.5"/></svg>`
      },
      { separator: true },
      { sectionTitle: 'DASHBOARDS' },
      {
        id: 'dashboards',
        label: 'General',
        ariaTitle: 'Dashboards General',
        badge: String(DASHBOARDS_LISTA.length),
        shortcut: 'Alt+3',
        icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>`
      },
      {
        id: 'ai-eng',
        label: 'AI Eng',
        ariaTitle: 'Dashboards AI Engineering',
        badge: String(DASHBOARDS_AI_ENG.length),
        shortcut: 'Alt+6',
        accentLeftColor: AI_ENG_ACCENT_COLOR,
        icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>`
      },
      { separator: true },
      {
        id: 'escena',
        label: 'Escena',
        badge: '',
        shortcut: 'Alt+5',
        icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>`
      }
    ];

    rail.innerHTML = items
      .map((s) => {
        if (s.separator) {
          return `<div class="w-9 h-px bg-white/15 my-1 shrink-0" role="separator"></div>`;
        }
        if (s.sectionTitle) {
          return `<div data-atlas-rail-group="${s.sectionTitle}" class="w-full text-center font-mono text-[8.5px] font-semibold uppercase tracking-[0.06em] text-slate-500 pt-0.5 pb-0.5 leading-none shrink-0 select-none">${s.sectionTitle}</div>`;
        }
        const isActive = this.isOpen && this.activeSection === s.id;
        const fullTitle = s.ariaTitle || s.label;
        return `
          <button
            type="button"
            id="atlas-rail-btn-${s.id}"
            data-atlas-section="${s.id}"
            aria-label="${fullTitle}${s.badge ? ` (${s.badge})` : ''} · ${s.shortcut}"
            aria-expanded="${isActive ? 'true' : 'false'}"
            title="${fullTitle} (${s.shortcut})"
            class="w-full py-2 px-1 rounded-xl border transition flex flex-col items-center justify-center gap-0.5 cursor-pointer shrink-0 relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              isActive
                ? 'bg-amber-500/25 text-amber-200 border-amber-400/70 shadow-lg'
                : 'bg-white/[0.03] hover:bg-white/10 text-slate-300 hover:text-white border-transparent'
            }"
          >
            ${
              s.accentLeftColor
                ? `<span data-atlas-rail-accent="${s.id}" aria-hidden="true" class="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r-full" style="background:${s.accentLeftColor}"></span>`
                : ''
            }
            <span class="${isActive ? 'text-amber-300' : 'text-slate-300'}">${s.icon}</span>
            <span class="text-[10px] font-semibold leading-tight tracking-tight whitespace-nowrap">${s.label}</span>
            ${
              s.badge
                ? `<span class="font-mono text-[9px] leading-none px-1 py-0.5 rounded ${
                    isActive
                      ? 'bg-amber-400/25 text-amber-200 font-bold'
                      : 'text-slate-400'
                  }">${s.badge}</span>`
                : ''
            }
          </button>
        `;
      })
      .join('');

    rail.querySelectorAll('[data-atlas-section]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sec = btn.getAttribute('data-atlas-section');
        this.toggleSection(sec);
      });
    });
  }

  setupMobileNavButton() {
    if (this._mobileNavBound) return;
    this._mobileNavBound = true;
    const mobileBtn = document.getElementById('btn-mobile-sectors');
    const lbl = document.getElementById('mobile-sectors-label');
    const cnt = document.getElementById('mobile-sectors-count');
    if (lbl) lbl.textContent = 'Navegar';
    if (cnt) cnt.textContent = '';
    if (mobileBtn) {
      mobileBtn.setAttribute('aria-label', 'Abrir navegador Atlas del campus');
      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.isOpen) {
          this.closeExplorer();
        } else {
          this.openSection(this.activeSection || 'campus');
        }
      });
    }
  }

  // =========================================================================
  // 3. EXPLORADOR DE TRES COLUMNAS (#sector-drawer)
  // =========================================================================

  setupExplorerContainer() {
    const drawer = document.getElementById('sector-drawer');
    if (!drawer) return;

    drawer.className =
      'atlas-explorer hidden fixed z-30 rounded-2xl hud-glass-strong shadow-2xl border border-white/15 overflow-hidden flex-col pointer-events-auto';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'false');
    drawer.setAttribute('aria-label', 'Explorador Atlas del Campus DevMinus');

    // Clic fuera del explorador y del riel lo cierra
    if (this._outsideClickBound) return;
    this._outsideClickBound = true;
    document.addEventListener('click', (e) => {
      if (!this.isOpen) return;
      const rail = document.getElementById('sector-rail-wrapper');
      const mobileBtn = document.getElementById('btn-mobile-sectors');
      const crumbs = document.getElementById('breadcrumbs-bar');
      if (
        !drawer.contains(e.target) &&
        !rail?.contains(e.target) &&
        !mobileBtn?.contains(e.target) &&
        !crumbs?.contains(e.target)
      ) {
        this.closeExplorer(false);
      }
    });
  }

  toggleSection(sectionId) {
    if (this.isOpen && this.activeSection === sectionId) {
      this.closeExplorer(true);
    } else {
      this.openSection(sectionId);
    }
  }

  isDashSection(sec = this.activeSection) {
    return sec === 'dashboards' || sec === 'ai-eng';
  }

  openSection(sectionId, categoryId = null, itemId = null) {
    this.activeSection = sectionId;
    if (categoryId !== null) {
      this.activeCategory[sectionId] = categoryId;
    } else if (this.isDashSection(sectionId) && !this.activeCategory[sectionId]) {
      this.activeCategory[sectionId] = getDefaultDashboardFaseId();
    }
    if (itemId !== null) {
      this.selectedId[sectionId] = itemId;
    }
    this.isOpen = true;
    this.app.isSectorDrawerOpen = true;

    const drawer = document.getElementById('sector-drawer');
    if (drawer) {
      drawer.classList.remove('hidden');
      drawer.classList.add('flex');
      this.renderExplorer();
    }
    this.renderVerticalRailButtons();

    if (this.isDashSection(sectionId)) {
      this.syncDashboardsBreadcrumbs(sectionId);
    }
  }

  syncDashboardsBreadcrumbs(sec = this.activeSection) {
    const mode = sec === 'ai-eng' ? 'ai-eng' : 'dashboards';
    const curCat = this.activeCategory[mode] || getDefaultDashboardFaseId();
    const faseMeta = FASES_ADLC.find((f) => f.id === curCat);
    const catLabel = faseMeta
      ? faseMeta.nombre
      : curCat === 'todos'
        ? 'Todos por número'
        : 'Favoritos';
    const rootCrumb = mode === 'ai-eng' ? 'Dashboards · AI Eng' : 'Dashboards';
    this.app.navigation?.updateBreadcrumbs({
      type: 'dashboards-explorer',
      id: `${mode}-${curCat}`,
      label: catLabel,
      crumbs: [rootCrumb, catLabel]
    });
  }

  closeExplorer(returnFocusToRail = false) {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.app.isSectorDrawerOpen = false;

    const drawer = document.getElementById('sector-drawer');
    if (drawer) {
      drawer.classList.add('hidden');
      drawer.classList.remove('flex');
    }
    this.renderVerticalRailButtons();

    if (returnFocusToRail) {
      const railBtn = document.getElementById(`atlas-rail-btn-${this.activeSection}`);
      railBtn?.focus();
    }
  }

  // =========================================================================
  // 4. RENDERIZADO DE LAS SECCIONES DEL EXPLORADOR
  // =========================================================================

  renderExplorer() {
    const drawer = document.getElementById('sector-drawer');
    if (!drawer || !this.isOpen) return;

    const mobileSectionsBar = this.buildMobileSectionsBarHTML();

    let bodyHTML = '';
    if (this.activeSection === 'campus') {
      bodyHTML = this.buildCampusSectionHTML();
    } else if (this.activeSection === 'torre') {
      bodyHTML = this.buildTorreSectionHTML();
    } else if (this.activeSection === 'dashboards') {
      bodyHTML = this.buildDashboardsSectionHTML('dashboards');
    } else if (this.activeSection === 'ai-eng') {
      bodyHTML = this.buildDashboardsSectionHTML('ai-eng');
    } else if (this.activeSection === 'favoritos') {
      bodyHTML = this.buildFavoritosSectionHTML();
    } else if (this.activeSection === 'escena') {
      bodyHTML = this.buildEscenaSectionHTML();
    }

    drawer.innerHTML = `
      ${mobileSectionsBar}
      <div class="atlas-body-grid flex-1 flex min-h-0 overflow-hidden">
        ${bodyHTML}
      </div>
    `;

    this.bindExplorerEvents(drawer);
  }

  buildMobileSectionsBarHTML() {
    const tabs = [
      { id: 'campus', label: 'Campus' },
      { id: 'torre', label: 'Torre' },
      { id: 'favoritos', label: 'Favoritos' },
      { id: 'dashboards', label: 'General' },
      { id: 'ai-eng', label: 'AI Eng' },
      { id: 'escena', label: 'Escena' }
    ];

    return `
      <div class="md:hidden flex items-center justify-between gap-1 px-2.5 py-2 border-b border-white/10 bg-black/40 shrink-0">
        <div class="flex items-center gap-1 overflow-x-auto">
          ${tabs
            .map((t) => {
              const active = this.activeSection === t.id;
              return `
                <button
                  type="button"
                  data-atlas-mobile-tab="${t.id}"
                  class="px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60'
                      : 'text-slate-300 hover:bg-white/10'
                  }"
                >${t.label}</button>
              `;
            })
            .join('')}
        </div>
        <button
          type="button"
          data-atlas-close="true"
          aria-label="Cerrar explorador"
          class="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-xs text-slate-300 hover:text-white shrink-0 cursor-pointer"
        >✕</button>
      </div>
    `;
  }

  buildRecientesStripHTML() {
    const history = this.app.navigation?.history || [];
    const seen = new Set();
    const recent = [];
    for (let i = history.length - 1; i >= 0; i--) {
      const h = history[i];
      if (!h || !h.id || h.id === 'general' || h.type === 'overview') continue;
      if (seen.has(h.id)) continue;
      seen.add(h.id);
      recent.push(h);
      if (recent.length >= 5) break;
    }

    if (recent.length === 0) return '';

    return `
      <div class="mb-2.5 pb-2 border-b border-white/10">
        <div class="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
          <span>Recientes (${recent.length})</span>
          <span class="text-slate-500">Volver con 1 clic</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${recent
            .map(
              (r, idx) => `
              <button
                type="button"
                data-atlas-recent-idx="${idx}"
                data-atlas-recent-id="${r.id}"
                class="px-2 py-1 rounded-lg bg-white/5 hover:bg-amber-500/20 border border-white/10 hover:border-amber-400/50 text-[11px] text-slate-200 hover:text-amber-200 transition truncate max-w-[180px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                title="Volver a ${r.label}"
              >↺ ${r.label}</button>
            `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // SECCIÓN 1: CAMPUS (6 zonas → lugares → minimapa SVG + coordenadas + Ir aquí)
  // -------------------------------------------------------------------------
  buildCampusSectionHTML() {
    const curZoneId = this.activeCategory.campus || 'sede';
    const zone = this.campusZones.find((z) => z.id === curZoneId) || this.campusZones[0];

    let selectedItem = zone.items.find((it) => it.id === this.selectedId.campus);
    if (!selectedItem) {
      selectedItem = zone.items[0];
      this.selectedId.campus = selectedItem.id;
    }

    const stageMeta = PIPELINE_STAGES_4.find((s) => s.id === selectedItem.id);
    const isFav = this.app.navigation?.isPlaceFavorite(selectedItem.id);
    const assocDashNum = this.placeDashboardMap[selectedItem.id];

    // Columna A: 6 zonas
    const colA = `
      <div class="atlas-col-categories p-3.5 border-r border-white/10 bg-black/20 shrink-0 justify-between">
        <div>
          <div class="pb-2.5 mb-2.5 border-b border-white/10">
            <h2 class="font-title text-sm font-bold text-white tracking-wide">Campus</h2>
            <p class="text-[11px] text-slate-400 mt-0.5">6 zonas operativas</p>
          </div>
          <div class="space-y-1">
            ${this.campusZones
              .map((z) => {
                const active = z.id === zone.id;
                return `
                  <button
                    type="button"
                    data-atlas-cat="${z.id}"
                    class="w-full text-left px-2.5 py-2 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      active
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
                        : 'bg-transparent hover:bg-white/5 text-slate-300 border-transparent'
                    }"
                  >
                    <span class="flex items-center gap-2 truncate text-xs">
                      <i class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${z.color}"></i>
                      <span class="truncate">${z.title}</span>
                    </span>
                    <span class="font-mono text-[11px] ${active ? 'text-amber-300 font-bold' : 'text-slate-500'}">${z.items.length}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
        <div class="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-500">
          ↑/↓ recorrer · Enter volar
        </div>
      </div>
    `;

    // Pestañas compactas para pantallas medianas y móviles
    const compactTabs = `
      <div class="atlas-tabs-categories-compact items-center gap-1 pb-2.5 mb-2.5 border-b border-white/10 overflow-x-auto shrink-0">
        ${this.campusZones
          .map((z) => {
            const active = z.id === zone.id;
            return `
              <button
                type="button"
                data-atlas-cat="${z.id}"
                class="px-2.5 py-1 rounded-lg border text-xs whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
                    : 'bg-white/5 text-slate-300 border-white/10'
                }"
              >
                <i class="w-2 h-2 rounded-full" style="background:${z.color}"></i>
                <span>${z.title}</span>
                <span class="font-mono text-[10px] opacity-75">${z.items.length}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;

    // Columna B: Lista de lugares de la zona
    const colB = `
      <div class="atlas-col-list flex-1 min-w-0 p-3.5 overflow-y-auto flex flex-col">
        ${compactTabs}
        ${this.buildRecientesStripHTML()}
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full" style="background:${zone.color}"></span>
            <span class="font-title text-xs font-bold uppercase tracking-wider text-white">${zone.title}</span>
          </div>
          <span class="font-mono text-[11px] text-slate-400">${zone.items.length} lugares</span>
        </div>
        <div class="space-y-1.5 flex-1">
          ${zone.items
            .map((item) => {
              const isSel = item.id === selectedItem.id;
              const st = PIPELINE_STAGES_4.find((s) => s.id === item.id);
              const code =
                st?.codeNumber ||
                (item.phaseKey ? `F${item.phaseKey}` : item.id === 'entrada-devminus' ? 'EN' : 'DM');
              const itemFav = this.app.navigation?.isPlaceFavorite(item.id);
              return `
                <div
                  data-atlas-item="${item.id}"
                  tabindex="0"
                  role="option"
                  aria-selected="${isSel ? 'true' : 'false'}"
                  class="p-2.5 rounded-xl border transition flex items-center justify-between gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isSel
                      ? 'bg-amber-500/20 border-amber-400/70 text-white shadow-md'
                      : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-200'
                  }"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-7 h-7 rounded-lg font-mono text-[11px] font-bold text-white flex items-center justify-center shrink-0" style="background:${zone.color}">${code}</span>
                    <div class="min-w-0">
                      <div class="text-xs font-bold truncate ${isSel ? 'text-amber-200' : 'text-white'}">${item.name}</div>
                      <div class="text-[11px] text-slate-400 truncate">${item.sub}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="hidden sm:inline font-mono text-[10px] text-slate-400">x ${Math.round(item.x)} · z ${Math.round(item.z)}</span>
                    <button
                      type="button"
                      data-atlas-fav-place="${item.id}"
                      aria-label="Marcar ${item.name} como favorito"
                      title="Guardar en Favoritos"
                      class="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-sm transition cursor-pointer ${
                        itemFav ? 'text-amber-400' : 'text-slate-500 hover:text-amber-300'
                      }"
                    >${itemFav ? '★' : '☆'}</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    // Columna C: Vista previa con minimapa SVG del campus, coordenadas y botón «Ir aquí»
    const colC = `
      <div class="atlas-col-preview p-3.5 border-l border-white/10 bg-black/25 shrink-0 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded" style="background:${zone.color}33; color:${zone.color}; border:1px solid ${zone.color}66">
              ${zone.title}
            </span>
            <button
              type="button"
              data-atlas-close="true"
              aria-label="Cerrar explorador (Esc)"
              title="Cerrar (Esc)"
              class="hidden md:flex w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 items-center justify-center text-xs text-slate-300 hover:text-white transition cursor-pointer"
            >✕</button>
          </div>

          <h3 class="font-title text-sm font-bold text-white leading-snug mt-1.5">${selectedItem.name}</h3>
          <p class="text-xs text-slate-300 mt-1 leading-relaxed">${stageMeta?.subtitle || selectedItem.sub}</p>

          <!-- Minimapa SVG del campus con todos los puntos tenues y el elegido resaltado con anillo -->
          <div class="mt-3 rounded-xl bg-[#070b14] border border-white/10 p-2 relative overflow-hidden">
            ${this.buildCampusPreviewMinimapSVG(selectedItem)}
            <div class="mt-1.5 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>Zona: <strong class="text-slate-200">${zone.title}</strong></span>
              <span class="text-amber-300 font-semibold">x ${Math.round(selectedItem.x)} · z ${Math.round(selectedItem.z)}</span>
            </div>
          </div>
        </div>

        <div class="space-y-2 pt-2 border-t border-white/10">
          <div class="flex items-center gap-2">
            <button
              type="button"
              id="atlas-primary-action-btn"
              data-atlas-execute="campus"
              class="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Ir aquí</span>
              <span class="font-mono">↵</span>
            </button>
            <button
              type="button"
              data-atlas-fav-place="${selectedItem.id}"
              aria-label="Alternar favorito de ${selectedItem.name}"
              class="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-medium transition cursor-pointer ${
                isFav ? 'text-amber-300 border-amber-400/50' : 'text-slate-300'
              }"
            >
              ${isFav ? '★ Favorito' : '☆ Favorito'}
            </button>
          </div>
          ${
            assocDashNum !== undefined
              ? `
              <button
                type="button"
                data-atlas-open-dash="${assocDashNum}"
                class="w-full py-1.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-semibold transition flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span>Ver su dashboard (${assocDashNum})</span>
                <span class="font-mono">↗</span>
              </button>
            `
              : ''
          }
        </div>
      </div>
    `;

    return colA + colB + colC;
  }

  buildCampusPreviewMinimapSVG(selectedItem) {
    // Mapeo de coordenadas de mundo (X: -1000..1200, Z: -450..880) a SVG (240 x 145)
    const mapX = (x) => Math.round(112 + x * 0.088);
    const mapZ = (z) => Math.round(52 + z * 0.095);

    const selSvgX = mapX(selectedItem.x);
    const selSvgY = mapZ(selectedItem.z);

    const dotsHTML = this.allCampusPoints
      .map((pt) => {
        const cx = mapX(pt.x);
        const cy = mapZ(pt.z);
        const isSel = pt.id === selectedItem.id;
        if (isSel) return '';
        return `<circle cx="${cx}" cy="${cy}" r="3" fill="${pt.zoneColor}" fill-opacity="0.45" />`;
      })
      .join('');

    return `
      <svg viewBox="0 0 240 148" class="w-full h-32 block" role="img" aria-label="Posición de ${selectedItem.name} en el campus">
        <!-- Mar al oeste -->
        <rect x="0" y="0" width="24" height="148" fill="#0ea5e9" fill-opacity="0.14" />
        <!-- Ejes guía tenues -->
        <line x1="112" y1="0" x2="112" y2="148" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3 3" />
        <line x1="0" y1="52" x2="240" y2="52" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3 3" />
        <!-- Todos los lugares del campus -->
        ${dotsHTML}
        <!-- Anillo de realce ámbar del lugar seleccionado -->
        <circle cx="${selSvgX}" cy="${selSvgY}" r="11" fill="rgba(245, 158, 11, 0.18)" stroke="#fbbf24" stroke-width="1.6" />
        <circle cx="${selSvgX}" cy="${selSvgY}" r="4.5" fill="#fbbf24" stroke="#090d18" stroke-width="1.2" />
      </svg>
    `;
  }

  // -------------------------------------------------------------------------
  // SECCIÓN 2: TORRE (Silueta vertical a escala → 13 grupos → Ir al piso / Entrar)
  // -------------------------------------------------------------------------
  buildTorreSectionHTML() {
    const depts = [...TORRE_DEPARTMENTS_META_4].reverse(); // De arriba hacia abajo (P140 -> P1)
    let selectedDept = depts.find((d) => d.id === this.selectedId.torre);
    if (!selectedDept) {
      selectedDept = depts.find((d) => d.id === 'ai-engineering') || depts[0];
      this.selectedId.torre = selectedDept.id;
    }

    const officeMeta = this.office3DMap[selectedDept.id];
    const numFloors = selectedDept.pEnd - selectedDept.pStart + 1;
    const isFav = this.app.navigation?.isPlaceFavorite(selectedDept.id);
    const assocDashNum = this.placeDashboardMap[selectedDept.id];

    // Columna A: Silueta vertical de la Torre con los 13 tramos a escala de pisos
    const colA = `
      <div class="atlas-col-categories p-3.5 border-r border-white/10 bg-black/20 shrink-0 justify-between">
        <div class="pb-2 mb-2 border-b border-white/10">
          <h2 class="font-title text-sm font-bold text-white tracking-wide">Torre DevMinus</h2>
          <p class="text-[11px] text-slate-400 mt-0.5">140 pisos · 13 tramos a escala</p>
        </div>

        <div class="flex-1 flex flex-col justify-center py-1 min-h-0">
          <!-- Aguja arquitectónica superior (590m -> 770m) -->
          <div class="flex flex-col items-center mb-1">
            <div class="w-0.5 h-3 bg-amber-400/70"></div>
            <div class="w-4 h-1.5 rounded-t bg-slate-500/60"></div>
          </div>
          <!-- Barra vertical de 13 tramos proporcionales al número de pisos -->
          <div class="flex-1 w-full max-w-[148px] mx-auto rounded-xl border border-white/15 bg-[#070b14] p-1 flex flex-col gap-0.5 overflow-hidden">
            ${depts
              .map((d) => {
                const floors = d.pEnd - d.pStart + 1;
                const isSel = d.id === selectedDept.id;
                return `
                  <button
                    type="button"
                    data-atlas-torre-item="${d.id}"
                    style="flex: ${Math.max(floors, 5)} 1 0%; background: ${
                      isSel ? d.color : `${d.color}38`
                    }; border-color: ${isSel ? '#fbbf24' : 'transparent'}"
                    title="${d.pisos} · ${d.nombre} (${floors} pisos)"
                    aria-label="${d.pisos} ${d.nombre}"
                    class="w-full rounded px-1.5 flex items-center justify-between text-[9px] font-mono transition border cursor-pointer ${
                      isSel
                        ? 'text-slate-950 font-bold shadow-md ring-1 ring-amber-300'
                        : 'text-slate-200 hover:brightness-125'
                    }"
                  >
                    <span class="truncate">${d.pisos}</span>
                    <span>${floors}p</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-500 text-center">
          Cuerpo 590 m · Aguja 770 m
        </div>
      </div>
    `;

    // Columna B: Lista de los 13 grupos de pisos de arriba hacia abajo
    const colB = `
      <div class="atlas-col-list flex-1 min-w-0 p-3.5 overflow-y-auto flex flex-col">
        ${this.buildRecientesStripHTML()}
        <div class="flex items-center justify-between mb-2">
          <span class="font-title text-xs font-bold uppercase tracking-wider text-white">13 Departamentos (P140 → P1)</span>
          <span class="font-mono text-[11px] text-amber-300">5 con Oficina 3D</span>
        </div>
        <div class="space-y-1.5 flex-1">
          ${depts
            .map((d) => {
              const isSel = d.id === selectedDept.id;
              const hasOffice = Boolean(this.office3DMap[d.id]);
              const floors = d.pEnd - d.pStart + 1;
              return `
                <div
                  data-atlas-torre-item="${d.id}"
                  tabindex="0"
                  role="option"
                  aria-selected="${isSel ? 'true' : 'false'}"
                  class="p-2.5 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isSel
                      ? 'bg-amber-500/20 border-amber-400/70 text-white shadow-md'
                      : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-200'
                  }"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="px-2 py-1 rounded-lg font-mono text-[11px] font-bold text-slate-950 shrink-0" style="background:${d.color}">
                      ${d.pisos}
                    </span>
                    <div class="min-w-0">
                      <div class="text-xs font-bold truncate ${isSel ? 'text-amber-200' : 'text-white'}">
                        ${d.nombre}
                      </div>
                      <div class="text-[11px] text-slate-400 font-mono">
                        ${floors} pisos · ${Math.round(d.yBottom)}–${Math.round(d.yTop)} m
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    ${
                      hasOffice
                        ? `<span class="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/40 font-mono text-[10px] font-bold">oficina 3D</span>`
                        : `<span class="font-mono text-[10px] text-slate-500">torre</span>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    // Columna C: Vista previa del departamento de la torre
    const colC = `
      <div class="atlas-col-preview p-3.5 border-l border-white/10 bg-black/25 shrink-0 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="font-mono text-xs font-bold px-2 py-0.5 rounded text-slate-950" style="background:${selectedDept.color}">
              ${selectedDept.pisos}
            </span>
            <button
              type="button"
              data-atlas-close="true"
              aria-label="Cerrar explorador (Esc)"
              class="hidden md:flex w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 items-center justify-center text-xs text-slate-300 hover:text-white transition cursor-pointer"
            >✕</button>
          </div>

          <h3 class="font-title text-sm font-bold text-white leading-snug mt-2">${selectedDept.nombre}</h3>

          <dl class="mt-3 space-y-2 text-xs border-t border-white/10 pt-3 font-mono">
            <div class="flex items-center justify-between">
              <dt class="text-slate-400">Rango de pisos</dt>
              <dd class="text-white font-bold">${selectedDept.pisos}</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-slate-400">Cantidad</dt>
              <dd class="text-white">${numFloors} pisos</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-slate-400">Cota vertical</dt>
              <dd class="text-amber-300">${Math.round(selectedDept.yBottom)}–${Math.round(selectedDept.yTop)} m</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-slate-400">Oficina 3D</dt>
              <dd class="${officeMeta ? 'text-amber-300 font-bold' : 'text-slate-500'}">
                ${officeMeta ? 'Disponible (recorrible)' : 'Solo exterior'}
              </dd>
            </div>
          </dl>
        </div>

        <div class="space-y-2 pt-2 border-t border-white/10">
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              id="atlas-primary-action-btn"
              data-atlas-execute="torre-fly"
              class="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Ir al piso
            </button>
            <button
              type="button"
              data-atlas-execute="torre-enter"
              ${officeMeta ? '' : 'disabled'}
              class="py-2 px-3 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1 ${
                officeMeta
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
                  : 'bg-white/5 text-slate-500 border border-white/5 cursor-not-allowed opacity-50'
              }"
            >
              <span>Entrar</span>
              <span>↗</span>
            </button>
          </div>
          <button
            type="button"
            data-atlas-fav-torre="${selectedDept.id}"
            class="w-full py-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-medium transition cursor-pointer ${
              isFav ? 'text-amber-300 border-amber-400/50' : 'text-slate-300'
            }"
          >
            ${isFav ? '★ En Favoritos' : '☆ Guardar piso en Favoritos'}
          </button>
          ${
            assocDashNum !== undefined
              ? `
              <button
                type="button"
                data-atlas-open-dash="${assocDashNum}"
                class="w-full py-1.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-semibold transition flex items-center justify-between cursor-pointer"
              >
                <span>Ver su dashboard (${assocDashNum})</span>
                <span class="font-mono">↗</span>
              </button>
            `
              : ''
          }
        </div>
      </div>
    `;

    return colA + colB + colC;
  }

  // -------------------------------------------------------------------------
  // SECCIÓN 3: DASHBOARDS POR FASES DEL CICLO DEL AGENTE (ADLC)
  // -------------------------------------------------------------------------
  getFavoritosDashboardCards(mode = 'dashboards') {
    const isAiEng = mode === 'ai-eng';
    const allFavs = (this.app.navigation?.favorites || []).filter((f) => {
      if (!f || f.type !== 'dashboard' || f.dashboardNum === undefined) return false;
      const fDept = f.departamento ? String(f.departamento).toLowerCase() : null;
      return isAiEng ? fDept === AI_ENG_DEPARTAMENTO_ID : !fDept;
    });

    if (isAiEng) {
      return allFavs
        .map((fav) => DASHBOARDS_AI_ENG.find((c) => Number(c.number) === Number(fav.dashboardNum)) || null)
        .filter(Boolean);
    }

    return allFavs
      .map((fav) => {
        const num = Number(fav.dashboardNum);
        const enfId = fav.enfoqueId ? String(fav.enfoqueId).toLowerCase() : null;
        const matchEntry =
          DASHBOARDS_POR_FASE.find((e) => {
            if (Number(e.numero) !== num) return false;
            const eId = e.enfoqueId || normalizeEnfoqueId(e.enfoque) || null;
            return eId === enfId;
          }) ||
          DASHBOARDS_POR_FASE.find((e) => Number(e.numero) === num && e.tipo === 'casa') ||
          DASHBOARDS_POR_FASE.find((e) => Number(e.numero) === num);

        if (matchEntry) {
          return enrichFaseCard(matchEntry);
        }
        const base = getDashboardBaseByNumber(num);
        if (!base) return null;
        return enrichFaseCard({
          fase: fav.fase || 'general',
          numero: num,
          tipo: base.porCrear ? 'nuevo' : 'casa',
          enfoque: fav.enfoque || null,
          enfoqueId: enfId,
          queMirar: [base.summary]
        });
      })
      .filter(Boolean);
  }

  getActiveDashboardsCategoryCards(curCat, mode = 'dashboards') {
    const isAiEng = mode === 'ai-eng';
    if (curCat === 'todos') {
      return isAiEng ? getTodosDashboardsAiEng() : getTodosDashboardsUnicos();
    }
    if (curCat === 'favoritos') {
      return this.getFavoritosDashboardCards(mode);
    }
    return isAiEng ? getTarjetasAiEngPorFase(curCat) : getTarjetasPorFase(curCat);
  }

  getDashFilterState(mode = 'dashboards') {
    if (mode === 'ai-eng') {
      return {
        q: this.aiEngFilter || '',
        clase: this.aiEngClaseFilter || 'todas',
        optimiza: this.aiEngOptimizaFilter || 'todo'
      };
    }
    return {
      q: this.dashboardFilter || '',
      clase: this.dashboardClaseFilter || 'todas',
      optimiza: this.dashboardOptimizaFilter || 'todo'
    };
  }

  filterDashboardsCards(rawCards, mode = 'dashboards') {
    const state = this.getDashFilterState(mode);
    const q = state.q.trim().toLowerCase();
    const claseF = state.clase;
    const optF = state.optimiza;

    return rawCards.filter((c) => {
      if (q) {
        const matchText =
          String(c.number).includes(q) ||
          (c.name && c.name.toLowerCase().includes(q)) ||
          (c.enfoque && c.enfoque.toLowerCase().includes(q)) ||
          (c.preguntaPiso && c.preguntaPiso.toLowerCase().includes(q)) ||
          (c.summary && c.summary.toLowerCase().includes(q));
        if (!matchText) return false;
      }

      const claseMostrada = c.claseMostrada || c.clasificacion?.claseMostrada || 'informativo';
      const optimizaMostrado = c.optimizaMostrado || c.clasificacion?.optimizaMostrado || [];

      if (claseF !== 'todas' && claseMostrada !== claseF) {
        return false;
      }

      if (optF !== 'todo') {
        if (claseMostrada === 'informativo') return false;
        if (!optimizaMostrado.includes(optF)) return false;
      }

      return true;
    });
  }

  renderClaseBadgeHTML(claseId) {
    if (claseId === 'accionable') {
      return `<span data-atlas-card-clase="accionable" class="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 font-mono text-[9px] font-bold uppercase tracking-wider">ACCIONABLE</span>`;
    }
    if (claseId === 'mixto') {
      return `<span data-atlas-card-clase="mixto" class="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-400/60 font-mono text-[9px] font-bold uppercase tracking-wider">MIXTO</span>`;
    }
    return `<span data-atlas-card-clase="informativo" class="inline-flex items-center px-1.5 py-0.5 rounded bg-white/[0.04] text-slate-300 border border-slate-500/50 font-mono text-[9px] font-bold uppercase tracking-wider">INFORMATIVO</span>`;
  }

  renderOptimizaChipsHTML(claseMostrada, optimizaList) {
    if (claseMostrada === 'informativo' || !Array.isArray(optimizaList) || optimizaList.length === 0) {
      return `<span data-atlas-card-optimiza="solo-informa" class="font-mono text-[9.5px] text-slate-400">Solo informa</span>`;
    }
    return optimizaList
      .map((optId) => {
        const meta = OPTIMIZA_META[optId];
        if (!meta) return '';
        return `<span data-atlas-card-optimiza="${meta.id}" class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 font-mono text-[9px] text-slate-200 whitespace-nowrap">${meta.icon} ${meta.label}</span>`;
      })
      .join('');
  }

  formatOptimizaListText(optimizaList) {
    if (!Array.isArray(optimizaList) || optimizaList.length === 0) {
      return 'Solo informa';
    }
    const labels = optimizaList
      .map((id) => OPTIMIZA_META[id]?.label || id)
      .filter(Boolean);
    if (labels.length === 1) return labels[0];
    if (labels.length === 2) return `${labels[0]} y ${labels[1]}`;
    return `${labels.slice(0, -1).join(', ')} y ${labels[labels.length - 1]}`;
  }

  renderPreviewClaseOptimizaBlockHTML(sel) {
    const clasif = sel.clasificacion || getClasificacionDashboard(sel.number, sel.isPorCrear);
    const claseMostrada = sel.claseMostrada || clasif.claseMostrada;
    const claseMostradaMeta = CLASE_DASHBOARD_META[claseMostrada] || CLASE_DASHBOARD_META.informativo;
    const claseHoyMeta = CLASE_DASHBOARD_META[clasif.claseHoy] || CLASE_DASHBOARD_META.informativo;
    const clasePrevistaMeta = CLASE_DASHBOARD_META[clasif.clasePrevista] || CLASE_DASHBOARD_META.informativo;

    const optimizaHoy = clasif.claseHoy === 'informativo' ? [] : clasif.optimiza;
    const optimizaPrevisto = clasif.clasePrevista === 'informativo' ? [] : clasif.optimiza;
    const hasPrevistoDiff =
      clasif.clasePrevista !== clasif.claseHoy ||
      (Array.isArray(clasif.previsto) && clasif.previsto.length > 0);

    return `
      <div id="atlas-preview-clase-optimizacion" class="mt-3 pt-2.5 border-t border-white/10 space-y-2">
        <div class="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
          CLASE Y OPTIMIZACIÓN
        </div>

        <div class="space-y-1.5 text-[11px] font-mono">
          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-400">${sel.isPorCrear ? 'Clase prevista' : 'Clase de hoy'}</span>
            <span>${this.renderClaseBadgeHTML(sel.isPorCrear ? clasif.clasePrevista : clasif.claseHoy)}</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-400">${sel.isPorCrear ? 'Optimiza' : 'Qué optimiza hoy'}</span>
            <div class="flex flex-wrap justify-end gap-1">
              ${this.renderOptimizaChipsHTML(
                sel.isPorCrear ? clasif.clasePrevista : clasif.claseHoy,
                sel.isPorCrear ? optimizaPrevisto : optimizaHoy
              )}
            </div>
          </div>
        </div>

        <p class="text-[11px] text-slate-300 italic leading-snug bg-white/[0.03] border border-white/10 rounded-lg px-2.5 py-1.5">
          «${claseMostradaMeta.frase}»
        </p>

        ${
          hasPrevistoDiff
            ? `
            <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-1.5">
              <div class="text-[11px] text-amber-200 leading-snug">
                Cuando se agreguen sus pestañas: <strong class="text-white">${clasePrevistaMeta.nombre}</strong> · optimiza <strong class="text-amber-300">${this.formatOptimizaListText(optimizaPrevisto)}</strong>
              </div>
              ${
                Array.isArray(clasif.previsto) && clasif.previsto.length > 0
                  ? `
                  <div class="pt-1 border-t border-amber-400/20">
                    <div class="font-mono text-[9px] uppercase tracking-wider text-amber-300/80 mb-1">Pestañas previstas</div>
                    <div class="flex flex-wrap gap-1">
                      ${clasif.previsto
                        .map(
                          (p) =>
                            `<span class="px-1.5 py-0.5 rounded bg-black/40 border border-amber-400/30 font-mono text-[10px] text-amber-100">${p}</span>`
                        )
                        .join('')}
                    </div>
                  </div>
                `
                  : ''
              }
            </div>
          `
            : ''
        }
      </div>
    `;
  }

  renderDashboardsFirstTimeBannerHTML() {
    if (this.hasDismissedDashboardsHint()) return '';
    return `
      <div id="atlas-dashboards-first-hint" class="mb-3 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-between gap-2 text-xs text-amber-200">
        <div class="flex items-center gap-2">
          <span class="text-amber-300">💡</span>
          <span class="font-medium text-slate-200">Clic para ver el detalle · doble clic para abrir</span>
        </div>
        <button
          type="button"
          id="atlas-dismiss-dashboards-hint"
          aria-label="Cerrar aviso de cómo abrir dashboards"
          title="No volver a mostrar"
          class="w-5 h-5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center font-mono text-[11px] transition cursor-pointer"
        >✕</button>
      </div>
    `;
  }

  hasDismissedDashboardsHint() {
    try {
      return localStorage.getItem('devminus_atlas_dash_hint_dismissed') === '1';
    } catch (_e) {
      return false;
    }
  }

  dismissDashboardsHint() {
    try {
      localStorage.setItem('devminus_atlas_dash_hint_dismissed', '1');
    } catch (_e) {}
    const banner = document.getElementById('atlas-dashboards-first-hint');
    if (banner) {
      banner.remove();
    }
  }

  renderDashboardCardHTML(card, selectedCardKey, phasePending = false) {
    const isSel = card.cardKey === selectedCardKey;
    const dFav = this.app.navigation?.isDashboardFavorite(
      card.number,
      card.enfoqueId,
      card.departamento || null
    );
    const faseColor = card.faseMeta?.color || '#f59e0b';
    const isEnfoque = card.tipo === 'enfoque';
    const isNuevo = card.tipo === 'nuevo' || card.isPorCrear;
    const isPiso = Boolean(card.isPisoCard);
    const envTag = isNuevo
      ? 'POR CREAR'
      : `${card.type === 'external_dashboard' ? 'WEB' : 'ESCENA 3D'} · ${String(card.tag || 'Ejemplo').toUpperCase()}`;

    const pendingOpacityClass = phasePending ? 'opacity-55 hover:opacity-85' : '';
    const stripeClass = isEnfoque ? 'atlas-card-enfoque-stripe' : '';
    const borderStyle = isNuevo
      ? `border-style: dashed; border-top: 3px solid ${faseColor};`
      : `border-top: 3px solid ${faseColor};`;

    const claseMostrada = card.claseMostrada || 'informativo';
    const optimizaMostrado = card.optimizaMostrado || [];
    const cardKindClass = isNuevo ? 'atlas-dash-card-por-crear' : 'atlas-dash-card-normal';

    const cardTitle = isNuevo
      ? `Dashboard ${card.number} · ${card.name} (Por crear)`
      : 'Clic: ver detalle · Doble clic o Enter: abrir';

    return `
      <div
        data-atlas-dash-card="${card.cardKey}"
        data-atlas-dash-num="${card.number}"
        data-atlas-dash-enfoque="${card.enfoqueId || ''}"
        data-atlas-dash-dept="${card.departamento || ''}"
        data-atlas-dash-clase="${claseMostrada}"
        data-atlas-dash-optimiza="${optimizaMostrado.join(',')}"
        tabindex="0"
        role="option"
        aria-selected="${isSel ? 'true' : 'false'}"
        aria-current="${isSel ? 'true' : 'false'}"
        title="${cardTitle}"
        style="${borderStyle}"
        class="h-full p-3 rounded-xl border transition flex flex-col justify-between gap-2 min-h-[150px] relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${cardKindClass} ${stripeClass} ${pendingOpacityClass} ${
          isSel
            ? 'bg-amber-500/20 border-amber-400/80 shadow-lg'
            : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10'
        }"
      >
        <div class="flex flex-col gap-1.5">
          <div class="flex items-start justify-between gap-1">
            <div class="flex items-baseline gap-1 min-w-0">
              <span class="font-title text-lg font-bold leading-none shrink-0 ${
                isSel ? 'text-amber-300' : 'text-amber-400/90'
              }">${card.number}</span>
              ${
                card.enfoque
                  ? `<span class="font-mono text-[9.5px] font-bold leading-tight truncate" style="color:${faseColor}">${card.enfoque}</span>`
                  : isPiso && card.faseMeta
                    ? `<span class="font-mono text-[9px] font-semibold leading-tight truncate" style="color:${faseColor}">${card.faseMeta.corto}</span>`
                    : ''
              }
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${
                isPiso
                  ? `<span data-atlas-piso-badge="true" class="px-1.5 py-0.5 rounded bg-[#a855f7]/20 text-[#d8b4fe] border border-[#a855f7]/50 font-mono text-[8px] font-bold uppercase tracking-wider shrink-0">PISO</span>`
                  : ''
              }
              ${
                isNuevo
                  ? `<span class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[8px] font-extrabold uppercase tracking-wider shrink-0">NUEVO</span>`
                  : isEnfoque
                    ? `<span class="px-1 py-0.5 rounded bg-black/40 font-mono text-[8px] font-bold uppercase tracking-wider shrink-0" style="color:${faseColor}; border:1px solid ${faseColor}88">ENFOQUE</span>`
                    : ''
              }
            </div>
          </div>
          <div class="text-xs font-bold text-white leading-snug line-clamp-2 min-h-[30px]">${card.name}</div>
          ${
            isPiso && card.preguntaPiso
              ? `<p class="text-[11px] text-slate-300/95 leading-snug line-clamp-2">${card.preguntaPiso}</p>`
              : ''
          }

          <!-- Fila 1 en mono: Chip de clase -->
          <div class="flex items-center gap-1 pt-0.5">
            ${this.renderClaseBadgeHTML(claseMostrada)}
          </div>

          <!-- Fila 2 en mono: Chips Optimiza o «Solo informa» -->
          <div class="flex flex-wrap items-center gap-1 min-h-[20px]">
            ${this.renderOptimizaChipsHTML(claseMostrada, optimizaMostrado)}
          </div>
        </div>
        <div class="pt-2 border-t border-white/5 flex items-center justify-between gap-1">
          <div class="min-w-0 flex-1 truncate font-mono text-[9px] uppercase tracking-wider">
            ${
              isNuevo
                ? `<span class="text-amber-300/90 font-semibold">POR CREAR</span>`
                : `
                  <span class="atlas-dash-card-env text-slate-400">${envTag}</span>
                  <span class="atlas-dash-card-hint text-amber-300 font-bold">DOBLE CLIC PARA ABRIR ↗</span>
                `
            }
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${
              isSel && !isNuevo
                ? `
                <button
                  type="button"
                  data-atlas-card-direct-open="${card.cardKey}"
                  aria-label="Abrir dashboard ${card.number} ${card.name}"
                  title="Abrir dashboard"
                  class="w-5 h-5 rounded-md bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/60 text-amber-300 hover:text-white flex items-center justify-center font-mono text-[11px] leading-none transition cursor-pointer"
                >↗</button>
              `
                : ''
            }
            <button
              type="button"
              data-atlas-fav-dash="${card.cardKey}"
              aria-label="Marcar dashboard ${card.number} ${card.name}${card.enfoque ? ' ' + card.enfoque : ''}${isPiso ? ' AI Engineering' : ''} como favorito"
              title="Guardar en Favoritos"
              class="text-sm leading-none transition cursor-pointer ${
                dFav ? 'text-amber-400' : 'text-slate-500 hover:text-amber-300'
              }"
            >${dFav ? '★' : '☆'}</button>
          </div>
        </div>
      </div>
    `;
  }

  buildDashboardsSectionHTML(mode = 'dashboards') {
    const isAiEng = mode === 'ai-eng';
    if (!this.activeCategory[mode]) {
      this.activeCategory[mode] = getDefaultDashboardFaseId();
    }
    const curCat = this.activeCategory[mode];
    const curFaseMeta = FASES_ADLC.find((f) => f.id === curCat) || null;
    const isPhaseView = Boolean(curFaseMeta);
    const phasePending = curFaseMeta?.estado === 'pendiente';

    const rawCards = this.getActiveDashboardsCategoryCards(curCat, mode);
    const filterState = this.getDashFilterState(mode);
    const q = filterState.q.trim().toLowerCase();
    const filteredCards = this.filterDashboardsCards(rawCards, mode);

    const allTodosCards = isAiEng ? getTodosDashboardsAiEng() : getTodosDashboardsUnicos();

    // Resolver tarjeta seleccionada
    const wantedKey = String(this.selectedId[mode] ?? '');
    let selectedCard =
      filteredCards.find((c) => c.cardKey === wantedKey) ||
      filteredCards.find((c) => String(c.number) === wantedKey) ||
      rawCards.find((c) => c.cardKey === wantedKey) ||
      rawCards.find((c) => String(c.number) === wantedKey) ||
      filteredCards[0] ||
      rawCards[0] ||
      allTodosCards[0];

    if (selectedCard) {
      this.selectedId[mode] = selectedCard.cardKey;
    }

    const todosCount = allTodosCards.length;
    const favCardsCount = this.getFavoritosDashboardCards(mode).length;

    const cicloFases = FASES_ADLC.filter((f) => !f.esTransversal);
    const governFase = FASES_ADLC.find((f) => f.esTransversal);

    const countForFase = (faseId) =>
      isAiEng ? getTarjetasAiEngPorFase(faseId).length : getTarjetasPorFase(faseId).length;

    const renderPhaseNavBtn = (fase) => {
      const isAct = curCat === fase.id;
      const count = countForFase(fase.id);
      const estadoLabel = ESTADO_FASE_ETIQUETA[fase.estado] || fase.estado.toUpperCase();
      const isPend = fase.estado === 'pendiente';
      return `
        <button
          type="button"
          data-atlas-dash-cat="${fase.id}"
          aria-current="${isAct ? 'true' : 'false'}"
          class="w-full text-left px-2 py-1.5 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
            isAct
              ? 'bg-amber-500/20 text-white border-amber-400/60 shadow-sm'
              : 'bg-transparent hover:bg-white/5 border-transparent'
          } ${isPend && !isAct ? 'opacity-65' : ''}"
        >
          <div class="flex items-stretch gap-2 min-w-0">
            <span class="w-1 rounded-full shrink-0 my-0.5" style="background:${fase.color}"></span>
            <div class="min-w-0">
              <div class="text-xs font-semibold truncate ${
                isAct ? 'text-amber-200' : isPend ? 'text-slate-400' : 'text-slate-200'
              }">${fase.nombre}</div>
              <div class="font-mono text-[9px] uppercase tracking-wider ${
                fase.estado === 'siguiente'
                  ? 'text-emerald-300 font-bold'
                  : isPend
                    ? 'text-slate-500'
                    : 'text-slate-400'
              }">
                ${estadoLabel}${fase.esTransversal ? ' · TRANSVERSAL' : ''}
              </div>
            </div>
          </div>
          <span class="font-mono text-[11px] shrink-0 ${
            isAct ? 'text-amber-300 font-bold' : 'text-slate-400'
          }">${count}</span>
        </button>
      `;
    };

    // Columna A (Izquierda): Fases del ciclo ADLC + Govern + Todos por número + Favoritos + nota El bucle
    const colA = `
      <div class="atlas-col-categories p-3 border-r border-white/10 bg-black/20 shrink-0 justify-between overflow-y-auto">
        <div>
          <div class="pb-2 mb-2 border-b border-white/10">
            ${
              isAiEng
                ? `
                <div class="flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full shrink-0" style="background:${AI_ENG_ACCENT_COLOR}"></span>
                  <h2 class="font-title text-xs font-bold text-white tracking-wide truncate">AI Engineering</h2>
                </div>
                <p class="text-[10px] text-slate-400 mt-0.5 leading-snug">${todosCount} dashboards de este piso por fase (ADLC)</p>
              `
                : `
                <h2 class="font-title text-sm font-bold text-white tracking-wide">Dashboards</h2>
                <p class="text-[10px] text-slate-400 mt-0.5 leading-snug">Ordenados por fase del ciclo del agente (ADLC)</p>
              `
            }
          </div>

          <div class="space-y-0.5" role="listbox" aria-label="Fases del ciclo ADLC">
            ${cicloFases.map(renderPhaseNavBtn).join('')}

            <div class="h-px bg-white/10 my-1.5" role="separator"></div>

            ${governFase ? renderPhaseNavBtn(governFase) : ''}

            <div class="h-px bg-white/10 my-1.5" role="separator"></div>

            <button
              type="button"
              data-atlas-dash-cat="todos"
              aria-current="${curCat === 'todos' ? 'true' : 'false'}"
              class="w-full text-left px-2.5 py-1.5 rounded-xl border transition flex items-center justify-between text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                curCat === 'todos'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
                  : 'text-slate-300 hover:bg-white/5 border-transparent'
              }"
            >
              <div>
                <div class="font-semibold">Todos por número</div>
                <div class="font-mono text-[9px] uppercase text-slate-500">SIN AGRUPAR · 0 AL ${todosCount - 1}</div>
              </div>
              <span class="font-mono text-[11px]">${todosCount}</span>
            </button>

            <button
              type="button"
              data-atlas-dash-cat="favoritos"
              aria-current="${curCat === 'favoritos' ? 'true' : 'false'}"
              class="w-full text-left px-2.5 py-1.5 rounded-xl border transition flex items-center justify-between text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                curCat === 'favoritos'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
                  : 'text-slate-300 hover:bg-white/5 border-transparent'
              }"
            >
              <span>Favoritos</span>
              <span class="font-mono text-[11px]">${favCardsCount}</span>
            </button>
          </div>
        </div>

        <div class="mt-2.5 p-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] text-[10px] text-slate-300 leading-snug">
          <strong class="text-white">El bucle:</strong> lo que falla en <strong class="text-pink-300">Monitor</strong> vuelve a <strong class="text-sky-300">Build</strong> como corrección y entra a <strong class="text-emerald-300">Test</strong> como caso nuevo.
        </div>
      </div>
    `;

    // Pestañas compactas para pantallas < 1100px
    const compactTabs = `
      <div class="atlas-tabs-categories-compact items-center gap-1 pb-2 mb-2 border-b border-white/10 overflow-x-auto shrink-0">
        ${FASES_ADLC.map((f) => {
          const active = curCat === f.id;
          const cnt = countForFase(f.id);
          return `
            <button
              type="button"
              data-atlas-dash-cat="${f.id}"
              aria-current="${active ? 'true' : 'false'}"
              class="px-2 py-1 rounded-lg border text-[11px] whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                active
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }"
            >
              <i class="w-1.5 h-2.5 rounded-sm" style="background:${f.color}"></i>
              <span>${f.corto}</span>
              <span class="font-mono text-[10px] opacity-75">${cnt}</span>
            </button>
          `;
        }).join('')}
        <button
          type="button"
          data-atlas-dash-cat="todos"
          aria-current="${curCat === 'todos' ? 'true' : 'false'}"
          class="px-2 py-1 rounded-lg border text-[11px] whitespace-nowrap cursor-pointer ${
            curCat === 'todos'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
              : 'bg-white/5 text-slate-300 border-white/10'
          }"
        >Todos (${todosCount})</button>
        <button
          type="button"
          data-atlas-dash-cat="favoritos"
          aria-current="${curCat === 'favoritos' ? 'true' : 'false'}"
          class="px-2 py-1 rounded-lg border text-[11px] whitespace-nowrap cursor-pointer ${
            curCat === 'favoritos'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
              : 'bg-white/5 text-slate-300 border-white/10'
          }"
        >★ (${favCardsCount})</button>
      </div>
    `;

    // Encabezado superior propio del piso cuando estamos en AI Engineering
    const aiEngScopeBannerHTML = isAiEng
      ? `
        <div id="atlas-ai-eng-scope-header" class="mb-2.5 px-3 py-2 rounded-xl bg-[#a855f7]/10 border border-[#a855f7]/35 border-l-4 shrink-0" style="border-left-color:${AI_ENG_ACCENT_COLOR}">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <h2 class="font-title text-xs sm:text-sm font-bold text-white tracking-wide">
              ${AI_ENG_HEADER_META.titulo}
            </h2>
            <span class="px-1.5 py-0.5 rounded bg-[#a855f7]/25 text-[#e9d5ff] border border-[#a855f7]/50 font-mono text-[9px] font-bold uppercase tracking-wider shrink-0">PISO</span>
          </div>
          <p class="text-[11px] text-slate-300 mt-0.5 leading-snug">
            ${AI_ENG_HEADER_META.subtitulo}
          </p>
        </div>
      `
      : '';

    // Encabezado de la fase o categoría en la columna central
    let centerHeaderHTML = '';
    if (curFaseMeta) {
      const estadoPill = ESTADO_FASE_ETIQUETA[curFaseMeta.estado] || curFaseMeta.estado.toUpperCase();
      centerHeaderHTML = `
        <div class="mb-2.5 pb-2 border-b border-white/10 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h3 class="font-title text-sm font-bold tracking-wide" style="color:${curFaseMeta.color}">
            ${curFaseMeta.nombre}
          </h3>
          <span
            class="px-2 py-0.5 rounded-md font-mono text-[9px] font-bold uppercase tracking-wider"
            style="background:${curFaseMeta.color}22; color:${curFaseMeta.color}; border:1px solid ${curFaseMeta.color}66"
          >${estadoPill}</span>
          <p class="text-[11px] text-slate-300 truncate flex-1 min-w-[200px]">
            <span class="text-white font-medium">${curFaseMeta.pregunta}</span>
            <span class="text-slate-400"> · ${curFaseMeta.nota}</span>
          </p>
        </div>
      `;
    } else if (curCat === 'todos') {
      centerHeaderHTML = `
        <div class="mb-2.5 pb-2 border-b border-white/10 flex items-baseline justify-between gap-2">
          <div>
            <h3 class="font-title text-sm font-bold text-white">Todos por número (0 al ${todosCount - 1})</h3>
            <p class="text-[11px] text-slate-400">${
              isAiEng
                ? `Los ${todosCount} dashboards del piso AI Engineering ordenados del 0 al ${todosCount - 1}.`
                : `Cada dashboard una sola vez en su casa principal, ordenado del 0 al ${todosCount - 1} sin agrupar.`
            }</p>
          </div>
          <span class="font-mono text-xs text-amber-300 font-bold">${todosCount} dashboards</span>
        </div>
      `;
    } else {
      centerHeaderHTML = `
        <div class="mb-2.5 pb-2 border-b border-white/10 flex items-baseline justify-between gap-2">
          <div>
            <h3 class="font-title text-sm font-bold text-amber-300">${
              isAiEng ? 'Dashboards favoritos · AI Eng' : 'Dashboards favoritos'
            }</h3>
            <p class="text-[11px] text-slate-400">${
              isAiEng
                ? 'Tus tarjetas de AI Engineering fijadas con ★.'
                : 'Tus tarjetas fijadas con ★ (distingue número y enfoque).'
            }</p>
          </div>
          <span class="font-mono text-xs text-amber-300 font-bold">${favCardsCount} guardados</span>
        </div>
      `;
    }

    // Cuerpo de tarjetas en Columna B
    const hasActiveFilters =
      Boolean(q) ||
      filterState.clase !== 'todas' ||
      filterState.optimiza !== 'todo';
    let centerCardsHTML = '';
    if (filteredCards.length === 0) {
      centerCardsHTML = `
        <div class="py-10 text-center text-xs text-slate-400">
          ${
            curCat === 'favoritos' && !hasActiveFilters
              ? 'Aún no tienes dashboards marcados con ★. Pulsa la estrella en cualquier tarjeta para fijarla aquí.'
              : 'Ningún dashboard de esta fase cumple el filtro'
          }
        </div>
      `;
    } else if (isPhaseView) {
      const casaCards = filteredCards
        .filter((c) => c.tipo === 'casa')
        .sort((a, b) => a.number - b.number);
      const enfoqueCards = filteredCards
        .filter((c) => c.tipo === 'enfoque' || c.tipo === 'nuevo')
        .sort((a, b) => a.number - b.number);
      const secondGroupLabel = isAiEng ? 'POR CREAR EN ESTA FASE' : 'CON EL ENFOQUE DE ESTA FASE';

      centerCardsHTML = `
        <div class="space-y-4">
          ${
            casaCards.length > 0
              ? `
              <div>
                <div class="flex items-center gap-1.5 mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                  <span class="w-2 h-2 rounded-xs" style="background:${curFaseMeta.color}"></span>
                  <span>VIVEN EN ESTA FASE</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  ${casaCards
                    .map((c) =>
                      this.renderDashboardCardHTML(c, selectedCard?.cardKey, phasePending)
                    )
                    .join('')}
                </div>
              </div>
            `
              : ''
          }
          ${
            enfoqueCards.length > 0
              ? `
              <div>
                <div class="flex items-center gap-1.5 mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                  <span class="w-2 h-2 rounded-xs opacity-70" style="background:${curFaseMeta.color}"></span>
                  <span>${secondGroupLabel}</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  ${enfoqueCards
                    .map((c) =>
                      this.renderDashboardCardHTML(c, selectedCard?.cardKey, phasePending)
                    )
                    .join('')}
                </div>
              </div>
            `
              : ''
          }
        </div>
      `;
    } else {
      centerCardsHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          ${filteredCards
            .map((c) => this.renderDashboardCardHTML(c, selectedCard?.cardKey, false))
            .join('')}
        </div>
      `;
    }

    const colB = `
      <div class="atlas-col-list flex-1 min-w-0 p-3.5 overflow-y-auto flex flex-col">
        ${compactTabs}
        ${aiEngScopeBannerHTML}
        ${centerHeaderHTML}

        ${this.renderDashboardsFirstTimeBannerHTML()}

        <div class="mb-3 shrink-0 flex flex-wrap items-center gap-2">
          <div class="relative flex-1 min-w-[165px]">
            <input
              id="atlas-dashboard-filter"
              type="text"
              value="${filterState.q}"
              placeholder="${
                isAiEng
                  ? 'Filtrar por nombre, número o pregunta...'
                  : 'Filtrar por nombre, número o enfoque...'
              }"
              aria-label="Filtrar dashboards"
              class="w-full px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400/70"
            />
          </div>

          <label class="flex items-center gap-1.5 text-[10px] font-mono text-slate-300 bg-white/5 border border-white/15 rounded-xl px-2 py-1">
            <span class="text-slate-400 uppercase">Clase</span>
            <select
              id="atlas-dashboard-clase-filter"
              aria-label="Filtrar por clase de dashboard"
              class="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="todas" class="bg-slate-900" ${filterState.clase === 'todas' ? 'selected' : ''}>Todas</option>
              <option value="accionable" class="bg-slate-900" ${filterState.clase === 'accionable' ? 'selected' : ''}>Accionable</option>
              <option value="mixto" class="bg-slate-900" ${filterState.clase === 'mixto' ? 'selected' : ''}>Mixto</option>
              <option value="informativo" class="bg-slate-900" ${filterState.clase === 'informativo' ? 'selected' : ''}>Informativo</option>
            </select>
          </label>

          <label class="flex items-center gap-1.5 text-[10px] font-mono text-slate-300 bg-white/5 border border-white/15 rounded-xl px-2 py-1">
            <span class="text-slate-400 uppercase">Optimiza</span>
            <select
              id="atlas-dashboard-optimiza-filter"
              aria-label="Filtrar por qué optimiza el dashboard"
              class="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="todo" class="bg-slate-900" ${filterState.optimiza === 'todo' ? 'selected' : ''}>Todo</option>
              <option value="agentes" class="bg-slate-900" ${filterState.optimiza === 'agentes' ? 'selected' : ''}>Agentes</option>
              <option value="proceso" class="bg-slate-900" ${filterState.optimiza === 'proceso' ? 'selected' : ''}>Proceso</option>
              <option value="tokens" class="bg-slate-900" ${filterState.optimiza === 'tokens' ? 'selected' : ''}>Tokens</option>
            </select>
          </label>
        </div>

        ${centerCardsHTML}
      </div>
    `;

    // Columna C (Derecha · Vista previa)
    const sel = selectedCard;
    const isWeb = sel.type === 'external_dashboard';
    const isFav = this.app.navigation?.isDashboardFavorite(
      sel.number,
      sel.enfoqueId,
      sel.departamento || null
    );
    const selFaseMeta = sel.faseMeta || curFaseMeta || FASES_ADLC[0];
    const selPhasePending = selFaseMeta?.estado === 'pendiente';
    const tipoTexto =
      sel.tipo === 'nuevo' || sel.isPorCrear
        ? 'Nuevo, por crear'
        : sel.tipo === 'enfoque'
          ? 'Enfoque de esta fase'
          : isAiEng
            ? 'Piso · AI Engineering'
            : 'Casa principal';
    const seAbreEnTexto = sel.isPorCrear
      ? 'Por crear'
      : isAiEng
        ? `${isWeb ? 'Pestaña nueva (web)' : 'Escena 3D'} · departamento=ai-engineering`
        : `${isWeb ? 'Pestaña nueva (web)' : 'Escena 3D'}${sel.enfoque ? ` · pestaña ${sel.enfoque}` : ''}`;
    const datosTexto = selPhasePending ? 'Aún sin datos' : 'De ejemplo';

    const otrasApariciones = isAiEng
      ? []
      : getOtrasAparicionesDashboard(sel.number, sel.fase, sel.enfoqueId);
    const queMirarItems = Array.isArray(sel.queMirar) && sel.queMirar.length > 0
      ? sel.queMirar
      : [sel.summary];

    const colC = `
      <div class="atlas-col-preview p-3.5 border-l border-white/10 bg-black/25 shrink-0 flex flex-col justify-between gap-3 overflow-y-auto">
        <div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300 truncate">
                DASHBOARD ${sel.number}${sel.enfoque ? ` · ${sel.enfoque.toUpperCase()}` : ''}
              </span>
              ${
                isAiEng
                  ? `<span class="px-1.5 py-0.5 rounded bg-[#a855f7]/20 text-[#d8b4fe] border border-[#a855f7]/50 font-mono text-[8px] font-bold uppercase tracking-wider shrink-0">PISO</span>`
                  : ''
              }
            </div>
            <button
              type="button"
              data-atlas-close="true"
              aria-label="Cerrar explorador (Esc)"
              class="hidden md:flex w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 items-center justify-center text-xs text-slate-300 hover:text-white transition cursor-pointer"
            >✕</button>
          </div>

          <h3 class="font-title text-base font-bold text-white mt-1">${sel.name}</h3>
          <p class="text-xs text-amber-200/90 font-medium mt-1 leading-relaxed">${sel.whatItAnswers}</p>

          <dl class="mt-2.5 pt-2.5 border-t border-white/10 space-y-1.5 text-[11px] font-mono">
            <div class="flex items-center justify-between gap-2">
              <dt class="text-slate-400">Fase</dt>
              <dd class="font-bold text-right" style="color:${selFaseMeta.color}">${selFaseMeta.nombre}</dd>
            </div>
            <div class="flex items-center justify-between gap-2">
              <dt class="text-slate-400">Tipo</dt>
              <dd class="text-white text-right">${tipoTexto}</dd>
            </div>
            <div class="flex items-start justify-between gap-2">
              <dt class="text-slate-400 shrink-0">Se abre en</dt>
              <dd class="text-white text-right leading-tight">${seAbreEnTexto}</dd>
            </div>
            <div class="flex items-center justify-between gap-2">
              <dt class="text-slate-400">Datos</dt>
              <dd class="${selPhasePending ? 'text-slate-400' : 'text-amber-300 font-semibold'}">${datosTexto}</dd>
            </div>
          </dl>

          <div class="mt-3 pt-2.5 border-t border-white/10">
            <div class="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              QUÉ MIRAR EN ESTA FASE
            </div>
            <ul class="space-y-1 text-xs text-slate-200 list-disc pl-4 leading-snug">
              ${queMirarItems.map((item) => `<li>${item}</li>`).join('')}
            </ul>
          </div>

          ${this.renderPreviewClaseOptimizaBlockHTML(sel)}

          ${
            otrasApariciones.length > 0
              ? `
              <div class="mt-3 pt-2.5 border-t border-white/10">
                <div class="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  TAMBIÉN APARECE EN
                </div>
                <div class="flex flex-wrap gap-1.5">
                  ${otrasApariciones
                    .map((ap) => {
                      const chipLabel = ap.enfoque
                        ? `${ap.faseMeta.corto} · ${ap.enfoque}`
                        : ap.faseMeta.corto;
                      return `
                        <button
                          type="button"
                          data-atlas-jump-fase="${ap.fase}"
                          data-atlas-jump-card="${ap.cardKey}"
                          style="border-color:${ap.faseMeta.color}66; color:${ap.faseMeta.color}; background:${ap.faseMeta.color}18"
                          class="px-2 py-0.5 rounded-lg border font-mono text-[10px] font-semibold hover:brightness-125 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                          title="Saltar a ${ap.faseMeta.nombre}${ap.enfoque ? ' (' + ap.enfoque + ')' : ''}"
                        >${chipLabel}</button>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `
              : ''
          }
        </div>

        <div class="space-y-2 pt-2 border-t border-white/10">
          <div class="flex items-center gap-2">
            ${
              sel.isPorCrear
                ? `
                <button
                  type="button"
                  id="atlas-primary-action-btn"
                  disabled
                  aria-disabled="true"
                  class="flex-1 py-2 px-3 rounded-xl bg-white/5 border border-white/10 text-slate-400 font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-not-allowed opacity-70"
                >
                  <span>Por crear</span>
                </button>
              `
                : `
                <button
                  type="button"
                  id="atlas-primary-action-btn"
                  data-atlas-execute="dashboard-open"
                  class="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Abrir</span>
                  <span>↗</span>
                </button>
              `
            }
            <button
              type="button"
              data-atlas-fav-dash="${sel.cardKey}"
              aria-label="Alternar favorito de dashboard ${sel.number}${sel.enfoque ? ' ' + sel.enfoque : ''}"
              class="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-medium transition cursor-pointer ${
                isFav ? 'text-amber-300 border-amber-400/50' : 'text-slate-300'
              }"
            >
              ${isFav ? '★' : '☆'}
            </button>
          </div>
          ${
            sel.secondaryAction
              ? `
              <button
                type="button"
                data-atlas-execute="dashboard-secondary"
                class="w-full py-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-amber-300 text-xs font-semibold transition cursor-pointer"
              >
                ${sel.secondaryLabel || 'Ver en la escena 3D'}
              </button>
            `
              : ''
          }
        </div>
      </div>
    `;

    return colA + colB + colC;
  }

  // -------------------------------------------------------------------------
  // SECCIÓN 4: FAVORITOS (Lugares + Dashboards en 'devminus_favorites_v1', teclas 1–9)
  // -------------------------------------------------------------------------
  buildFavoritosSectionHTML() {
    const allFavs = this.app.navigation?.favorites || [];
    const curCat = this.activeCategory.favoritos || 'todos';

    const filteredFavs = allFavs
      .map((f, globalIdx) => ({ ...f, slotNum: globalIdx + 1 }))
      .filter((f) => {
        if (curCat === 'lugares') return f.type !== 'dashboard';
        if (curCat === 'dashboards') return f.type === 'dashboard';
        return true;
      });

    const placeFavCount = allFavs.filter((f) => f.type !== 'dashboard').length;
    const dashFavCount = allFavs.filter((f) => f.type === 'dashboard').length;

    let selSlot = Number(this.selectedId.favoritos) || (filteredFavs[0]?.slotNum ?? 0);
    let selectedFav = filteredFavs.find((f) => f.slotNum === selSlot) || filteredFavs[0] || null;
    if (selectedFav) {
      this.selectedId.favoritos = selectedFav.slotNum;
    }

    const colA = `
      <div class="atlas-col-categories p-3.5 border-r border-white/10 bg-black/20 shrink-0 justify-between">
        <div>
          <div class="pb-2.5 mb-2.5 border-b border-white/10">
            <h2 class="font-title text-sm font-bold text-white tracking-wide">Favoritos</h2>
            <p class="text-[11px] text-slate-400 mt-0.5">Accesos rápidos (teclas 1 a 9)</p>
          </div>
          <div class="space-y-1">
            <button
              type="button"
              data-atlas-fav-cat="todos"
              class="w-full text-left px-2.5 py-2 rounded-xl border text-xs flex items-center justify-between cursor-pointer ${
                curCat === 'todos'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
                  : 'text-slate-300 hover:bg-white/5 border-transparent'
              }"
            >
              <span>Todos</span>
              <span class="font-mono">${allFavs.length}</span>
            </button>
            <button
              type="button"
              data-atlas-fav-cat="lugares"
              class="w-full text-left px-2.5 py-2 rounded-xl border text-xs flex items-center justify-between cursor-pointer ${
                curCat === 'lugares'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
                  : 'text-slate-300 hover:bg-white/5 border-transparent'
              }"
            >
              <span>Lugares</span>
              <span class="font-mono">${placeFavCount}</span>
            </button>
            <button
              type="button"
              data-atlas-fav-cat="dashboards"
              class="w-full text-left px-2.5 py-2 rounded-xl border text-xs flex items-center justify-between cursor-pointer ${
                curCat === 'dashboards'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold'
                  : 'text-slate-300 hover:bg-white/5 border-transparent'
              }"
            >
              <span>Dashboards</span>
              <span class="font-mono">${dashFavCount}</span>
            </button>
          </div>
        </div>
        <div class="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-500">
          Teclas 1–9 abren directo
        </div>
      </div>
    `;

    const colB = `
      <div class="atlas-col-list flex-1 min-w-0 p-3.5 overflow-y-auto flex flex-col">
        ${
          filteredFavs.length === 0
            ? `
            <div class="flex-1 flex flex-col items-center justify-center text-center p-6">
              <div class="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center justify-center text-lg mb-2">★</div>
              <div class="text-sm font-bold text-white">Marca con ★ un lugar o un dashboard</div>
              <p class="text-xs text-slate-400 mt-1 max-w-xs">
                Puedes fijar hasta 9 favoritos entre lugares del campus, pisos de la torre y dashboards para abrirlos con las teclas 1 a 9.
              </p>
            </div>
          `
            : `
            <div class="space-y-1.5">
              ${filteredFavs
                .map((fav) => {
                  const isSel = selectedFav && selectedFav.slotNum === fav.slotNum;
                  const isDash = fav.type === 'dashboard';
                  return `
                    <div
                      data-atlas-fav-slot="${fav.slotNum}"
                      tabindex="0"
                      role="option"
                      aria-selected="${isSel ? 'true' : 'false'}"
                      class="p-2.5 rounded-xl border transition flex items-center justify-between gap-2.5 cursor-pointer ${
                        isSel
                          ? 'bg-amber-500/20 border-amber-400/70 text-white shadow-md'
                          : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-200'
                      }"
                    >
                      <div class="flex items-center gap-2.5 min-w-0">
                        <span class="w-6 h-6 rounded-lg bg-amber-500/25 border border-amber-400/50 font-mono text-xs font-bold text-amber-300 flex items-center justify-center shrink-0">
                          ${fav.slotNum}
                        </span>
                        <div class="min-w-0">
                          <div class="text-xs font-bold truncate">${fav.label}</div>
                          <div class="text-[10px] font-mono text-slate-400 uppercase">
                            ${isDash ? `Dashboard N.º ${fav.dashboardNum}` : 'Lugar del campus'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        data-atlas-remove-fav="${fav.slotNum - 1}"
                        title="Quitar de Favoritos"
                        aria-label="Quitar ${fav.label} de Favoritos"
                        class="text-amber-400 hover:text-slate-300 text-sm px-1.5 cursor-pointer"
                      >★</button>
                    </div>
                  `;
                })
                .join('')}
            </div>
          `
        }
      </div>
    `;

    const colC = `
      <div class="atlas-col-preview p-3.5 border-l border-white/10 bg-black/25 shrink-0 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              ${selectedFav ? `ATAJO TECLA ${selectedFav.slotNum}` : 'SIN SELECCIÓN'}
            </span>
            <button
              type="button"
              data-atlas-close="true"
              aria-label="Cerrar explorador (Esc)"
              class="hidden md:flex w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 items-center justify-center text-xs text-slate-300 hover:text-white transition cursor-pointer"
            >✕</button>
          </div>
          ${
            selectedFav
              ? `
              <h3 class="font-title text-sm font-bold text-white mt-2">${selectedFav.label}</h3>
              <p class="text-xs text-slate-300 mt-1">
                ${
                  selectedFav.type === 'dashboard'
                    ? 'Dashboard marcado en favoritos. Pulsa Abrir o su número en el teclado.'
                    : 'Lugar guardado en favoritos. Pulsa Ir aquí o su tecla rápida.'
                }
              </p>
            `
              : `<p class="text-xs text-slate-400 mt-3">Selecciona una estrella ★ en Campus, Torre o Dashboards.</p>`
          }
        </div>
        ${
          selectedFav
            ? `
            <div class="pt-2 border-t border-white/10">
              <button
                type="button"
                id="atlas-primary-action-btn"
                data-atlas-execute="favorite-open"
                class="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer shadow-lg"
              >
                ${selectedFav.type === 'dashboard' ? 'Abrir dashboard ↗' : 'Ir aquí ↵'}
              </button>
            </div>
          `
            : ''
        }
      </div>
    `;

    return colA + colB + colC;
  }

  // -------------------------------------------------------------------------
  // SECCIÓN 5: ESCENA (Luz, Capas X-Ray/Letreros/Cinemático y Acciones Captura/Atajos)
  // -------------------------------------------------------------------------
  buildEscenaSectionHTML() {
    const curAtm = this.app.currentAtmosphere || 'noon';
    const xrayOn = Boolean(this.app.globalXRayMode);
    const labelsOn = Boolean(this.app.showLabels);

    const colA = `
      <div class="atlas-col-categories p-3.5 border-r border-white/10 bg-black/20 shrink-0 justify-between">
        <div>
          <div class="pb-2.5 mb-2.5 border-b border-white/10">
            <h2 class="font-title text-sm font-bold text-white tracking-wide">Escena 3D</h2>
            <p class="text-[11px] text-slate-400 mt-0.5">Luz, capas y utilidades</p>
          </div>
          <div class="space-y-1 text-xs">
            <div class="px-2.5 py-2 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/60 font-semibold">
              Controles de escena
            </div>
          </div>
        </div>
        <div class="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-500">
          Tecla H: Cinemático · ?: Atajos
        </div>
      </div>
    `;

    const colB = `
      <div class="atlas-col-list flex-1 min-w-0 p-3.5 overflow-y-auto space-y-4">
        <!-- 1. Luz del cielo -->
        <div>
          <div class="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Luz (Atmósfera del campus)
          </div>
          <div class="grid grid-cols-3 gap-2">
            <button
              type="button"
              data-atlas-atm="noon"
              class="p-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                curAtm === 'noon'
                  ? 'bg-amber-500/25 text-amber-200 border-amber-400/70 shadow-md'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }"
            >Mediodía</button>
            <button
              type="button"
              data-atlas-atm="sunset"
              class="p-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                curAtm === 'sunset'
                  ? 'bg-amber-500/25 text-amber-200 border-amber-400/70 shadow-md'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }"
            >Atardecer dorado</button>
            <button
              type="button"
              data-atlas-atm="night"
              class="p-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                curAtm === 'night'
                  ? 'bg-amber-500/25 text-amber-200 border-amber-400/70 shadow-md'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }"
            >Noche</button>
          </div>
        </div>

        <!-- 2. Capas (Interruptores) -->
        <div>
          <div class="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Capas de visualización
          </div>
          <div class="space-y-1.5">
            <button
              type="button"
              id="atlas-toggle-xray"
              class="w-full p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 flex items-center justify-between text-xs text-white transition cursor-pointer"
            >
              <span>Techos retráctiles (X-Ray)</span>
              <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                xrayOn
                  ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50'
                  : 'bg-white/5 text-slate-400'
              }">${xrayOn ? 'ACTIVO' : 'APAGADO'}</span>
            </button>

            <button
              type="button"
              id="atlas-toggle-labels"
              class="w-full p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 flex items-center justify-between text-xs text-white transition cursor-pointer"
            >
              <span>Letreros visibles (Etiquetas 3D)</span>
              <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                labelsOn
                  ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50'
                  : 'bg-white/5 text-slate-400'
              }">${labelsOn ? 'ACTIVO' : 'OCULTO'}</span>
            </button>

            <button
              type="button"
              id="atlas-toggle-cinematic"
              class="w-full p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 flex items-center justify-between text-xs text-white transition cursor-pointer"
            >
              <span>Modo cinemático (Ocultar interfaz)</span>
              <span class="font-mono text-[10px] text-slate-400">Tecla H</span>
            </button>
          </div>
        </div>

        <!-- 3. Acciones -->
        <div>
          <div class="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Acciones
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              id="atlas-btn-screenshot"
              class="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white transition cursor-pointer"
            >Captura HD (PNG)</button>
            <button
              type="button"
              id="atlas-btn-shortcuts"
              class="p-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-semibold text-amber-200 transition cursor-pointer"
            >Atajos de teclado (?)</button>
          </div>
        </div>
      </div>
    `;

    const colC = `
      <div class="atlas-col-preview p-3.5 border-l border-white/10 bg-black/25 shrink-0 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">ESTADO DE ESCENA</span>
            <button
              type="button"
              data-atlas-close="true"
              aria-label="Cerrar explorador (Esc)"
              class="hidden md:flex w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 items-center justify-center text-xs text-slate-300 hover:text-white transition cursor-pointer"
            >✕</button>
          </div>
          <h3 class="font-title text-sm font-bold text-white mt-2">Configuración Visual</h3>
          <dl class="mt-3 space-y-2 text-xs font-mono border-t border-white/10 pt-3">
            <div class="flex items-center justify-between">
              <dt class="text-slate-400">Luz activa</dt>
              <dd class="text-amber-300 font-bold">${
                curAtm === 'noon' ? 'Mediodía' : curAtm === 'sunset' ? 'Atardecer dorado' : 'Noche'
              }</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-slate-400">Techos X-Ray</dt>
              <dd class="text-white">${xrayOn ? 'Abiertos' : 'Cerrados'}</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-slate-400">Letreros 3D</dt>
              <dd class="text-white">${labelsOn ? 'Visibles' : 'Ocultos'}</dd>
            </div>
          </dl>

          <div class="mt-4 pt-3 border-t border-white/10">
            <div class="text-[10px] font-mono uppercase text-slate-400 mb-1.5">Versiones anteriores</div>
            <div class="flex items-center gap-1.5">
              <a href="?concept=concept1" class="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-300 no-underline">C1</a>
              <a href="?concept=concept2" class="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-300 no-underline">C2</a>
              <a href="?concept=concept3" class="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-300 no-underline">C3</a>
              <a href="?concept=concept4&nav=1" class="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-mono text-amber-300 no-underline ml-auto" title="Comparar con Modelo 1">Barra M1</a>
            </div>
          </div>
        </div>
      </div>
    `;

    return colA + colB + colC;
  }

  // =========================================================================
  // 5. EVENTOS DEL EXPLORADOR, ACCIONES Y TECLADO
  // =========================================================================

  bindExplorerEvents(drawer) {
    // Cerrar
    drawer.querySelectorAll('[data-atlas-close]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closeExplorer(true);
      });
    });

    // Pestañas móviles de sección
    drawer.querySelectorAll('[data-atlas-mobile-tab]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sec = btn.getAttribute('data-atlas-mobile-tab');
        this.openSection(sec);
      });
    });

    // Recientes (1 clic para volar)
    drawer.querySelectorAll('[data-atlas-recent-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-atlas-recent-id');
        const entry = (this.app.navigation?.history || []).find((h) => h && h.id === id);
        if (entry) {
          this.closeExplorer(false);
          this.app.navigation?.applyNavEntry(entry);
        }
      });
    });

    // --- CAMPUS ---
    drawer.querySelectorAll('[data-atlas-cat]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const catId = btn.getAttribute('data-atlas-cat');
        this.activeCategory.campus = catId;
        const zone = this.campusZones.find((z) => z.id === catId);
        if (zone && zone.items.length > 0) {
          this.selectedId.campus = zone.items[0].id;
        }
        this.renderExplorer();
      });
    });

    drawer.querySelectorAll('[data-atlas-item]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-atlas-fav-place]')) return;
        e.stopPropagation();
        const itemId = row.getAttribute('data-atlas-item');
        this.selectedId.campus = itemId;
        this.renderExplorer();
      });
      row.addEventListener('dblclick', (e) => {
        if (e.target.closest('[data-atlas-fav-place]')) return;
        e.stopPropagation();
        const itemId = row.getAttribute('data-atlas-item');
        this.selectedId.campus = itemId;
        this.executeCurrentSelection();
      });
    });

    drawer.querySelectorAll('[data-atlas-fav-place]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const placeId = btn.getAttribute('data-atlas-fav-place');
        const pt = this.allCampusPoints.find((p) => p.id === placeId);
        if (pt) {
          this.app.navigation?.togglePlaceFavorite({
            type: pt.type === 'cicd_phase' ? 'cicd-phase' : 'edificio',
            id: pt.id,
            phaseKey: pt.phaseKey,
            label: pt.name,
            crumbs: [pt.zoneTitle, pt.name],
            ir: pt.id
          });
          this.renderExplorer();
        }
      });
    });

    // --- TORRE ---
    drawer.querySelectorAll('[data-atlas-torre-item]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const deptId = el.getAttribute('data-atlas-torre-item');
        this.selectedId.torre = deptId;
        this.renderExplorer();
      });
      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        const deptId = el.getAttribute('data-atlas-torre-item');
        this.selectedId.torre = deptId;
        this.executeTorreFly(deptId);
      });
    });

    drawer.querySelectorAll('[data-atlas-fav-torre]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const deptId = btn.getAttribute('data-atlas-fav-torre');
        const dept = TORRE_DEPARTMENTS_META_4.find((d) => d.id === deptId);
        if (dept) {
          this.app.navigation?.togglePlaceFavorite({
            type: 'torre-dept',
            id: dept.id,
            label: `${dept.pisos} · ${dept.nombre}`,
            crumbs: ['Torre', `${dept.pisos} · ${dept.nombre}`],
            ir: `torre-${dept.id}`
          });
          this.renderExplorer();
        }
      });
    });

    // --- DASHBOARDS (General y AI Engineering) ---
    const dashMode = this.activeSection === 'ai-eng' ? 'ai-eng' : 'dashboards';

    drawer.querySelectorAll('[data-atlas-dash-cat]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextCat = btn.getAttribute('data-atlas-dash-cat');
        this.activeCategory[dashMode] = nextCat;
        const nextCards = this.getActiveDashboardsCategoryCards(nextCat, dashMode);
        if (nextCards.length > 0) {
          this.selectedId[dashMode] = nextCards[0].cardKey;
        }
        this.syncDashboardsBreadcrumbs(dashMode);
        this.renderExplorer();
      });
    });

    const dashFilterInput = drawer.querySelector('#atlas-dashboard-filter');
    if (dashFilterInput) {
      dashFilterInput.addEventListener('input', (e) => {
        if (dashMode === 'ai-eng') {
          this.aiEngFilter = e.target.value;
        } else {
          this.dashboardFilter = e.target.value;
        }
        const pos = e.target.selectionStart;
        this.renderExplorer();
        const nextInput = document.getElementById('atlas-dashboard-filter');
        if (nextInput) {
          nextInput.focus();
          try {
            nextInput.setSelectionRange(pos, pos);
          } catch {}
        }
      });
    }

    const dashClaseSelect = drawer.querySelector('#atlas-dashboard-clase-filter');
    if (dashClaseSelect) {
      dashClaseSelect.addEventListener('change', (e) => {
        const val = e.target.value || 'todas';
        if (dashMode === 'ai-eng') {
          this.aiEngClaseFilter = val;
        } else {
          this.dashboardClaseFilter = val;
        }
        this.renderExplorer();
      });
    }

    const dashOptimizaSelect = drawer.querySelector('#atlas-dashboard-optimiza-filter');
    if (dashOptimizaSelect) {
      dashOptimizaSelect.addEventListener('change', (e) => {
        const val = e.target.value || 'todo';
        if (dashMode === 'ai-eng') {
          this.aiEngOptimizaFilter = val;
        } else {
          this.dashboardOptimizaFilter = val;
        }
        this.renderExplorer();
      });
    }

    const dismissHintBtn = drawer.querySelector('#atlas-dismiss-dashboards-hint');
    if (dismissHintBtn) {
      dismissHintBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.dismissDashboardsHint();
      });
    }

    drawer.querySelectorAll('[data-atlas-card-direct-open]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cardKey = btn.getAttribute('data-atlas-card-direct-open');
        if (cardKey) {
          this.selectedId[dashMode] = cardKey;
          this.executeSelectedDashboardCard(dashMode);
        }
      });
    });

    drawer.querySelectorAll('[data-atlas-dash-card]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-atlas-fav-dash]') || e.target.closest('[data-atlas-card-direct-open]')) return;
        e.stopPropagation();
        this.selectedId[dashMode] = card.getAttribute('data-atlas-dash-card');
        this.renderExplorer();
      });
      card.addEventListener('dblclick', (e) => {
        if (e.target.closest('[data-atlas-fav-dash]') || e.target.closest('[data-atlas-card-direct-open]')) return;
        e.stopPropagation();
        this.dismissDashboardsHint();
        this.selectedId[dashMode] = card.getAttribute('data-atlas-dash-card');
        this.executeSelectedDashboardCard(dashMode);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          this.dismissDashboardsHint();
          this.selectedId[dashMode] = card.getAttribute('data-atlas-dash-card');
          this.executeSelectedDashboardCard(dashMode);
        }
      });
    });

    drawer.querySelectorAll('[data-atlas-fav-dash]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cardKey = btn.getAttribute('data-atlas-fav-dash');
        const card = this.resolveDashboardCardByKey(cardKey, dashMode);
        if (card) {
          this.app.navigation?.toggleDashboardFavorite(card);
          this.renderExplorer();
        }
      });
    });

    drawer.querySelectorAll('[data-atlas-jump-fase]').forEach((chip) => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetFase = chip.getAttribute('data-atlas-jump-fase');
        const targetCardKey = chip.getAttribute('data-atlas-jump-card');
        if (targetFase) {
          this.activeCategory[dashMode] = targetFase;
          if (targetCardKey) {
            this.selectedId[dashMode] = targetCardKey;
          }
          this.syncDashboardsBreadcrumbs(dashMode);
          this.renderExplorer();
        }
      });
    });

    // Botón sugerencia contextual «Ver su dashboard (n)»
    drawer.querySelectorAll('[data-atlas-open-dash]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const num = parseInt(btn.getAttribute('data-atlas-open-dash'), 10);
        this.executeDashboardByNumber(num);
      });
    });

    // --- FAVORITOS ---
    drawer.querySelectorAll('[data-atlas-fav-cat]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.activeCategory.favoritos = btn.getAttribute('data-atlas-fav-cat');
        this.renderExplorer();
      });
    });

    drawer.querySelectorAll('[data-atlas-fav-slot]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-atlas-remove-fav]')) return;
        e.stopPropagation();
        this.selectedId.favoritos = parseInt(row.getAttribute('data-atlas-fav-slot'), 10);
        this.renderExplorer();
      });
      row.addEventListener('dblclick', (e) => {
        if (e.target.closest('[data-atlas-remove-fav]')) return;
        e.stopPropagation();
        const slot = parseInt(row.getAttribute('data-atlas-fav-slot'), 10);
        this.selectedId.favoritos = slot;
        this.closeExplorer(false);
        this.app.navigation?.flyToFavorite(slot);
      });
    });

    drawer.querySelectorAll('[data-atlas-remove-fav]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.getAttribute('data-atlas-remove-fav'), 10);
        if (this.app.navigation && idx >= 0 && idx < this.app.navigation.favorites.length) {
          this.app.navigation.favorites.splice(idx, 1);
          this.app.navigation.saveFavorites();
          this.app.navigation.updateFavoriteStarUI();
          this.onFavoritesChanged();
        }
      });
    });

    // --- ESCENA ---
    drawer.querySelectorAll('[data-atlas-atm]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const atm = btn.getAttribute('data-atlas-atm');
        this.app.applyAtmospherePreset(atm);
        this.renderExplorer();
      });
    });

    drawer.querySelector('#atlas-toggle-xray')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.app.toggleGlobalXRay();
      this.renderExplorer();
    });

    drawer.querySelector('#atlas-toggle-labels')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.app.toggleFloatingLabels();
      this.renderExplorer();
    });

    drawer.querySelector('#atlas-toggle-cinematic')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeExplorer(false);
      this.app.setPresentationMode(true);
    });

    drawer.querySelector('#atlas-btn-screenshot')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeExplorer(false);
      this.app.takeScreenshot();
    });

    drawer.querySelector('#atlas-btn-shortcuts')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeExplorer(false);
      this.app.navigation?.toggleShortcutsModal();
    });

    // --- BOTONES DE ACCIÓN EN VISTA PREVIA ---
    drawer.querySelectorAll('[data-atlas-execute]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cmd = btn.getAttribute('data-atlas-execute');
        if (cmd === 'campus') {
          this.executeCurrentSelection();
        } else if (cmd === 'torre-fly') {
          this.executeTorreFly(this.selectedId.torre);
        } else if (cmd === 'torre-enter') {
          this.executeTorreEnter(this.selectedId.torre);
        } else if (cmd === 'dashboard-open') {
          this.executeSelectedDashboardCard();
        } else if (cmd === 'dashboard-secondary') {
          const curDashMode = this.activeSection === 'ai-eng' ? 'ai-eng' : 'dashboards';
          const selCard = this.resolveDashboardCardByKey(this.selectedId[curDashMode], curDashMode);
          const dash =
            selCard ||
            DASHBOARDS_LISTA.find(
              (d) => Number(d.number) === Number(this.selectedId[curDashMode])
            );
          if (dash && dash.secondaryAction) {
            this.closeExplorer(false);
            this.controller.executeDashboard({
              ...dash,
              type: '3d_screen',
              action: dash.secondaryAction
            });
          }
        } else if (cmd === 'favorite-open') {
          const slot = Number(this.selectedId.favoritos);
          if (slot >= 1) {
            this.closeExplorer(false);
            this.app.navigation?.flyToFavorite(slot);
          }
        }
      });
    });
  }

  // =========================================================================
  // 6. EJECUCIÓN DE VUELOS, OFICINAS Y DASHBOARDS
  // =========================================================================

  executeCurrentSelection() {
    if (this.activeSection === 'campus') {
      const zone =
        this.campusZones.find((z) => z.id === this.activeCategory.campus) ||
        this.campusZones[0];
      const item =
        zone.items.find((it) => it.id === this.selectedId.campus) || zone.items[0];
      if (!item) return;

      this.closeExplorer(false);

      if (item.type === 'cicd_phase' && item.phaseKey) {
        this.app.navigation?.selectCicdPhase(item.phaseKey, true);
        this.app.navigation?.recordNav({
          type: 'cicd-phase',
          id: item.id,
          phaseKey: item.phaseKey,
          label: item.name,
          crumbs: [zone.title, item.name],
          ir: 'linea-cicd-campus',
          fase: item.phaseKey
        });
      } else if (item.id === 'linea-cicd-campus') {
        this.app.navigation?.flyToCicdGeneral();
        this.app.navigation?.recordNav({
          type: 'cicd-line',
          id: item.id,
          label: item.name,
          crumbs: [zone.title, item.name],
          ir: item.id
        });
      } else if (item.id === 'entrada-devminus') {
        const camPos = new THREE.Vector3(0, 75, 960);
        const lookAt = new THREE.Vector3(0, 22, 785);
        this.app.flyToView(camPos, lookAt, false);
        this.app.navigation?.recordNav({
          type: 'edificio',
          id: item.id,
          label: item.name,
          crumbs: [zone.title, item.name],
          ir: item.id
        });
      } else {
        this.app.selectStage(item.id, false);
        // Asegurar que las migas usen exactamente el nombre de la zona y del lugar en campusZones
        this.app.navigation?.recordNav({
          type: 'edificio',
          id: item.id,
          label: item.name,
          crumbs: [zone.title, item.name],
          ir: item.id
        });
      }
    } else if (this.activeSection === 'torre') {
      this.executeTorreFly(this.selectedId.torre);
    } else if (this.isDashSection()) {
      this.executeSelectedDashboardCard(this.activeSection);
    } else if (this.activeSection === 'favoritos') {
      const slot = Number(this.selectedId.favoritos);
      if (slot >= 1) {
        this.closeExplorer(false);
        this.app.navigation?.flyToFavorite(slot);
      }
    }
  }

  executeTorreFly(deptId) {
    const dept = TORRE_DEPARTMENTS_META_4.find((d) => d.id === deptId);
    if (!dept) return;
    this.closeExplorer(false);
    this.app.navigation?.flyToTowerDepartment(dept.id);
    this.app.navigation?.recordNav({
      type: 'torre-dept',
      id: dept.id,
      label: `${dept.pisos} · ${dept.nombre}`,
      crumbs: ['Torre', `${dept.pisos} · ${dept.nombre}`],
      ir: `torre-${dept.id}`
    });
  }

  executeTorreEnter(deptId) {
    const officeMeta = this.office3DMap[deptId];
    if (!officeMeta) return;
    this.closeExplorer(false);
    const conceptId = officeMeta.concept.split('&')[0];
    if (this.app.loadConcept && conceptId) {
      this.app.closeContextCard?.();
      this.app.loadConcept(conceptId, false);
      this.app.navigation?.recordNav({
        type: 'oficina',
        id: conceptId,
        conceptId,
        label: `Oficina 3D · ${officeMeta.name}`,
        crumbs: ['Torre', `Oficina 3D · ${officeMeta.name}`]
      });
    }
  }

  resolveDashboardCardByKey(cardKeyOrNum, mode = 'dashboards') {
    const keyStr = String(cardKeyOrNum ?? '');
    if (mode === 'ai-eng') {
      const numAi = parseInt(keyStr.split(':')[0], 10);
      return (
        DASHBOARDS_AI_ENG.find((c) => c.cardKey === keyStr) ||
        DASHBOARDS_AI_ENG.find((c) => Number(c.number) === numAi) ||
        null
      );
    }

    const curCat = this.activeCategory.dashboards || getDefaultDashboardFaseId();
    const curCards = this.getActiveDashboardsCategoryCards(curCat, 'dashboards');
    const inCur =
      curCards.find((c) => c.cardKey === keyStr) ||
      curCards.find((c) => String(c.number) === keyStr);
    if (inCur) return inCur;

    for (const entry of DASHBOARDS_POR_FASE) {
      const card = enrichFaseCard(entry);
      if (card.cardKey === keyStr) return card;
    }
    const num = parseInt(keyStr.split(':')[0], 10);
    const base = getDashboardBaseByNumber(num);
    if (!base) return null;
    return enrichFaseCard({
      fase: 'general',
      numero: base.number,
      tipo: base.porCrear ? 'nuevo' : 'casa',
      enfoque: null,
      enfoqueId: null,
      queMirar: [base.summary]
    });
  }

  executeSelectedDashboardCard(mode = null) {
    const dashMode =
      mode === 'ai-eng' || mode === 'dashboards'
        ? mode
        : this.activeSection === 'ai-eng'
          ? 'ai-eng'
          : 'dashboards';
    const card = this.resolveDashboardCardByKey(this.selectedId[dashMode], dashMode);
    if (!card || card.isPorCrear || card.porCrear) return;
    this.closeExplorer(false);
    this.controller.executeDashboard(card);
  }

  executeDashboardFavorite(fav) {
    if (!fav || fav.dashboardNum === undefined) return;
    const isAiEngFav =
      fav.departamento && String(fav.departamento).toLowerCase() === AI_ENG_DEPARTAMENTO_ID;
    const key = fav.enfoqueId ? `${fav.dashboardNum}:${fav.enfoqueId}` : String(fav.dashboardNum);
    const card = this.resolveDashboardCardByKey(key, isAiEngFav ? 'ai-eng' : 'dashboards');
    if (!card || card.isPorCrear || card.porCrear) return;
    this.closeExplorer(false);
    this.controller.executeDashboard(card);
  }

  executeDashboardByNumber(num, enfoqueId = null, departamento = null) {
    const key = enfoqueId ? `${num}:${enfoqueId}` : String(num);
    const mode = departamento === AI_ENG_DEPARTAMENTO_ID ? 'ai-eng' : 'dashboards';
    const card = this.resolveDashboardCardByKey(key, mode);
    if (!card || card.isPorCrear || card.porCrear) return;
    this.closeExplorer(false);
    this.controller.executeDashboard(card);
  }

  // =========================================================================
  // 7. ATAJOS DE TECLADO (Alt+1..Alt+6, Esc, Flechas ↑/↓, Enter) Y MIGAS
  // =========================================================================

  bindKeyboardShortcuts() {
    if (this._shortcutsBound) return;
    this._shortcutsBound = true;
    window.addEventListener('keydown', (e) => {
      const isInput =
        e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');

      // Alt+1 a Alt+6 abren cada botón del Atlas conservando los atajos por botón
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const map = {
          '1': 'campus',
          '2': 'torre',
          '3': 'dashboards',
          '4': 'favoritos',
          '5': 'escena',
          '6': 'ai-eng'
        };
        if (map[e.key]) {
          e.preventDefault();
          this.openSection(map[e.key]);
          return;
        }
      }

      if (!this.isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this.closeExplorer(true);
        return;
      }

      if (isInput) return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        this.stepListSelection(dir);
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        this.executeCurrentSelection();
      }
    });
  }

  stepListSelection(delta) {
    if (this.activeSection === 'campus') {
      const zone =
        this.campusZones.find((z) => z.id === this.activeCategory.campus) ||
        this.campusZones[0];
      const idx = zone.items.findIndex((it) => it.id === this.selectedId.campus);
      const nextIdx = (idx + delta + zone.items.length) % zone.items.length;
      this.selectedId.campus = zone.items[nextIdx].id;
      this.renderExplorer();
    } else if (this.activeSection === 'torre') {
      const depts = [...TORRE_DEPARTMENTS_META_4].reverse();
      const idx = depts.findIndex((d) => d.id === this.selectedId.torre);
      const nextIdx = (idx + delta + depts.length) % depts.length;
      this.selectedId.torre = depts[nextIdx].id;
      this.renderExplorer();
    } else if (this.isDashSection()) {
      const dashMode = this.activeSection === 'ai-eng' ? 'ai-eng' : 'dashboards';
      const activeEl = document.activeElement;
      const isCatFocused = activeEl && activeEl.hasAttribute('data-atlas-dash-cat');
      if (isCatFocused) {
        const catOrder = [...FASES_ADLC.map((f) => f.id), 'todos', 'favoritos'];
        const curCat = this.activeCategory[dashMode] || getDefaultDashboardFaseId();
        const cIdx = Math.max(0, catOrder.indexOf(curCat));
        const nextCat = catOrder[(cIdx + delta + catOrder.length) % catOrder.length];
        this.activeCategory[dashMode] = nextCat;
        const nextCards = this.getActiveDashboardsCategoryCards(nextCat, dashMode);
        if (nextCards.length > 0) {
          this.selectedId[dashMode] = nextCards[0].cardKey;
        }
        this.syncDashboardsBreadcrumbs(dashMode);
        this.renderExplorer();
        const nextBtn = document.querySelector(
          `.atlas-col-categories [data-atlas-dash-cat="${nextCat}"]`
        );
        nextBtn?.focus();
        return;
      }

      const curCat = this.activeCategory[dashMode] || getDefaultDashboardFaseId();
      const rawCards = this.getActiveDashboardsCategoryCards(curCat, dashMode);
      const list = this.filterDashboardsCards(rawCards, dashMode);
      if (list.length === 0) return;
      const idx = Math.max(
        0,
        list.findIndex((d) => d.cardKey === String(this.selectedId[dashMode]))
      );
      const nextIdx = (idx + delta + list.length) % list.length;
      this.selectedId[dashMode] = list[nextIdx].cardKey;
      this.renderExplorer();
      const nextCardEl = document.querySelector(
        `[data-atlas-dash-card="${this.selectedId[dashMode]}"]`
      );
      nextCardEl?.focus();
    } else if (this.activeSection === 'favoritos') {
      const favs = this.app.navigation?.favorites || [];
      if (favs.length === 0) return;
      const curSlot = Number(this.selectedId.favoritos) || 1;
      const nextSlot = ((curSlot - 1 + delta + favs.length) % favs.length) + 1;
      this.selectedId.favoritos = nextSlot;
      this.renderExplorer();
    }
  }

  syncInitialBreadcrumbs() {
    const nav = this.app.navigation;
    if (!nav) return;
    const current = nav.history[nav.historyIndex];
    if (current) {
      this.onNavRecorded(current);
    }
  }

  onNavRecorded(entry) {
    if (!entry) return;
    // Recordar sección y selección cuando se navega o se usa «← Volver»
    const pt = this.allCampusPoints.find((p) => p.id === entry.id);
    if (pt) {
      this.activeSection = 'campus';
      this.activeCategory.campus = pt.zoneId;
      this.selectedId.campus = pt.id;
      // Normalizar migas a «Zona › Lugar»
      if (
        !entry.crumbs ||
        entry.crumbs.length !== 2 ||
        entry.crumbs[0] !== pt.zoneTitle ||
        entry.crumbs[1] !== pt.name
      ) {
        entry.crumbs = [pt.zoneTitle, pt.name];
        this.app.navigation?.updateBreadcrumbs(entry);
      }
    } else if (entry.type === 'torre-dept' && entry.id) {
      this.activeSection = 'torre';
      this.selectedId.torre = entry.id;
    }
  }

  onFavoritesChanged() {
    this.renderVerticalRailButtons();
    if (this.isOpen) {
      this.renderExplorer();
    }
  }

  onBreadcrumbClick(label, idx, entry) {
    // Clic en una miga: la zona abre el explorador en esa zona
    const matchedZone = this.campusZones.find(
      (z) => z.title.toLowerCase() === label.toLowerCase()
    );
    if (matchedZone) {
      const itemInZone = matchedZone.items.find((it) => it.id === entry?.id);
      this.openSection(
        'campus',
        matchedZone.id,
        itemInZone ? itemInZone.id : matchedZone.items[0]?.id
      );
      return;
    }

    if (label.toLowerCase() === 'dashboards · ai eng') {
      this.openSection('ai-eng');
      return;
    }

    if (label.toLowerCase() === 'dashboards') {
      this.openSection('dashboards');
      return;
    }

    const isAiEngCrumb = Boolean(entry?.id && String(entry.id).startsWith('ai-eng-'));
    const targetDashSec = isAiEngCrumb ? 'ai-eng' : 'dashboards';

    const matchedFase = FASES_ADLC.find(
      (f) => f.nombre.toLowerCase() === label.toLowerCase() || f.corto.toLowerCase() === label.toLowerCase()
    );
    if (matchedFase) {
      this.openSection(targetDashSec, matchedFase.id);
      return;
    }
    if (label.toLowerCase() === 'todos por número') {
      this.openSection(targetDashSec, 'todos');
      return;
    }

    if (label.toLowerCase().includes('torre')) {
      this.openSection('torre', null, entry?.id || 'ai-engineering');
      return;
    }

    if (label.toLowerCase() === 'campus') {
      this.openSection('campus');
      return;
    }

    // Si hicieron clic en el nombre del lugar final, abrir el explorador con ese lugar seleccionado
    const matchedPoint = this.allCampusPoints.find(
      (p) => p.name.toLowerCase() === label.toLowerCase() || p.id === entry?.id
    );
    if (matchedPoint) {
      this.openSection('campus', matchedPoint.zoneId, matchedPoint.id);
    }
  }
}
