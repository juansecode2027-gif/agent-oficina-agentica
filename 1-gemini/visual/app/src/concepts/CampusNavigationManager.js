/**
 * CampusNavigationManager.js
 * ---------------------------------------------------------------------------
 * Sistema integral de navegación rápida para el Campus DevMinus y oficinas:
 * 1. Buscador rápido («Ir a…» Ctrl+K o /) agrupado por zonas con búsqueda difusa y alias.
 * 2. Línea CI/CD navegable estación por estación (←/→ o [/]) con barra flotante de estado.
 * 3. Historial de últimos 20 lugares (Alt+← / Alt+→ / botón Volver), Inicio (H / 0) y Favoritos (1 a 9).
 * 4. Vuelo inteligente en arco con evasión de la Torre DevMinus (770 m) y duración dinámica (0.8s a 2.2s).
 * 5. Minimapa ampliable a 480 px con puntos interactivos, tooltips y vuelo a terreno vacío.
 * 6. Migas de pan («Estás en») y enlaces directos con history.replaceState.
 * 7. Menú lateral agrupado por zonas con buscador integrado.
 * 8. Modal de ayuda de atajos (tecla ?).
 */

import * as THREE from 'three';
import { NAVEGACION_ALIAS, normalizeText, fuzzyMatch } from './navegacion_alias.js';
import { CICD_STATIONS, CICD_PHASES } from './cicd_line/cicd_data.js';
import { TORRE_DEPARTMENTS_4 } from './concept4_data.js';
import { CONCEPTS } from './registry.js';

export class CampusNavigationManager {
  constructor(app) {
    this.app = app;

    // Historial (últimos 20 lugares)
    this.history = [];
    this.historyIndex = -1;
    this.isHistoryNavigating = false;

    // Favoritos (hasta 9)
    this.favorites = this.loadFavorites();

    // Estado CI/CD
    this.currentStationNum = null;
    this.currentPhaseKey = null;

    // Buscador rápido
    this.isQuickSearchOpen = false;
    this.searchIndex = [];
    this.filteredResults = [];
    this.selectedResultIndex = 0;

    // Minimapa
    this.isMinimapExpanded = false;

    // Vuelo inteligente
    this.flightArcHeight = 0;
    this.flightLateralOffset = new THREE.Vector3();

    // Inicialización
    this.buildSearchIndex();
    this.initDOM();
    this.initKeyboardShortcuts();
    this.checkInitialURLNavigation();
  }

  // =========================================================================
  // 1. ÍNDICE Y BUSCADOR RÁPIDO («Ir a…»)
  // =========================================================================

  buildSearchIndex() {
    const items = [];

    // 1.1 Edificios y sectores del campus
    if (Array.isArray(this.app.stages)) {
      this.app.stages.forEach((st) => {
        let category = 'Edificios';
        if (st.isFactoryLab || st.id?.startsWith('edificio-')) category = 'Laboratorios (Oeste)';
        else if (st.isCampusFramework) category = 'Frameworks de IA (Este)';
        else if (st.isTower) category = 'Torre DevMinus';
        else if (st.step && st.step <= 4) category = 'Construcción (01-04)';
        else if (st.isCentralAxis || ['hangar-operaciones', 'hangar-archivador', 'hangar-memoria', 'hangar-evals', 'hangar-rag'].includes(st.id)) category = 'Centro de Operaciones';

        const name = st.displayName || st.name || st.shortName || st.id;
        items.push({
          type: 'edificio',
          id: st.id,
          name: name,
          subtitle: st.subtitle || st.category || 'Edificio del Campus',
          badge: st.codeNumber || 'EDIF',
          color: st.color || '#4f7cac',
          category: category,
          keywords: [name, st.signTitle || '', st.codeNumber || '', st.code || '', ...(st.flowSteps || [])].join(' ')
        });
      });
    }

    // 1.2 Línea CI/CD (Entrada general + 6 fases + 18 estaciones)
    items.push({
      type: 'cicd-line',
      id: 'linea-cicd-campus',
      name: '05 · Línea de Producción CI/CD',
      subtitle: 'Banda monumental al aire libre en X = +540 (18 estaciones GitHub Actions)',
      badge: 'CI/CD',
      color: '#00d2ff',
      category: 'Línea CI/CD',
      keywords: 'linea cicd ci/cd pipeline github actions banda fabrica produccion automatizacion'
    });

    Object.entries(CICD_PHASES).forEach(([key, ph]) => {
      items.push({
        type: 'cicd-phase',
        phaseKey: key,
        name: ph.name,
        subtitle: `${ph.techWord} · ${ph.simple}`,
        badge: `FASE ${key}`,
        color: ph.color,
        category: 'Línea CI/CD · Fases',
        keywords: `fase ${key} ${ph.name} ${ph.techWord} ${ph.code}`
      });
    });

    CICD_STATIONS.forEach((st) => {
      items.push({
        type: 'cicd-station',
        stationNum: st.num,
        stationId: st.id,
        name: `Estación ${st.num} · ${st.name}`,
        subtitle: `${st.tool} (${st.techWord}) · ${st.decision}`,
        badge: `E${st.num}`,
        color: st.severity === 'blocking' ? '#ef4444' : st.severity === 'warning' ? '#f59e0b' : '#3b82f6',
        category: 'Línea CI/CD · Estaciones (1-18)',
        keywords: `estacion ${st.num} e${st.num} st-${st.num} ${st.name} ${st.tool} ${st.techWord} ${st.badge} ${st.rule}`
      });
    });

    // 1.3 Pisos de la Torre DevMinus (13 departamentos oficiales)
    TORRE_DEPARTMENTS_4.forEach((dept) => {
      items.push({
        type: 'torre-dept',
        deptId: dept.id,
        pisos: dept.pisos,
        pStart: dept.pStart,
        pEnd: dept.pEnd,
        name: `${dept.pisos} · ${dept.nombre}`,
        subtitle: `Torre DevMinus · Pisos ${dept.pStart} a ${dept.pEnd} (770 m)`,
        badge: dept.pisos,
        color: dept.color,
        category: 'Pisos de la Torre',
        keywords: `piso ${dept.pStart} piso ${dept.pEnd} ${dept.pisos} ${dept.nombre} torre devminus ${dept.id}`
      });
    });

    // 1.4 Oficinas departamentales
    const oficinas = [
      { id: 'oficina-ai', name: 'Oficina 3D · AI Engineering y LLMOps', subtitle: 'Pisos P11–P20 · Flujo de 17 pasos y agentes autónomos', badge: 'OFICINA', color: '#4b8dff' },
      { id: 'oficina-frontend', name: 'Oficina 3D · Frontend', subtitle: 'Pisos P21–P30 · Componentes, pantallas y diseño', badge: 'OFICINA', color: '#38bdf8' },
      { id: 'oficina-backend', name: 'Oficina 3D · Backend', subtitle: 'Pisos P31–P40 · APIs, microservicios y arquitectura', badge: 'OFICINA', color: '#818cf8' },
      { id: 'oficina-qa', name: 'Oficina 3D · QA & Testing', subtitle: 'Pisos P6–P10 · Pruebas, cobertura y calidad', badge: 'OFICINA', color: '#6fa8dc' },
      { id: 'oficina-ciberseguridad', name: 'Oficina 3D · Ciberseguridad', subtitle: 'Pisos P51–P56 · Diseño Travertino / Mañana y SOC', badge: 'OFICINA', color: '#ef4444' }
    ];
    oficinas.forEach((of) => {
      items.push({
        type: 'oficina',
        conceptId: of.id,
        name: of.name,
        subtitle: of.subtitle,
        badge: of.badge,
        color: of.color,
        category: 'Oficinas',
        keywords: `oficina ${of.id} ${of.name} ${of.subtitle}`
      });
    });

    this.searchIndex = items;
  }

