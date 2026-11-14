import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  Search,
  PlusCircle,
  SlidersHorizontal,
  MoreHorizontal,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  TrendingDown,
  Check,
  Building2,
  Copy,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Bot,
  Info,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
  KPI,
} from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { getDepartmentDotColor } from '../lib/accents';
import { cn } from '../lib/utils';
import { AgenteSheet, AgenteDetalleItem, DepartamentoInfo } from '../components/dashboard/AgenteSheet';

export type { AgenteDetalleItem, DepartamentoInfo };

interface BloquesAgentes {
  departamento?: {
    id: string;
    nombre: string;
  };
  departamentos?: DepartamentoInfo[];
  agentes: AgenteDetalleItem[];
}

type SortColumn =
  | 'numero'
  | 'nombre'
  | 'modelo'
  | 'gasto_porcentaje'
  | 'tokens_mediana'
  | 'devoluciones'
  | 'fuentes'
  | 'topes'
  | 'ficha';

type SortDirection = 'asc' | 'desc';

const formatEntero = (val: number | null | undefined): string => {
  if (val === null || val === undefined) return '—';
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(val);
};

const formatDecimal = (val: number | null | undefined, dec = 1): string => {
  if (val === null || val === undefined) return '—';
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(val);
};

const formatUSD = (val: number | null | undefined): string => {
  if (val === null || val === undefined) return '—';
  const dec = val < 0.01 && val > 0 ? 4 : 2;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(val);
};

