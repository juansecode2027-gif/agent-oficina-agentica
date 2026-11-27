import React, { useEffect, useState, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Info,
  FolderGit2,
  ShieldAlert,
  Calendar,
  FileText,
  X,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import {
  SectionPayload,
  KPI,
  formatValue,
} from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { getDepartmentDotColor } from '../lib/accents';
import { cn } from '../lib/utils';

/* -------------------------------------------------------------------------- */
/* Tipos del Contrato 19 · Buenas prácticas LLMOps                            */
/* -------------------------------------------------------------------------- */

export type EstadoPractica =
  | 'cumple'
  | 'parcial'
  | 'falla'
  | 'no-aplica'
  | 'excepcion'
  | 'pendiente';

export type EstadoGlobalDept = 'rojo' | 'amarillo' | 'verde' | 'sin-datos';

export interface CatalogoPracticaItem {
  n: number;
  nombre: string;
  familia: string;
  corto: string;
  prioridad: 'Obligatoria' | 'Recomendada' | 'Según el proyecto' | string;
  por_que: string;
}

export interface FamiliaCatalogoMeta {
  nombre: string;
  corto: string;
}

export interface DepartamentoPracticaRow {
  id: string;
  nombre: string;
  estado: 'medido' | 'sin-datos';
  estado_global: EstadoGlobalDept;
  etiqueta_global: string;
  cumplimiento: number | null;
  fecha: string | null;
  via: string | null;
  dias: number | null;
  frescura: {
    id: string;
    etiqueta: string;
  } | null;
  resumen: {
    cumple: number;
    parcial: number;
    falla: number;
    'no-aplica': number;
    excepcion?: number;
    pendiente?: number;
  } | null;
  obligatorias?: {
    total: number;
    cumple: number;
    parcial: number;
    falla: number;
    'no-aplica': number;
  } | null;
  obligatorias_en_falla: number[];
  excepciones_activas: number | null;
  excepciones_por_vencer: number | null;
  pendientes: number | null;
  ruta?: {
    route: string;
    departamento: string;
  };
}

export interface EvaluacionPracticaItem {
  n: number;
  estado: EstadoPractica;
  estado_original?: EstadoPractica;
  como_se_comprueba: string | null;
  detalle: string | null;
  excepcion: {
    motivo?: string;
    aprobada_por?: string;
    vence?: string;
    dias_restantes?: number;
  } | null;
}

export interface EvaluacionFamiliaConteo {
  nombre: string;
  corto: string;
  total: number;
  cumple: number;
  parcial: number;
  falla: number;
  'no-aplica': number;
  excepcion: number;
  pendiente: number;
}

export interface QueResolverPrimeroItem {
  orden: number;
  practicas: number[];
  accion: string;
  junto_con?: string;
}

export interface ExcepcionRegistroItem {
  departamento?: string;
  practica: number;
  nombre?: string;
  motivo: string;
  aprobada_por?: string;
  fecha_inicio?: string;
  vence: string;
  dias_restantes?: number;
  estado?: string;
}

export interface EvaluacionDepartamento {
  fecha: string;
  via: string;
  nota: string;
  origen: string;
  historial: {
    fecha: string;
    cumplimiento: number;
  }[];
  que_resolver_primero: QueResolverPrimeroItem[];
  familias: EvaluacionFamiliaConteo[];
  practicas: EvaluacionPracticaItem[];
  excepciones: ExcepcionRegistroItem[];
}

export interface AlertaPracticaItem {
  orden: number;
  tipo: string;
  departamento: string;
  practica: number;
  titulo: string;
  detalle: string;
}

export interface BloquesBuenasPracticas {
  fuente: {
    catalogo: {
      version: string;
      fuente: string;
    };
    nota: string;
  };
  umbrales: {
    pesos: Record<string, number>;
    frescura_dias: {
      al_dia: number;
      atrasado: number;
    };
    confirmacion_manual_dias: number;
    excepcion_por_vencer_dias: number;
  };
  familias: FamiliaCatalogoMeta[];
  catalogo: CatalogoPracticaItem[];
  departamentos: DepartamentoPracticaRow[];
  evaluaciones: Record<string, EvaluacionDepartamento>;
  alertas: AlertaPracticaItem[];
  excepciones: ExcepcionRegistroItem[];
  repositorios: {
    estado: string;
    nota: string;
  };
}

type ActiveTab = 'departamentos' | 'detalle' | 'excepciones';
type EnfoqueMode = 'puerta' | 'vigilar' | null;

/* -------------------------------------------------------------------------- */
/* Helpers visuales de estado (color + texto + símbolo)                       */
/* -------------------------------------------------------------------------- */

const ESTADO_PRACTICA_META: Record<
  EstadoPractica,
  {
    symbol: string;
    label: string;
    badgeClass: string;
    dotColor: string;
  }
> = {
  cumple: {
    symbol: '✓',
    label: 'Cumple',
    badgeClass:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
    dotColor: '#16a34a',
  },
  parcial: {
    symbol: '◐',
    label: 'Parcial',
    badgeClass:
      'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
    dotColor: '#d97706',
  },
  falla: {
    symbol: '✕',
    label: 'Falla',
    badgeClass:
      'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/35',
    dotColor: '#dc2626',
  },
  excepcion: {
    symbol: '◇',
    label: 'Excepción',
    badgeClass:
      'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/35',
    dotColor: '#9333ea',
  },
  pendiente: {
    symbol: '○',
    label: 'Pendiente',
    badgeClass:
      'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35',
    dotColor: '#2563eb',
  },
  'no-aplica': {
    symbol: '—',
    label: 'No aplica',
    badgeClass:
      'bg-surface-2 text-text-muted border-border',
    dotColor: '#737373',
  },
};

export const PracticaEstadoBadge: React.FC<{ estado: EstadoPractica | string }> = ({
  estado,
}) => {
  const meta =
    ESTADO_PRACTICA_META[estado as EstadoPractica] ||
    ESTADO_PRACTICA_META['no-aplica'];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold border whitespace-nowrap select-none',
        meta.badgeClass
      )}
    >
      <span aria-hidden="true">{meta.symbol}</span>
      <span>{meta.label}</span>
    </span>
  );
};

export const GlobalEstadoBadge: React.FC<{
  estadoGlobal: EstadoGlobalDept;
  etiqueta?: string;
}> = ({ estadoGlobal, etiqueta }) => {
  switch (estadoGlobal) {
    case 'rojo':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/35 whitespace-nowrap">
          <span aria-hidden="true">✕</span>
          <span>{etiqueta || 'En rojo'}</span>
        </span>
      );
    case 'amarillo':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 whitespace-nowrap">
          <span aria-hidden="true">◐</span>
          <span>{etiqueta || 'En atención'}</span>
        </span>
      );
    case 'verde':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 whitespace-nowrap">
          <span aria-hidden="true">✓</span>
          <span>{etiqueta || 'Al día'}</span>
        </span>
      );
    case 'sin-datos':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface-2 text-text-muted border border-border whitespace-nowrap">
          <span aria-hidden="true">—</span>
          <span>{etiqueta || 'sin datos todavía'}</span>
        </span>
      );
  }
};

function formatCumplimientoPct(val: number | null | undefined): string {
  if (val === null || val === undefined) return 'sin datos todavía';
  const pct = val <= 1 && val > 0 ? val * 100 : val;
  return `${new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(pct)} %`;
}

const PRIORIDAD_RANK: Record<string, number> = {
  Obligatoria: 0,
  Recomendada: 1,
  'Según el proyecto': 2,
};

const ESTADO_GLOBAL_ORDER: Record<EstadoGlobalDept, number> = {
  rojo: 0,
  amarillo: 1,
  verde: 2,
  'sin-datos': 3,
};