  search(query) {
    const q = normalizeText(query);
    if (!q) {
      // Resultados por defecto sugeridos si no hay texto
      return this.searchIndex.slice(0, 12);
    }

    // 1. Revisar si coincide con algún alias directo
    const aliasMatch = NAVEGACION_ALIAS[q];
    const scored = [];

    this.searchIndex.forEach((item) => {
      let score = 0;

      // Coincidencia con alias
      if (aliasMatch) {
        const matches = Array.isArray(aliasMatch) ? aliasMatch : [aliasMatch];
        for (const m of matches) {
          if (m.target === item.id || m.target === item.stationId || (m.stationNum && m.stationNum === item.stationNum) || m.target === item.conceptId) {
            score = Math.max(score, 1.2);
          }
        }
      }

      // Coincidencia por nombre / badge / palabras clave
      const nameScore = fuzzyMatch(item.name, q);
      const kwScore = fuzzyMatch(item.keywords, q);
      const subScore = fuzzyMatch(item.subtitle, q);
      const badgeScore = fuzzyMatch(item.badge, q);

      const maxFuzzy = Math.max(nameScore * 1.0, badgeScore * 0.95, kwScore * 0.8, subScore * 0.6);
      score = Math.max(score, maxFuzzy);

      if (score >= 0.4) {
        scored.push({ item, score });
      }
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.map((s) => s.item);
  }

  openQuickSearch() {
    this.isQuickSearchOpen = true;
    const modal = document.getElementById('quick-search-modal');
    const input = document.getElementById('quick-search-input');
    if (modal) modal.classList.remove('hidden');
    if (input) {
      input.value = '';
      input.focus();
    }
    this.renderSearchResults('');
  }

  closeQuickSearch() {
    this.isQuickSearchOpen = false;
    const modal = document.getElementById('quick-search-modal');
    if (modal) modal.classList.add('hidden');
  }

  renderSearchResults(query) {
    const resultsContainer = document.getElementById('quick-search-results');
    if (!resultsContainer) return;

    const results = this.search(query);
    this.filteredResults = results;
    this.selectedResultIndex = 0;

    if (results.length === 0) {
      resultsContainer.innerHTML = `
        <div class="py-8 text-center text-slate-400">
          <p class="text-sm">No se encontraron resultados para «<span class="text-white">${query}</span>»</p>
          <p class="text-xs text-slate-500 mt-1">Prueba con «e6», «binance», «langsmith», «evals», «piso 51» o «torre»</p>
        </div>
      `;
      return;
    }

    // Agrupar por categoría
    const grouped = {};
    results.forEach((item) => {
      const cat = item.category || 'Otros';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(item);
    });

    let html = '';
    let globalIndex = 0;

    for (const [catName, catItems] of Object.entries(grouped)) {
      html += `
        <div>
          <div class="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">${catName}</div>
          <div class="space-y-1 mt-0.5">
      `;
      catItems.forEach((item) => {
        const isSelected = globalIndex === this.selectedResultIndex;
        html += `
          <button
            type="button"
            data-search-idx="${globalIndex}"
            class="search-result-item w-full text-left px-3 py-2 rounded-xl border transition flex items-center justify-between gap-3 cursor-pointer ${
              isSelected
                ? 'bg-white/20 border-amber-400/70 shadow-lg text-white'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
            }"
          >
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold truncate ${isSelected ? 'text-amber-300' : 'text-white'}">${item.name}</span>
                <span class="px-1.5 py-0.5 rounded font-mono text-[9px] font-bold text-white shrink-0" style="background:${item.color}">${item.badge}</span>
              </div>
              <p class="text-[11px] text-slate-400 truncate mt-0.5">${item.subtitle}</p>
            </div>
            <span class="font-mono text-xs text-slate-400 shrink-0">↵ Volar</span>
          </button>
        `;
        globalIndex++;
      });
      html += `</div></div>`;
    }

    resultsContainer.innerHTML = html;

    // Click handler en cada resultado
    resultsContainer.querySelectorAll('.search-result-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-search-idx'), 10);
        this.executeSearchResult(this.filteredResults[idx]);
      });
    });
  }

  updateSelectedSearchItem() {
    const buttons = document.querySelectorAll('.search-result-item');
    buttons.forEach((btn, i) => {
      const isSelected = i === this.selectedResultIndex;
      btn.classList.toggle('bg-white/20', isSelected);
      btn.classList.toggle('border-amber-400/70', isSelected);
      btn.classList.toggle('text-white', isSelected);
      btn.classList.toggle('bg-white/5', !isSelected);
      btn.classList.toggle('border-white/10', !isSelected);
      btn.classList.toggle('text-slate-200', !isSelected);
      if (isSelected) {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  executeSearchResult(item) {
    if (!item) return;
    this.closeQuickSearch();

    if (item.type === 'edificio') {
      if (this.app.currentConceptId !== 'concept4') {
        this.app.loadConcept('concept4');
      }
      this.app.selectStage(item.id, false);
      this.recordNav({
        type: 'edificio',
        id: item.id,
        label: item.name,
        crumbs: ['Campus', item.category, item.name],
        ir: item.id
      });
    } else if (item.type === 'cicd-line') {
      if (this.app.currentConceptId !== 'concept4') {
        this.app.loadConcept('concept4');
      }
      this.flyToCicdGeneral();
    } else if (item.type === 'cicd-phase') {
      if (this.app.currentConceptId !== 'concept4') {
        this.app.loadConcept('concept4');
      }
      this.selectCicdPhase(item.phaseKey);
    } else if (item.type === 'cicd-station') {
      if (this.app.currentConceptId !== 'concept4') {
        this.app.loadConcept('concept4');
      }
      this.selectCicdStation(item.stationNum);
    } else if (item.type === 'torre-dept') {
      if (this.app.currentConceptId !== 'concept4') {
        this.app.loadConcept('concept4');
      }
      this.flyToTowerDepartment(item.deptId);
    } else if (item.type === 'oficina') {
      this.app.loadConcept(item.conceptId);
      this.recordNav({
        type: 'oficina',
        id: item.conceptId,
        label: item.name,
        crumbs: ['Oficinas', item.name],
        ir: item.conceptId
      });
    }
  }

  // =========================================================================
  // 2. LÍNEA CI/CD NAVEGABLE POR ESTACIONES
  // =========================================================================

  flyToCicdGeneral() {
    this.currentStationNum = null;
    this.currentPhaseKey = null;
    this.hideCicdStationBar();
    const camPos = new THREE.Vector3(720, 110, 200);
    const target = new THREE.Vector3(540, 22, 200);
    this.app.flyToView(camPos, target, false);
    this.recordNav({
      type: 'cicd-line',
      id: 'linea-cicd-campus',
      label: '05 · CI/CD (GitHub Actions)',
      crumbs: ['Campus', '05 · CI/CD'],
      ir: 'linea-cicd-campus'
    });
  }

  selectCicdPhase(phaseKey, shouldFly = true) {
    const ph = CICD_PHASES[phaseKey];
    if (!ph) return;

    this.currentPhaseKey = phaseKey;
    this.currentStationNum = null;
    this.hideCicdStationBar();

    if (shouldFly) {
      const cam = ph.cameraView;
      const tgt = ph.cameraTarget;
      this.app.flyToView(new THREE.Vector3(cam.x, cam.y, cam.z), new THREE.Vector3(tgt.x, tgt.y, tgt.z), false);
    }

    this.recordNav({
      type: 'cicd-phase',
      id: `fase-${phaseKey}`,
      phaseKey,
      label: ph.name,
      crumbs: ['Campus', '05 · CI/CD', `Fase ${phaseKey}`],
      ir: 'linea-cicd-campus',
      fase: phaseKey
    });
  }

  selectCicdStation(stationNum, shouldFly = true) {
    const stNum = Math.max(1, Math.min(18, parseInt(stationNum, 10)));
    const st = CICD_STATIONS.find((s) => s.num === stNum);
    if (!st) return;

    this.currentStationNum = stNum;
    this.currentPhaseKey = st.phase;

    // Mostrar barra flotante con estación actual
    this.showCicdStationBar(st);

    if (shouldFly) {
      // Cámara en campus: línea en X = +540, Z = st.z
      const lineX = 540;
      const camPos = new THREE.Vector3(lineX + 75, 42, st.z + 45);
      const target = new THREE.Vector3(lineX + (st.xOffset || 0), 16, st.z);
      this.app.flyToView(camPos, target, false);
    }

    this.recordNav({
      type: 'cicd-station',
      id: st.id,
      stationNum: stNum,
      label: `Estación ${stNum} · ${st.name}`,
      crumbs: ['Campus', '05 · CI/CD', `Fase ${st.phase}`, `Estación ${stNum}`],
      ir: 'linea-cicd-campus',
      estacion: stNum
    });
  }

  stepCicdStation(delta) {
    const current = this.currentStationNum !== null ? this.currentStationNum : 1;
    let next = current + delta;
    if (next < 1) next = 18;
    if (next > 18) next = 1;
    this.selectCicdStation(next, true);
  }

  showCicdStationBar(st) {
    const bar = document.getElementById('cicd-station-bar');
    const pill = document.getElementById('station-bar-pill');
    const title = document.getElementById('station-bar-title');
    if (!bar) return;

    bar.classList.remove('hidden');
    if (pill) {
      pill.textContent = `Estación ${st.num} de 18`;
      pill.style.backgroundColor = st.severity === 'blocking' ? '#ef4444' : st.severity === 'warning' ? '#f59e0b' : '#3b82f6';
    }
    if (title) {
      title.textContent = st.name;
    }
  }

  hideCicdStationBar() {
    const bar = document.getElementById('cicd-station-bar');
    if (bar) bar.classList.add('hidden');
  }

  openStationModal(stNum) {
    const st = CICD_STATIONS.find((s) => s.num === (stNum || this.currentStationNum || 1));
    if (!st) return;

    const modal = document.getElementById('cicd-station-modal');
    const numEl = document.getElementById('modal-station-num');
    const nameEl = document.getElementById('modal-station-name');
    const toolEl = document.getElementById('modal-station-tool');
    const simpleEl = document.getElementById('modal-station-simple');
    const techEl = document.getElementById('modal-station-tech');
    const ruleEl = document.getElementById('modal-station-rule');
    const statusEl = document.getElementById('modal-station-status');

    if (numEl) numEl.textContent = String(st.num).padStart(2, '0');
    if (nameEl) nameEl.textContent = st.name;
    if (toolEl) toolEl.textContent = `${st.tool} · ${st.techWord}`;
    if (simpleEl) simpleEl.textContent = st.simple;
    if (techEl) techEl.textContent = st.tech;
    if (ruleEl) ruleEl.textContent = st.rule;
    if (statusEl) {
      statusEl.textContent = st.severity === 'blocking' ? 'OBLIGATORIA (BLOQUEA)' : 'INSPECCIÓN (OK)';
    }

    if (modal) modal.classList.remove('hidden');
    if (modal) modal.classList.add('flex');
  }

  // =========================================================================
  // 3. TORRE DEVMINUS POR DEPARTAMENTOS
  // =========================================================================

  flyToTowerDepartment(deptId) {
    const dept = TORRE_DEPARTMENTS_4.find((d) => d.id === deptId);
    if (!dept) return;

    // La torre mide 770 m, 140 pisos (~5.5 m por piso). Calculamos la altura Y
    const avgFloor = (dept.pStart + dept.pEnd) * 0.5;
    const targetY = Math.min(740, Math.max(30, avgFloor * 5.5));
    const camPos = new THREE.Vector3(140, targetY + 25, 140);
    const target = new THREE.Vector3(0, targetY, 0);

    this.app.flyToView(camPos, target, false);
    this.recordNav({
      type: 'torre-dept',
      id: dept.id,
      label: `${dept.pisos} · ${dept.nombre}`,
      crumbs: ['Campus', 'Torre DevMinus', dept.pisos],
      ir: `torre-${dept.id}`
    });
  }

  // =========================================================================
  // 4. HISTORIAL DE NAVEGACIÓN, VOLVER, INICIO Y FAVORITOS
  // =========================================================================

  recordNav(entry) {
    if (this.isHistoryNavigating) return;

    // Evitar entradas duplicadas consecutivas
    const current = this.history[this.historyIndex];
    if (current && current.id === entry.id && current.stationNum === entry.stationNum && current.phaseKey === entry.phaseKey) {
      return;
    }

    // Truncar historial si estábamos navegando hacia atrás
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    this.history.push(entry);
    if (this.history.length > 20) {
      this.history.shift();
    }
    this.historyIndex = this.history.length - 1;

    this.updateNavButtonsUI();
    this.updateBreadcrumbs(entry);
    this.syncURLState(entry);
    this.app.topBarVariants?.onNavRecorded?.(entry);
  }

  goBack() {
    if (this.historyIndex <= 0) return;
    this.historyIndex--;
    const entry = this.history[this.historyIndex];
    this.applyNavEntry(entry);
    this.updateNavButtonsUI();
  }

  goForward() {
    if (this.historyIndex >= this.history.length - 1) return;
    this.historyIndex++;
    const entry = this.history[this.historyIndex];
    this.applyNavEntry(entry);
    this.updateNavButtonsUI();
  }

  applyNavEntry(entry) {
    if (!entry) return;
    this.isHistoryNavigating = true;

    try {
      if (entry.type === 'overview' || entry.type === 'home') {
        if (this.app.currentConceptId !== 'concept4') {
          this.app.loadConcept('concept4');
        }
        this.app.resetOverview();
      } else if (entry.type === 'edificio' || entry.type === 'stage') {
        if (this.app.currentConceptId !== 'concept4') {
          this.app.loadConcept('concept4');
        }
        this.app.selectStage(entry.id, false);
      } else if (entry.type === 'cicd-line') {
        if (this.app.currentConceptId !== 'concept4') {
          this.app.loadConcept('concept4');
        }
        this.flyToCicdGeneral();
      } else if (entry.type === 'cicd-phase') {
        if (this.app.currentConceptId !== 'concept4') {
          this.app.loadConcept('concept4');
        }
        this.selectCicdPhase(entry.phaseKey, true);
      } else if (entry.type === 'cicd-station') {
        if (this.app.currentConceptId !== 'concept4') {
          this.app.loadConcept('concept4');
        }
        this.selectCicdStation(entry.stationNum, true);
      } else if (entry.type === 'torre-dept') {
        if (this.app.currentConceptId !== 'concept4') {
          this.app.loadConcept('concept4');
        }
        this.flyToTowerDepartment(entry.id);
      } else if (entry.type === 'oficina') {
        this.app.loadConcept(entry.id);
      }
      this.updateBreadcrumbs(entry);
      this.syncURLState(entry);
      this.app.topBarVariants?.onNavRecorded?.(entry);
    } finally {
      this.isHistoryNavigating = false;
    }
  }

  updateNavButtonsUI() {
    const btnBack = document.getElementById('btn-nav-back');
    const btnFwd = document.getElementById('btn-nav-forward');
    if (btnBack) {
      btnBack.disabled = this.historyIndex <= 0;
    }
    if (btnFwd) {
      btnFwd.disabled = this.historyIndex >= this.history.length - 1;
    }
  }

  goHome() {
    this.currentStationNum = null;
    this.currentPhaseKey = null;
    this.hideCicdStationBar();
    if (this.app.currentConceptId !== 'concept4') {
      this.app.loadConcept('concept4');
    }
    this.app.resetOverview();
    this.recordNav({
      type: 'overview',
      id: 'general',
      label: 'Vista General del Campus',
      crumbs: ['Campus', 'Vista General'],
      ir: 'general'
    });
  }

  loadFavorites() {
    try {
      const data = localStorage.getItem('devminus_favorites_v1');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.warn('Error al leer favoritos de localStorage:', e);
      return [];
    }
  }

  saveFavorites() {
    try {
      localStorage.setItem('devminus_favorites_v1', JSON.stringify(this.favorites));
    } catch (e) {
      console.warn('Error al guardar favoritos en localStorage:', e);
    }
  }

  toggleCurrentFavorite() {
    const current = this.history[this.historyIndex];
    if (!current) return;

    const existingIdx = this.favorites.findIndex((f) => f.id === current.id && f.stationNum === current.stationNum);
    if (existingIdx >= 0) {
      this.favorites.splice(existingIdx, 1);
    } else {
      if (this.favorites.length >= 9) {
        this.favorites.shift(); // mantener máximo 9
      }
      this.favorites.push(current);
    }
    this.saveFavorites();
    this.updateFavoriteStarUI();
    this.app.topBarVariants?.onFavoritesChanged?.();
  }

  isPlaceFavorite(id) {
    return this.favorites.some((f) => f.id === id && f.type !== 'dashboard');
  }

  isDashboardFavorite(dashboardNum, enfoqueId = null, departamento = null) {
    const normEnf = enfoqueId ? String(enfoqueId).toLowerCase() : null;
    const normDept = departamento ? String(departamento).toLowerCase() : null;
    return this.favorites.some((f) => {
      if (f.type !== 'dashboard' || Number(f.dashboardNum) !== Number(dashboardNum)) {
        return false;
      }
      const fEnf = f.enfoqueId ? String(f.enfoqueId).toLowerCase() : null;
      const fDept = f.departamento ? String(f.departamento).toLowerCase() : null;
      return fEnf === normEnf && fDept === normDept;
    });
  }

  togglePlaceFavorite(placeEntry) {
    if (!placeEntry || !placeEntry.id) return;
    const existingIdx = this.favorites.findIndex(
      (f) => f.id === placeEntry.id && f.type !== 'dashboard'
    );
    if (existingIdx >= 0) {
      this.favorites.splice(existingIdx, 1);
    } else {
      if (this.favorites.length >= 9) {
        this.favorites.shift();
      }
      this.favorites.push({
        ...placeEntry,
        favKind: 'place'
      });
    }
    this.saveFavorites();
    this.updateFavoriteStarUI();
    this.app.topBarVariants?.onFavoritesChanged?.();
  }

  toggleDashboardFavorite(dash) {
    if (!dash || dash.number === undefined) return;
    const normEnf = dash.enfoqueId ? String(dash.enfoqueId).toLowerCase() : null;
    const normDept = dash.departamento ? String(dash.departamento).toLowerCase() : null;
    const existingIdx = this.favorites.findIndex((f) => {
      if (f.type !== 'dashboard' || Number(f.dashboardNum) !== Number(dash.number)) {
        return false;
      }
      const fEnf = f.enfoqueId ? String(f.enfoqueId).toLowerCase() : null;
      const fDept = f.departamento ? String(f.departamento).toLowerCase() : null;
      return fEnf === normEnf && fDept === normDept;
    });

    if (existingIdx >= 0) {
      this.favorites.splice(existingIdx, 1);
    } else {
      if (this.favorites.length >= 9) {
        this.favorites.shift();
      }
      const deptSuffix = normDept === 'ai-engineering' ? ' · AI Eng' : '';
      const label = dash.enfoque
        ? `${dash.number} · ${dash.name} · ${dash.enfoque}${deptSuffix}`
        : `${dash.number} · ${dash.name}${deptSuffix}`;
      const baseFavId = normEnf
        ? `dashboard-${dash.number}:${normEnf}`
        : `dashboard-${dash.number}`;
      const favId = normDept ? `${baseFavId}:${normDept}` : baseFavId;

      this.favorites.push({
        type: 'dashboard',
        favKind: 'dashboard',
        id: favId,
        dashboardNum: dash.number,
        enfoque: dash.enfoque || null,
        enfoqueId: normEnf,
        departamento: normDept,
        fase: dash.fase || null,
        targetUrl: dash.targetUrl || dash.url || null,
        label,
        crumbs: [normDept === 'ai-engineering' ? 'Dashboards · AI Eng' : 'Dashboards', label]
      });
    }
    this.saveFavorites();
    this.updateFavoriteStarUI();
    this.app.topBarVariants?.onFavoritesChanged?.();
  }

  flyToFavorite(num1to9) {
    const idx = num1to9 - 1;
    if (idx >= 0 && idx < this.favorites.length) {
      const fav = this.favorites[idx];
      if (fav.type === 'dashboard' && fav.dashboardNum !== undefined) {
        if (this.app.topBarVariants?.atlas?.executeDashboardFavorite) {
          this.app.topBarVariants.atlas.executeDashboardFavorite(fav);
        } else {
          this.app.topBarVariants?.executeDashboardByNumber?.(fav.dashboardNum, fav.enfoqueId);
        }
      } else {
        this.applyNavEntry(fav);
      }
    }
  }

  updateFavoriteStarUI() {
    const starBtn = document.getElementById('btn-toggle-favorite');
    if (!starBtn) return;
    const current = this.history[this.historyIndex];
    if (!current) {
      starBtn.textContent = '☆';
      starBtn.classList.remove('text-amber-400');
      return;
    }
    const isFav = this.favorites.some((f) => f.id === current.id && f.stationNum === current.stationNum);
    starBtn.textContent = isFav ? '★' : '☆';
    starBtn.classList.toggle('text-amber-400', isFav);
  }

  // =========================================================================
  // 5. MIGAS DE PAN («Estás en») Y ENLACES DIRECTOS URL
  // =========================================================================

  updateBreadcrumbs(entry) {
    const trail = document.getElementById('breadcrumbs-trail');
    if (!trail) return;

    const crumbs = entry.crumbs || ['Campus', entry.label || 'Lugar'];
    trail.innerHTML = crumbs
      .map((c, i) => {
        const isLast = i === crumbs.length - 1;
        return `
          <button
            type="button"
            data-crumb-idx="${i}"
            data-crumb-label="${c}"
            class="${
              isLast
                ? 'text-amber-300 font-semibold cursor-pointer hover:underline underline-offset-2'
                : 'text-slate-300 hover:text-amber-300 cursor-pointer underline underline-offset-2 transition'
            }"
          >${c}</button>
          ${!isLast ? '<span class="text-slate-500">›</span>' : ''}
        `;
      })
      .join('');

    trail.querySelectorAll('[data-crumb-label]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const label = btn.getAttribute('data-crumb-label');
        const idx = parseInt(btn.getAttribute('data-crumb-idx'), 10);
        if (this.app.topBarVariants?.onBreadcrumbClick) {
          this.app.topBarVariants.onBreadcrumbClick(label, idx, entry);
        } else if (idx === 0) {
          this.goHome();
        }
      });
    });

    this.updateFavoriteStarUI();
  }

  syncURLState(entry) {
    try {
      const url = new URL(window.location.href);
      if (entry.conceptId) {
        url.searchParams.set('concept', entry.conceptId);
        url.searchParams.delete('ir');
        url.searchParams.delete('estacion');
        url.searchParams.delete('fase');
      } else {
        url.searchParams.set('concept', 'concept4');
        if (entry.ir) url.searchParams.set('ir', entry.ir);
        if (entry.estacion) url.searchParams.set('estacion', String(entry.estacion));
        else url.searchParams.delete('estacion');
        if (entry.fase) url.searchParams.set('fase', entry.fase);
        else url.searchParams.delete('fase');
      }
      window.history.replaceState({}, '', url.toString());
    } catch (e) {
      // Ignorar restricciones si corre en iframe local
    }
  }

  checkInitialURLNavigation() {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const ir = urlParams.get('ir');
      const estacion = urlParams.get('estacion');
      const fase = urlParams.get('fase');

      if (ir === 'linea-cicd-campus') {
        if (estacion) {
          setTimeout(() => this.selectCicdStation(parseInt(estacion, 10), true), 500);
        } else if (fase) {
          setTimeout(() => this.selectCicdPhase(fase, true), 500);
        } else {
          setTimeout(() => this.flyToCicdGeneral(), 500);
        }
      } else if (ir) {
        setTimeout(() => {
          const st = this.app.stages.find((s) => s.id === ir);
          if (st) this.app.selectStage(ir, false);
        }, 500);
      } else {
        this.recordNav({
          type: 'overview',
          id: 'general',
          label: 'Vista General del Campus',
          crumbs: ['Campus', 'Vista General'],
          ir: 'general'
        });
      }
    } catch (e) {
      console.warn('Error parsing initial URL navigation:', e);
    }
  }

  // =========================================================================
  // 6. MENÚ LATERAL AGRUPADO POR ZONAS
  // =========================================================================

  renderZoneGroupedDrawer(filterText = '') {
    const navList = document.getElementById('warehouse-nav-list');
    if (!navList) return;

    const q = normalizeText(filterText);
    const zones = [
      {
        id: 'zone-labs',
        title: 'Oeste · Laboratorios de IA',
        color: '#3f7fe0',
        items: ['edificio-spacex', 'edificio-google', 'edificio-openai', 'edificio-anthropic', 'edificio-binance']
      },
      {
        id: 'zone-build',
        title: 'Construcción (01 a 04)',
        color: '#4f7cac',
        items: ['hangar-frontend-01', 'hangar-backend-02', 'hangar-db-03', 'bodega-harness']
      },
      {
        id: 'zone-center',
        title: 'Centro · Operaciones y Núcleo',
        color: '#5b9bd5',
        items: ['hangar-operaciones', 'hangar-archivador', 'hangar-memoria', 'hangar-evals', 'hangar-rag']
      },
      {
        id: 'zone-cicd',
        title: '05 · CI/CD (GitHub Actions)',
        color: '#00d2ff',
        isCicdSection: true
      },
      {
        id: 'zone-frameworks',
        title: 'Frameworks de IA · Este',
        color: '#8e7cc3',
        items: ['campus-frameworks-main', 'campus-langchain', 'campus-langgraph', 'campus-langfuse', 'campus-langsmith']
      },
      {
        id: 'zone-torre',
        title: 'Torre DevMinus (770 m)',
        color: '#f26b21',
        isTorreSection: true
      }
    ];

    let html = '';

    zones.forEach((zone) => {
      let sectionItemsHtml = '';

      if (zone.isCicdSection) {
        // Sección desplegable de CI/CD con fases y 18 estaciones
        let stationsHtml = '';
        CICD_STATIONS.forEach((st) => {
          const match = !q || fuzzyMatch(st.name, q) > 0.4 || fuzzyMatch(st.tool, q) > 0.4 || fuzzyMatch(`e${st.num}`, q) > 0.6;
          if (match) {
            stationsHtml += `
              <button
                type="button"
                data-drawer-action="cicd-station"
                data-station-num="${st.num}"
                class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-xs text-slate-200 flex items-center justify-between transition cursor-pointer"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-5 h-5 rounded flex items-center justify-center font-mono text-[10px] font-bold text-white shrink-0" style="background:${st.severity === 'blocking' ? '#ef4444' : '#3b82f6'}">${st.num}</span>
                  <span class="truncate">${st.name}</span>
                </div>
                <span class="font-mono text-[10px] text-cyan-300 shrink-0">${st.tool}</span>
              </button>
            `;
          }
        });

        if (stationsHtml || !q) {
          sectionItemsHtml = `
            <div class="p-1 space-y-1">
              <button
                type="button"
                data-drawer-action="cicd-general"
                class="w-full text-left px-2.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/30 hover:bg-cyan-500/25 text-xs text-cyan-200 font-semibold flex items-center justify-between transition cursor-pointer"
              >
                <span>⚡ Ver Línea Completa</span>
                <span class="font-mono text-[10px]">18 Estaciones</span>
              </button>
              <div class="space-y-0.5 mt-1 max-h-48 overflow-y-auto pr-1">
                ${stationsHtml}
              </div>
            </div>
          `;
        }
      } else if (zone.isTorreSection) {
        // Departamentos de la Torre
        TORRE_DEPARTMENTS_4.forEach((dept) => {
          const match = !q || fuzzyMatch(dept.nombre, q) > 0.4 || fuzzyMatch(dept.pisos, q) > 0.6;
          if (match) {
            sectionItemsHtml += `
              <button
                type="button"
                data-drawer-action="torre-dept"
                data-dept-id="${dept.id}"
                class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-xs text-slate-200 flex items-center justify-between transition cursor-pointer"
              >
                <span class="truncate">${dept.nombre}</span>
                <span class="font-mono text-[10px] text-amber-300 shrink-0">${dept.pisos}</span>
              </button>
            `;
          }
        });
      } else {
        // Hangares / edificios normales
        zone.items.forEach((stageId) => {
          const st = this.app.stages.find((s) => s.id === stageId);
          if (!st) return;
          const name = st.displayName || st.name;
          const match = !q || fuzzyMatch(name, q) > 0.4 || fuzzyMatch(st.subtitle || '', q) > 0.4;
          if (match) {
            sectionItemsHtml += `
              <button
                type="button"
                data-drawer-action="stage"
                data-stage-id="${st.id}"
                class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-xs text-slate-200 flex items-center justify-between transition cursor-pointer"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-6 h-6 rounded flex items-center justify-center font-mono text-[10px] font-bold text-white shrink-0" style="background:${st.color || '#4f7cac'}">${st.codeNumber || '00'}</span>
                  <span class="truncate font-medium">${name}</span>
                </div>
                <span class="text-[11px] text-slate-400 shrink-0">→</span>
              </button>
            `;
          }
        });
      }

      if (sectionItemsHtml) {
        html += `
          <div class="rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden mb-2">
            <div class="px-3 py-1.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
              <span class="font-title text-[11px] font-semibold text-white uppercase tracking-wider">${zone.title}</span>
              <span class="w-2 h-2 rounded-full" style="background:${zone.color}"></span>
            </div>
            <div class="p-1 space-y-0.5">${sectionItemsHtml}</div>
          </div>
        `;
      }
    });

    navList.innerHTML = html;

    // Attach click listeners to drawer items
    navList.querySelectorAll('button[data-drawer-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-drawer-action');
        if (action === 'stage') {
          const id = btn.getAttribute('data-stage-id');
          this.app.selectStage(id, false);
          const st = this.app.stages.find((s) => s.id === id);
          this.recordNav({ type: 'edificio', id, label: st?.name || id, crumbs: ['Campus', st?.name || id], ir: id });
        } else if (action === 'cicd-general') {
          this.flyToCicdGeneral();
        } else if (action === 'cicd-station') {
          const num = parseInt(btn.getAttribute('data-station-num'), 10);
          this.selectCicdStation(num);
        } else if (action === 'torre-dept') {
          const id = btn.getAttribute('data-dept-id');
          this.flyToTowerDepartment(id);
        }
      });
    });
  }

  // =========================================================================
  // 7. MINIMAPA MEJORADO (480 px, Puntos Interactivos, Clic en Terreno Vacío)
  // =========================================================================

  toggleMinimap() {
    this.isMinimapExpanded = !this.isMinimapExpanded;
    const widget = document.getElementById('minimap-widget');
    const hint = document.getElementById('minimap-zoom-hint');
    if (widget) {
      widget.classList.toggle('minimap-expanded', this.isMinimapExpanded);
    }
    if (hint) {
      hint.textContent = this.isMinimapExpanded ? '⤡ Reducir (M)' : '⤢ Agrandar (M)';
    }
  }

  initMinimapInteractions() {
    const svg = document.getElementById('minimap-svg');
    if (!svg) return;

    svg.addEventListener('click', (e) => {
      // Si el clic fue directamente en un punto, no raycastear terreno
      const targetPoint = e.target.closest('.minimap-point, .minimap-station-point');
      if (targetPoint) return;

      // Clic en terreno vacío: convertir coordenadas SVG (u, v) a coordenadas de mundo (X, Z)
      const rect = svg.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Normalizar a viewBox (0..220)
      const u = (clickX / rect.width) * 220;
      const v = (clickY / rect.height) * 220;

      const originMapX = 98;
      const originMapY = 68;
      const scale4 = 0.068;

      const worldX = Math.round((u - originMapX) / scale4);
      const worldZ = Math.round((v - originMapY) / scale4);

      // Volar a ver ese punto desde arriba
      const camPos = new THREE.Vector3(worldX, 360, worldZ + 1);
      const lookTarget = new THREE.Vector3(worldX, 0, worldZ);
      this.app.flyToView(camPos, lookTarget, false);

      this.recordNav({
        type: 'terrain',
        id: `terrain-${worldX}-${worldZ}`,
        label: `Campus (${worldX}, ${worldZ})`,
        crumbs: ['Campus', `Coordenadas (${worldX}, ${worldZ})`],
        ir: 'general'
      });
    });
  }

  // =========================================================================
  // 8. TECLADO Y ATAJOS GLOBALES
  // =========================================================================

  initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Ignorar si el usuario está escribiendo en cualquier input o textarea
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape' && this.isQuickSearchOpen) {
          this.closeQuickSearch();
        }
        return;
      }

      // Buscador rápido: Ctrl+K o /
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        this.openQuickSearch();
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        this.openQuickSearch();
        return;
      }

      // Inicio: H o 0
      if (e.key === 'h' || e.key === 'H' || e.key === '0') {
        e.preventDefault();
        this.goHome();
        return;
      }

      // Volver: Alt+← o Backspace
      if ((e.altKey && e.key === 'ArrowLeft') || e.key === 'Backspace') {
        e.preventDefault();
        this.goBack();
        return;
      }

      // Avanzar: Alt+→
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        this.goForward();
        return;
      }

      // Estación CI/CD: ← y → (o [ y ])
      if (e.key === 'ArrowLeft' || e.key === '[') {
        e.preventDefault();
        this.stepCicdStation(-1);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ']') {
        e.preventDefault();
        this.stepCicdStation(1);
        return;
      }

      // Favoritos: 1 al 9
      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        this.flyToFavorite(parseInt(e.key, 10));
        return;
      }

      // Minimapa: M
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        this.toggleMinimap();
        return;
      }

      // Ayuda de atajos: ?
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        this.toggleShortcutsModal();
        return;
      }

      // Escape: cerrar buscador o modal
      if (e.key === 'Escape') {
        if (this.isQuickSearchOpen) {
          this.closeQuickSearch();
        } else {
          this.closeShortcutsModal();
          this.closeStationModal();
        }
      }
    });
  }

  toggleShortcutsModal() {
    const modal = document.getElementById('shortcuts-modal');
    if (!modal) return;
    const isHidden = modal.classList.contains('hidden');
    modal.classList.toggle('hidden', !isHidden);
    modal.classList.toggle('flex', isHidden);
  }

  closeShortcutsModal() {
    const modal = document.getElementById('shortcuts-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  }

  closeStationModal() {
    const modal = document.getElementById('cicd-station-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  }

  // =========================================================================
  // 9. ENLACE DE EVENTOS DOM
  // =========================================================================

  initDOM() {
    // Top Bar Botones
    document.getElementById('btn-quick-search-top')?.addEventListener('click', () => this.openQuickSearch());
    document.getElementById('btn-nav-back')?.addEventListener('click', () => this.goBack());
    document.getElementById('btn-nav-home')?.addEventListener('click', () => this.goHome());
    document.getElementById('btn-nav-forward')?.addEventListener('click', () => this.goForward());
    document.getElementById('btn-toggle-favorite')?.addEventListener('click', () => this.toggleCurrentFavorite());
    document.getElementById('btn-shortcuts-help')?.addEventListener('click', () => this.toggleShortcutsModal());
    document.getElementById('btn-shortcuts-help-more')?.addEventListener('click', () => this.toggleShortcutsModal());
    document.getElementById('btn-close-shortcuts-modal')?.addEventListener('click', () => this.closeShortcutsModal());

    // Buscador rápido input y teclas
    const searchInput = document.getElementById('quick-search-input');
    searchInput?.addEventListener('input', (e) => {
      this.renderSearchResults(e.target.value);
    });

    searchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (this.filteredResults.length > 0) {
          this.selectedResultIndex = (this.selectedResultIndex + 1) % this.filteredResults.length;
          this.updateSelectedSearchItem();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (this.filteredResults.length > 0) {
          this.selectedResultIndex = (this.selectedResultIndex - 1 + this.filteredResults.length) % this.filteredResults.length;
          this.updateSelectedSearchItem();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (this.filteredResults.length > 0) {
          this.executeSearchResult(this.filteredResults[this.selectedResultIndex]);
        }
      } else if (e.key === 'Escape') {
        this.closeQuickSearch();
      }
    });

    document.getElementById('btn-close-quick-search')?.addEventListener('click', () => this.closeQuickSearch());

    // Barra flotante CI/CD
    document.getElementById('btn-station-prev')?.addEventListener('click', () => this.stepCicdStation(-1));
    document.getElementById('btn-station-next')?.addEventListener('click', () => this.stepCicdStation(1));
    document.getElementById('station-bar-badge')?.addEventListener('click', () => this.openStationModal());
    document.getElementById('btn-station-inspect')?.addEventListener('click', () => this.openStationModal());
    document.getElementById('btn-close-cicd-modal')?.addEventListener('click', () => this.closeStationModal());

    // Drawer search filter
    const drawerFilter = document.getElementById('drawer-search-filter');
    const btnClearFilter = document.getElementById('btn-clear-drawer-filter');
    drawerFilter?.addEventListener('input', (e) => {
      const val = e.target.value;
      btnClearFilter?.classList.toggle('hidden', !val);
      this.renderZoneGroupedDrawer(val);
    });
    btnClearFilter?.addEventListener('click', () => {
      if (drawerFilter) drawerFilter.value = '';
      btnClearFilter.classList.add('hidden');
      this.renderZoneGroupedDrawer('');
    });

    // Minimap interactions
    this.initMinimapInteractions();
  }
}
