/**
 * ============================================================================
 * PANEL 2D COMPLETO DEL ARCHIVADOR GENERAL (CONCEPT 4)
 * ============================================================================
 * Permite a Juanse:
 * 1. Ver qué espera su visto bueno (`esperan_aprobacion`).
 * 2. Encontrar cualquier entregable o documento de corrida con filtros y buscador.
 * 3. Identificar qué salió mal (estados en rojo y marca `devuelto`).
 * 4. Explorar el árbol Edificio → Oficina → Corrida.
 * 5. Consultar el peso acumulado para respaldos.
 *
 * ES ESTRICTAMENTE DE SOLO LECTURA:
 * - Sin botones para borrar, editar, renombrar ni aprobar.
 * - Atajo al Tablero para aprobación si `estado === 'espera_aprobacion'`.
 * - Paginación limpia para rendimiento óptimo con miles de filas.
 */

import {
  getArchivadorRepository,
  formatArchivadorBytes,
  ARCHIVADOR_ESTADOS_MAP,
  GRUPO_ESTADO_COLOR
} from './ArchivadorDataSource.js';

export class ArchivadorModal {
  constructor(options = {}) {
    this.repository = options.repository || getArchivadorRepository();
    this.onNavigateTablero = options.onNavigateTablero || null;
    this.rootEl = null;
    this.isOpen = false;

    // Estado interno de filtros y paginación
    this.searchQuery = '';
    this.filterEdificio = '';
    this.filterOficina = '';
    this.filterAgente = '';
    this.filterTipo = '';
    this.filterEstado = '';
    this.filterCorrida = '';
    this.showInternos = false;

    this.selectedFile = null;
    this.currentPage = 1;
    this.pageSize = 25;

    // Estado colapsado del árbol: Map<nodeId, boolean> (true = expandido)
    this.expandedNodes = new Map();

    this.dataPayload = null;
    this.isExample = false;

    this.boundKeyHandler = this.handleKeyDown.bind(this);
  }