/* -------------------------------------------------------------------------- */
/* Carga cruda para verificar `version !== 1` de manera explícita             */
/* -------------------------------------------------------------------------- */

async function loadBuenasPracticasRaw(): Promise<{
  payload: SectionPayload<BloquesBuenasPracticas> | null;
  invalidVersion: number | string | null;
}> {
  const forceEjemplo =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('fuente') === 'ejemplo' ||
      new URLSearchParams(window.location.search).get('ejemplo') === 'true');

  const tryUrl = async (
    url: string,
    fuente: 'real' | 'ejemplo'
  ): Promise<{
    found: boolean;
    payload: SectionPayload<BloquesBuenasPracticas> | null;
    invalidVersion: number | string | null;
  }> => {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) return { found: false, payload: null, invalidVersion: null };
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        return { found: false, payload: null, invalidVersion: null };
      }
      const json = await res.json();
      if (!json || typeof json !== 'object') {
        return { found: false, payload: null, invalidVersion: null };
      }
      if (json.version !== 1) {
        return {
          found: true,
          payload: null,
          invalidVersion: json.version ?? 'desconocida',
        };
      }
      return {
        found: true,
        payload: { ...(json as SectionPayload<BloquesBuenasPracticas>), fuente },
        invalidVersion: null,
      };
    } catch {
      return { found: false, payload: null, invalidVersion: null };
    }
  };

  if (!forceEjemplo) {
    const realRes = await tryUrl(
      '/__dashboard/real/oficina-ai/buenas-practicas.json',
      'real'
    );
    if (realRes.found) {
      return {
        payload: realRes.payload,
        invalidVersion: realRes.invalidVersion,
      };
    }
  }

  const ejRes = await tryUrl(
    '/__dashboard/ejemplo/oficina-ai/buenas-practicas.json',
    'ejemplo'
  );
  return {
    payload: ejRes.payload,
    invalidVersion: ejRes.invalidVersion,
  };
}

/* -------------------------------------------------------------------------- */
/* Componente Principal: 19 · Buenas prácticas LLMOps                         */
/* -------------------------------------------------------------------------- */

