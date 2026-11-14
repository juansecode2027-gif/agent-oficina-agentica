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

  // Barra de herramientas: Búsqueda y Filtros de una sola fila
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterModelos, setFilterModelos] = useState<string[]>([]);
  const [filterConDevoluciones, setFilterConDevoluciones] = useState<boolean>(false);
  const [filterRouterBaja, setFilterRouterBaja] = useState<boolean>(false);

  // Popovers
  const [openFilterModelos, setOpenFilterModelos] = useState(false);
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

  // Agentes pertenecientes al alcance / departamento seleccionado
  const agentesVisibles = useMemo(() => {
    if (!selectedDept) return agentes;
    return agentes.filter(
      (a) => a.departamento?.id === selectedDept || a.id.includes(selectedDept)
    );
  }, [agentes, selectedDept]);

  // Recálculo dinámico de los 3 KPIs de decisión
  const kpisCalculados: KPI[] = useMemo(() => {
    // 1. Corrida típica: suma de tokens_mediana_corrida y usd_mediana_corrida
    const agentesConMediana = agentesVisibles.filter(
      (a) =>
        a.gasto?.tokens_mediana_corrida !== null &&
        a.gasto?.tokens_mediana_corrida !== undefined
    );
    const hayMediana = agentesConMediana.length > 0;
    const sumaTokensMediana = hayMediana
      ? agentesConMediana.reduce(
          (acc, a) => acc + (a.gasto?.tokens_mediana_corrida || 0),
          0
        )
      : null;
    const sumaUsdMediana = hayMediana
      ? agentesConMediana.reduce(
          (acc, a) => acc + (a.gasto?.usd_mediana_corrida || 0),
          0
        )
      : null;

    const kpiCorridaTipica: KPI = {
      id: 'corrida-tipica',
      etiqueta: 'Corrida típica',
      valor: sumaTokensMediana,
      unidad: 'tokens',
      formato: 'entero',
      estado: 'neutro',
      detalle: hayMediana
        ? `≈ ${formatUSD(sumaUsdMediana)} en equivalente de API`
        : 'Aparece con la primera corrida real',
      ...({
        subdetalle: 'Suma de lo que gasta cada agente en una corrida típica',
        tooltip:
          'Es una aproximación: suma la mediana de cada agente, no la mediana de las corridas completas.',
      } as any),
    };

    // 2. El que más devuelve
    const conDevoluciones = agentesVisibles.filter(
      (a) => (a.calidad?.devoluciones ?? 0) > 0
    );
    conDevoluciones.sort(
      (a, b) => (b.calidad?.devoluciones ?? 0) - (a.calidad?.devoluciones ?? 0)
    );
    const masDevuelto = conDevoluciones[0];
    const masDevueltoVal = masDevuelto ? masDevuelto.calidad.devoluciones : 0;
    const tokensTotal = agentesVisibles.reduce(
      (acc, a) => acc + (a.gasto?.tokens || 0),
      0
    );
    const masDevueltoEstado =
      tokensTotal > 0 && (masDevueltoVal ?? 0) > 0
        ? ('alerta' as const)
        : ('ok' as const);
    const masDevueltoDetalle = masDevuelto
      ? `${masDevuelto.nombre} (${masDevuelto.departamento?.nombre || ''})`
      : 'Nadie fue devuelto en las corridas';

    const kpiMasDevuelto: KPI = {
      id: 'mas-devuelto',
      etiqueta: 'El que más devuelve',
      valor: tokensTotal > 0 ? masDevueltoVal : null,
      unidad: 'n',
      formato: 'entero',
      estado: tokensTotal > 0 ? masDevueltoEstado : 'neutro',
      detalle: tokensTotal > 0 ? masDevueltoDetalle : 'Sin datos todavía',
    };

    // 3. El router bajaría de modelo
    const bajaran = agentesVisibles.filter(
      (a) => a.modelo.toLowerCase() !== a.modelo_router.toLowerCase()
    );
    const routerCount = bajaran.length;
    const routerDetalle =
      bajaran.length > 0
        ? bajaran
            .slice(0, 3)
            .map((a) => a.nombre)
            .join(', ')
        : 'Sin agentes para optimizar';

    const kpiRouterBajaria: KPI = {
      id: 'router-bajaria',
      etiqueta: 'El router bajaría de modelo',
      valor: routerCount,
      unidad: 'n',
      formato: 'entero',
      estado: routerCount > 0 ? 'alerta' : 'ok',
      detalle: routerDetalle,
    };

    return [kpiCorridaTipica, kpiMasDevuelto, kpiRouterBajaria];
  }, [agentesVisibles]);

  // Distribución de tokens Opus / Sonnet (se recalcula con agentesVisibles)
  const distribucionModelos = useMemo(() => {
    const tokensTotal = agentesVisibles.reduce(
      (acc, a) => acc + (a.gasto?.tokens || 0),
      0
    );
    if (tokensTotal <= 0) return null;

    const tokensOpus = agentesVisibles
      .filter((a) => a.modelo.toLowerCase().includes('opus'))
      .reduce((acc, a) => acc + (a.gasto?.tokens || 0), 0);
    const tokensSonnet = agentesVisibles
      .filter((a) => a.modelo.toLowerCase().includes('sonnet'))
      .reduce((acc, a) => acc + (a.gasto?.tokens || 0), 0);

    const pctOpus = (tokensOpus / tokensTotal) * 100;
    const pctSonnet = (tokensSonnet / tokensTotal) * 100;

    return {
      tokensTotal,
      pctOpus,
      pctSonnet,
    };
  }, [agentesVisibles]);

  // Conteos para los botones de filtro basados en agentesVisibles
  const opusCount = useMemo(
    () => agentesVisibles.filter((a) => a.modelo.toLowerCase().includes('opus')).length,
    [agentesVisibles]
  );
  const sonnetCount = useMemo(
    () => agentesVisibles.filter((a) => a.modelo.toLowerCase().includes('sonnet')).length,
    [agentesVisibles]
  );
  const conDevolucionesCount = useMemo(
    () => agentesVisibles.filter((a) => (a.calidad?.devoluciones ?? 0) > 0).length,
    [agentesVisibles]
  );
  const routerBajaCount = useMemo(
    () =>
      agentesVisibles.filter(
        (a) => a.modelo.toLowerCase() !== a.modelo_router.toLowerCase()
      ).length,
    [agentesVisibles]
  );

  // Filtrado de agentes
  const filteredAgentes = useMemo(() => {
    return agentesVisibles.filter((ag) => {
      // Filtro modelo
      if (filterModelos.length > 0) {
        const matchesModel = filterModelos.some((m) =>
          ag.modelo.toLowerCase().includes(m.toLowerCase())
        );
        if (!matchesModel) return false;
      }

      // Filtro con devoluciones
      if (filterConDevoluciones && (ag.calidad?.devoluciones ?? 0) <= 0) {
        return false;
      }

      // Filtro router bajaría
      if (
        filterRouterBaja &&
        ag.modelo.toLowerCase() === ag.modelo_router.toLowerCase()
      ) {
        return false;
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
  }, [agentesVisibles, filterModelos, filterConDevoluciones, filterRouterBaja, searchQuery]);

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
      {/* 1. Encabezado con 3 Tarjetas de Decisión y Barra de Modelos */}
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
            const agRouter = agentesVisibles.find(
              (a) => a.modelo.toLowerCase() !== a.modelo_router.toLowerCase()
            );
            if (agRouter) setSelectedAgent(agRouter);
          },
        }}
      >
        {/* Línea pequeña y barra fina Opus / Sonnet bajo las tres tarjetas */}
        {distribucionModelos && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs text-text-muted mt-2 shadow-2xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-text">Distribución de tokens:</span>
              <span className="font-mono text-xs">
                Opus {distribucionModelos.pctOpus.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} % · Sonnet {distribucionModelos.pctSonnet.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} % de los tokens
              </span>
            </div>
            <div className="w-full sm:w-64 h-2 rounded-full overflow-hidden flex bg-surface-2 shrink-0">
              <div
                className="h-full bg-chart-1 transition-all duration-300"
                style={{ width: `${distribucionModelos.pctOpus}%` }}
                title={`Opus: ${distribucionModelos.pctOpus.toFixed(1)}%`}
              />
              <div
                className="h-full bg-chart-3 transition-all duration-300"
                style={{ width: `${distribucionModelos.pctSonnet}%` }}
                title={`Sonnet: ${distribucionModelos.pctSonnet.toFixed(1)}%`}
              />
            </div>
          </div>
        )}
      </SectionHeader>

      {/* 2. PANEL DE DEPARTAMENTOS MÁS LIMPIO (2 líneas por botón) */}
      {departamentos.length > 0 && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-7 gap-2.5">
            {/* Botón "Todos los departamentos" */}
            <button
              onClick={() => {
                setDepartamento(null);
              }}
              title="Todos los departamentos — Vista general de la oficina"
              className={cn(
                'p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between shadow-2xs',
                selectedDept === null
                  ? 'border-action bg-action/10 text-action font-semibold'
                  : 'bg-surface hover:bg-surface-2 text-text border-border'
              )}
            >
              <div className="text-xs font-bold leading-tight">
                Todos los departamentos
              </div>
              <div className="text-[11px] text-text-muted mt-1 font-mono leading-tight">
                {agentes.length} agentes · 100 % del gasto
              </div>
            </button>

            {/* Departamentos activos con agentes */}
            {departamentos
              .filter((d) => d.estado !== 'sin-agentes' && d.agentes_total > 0)
              .map((dept) => {
                const isSelected = selectedDept === dept.id;
                const dotColor = getDepartmentDotColor(dept.id, modo);
                const pctGasto =
                  dept.gasto_porcentaje !== null && dept.gasto_porcentaje !== undefined
                    ? `${Math.round(dept.gasto_porcentaje)} % del gasto`
                    : 'sin datos medidos';

                return (
                  <button
                    key={dept.id}
                    onClick={() => {
                      if (selectedDept === dept.id) {
                        setDepartamento(null);
                      } else {
                        setDepartamento(dept.id);
                      }
                    }}
                    title={`${dept.nombre} — ${dept.opus ?? 0} Opus / ${dept.sonnet ?? 0} Sonnet`}
                    className={cn(
                      'p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between shadow-2xs',
                      isSelected
                        ? 'border-action bg-action/10 text-action font-semibold'
                        : 'bg-surface hover:bg-surface-2 text-text border-border'
                    )}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span className="text-xs font-bold leading-tight">
                        {dept.nombre}
                      </span>
                    </div>

                    <div className="text-[11px] mt-1 font-mono text-text-muted leading-tight">
                      {dept.agentes_total} agentes · {pctGasto}
                    </div>
                  </button>
                );
              })}
          </div>

          {/* Línea pequeña en gris de departamentos sin agentes */}
          {(() => {
            const sinAgentes = departamentos.filter(
              (d) => d.estado === 'sin-agentes' || d.agentes_total === 0
            );
            if (sinAgentes.length === 0) return null;
            return (
              <p className="text-xs text-text-faint font-normal pt-0.5">
                {sinAgentes.length} {sinAgentes.length === 1 ? 'departamento' : 'departamentos'} sin agentes todavía: {sinAgentes.map((d) => d.nombre).join(', ')}
              </p>
            );
          })()}
        </div>
      )}

      {/* 3. BARRA DE FILTROS EN UNA SOLA FILA */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Izquierda: Buscador + Filtro ⊕ Modelo + Con devoluciones + Router bajaría */}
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

          {/* Filtro ⊕ Modelo */}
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
              <span>Modelo</span>
              {filterModelos.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-action text-action-t font-mono">
                  {filterModelos.length}
                </span>
              )}
            </button>

            {openFilterModelos && (
              <div className="absolute top-full left-0 mt-1.5 w-44 p-2 rounded-xl bg-surface border border-border shadow-2xl z-40 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                {[
                  { id: 'Opus', label: 'Opus', count: opusCount },
                  { id: 'Sonnet', label: 'Sonnet', count: sonnetCount },
                ].map((mod) => (
                  <label
                    key={mod.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs hover:bg-surface-2 transition cursor-pointer text-text"
                  >
                    <input
                      type="checkbox"
                      checked={filterModelos.includes(mod.id)}
                      onChange={() => toggleFilter(filterModelos, setFilterModelos, mod.id)}
                      className="rounded border-border accent-action cursor-pointer"
                    />
                    <span className="flex-1">{mod.label}</span>
                    <span className="text-[10px] text-text-faint font-mono">
                      {mod.count}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Filtro: Con devoluciones (N) */}
          <button
            onClick={() => setFilterConDevoluciones(!filterConDevoluciones)}
            className={cn(
              'px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer select-none flex items-center gap-1',
              filterConDevoluciones
                ? 'border-action bg-action/10 text-action font-semibold'
                : 'border-border bg-surface text-text-muted hover:text-text hover:border-text-muted'
            )}
          >
            <span>Con devoluciones</span>
            <span className="font-mono text-[10px]">({conDevolucionesCount})</span>
          </button>

          {/* Filtro: El router bajaría (N) */}
          <button
            onClick={() => setFilterRouterBaja(!filterRouterBaja)}
            className={cn(
              'px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer select-none flex items-center gap-1',
              filterRouterBaja
                ? 'border-action bg-action/10 text-action font-semibold'
                : 'border-border bg-surface text-text-muted hover:text-text hover:border-text-muted'
            )}
          >
            <span>El router bajaría</span>
            <span className="font-mono text-[10px]">({routerBajaCount})</span>
          </button>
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