  ensureDOM() {
    if (this.rootEl) return this.rootEl;

    const modal = document.createElement('div');
    modal.id = 'archivador-modal';
    modal.className =
      'fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md hidden flex flex-col items-center justify-center p-3 sm:p-6 text-slate-100 select-none';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Archivador General de Documentos');

    modal.innerHTML = `
      <div class="relative w-full max-w-7xl h-[92vh] max-h-[900px] flex flex-col rounded-2xl bg-[#0b1220]/95 border border-amber-500/30 shadow-2xl overflow-hidden font-sans">
        
        <!-- HEADER -->
        <header class="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-900/60 shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 font-mono text-sm font-bold shadow-inner">
              AR
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-base sm:text-lg font-bold text-white tracking-wide">Archivador General</h2>
                <span id="ar-example-badge" class="hidden px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  DATOS DE EJEMPLO
                </span>
                <span id="ar-truncated-badge" class="hidden px-2 py-0.5 rounded text-[10px] font-mono text-sky-300 bg-sky-500/20 border border-sky-500/40">
                  Se muestran los 2.000 más recientes
                </span>
              </div>
              <p class="text-xs text-slate-400">Consulta de documentos y entregables producidos por los agentes · Solo lectura</p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button id="ar-btn-reload" type="button" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition" title="Recargar datos">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
            </button>
            <button id="ar-btn-close" type="button" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-red-500/20 hover:border-red-500/40 border border-transparent transition" title="Cerrar (Esc)">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </header>

        <!-- KPI SUMMARY BAR -->
        <section class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 p-3 bg-slate-900/40 border-b border-slate-800 text-xs shrink-0" id="ar-kpi-bar">
          <!-- Renderizado dinámico -->
        </section>

        <!-- TOOLBAR: BUSCADOR & FILTROS -->
        <section class="p-3 bg-slate-900/30 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs shrink-0">
          <div class="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            <!-- Buscador -->
            <div class="relative min-w-[180px] max-w-[260px] flex-1">
              <input id="ar-search-input" type="text" placeholder="Buscar archivo o corrida..." class="w-full bg-slate-950/80 border border-slate-700 focus:border-amber-400/80 rounded-lg px-2.5 py-1.5 pl-8 text-slate-200 placeholder-slate-500 text-xs outline-none transition" />
              <svg class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>

            <!-- Filtro Edificio -->
            <select id="ar-filter-edificio" class="bg-slate-950/80 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-xs outline-none focus:border-amber-400 transition">
              <option value="">Edificio: Todos</option>
            </select>

            <!-- Filtro Oficina -->
            <select id="ar-filter-oficina" class="bg-slate-950/80 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-xs outline-none focus:border-amber-400 transition">
              <option value="">Oficina: Todas</option>
            </select>

            <!-- Filtro Agente -->
            <select id="ar-filter-agente" class="bg-slate-950/80 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-xs outline-none focus:border-amber-400 transition">
              <option value="">Agente: Todos</option>
            </select>

            <!-- Filtro Tipo -->
            <select id="ar-filter-tipo" class="bg-slate-950/80 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-xs outline-none focus:border-amber-400 transition">
              <option value="">Tipo: Todos</option>
            </select>

            <!-- Filtro Estado -->
            <select id="ar-filter-estado" class="bg-slate-950/80 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-xs outline-none focus:border-amber-400 transition">
              <option value="">Estado: Todos</option>
            </select>
          </div>

          <div class="flex items-center gap-3 shrink-0">
            <!-- Toggle Mostrar Internos -->
            <label class="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white transition">
              <input id="ar-toggle-internos" type="checkbox" class="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-0 cursor-pointer w-3.5 h-3.5" />
              <span>Mostrar internos</span>
            </label>

            <!-- Limpiar filtros -->
            <button id="ar-btn-reset-filters" type="button" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition flex items-center gap-1">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              <span>Limpiar filtros</span>
            </button>
          </div>
        </section>

        <!-- MAIN CONTENT (ÁRBOL A LA IZQUIERDA + TABLA VIRTUALIZADA AL CENTRO) -->
        <div class="flex-1 min-h-0 flex overflow-hidden">
          
          <!-- LEFT: ÁRBOL (COLAPSABLE) -->
          <aside class="w-64 sm:w-72 border-r border-slate-800/80 bg-slate-950/40 p-3 overflow-y-auto shrink-0 flex flex-col" id="ar-tree-container">
            <div class="flex items-center justify-between pb-2 border-b border-slate-800/60 mb-2">
              <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Jerarquía</span>
              <button id="ar-btn-tree-all" type="button" class="text-[11px] text-amber-400 hover:underline">Ver todo</button>
            </div>
            <div id="ar-tree-nodes" class="flex-1 space-y-1 text-xs">
              <!-- Renderizado dinámico del árbol -->
            </div>
          </aside>

          <!-- CENTER: TABLA DE DOCUMENTOS -->
          <main class="flex-1 min-w-0 flex flex-col bg-slate-900/10 overflow-hidden relative">
            <div class="flex-1 overflow-y-auto" id="ar-table-scroll">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="sticky top-0 bg-[#0c1527] border-b border-slate-800 text-slate-400 font-semibold z-10">
                  <tr>
                    <th class="py-2.5 px-3 w-28">Hora / Fecha</th>
                    <th class="py-2.5 px-3 w-32">Oficina</th>
                    <th class="py-2.5 px-3 w-32">Corrida</th>
                    <th class="py-2.5 px-3 w-36">Agente</th>
                    <th class="py-2.5 px-3 min-w-[180px]">Archivo</th>
                    <th class="py-2.5 px-3 w-40">Estado</th>
                  </tr>
                </thead>
                <tbody id="ar-table-body" class="divide-y divide-slate-800/60 text-slate-300">
                  <!-- Filas dinámicas -->
                </tbody>
              </table>

              <!-- ESTADO VACÍO -->
              <div id="ar-empty-state" class="hidden py-20 px-4 text-center">
                <div class="w-12 h-12 mx-auto rounded-full bg-slate-800/70 border border-slate-700/60 flex items-center justify-center text-slate-400 mb-3">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                </div>
                <h3 class="text-sm font-semibold text-white mb-1" id="ar-empty-title">Todavía no hay corridas guardadas</h3>
                <p class="text-xs text-slate-400 max-w-sm mx-auto" id="ar-empty-desc">Los documentos aparecerán automáticamente a medida que los agentes completen sus entregables en el arnés.</p>
              </div>
            </div>

            <!-- PAGINACIÓN Y CONTEO -->
            <footer class="h-10 px-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between text-xs text-slate-400 shrink-0">
              <div id="ar-pagination-info">Mostrando 0 de 0</div>
              <div class="flex items-center gap-1.5" id="ar-pagination-controls">
                <!-- Botones de página -->
              </div>
            </footer>
          </main>

          <!-- RIGHT: DRAWER DETALLE DE ARCHIVO (SLIDE-OVER) -->
          <aside id="ar-detail-drawer" class="hidden w-80 sm:w-96 border-l border-slate-800 bg-slate-950/95 p-4 overflow-y-auto shrink-0 flex flex-col shadow-2xl z-20">
            <!-- Renderizado dinámico del detalle -->
          </aside>
        </div>

      </div>
    `;

    document.body.appendChild(modal);
    this.rootEl = modal;
    this.setupEventListeners();
    return modal;
  }

