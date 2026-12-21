import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Compass,
  Sliders,
  Sparkles,
  X,
  RotateCcw,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Layers,
  Bot,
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

export interface LenteFiltro {
  id: string;
  titulo: string;
  pregunta: string;
  accion: string;
  necesita_corridas: boolean;
  disponible: boolean;
  conteo: number | null;
  agentes: string[];
}

export interface VistaGuardada {
  id: string;
  titulo: string;
  descripcion: string;
  lentes: string[];
  modelos: string[];
}

export interface BloquesAgentes {
  departamento?: {
    id: string;
    nombre: string;
  };
  departamentos?: DepartamentoInfo[];
  agentes: AgenteDetalleItem[];
  lentes?: LenteFiltro[];
  vistas?: VistaGuardada[];
}

export type SortColumn =
  | 'numero'
  | 'nombre'
  | 'modelo'
  | 'gasto_porcentaje'
  | 'tokens_mediana'
  | 'devoluciones'
  | 'fuentes'
  | 'topes'
  | 'ficha';

export type SortDirection = 'asc' | 'desc';

interface LenteColMapping {
  col: SortColumn;
  label: string;
  dir: SortDirection;
}

const LENTE_COL_MAP: Record<string, LenteColMapping> = {
  caros: { col: 'gasto_porcentaje', label: '% del gasto', dir: 'desc' },
  errores: { col: 'devoluciones', label: 'Devoluciones y Fuentes falsas', dir: 'desc' },
  tope: { col: 'topes', label: 'Topes', dir: 'desc' },
  'opus-sin-probar': { col: 'modelo', label: 'Modelo', dir: 'asc' },
  'sin-corridas': { col: 'tokens_mediana', label: 'Corridas', dir: 'asc' },
  'ficha-pesada': { col: 'ficha', label: 'Ficha', dir: 'desc' },
};

const SORT_URL_MAP: Record<string, SortColumn> = {
  gasto: 'gasto_porcentaje',
  devoluciones: 'devoluciones',
  topes: 'topes',
  ficha: 'ficha',
  nombre: 'nombre',
};

const SORT_TO_URL_MAP: Record<SortColumn, string> = {
  gasto_porcentaje: 'gasto',
  devoluciones: 'devoluciones',
  topes: 'topes',
  ficha: 'ficha',
  nombre: 'nombre',
  numero: 'numero',
  modelo: 'modelo',
  tokens_mediana: 'corridas',
  fuentes: 'fuentes',
};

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

