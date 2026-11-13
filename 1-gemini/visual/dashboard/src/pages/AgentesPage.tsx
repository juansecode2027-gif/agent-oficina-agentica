import React, { useEffect, useState, useMemo } from 'react';
import {
  Users,
  Bot,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Cpu,
  Search,
  Filter,
  Layers,
  LayoutGrid,
  Table as TableIcon,
  TrendingDown,
  Check,
  Shield,
  Clock,
  ArrowRight,
  FileText,
  Building2,
  HelpCircle,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
} from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { SectionPillsNav } from '../components/common/SectionPillsNav';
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

type FilterType = 'todos' | 'opus' | 'sonnet' | 'router' | 'devoluciones' | 'puede_editar';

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
    setActiveRoute,
    modo,
    departamento: selectedDept,
    agente: targetAgent,
    setDepartamento,
    setAgente,
  } = useDashboardStore();

  const [data, setData] = useState<SectionPayload<BloquesAgentes> | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState<AgenteDetalleItem | null>(null);

  // Filtros y ordenación
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('todos');
  const [sortCol, setSortCol] = useState<SortColumn>('gasto_porcentaje');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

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

  // Agentes filtrados por departamento activo
  const scopedAgentes = useMemo(() => {
    if (!selectedDept) return agentes;
    return agentes.filter((ag) => ag.departamento?.id === selectedDept || ag.id.includes(selectedDept));
  }, [agentes, selectedDept]);

  // Recálculo dinámico de los 5 KPIs según departamento activo
  const kpisCalculados = useMemo(() => {
    const totalVisible = scopedAgentes.length;
    const opusCount = scopedAgentes.filter((a) => a.modelo.toLowerCase().includes('opus')).length;
    const sonnetCount = scopedAgentes.filter((a) => a.modelo.toLowerCase().includes('sonnet')).length;

    // Gasto en Opus (% de tokens)
    const tokensTotal = scopedAgentes.reduce((acc, a) => acc + (a.gasto?.tokens || 0), 0);
    const tokensOpus = scopedAgentes
      .filter((a) => a.modelo.toLowerCase().includes('opus'))
      .reduce((acc, a) => acc + (a.gasto?.tokens || 0), 0);
    const gastoOpusPct = tokensTotal > 0 ? (tokensOpus / tokensTotal) * 100 : null;

    // Router bajaría
    const bajaran = scopedAgentes.filter(
      (a) => a.modelo.toLowerCase() !== a.modelo_router.toLowerCase()
    );
    const routerCount = bajaran.length;
    const routerDetalle =
      bajaran.length > 0
        ? bajaran.slice(0, 3).map((a) => a.nombre).join(', ')
        : 'Sin agentes para optimizar';

    // Más devuelto
    const conDevoluciones = scopedAgentes.filter(
      (a) => (a.calidad?.devoluciones ?? 0) > 0
    );
    conDevoluciones.sort((a, b) => (b.calidad?.devoluciones ?? 0) - (a.calidad?.devoluciones ?? 0));
    const masDevuelto = conDevoluciones[0];
    const masDevueltoVal = masDevuelto ? masDevuelto.calidad.devoluciones : 0;
    const masDevueltoEstado = (masDevueltoVal ?? 0) > 0 ? ('alerta' as const) : ('ok' as const);
    const masDevueltoDetalle = masDevuelto
      ? `${masDevuelto.nombre} (${masDevuelto.departamento?.nombre || ''})`
      : 'Nadie fue devuelto en las corridas';

    // Fichas aprobadas
    const aprobadas = scopedAgentes.filter((a) => a.ficha?.aprobacion === 'aprobada').length;
    const fichasEstado = aprobadas === totalVisible && totalVisible > 0 ? ('ok' as const) : ('alerta' as const);
    const fichasDetalle =
      aprobadas === totalVisible
        ? 'Todas las fichas aprobadas'
        : `${totalVisible - aprobadas} de ${totalVisible} sin aprobar o cambiadas`;

    // Si no hay departamento seleccionado y data.kpis trae valores, respetamos el orden del contrato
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
        detalle: tokensTotal > 0 ? 'De los tokens del equipo activo' : 'Sin corridas medidas todavía',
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
  }, [scopedAgentes, selectedDept, data?.kpis, departamentos]);

  // Conteo de filtros recalculados sobre el alcance activo
  const filterCounts = useMemo(() => {
    return {
      todos: scopedAgentes.length,
      opus: scopedAgentes.filter((a) => a.modelo.toLowerCase().includes('opus')).length,
      sonnet: scopedAgentes.filter((a) => a.modelo.toLowerCase().includes('sonnet')).length,
      router: scopedAgentes.filter((a) => a.modelo.toLowerCase() !== a.modelo_router.toLowerCase()).length,
      devoluciones: scopedAgentes.filter((a) => (a.calidad?.devoluciones ?? 0) > 0).length,
      puede_editar: scopedAgentes.filter((a) => a.puede_editar === true).length,
    };
  }, [scopedAgentes]);

  // Aplicación de filtro secundario y búsqueda
  const filteredAgentes = useMemo(() => {
    return scopedAgentes.filter((ag) => {
      const isOpus = ag.modelo.toLowerCase().includes('opus');
      const isSonnet = ag.modelo.toLowerCase().includes('sonnet');
      const routerDifiere = ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();
      const hasDevoluciones = (ag.calidad?.devoluciones ?? 0) > 0;
      const canEdit = ag.puede_editar === true;

      if (activeFilter === 'opus' && !isOpus) return false;
      if (activeFilter === 'sonnet' && !isSonnet) return false;
      if (activeFilter === 'router' && !routerDifiere) return false;
      if (activeFilter === 'devoluciones' && !hasDevoluciones) return false;
      if (activeFilter === 'puede_editar' && !canEdit) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = ag.nombre.toLowerCase().includes(q);
        const matchId = ag.id.toLowerCase().includes(q);
        const matchRole = ag.rol.toLowerCase().includes(q);
        if (!matchName && !matchId && !matchRole) return false;
      }

      return true;
    });
  }, [scopedAgentes, activeFilter, searchQuery]);

  // Ordenación: función comparadora para columnas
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

  // Manejador de ordenación en encabezados
  const handleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      // Por defecto descendente en números, ascendente en nombres
      setSortDir(col === 'nombre' || col === 'numero' ? 'asc' : 'desc');
    }
  };

  // Agrupación por departamento: mantiene el orden dentro de cada grupo
  const gruposPorDepartamento = useMemo(() => {
    if (selectedDept) {
      const dept = departamentos.find((d) => d.id === selectedDept) || {
        id: selectedDept,
        nombre: selectedDept,
        activo: true,
        agentes_total: filteredAgentes.length,
        opus: 0,
        sonnet: 0,
        haiku: 0,
        fichas_aprobadas: 0,
        gasto_porcentaje: null,
        estado: 'con-agentes' as const,
        ruta: { route: 'agentes', departamento: selectedDept },
      };
      const sorted = [...filteredAgentes].sort(compareAgentes);
      return [{ dept, agentes: sorted }];
    }

    // "Todos los departamentos": agrupamos por cada departamento definido
    const grupos: { dept: DepartamentoInfo; agentes: AgenteDetalleItem[] }[] = [];

    // Departamentos existentes en la lista
    departamentos.forEach((dept) => {
      const deptoAgentes = filteredAgentes
        .filter((a) => a.departamento?.id === dept.id || a.id.includes(dept.id))
        .sort(compareAgentes);

      if (deptoAgentes.length > 0 || dept.agentes_total > 0) {
        grupos.push({ dept, agentes: deptoAgentes });
      }
    });

    // Agentes sin departamento conocido
    const sinDept = filteredAgentes
      .filter((a) => !departamentos.some((d) => d.id === a.departamento?.id || a.id.includes(d.id)))
      .sort(compareAgentes);

    if (sinDept.length > 0) {
      grupos.push({
        dept: {
          id: 'otros',
          nombre: 'Otros agentes',
          activo: true,
          agentes_total: sinDept.length,
          opus: 0,
          sonnet: 0,
          haiku: 0,
          fichas_aprobadas: 0,
          gasto_porcentaje: null,
          estado: 'con-agentes',
          ruta: { route: 'agentes' },
        },
        agentes: sinDept,
      });
    }

    return grupos;
  }, [filteredAgentes, departamentos, selectedDept, sortCol, sortDir]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="h-64 bg-surface-2 rounded-xl"></div>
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

  const currentDeptInfo = departamentos.find((d) => d.id === selectedDept);

  const getSortIcon = (col: SortColumn) => {
    if (sortCol !== col) {
      return <ArrowUpDown className="w-3 h-3 text-text-faint opacity-50 group-hover:opacity-100" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-sel" />
    ) : (
      <ArrowDown className="w-3 h-3 text-sel" />
    );
  };

  const getAriaSort = (col: SortColumn): 'ascending' | 'descending' | 'none' => {
    if (sortCol !== col) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  const getBarColorClass = (ratio: number | null | undefined) => {
    if (ratio === null || ratio === undefined) return 'bg-border';
    if (ratio >= 1.0) return 'bg-red-500';
    if (ratio >= 0.8) return 'bg-amber-500';
    return 'bg-text-muted';
  };

  return (
    <div className="space-y-6">
      {/* 1. Barra de Navegación hacia Inicio y Selector Activo */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveRoute('inicio')}
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Volver a Inicio</span>
        </button>

        <div className="flex items-center gap-2">
          {selectedDept && (
            <button
              onClick={() => setDepartamento(null)}
              className="text-xs text-text-muted hover:text-text flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-2 border border-border transition cursor-pointer"
            >
              <span>Ver todos los departamentos</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-surface-2 border border-border">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: getDepartmentDotColor(selectedDept, modo),
              }}
            />
            <span className="text-xs font-mono font-medium text-text">
              {selectedDept ? currentDeptInfo?.nombre || selectedDept : 'Todos los departamentos'} ·{' '}
              {scopedAgentes.length} Agentes
            </span>
          </div>
        </div>
      </div>

      {/* 2. Encabezado Oficial y Aviso de Ejemplo (kpis vacíos para dibujarlos con estructura uniforme abajo) */}
      <SectionHeader
        routeId="agentes"
        numero={1}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={[]}
      />

      {/* 3. CINCO TARJETAS DE INDICADORES (Estructura idéntica, sobria y plana) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
        {kpisCalculados.map((kpi) => {
          const isNull = kpi.valor === null || kpi.valor === undefined;
          const displayVal = formatValue(kpi.valor, kpi.unidad as any, kpi.formato as any);
          const isAlerta = kpi.estado === 'alerta';
          const isOk = kpi.estado === 'ok';

          return (
            <div
              key={kpi.id}
              className="p-3.5 rounded-xl border border-border bg-surface flex flex-col justify-between shadow-2xs"
            >
              <div>
                <span className="text-xs text-text-muted font-medium line-clamp-1">
                  {kpi.etiqueta}
                </span>
                <div className="mt-2">
                  <span
                    className={cn(
                      'font-mono font-bold tracking-tight',
                      isNull
                        ? 'text-sm text-text-faint italic'
                        : 'text-2xl sm:text-3xl text-text'
                    )}
                  >
                    {isNull ? 'sin datos todavía' : displayVal}
                  </span>
                </div>
              </div>

              {kpi.detalle && (
                <div className="mt-3 pt-2 border-t border-border flex items-center gap-1.5 text-[11px] line-clamp-1">
                  {isAlerta ? (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                  ) : isOk ? (
                    <Check className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                  ) : null}
                  <span
                    className={cn(
                      'truncate font-mono',
                      isAlerta ? 'text-amber-500 font-semibold' : 'text-text-muted'
                    )}
                  >
                    {kpi.detalle}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 4. Pastillas de Secciones */}
      <SectionPillsNav />

      {/* 5. PANEL DE DEPARTAMENTOS (§11 y §12: muestra gasto_porcentaje cuando no es nulo) */}
      {departamentos.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-text-muted font-mono">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-text">
              <Building2 className="w-3.5 h-3.5 text-text-muted" />
              Departamentos de la Torre
            </span>
            <span>Selecciona un departamento para auditar su equipo</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
            {/* Botón "Todos los departamentos" */}
            <button
              onClick={() => setDepartamento(null)}
              className={cn(
                'p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between shadow-2xs',
                selectedDept === null
                  ? 'bg-sel text-sel-t font-semibold border-current'
                  : 'bg-surface hover:bg-surface-2 text-text border-border'
              )}
            >
              <div className="text-xs font-bold truncate">Todos los departamentos</div>
              <div className="text-[10px] text-text-muted mt-1 font-mono">
                {agentes.length} agentes
              </div>
            </button>

            {/* Un botón por cada departamento */}
            {departamentos.map((dept) => {
              const isSelected = selectedDept === dept.id;
              const isSinAgentes = dept.estado === 'sin-agentes';
              const dotColor = getDepartmentDotColor(dept.id, modo);

              return (
                <button
                  key={dept.id}
                  disabled={isSinAgentes}
                  onClick={() => setDepartamento(dept.id)}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between shadow-2xs relative',
                    isSinAgentes
                      ? 'opacity-40 cursor-not-allowed bg-surface-2 border-border'
                      : isSelected
                      ? 'bg-sel text-sel-t font-semibold border-current cursor-pointer'
                      : 'bg-surface hover:bg-surface-2 text-text border-border cursor-pointer'
                  )}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: dotColor }}
                    />
                    <span className="text-xs font-bold truncate">
                      {dept.nombre}
                    </span>
                  </div>

                  <div className="text-[10px] mt-1 font-mono text-text-muted truncate">
                    {isSinAgentes ? (
                      <span className="italic">Sin agentes todavía</span>
                    ) : (
                      <span>
                        {dept.agentes_total} ag · {dept.opus} Op / {dept.sonnet} So
                        {dept.gasto_porcentaje !== null && ` · ${Math.round(dept.gasto_porcentaje)} % del gasto`}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. FILA DE FILTROS: Todos / Opus / Sonnet / El router bajaría / Con devoluciones / Puede editar + Búsqueda */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-xl bg-surface border border-border shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Filtros de agentes">
          <button
            onClick={() => setActiveFilter('todos')}
            className={cn(
              'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer',
              activeFilter === 'todos'
                ? 'bg-sel text-sel-t font-semibold'
                : 'bg-surface-2 text-text-muted hover:text-text border border-border'
            )}
          >
            Todos ({filterCounts.todos})
          </button>

          <button
            onClick={() => setActiveFilter('opus')}
            className={cn(
              'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer',
              activeFilter === 'opus'
                ? 'bg-sel text-sel-t font-semibold'
                : 'bg-surface-2 text-text-muted hover:text-text border border-border'
            )}
          >
            Opus ({filterCounts.opus})
          </button>

          <button
            onClick={() => setActiveFilter('sonnet')}
            className={cn(
              'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer',
              activeFilter === 'sonnet'
                ? 'bg-sel text-sel-t font-semibold'
                : 'bg-surface-2 text-text-muted hover:text-text border border-border'
            )}
          >
            Sonnet ({filterCounts.sonnet})
          </button>

          <button
            onClick={() => setActiveFilter('router')}
            className={cn(
              'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer flex items-center gap-1',
              activeFilter === 'router'
                ? 'bg-sel text-sel-t font-semibold'
                : 'bg-surface-2 text-text-muted hover:text-text border border-border'
            )}
          >
            <TrendingDown className="w-3 h-3 text-amber-500" />
            <span>El router bajaría ({filterCounts.router})</span>
          </button>

          <button
            onClick={() => setActiveFilter('devoluciones')}
            className={cn(
              'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer flex items-center gap-1',
              activeFilter === 'devoluciones'
                ? 'bg-sel text-sel-t font-semibold'
                : 'bg-surface-2 text-text-muted hover:text-text border border-border'
            )}
          >
            <span>Con devoluciones ({filterCounts.devoluciones})</span>
          </button>

          <button
            onClick={() => setActiveFilter('puede_editar')}
            className={cn(
              'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer',
              activeFilter === 'puede_editar'
                ? 'bg-sel text-sel-t font-semibold'
                : 'bg-surface-2 text-text-muted hover:text-text border border-border'
            )}
          >
            Puede editar ({filterCounts.puede_editar})
          </button>
        </div>

        {/* Búsqueda rápida */}
        <div className="relative sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
          <input
            type="text"
            placeholder="Buscar por nombre o rol..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-md bg-surface-2 border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:border-text transition"
          />
        </div>
      </div>

      {/* 7. TABLA DE AGENTES (Tablero de Optimización Principal) */}
      {filteredAgentes.length === 0 ? (
        <EmptyState
          titulo="No se encontraron agentes"
          mensaje="Ningún agente coincide con los filtros o el término de búsqueda ingresado."
        />
      ) : (
        <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <caption className="sr-only">Tablero de optimización de agentes</caption>
              <thead className="bg-surface-2 text-text-faint border-b border-border text-[11px] font-mono uppercase tracking-wider select-none">
                <tr>
                  {/* 1. # */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('numero')}
                    onClick={() => handleSort('numero')}
                    className="px-3 py-3 font-semibold text-center w-12 sticky left-0 bg-surface-2 z-20 cursor-pointer group"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>#</span>
                      {getSortIcon('numero')}
                    </div>
                  </th>

                  {/* 2. Agente */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('nombre')}
                    onClick={() => handleSort('nombre')}
                    className="px-4 py-3 font-semibold sticky left-12 bg-surface-2 z-20 cursor-pointer group min-w-[220px]"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Agente</span>
                      {getSortIcon('nombre')}
                    </div>
                  </th>

                  {/* 3. Departamento (solo con Todos los departamentos) */}
                  {!selectedDept && (
                    <th scope="col" className="px-4 py-3 font-semibold min-w-[140px]">
                      Departamento
                    </th>
                  )}

                  {/* 4. Modelo */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('modelo')}
                    onClick={() => handleSort('modelo')}
                    className="px-4 py-3 font-semibold cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Modelo</span>
                      {getSortIcon('modelo')}
                    </div>
                  </th>

                  {/* 5. Router */}
                  <th scope="col" className="px-4 py-3 font-semibold min-w-[100px]">
                    Router
                  </th>

                  {/* 6. % del gasto (columna clave, ordenada por defecto) */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('gasto_porcentaje')}
                    onClick={() => handleSort('gasto_porcentaje')}
                    className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px]"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>% del gasto</span>
                      {getSortIcon('gasto_porcentaje')}
                    </div>
                  </th>

                  {/* 7. Por corrida */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('tokens_mediana')}
                    onClick={() => handleSort('tokens_mediana')}
                    className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px]"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Por corrida</span>
                      {getSortIcon('tokens_mediana')}
                    </div>
                  </th>

                  {/* 8. Devoluciones */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('devoluciones')}
                    onClick={() => handleSort('devoluciones')}
                    className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[110px]"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Devoluciones</span>
                      {getSortIcon('devoluciones')}
                    </div>
                  </th>

                  {/* 9. Fuentes */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('fuentes')}
                    onClick={() => handleSort('fuentes')}
                    className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[100px]"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Fuentes</span>
                      {getSortIcon('fuentes')}
                    </div>
                  </th>

                  {/* 10. Topes */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('topes')}
                    onClick={() => handleSort('topes')}
                    className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[120px]"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Topes</span>
                      {getSortIcon('topes')}
                    </div>
                  </th>

                  {/* 11. Ficha */}
                  <th
                    scope="col"
                    aria-sort={getAriaSort('ficha')}
                    onClick={() => handleSort('ficha')}
                    className="px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px]"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Ficha</span>
                      {getSortIcon('ficha')}
                    </div>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {gruposPorDepartamento.map(({ dept, agentes: agList }) => {
                  const sinDatosDept = !dept.activo || dept.gasto_porcentaje === null;

                  return (
                    <React.Fragment key={dept.id}>
                      {/* Encabezado del grupo de departamento (con Todos los departamentos) */}
                      {!selectedDept && (
                        <tr className="bg-surface-2/60 border-t border-b border-border">
                          <td
                            colSpan={selectedDept ? 10 : 11}
                            className="px-4 py-2 font-mono text-[11px] font-semibold text-text"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{
                                    backgroundColor: getDepartmentDotColor(dept.id, modo),
                                  }}
                                />
                                <span className="font-bold">{dept.nombre}</span>
                                <span className="text-text-muted font-normal">
                                  ({agList.length} agentes)
                                </span>
                              </div>
                              {sinDatosDept && (
                                <span className="text-[10px] text-text-faint italic font-normal">
                                  sin datos medidos
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}

                      {/* Filas de agentes del grupo */}
                      {agList.map((ag) => {
                        const sinCorridas = (ag.gasto?.corridas ?? 0) === 0;
                        const routerDifiere =
                          ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();
                        const isProbado = ag.modelo_evidencia?.estado === 'probado';
                        const fuentesFalsas = ag.calidad?.fuentes_falsas ?? 0;
                        const fuentesCitadas = ag.calidad?.fuentes_citadas ?? 0;
                        const devoluciones = ag.calidad?.devoluciones ?? 0;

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
                            className="hover:bg-surface-2 focus:bg-surface-2 focus:outline-hidden focus:ring-1 focus:ring-accent-inicio transition-colors cursor-pointer group"
                          >
                            {/* 1. # */}
                            <td className="px-3 py-3 text-center font-mono text-text-faint text-xs sticky left-0 bg-surface group-hover:bg-surface-2 z-10">
                              {ag.numero}
                            </td>

                            {/* 2. Agente */}
                            <td className="px-4 py-3 sticky left-12 bg-surface group-hover:bg-surface-2 z-10">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-md bg-surface-2 border border-border flex items-center justify-center font-mono text-[10px] font-bold text-text-muted shrink-0">
                                  <Bot className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-text text-xs truncate">
                                    {ag.nombre}
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[10px] text-text-muted truncate">
                                      {ag.rol}
                                    </span>
                                    {ag.puede_editar !== null && (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded-sm bg-surface-2 text-text-muted border border-border font-medium shrink-0">
                                        {ag.puede_editar ? 'edita código' : 'solo lee'}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* 3. Departamento (solo cuando se ven todos) */}
                            {!selectedDept && (
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{
                                      backgroundColor: getDepartmentDotColor(
                                        ag.departamento?.id,
                                        modo
                                      ),
                                    }}
                                  />
                                  <span className="text-xs text-text truncate max-w-[120px]">
                                    {ag.departamento?.nombre || 'AI Engineering'}
                                  </span>
                                </div>
                              </td>
                            )}

                            {/* 4. Modelo */}
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-text text-xs capitalize">
                                  {ag.modelo}
                                </span>
                                <span
                                  title={
                                    isProbado
                                      ? `medido con ${ag.modelo_evidencia?.n_casos ?? '—'} casos, calidad Δ ${ag.modelo_evidencia?.calidad_delta ?? '—'}`
                                      : 'sin experimento que lo pruebe todavía'
                                  }
                                  className="text-[9px] px-1.5 py-0.2 rounded-sm bg-surface-2 text-text-muted border border-border font-mono shrink-0"
                                >
                                  {isProbado ? 'probado' : 'por regla'}
                                </span>
                              </div>
                            </td>

                            {/* 5. Router */}
                            <td className="px-4 py-3 font-mono text-xs">
                              {routerDifiere ? (
                                <span className="text-amber-500 font-semibold flex items-center gap-1">
                                  <span>→</span>
                                  <span className="capitalize">{ag.modelo_router}</span>
                                </span>
                              ) : null}
                            </td>

                            {/* 6. % del gasto */}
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
                                      className="h-full bg-sel rounded-full"
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          Math.max(0, ag.gasto.porcentaje)
                                        )}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              )}
                            </td>

                            {/* 7. Por corrida */}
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

                            {/* 8. Devoluciones */}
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
                                    devoluciones > 0 ? 'text-amber-500' : 'text-text'
                                  )}
                                >
                                  {devoluciones}
                                </span>
                              )}
                            </td>

                            {/* 9. Fuentes */}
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
                                      fuentesFalsas > 0 ? 'text-red-500 font-bold' : 'text-text'
                                    )}
                                  >
                                    {fuentesFalsas}
                                  </span>
                                  <span className="text-text-muted"> / </span>
                                  <span className="text-text">{fuentesCitadas}</span>
                                </span>
                              )}
                            </td>

                            {/* 10. Topes */}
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
                                  {/* Barra paso */}
                                  <div className="h-1 w-full bg-border rounded-full overflow-hidden">
                                    <div
                                      className={cn(
                                        'h-full rounded-full',
                                        getBarColorClass(ag.topes.uso_tope_paso)
                                      )}
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          (ag.topes.uso_tope_paso ?? 0) * 100
                                        )}%`,
                                      }}
                                    />
                                  </div>
                                  {/* Barra turnos */}
                                  <div className="h-1 w-full bg-border rounded-full overflow-hidden">
                                    <div
                                      className={cn(
                                        'h-full rounded-full',
                                        getBarColorClass(ag.topes.uso_turnos)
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

                            {/* 11. Ficha */}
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
                                      'text-[9px] px-1 py-0.2 rounded-sm uppercase font-semibold',
                                      ag.ficha.aprobacion === 'aprobada'
                                        ? 'text-emerald-500'
                                        : 'text-text-muted'
                                    )}
                                  >
                                    {ag.ficha.aprobacion === 'aprobada' ? 'ok' : 'draft'}
                                  </span>
                                </div>
                                <div className="h-1 w-16 ml-auto bg-border rounded-full overflow-hidden">
                                  <div
                                    className={cn(
                                      'h-full rounded-full',
                                      getBarColorClass(ag.ficha.uso_limite_sistema)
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
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8. HOJA LATERAL DEL AGENTE (Expediente con Sección "Para optimizar") */}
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