  setupEventListeners() {
    const root = this.rootEl;
    if (!root) return;

    root.querySelector('#ar-btn-close')?.addEventListener('click', () => this.close());
    root.querySelector('#ar-btn-reload')?.addEventListener('click', () => this.open(true));

    // Inputs de filtro
    const searchInput = root.querySelector('#ar-search-input');
    searchInput?.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.currentPage = 1;
      this.renderTable();
    });

    const filterEdificio = root.querySelector('#ar-filter-edificio');
    filterEdificio?.addEventListener('change', (e) => {
      this.filterEdificio = e.target.value;
      this.currentPage = 1;
      this.renderTable();
    });

    const filterOficina = root.querySelector('#ar-filter-oficina');
    filterOficina?.addEventListener('change', (e) => {
      this.filterOficina = e.target.value;
      this.currentPage = 1;
      this.renderTable();
    });

    const filterAgente = root.querySelector('#ar-filter-agente');
    filterAgente?.addEventListener('change', (e) => {
      this.filterAgente = e.target.value;
      this.currentPage = 1;
      this.renderTable();
    });

    const filterTipo = root.querySelector('#ar-filter-tipo');
    filterTipo?.addEventListener('change', (e) => {
      this.filterTipo = e.target.value;
      this.currentPage = 1;
      this.renderTable();
    });

    const filterEstado = root.querySelector('#ar-filter-estado');
    filterEstado?.addEventListener('change', (e) => {
      this.filterEstado = e.target.value;
      this.currentPage = 1;
      this.renderTable();
    });

    const toggleInternos = root.querySelector('#ar-toggle-internos');
    toggleInternos?.addEventListener('change', (e) => {
      this.showInternos = e.target.checked;
      this.currentPage = 1;
      this.renderTable();
    });

    root.querySelector('#ar-btn-reset-filters')?.addEventListener('click', () => {
      this.resetFilters();
    });

    root.querySelector('#ar-btn-tree-all')?.addEventListener('click', () => {
      this.filterEdificio = '';
      this.filterOficina = '';
      this.filterCorrida = '';
      if (filterEdificio) filterEdificio.value = '';
      if (filterOficina) filterOficina.value = '';
      this.currentPage = 1;
      this.renderTable();
    });

    // Cerrar al hacer clic en el backdrop
    root.addEventListener('click', (e) => {
      if (e.target === root) this.close();
    });
  }

  handleKeyDown(e) {
    if (e.key === 'Escape') {
      if (this.selectedFile) {
        this.closeDetailDrawer();
      } else {
        this.close();
      }
    }
  }

  resetFilters() {
    this.searchQuery = '';
    this.filterEdificio = '';
    this.filterOficina = '';
    this.filterAgente = '';
    this.filterTipo = '';
    this.filterEstado = '';
    this.filterCorrida = '';
    this.showInternos = false;
    this.currentPage = 1;

    const root = this.rootEl;
    if (root) {
      const si = root.querySelector('#ar-search-input');
      if (si) si.value = '';
      const fe = root.querySelector('#ar-filter-edificio');
      if (fe) fe.value = '';
      const fo = root.querySelector('#ar-filter-oficina');
      if (fo) fo.value = '';
      const fa = root.querySelector('#ar-filter-agente');
      if (fa) fa.value = '';
      const ft = root.querySelector('#ar-filter-tipo');
      if (ft) ft.value = '';
      const fs = root.querySelector('#ar-filter-estado');
      if (fs) fs.value = '';
      const ti = root.querySelector('#ar-toggle-internos');
      if (ti) ti.checked = false;
    }

    this.renderTable();
  }

  async open(forceReload = false) {
    this.ensureDOM();
    this.isOpen = true;
    this.rootEl?.classList.remove('hidden');
    window.addEventListener('keydown', this.boundKeyHandler);

    const loadRes = await this.repository.load(forceReload);
    this.dataPayload = loadRes.data || null;
    this.isExample = Boolean(loadRes.isExample);

    this.populateUI();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.rootEl?.classList.add('hidden');
    window.removeEventListener('keydown', this.boundKeyHandler);
    this.closeDetailDrawer();
  }

  populateUI() {
    const root = this.rootEl;
    if (!root || !this.dataPayload) {
      this.renderEmptyFallback();
      return;
    }

    const data = this.dataPayload;

    // Badges de ejemplo y truncado
    const exBadge = root.querySelector('#ar-example-badge');
    if (exBadge) {
      exBadge.classList.toggle('hidden', !this.isExample);
    }

    const trBadge = root.querySelector('#ar-truncated-badge');
    if (trBadge) {
      trBadge.classList.toggle('hidden', !data.truncado);
    }

    // Poblar selects de filtros desde data.filtros
    this.populateFilterSelects(data.filtros);

    // Renderizar barra de KPIs
    this.renderKpiBar(data.resumen);

    // Renderizar árbol de jerarquía
    this.renderTree(data.arbol);

    // Renderizar tabla con los filtros actuales
    this.renderTable();
  }

  populateFilterSelects(filtros = {}) {
    const root = this.rootEl;
    if (!root) return;

    const populate = (selId, items, getVal, getLabel, currentVal) => {
      const sel = root.querySelector(selId);
      if (!sel) return;
      const firstOpt = sel.options[0]?.text || 'Todos';
      sel.innerHTML = `<option value="">${firstOpt}</option>`;
      (items || []).forEach((item) => {
        const val = getVal(item);
        const lbl = getLabel(item);
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = lbl;
        if (val === currentVal) opt.selected = true;
        sel.appendChild(opt);
      });
    };

    populate('#ar-filter-edificio', filtros.edificios, (x) => x.id, (x) => x.nombre, this.filterEdificio);
    populate('#ar-filter-oficina', filtros.oficinas, (x) => x.id, (x) => x.nombre, this.filterOficina);
    populate('#ar-filter-agente', filtros.agentes, (x) => x.id, (x) => x.nombre, this.filterAgente);
    populate('#ar-filter-tipo', filtros.tipos, (x) => x, (x) => `.${x}`, this.filterTipo);
    populate('#ar-filter-estado', filtros.estados, (x) => x.id, (x) => x.nombre, this.filterEstado);
  }

  renderKpiBar(resumen = {}) {
    const bar = this.rootEl?.querySelector('#ar-kpi-bar');
    if (!bar) return;

    const cards = [
      {
        label: 'Hoy (entregables)',
        val: resumen.hoy ?? 0,
        sub: 'Modificados hoy',
        color: 'text-slate-100',
        badge: null,
        onClick: null
      },
      {
        label: 'Esperan aprobación',
        val: resumen.esperan_aprobacion ?? 0,
        sub: 'Clic para filtrar',
        color: 'text-amber-400 font-bold',
        badge: 'Atención',
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        onClick: () => {
          this.filterEstado = 'espera_aprobacion';
          const sel = this.rootEl?.querySelector('#ar-filter-estado');
          if (sel) sel.value = 'espera_aprobacion';
          this.currentPage = 1;
          this.renderTable();
        }
      },
      {
        label: 'Con problema',
        val: resumen.con_problema ?? 0,
        sub: 'Rechazada / tope / error',
        color: 'text-rose-400 font-bold',
        badge: (resumen.con_problema || 0) > 0 ? 'Revisar' : null,
        badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        onClick: () => {
          this.filterEstado = 'fallida';
          const sel = this.rootEl?.querySelector('#ar-filter-estado');
          if (sel) sel.value = 'fallida';
          this.currentPage = 1;
          this.renderTable();
        }
      },
      {
        label: 'Corregidos (devueltos)',
        val: resumen.devueltos ?? 0,
        sub: 'Con vuelta de ajuste',
        color: 'text-purple-300',
        badge: null,
        onClick: null
      },
      {
        label: 'Corridas registradas',
        val: resumen.corridas ?? 0,
        sub: `${resumen.entregables ?? 0} entregables`,
        color: 'text-sky-300',
        badge: null,
        onClick: null
      },
      {
        label: 'Peso acumulado',
        val: formatArchivadorBytes(resumen.bytes ?? 0),
        sub: `${resumen.archivos ?? 0} archivos totales`,
        color: 'text-emerald-300 font-mono',
        badge: null,
        onClick: null
      }
    ];

    bar.innerHTML = cards
      .map(
        (c) => `
        <div class="px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col justify-between ${
          c.onClick ? 'cursor-pointer hover:border-amber-500/50 hover:bg-slate-900/60 transition' : ''
        }" data-kpi="${c.label}">
          <div class="flex items-center justify-between gap-1 mb-1">
            <span class="text-[11px] text-slate-400 truncate">${c.label}</span>
            ${
              c.badge
                ? `<span class="px-1.5 py-0.2 rounded text-[9px] font-mono border ${c.badgeClass}">${c.badge}</span>`
                : ''
            }
          </div>
          <div class="text-base sm:text-lg font-bold ${c.color}">${c.val}</div>
          <div class="text-[10px] text-slate-500 truncate">${c.sub}</div>
        </div>
      `
      )
      .join('');

    // Adjuntar handlers de click
    cards.forEach((c) => {
      if (c.onClick) {
        const el = bar.querySelector(`[data-kpi="${c.label}"]`);
        el?.addEventListener('click', c.onClick);
      }
    });
  }

  renderTree(arbol = []) {
    const container = this.rootEl?.querySelector('#ar-tree-nodes');
    if (!container) return;

    if (!Array.isArray(arbol) || arbol.length === 0) {
      container.innerHTML = '<div class="text-slate-500 italic py-2">Sin jerarquía disponible</div>';
      return;
    }

    const renderNode = (node, depth = 0) => {
      const isExpanded = this.expandedNodes.get(node.id) ?? (depth < 2);
      const hasChildren = Array.isArray(node.hijos) && node.hijos.length > 0;
      const statusColor = GRUPO_ESTADO_COLOR[node.grupo_estado] || '#94a3b8';
      const isSelected =
        (node.nivel === 'edificio' && this.filterEdificio === node.id) ||
        (node.nivel === 'oficina' && this.filterOficina === node.id) ||
        (node.nivel === 'corrida' && this.filterCorrida === node.id);

      const div = document.createElement('div');
      div.className = 'flex flex-col';

      const row = document.createElement('div');
      row.className = `flex items-center justify-between py-1 px-1.5 rounded-lg cursor-pointer transition ${
        isSelected
          ? 'bg-amber-500/20 text-white border border-amber-500/40'
          : 'hover:bg-slate-800/60 text-slate-300'
      }`;
      row.style.paddingLeft = `${depth * 14 + 6}px`;

      const left = document.createElement('div');
      left.className = 'flex items-center gap-1.5 min-w-0';

      if (hasChildren) {
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'w-3.5 h-3.5 flex items-center justify-center text-slate-400 hover:text-white shrink-0';
        toggleBtn.textContent = isExpanded ? '▾' : '▸';
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.expandedNodes.set(node.id, !isExpanded);
          this.renderTree(arbol);
        });
        left.appendChild(toggleBtn);
      } else {
        const spacer = document.createElement('span');
        spacer.className = 'w-3.5 h-3.5 shrink-0';
        left.appendChild(spacer);
      }

      // Punto con color de estado de máxima urgencia
      const dot = document.createElement('span');
      dot.className = 'w-2 h-2 rounded-full shrink-0 shadow-sm';
      dot.style.backgroundColor = statusColor;
      left.appendChild(dot);

      const title = document.createElement('span');
      title.className = 'truncate text-xs font-medium';
      title.textContent = node.nombre;
      left.appendChild(title);

      row.appendChild(left);

      // Conteo de archivos
      const badge = document.createElement('span');
      badge.className = 'px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-slate-900 border border-slate-800 text-slate-400 shrink-0 ml-1';
      badge.textContent = String(node.archivos ?? 0);
      row.appendChild(badge);

      row.addEventListener('click', () => {
        if (node.nivel === 'edificio') {
          this.filterEdificio = this.filterEdificio === node.id ? '' : node.id;
          const sel = this.rootEl?.querySelector('#ar-filter-edificio');
          if (sel) sel.value = this.filterEdificio;
        } else if (node.nivel === 'oficina') {
          this.filterOficina = this.filterOficina === node.id ? '' : node.id;
          const sel = this.rootEl?.querySelector('#ar-filter-oficina');
          if (sel) sel.value = this.filterOficina;
        } else if (node.nivel === 'corrida') {
          this.filterCorrida = this.filterCorrida === node.id ? '' : node.id;
        }
        this.currentPage = 1;
        this.renderTable();
        this.renderTree(arbol);
      });

      div.appendChild(row);

      if (hasChildren && isExpanded) {
        node.hijos.forEach((child) => {
          div.appendChild(renderNode(child, depth + 1));
        });
      }

      return div;
    };

    container.innerHTML = '';
    arbol.forEach((node) => {
      container.appendChild(renderNode(node, 0));
    });
  }

  getFilteredFiles() {
    if (!this.dataPayload || !Array.isArray(this.dataPayload.archivos)) {
      return [];
    }

    return this.dataPayload.archivos.filter((file) => {
      // Filtro de clase: por defecto solo entregables
      if (!this.showInternos && file.clase !== 'entregable') {
        return false;
      }

      // Filtro de edificio
      if (this.filterEdificio && file.edificio !== this.filterEdificio) {
        return false;
      }

      // Filtro de oficina
      if (this.filterOficina && file.oficina !== this.filterOficina) {
        return false;
      }

      // Filtro de agente
      if (this.filterAgente && file.agente !== this.filterAgente) {
        return false;
      }

      // Filtro de tipo (extensión)
      if (this.filterTipo && file.tipo !== this.filterTipo) {
        return false;
      }

      // Filtro de estado
      if (this.filterEstado && file.estado !== this.filterEstado) {
        return false;
      }

      // Filtro de corrida
      if (this.filterCorrida && file.corrida !== this.filterCorrida) {
        return false;
      }

      // Búsqueda textual
      if (this.searchQuery) {
        const q = this.searchQuery;
        const inName = (file.nombre || '').toLowerCase().includes(q);
        const inCorrida = (file.corrida || '').toLowerCase().includes(q);
        const inRuta = (file.ruta || '').toLowerCase().includes(q);
        const inAgente = (file.agente || '').toLowerCase().includes(q);
        if (!inName && !inCorrida && !inRuta && !inAgente) {
          return false;
        }
      }

      return true;
    });
  }

  renderTable() {
    const tbody = this.rootEl?.querySelector('#ar-table-body');
    const emptyState = this.rootEl?.querySelector('#ar-empty-state');
    const paginationInfo = this.rootEl?.querySelector('#ar-pagination-info');
    const paginationControls = this.rootEl?.querySelector('#ar-pagination-controls');

    if (!tbody) return;

    const allFiltered = this.getFilteredFiles();
    const total = allFiltered.length;

    if (total === 0) {
      tbody.innerHTML = '';
      if (emptyState) {
        emptyState.classList.remove('hidden');
        const emptyTitle = this.rootEl.querySelector('#ar-empty-title');
        const emptyDesc = this.rootEl.querySelector('#ar-empty-desc');
        const isActuallyEmpty =
          !this.dataPayload?.archivos || this.dataPayload.archivos.length === 0;

        if (isActuallyEmpty) {
          if (emptyTitle) emptyTitle.textContent = 'Todavía no hay corridas guardadas';
          if (emptyDesc)
            emptyDesc.textContent =
              'Los documentos aparecerán automáticamente a medida que los agentes completen sus entregables.';
        } else {
          if (emptyTitle) emptyTitle.textContent = 'Ningún documento coincide con los filtros';
          if (emptyDesc)
            emptyDesc.textContent =
              'Intenta limpiar los filtros o activar «Mostrar internos» para ver más resultados.';
        }
      }
      if (paginationInfo) paginationInfo.textContent = 'Mostrando 0 de 0';
      if (paginationControls) paginationControls.innerHTML = '';
      return;
    }

    emptyState?.classList.add('hidden');

    // Paginación
    const totalPages = Math.ceil(total / this.pageSize);
    if (this.currentPage > totalPages) this.currentPage = totalPages;
    if (this.currentPage < 1) this.currentPage = 1;

    const startIdx = (this.currentPage - 1) * this.pageSize;
    const pageFiles = allFiltered.slice(startIdx, startIdx + this.pageSize);

    // Mapeos rápidos para nombres de oficinas y agentes
    const officeNames = new Map(
      (this.dataPayload.filtros?.oficinas || []).map((o) => [o.id, o.nombre])
    );
    const agentNames = new Map(
      (this.dataPayload.filtros?.agentes || []).map((a) => [a.id, a.nombre])
    );

    tbody.innerHTML = pageFiles
      .map((file) => {
        const est = ARCHIVADOR_ESTADOS_MAP[file.estado] || {
          nombre: file.estado || 'Desconocido',
          colorKey: 'gris',
          hex: '#94a3b8',
          badgeBg: 'rgba(148, 163, 184, 0.16)',
          border: 'rgba(148, 163, 184, 0.45)'
        };

        const fechaStr = this.formatDateTime(file.modificado);
        const oficinaLabel = officeNames.get(file.oficina) || file.oficina;
        const agenteLabel = agentNames.get(file.agente) || file.agente;
        const isSelected = this.selectedFile?.id === file.id;

        return `
          <tr class="cursor-pointer hover:bg-slate-800/50 transition border-b border-slate-800/40 ${
            isSelected ? 'bg-amber-500/10' : ''
          }" data-file-id="${file.id}">
            <td class="py-2.5 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">${fechaStr}</td>
            <td class="py-2.5 px-3 font-medium text-slate-300 truncate max-w-[130px]" title="${oficinaLabel}">${oficinaLabel}</td>
            <td class="py-2.5 px-3 font-mono text-[11px] text-slate-400 truncate max-w-[130px]" title="${file.corrida}">${file.corrida}</td>
            <td class="py-2.5 px-3 text-slate-300 truncate max-w-[140px]" title="${agenteLabel}">${agenteLabel}</td>
            <td class="py-2.5 px-3">
              <div class="flex items-center gap-2">
                <span class="font-medium text-slate-100 truncate hover:text-amber-300 transition" title="${file.ruta}">${file.nombre}</span>
                ${
                  file.devuelto
                    ? `<span class="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">Corregido</span>`
                    : ''
                }
                ${
                  file.clase === 'interno'
                    ? `<span class="px-1.5 py-0.2 rounded text-[9px] font-mono text-slate-400 bg-slate-800 shrink-0">interno</span>`
                    : ''
                }
              </div>
            </td>
            <td class="py-2.5 px-3 whitespace-nowrap">
              <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border" style="background-color: ${est.badgeBg}; border-color: ${est.border}; color: ${est.hex};">
                <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color: ${est.hex};"></span>
                <span>${est.nombre}</span>
              </span>
            </td>
          </tr>
        `;
      })
      .join('');

    // Click handler en filas para abrir detalle
    tbody.querySelectorAll('tr[data-file-id]').forEach((row) => {
      row.addEventListener('click', () => {
        const fId = row.getAttribute('data-file-id');
        const file = allFiltered.find((f) => f.id === fId);
        if (file) {
          this.openDetailDrawer(file);
          this.renderTable();
        }
      });
    });

    // Info y controles de paginación
    if (paginationInfo) {
      paginationInfo.textContent = `Mostrando ${startIdx + 1}–${Math.min(
        startIdx + this.pageSize,
        total
      )} de ${total} documentos`;
    }

    if (paginationControls) {
      paginationControls.innerHTML = '';
      if (totalPages > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className =
          'px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition text-xs';
        prevBtn.textContent = '‹ Anterior';
        prevBtn.disabled = this.currentPage <= 1;
        prevBtn.addEventListener('click', () => {
          this.currentPage--;
          this.renderTable();
        });

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className =
          'px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition text-xs';
        nextBtn.textContent = 'Siguiente ›';
        nextBtn.disabled = this.currentPage >= totalPages;
        nextBtn.addEventListener('click', () => {
          this.currentPage++;
          this.renderTable();
        });

        const pageLabel = document.createElement('span');
        pageLabel.className = 'px-2 font-mono text-slate-400';
        pageLabel.textContent = `${this.currentPage} / ${totalPages}`;

        paginationControls.appendChild(prevBtn);
        paginationControls.appendChild(pageLabel);
        paginationControls.appendChild(nextBtn);
      }
    }
  }

  openDetailDrawer(file) {
    this.selectedFile = file;
    const drawer = this.rootEl?.querySelector('#ar-detail-drawer');
    if (!drawer) return;

    drawer.classList.remove('hidden');

    const est = ARCHIVADOR_ESTADOS_MAP[file.estado] || {
      nombre: file.estado || 'Desconocido',
      colorKey: 'gris',
      hex: '#94a3b8',
      badgeBg: 'rgba(148, 163, 184, 0.16)',
      border: 'rgba(148, 163, 184, 0.45)'
    };

    const corridaObj = (this.dataPayload?.corridas || []).find((c) => c.id === file.corrida);
    const fullPath = (this.dataPayload?.raiz ? `${this.dataPayload.raiz}\\` : '') + file.ruta;

    drawer.innerHTML = `
      <div class="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
        <div class="flex items-center gap-2">
          <span class="w-6 h-6 rounded bg-amber-500/20 text-amber-300 flex items-center justify-center font-mono text-xs font-bold uppercase">${file.tipo || 'doc'}</span>
          <span class="font-bold text-sm text-white">Detalle de Archivo</span>
        </div>
        <button id="ar-detail-close" type="button" class="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="space-y-4 text-xs">
        
        <!-- Nombre y estado -->
        <div>
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Archivo</div>
          <div class="text-sm font-semibold text-white break-words">${file.nombre}</div>
          <div class="mt-2 flex items-center gap-2">
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border" style="background-color: ${est.badgeBg}; border-color: ${est.border}; color: ${est.hex};">
              <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color: ${est.hex};"></span>
              <span>${est.nombre}</span>
            </span>
            ${
              file.devuelto
                ? `<span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">Corregido</span>`
                : ''
            }
          </div>
        </div>

        <!-- Copiar ruta -->
        <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col gap-1.5">
          <div class="flex items-center justify-between">
            <span class="text-[11px] text-slate-400">Ruta de archivo</span>
            <button id="ar-btn-copy-path" type="button" class="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-medium transition flex items-center gap-1">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
              <span id="ar-copy-text">Copiar ruta</span>
            </button>
          </div>
          <div class="font-mono text-[11px] text-slate-300 break-all select-all">${fullPath}</div>
        </div>

        <!-- Metadatos clave en grid -->
        <div class="grid grid-cols-2 gap-2">
          <div class="p-2 rounded-lg bg-slate-900/50 border border-slate-800">
            <span class="text-[10px] text-slate-400 block">Tamaño</span>
            <span class="font-mono text-slate-200 font-semibold">${formatArchivadorBytes(file.bytes)}</span>
          </div>
          <div class="p-2 rounded-lg bg-slate-900/50 border border-slate-800">
            <span class="text-[10px] text-slate-400 block">Clase</span>
            <span class="capitalize text-slate-200 font-semibold">${file.clase}</span>
          </div>
          <div class="p-2 rounded-lg bg-slate-900/50 border border-slate-800">
            <span class="text-[10px] text-slate-400 block">Oficina</span>
            <span class="text-slate-200 font-semibold truncate block">${file.oficina}</span>
          </div>
          <div class="p-2 rounded-lg bg-slate-900/50 border border-slate-800">
            <span class="text-[10px] text-slate-400 block">Agente</span>
            <span class="text-slate-200 font-semibold truncate block">${file.agente}</span>
          </div>
          <div class="p-2 rounded-lg bg-slate-900/50 border border-slate-800 col-span-2">
            <span class="text-[10px] text-slate-400 block">Paso del proceso</span>
            <span class="text-slate-200 font-semibold">${file.paso || '— (sin paso específico)'}</span>
          </div>
        </div>

        <!-- Datos de corrida y traza -->
        <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Corrida y Traza</div>
          <div>
            <span class="text-[10px] text-slate-500 block">ID de Corrida</span>
            <span class="font-mono text-slate-200">${file.corrida}</span>
          </div>
          ${
            file.orquestacion
              ? `<div>
                  <span class="text-[10px] text-slate-500 block">Orquestación</span>
                  <span class="text-slate-300 font-mono text-[11px]">${file.orquestacion}</span>
                </div>`
              : ''
          }
          <div>
            <span class="text-[10px] text-slate-500 block">Evento de Traza</span>
            <span class="font-mono text-slate-300 text-[11px]">
              ${
                file.traza
                  ? `Evento seq #${file.traza.seq} en corrida ${file.traza.corrida}`
                  : 'Sin evento de traza registrado'
              }
            </span>
          </div>
          <div>
            <span class="text-[10px] text-slate-500 block">Modificado</span>
            <span class="font-mono text-slate-300 text-[11px]">${new Date(file.modificado).toLocaleString()}</span>
          </div>
        </div>

        <!-- ACCIÓN: IR AL TABLERO SI ESPERA APROBACIÓN -->
        ${
          file.estado === 'espera_aprobacion' || corridaObj?.accion?.tipo === 'ir_al_tablero'
            ? `
          <div class="pt-2">
            <button id="ar-btn-ir-tablero" type="button" class="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition cursor-pointer">
              <span>🎯</span>
              <span>Ir al Tablero · ${corridaObj?.accion?.etiqueta || 'Visto bueno'}</span>
            </button>
            <p class="text-[10px] text-slate-400 text-center mt-1.5">Abre el Tablero del proyecto para dar visto bueno a la corrida</p>
          </div>
        `
            : ''
        }

      </div>
    `;

    drawer.querySelector('#ar-detail-close')?.addEventListener('click', () => {
      this.closeDetailDrawer();
    });

    drawer.querySelector('#ar-btn-copy-path')?.addEventListener('click', () => {
      this.copyToClipboard(fullPath);
    });

    drawer.querySelector('#ar-btn-ir-tablero')?.addEventListener('click', () => {
      this.close();
      if (typeof this.onNavigateTablero === 'function') {
        this.onNavigateTablero(corridaObj?.accion);
      } else if (window.app?.openTableroOverlay) {
        window.app.openTableroOverlay();
      } else if (window.app?.officeBuilder?.openTableroOverlay) {
        window.app.officeBuilder.openTableroOverlay();
      }
    });
  }

  closeDetailDrawer() {
    this.selectedFile = null;
    const drawer = this.rootEl?.querySelector('#ar-detail-drawer');
    if (drawer) drawer.classList.add('hidden');
  }

  copyToClipboard(text) {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    const btnText = this.rootEl?.querySelector('#ar-copy-text');
    if (btnText) {
      const orig = btnText.textContent;
      btnText.textContent = '¡Copiado!';
      btnText.classList.add('text-emerald-400');
      setTimeout(() => {
        btnText.textContent = orig;
        btnText.classList.remove('text-emerald-400');
      }, 1600);
    }
  }

  formatDateTime(isoStr) {
    if (!isoStr) return '—';
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return isoStr;
      const hours = String(d.getHours()).padStart(2, '0');
      const mins = String(d.getMinutes()).padStart(2, '0');
      const day = d.getDate();
      const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      return `${day} ${months[d.getMonth()]} ${hours}:${mins}`;
    } catch (_e) {
      return isoStr;
    }
  }

  renderEmptyFallback() {
    const root = this.rootEl;
    if (!root) return;
    const tbody = root.querySelector('#ar-table-body');
    const emptyState = root.querySelector('#ar-empty-state');
    if (tbody) tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
  }
}