export const AgentesPage: React.FC = () => {
  const {
    alcance,
    repo,
    modo,
    departamento: storeDept,
    agente: targetAgent,
    setDepartamento: setStoreDept,
    setAgente: setStoreAgent,
  } = useDashboardStore();

  // 1. Estados principales de datos
  const [data, setData] = useState<SectionPayload<BloquesAgentes> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedAgent, setSelectedAgent] = useState<AgenteDetalleItem | null>(null);

  // 2. Parámetros de URL iniciales
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        filtros: 'guiado' as 'guiado' | 'avanzado',
        decision: [] as string[],
        dep: [] as string[],
        rol: [] as string[],
        modelo: [] as string[],
        q: '',
        orden: 'gasto_porcentaje' as SortColumn,
      };
    }
    const sp = new URLSearchParams(window.location.search);
    const filtros: 'guiado' | 'avanzado' = sp.get('filtros') === 'avanzado' ? 'avanzado' : 'guiado';
    const decision = sp.get('decision') ? sp.get('decision')!.split(',').filter(Boolean) : [];
    // Si se llegó con un departamento elegido (menú lateral) que no está en el filtro viejo `dep`, manda ese
    const depLista = (sp.get('dep') || '').split(',').filter(Boolean);
    const depElegido = sp.get('departamento') || storeDept;
    const dep =
      depElegido && !depLista.includes(depElegido) ? [depElegido] : depLista.length > 0 ? depLista : depElegido ? [depElegido] : [];
    const rol = sp.get('rol') ? sp.get('rol')!.split(',').filter(Boolean) : [];
    const modelo = sp.get('modelo') ? sp.get('modelo')!.split(',').filter(Boolean) : [];
    const q = sp.get('q') || '';
    const rawOrden = sp.get('orden');
    const orden: SortColumn = rawOrden && SORT_URL_MAP[rawOrden] ? SORT_URL_MAP[rawOrden] : 'gasto_porcentaje';

    return { filtros, decision, dep, rol, modelo, q, orden };
  }, []);

  // 3. Estado de modo de filtros y selecciones
  const [modoFiltros, setModoFiltros] = useState<'guiado' | 'avanzado'>(initialParams.filtros);
  const [activeLentes, setActiveLentes] = useState<string[]>(initialParams.decision);
  const [activeDepts, setActiveDepts] = useState<string[]>(initialParams.dep);
  const [activeRoles, setActiveRoles] = useState<string[]>(initialParams.rol);
  const [activeModelos, setActiveModelos] = useState<string[]>(initialParams.modelo);
  const [searchQuery, setSearchQuery] = useState<string>(initialParams.q);

  // Ordenación y visibilidad de columnas
  const [sortCol, setSortCol] = useState<SortColumn>(initialParams.orden);
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [showGuiadoWarning, setShowGuiadoWarning] = useState<boolean>(false);
  const [openViewColumns, setOpenViewColumns] = useState<boolean>(false);
  const [openSortDropdown, setOpenSortDropdown] = useState<boolean>(false);

  // Paginación
  const [rowsPerPage, setRowsPerPage] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Visibilidad de columnas configurables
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

  // 4. Carga de datos de la sección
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

  const {
    agentes = [],
    departamentos = [],
    lentes = [],
    vistas = [],
  } = data?.bloques || {};

  // Auto-apertura si targetAgent está definido en store o URL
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

  // 5. Sincronización continua de la URL (para compartir vista)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    sp.set('filtros', modoFiltros);

    if (activeLentes.length > 0) {
      sp.set('decision', activeLentes.join(','));
    } else {
      sp.delete('decision');
    }

    if (activeDepts.length > 0) {
      sp.set('dep', activeDepts.join(','));
      // Mantener sincronizado departamento único con store si hay exactamente uno
      if (activeDepts.length === 1 && activeDepts[0] !== storeDept) {
        setStoreDept(activeDepts[0]);
      }
    } else {
      sp.delete('dep');
      if (storeDept !== null) {
        setStoreDept(null);
      }
    }

    if (activeRoles.length > 0) {
      sp.set('rol', activeRoles.join(','));
    } else {
      sp.delete('rol');
    }

    if (activeModelos.length > 0) {
      sp.set('modelo', activeModelos.join(','));
    } else {
      sp.delete('modelo');
    }

    if (searchQuery.trim()) {
      sp.set('q', searchQuery.trim());
    } else {
      sp.delete('q');
    }

    const ordenKey = SORT_TO_URL_MAP[sortCol] || 'gasto';
    sp.set('orden', ordenKey);

    const newUrl = `${window.location.pathname}?${sp.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [modoFiltros, activeLentes, activeDepts, activeRoles, activeModelos, searchQuery, sortCol, storeDept, setStoreDept]);

  // 6. Predicados de filtrado
  const matchesSearch = useCallback((ag: AgenteDetalleItem, q: string): boolean => {
    if (!q.trim()) return true;
    const term = q.trim().toLowerCase();
    return (
      ag.nombre.toLowerCase().includes(term) ||
      ag.id.toLowerCase().includes(term) ||
      ag.rol.toLowerCase().includes(term) ||
      (ag.departamento?.nombre || '').toLowerCase().includes(term)
    );
  }, []);

  const matchesLentes = useCallback((ag: AgenteDetalleItem, selectedIds: string[]): boolean => {
    if (selectedIds.length === 0) return true;
    // Dentro de decisión: OR (cualquiera de los lentes marcados)
    return selectedIds.some((lid) => {
      const lente = lentes.find((l) => l.id === lid);
      return lente ? lente.agentes.includes(ag.id) : false;
    });
  }, [lentes]);

  const matchesDepts = useCallback((ag: AgenteDetalleItem, selectedDeps: string[]): boolean => {
    if (selectedDeps.length === 0) return true;
    // Dentro de departamento: OR
    const agDeptId = ag.departamento?.id || '';
    return selectedDeps.includes(agDeptId);
  }, []);

  const matchesRoles = useCallback((ag: AgenteDetalleItem, selectedRoles: string[]): boolean => {
    if (selectedRoles.length === 0) return true;
    // Dentro de rol: OR
    const agTipoRol = (ag.tipo_rol || '').toLowerCase();
    return selectedRoles.map((r) => r.toLowerCase()).includes(agTipoRol);
  }, []);

  const matchesModelos = useCallback((ag: AgenteDetalleItem, selectedModels: string[]): boolean => {
    if (selectedModels.length === 0) return true;
    // Dentro de modelo: OR
    const agMod = ag.modelo.toLowerCase();
    return selectedModels.some((m) => agMod.includes(m.toLowerCase()));
  }, []);

  // 7. Agentes filtrados finales (cruce entre grupos: AND)
  const filteredAgentes = useMemo(() => {
    return agentes.filter((ag) => {
      if (!matchesSearch(ag, searchQuery)) return false;
      if (!matchesLentes(ag, activeLentes)) return false;
      if (!matchesDepts(ag, activeDepts)) return false;
      if (!matchesRoles(ag, activeRoles)) return false;
      if (!matchesModelos(ag, activeModelos)) return false;
      return true;
    });
  }, [agentes, searchQuery, activeLentes, activeDepts, activeRoles, activeModelos, matchesSearch, matchesLentes, matchesDepts, matchesRoles, matchesModelos]);

  // 8. Conteos dinámicos para cada opción:
  // "El conteo de cada opción es lo que quedaría al marcarla, con los demás grupos ya aplicados"
  const dynamicLensCounts = useMemo(() => {
    const counts: Record<string, number | null> = {};
    // Base para lentes: aplican search + depts + roles + modelos
    const baseAgentes = agentes.filter((ag) =>
      matchesSearch(ag, searchQuery) &&
      matchesDepts(ag, activeDepts) &&
      matchesRoles(ag, activeRoles) &&
      matchesModelos(ag, activeModelos)
    );

    lentes.forEach((l) => {
      if (!l.disponible) {
        counts[l.id] = null;
      } else {
        counts[l.id] = baseAgentes.filter((ag) => l.agentes.includes(ag.id)).length;
      }
    });

    return counts;
  }, [agentes, lentes, searchQuery, activeDepts, activeRoles, activeModelos, matchesSearch, matchesDepts, matchesRoles, matchesModelos]);

  const dynamicDeptCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    // Base para departamentos: aplican search + lentes + roles + modelos
    const baseAgentes = agentes.filter((ag) =>
      matchesSearch(ag, searchQuery) &&
      matchesLentes(ag, activeLentes) &&
      matchesRoles(ag, activeRoles) &&
      matchesModelos(ag, activeModelos)
    );

    departamentos.forEach((d) => {
      counts[d.id] = baseAgentes.filter((ag) => (ag.departamento?.id || '') === d.id).length;
    });

    return counts;
  }, [agentes, departamentos, searchQuery, activeLentes, activeRoles, activeModelos, matchesSearch, matchesLentes, matchesRoles, matchesModelos]);

  const dynamicRoleCounts = useMemo(() => {
    const counts: Record<string, number> = { lider: 0, constructor: 0, revisor: 0 };
    // Base para roles: aplican search + lentes + depts + modelos
    const baseAgentes = agentes.filter((ag) =>
      matchesSearch(ag, searchQuery) &&
      matchesLentes(ag, activeLentes) &&
      matchesDepts(ag, activeDepts) &&
      matchesModelos(ag, activeModelos)
    );

    ['lider', 'constructor', 'revisor'].forEach((r) => {
      counts[r] = baseAgentes.filter((ag) => (ag.tipo_rol || '').toLowerCase() === r).length;
    });

    return counts;
  }, [agentes, searchQuery, activeLentes, activeDepts, activeModelos, matchesSearch, matchesLentes, matchesDepts, matchesModelos]);

  const dynamicModelCounts = useMemo(() => {
    const counts: Record<string, number> = { opus: 0, sonnet: 0 };
    // Base para modelos: aplican search + lentes + depts + roles
    const baseAgentes = agentes.filter((ag) =>
      matchesSearch(ag, searchQuery) &&
      matchesLentes(ag, activeLentes) &&
      matchesDepts(ag, activeDepts) &&
      matchesRoles(ag, activeRoles)
    );

    ['opus', 'sonnet'].forEach((m) => {
      counts[m] = baseAgentes.filter((ag) => ag.modelo.toLowerCase().includes(m)).length;
    });

    return counts;
  }, [agentes, searchQuery, activeLentes, activeDepts, activeRoles, matchesSearch, matchesLentes, matchesDepts, matchesRoles]);

  // 9. Lente destacado en Modo Guiado
  const activeGuiadoLens = useMemo(() => {
    if (activeLentes.length === 0) return null;
    return lentes.find((l) => l.id === activeLentes[0]) || null;
  }, [activeLentes, lentes]);

  // Columna resaltada para la tabla
  const highlightedCol = useMemo<SortColumn | null>(() => {
    if (modoFiltros === 'guiado' && activeGuiadoLens) {
      return LENTE_COL_MAP[activeGuiadoLens.id]?.col || null;
    }
    return null;
  }, [modoFiltros, activeGuiadoLens]);

  // 10. Acciones de cambio de modo y selección
  const handleSwitchModo = (nextModo: 'guiado' | 'avanzado') => {
    if (modoFiltros === 'avanzado' && nextModo === 'guiado') {
      if (activeLentes.length > 1) {
        setActiveLentes([activeLentes[0]]);
        setShowGuiadoWarning(true);
      } else {
        setShowGuiadoWarning(false);
      }
    } else {
      setShowGuiadoWarning(false);
    }
    setModoFiltros(nextModo);
    setCurrentPage(1);
  };

  const handleToggleLensGuiado = (lensId: string) => {
    if (activeLentes.includes(lensId)) {
      setActiveLentes([]);
    } else {
      setActiveLentes([lensId]);
      const mapping = LENTE_COL_MAP[lensId];
      if (mapping) {
        setSortCol(mapping.col);
        setSortDir(mapping.dir);
      }
    }
    setShowGuiadoWarning(false);
    setCurrentPage(1);
  };

  const handleToggleLensAvanzado = (lensId: string) => {
    setActiveLentes((prev) =>
      prev.includes(lensId) ? prev.filter((id) => id !== lensId) : [...prev, lensId]
    );
    setCurrentPage(1);
  };

  const handleApplyVista = (vista: VistaGuardada) => {
    setActiveLentes([...vista.lentes]);
    setActiveModelos([...vista.modelos]);
    setActiveDepts([]);
    setActiveRoles([]);
    setShowGuiadoWarning(false);
    setCurrentPage(1);
  };

  const handleClearAllFilters = () => {
    setActiveLentes([]);
    setActiveDepts([]);
    setActiveRoles([]);
    setActiveModelos([]);
    setSearchQuery('');
    setShowGuiadoWarning(false);
    setCurrentPage(1);
  };

  // Comparador de ordenación
  const compareAgentes = useCallback((a: AgenteDetalleItem, b: AgenteDetalleItem): number => {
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
  }, [sortCol, sortDir]);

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

  const sortedAgentes = useMemo(() => {
    return [...filteredAgentes].sort(compareAgentes);
  }, [filteredAgentes, compareAgentes]);

  // Paginación
  const totalPages = Math.ceil(sortedAgentes.length / rowsPerPage) || 1;
  const paginatedAgentes = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sortedAgentes.slice(start, start + rowsPerPage);
  }, [sortedAgentes, currentPage, rowsPerPage]);

  // Identificar si una vista guardada coincide exactamente
  const activeVistaId = useMemo(() => {
    const matched = vistas.find((v) => {
      const matchLentes =
        v.lentes.length === activeLentes.length &&
        v.lentes.every((l) => activeLentes.includes(l));
      const matchModelos =
        v.modelos.length === activeModelos.length &&
        v.modelos.every((m) => activeModelos.includes(m));
      const matchNoExtras = activeDepts.length === 0 && activeRoles.length === 0;
      return matchLentes && matchModelos && matchNoExtras;
    });
    return matched ? matched.id : null;
  }, [vistas, activeLentes, activeModelos, activeDepts, activeRoles]);

  // Acciones activas de los filtros de decisión (para el bloque Qué hacer en Avanzado)
  const activeDecisionLentes = useMemo(() => {
    return lentes.filter((l) => activeLentes.includes(l.id));
  }, [lentes, activeLentes]);

  // Determinar si hay algún filtro activo
  const hasActiveFilters =
    activeLentes.length > 0 ||
    activeDepts.length > 0 ||
    activeRoles.length > 0 ||
    activeModelos.length > 0 ||
    searchQuery.trim().length > 0;

  // KPIs oficiales recibidos en el contrato
  const kpisOficiales = useMemo(() => {
    return data?.kpis || [];
  }, [data]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="h-44 bg-surface-2 rounded-xl"></div>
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
      {/* 1. Encabezado Oficial con KPIs del Contrato */}
      <SectionHeader
        routeId="agentes"
        numero={1}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={kpisOficiales}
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

      {/* 2. Selector de Modo: «Guiado · Avanzado» + Alerta de Paso */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-border">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
            Filtros de decisión:
          </span>
          <div
            role="tablist"
            aria-label="Selector de modo de filtros"
            className="inline-flex p-1 rounded-xl bg-surface-2 border border-border shadow-2xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={modoFiltros === 'guiado'}
              onClick={() => handleSwitchModo('guiado')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer select-none flex items-center gap-1.5',
                modoFiltros === 'guiado'
                  ? 'bg-surface text-text shadow-xs font-semibold'
                  : 'text-text-muted hover:text-text'
              )}
            >
              <Compass className="w-3.5 h-3.5 text-action" />
              <span>Guiado</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={modoFiltros === 'avanzado'}
              onClick={() => handleSwitchModo('avanzado')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer select-none flex items-center gap-1.5',
                modoFiltros === 'avanzado'
                  ? 'bg-surface text-text shadow-xs font-semibold'
                  : 'text-text-muted hover:text-text'
              )}
            >
              <Sliders className="w-3.5 h-3.5 text-action" />
              <span>Avanzado</span>
            </button>
          </div>
        </div>

        {/* Aviso de transición cuando se conservó solo el primer filtro */}
        {showGuiadoWarning && (
          <div
            role="status"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs animate-in fade-in"
          >
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>El modo guiado muestra un filtro a la vez.</span>
            <button
              type="button"
              onClick={() => setShowGuiadoWarning(false)}
              className="ml-1 text-amber-600 hover:text-amber-800 dark:hover:text-amber-200"
              aria-label="Cerrar aviso"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 3. MODO GUIADO (Propuesta A)                                    */}
      {/* ============================================================== */}
      {modoFiltros === 'guiado' && (
        <div className="space-y-4">
          {/* Fila de seis tarjetas de filtro de decisión */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {lentes.map((lente) => {
              const isSelected = activeLentes.includes(lente.id);
              const isDisabled = !lente.disponible;
              const displayCount = isDisabled
                ? '—'
                : dynamicLensCounts[lente.id] !== undefined && dynamicLensCounts[lente.id] !== null
                ? dynamicLensCounts[lente.id]
                : '—';

              return (
                <button
                  key={lente.id}
                  type="button"
                  aria-pressed={isSelected}
                  aria-disabled={isDisabled}
                  disabled={isDisabled}
                  onClick={() => handleToggleLensGuiado(lente.id)}
                  title={isDisabled ? `${lente.titulo}: Sin datos (necesita corridas)` : lente.titulo}
                  className={cn(
                    'p-3.5 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between shadow-xs select-none relative',
                    isDisabled
                      ? 'opacity-40 cursor-not-allowed bg-surface-2/30 border-border/60'
                      : isSelected
                      ? 'bg-surface-2 border-action text-text ring-2 ring-action shadow-sm'
                      : 'bg-surface hover:bg-surface-2 text-text border-border cursor-pointer hover:border-text-muted/40'
                  )}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold leading-tight line-clamp-1">
                        {lente.titulo}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-action shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-text-muted line-clamp-2 leading-snug">
                      {lente.pregunta}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-border/60 flex items-baseline justify-between gap-1">
                    <span className="text-2xl font-mono font-bold tracking-tight text-text tabular-nums">
                      {displayCount}
                    </span>
                    {isDisabled && (
                      <span className="text-[9.5px] text-text-faint font-medium text-right leading-tight">
                        Sin datos: necesita corridas
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Banner de decisión cuando hay un filtro elegido */}
          {activeGuiadoLens && (
            <div className="p-4 rounded-xl border border-border bg-surface-2/70 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs animate-in fade-in duration-150">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-action/10 text-action border border-action/30">
                    Pregunta
                  </span>
                  <span className="text-sm font-semibold text-text">
                    {activeGuiadoLens.pregunta}
                  </span>
                </div>
                <div className="flex items-start sm:items-center gap-2 text-xs text-text-muted">
                  <span className="font-semibold text-text shrink-0">Qué hacer:</span>
                  <span>{activeGuiadoLens.accion}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-border">
                <span className="text-xs text-text-muted">Columna que responde:</span>
                <span className="px-2.5 py-1 rounded-md bg-action/15 border border-action/40 text-action font-semibold text-xs">
                  {LENTE_COL_MAP[activeGuiadoLens.id]?.label || 'Enfocada'}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleLensGuiado(activeGuiadoLens.id)}
                  className="p-1 rounded text-text-faint hover:text-text hover:bg-surface transition"
                  title="Quitar filtro de decisión"
                  aria-label="Quitar filtro de decisión"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Facetas de apoyo: Departamento y Rol + Búsqueda */}
          <div className="p-4 rounded-xl border border-border bg-surface space-y-3.5 shadow-2xs">
            {/* Fila 1: Faceta Departamento */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-text-muted w-24 shrink-0">
                Departamento:
              </span>
              <button
                type="button"
                onClick={() => setActiveDepts([])}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none',
                  activeDepts.length === 0
                    ? 'bg-action text-action-t font-semibold'
                    : 'bg-surface-2 hover:bg-surface-2/80 text-text-muted hover:text-text border border-border'
                )}
              >
                Todos ({agentes.length})
              </button>
              {departamentos
                .filter((d) => d.agentes_total > 0)
                .map((dept) => {
                  const isSelected = activeDepts.includes(dept.id);
                  const dotColor = getDepartmentDotColor(dept.id, modo);
                  const count = dynamicDeptCounts[dept.id] ?? 0;

                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() =>
                        setActiveDepts((prev) =>
                          prev.includes(dept.id) ? prev.filter((id) => id !== dept.id) : [...prev, dept.id]
                        )
                      }
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none flex items-center gap-1.5 border',
                        isSelected
                          ? 'border-action bg-action/10 text-action font-semibold'
                          : 'border-border bg-surface hover:bg-surface-2 text-text'
                      )}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span>{dept.nombre}</span>
                      <span className="font-mono text-[10px] text-text-muted">({count})</span>
                    </button>
                  );
                })}
            </div>

            {/* Fila 2: Faceta Rol + Búsqueda rápida */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-text-muted w-24 shrink-0">
                  Rol:
                </span>
                <button
                  type="button"
                  onClick={() => setActiveRoles([])}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none',
                    activeRoles.length === 0
                      ? 'bg-action text-action-t font-semibold'
                      : 'bg-surface-2 hover:bg-surface-2/80 text-text-muted hover:text-text border border-border'
                  )}
                >
                  Todos
                </button>
                {(['lider', 'constructor', 'revisor'] as const).map((r) => {
                  const isSelected = activeRoles.includes(r);
                  const count = dynamicRoleCounts[r] ?? 0;
                  const labelMap = { lider: 'Líder', constructor: 'Constructor', revisor: 'Revisor' };

                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() =>
                        setActiveRoles((prev) =>
                          prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
                        )
                      }
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none flex items-center gap-1 border',
                        isSelected
                          ? 'border-action bg-action/10 text-action font-semibold'
                          : 'border-border bg-surface hover:bg-surface-2 text-text'
                      )}
                    >
                      <span>{labelMap[r]}</span>
                      <span className="font-mono text-[10px] text-text-muted">({count})</span>
                    </button>
                  );
                })}
              </div>

              {/* Búsqueda y Conteo vivo */}
              <div className="flex items-center gap-3">
                <div className="relative w-56">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
                  <input
                    type="text"
                    placeholder="Buscar por nombre..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-surface-2 border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:border-action transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-text-faint hover:text-text"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div
                  aria-live="polite"
                  className="text-xs font-mono text-text-muted whitespace-nowrap tabular-nums"
                >
                  {filteredAgentes.length} de {agentes.length} agentes
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. MODO AVANZADO (Propuesta B)                                  */}
      {/* ============================================================== */}
      {modoFiltros === 'avanzado' && (
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Panel Lateral de Facetas Combinables */}
          <aside
            aria-label="Filtros avanzados combinables"
            className="w-full lg:w-72 shrink-0 rounded-xl border border-border bg-surface p-4 space-y-5 shadow-xs"
          >
            {/* Grupo 1: Vistas Guardadas */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-text uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-action" />
                  <span>Vistas guardadas</span>
                </span>
              </div>
              <div className="space-y-1.5">
                {vistas.map((vista) => {
                  const isCurrent = activeVistaId === vista.id;
                  return (
                    <button
                      key={vista.id}
                      type="button"
                      onClick={() => handleApplyVista(vista)}
                      className={cn(
                        'w-full p-2.5 rounded-lg text-left border transition cursor-pointer select-none space-y-0.5',
                        isCurrent
                          ? 'border-action bg-action/10 text-text shadow-2xs ring-1 ring-action'
                          : 'border-border bg-surface-2/60 hover:bg-surface-2 text-text'
                      )}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{vista.titulo}</span>
                        {isCurrent && <Check className="w-3.5 h-3.5 text-action" />}
                      </div>
                      <p className="text-[11px] text-text-muted line-clamp-1">
                        {vista.descripcion}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grupo 2: Decisión (6 filtros) */}
            <div className="pt-3 border-t border-border space-y-2.5">
              <span className="text-xs font-bold text-text uppercase tracking-wider flex items-center justify-between">
                <span>Decisión</span>
                <span className="text-[10px] text-text-muted font-normal lowercase">(cualquiera)</span>
              </span>
              <div className="space-y-2">
                {lentes.map((lente) => {
                  const isChecked = activeLentes.includes(lente.id);
                  const isDisabled = !lente.disponible;
                  const count = isDisabled
                    ? '—'
                    : dynamicLensCounts[lente.id] !== undefined && dynamicLensCounts[lente.id] !== null
                    ? dynamicLensCounts[lente.id]
                    : '—';

                  return (
                    <label
                      key={lente.id}
                      className={cn(
                        'flex items-start gap-2.5 text-xs transition cursor-pointer select-none',
                        isDisabled ? 'opacity-40 cursor-not-allowed' : 'text-text hover:text-text-hover'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isDisabled}
                        onChange={() => handleToggleLensAvanzado(lente.id)}
                        className="mt-0.5 rounded border-border text-action accent-action cursor-pointer disabled:cursor-not-allowed"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-semibold text-text">{lente.titulo}</span>
                          <span className="font-mono text-[10px] text-text-muted">({count})</span>
                        </div>
                        <p className="text-[10.5px] text-text-muted leading-tight">
                          {isDisabled ? 'Sin datos: necesita corridas' : lente.pregunta}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Grupo 3: Departamento */}
            <div className="pt-3 border-t border-border space-y-2">
              <span className="text-xs font-bold text-text uppercase tracking-wider flex items-center justify-between">
                <span>Departamento</span>
                <span className="text-[10px] text-text-muted font-normal lowercase">(cualquiera)</span>
              </span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {departamentos
                  .filter((d) => d.agentes_total > 0)
                  .map((dept) => {
                    const isChecked = activeDepts.includes(dept.id);
                    const count = dynamicDeptCounts[dept.id] ?? 0;
                    const dotColor = getDepartmentDotColor(dept.id, modo);

                    return (
                      <label
                        key={dept.id}
                        className="flex items-center gap-2 text-xs text-text hover:text-text-hover cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() =>
                            setActiveDepts((prev) =>
                              prev.includes(dept.id) ? prev.filter((x) => x !== dept.id) : [...prev, dept.id]
                            )
                          }
                          className="rounded border-border text-action accent-action cursor-pointer"
                        />
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span className="flex-1 truncate">{dept.nombre}</span>
                        <span className="font-mono text-[10px] text-text-muted">({count})</span>
                      </label>
                    );
                  })}
              </div>
            </div>

            {/* Grupo 4: Rol */}
            <div className="pt-3 border-t border-border space-y-2">
              <span className="text-xs font-bold text-text uppercase tracking-wider flex items-center justify-between">
                <span>Rol</span>
                <span className="text-[10px] text-text-muted font-normal lowercase">(cualquiera)</span>
              </span>
              <div className="space-y-1.5">
                {(['lider', 'constructor', 'revisor'] as const).map((r) => {
                  const isChecked = activeRoles.includes(r);
                  const count = dynamicRoleCounts[r] ?? 0;
                  const labelMap = { lider: 'Líder', constructor: 'Constructor', revisor: 'Revisor' };

                  return (
                    <label
                      key={r}
                      className="flex items-center gap-2 text-xs text-text hover:text-text-hover cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setActiveRoles((prev) =>
                            prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
                          )
                        }
                        className="rounded border-border text-action accent-action cursor-pointer"
                      />
                      <span className="flex-1">{labelMap[r]}</span>
                      <span className="font-mono text-[10px] text-text-muted">({count})</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Grupo 5: Modelo */}
            <div className="pt-3 border-t border-border space-y-2">
              <span className="text-xs font-bold text-text uppercase tracking-wider flex items-center justify-between">
                <span>Modelo</span>
                <span className="text-[10px] text-text-muted font-normal lowercase">(cualquiera)</span>
              </span>
              <div className="space-y-1.5">
                {['Opus', 'Sonnet'].map((mod) => {
                  const mKey = mod.toLowerCase();
                  const isChecked = activeModelos.map((x) => x.toLowerCase()).includes(mKey);
                  const count = dynamicModelCounts[mKey] ?? 0;

                  return (
                    <label
                      key={mod}
                      className="flex items-center gap-2 text-xs text-text hover:text-text-hover cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setActiveModelos((prev) =>
                            prev.map((x) => x.toLowerCase()).includes(mKey)
                              ? prev.filter((x) => x.toLowerCase() !== mKey)
                              : [...prev, mKey]
                          )
                        }
                        className="rounded border-border text-action accent-action cursor-pointer"
                      />
                      <span className="flex-1">{mod}</span>
                      <span className="font-mono text-[10px] text-text-muted">({count})</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Regla explícita al pie del panel */}
            <p className="text-[10.5px] text-text-faint leading-relaxed pt-3 border-t border-border">
              Dentro de un grupo se muestran los que cumplan cualquiera de las opciones marcadas; entre grupos deben cumplirse todos.
            </p>
          </aside>

          {/* Área Principal de Contenido en Avanzado */}
          <div className="flex-1 w-full min-w-0 space-y-4">
            {/* Guía: Qué hacer con lo que ves (si hay filtros de decisión marcados) */}
            {activeDecisionLentes.length > 0 && (
              <div className="p-3.5 rounded-xl border border-border bg-surface-2/60 space-y-2 shadow-2xs animate-in fade-in">
                <div className="text-xs font-bold text-text uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-action" />
                  <span>Qué hacer con lo que ves</span>
                </div>
                <ul className="space-y-1.5 text-xs text-text-muted">
                  {activeDecisionLentes.map((lente) => (
                    <li key={lente.id} className="flex items-start gap-1.5">
                      <strong className="text-text font-semibold shrink-0">{lente.titulo}:</strong>
                      <span>{lente.accion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Barra de Filtros Activos (Chips con ✕) */}
            {hasActiveFilters && (
              <div className="flex items-center gap-2 flex-wrap p-2.5 rounded-xl border border-border bg-surface text-xs shadow-2xs">
                <span className="text-text-muted text-[11px] font-semibold">Filtros activos:</span>

                {/* Chips de Decisión */}
                {activeLentes.map((lid) => {
                  const l = lentes.find((x) => x.id === lid);
                  if (!l) return null;
                  return (
                    <span
                      key={lid}
                      tabIndex={0}
                      role="button"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === 'Delete') handleToggleLensAvanzado(lid);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-action/15 border border-action/40 text-action text-xs font-medium cursor-pointer"
                    >
                      <span>{l.titulo}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleLensAvanzado(lid)}
                        className="hover:text-action-hover"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}

                {/* Chips de Departamento */}
                {activeDepts.map((did) => {
                  const d = departamentos.find((x) => x.id === did);
                  return (
                    <span
                      key={did}
                      tabIndex={0}
                      role="button"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === 'Delete') {
                          setActiveDepts((prev) => prev.filter((x) => x !== did));
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-2 border border-border text-text text-xs cursor-pointer"
                    >
                      <span>{d?.nombre || did}</span>
                      <button
                        type="button"
                        onClick={() => setActiveDepts((prev) => prev.filter((x) => x !== did))}
                        className="hover:text-text-hover"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}

                {/* Chips de Rol */}
                {activeRoles.map((rid) => {
                  const labelMap: Record<string, string> = { lider: 'Líder', constructor: 'Constructor', revisor: 'Revisor' };
                  return (
                    <span
                      key={rid}
                      tabIndex={0}
                      role="button"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === 'Delete') {
                          setActiveRoles((prev) => prev.filter((x) => x !== rid));
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-2 border border-border text-text text-xs cursor-pointer"
                    >
                      <span>Rol: {labelMap[rid] || rid}</span>
                      <button
                        type="button"
                        onClick={() => setActiveRoles((prev) => prev.filter((x) => x !== rid))}
                        className="hover:text-text-hover"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}

                {/* Chips de Modelo */}
                {activeModelos.map((mid) => (
                  <span
                    key={mid}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === 'Delete') {
                        setActiveModelos((prev) => prev.filter((x) => x !== mid));
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-2 border border-border text-text text-xs capitalize cursor-pointer"
                  >
                    <span>Modelo: {mid}</span>
                    <button
                      type="button"
                      onClick={() => setActiveModelos((prev) => prev.filter((x) => x !== mid))}
                      className="hover:text-text-hover"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {/* Chip de Búsqueda */}
                {searchQuery.trim() && (
                  <span
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === 'Delete') setSearchQuery('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-2 border border-border text-text text-xs cursor-pointer"
                  >
                    <span>«{searchQuery}»</span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="hover:text-text-hover"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {/* Botón Limpiar todo */}
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs text-text-muted hover:text-action transition cursor-pointer font-medium"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Limpiar todo</span>
                </button>
              </div>
            )}

            {/* Barra de Herramientas de la Tabla: Búsqueda + Ordenar por + Selector de Columnas */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Búsqueda */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
                <input
                  type="text"
                  placeholder="Buscar agentes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-surface border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:border-action transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-text-faint hover:text-text"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Controles de la derecha: Ordenar por + Columnas + Conteo */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Selector Ordenar por */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenSortDropdown(!openSortDropdown)}
                    className="px-3 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-2 text-text text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-text-muted" />
                    <span>
                      Ordenar por: {
                        sortCol === 'gasto_porcentaje'
                          ? 'Más gasto'
                          : sortCol === 'devoluciones'
                          ? 'Más devoluciones'
                          : sortCol === 'topes'
                          ? 'Cerca del tope'
                          : sortCol === 'ficha'
                          ? 'Ficha pesada'
                          : 'Nombre'
                      }
                    </span>
                    <ChevronDown className="w-3 h-3 text-text-faint" />
                  </button>

                  {openSortDropdown && (
                    <div className="absolute top-full right-0 mt-1.5 w-48 p-1.5 rounded-xl bg-surface border border-border shadow-2xl z-40 space-y-0.5 animate-in fade-in zoom-in-95 duration-100">
                      {[
                        { col: 'gasto_porcentaje' as SortColumn, label: 'Más gasto', dir: 'desc' as SortDirection },
                        { col: 'devoluciones' as SortColumn, label: 'Más devoluciones', dir: 'desc' as SortDirection },
                        { col: 'topes' as SortColumn, label: 'Más cerca del tope', dir: 'desc' as SortDirection },
                        { col: 'ficha' as SortColumn, label: 'Ficha más pesada', dir: 'desc' as SortDirection },
                        { col: 'nombre' as SortColumn, label: 'Nombre (A-Z)', dir: 'asc' as SortDirection },
                      ].map((item) => (
                        <button
                          key={item.col}
                          type="button"
                          onClick={() => {
                            setSortCol(item.col);
                            setSortDir(item.dir);
                            setOpenSortDropdown(false);
                          }}
                          className={cn(
                            'w-full px-2.5 py-1.5 rounded-lg text-xs text-left transition flex items-center justify-between cursor-pointer',
                            sortCol === item.col ? 'bg-action/10 text-action font-semibold' : 'text-text hover:bg-surface-2'
                          )}
                        >
                          <span>{item.label}</span>
                          {sortCol === item.col && <Check className="w-3.5 h-3.5 text-action" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Selector de Columnas Visibles (View) */}
                <div className="relative">
                  <button
                    type="button"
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
                            className="rounded border-border text-action accent-action cursor-pointer"
                          />
                          <span>{k.replace('_', ' ')}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  aria-live="polite"
                  className="text-xs font-mono text-text-muted whitespace-nowrap pl-2 tabular-nums"
                >
                  {filteredAgentes.length} de {agentes.length} agentes
                </div>
              </div>
            </div>

            {/* Renderizado de Tabla dentro de Avanzado */}
            {renderTable()}
          </div>
        </div>
      )}

      {/* Renderizado de Tabla dentro de Modo Guiado */}
      {modoFiltros === 'guiado' && renderTable()}

      {/* 5. Sheet Lateral del Agente (Expediente) */}
      <AgenteSheet
        agente={selectedAgent}
        modo={modo}
        onClose={() => {
          setSelectedAgent(null);
          setStoreAgent(null);
        }}
      />
    </div>
  );

  // Función de renderizado de la tabla común
  function renderTable() {
    if (filteredAgentes.length === 0) {
      return (
        <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-3 shadow-2xs">
          <p className="text-sm font-semibold text-text">
            Ningún agente cumple esta combinación.
          </p>
          <p className="text-xs text-text-muted">
            Quita un filtro para ver más agentes de la oficina.
          </p>
          <button
            type="button"
            onClick={handleClearAllFilters}
            className="px-3.5 py-1.5 rounded-lg bg-action hover:bg-action-hover text-action-t text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer filtros</span>
          </button>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-2xs">
        <div className="overflow-x-auto max-w-full">
          <table className="w-full text-left text-xs border-collapse">
            <caption className="sr-only">Tabla de agentes con filtros de decisión</caption>
            <thead className="bg-surface-2/70 text-text-muted border-b border-border text-[11px] font-mono uppercase tracking-wider select-none">
              <tr>
                {visibleCols.numero && (
                  <th
                    scope="col"
                    onClick={() => handleSort('numero')}
                    className="px-3 py-3 font-semibold text-center w-12 sticky left-0 bg-surface-2/95 z-20 cursor-pointer group"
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
                    className="px-4 py-3 font-semibold sticky left-12 bg-surface-2/95 z-20 cursor-pointer group min-w-[230px]"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>AGENTE</span>
                      {getSortIcon('nombre')}
                    </div>
                  </th>
                )}

                {visibleCols.departamento && (
                  <th scope="col" className="px-4 py-3 font-semibold min-w-[140px]">
                    DEPARTAMENTO
                  </th>
                )}

                {visibleCols.modelo && (
                  <th
                    scope="col"
                    onClick={() => handleSort('modelo')}
                    className={cn(
                      'px-4 py-3 font-semibold cursor-pointer group transition-colors',
                      highlightedCol === 'modelo' && 'bg-action/10 text-action border-x border-action/30'
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>MODELO</span>
                      {highlightedCol === 'modelo' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-action" title="Columna que responde" />
                      )}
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
                    className={cn(
                      'px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px] transition-colors',
                      highlightedCol === 'gasto_porcentaje' && 'bg-action/10 text-action border-x border-action/30'
                    )}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>% GASTO</span>
                      {highlightedCol === 'gasto_porcentaje' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-action" title="Columna que responde" />
                      )}
                      {getSortIcon('gasto_porcentaje')}
                    </div>
                  </th>
                )}

                {visibleCols.tokens_mediana && (
                  <th
                    scope="col"
                    onClick={() => handleSort('tokens_mediana')}
                    className={cn(
                      'px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px] transition-colors',
                      highlightedCol === 'tokens_mediana' && 'bg-action/10 text-action border-x border-action/30'
                    )}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>CORRIDAS</span>
                      {highlightedCol === 'tokens_mediana' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-action" title="Columna que responde" />
                      )}
                      {getSortIcon('tokens_mediana')}
                    </div>
                  </th>
                )}

                {visibleCols.devoluciones && (
                  <th
                    scope="col"
                    onClick={() => handleSort('devoluciones')}
                    className={cn(
                      'px-4 py-3 font-semibold text-right cursor-pointer group min-w-[120px] transition-colors',
                      highlightedCol === 'devoluciones' && 'bg-action/10 text-action border-x border-action/30'
                    )}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>DEVOLUCIONES</span>
                      {highlightedCol === 'devoluciones' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-action" title="Columna que responde" />
                      )}
                      {getSortIcon('devoluciones')}
                    </div>
                  </th>
                )}

                {visibleCols.fuentes && (
                  <th
                    scope="col"
                    onClick={() => handleSort('fuentes')}
                    className={cn(
                      'px-4 py-3 font-semibold text-right cursor-pointer group min-w-[100px] transition-colors',
                      highlightedCol === 'devoluciones' && 'bg-action/10 text-action border-x border-action/30'
                    )}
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
                    className={cn(
                      'px-4 py-3 font-semibold text-right cursor-pointer group min-w-[120px] transition-colors',
                      highlightedCol === 'topes' && 'bg-action/10 text-action border-x border-action/30'
                    )}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>TOPES</span>
                      {highlightedCol === 'topes' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-action" title="Columna que responde" />
                      )}
                      {getSortIcon('topes')}
                    </div>
                  </th>
                )}

                {visibleCols.ficha && (
                  <th
                    scope="col"
                    onClick={() => handleSort('ficha')}
                    className={cn(
                      'px-4 py-3 font-semibold text-right cursor-pointer group min-w-[130px] transition-colors',
                      highlightedCol === 'ficha' && 'bg-action/10 text-action border-x border-action/30'
                    )}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>FICHA</span>
                      {highlightedCol === 'ficha' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-action" title="Columna que responde" />
                      )}
                      {getSortIcon('ficha')}
                    </div>
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {paginatedAgentes.map((ag) => {
                const sinCorridas = (ag.gasto?.corridas ?? 0) === 0;
                const routerDifiere = ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();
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

                    {/* 2. Agente */}
                    {visibleCols.agente && (
                      <td className="px-4 py-3 sticky left-12 bg-surface group-hover:bg-surface-2/60 z-10">
                        <div className="flex items-center gap-2.5">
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
                              <span className="capitalize px-1.5 py-0.2 rounded bg-surface-2 border border-border text-[10px] font-medium text-text">
                                {ag.tipo_rol || 'constructor'}
                              </span>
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

                    {/* 3. Departamento */}
                    {visibleCols.departamento && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: deptColor }}
                          />
                          <span className="text-xs text-text truncate max-w-[130px]">
                            {ag.departamento?.nombre || 'AI Engineering y LLMOps'}
                          </span>
                        </div>
                      </td>
                    )}

                    {/* 4. Modelo */}
                    {visibleCols.modelo && (
                      <td
                        className={cn(
                          'px-4 py-3 transition-colors',
                          highlightedCol === 'modelo' && 'bg-action/5 border-x border-action/20 font-semibold'
                        )}
                      >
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
                            className={cn(
                              'w-1.5 h-1.5 rounded-full shrink-0',
                              isProbado ? 'bg-state-ok' : 'bg-text-faint'
                            )}
                          />
                        </div>
                      </td>
                    )}

                    {/* 5. Router */}
                    {visibleCols.router && (
                      <td className="px-4 py-3">
                        {routerDifiere ? (
                          <span
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium border border-state-alerta/40 bg-state-alerta/10 text-state-alerta capitalize"
                            title={`El router sugiere bajar a ${ag.modelo_router}`}
                          >
                            <span>bajaría</span>
                          </span>
                        ) : (
                          <span className="text-text-faint font-mono text-xs">—</span>
                        )}
                      </td>
                    )}

                    {/* 6. % Gasto */}
                    {visibleCols.gasto_porcentaje && (
                      <td
                        className={cn(
                          'px-4 py-3 text-right font-mono transition-colors',
                          highlightedCol === 'gasto_porcentaje' && 'bg-action/5 border-x border-action/20 font-semibold text-action'
                        )}
                      >
                        {ag.gasto?.porcentaje !== null && ag.gasto?.porcentaje !== undefined ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <div className="w-12 h-1.5 rounded-full bg-surface-2 overflow-hidden shrink-0 hidden sm:block">
                              <div
                                className="h-full bg-chart-1"
                                style={{ width: `${Math.min(100, (ag.gasto.porcentaje || 0) * 3)}%` }}
                              />
                            </div>
                            <span className="tabular-nums">
                              {formatDecimal(ag.gasto.porcentaje, 1)} %
                            </span>
                          </div>
                        ) : (
                          <span className="text-text-faint italic font-normal">sin corridas</span>
                        )}
                      </td>
                    )}

                    {/* 7. Corridas / Mediana */}
                    {visibleCols.tokens_mediana && (
                      <td
                        className={cn(
                          'px-4 py-3 text-right font-mono transition-colors',
                          highlightedCol === 'tokens_mediana' && 'bg-action/5 border-x border-action/20 font-semibold text-action'
                        )}
                      >
                        {sinCorridas ? (
                          <span className="text-text-faint italic font-normal">0 corridas</span>
                        ) : (
                          <div className="tabular-nums">
                            <div>{formatEntero(ag.gasto.corridas)} corridas</div>
                            <div className="text-[10px] text-text-faint">
                              {formatEntero(ag.gasto.tokens_mediana_corrida)} tok med
                            </div>
                          </div>
                        )}
                      </td>
                    )}

                    {/* 8. Devoluciones */}
                    {visibleCols.devoluciones && (
                      <td
                        className={cn(
                          'px-4 py-3 text-right font-mono tabular-nums transition-colors',
                          highlightedCol === 'devoluciones' && 'bg-action/5 border-x border-action/20 font-semibold text-action'
                        )}
                      >
                        {sinCorridas ? (
                          <span className="text-text-faint italic font-normal">—</span>
                        ) : devoluciones > 0 ? (
                          <span className="font-semibold text-state-alerta">
                            {formatEntero(devoluciones)}
                          </span>
                        ) : (
                          <span className="text-text-muted">0</span>
                        )}
                      </td>
                    )}

                    {/* 9. Fuentes falsas */}
                    {visibleCols.fuentes && (
                      <td
                        className={cn(
                          'px-4 py-3 text-right font-mono tabular-nums transition-colors',
                          highlightedCol === 'devoluciones' && 'bg-action/5 border-x border-action/20 font-semibold text-action'
                        )}
                      >
                        {sinCorridas ? (
                          <span className="text-text-faint italic font-normal">—</span>
                        ) : fuentesFalsas > 0 ? (
                          <span className="font-semibold text-state-alerta">
                            {formatEntero(fuentesFalsas)} / {formatEntero(fuentesCitadas)}
                          </span>
                        ) : (
                          <span className="text-text-muted">
                            0 / {formatEntero(fuentesCitadas)}
                          </span>
                        )}
                      </td>
                    )}

                    {/* 10. Topes */}
                    {visibleCols.topes && (
                      <td
                        className={cn(
                          'px-4 py-3 text-right font-mono tabular-nums transition-colors',
                          highlightedCol === 'topes' && 'bg-action/5 border-x border-action/20 font-semibold text-action'
                        )}
                      >
                        {ag.topes?.uso_tope_paso !== null && ag.topes?.uso_tope_paso !== undefined ? (
                          <span
                            className={cn(
                              ag.topes.uso_tope_paso >= 0.8
                                ? 'font-semibold text-state-alerta'
                                : 'text-text-muted'
                            )}
                          >
                            {Math.round(ag.topes.uso_tope_paso * 100)} %
                          </span>
                        ) : (
                          <span className="text-text-faint italic font-normal">—</span>
                        )}
                      </td>
                    )}

                    {/* 11. Ficha */}
                    {visibleCols.ficha && (
                      <td
                        className={cn(
                          'px-4 py-3 text-right font-mono tabular-nums transition-colors',
                          highlightedCol === 'ficha' && 'bg-action/5 border-x border-action/20 font-semibold text-action'
                        )}
                      >
                        <div>{formatEntero(ag.ficha.caracteres)} car</div>
                        <div className="text-[10px] text-text-faint">
                          {Math.round(ag.ficha.uso_limite_sistema * 100)} % lím
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border text-xs text-text-muted bg-surface select-none">
          <div>
            Mostrando{' '}
            <span className="font-semibold text-text font-mono">
              {(currentPage - 1) * rowsPerPage + 1}
            </span>{' '}
            a{' '}
            <span className="font-semibold text-text font-mono">
              {Math.min(currentPage * rowsPerPage, sortedAgentes.length)}
            </span>{' '}
            de{' '}
            <span className="font-semibold text-text font-mono">
              {sortedAgentes.length}
            </span>{' '}
            agentes filtrados
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-border bg-surface hover:bg-surface-2 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer text-text"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs font-medium px-2">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-border bg-surface hover:bg-surface-2 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer text-text"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }
};