export const AgentesPage: React.FC = () => {
  const {
    alcance,
    repo,
    modo,
    departamento: selectedDept,
    agente: targetAgent,
    setDepartamento,
    setAgente,
  } = useDashboardStore();

  const [data, setData] = useState<SectionPayload<BloquesAgentes> | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState<AgenteDetalleItem | null>(null);

  // Barra de herramientas: Búsqueda y Filtros con borde punteado (patrón Users)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterModelos, setFilterModelos] = useState<string[]>([]);
  const [filterDeptos, setFilterDeptos] = useState<string[]>([]);
  const [filterEstados, setFilterEstados] = useState<string[]>([]);

  // Popovers de filtros y columnas
  const [openFilterModelos, setOpenFilterModelos] = useState(false);
  const [openFilterDeptos, setOpenFilterDeptos] = useState(false);
  const [openFilterEstados, setOpenFilterEstados] = useState(false);
  const [openViewColumns, setOpenViewColumns] = useState(false);
  const [activeRowMenu, setActiveRowMenu] = useState<string | null>(null);

  // Visibilidad de columnas
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    numero: true,
    agente: true,
    departamento: true,
    modelo: true,
    router: true,
    gasto_porcentaje: true,
    tokens_mediana: true,
    devoluciones: true,
    fuentes: true,
    topes: true,
    ficha: true,
  });

  // Ordenación y Paginación
  const [sortCol, setSortCol] = useState<SortColumn>('gasto_porcentaje');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [rowsPerPage, setRowsPerPage] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Carga de datos
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesAgentes>(alcance, 'agentes', repo).then((res) => {
      if (isMounted) {
        setData(res);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [alcance, repo]);

  const { agentes = [], departamentos = [] } = data?.bloques || {};

  // Auto-apertura de agente cuando viene por URL / store
  useEffect(() => {
    if (agentes.length > 0 && targetAgent) {
      const found = agentes.find(
        (a) => a.id === targetAgent || a.id.toLowerCase().includes(targetAgent.toLowerCase())
      );
      if (found) {
        setSelectedAgent(found);
      }
    }
  }, [agentes, targetAgent]);

  // Sincronización con departamento del store
  useEffect(() => {
    if (selectedDept) {
      setFilterDeptos([selectedDept]);
    } else {
      setFilterDeptos([]);
    }
  }, [selectedDept]);

  // Recálculo dinámico de los 5 KPIs
  const kpisCalculados: KPI[] = useMemo(() => {
    const totalVisible = agentes.length;
    const opusCount = agentes.filter((a) => a.modelo.toLowerCase().includes('opus')).length;
    const sonnetCount = agentes.filter((a) => a.modelo.toLowerCase().includes('sonnet')).length;

    const tokensTotal = agentes.reduce((acc, a) => acc + (a.gasto?.tokens || 0), 0);
    const tokensOpus = agentes
      .filter((a) => a.modelo.toLowerCase().includes('opus'))
      .reduce((acc, a) => acc + (a.gasto?.tokens || 0), 0);
    const gastoOpusPct = tokensTotal > 0 ? (tokensOpus / tokensTotal) * 100 : null;

    const bajaran = agentes.filter(
      (a) => a.modelo.toLowerCase() !== a.modelo_router.toLowerCase()
    );
    const routerCount = bajaran.length;
    const routerDetalle =
      bajaran.length > 0
        ? bajaran.slice(0, 3).map((a) => a.nombre).join(', ')
        : 'Sin agentes para optimizar';

    const conDevoluciones = agentes.filter(
      (a) => (a.calidad?.devoluciones ?? 0) > 0
    );
    conDevoluciones.sort((a, b) => (b.calidad?.devoluciones ?? 0) - (a.calidad?.devoluciones ?? 0));
    const masDevuelto = conDevoluciones[0];
    const masDevueltoVal = masDevuelto ? masDevuelto.calidad.devoluciones : 0;
    const masDevueltoEstado = (masDevueltoVal ?? 0) > 0 ? ('alerta' as const) : ('ok' as const);
    const masDevueltoDetalle = masDevuelto
      ? `${masDevuelto.nombre} (${masDevuelto.departamento?.nombre || ''})`
      : 'Nadie fue devuelto en las corridas';

    const aprobadas = agentes.filter((a) => a.ficha?.aprobacion === 'aprobada').length;
    const fichasEstado = aprobadas === totalVisible && totalVisible > 0 ? ('ok' as const) : ('alerta' as const);
    const fichasDetalle =
      aprobadas === totalVisible
        ? 'Todas las fichas aprobadas'
        : `${totalVisible - aprobadas} de ${totalVisible} sin aprobar o cambiadas`;

    if (!selectedDept && data?.kpis && data.kpis.length === 5) {
      return data.kpis;
    }

    return [
      {
        id: 'agentes',
        etiqueta: 'Agentes',
        valor: totalVisible,
        unidad: 'n',
        formato: 'entero',
        estado: 'neutro' as const,
        detalle: selectedDept
          ? `${opusCount} Opus / ${sonnetCount} Sonnet`
          : `En ${departamentos.filter((d) => d.agentes_total > 0).length} departamentos · ${opusCount} Opus / ${sonnetCount} Sonnet`,
      },
      {
        id: 'gasto-opus',
        etiqueta: 'Gasto en Opus',
        valor: gastoOpusPct !== null ? Number(gastoOpusPct.toFixed(1)) : null,
        unidad: '%',
        formato: 'porcentaje',
        estado: 'neutro' as const,
        detalle: tokensTotal > 0 ? 'De los tokens de todas las corridas' : 'Sin corridas todavía',
      },
      {
        id: 'router-bajaria',
        etiqueta: 'El router bajaría de modelo',
        valor: routerCount,
        unidad: 'n',
        formato: 'entero',
        estado: 'neutro' as const,
        detalle: routerDetalle,
      },
      {
        id: 'mas-devuelto',
        etiqueta: 'El que más devuelve',
        valor: tokensTotal > 0 ? masDevueltoVal : null,
        unidad: 'n',
        formato: 'entero',
        estado: tokensTotal > 0 ? masDevueltoEstado : ('neutro' as const),
        detalle: tokensTotal > 0 ? masDevueltoDetalle : 'Sin datos todavía',
      },
      {
        id: 'fichas-aprobadas',
        etiqueta: 'Fichas aprobadas',
        valor: aprobadas,
        unidad: 'n',
        formato: 'entero',
        estado: fichasEstado,
        detalle: fichasDetalle,
      },
    ];
  }, [agentes, selectedDept, data?.kpis, departamentos]);

  // Filtrado de agentes
  const filteredAgentes = useMemo(() => {
    return agentes.filter((ag) => {
      // Filtro modelo
      if (filterModelos.length > 0) {
        const matchesModel = filterModelos.some((m) =>
          ag.modelo.toLowerCase().includes(m.toLowerCase())
        );
        if (!matchesModel) return false;
      }

      // Filtro departamento
      if (filterDeptos.length > 0) {
        const agDeptId = ag.departamento?.id;
        const matchesDept = filterDeptos.some(
          (d) => agDeptId === d || ag.id.includes(d)
        );
        if (!matchesDept) return false;
      }

      // Filtro estado
      if (filterEstados.length > 0) {
        const routerDifiere = ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();
        const hasDevoluciones = (ag.calidad?.devoluciones ?? 0) > 0;
        const canEdit = ag.puede_editar === true;

        if (filterEstados.includes('router') && !routerDifiere) return false;
        if (filterEstados.includes('devoluciones') && !hasDevoluciones) return false;
        if (filterEstados.includes('puede_editar') && !canEdit) return false;
      }

      // Búsqueda textual
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = ag.nombre.toLowerCase().includes(q);
        const matchId = ag.id.toLowerCase().includes(q);
        const matchRole = ag.rol.toLowerCase().includes(q);
        if (!matchName && !matchId && !matchRole) return false;
      }

      return true;
    });
  }, [agentes, filterModelos, filterDeptos, filterEstados, searchQuery]);

  // Comparador de ordenación
  const compareAgentes = (a: AgenteDetalleItem, b: AgenteDetalleItem): number => {
    let diff = 0;
    switch (sortCol) {
      case 'numero':
        diff = (a.numero ?? 0) - (b.numero ?? 0);
        break;
      case 'nombre':
        diff = a.nombre.localeCompare(b.nombre, 'es');
        break;
      case 'modelo':
        diff = a.modelo.localeCompare(b.modelo, 'es');
        break;
      case 'gasto_porcentaje':
        diff = (a.gasto?.porcentaje ?? -1) - (b.gasto?.porcentaje ?? -1);
        break;
      case 'tokens_mediana':
        diff = (a.gasto?.tokens_mediana_corrida ?? -1) - (b.gasto?.tokens_mediana_corrida ?? -1);
        break;
      case 'devoluciones':
        diff = (a.calidad?.devoluciones ?? -1) - (b.calidad?.devoluciones ?? -1);
        break;
      case 'fuentes':
        diff = (a.calidad?.fuentes_falsas ?? -1) - (b.calidad?.fuentes_falsas ?? -1);
        break;
      case 'topes':
        diff = (a.topes?.uso_tope_paso ?? -1) - (b.topes?.uso_tope_paso ?? -1);
        break;
      case 'ficha':
        diff = (a.ficha?.uso_limite_sistema ?? -1) - (b.ficha?.uso_limite_sistema ?? -1);
        break;
      default:
        diff = 0;
    }
    return sortDir === 'asc' ? diff : -diff;
  };

  const handleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'nombre' || col === 'numero' ? 'asc' : 'desc');
    }
  };

  const getSortIcon = (col: SortColumn) => {
    if (sortCol !== col) {
      return <ArrowUpDown className="w-3 h-3 text-text-faint opacity-50 group-hover:opacity-100" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-action" />
    ) : (
      <ArrowDown className="w-3 h-3 text-action" />
    );
  };

  // Agrupación por departamento
  const sortedAgentes = useMemo(() => {
    return [...filteredAgentes].sort(compareAgentes);
  }, [filteredAgentes, sortCol, sortDir]);

  // Paginación
  const totalPages = Math.ceil(sortedAgentes.length / rowsPerPage) || 1;
  const paginatedAgentes = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sortedAgentes.slice(start, start + rowsPerPage);
  }, [sortedAgentes, currentPage, rowsPerPage]);

  const toggleFilter = (list: string[], setList: (l: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter((x) => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="h-96 bg-surface-2 rounded-xl"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="Error al cargar Agentes"
          mensaje="No se pudo obtener el catálogo de agentes para este alcance."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Encabezado con Botón de Acción Naranja (+ Probar Modelo E01) */}
      <SectionHeader
        routeId="agentes"
        numero={1}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={kpisCalculados}
        primaryAction={{
          label: 'Probar Modelo (E01)',
          onClick: () => {
            const agRouter = agentes.find(
              (a) => a.modelo.toLowerCase() !== a.modelo_router.toLowerCase()
            );
            if (agRouter) setSelectedAgent(agRouter);
          },
        }}
      />

      {/* 2. BARRA DE HERRAMIENTAS DE TABLA (Patrón de Users en Shadcn) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Izquierda: Buscador + Filtros con borde punteado */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Búsqueda */}
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
            <input
              type="text"
              placeholder="Search agents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-surface border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:border-action transition"
            />
          </div>

          {/* Filtro ⊕ Modelos (Borde punteado como ⊕ roles en Users) */}
          <div className="relative">
            <button
              onClick={() => setOpenFilterModelos(!openFilterModelos)}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-xs font-medium border border-dashed flex items-center gap-1.5 transition cursor-pointer select-none',
                filterModelos.length > 0
                  ? 'border-action bg-action/10 text-action font-semibold'
                  : 'border-border bg-surface text-text-muted hover:text-text hover:border-text-muted'
              )}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Modelos</span>
              {filterModelos.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-action text-action-t font-mono">
                  {filterModelos.length}
                </span>
              )}
            </button>

            {openFilterModelos && (
              <div className="absolute top-full left-0 mt-1.5 w-44 p-2 rounded-xl bg-surface border border-border shadow-2xl z-40 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                {['Opus', 'Sonnet'].map((mod) => (
                  <label
                    key={mod}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs hover:bg-surface-2 transition cursor-pointer text-text"
                  >
                    <input
                      type="checkbox"
                      checked={filterModelos.includes(mod)}
                      onChange={() => toggleFilter(filterModelos, setFilterModelos, mod)}
                      className="rounded border-border accent-action cursor-pointer"
                    />
                    <span className="flex-1">{mod}</span>
                    <span className="text-[10px] text-text-faint font-mono">
                      {agentes.filter((a) => a.modelo.toLowerCase().includes(mod.toLowerCase())).length}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Filtro ⊕ Departamentos */}
          <div className="relative">
            <button
              onClick={() => setOpenFilterDeptos(!openFilterDeptos)}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-xs font-medium border border-dashed flex items-center gap-1.5 transition cursor-pointer select-none',
                filterDeptos.length > 0
                  ? 'border-action bg-action/10 text-action font-semibold'
                  : 'border-border bg-surface text-text-muted hover:text-text hover:border-text-muted'
              )}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Departamentos</span>
              {filterDeptos.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-action text-action-t font-mono">
                  {filterDeptos.length}
                </span>
              )}
            </button>

            {openFilterDeptos && (
              <div className="absolute top-full left-0 mt-1.5 w-56 p-2 rounded-xl bg-surface border border-border shadow-2xl z-40 space-y-1 max-h-56 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                {departamentos.map((dept) => (
                  <label
                    key={dept.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs hover:bg-surface-2 transition cursor-pointer text-text"
                  >
                    <input
                      type="checkbox"
                      checked={filterDeptos.includes(dept.id)}
                      onChange={() => toggleFilter(filterDeptos, setFilterDeptos, dept.id)}
                      className="rounded border-border accent-action cursor-pointer"
                    />
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: getDepartmentDotColor(dept.id, modo) }}
                    />
                    <span className="flex-1 truncate">{dept.nombre}</span>
                    <span className="text-[10px] text-text-faint font-mono">
                      {dept.agentes_total}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Filtro ⊕ Estado */}
          <div className="relative">
            <button
              onClick={() => setOpenFilterEstados(!openFilterEstados)}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-xs font-medium border border-dashed flex items-center gap-1.5 transition cursor-pointer select-none',
                filterEstados.length > 0
                  ? 'border-action bg-action/10 text-action font-semibold'
                  : 'border-border bg-surface text-text-muted hover:text-text hover:border-text-muted'
              )}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Estado</span>
              {filterEstados.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-action text-action-t font-mono">
                  {filterEstados.length}
                </span>
              )}
            </button>

            {openFilterEstados && (
              <div className="absolute top-full left-0 mt-1.5 w-52 p-2 rounded-xl bg-surface border border-border shadow-2xl z-40 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                {[
                  { id: 'router', label: 'El router bajaría' },
                  { id: 'devoluciones', label: 'Con devoluciones' },
                  { id: 'puede_editar', label: 'Puede editar código' },
                ].map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs hover:bg-surface-2 transition cursor-pointer text-text"
                  >
                    <input
                      type="checkbox"
                      checked={filterEstados.includes(item.id)}
                      onChange={() => toggleFilter(filterEstados, setFilterEstados, item.id)}
                      className="rounded border-border accent-action cursor-pointer"
                    />
                    <span className="flex-1 truncate">{item.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Derecha: Botón ⊞ View (Selector de Columnas de la plantilla) */}
        <div className="relative">
          <button
            onClick={() => setOpenViewColumns(!openViewColumns)}
            className="px-3 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-2 text-text text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-text-muted" />
            <span>View</span>
          </button>

          {openViewColumns && (
            <div className="absolute top-full right-0 mt-1.5 w-48 p-2 rounded-xl bg-surface border border-border shadow-2xl z-40 space-y-1 animate-in fade-in zoom-in-95 duration-100">
              <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-text-faint px-2 py-1 border-b border-border">
                Toggle Columns
              </div>
              {Object.keys(visibleCols).map((k) => (
                <label
                  key={k}
                  className="flex items-center gap-2 px-2 py-1 rounded text-xs hover:bg-surface-2 transition cursor-pointer capitalize text-text"
                >
                  <input
                    type="checkbox"
                    checked={visibleCols[k]}
                    onChange={(e) =>
                      setVisibleCols({ ...visibleCols, [k]: e.target.checked })
                    }
                    className="rounded border-border accent-action cursor-pointer"
                  />
                  <span>{k.replace('_', ' ')}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. TABLA DE AGENTES ESTILO USERS */}
      {filteredAgentes.length === 0 ? (
        <EmptyState
          titulo="No se encontraron agentes"
          mensaje="Ningún agente coincide con los filtros aplicados o el término de búsqueda."
        />
      ) : (
        <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <caption className="sr-only">Tabla de agentes con métricas de optimización</caption>
              <thead className="bg-surface-2/60 text-text-muted border-b border-border text-[11px] font-mono uppercase tracking-wider select-none">
                <tr>
                  {visibleCols.numero && (
                    <th
                      scope="col"
                      onClick={() => handleSort('numero')}
                      className="px-3 py-3 font-semibold text-center w-12 sticky left-0 bg-surface-2/90 z-20 cursor-pointer group"
                    >
                      <div className="flex items-center justify-center gap-1">
                        <span>#</span>
                        {getSortIcon('numero')}
                      </div>
                    </th>
                  )}

                  {visibleCols.agente && (
                    <th
                      scope="col"
                      onClick={() => handleSort('nombre')}
                      className="px-4 py-3 font-semibold sticky left-12 bg-surface-2/90 z-20 cursor-pointer group min-w-[220px]"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>AGENTE</span>
                        {getSortIcon('nombre')}
                      </div>
                    </th>
                  )}

                  {visibleCols.departamento && !selectedDept && (
                    <th scope="col" className="px-4 py-3 font-semibold min-w-[140px]">
                      DEPARTAMENTO
                    </th>
                  )}

                  {visibleCols.modelo && (
                    <th
                      scope="col"
                      onClick={() => handleSort('modelo')}
                      className="px-4 py-3 font-semibold cursor-pointer group"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>MODELO</span>
                        {getSortIcon('modelo')}
                      </div>
                    </th>
                  )}

                  {visibleCols.router && (
                    <th scope="col" className="px-4 py-3 font-semibold min-w-[100px]">
                      ROUTER
                    </th>
                  )}

                  {visibleCols.gasto_porcentaje && (
                    <th
                      scope="col"
                      onClick={() => handleSort('gasto_porcentaje')}
                      className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px]"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span>% GASTO</span>
                        {getSortIcon('gasto_porcentaje')}
                      </div>
                    </th>
                  )}

                  {visibleCols.tokens_mediana && (
                    <th
                      scope="col"
                      onClick={() => handleSort('tokens_mediana')}
                      className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px]"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span>POR CORRIDA</span>
                        {getSortIcon('tokens_mediana')}
                      </div>
                    </th>
                  )}

                  {visibleCols.devoluciones && (
                    <th
                      scope="col"
                      onClick={() => handleSort('devoluciones')}
                      className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[110px]"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span>DEVOLUCIONES</span>
                        {getSortIcon('devoluciones')}
                      </div>
                    </th>
                  )}

                  {visibleCols.fuentes && (
                    <th
                      scope="col"
                      onClick={() => handleSort('fuentes')}
                      className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[100px]"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span>FUENTES</span>
                        {getSortIcon('fuentes')}
                      </div>
                    </th>
                  )}

                  {visibleCols.topes && (
                    <th
                      scope="col"
                      onClick={() => handleSort('topes')}
                      className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[120px]"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span>TOPES</span>
                        {getSortIcon('topes')}
                      </div>
                    </th>
                  )}

                  {visibleCols.ficha && (
                    <th
                      scope="col"
                      onClick={() => handleSort('ficha')}
                      className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px]"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span>FICHA</span>
                        {getSortIcon('ficha')}
                      </div>
                    </th>
                  )}

                  {/* Menú de acción ⋮ */}
                  <th scope="col" className="px-3 py-3 w-10 text-right"></th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {paginatedAgentes.map((ag) => {
                  const sinCorridas = (ag.gasto?.corridas ?? 0) === 0;
                  const routerDifiere =
                    ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();
                  const isProbado = ag.modelo_evidencia?.estado === 'probado';
                  const fuentesFalsas = ag.calidad?.fuentes_falsas ?? 0;
                  const fuentesCitadas = ag.calidad?.fuentes_citadas ?? 0;
                  const devoluciones = ag.calidad?.devoluciones ?? 0;
                  const deptColor = getDepartmentDotColor(ag.departamento?.id, modo);

                  return (
                    <tr
                      key={ag.id}
                      tabIndex={0}
                      role="button"
                      aria-label={`Ver expediente de ${ag.nombre}`}
                      onClick={() => setSelectedAgent(ag)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedAgent(ag);
                        }
                      }}
                      className="hover:bg-surface-2/60 focus:bg-surface-2 transition-colors cursor-pointer group text-text"
                    >
                      {/* 1. # */}
                      {visibleCols.numero && (
                        <td className="px-3 py-3 text-center font-mono text-text-faint text-xs sticky left-0 bg-surface group-hover:bg-surface-2/60 z-10">
                          {ag.numero}
                        </td>
                      )}

                      {/* 2. Agente (Nombre en negrita + rol/id en gris debajo, como en Users) */}
                      {visibleCols.agente && (
                        <td className="px-4 py-3 sticky left-12 bg-surface group-hover:bg-surface-2/60 z-10">
                          <div className="flex items-center gap-2.5">
                            {/* Avatar con anillo fino del color de su departamento */}
                            <div
                              className="w-8 h-8 rounded-full border flex items-center justify-center font-mono text-[10px] font-bold text-text shadow-2xs shrink-0"
                              style={{
                                borderColor: deptColor,
                                backgroundColor: `${deptColor}15`,
                              }}
                            >
                              {ag.nombre
                                .split(' ')
                                .map((n) => n[0])
                                .slice(0, 2)
                                .join('')}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-text text-xs truncate group-hover:text-action transition-colors">
                                {ag.nombre}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-text-muted">
                                <span>{ag.rol}</span>
                                <span>·</span>
                                <span className="font-mono text-text-faint">{ag.id}</span>
                                {ag.puede_editar !== null && (
                                  <>
                                    <span>·</span>
                                    <span className="text-[10px] px-1.5 py-0.2 rounded border border-border bg-surface-2 text-text-muted">
                                      {ag.puede_editar ? 'edita código' : 'solo lee'}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                      )}

                      {/* 3. Departamento (solo cuando se ven todos) */}
                      {visibleCols.departamento && !selectedDept && (
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: deptColor }}
                            />
                            <span className="text-xs text-text truncate max-w-[120px]">
                              {ag.departamento?.nombre || 'AI Engineering'}
                            </span>
                          </div>
                        </td>
                      )}

                      {/* 4. Modelo (Insignia con borde para categoría) */}
                      {visibleCols.modelo && (
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded border border-border text-[11px] font-medium text-text capitalize">
                              {ag.modelo}
                            </span>
                            <span
                              title={
                                isProbado
                                  ? `medido con ${ag.modelo_evidencia?.n_casos ?? '—'} casos, calidad Δ ${ag.modelo_evidencia?.calidad_delta ?? '—'}`
                                  : 'sin experimento que lo pruebe todavía'
                              }
                              className="text-[9px] px-1.5 py-0.2 rounded border border-border text-text-muted font-mono"
                            >
                              {isProbado ? 'probado' : 'por regla'}
                            </span>
                          </div>
                        </td>
                      )}

                      {/* 5. Router */}
                      {visibleCols.router && (
                        <td className="px-4 py-3 font-mono text-xs">
                          {routerDifiere ? (
                            <span className="text-state-alerta font-semibold flex items-center gap-1">
                              <span>→</span>
                              <span className="capitalize">{ag.modelo_router}</span>
                            </span>
                          ) : null}
                        </td>
                      )}

                      {/* 6. % del gasto (con el color de su departamento en la barra) */}
                      {visibleCols.gasto_porcentaje && (
                        <td className="px-4 py-3 text-right font-mono text-xs">
                          {sinCorridas || ag.gasto?.porcentaje === null ? (
                            <span title="sin datos todavía" className="text-text-faint">
                              —
                            </span>
                          ) : (
                            <div className="space-y-1">
                              <span className="font-bold text-text tabular-nums">
                                {formatDecimal(ag.gasto.porcentaje)} %
                              </span>
                              <div className="h-1 w-16 ml-auto bg-border rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.max(0, ag.gasto.porcentaje)
                                    )}%`,
                                    backgroundColor: deptColor,
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </td>
                      )}

                      {/* 7. Por corrida */}
                      {visibleCols.tokens_mediana && (
                        <td className="px-4 py-3 text-right font-mono text-xs">
                          {sinCorridas || ag.gasto?.tokens_mediana_corrida === null ? (
                            <span title="sin datos todavía" className="text-text-faint">
                              —
                            </span>
                          ) : (
                            <div
                              title={`mediana de ${ag.gasto.corridas} corridas; en dólares equivalentes de API`}
                            >
                              <div className="text-text font-medium tabular-nums">
                                {formatEntero(ag.gasto.tokens_mediana_corrida)}
                              </div>
                              <div className="text-[10px] text-text-muted">
                                ≈ {formatUSD(ag.gasto.usd_mediana_corrida)}
                              </div>
                            </div>
                          )}
                        </td>
                      )}

                      {/* 8. Devoluciones */}
                      {visibleCols.devoluciones && (
                        <td className="px-4 py-3 text-right font-mono text-xs">
                          {sinCorridas || ag.calidad?.devoluciones === null ? (
                            <span title="sin datos todavía" className="text-text-faint">
                              —
                            </span>
                          ) : (
                            <span
                              title={`tasa: ${formatDecimal(ag.calidad.tasa_devolucion, 2)} por corrida`}
                              className={cn(
                                'tabular-nums font-semibold',
                                devoluciones > 0 ? 'text-state-alerta' : 'text-text'
                              )}
                            >
                              {devoluciones}
                            </span>
                          )}
                        </td>
                      )}

                      {/* 9. Fuentes */}
                      {visibleCols.fuentes && (
                        <td className="px-4 py-3 text-right font-mono text-xs">
                          {sinCorridas || ag.calidad?.fuentes_citadas === null ? (
                            <span title="sin datos todavía" className="text-text-faint">
                              —
                            </span>
                          ) : (
                            <span
                              title={`calidad de fuentes: ${fuentesFalsas} falsas de ${fuentesCitadas} citadas`}
                              className="tabular-nums"
                            >
                              <span
                                className={cn(
                                  fuentesFalsas > 0 ? 'text-state-error font-bold' : 'text-text'
                                )}
                              >
                                {fuentesFalsas}
                              </span>
                              <span className="text-text-muted"> / </span>
                              <span className="text-text">{fuentesCitadas}</span>
                            </span>
                          )}
                        </td>
                      )}

                      {/* 10. Topes */}
                      {visibleCols.topes && (
                        <td className="px-4 py-3 text-right">
                          {sinCorridas || ag.topes?.uso_tope_paso === null ? (
                            <span
                              title="sin datos todavía"
                              className="font-mono text-xs text-text-faint"
                            >
                              —
                            </span>
                          ) : (
                            <div
                              title={`${formatEntero(ag.topes.tokens_max_paso)} de 120.000 tokens · ${ag.topes.turnos_max} de 30 turnos`}
                              className="w-16 ml-auto space-y-1"
                            >
                              <div className="h-1 w-full bg-border rounded-full overflow-hidden">
                                <div
                                  className={cn(
                                    'h-full rounded-full',
                                    (ag.topes.uso_tope_paso ?? 0) >= 1
                                      ? 'bg-state-error'
                                      : (ag.topes.uso_tope_paso ?? 0) >= 0.8
                                      ? 'bg-state-alerta'
                                      : 'bg-chart-1'
                                  )}
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      (ag.topes.uso_tope_paso ?? 0) * 100
                                    )}%`,
                                  }}
                                />
                              </div>
                              <div className="h-1 w-full bg-border rounded-full overflow-hidden">
                                <div
                                  className={cn(
                                    'h-full rounded-full',
                                    (ag.topes.uso_turnos ?? 0) >= 1
                                      ? 'bg-state-error'
                                      : (ag.topes.uso_turnos ?? 0) >= 0.8
                                      ? 'bg-state-alerta'
                                      : 'bg-chart-1'
                                  )}
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      (ag.topes.uso_turnos ?? 0) * 100
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </td>
                      )}

                      {/* 11. Ficha (Insignia rellena para estado) */}
                      {visibleCols.ficha && (
                        <td className="px-4 py-3 text-right">
                          <div
                            title={`${formatEntero(ag.ficha?.caracteres)} de 24.000 caracteres`}
                            className="space-y-1"
                          >
                            <div className="flex items-center justify-end gap-1.5 font-mono text-[11px]">
                              <span className="text-text font-medium">
                                v{ag.ficha.version}
                              </span>
                              <span
                                className={cn(
                                  'text-[9px] px-1.5 py-0.2 rounded-full font-semibold',
                                  ag.ficha.aprobacion === 'aprobada'
                                    ? 'bg-state-ok text-white'
                                    : 'border border-border text-text-muted'
                                )}
                              >
                                {ag.ficha.aprobacion === 'aprobada' ? 'ok' : 'draft'}
                              </span>
                            </div>
                            <div className="h-1 w-16 ml-auto bg-border rounded-full overflow-hidden">
                              <div
                                className={cn(
                                  'h-full rounded-full',
                                  ag.ficha.uso_limite_sistema >= 1
                                    ? 'bg-state-error'
                                    : ag.ficha.uso_limite_sistema >= 0.8
                                    ? 'bg-state-alerta'
                                    : 'bg-chart-1'
                                )}
                                style={{
                                  width: `${Math.min(
                                    100,
                                    (ag.ficha.uso_limite_sistema ?? 0) * 100
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                      )}

                      {/* Menú Acción ⋮ */}
                      <td className="px-3 py-3 text-right relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveRowMenu(activeRowMenu === ag.id ? null : ag.id);
                          }}
                          className="p-1 rounded text-text-faint hover:text-text hover:bg-surface-2 transition cursor-pointer"
                          aria-label="Acciones del agente"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {activeRowMenu === ag.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-2 top-full mt-1 w-44 rounded-xl bg-surface border border-border shadow-2xl p-1.5 z-40 space-y-1 text-left text-xs animate-in fade-in zoom-in-95 duration-100"
                          >
                            <button
                              onClick={() => {
                                setSelectedAgent(ag);
                                setActiveRowMenu(null);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-surface-2 text-text transition cursor-pointer flex items-center gap-2"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-text-muted" />
                              <span>Ver expediente</span>
                            </button>
                            <button
                              onClick={() => {
                                navigator.clipboard?.writeText(
                                  `${window.location.origin}/?route=agentes&agente=${ag.id}`
                                );
                                setActiveRowMenu(null);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-surface-2 text-text transition cursor-pointer flex items-center gap-2"
                            >
                              <Copy className="w-3.5 h-3.5 text-text-muted" />
                              <span>Copiar enlace</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 4. PIE DE TABLA (Patrón de Users en Shadcn) */}
          <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted font-mono">
            <div>
              <span>0 de {sortedAgentes.length} filas seleccionadas.</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span>Filas por página</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-surface border border-border rounded px-1.5 py-1 text-xs text-text focus:outline-hidden"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <span>
                Página {currentPage} de {totalPages}
              </span>

              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded border border-border hover:bg-surface-2 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer text-text"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1 rounded border border-border hover:bg-surface-2 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer text-text"
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. HOJA LATERAL DEL AGENTE */}
      <AgenteSheet
        agente={selectedAgent}
        modo={modo}
        onClose={() => {
          setSelectedAgent(null);
          setAgente(null);
        }}
      />
    </div>
  );
};