export const BuenasPracticasPage: React.FC = () => {
  const {
    modo,
    departamento: storeDept,
    setDepartamento: setStoreDept,
  } = useDashboardStore();

  const [data, setData] = useState<SectionPayload<BloquesBuenasPracticas> | null>(
    null
  );
  const [invalidVersion, setInvalidVersion] = useState<number | string | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);

  // Leer parámetros iniciales de URL: tab, enfoque, departamento
  const initialUrlState = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        tab: 'departamentos' as ActiveTab,
        enfoque: null as EnfoqueMode,
        dept: 'ai-engineering',
      };
    }
    const sp = new URLSearchParams(window.location.search);
    const rawEnfoque = (sp.get('enfoque') || '').toLowerCase();
    const enfoque: EnfoqueMode =
      rawEnfoque === 'puerta'
        ? 'puerta'
        : rawEnfoque === 'vigilar'
        ? 'vigilar'
        : null;

    const deptParam = sp.get('departamento') || storeDept || 'ai-engineering';
    const tabParam = (sp.get('tab') || '').toLowerCase();

    let tab: ActiveTab = 'departamentos';
    if (enfoque === 'puerta') {
      tab = 'detalle';
    } else if (enfoque === 'vigilar') {
      tab = 'departamentos';
    } else if (
      tabParam === 'detalle' ||
      tabParam === 'excepciones' ||
      tabParam === 'departamentos'
    ) {
      tab = tabParam as ActiveTab;
    } else if (sp.get('departamento')) {
      tab = 'detalle';
    }

    return { tab, enfoque, dept: deptParam };
  }, []);

  const [activeTab, setActiveTab] = useState<ActiveTab>(initialUrlState.tab);
  const [enfoque, setEnfoque] = useState<EnfoqueMode>(initialUrlState.enfoque);
  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    initialUrlState.dept
  );

  // Filtros Pestaña 1 (Departamentos)
  const [deptEstadoFilter, setDeptEstadoFilter] = useState<string>('todos');
  const [deptFrescuraFilter, setDeptFrescuraFilter] = useState<string>('todas');
  const [deptSearch, setDeptSearch] = useState<string>('');

  // Filtros Pestaña 2 (Detalle)
  const [practicaEstadoFilter, setPracticaEstadoFilter] = useState<string>('todos');
  const [familiaFilter, setFamiliaFilter] = useState<string>('todas');
  const [prioridadFilter, setPrioridadFilter] = useState<string>(
    initialUrlState.enfoque === 'puerta' ? 'Obligatoria' : 'todas'
  );
  const [compruebaFilter, setCompruebaFilter] = useState<string>('todos');
  const [soloProblemas, setSoloProblemas] = useState<boolean>(
    initialUrlState.enfoque === 'puerta'
  );
  const [practicaSearch, setPracticaSearch] = useState<string>('');
  const [collapsedFamilies, setCollapsedFamilies] = useState<
    Record<string, boolean>
  >({});
  const [selectedPracticaNum, setSelectedPracticaNum] = useState<number>(40);

  // Cargar datos con cascada real -> ejemplo
  useEffect(() => {
    let mounted = true;
    setLoading(true);

    loadBuenasPracticasRaw().then((res) => {
      if (!mounted) return;
      setData(res.payload);
      setInvalidVersion(res.invalidVersion);
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Reaccionar si cambia la URL externamente (ej. al abrir con ?enfoque=puerta o ?enfoque=vigilar)
  useEffect(() => {
    const syncFromLocation = () => {
      const sp = new URLSearchParams(window.location.search);
      const rawEnf = (sp.get('enfoque') || '').toLowerCase();
      if (rawEnf === 'puerta') {
        setEnfoque('puerta');
        setActiveTab('detalle');
        setPrioridadFilter('Obligatoria');
        setSoloProblemas(true);
        setPracticaEstadoFilter('todos');
      } else if (rawEnf === 'vigilar') {
        setEnfoque('vigilar');
        setActiveTab('departamentos');
      }
    };
    window.addEventListener('popstate', syncFromLocation);
    return () => window.removeEventListener('popstate', syncFromLocation);
  }, []);

  const handleSelectTab = (nextTab: ActiveTab, customDeptId?: string) => {
    setActiveTab(nextTab);
    const targetDept = customDeptId || selectedDeptId || 'ai-engineering';
    if (customDeptId) {
      setSelectedDeptId(customDeptId);
    }

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', nextTab);
      if (nextTab === 'detalle') {
        url.searchParams.set('departamento', targetDept);
        setStoreDept(targetDept);
      } else {
        url.searchParams.delete('departamento');
        setStoreDept(null);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleChangeDepartamentoInDetalle = (nextDeptId: string) => {
    setSelectedDeptId(nextDeptId);
    setStoreDept(nextDeptId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('departamento', nextDeptId);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleClearEnfoque = () => {
    setEnfoque(null);
    setPrioridadFilter('todas');
    setSoloProblemas(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('enfoque');
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Mapa rápido del catálogo por número `n` (1..63)
  const catalogoMap = useMemo(() => {
    const map = new Map<number, CatalogoPracticaItem>();
    (data?.bloques?.catalogo || []).forEach((item) => {
      map.set(Number(item.n), item);
    });
    return map;
  }, [data]);

  // Departamentos ordenados: rojo, amarillo, verde, sin-datos
  const sortedFilteredDepartamentos = useMemo(() => {
    const list = [...(data?.bloques?.departamentos || [])];
    return list
      .filter((d) => {
        if (
          deptEstadoFilter !== 'todos' &&
          d.estado_global !== deptEstadoFilter
        ) {
          return false;
        }
        if (deptFrescuraFilter !== 'todas') {
          const fId = d.frescura?.id || 'sin-datos';
          if (fId !== deptFrescuraFilter) return false;
        }
        if (deptSearch.trim()) {
          const q = deptSearch.trim().toLowerCase();
          if (
            !d.nombre.toLowerCase().includes(q) &&
            !d.id.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const oa = ESTADO_GLOBAL_ORDER[a.estado_global] ?? 99;
        const ob = ESTADO_GLOBAL_ORDER[b.estado_global] ?? 99;
        return oa - ob;
      });
  }, [data, deptEstadoFilter, deptFrescuraFilter, deptSearch]);

  // Departamento seleccionado en Detalle y su evaluación
  const activeDeptMeta = useMemo(() => {
    const depts = data?.bloques?.departamentos || [];
    return (
      depts.find((d) => d.id === selectedDeptId) ||
      depts.find((d) => d.id === 'ai-engineering') ||
      depts[0] ||
      null
    );
  }, [data, selectedDeptId]);

  const activeEvaluacion = useMemo(() => {
    if (!activeDeptMeta || !data?.bloques?.evaluaciones) return null;
    return data.bloques.evaluaciones[activeDeptMeta.id] || null;
  }, [data, activeDeptMeta]);

  // Cruzar las 63 prácticas de la evaluación con `catalogo` por `n`
  const mergedPracticas = useMemo(() => {
    if (!activeEvaluacion) return [];
    return (activeEvaluacion.practicas || []).map((evP) => {
      const cat = catalogoMap.get(Number(evP.n));
      return {
        ...evP,
        nombre: cat?.nombre || `Práctica ${evP.n}`,
        familia: cat?.familia || 'General',
        corto: cat?.corto || cat?.familia || 'General',
        prioridad: cat?.prioridad || 'Recomendada',
        por_que: cat?.por_que || '',
      };
    });
  }, [activeEvaluacion, catalogoMap]);

  // Conteos por los 6 estados para las tarjetas filtro de Detalle
  const conteosEstadoDetalle = useMemo(() => {
    const counts: Record<EstadoPractica, number> = {
      falla: 0,
      parcial: 0,
      pendiente: 0,
      excepcion: 0,
      cumple: 0,
      'no-aplica': 0,
    };
    mergedPracticas.forEach((p) => {
      if (counts[p.estado] !== undefined) {
        counts[p.estado] += 1;
      }
    });
    return counts;
  }, [mergedPracticas]);

  // Opciones únicas de `como_se_comprueba`
  const opcionesComprueba = useMemo(() => {
    const set = new Set<string>();
    mergedPracticas.forEach((p) => {
      if (p.como_se_comprueba) set.add(p.como_se_comprueba);
    });
    return Array.from(set);
  }, [mergedPracticas]);

  // Prácticas filtradas en la pestaña Detalle
  const filteredPracticas = useMemo(() => {
    return mergedPracticas.filter((p) => {
      if (
        practicaEstadoFilter !== 'todos' &&
        p.estado !== practicaEstadoFilter
      ) {
        return false;
      }
      if (
        familiaFilter !== 'todas' &&
        p.familia !== familiaFilter &&
        p.corto !== familiaFilter
      ) {
        return false;
      }
      if (prioridadFilter !== 'todas' && p.prioridad !== prioridadFilter) {
        return false;
      }
      if (compruebaFilter !== 'todos') {
        if ((p.como_se_comprueba || 'sin-definir') !== compruebaFilter) {
          return false;
        }
      }
      if (soloProblemas) {
        if (
          p.estado !== 'falla' &&
          p.estado !== 'parcial' &&
          p.estado !== 'pendiente'
        ) {
          return false;
        }
      }
      if (practicaSearch.trim()) {
        const q = practicaSearch.trim().toLowerCase();
        const matchNum = String(p.n) === q || `#${p.n}` === q;
        const matchText =
          p.nombre.toLowerCase().includes(q) ||
          (p.detalle || '').toLowerCase().includes(q) ||
          p.familia.toLowerCase().includes(q);
        if (!matchNum && !matchText) return false;
      }
      return true;
    });
  }, [
    mergedPracticas,
    practicaEstadoFilter,
    familiaFilter,
    prioridadFilter,
    compruebaFilter,
    soloProblemas,
    practicaSearch,
  ]);

  // Práctica seleccionada para el panel lateral de detalle
  const selectedPracticaDetail = useMemo(() => {
    return (
      mergedPracticas.find((p) => p.n === selectedPracticaNum) ||
      filteredPracticas[0] ||
      mergedPracticas[0] ||
      null
    );
  }, [mergedPracticas, filteredPracticas, selectedPracticaNum]);

  // Saltar a una práctica al hacer clic en un chip de «Qué resolver primero»
  const handleJumpToPractica = (num: number) => {
    setSelectedPracticaNum(num);
    const target = mergedPracticas.find((p) => p.n === num);
    if (target) {
      // Asegurar que la familia esté desplegada y no oculta por filtros
      setCollapsedFamilies((prev) => ({ ...prev, [target.familia]: false }));
      if (
        practicaEstadoFilter !== 'todos' &&
        practicaEstadoFilter !== target.estado
      ) {
        setPracticaEstadoFilter('todos');
      }
      if (
        familiaFilter !== 'todas' &&
        familiaFilter !== target.familia &&
        familiaFilter !== target.corto
      ) {
        setFamiliaFilter('todas');
      }
      if (prioridadFilter !== 'todas' && prioridadFilter !== target.prioridad) {
        setPrioridadFilter('todas');
      }
    }
    setTimeout(() => {
      const rowEl = document.getElementById(`practica-row-${num}`);
      if (rowEl) {
        rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-28 bg-surface-2 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-32 bg-surface-2 rounded-xl" />
          ))}
        </div>
        <div className="h-96 bg-surface-2 rounded-xl" />
      </div>
    );
  }

  // Regla estricta: version !== 1 -> aviso y no se dibuja
  if (invalidVersion !== null) {
    return (
      <div className="p-6 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Versión de contrato no compatible</span>
        </div>
        <p className="text-xs">
          El archivo de 19 · Buenas prácticas LLMOps reporta{' '}
          <code className="font-mono">version: {String(invalidVersion)}</code>{' '}
          (se esperaba <code className="font-mono">version: 1</code>). No se
          dibuja la pantalla para evitar errores de interpretación.
        </p>
      </div>
    );
  }

  if (!data || !data.bloques) {
    return (
      <EmptyState
        titulo="Error al cargar 19 · Buenas prácticas LLMOps"
        mensaje="No se encontró el archivo buenas-practicas.json ni su ejemplo."
      />
    );
  }

  const {
    fuente,
    umbrales,
    familias = [],
    departamentos = [],
    alertas = [],
    excepciones = [],
    repositorios,
  } = data.bloques;

  // Título según enfoque activo
  const displayTitle =
    enfoque === 'puerta'
      ? 'Puerta: lo que frena publicar'
      : enfoque === 'vigilar'
      ? 'Vigilar: qué se salió de la regla'
      : data.titulo;

  // Excepciones combinadas y ordenadas por vencimiento
  const sortedExcepciones = [...excepciones].sort((a, b) =>
    String(a.vence || '').localeCompare(String(b.vence || ''))
  );

  return (
    <div className="space-y-6 pb-10">
      {/* 1. Encabezado Oficial (sin KPIs adentro, los 6 KPIs van en la vista Departamentos) */}
      <SectionHeader
        routeId="buenas-practicas"
        numero={19}
        titulo={displayTitle}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={[]}
      />

      {/* Nota obligatoria de bloques.fuente.nota (siempre visible) */}
      {fuente?.nota && (
        <div className="p-3.5 rounded-xl border border-border bg-surface-2/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start sm:items-center gap-2.5 text-text">
            <Info className="w-4 h-4 text-chart-1 shrink-0 mt-0.5 sm:mt-0" />
            <span>{fuente.nota}</span>
          </div>
          {fuente.catalogo && (
            <span className="font-mono text-[11px] text-text-muted shrink-0">
              Catálogo v{fuente.catalogo.version} · Corte {data.hoy}
            </span>
          )}
        </div>
      )}

      {/* Aviso de enfoque si está activo (&enfoque=puerta o &enfoque=vigilar) */}
      {enfoque && (
        <div className="px-3.5 py-2.5 rounded-xl border border-action/40 bg-action/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-text">
            <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase bg-action text-white">
              Enfoque {enfoque}
            </span>
            <span>
              {enfoque === 'puerta'
                ? 'Mostrando Detalle filtrado en prácticas obligatorias en falla o parciales que frenan publicar.'
                : 'Mostrando Departamentos con las alertas activas destacadas arriba.'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearEnfoque}
            className="inline-flex items-center gap-1 text-xs font-semibold text-action hover:underline cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Quitar enfoque</span>
          </button>
        </div>
      )}

      {/* Barra de las 3 Pestañas: 1. Departamentos · 2. Detalle · 3. Excepciones */}
      <div
        role="tablist"
        aria-label="Vistas de Buenas prácticas LLMOps"
        className="border-b border-border flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'departamentos'}
          onClick={() => handleSelectTab('departamentos')}
          className={cn(
            'min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2',
            activeTab === 'departamentos'
              ? 'border-action text-text font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          )}
        >
          <span>1. Departamentos</span>
          <span className="px-1.5 py-0.5 rounded-full text-[11px] font-mono bg-surface-2 border border-border text-text-muted">
            {departamentos.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'detalle'}
          onClick={() => handleSelectTab('detalle')}
          className={cn(
            'min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2',
            activeTab === 'detalle'
              ? 'border-action text-text font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          )}
        >
          <span>2. Detalle</span>
          <span className="px-1.5 py-0.5 rounded-full text-[11px] font-mono bg-surface-2 border border-border text-text-muted">
            {activeDeptMeta?.nombre || 'AI Engineering'}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'excepciones'}
          onClick={() => handleSelectTab('excepciones')}
          className={cn(
            'min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2',
            activeTab === 'excepciones'
              ? 'border-action text-text font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          )}
        >
          <span>3. Excepciones</span>
          <span className="px-1.5 py-0.5 rounded-full text-[11px] font-mono bg-surface-2 border border-border text-text-muted">
            {sortedExcepciones.length}
          </span>
        </button>
      </div>

      {/* ================================================================== */}
      {/* PESTAÑA 1: DEPARTAMENTOS (Vista portafolio)                        */}
      {/* ================================================================== */}
      {activeTab === 'departamentos' && (
        <div className="space-y-6">
          {/* Si &enfoque=vigilar está activo, las alertas van arriba */}
          {enfoque === 'vigilar' && (
            <AlertasActivasPanel
              alertas={alertas}
              onOpenAlert={(deptId, pracNum) => {
                handleSelectTab('detalle', deptId);
                setTimeout(() => handleJumpToPractica(pracNum), 80);
              }}
            />
          )}

          {/* Los 6 KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {(data.kpis || []).map((kpi: KPI) => {
              const isNull = kpi.valor === null || kpi.valor === undefined;
              const valFormatted = isNull
                ? 'sin datos todavía'
                : formatValue(kpi.valor, kpi.unidad, kpi.formato);

              const stateBadge =
                kpi.estado === 'error' ? (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30">
                    ✕ rojo
                  </span>
                ) : kpi.estado === 'alerta' ? (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    ◐ atención
                  </span>
                ) : kpi.estado === 'ok' ? (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    ✓ al día
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-surface-2 text-text-muted border border-border">
                    — neutro
                  </span>
                );

              return (
                <div
                  key={kpi.id}
                  className="p-4 rounded-xl border border-border bg-surface flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="text-xs font-medium text-text-muted leading-snug">
                        {kpi.etiqueta}
                      </span>
                      {stateBadge}
                    </div>
                    <div className="mt-2 font-mono text-2xl font-bold text-text tabular-nums">
                      {valFormatted}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border text-[11px] text-text-muted">
                    {kpi.detalle || 'sin datos todavía'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tabla de los 8 departamentos + Alertas activas al lado */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div
              className={cn(
                'rounded-xl border border-border bg-surface overflow-hidden',
                enfoque === 'vigilar' ? 'xl:col-span-12' : 'xl:col-span-8'
              )}
            >
              {/* Controles y filtros de la tabla de departamentos */}
              <div className="p-4 border-b border-border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-text">
                      Cumplimiento por departamento ({sortedFilteredDepartamentos.length} de{' '}
                      {departamentos.length})
                    </h2>
                    <p className="text-xs text-text-muted mt-0.5">
                      Ordenados por prioridad: rojo, amarillo, verde y sin datos. Haz clic en un departamento para abrir su detalle.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Buscador */}
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 text-text-faint absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={deptSearch}
                      onChange={(e) => setDeptSearch(e.target.value)}
                      placeholder="Buscar departamento..."
                      aria-label="Buscar departamento"
                      className="w-full h-9 pl-8 pr-3 rounded-lg bg-surface-2 border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:ring-1 focus:ring-action"
                    />
                  </div>

                  {/* Filtro por estado global */}
                  <select
                    aria-label="Filtrar por estado global"
                    value={deptEstadoFilter}
                    onChange={(e) => setDeptEstadoFilter(e.target.value)}
                    className="h-9 px-2.5 rounded-lg bg-surface-2 border border-border text-xs text-text focus:outline-hidden focus:ring-1 focus:ring-action"
                  >
                    <option value="todos">Estado global: Todos</option>
                    <option value="rojo">✕ En rojo</option>
                    <option value="amarillo">◐ Amarillo</option>
                    <option value="verde">✓ Verde</option>
                    <option value="sin-datos">— Sin datos todavía</option>
                  </select>

                  {/* Filtro por frescura */}
                  <select
                    aria-label="Filtrar por frescura"
                    value={deptFrescuraFilter}
                    onChange={(e) => setDeptFrescuraFilter(e.target.value)}
                    className="h-9 px-2.5 rounded-lg bg-surface-2 border border-border text-xs text-text focus:outline-hidden focus:ring-1 focus:ring-action"
                  >
                    <option value="todas">Frescura: Todas</option>
                    <option value="al-dia">Al día (≤ {umbrales.frescura_dias.al_dia} d)</option>
                    <option value="atrasado">Atrasado (≤ {umbrales.frescura_dias.atrasado} d)</option>
                    <option value="vencido">Vencido (&gt; {umbrales.frescura_dias.atrasado} d)</option>
                    <option value="sin-datos">Sin datos todavía</option>
                  </select>
                </div>
              </div>

              {/* Tabla desplazable horizontalmente en móvil (390 px) */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[820px]">
                  <thead className="bg-surface-2 text-text-muted border-b border-border">
                    <tr>
                      <th className="px-3.5 py-3 font-semibold">Departamento</th>
                      <th className="px-3.5 py-3 font-semibold">Estado global</th>
                      <th className="px-3.5 py-3 font-semibold min-w-[155px]">
                        Cumplimiento
                      </th>
                      <th className="px-3.5 py-3 font-semibold">
                        Obligatorias en falla
                      </th>
                      <th className="px-3.5 py-3 font-semibold">Parciales</th>
                      <th className="px-3.5 py-3 font-semibold">
                        Excepciones (act. / vencer)
                      </th>
                      <th className="px-3.5 py-3 font-semibold">Pendientes</th>
                      <th className="px-3.5 py-3 font-semibold">
                        Última revisión
                      </th>
                      <th className="px-3.5 py-3 font-semibold">Frescura</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {sortedFilteredDepartamentos.map((dept) => {
                      const isMedido = dept.estado === 'medido';
                      const dotColor = getDepartmentDotColor(dept.id, modo);
                      const pctNum =
                        dept.cumplimiento !== null &&
                        dept.cumplimiento !== undefined
                          ? Math.round(dept.cumplimiento * 1000) / 10
                          : null;

                      return (
                        <tr
                          key={dept.id}
                          onClick={() => handleSelectTab('detalle', dept.id)}
                          className={cn(
                            'transition-colors cursor-pointer',
                            isMedido
                              ? 'hover:bg-surface-2/70'
                              : 'hover:bg-surface-2/40 text-text-muted'
                          )}
                        >
                          <td className="px-3.5 py-3.5 font-medium text-text">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor: isMedido
                                    ? dotColor
                                    : '#737373',
                                }}
                              />
                              <span>{dept.nombre}</span>
                            </div>
                          </td>

                          <td className="px-3.5 py-3.5">
                            <GlobalEstadoBadge
                              estadoGlobal={dept.estado_global}
                              etiqueta={dept.etiqueta_global}
                            />
                          </td>

                          <td className="px-3.5 py-3.5">
                            {pctNum !== null ? (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between font-mono text-xs font-semibold text-text">
                                  <span>
                                    {formatCumplimientoPct(dept.cumplimiento)}
                                  </span>
                                  {dept.resumen && (
                                    <span className="text-[10px] font-normal text-text-muted">
                                      {dept.resumen.cumple}✓ · {dept.resumen.parcial}◐ · {dept.resumen.falla}✕
                                    </span>
                                  )}
                                </div>
                                <div className="w-full h-2 rounded-full bg-surface-2 overflow-hidden">
                                  <div
                                    className={cn(
                                      'h-full rounded-full',
                                      dept.estado_global === 'rojo'
                                        ? 'bg-red-500'
                                        : dept.estado_global === 'amarillo'
                                        ? 'bg-amber-500'
                                        : 'bg-emerald-500'
                                    )}
                                    style={{
                                      width: `${Math.min(100, Math.max(0, pctNum))}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="text-text-muted font-mono text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          <td className="px-3.5 py-3.5 font-mono">
                            {!isMedido ? (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            ) : dept.obligatorias_en_falla &&
                              dept.obligatorias_en_falla.length > 0 ? (
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="font-bold text-red-600 dark:text-red-400 mr-1">
                                  ✕ {dept.obligatorias_en_falla.length}:
                                </span>
                                {dept.obligatorias_en_falla.map((n) => (
                                  <span
                                    key={n}
                                    className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30"
                                  >
                                    #{n}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-text-muted">0</span>
                            )}
                          </td>

                          <td className="px-3.5 py-3.5 font-mono">
                            {dept.resumen?.parcial !== null &&
                            dept.resumen?.parcial !== undefined ? (
                              <span className="text-amber-700 dark:text-amber-300 font-semibold">
                                ◐ {dept.resumen.parcial}
                              </span>
                            ) : (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          <td className="px-3.5 py-3.5 font-mono">
                            {dept.excepciones_activas !== null &&
                            dept.excepciones_activas !== undefined ? (
                              <span>
                                {dept.excepciones_activas} act. /{' '}
                                {dept.excepciones_por_vencer ?? 0} por vencer
                              </span>
                            ) : (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          <td className="px-3.5 py-3.5 font-mono">
                            {dept.pendientes !== null &&
                            dept.pendientes !== undefined ? (
                              <span>{dept.pendientes}</span>
                            ) : (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          <td className="px-3.5 py-3.5 font-mono">
                            {dept.fecha ? (
                              <div>
                                <div className="text-text">{dept.fecha}</div>
                                {dept.via && (
                                  <div className="text-[10px] text-text-muted">
                                    vía {dept.via}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          <td className="px-3.5 py-3.5">
                            {dept.frescura ? (
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono border',
                                  dept.frescura.id === 'al-dia'
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                                    : dept.frescura.id === 'atrasado'
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                                    : 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30'
                                )}
                              >
                                {dept.frescura.etiqueta}
                              </span>
                            ) : (
                              <span className="text-text-muted font-mono text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Al lado: «Alertas activas» (cuando no está arriba por enfoque=vigilar) */}
            {enfoque !== 'vigilar' && (
              <div className="xl:col-span-4">
                <AlertasActivasPanel
                  alertas={alertas}
                  onOpenAlert={(deptId, pracNum) => {
                    handleSelectTab('detalle', deptId);
                    setTimeout(() => handleJumpToPractica(pracNum), 80);
                  }}
                />
              </div>
            )}
          </div>

          {/* Debajo: Tarjeta «Repositorios externos» con bloques.repositorios.nota en estado vacío */}
          <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-text-muted" />
                <h2 className="text-sm font-semibold text-text">
                  Repositorios externos
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-surface-2 text-text-muted border border-border">
                — {repositorios?.estado || 'sin datos todavía'}
              </span>
            </div>
            <EmptyState
              titulo="Repositorios externos · sin datos todavía"
              mensaje={
                repositorios?.nota ||
                'Los repositorios externos se suman en el alcance Proyectos cuando corran con la oficina.'
              }
              icono={<FolderGit2 className="w-5 h-5" />}
            />
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* PESTAÑA 2: DETALLE (Vista por departamento)                        */}
      {/* ================================================================== */}
      {activeTab === 'detalle' && (
        <div className="space-y-6">
          {/* Selector de departamento */}
          <div className="p-4 rounded-xl border border-border bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="select-dept-buenas-practicas"
                className="text-xs font-semibold text-text-muted"
              >
                Departamento:
              </label>
              <select
                id="select-dept-buenas-practicas"
                value={activeDeptMeta?.id || 'ai-engineering'}
                onChange={(e) =>
                  handleChangeDepartamentoInDetalle(e.target.value)
                }
                className="h-10 px-3 rounded-lg bg-surface-2 border border-border text-xs sm:text-sm font-semibold text-text focus:outline-hidden focus:ring-2 focus:ring-action"
              >
                {departamentos.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nombre}{' '}
                    {d.estado === 'medido'
                      ? `(${formatCumplimientoPct(d.cumplimiento)})`
                      : '— sin datos todavía'}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => handleSelectTab('departamentos')}
              className="text-xs font-medium text-text-muted hover:text-text cursor-pointer self-start sm:self-auto"
            >
              ← Ver tabla de los 8 departamentos
            </button>
          </div>

          {/* Si el departamento elegido no tiene evaluación -> estado vacío honesto */}
          {!activeDeptMeta ||
          activeDeptMeta.estado !== 'medido' ||
          !activeEvaluacion ? (
            <div className="rounded-xl border border-border bg-surface p-6">
              <EmptyState
                titulo={`${
                  activeDeptMeta?.nombre || 'Departamento'
                } · sin datos todavía`}
                mensaje="Este departamento aún no ha sido medido contra las 63 prácticas LLMOps. No se inventa ninguna cifra; sus resultados aparecerán aquí cuando se registre su evaluación."
              />
            </div>
          ) : (
            <>
              {/* Cabecera del departamento medido */}
              <div className="p-5 rounded-xl border border-border bg-surface space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg sm:text-xl font-bold text-text">
                        {activeDeptMeta.nombre}
                      </h2>
                      <GlobalEstadoBadge
                        estadoGlobal={activeDeptMeta.estado_global}
                        etiqueta={activeDeptMeta.etiqueta_global}
                      />
                      {activeDeptMeta.frescura && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          {activeDeptMeta.frescura.etiqueta}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-muted">
                      {activeEvaluacion.nota}
                    </p>
                    {activeEvaluacion.origen && (
                      <div className="text-[11px] font-mono text-text-faint">
                        Origen: {activeEvaluacion.origen}
                      </div>
                    )}
                  </div>

                  {/* Métricas de cabecera: cumplimiento, última revisión y vía, tendencia */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
                    <div className="p-3 rounded-lg border border-border bg-surface-2/40">
                      <div className="text-[11px] text-text-muted">
                        Cumplimiento ponderado
                      </div>
                      <div className="font-mono text-xl font-bold text-text mt-0.5">
                        {formatCumplimientoPct(activeDeptMeta.cumplimiento)}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg border border-border bg-surface-2/40">
                      <div className="text-[11px] text-text-muted">
                        Última revisión y vía
                      </div>
                      <div className="font-mono text-sm font-semibold text-text mt-1">
                        {activeEvaluacion.fecha} · vía {activeEvaluacion.via}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg border border-border bg-surface-2/40">
                      <div className="text-[11px] text-text-muted">
                        Tendencia (historial)
                      </div>
                      <div className="font-mono text-xs font-semibold text-text mt-1">
                        {activeEvaluacion.historial.length <= 1
                          ? 'una sola medición'
                          : `${activeEvaluacion.historial.length} mediciones`}
                      </div>
                      {activeEvaluacion.historial.length === 1 && (
                        <div className="text-[10px] text-text-muted font-mono">
                          {activeEvaluacion.historial[0].fecha} ({formatCumplimientoPct(activeEvaluacion.historial[0].cumplimiento)})
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 6 Tarjetas de conteo por estado que filtran la tabla */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
                  {(
                    [
                      'falla',
                      'parcial',
                      'pendiente',
                      'excepcion',
                      'cumple',
                      'no-aplica',
                    ] as EstadoPractica[]
                  ).map((estKey) => {
                    const meta = ESTADO_PRACTICA_META[estKey];
                    const count = conteosEstadoDetalle[estKey] ?? 0;
                    const isSelected = practicaEstadoFilter === estKey;

                    return (
                      <button
                        key={estKey}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setPracticaEstadoFilter(
                            isSelected ? 'todos' : estKey
                          )
                        }
                        className={cn(
                          'p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5',
                          isSelected
                            ? 'ring-2 ring-action border-action bg-surface-2'
                            : 'border-border bg-surface hover:bg-surface-2/60'
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-text">
                            {meta.label}
                          </span>
                          <span
                            className={cn(
                              'px-1.5 py-0.2 rounded text-[11px] font-mono font-bold border',
                              meta.badgeClass
                            )}
                          >
                            {meta.symbol}
                          </span>
                        </div>
                        <div className="font-mono text-2xl font-bold text-text tabular-nums">
                          {count}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* «Qué resolver primero», con los números como chips que llevan a la fila */}
              {activeEvaluacion.que_resolver_primero &&
                activeEvaluacion.que_resolver_primero.length > 0 && (
                  <div className="p-5 rounded-xl border border-border bg-surface space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-text">
                        Qué resolver primero en {activeDeptMeta.nombre}
                      </h3>
                      <span className="text-xs text-text-muted">
                        Toca el chip de una práctica para ir a su fila y ver su detalle
                      </span>
                    </div>

                    <div className="divide-y divide-border rounded-lg border border-border">
                      {activeEvaluacion.que_resolver_primero.map((item) => (
                        <div
                          key={item.orden}
                          className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-start sm:items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-surface-2 border border-border font-mono font-bold text-text flex items-center justify-center shrink-0">
                              {item.orden}
                            </span>
                            <div>
                              <span className="font-semibold text-text">
                                {item.accion}
                              </span>
                              {item.junto_con && (
                                <span className="ml-2 px-2 py-0.5 rounded bg-surface-2 border border-border font-mono text-[11px] text-text-muted">
                                  junto con {item.junto_con}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.practicas.map((n) => {
                              const pInfo = mergedPracticas.find(
                                (p) => p.n === n
                              );
                              const est = pInfo?.estado || 'falla';
                              const meta =
                                ESTADO_PRACTICA_META[est] ||
                                ESTADO_PRACTICA_META.falla;
                              return (
                                <button
                                  key={n}
                                  type="button"
                                  onClick={() => handleJumpToPractica(n)}
                                  title={
                                    pInfo
                                      ? `#${n} · ${pInfo.nombre} (${meta.label})`
                                      : `Ir a práctica #${n}`
                                  }
                                  className={cn(
                                    'px-2.5 py-1 rounded-md font-mono text-xs font-semibold border transition cursor-pointer hover:opacity-90',
                                    meta.badgeClass
                                  )}
                                >
                                  {meta.symbol} #{n}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Tabla «Prácticas por familia» (10 grupos plegables) + Panel de detalle de la práctica */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Columna izquierda (8 cols): Filtros y Tabla agrupada en las 10 familias */}
                <div className="xl:col-span-8 rounded-xl border border-border bg-surface overflow-hidden">
                  <div className="p-4 border-b border-border space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-text">
                          Prácticas por familia ({filteredPracticas.length} de{' '}
                          {mergedPracticas.length})
                        </h3>
                        <p className="text-xs text-text-muted mt-0.5">
                          10 familias plegables · Dentro de cada familia van las Obligatorias primero.
                        </p>
                      </div>

                      {(practicaEstadoFilter !== 'todos' ||
                        familiaFilter !== 'todas' ||
                        prioridadFilter !== 'todas' ||
                        compruebaFilter !== 'todos' ||
                        soloProblemas ||
                        practicaSearch.trim()) && (
                        <button
                          type="button"
                          onClick={() => {
                            setPracticaEstadoFilter('todos');
                            setFamiliaFilter('todas');
                            setPrioridadFilter('todas');
                            setCompruebaFilter('todos');
                            setSoloProblemas(false);
                            setPracticaSearch('');
                          }}
                          className="text-xs font-semibold text-action hover:underline cursor-pointer"
                        >
                          Limpiar filtros
                        </button>
                      )}
                    </div>

                    {/* Controles de filtrado */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative flex-1 min-w-[170px]">
                        <Search className="w-3.5 h-3.5 text-text-faint absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={practicaSearch}
                          onChange={(e) => setPracticaSearch(e.target.value)}
                          placeholder="Buscar por número, nombre o detalle..."
                          aria-label="Buscar práctica"
                          className="w-full h-9 pl-8 pr-3 rounded-lg bg-surface-2 border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:ring-1 focus:ring-action"
                        />
                      </div>

                      {/* Filtro Familia */}
                      <select
                        aria-label="Filtrar por familia"
                        value={familiaFilter}
                        onChange={(e) => setFamiliaFilter(e.target.value)}
                        className="h-9 px-2.5 rounded-lg bg-surface-2 border border-border text-xs text-text"
                      >
                        <option value="todas">Familia: Todas (10)</option>
                        {familias.map((f) => (
                          <option key={f.nombre} value={f.nombre}>
                            {f.corto} ({f.nombre})
                          </option>
                        ))}
                      </select>

                      {/* Filtro Prioridad */}
                      <select
                        aria-label="Filtrar por prioridad"
                        value={prioridadFilter}
                        onChange={(e) => setPrioridadFilter(e.target.value)}
                        className="h-9 px-2.5 rounded-lg bg-surface-2 border border-border text-xs text-text"
                      >
                        <option value="todas">Prioridad: Todas</option>
                        <option value="Obligatoria">Obligatoria</option>
                        <option value="Recomendada">Recomendada</option>
                        <option value="Según el proyecto">
                          Según el proyecto
                        </option>
                      </select>

                      {/* Filtro Cómo se comprueba */}
                      <select
                        aria-label="Filtrar por cómo se comprueba"
                        value={compruebaFilter}
                        onChange={(e) => setCompruebaFilter(e.target.value)}
                        className="h-9 px-2.5 rounded-lg bg-surface-2 border border-border text-xs text-text"
                      >
                        <option value="todos">Comprobación: Todas</option>
                        {opcionesComprueba.map((op) => (
                          <option key={op} value={op}>
                            {op}
                          </option>
                        ))}
                      </select>

                      {/* Toggle Solo problemas */}
                      <button
                        type="button"
                        aria-pressed={soloProblemas}
                        onClick={() => setSoloProblemas(!soloProblemas)}
                        className={cn(
                          'h-9 px-3 rounded-lg border text-xs font-medium transition cursor-pointer',
                          soloProblemas
                            ? 'bg-action text-white border-action font-semibold'
                            : 'bg-surface-2 text-text-muted border-border hover:text-text'
                        )}
                      >
                        Solo problemas
                      </button>
                    </div>
                  </div>

                  {/* Grupos plegables por cada una de las 10 familias */}
                  <div className="divide-y divide-border">
                    {activeEvaluacion.familias.map((famMeta) => {
                      const famPracticas = filteredPracticas
                        .filter(
                          (p) =>
                            p.familia === famMeta.nombre ||
                            p.corto === famMeta.corto
                        )
                        .sort((a, b) => {
                          const ra = PRIORIDAD_RANK[a.prioridad] ?? 9;
                          const rb = PRIORIDAD_RANK[b.prioridad] ?? 9;
                          if (ra !== rb) return ra - rb;
                          return a.n - b.n;
                        });

                      if (
                        famPracticas.length === 0 &&
                        (familiaFilter !== 'todas' ||
                          practicaEstadoFilter !== 'todos' ||
                          prioridadFilter !== 'todas' ||
                          compruebaFilter !== 'todos' ||
                          soloProblemas ||
                          practicaSearch.trim())
                      ) {
                        return null;
                      }

                      const isCollapsed = Boolean(
                        collapsedFamilies[famMeta.nombre]
                      );

                      return (
                        <div key={famMeta.nombre}>
                          {/* Cabecera plegable de la familia con su conteo */}
                          <button
                            type="button"
                            aria-expanded={!isCollapsed}
                            onClick={() =>
                              setCollapsedFamilies((prev) => ({
                                ...prev,
                                [famMeta.nombre]: !prev[famMeta.nombre],
                              }))
                            }
                            className="w-full px-4 py-3 bg-surface-2/60 hover:bg-surface-2 flex flex-wrap items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              {isCollapsed ? (
                                <ChevronRight className="w-4 h-4 text-text-muted shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-text-muted shrink-0" />
                              )}
                              <span className="text-xs sm:text-sm font-bold text-text">
                                {famMeta.corto}
                              </span>
                              <span className="text-xs text-text-muted hidden sm:inline">
                                · {famMeta.nombre}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-surface border border-border text-text">
                                {famMeta.total}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                              {famMeta.cumple > 0 && (
                                <span className="text-emerald-700 dark:text-emerald-300">
                                  ✓ {famMeta.cumple}
                                </span>
                              )}
                              {famMeta.parcial > 0 && (
                                <span className="text-amber-700 dark:text-amber-300">
                                  ◐ {famMeta.parcial}
                                </span>
                              )}
                              {famMeta.falla > 0 && (
                                <span className="text-red-700 dark:text-red-300 font-semibold">
                                  ✕ {famMeta.falla}
                                </span>
                              )}
                              {famMeta['no-aplica'] > 0 && (
                                <span className="text-text-muted">
                                  — {famMeta['no-aplica']}
                                </span>
                              )}
                            </div>
                          </button>

                          {!isCollapsed && (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs min-w-[640px]">
                                <thead className="bg-surface text-text-muted border-b border-border text-[11px]">
                                  <tr>
                                    <th className="px-3.5 py-2 w-12 text-right font-semibold">
                                      #
                                    </th>
                                    <th className="px-3.5 py-2 font-semibold">
                                      Práctica
                                    </th>
                                    <th className="px-3.5 py-2 font-semibold">
                                      Prioridad
                                    </th>
                                    <th className="px-3.5 py-2 font-semibold">
                                      Estado
                                    </th>
                                    <th className="px-3.5 py-2 font-semibold">
                                      Cómo se comprueba
                                    </th>
                                    <th className="px-3.5 py-2 font-semibold">
                                      Qué hay o qué falta
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                  {famPracticas.map((p) => {
                                    const isOblig =
                                      p.prioridad === 'Obligatoria';
                                    const isSelectedRow =
                                      selectedPracticaDetail?.n === p.n;
                                    return (
                                      <tr
                                        key={p.n}
                                        id={`practica-row-${p.n}`}
                                        onClick={() =>
                                          setSelectedPracticaNum(p.n)
                                        }
                                        className={cn(
                                          'transition-colors cursor-pointer',
                                          isSelectedRow
                                            ? 'bg-action/10'
                                            : 'hover:bg-surface-2/50'
                                        )}
                                      >
                                        <td className="px-3.5 py-2.5 font-mono text-right text-text-muted tabular-nums">
                                          {p.n}
                                        </td>
                                        <td className="px-3.5 py-2.5 text-text">
                                          <span
                                            className={cn(
                                              isOblig
                                                ? 'font-semibold'
                                                : 'font-normal'
                                            )}
                                          >
                                            {p.nombre}
                                          </span>
                                        </td>
                                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                                          {isOblig ? (
                                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-surface-2 border border-text/30 text-text">
                                              Obligatoria
                                            </span>
                                          ) : (
                                            <span className="text-text-muted">
                                              {p.prioridad}
                                            </span>
                                          )}
                                        </td>
                                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                                          <PracticaEstadoBadge
                                            estado={p.estado}
                                          />
                                        </td>
                                        <td className="px-3.5 py-2.5 font-mono text-[11px] text-text-muted whitespace-nowrap">
                                          {p.como_se_comprueba || '—'}
                                        </td>
                                        <td className="px-3.5 py-2.5 text-text-muted max-w-xs truncate">
                                          {p.detalle || 'sin datos todavía'}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Columna derecha (4 cols): Panel de detalle de la práctica seleccionada */}
                <div className="xl:col-span-4 xl:sticky xl:top-20 rounded-xl border border-border bg-surface p-5 space-y-4">
                  {selectedPracticaDetail ? (
                    <>
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-border">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-2 border border-border text-text">
                              Práctica #{selectedPracticaDetail.n}
                            </span>
                            <span className="text-xs text-text-muted">
                              {selectedPracticaDetail.corto}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-text mt-2 leading-snug">
                            {selectedPracticaDetail.nombre}
                          </h3>
                        </div>
                        <PracticaEstadoBadge
                          estado={selectedPracticaDetail.estado}
                        />
                      </div>

                      <dl className="space-y-3 text-xs">
                        <div className="flex items-center justify-between py-1.5 border-b border-border/60">
                          <dt className="text-text-muted">Familia</dt>
                          <dd className="font-medium text-text text-right">
                            {selectedPracticaDetail.familia}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-1.5 border-b border-border/60">
                          <dt className="text-text-muted">Prioridad</dt>
                          <dd className="font-semibold text-text">
                            {selectedPracticaDetail.prioridad} (peso{' '}
                            {umbrales.pesos[selectedPracticaDetail.prioridad] ??
                              1}
                            )
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-1.5 border-b border-border/60">
                          <dt className="text-text-muted">Cómo se comprueba</dt>
                          <dd className="font-mono text-text">
                            {selectedPracticaDetail.como_se_comprueba ||
                              'No aplica'}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-1.5 border-b border-border/60">
                          <dt className="text-text-muted">Fecha de medición</dt>
                          <dd className="font-mono text-text">
                            {activeEvaluacion.fecha} ({activeEvaluacion.via})
                          </dd>
                        </div>

                        <div className="space-y-1 pt-1">
                          <dt className="font-semibold text-text">
                            Por qué importa
                          </dt>
                          <dd className="text-text-muted leading-relaxed bg-surface-2/50 p-3 rounded-lg border border-border">
                            {selectedPracticaDetail.por_que}
                          </dd>
                        </div>

                        <div className="space-y-1 pt-1">
                          <dt className="font-semibold text-text">
                            Qué hay o qué falta en {activeDeptMeta.nombre}
                          </dt>
                          <dd className="text-text leading-relaxed bg-surface-2/50 p-3 rounded-lg border border-border">
                            {selectedPracticaDetail.detalle ||
                              'sin datos todavía'}
                          </dd>
                        </div>

                        {selectedPracticaDetail.excepcion && (
                          <div className="space-y-1 pt-1">
                            <dt className="font-semibold text-purple-700 dark:text-purple-300">
                              ◇ Excepción registrada
                            </dt>
                            <dd className="text-text leading-relaxed bg-purple-500/10 p-3 rounded-lg border border-purple-500/30 space-y-1">
                              <div>
                                <strong>Motivo:</strong>{' '}
                                {selectedPracticaDetail.excepcion.motivo}
                              </div>
                              {selectedPracticaDetail.excepcion.vence && (
                                <div className="font-mono text-[11px]">
                                  Vence: {selectedPracticaDetail.excepcion.vence}
                                </div>
                              )}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </>
                  ) : (
                    <EmptyState
                      titulo="Selecciona una práctica"
                      mensaje="Haz clic en cualquier fila de la tabla para inspeccionar por qué importa y qué falta."
                    />
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* PESTAÑA 3: EXCEPCIONES (Registro ordenado por vencimiento)         */}
      {/* ================================================================== */}
      {activeTab === 'excepciones' && (
        <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-text">
                Registro de excepciones ordenadas por vencimiento
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                Prácticas con dispensa temporal justificada y fecha de caducidad
                (alerta a los {umbrales.excepcion_por_vencer_dias} días o menos).
              </p>
            </div>
            <span className="font-mono text-xs text-text-muted">
              {sortedExcepciones.length} registradas
            </span>
          </div>

          {sortedExcepciones.length === 0 ? (
            <EmptyState
              titulo="Sin excepciones registradas"
              mensaje="Hoy ningún departamento tiene excepciones activas ni por vencer. Cuando una práctica no pueda cumplirse temporalmente y Juanse apruebe una excepción con fecha de vencimiento, aparecerá aquí ordenada por proximidad de caducidad."
              icono={<FileText className="w-5 h-5" />}
            />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="bg-surface-2 text-text-muted border-b border-border">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Departamento</th>
                    <th className="px-3.5 py-2.5 font-semibold">Práctica</th>
                    <th className="px-3.5 py-2.5 font-semibold">Motivo</th>
                    <th className="px-3.5 py-2.5 font-semibold">Vencimiento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sortedExcepciones.map((ex, idx) => (
                    <tr key={idx}>
                      <td className="px-3.5 py-2.5 font-medium text-text">
                        {ex.departamento || '—'}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-text">
                        #{ex.practica} {ex.nombre || ''}
                      </td>
                      <td className="px-3.5 py-2.5 text-text-muted">
                        {ex.motivo}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-text">
                        {ex.vence}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* PIE FIJO: Leyenda de estados, frescura y regla de cumplimiento     */}
      {/* ================================================================== */}
      <footer className="p-5 rounded-xl border border-border bg-surface space-y-4 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 1. Leyenda de estados (color + símbolo) */}
          <div className="space-y-2">
            <h3 className="font-semibold text-text uppercase tracking-wider text-[11px] font-mono">
              Leyenda de estados
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              <PracticaEstadoBadge estado="cumple" />
              <PracticaEstadoBadge estado="parcial" />
              <PracticaEstadoBadge estado="falla" />
              <PracticaEstadoBadge estado="excepcion" />
              <PracticaEstadoBadge estado="pendiente" />
              <PracticaEstadoBadge estado="no-aplica" />
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-surface-2 text-text-muted border border-border">
                — sin datos todavía
              </span>
            </div>
          </div>

          {/* 2. Leyenda de frescura (umbrales.frescura_dias) */}
          <div className="space-y-2">
            <h3 className="font-semibold text-text uppercase tracking-wider text-[11px] font-mono">
              Frescura de la medición
            </h3>
            <p className="text-text-muted leading-relaxed">
              <strong className="text-text">Al día:</strong> ≤{' '}
              {umbrales.frescura_dias.al_dia} días ·{' '}
              <strong className="text-text">Atrasado:</strong>{' '}
              {umbrales.frescura_dias.al_dia + 1} a{' '}
              {umbrales.frescura_dias.atrasado} días ·{' '}
              <strong className="text-text">Vencido:</strong> &gt;{' '}
              {umbrales.frescura_dias.atrasado} días. Confirmación manual cada{' '}
              {umbrales.confirmacion_manual_dias} días; aviso de excepción a los{' '}
              {umbrales.excepcion_por_vencer_dias} días.
            </p>
          </div>

          {/* 3. Regla del cumplimiento (umbrales.pesos) */}
          <div className="space-y-2">
            <h3 className="font-semibold text-text uppercase tracking-wider text-[11px] font-mono">
              Regla del cumplimiento ponderado
            </h3>
            <p className="text-text-muted leading-relaxed">
              Pesos por prioridad:{' '}
              {Object.entries(umbrales.pesos).map(([k, v], idx) => (
                <React.Fragment key={k}>
                  {idx > 0 && ' · '}
                  <strong className="text-text">{k}</strong> ={' '}
                  <span className="font-mono">{v}</span>
                </React.Fragment>
              ))}
              . <code className="font-mono">cumple</code> suma 100 % del peso,{' '}
              <code className="font-mono">parcial</code> suma 50 %,{' '}
              <code className="font-mono">falla</code> suma 0 % y{' '}
              <code className="font-mono">no-aplica</code> se excluye del
              denominador.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Subcomponente: Panel de Alertas Activas                                    */
/* -------------------------------------------------------------------------- */

const AlertasActivasPanel: React.FC<{
  alertas: AlertaPracticaItem[];
  onOpenAlert: (deptId: string, practicaNum: number) => void;
}> = ({ alertas, onOpenAlert }) => {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          <h2 className="text-sm font-semibold text-text">Alertas activas</h2>
        </div>
        <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30">
          {alertas.length}
        </span>
      </div>

      {alertas.length === 0 ? (
        <EmptyState
          titulo="Sin alertas activas"
          mensaje="No hay prácticas obligatorias en falla ni mediciones vencidas."
        />
      ) : (
        <div className="space-y-2.5">
          {alertas.map((al, idx) => (
            <button
              key={`${al.departamento}-${al.practica}-${idx}`}
              type="button"
              onClick={() => onOpenAlert(al.departamento, al.practica)}
              className="w-full p-3.5 rounded-xl border border-red-500/35 bg-red-500/10 hover:bg-red-500/15 text-left transition cursor-pointer space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-300">
                  <span aria-hidden="true">✕</span>
                  <span>{al.titulo}</span>
                </span>
                <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-surface border border-border text-text shrink-0">
                  #{al.practica}
                </span>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                {al.detalle}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
