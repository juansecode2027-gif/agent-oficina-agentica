import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Info,
  FolderGit2,
  ShieldAlert,
  FileText,
  X,
  CheckCircle2,
  XCircle,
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
/* Tipos del Contrato 19 · Buenas prácticas LLMOps (con campos ampliados)     */
/* -------------------------------------------------------------------------- */

export type EstadoPractica =
  | 'cumple'
  | 'parcial'
  | 'falla'
  | 'no-aplica'
  | 'excepcion'
  | 'pendiente';

export type EstadoGlobalDept = 'rojo' | 'amarillo' | 'verde' | 'sin-datos';

export interface ExplicacionPractica {
  tecnica: string;
  sencilla: string;
  si_se_cumple: string;
  si_no_se_cumple: string;
  como_se_hace?: string[] | null;
}

export interface CatalogoPracticaItem {
  n: number;
  nombre: string;
  familia: string;
  corto: string;
  prioridad: 'Obligatoria' | 'Recomendada' | 'Según el proyecto' | string;
  por_que: string;
  explicacion?: ExplicacionPractica | null;
}

export interface FamiliaCatalogoMeta {
  nombre: string;
  corto: string;
}

export interface FrescuraInfo {
  id: string;
  etiqueta: string;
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
  frescura: FrescuraInfo | null;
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
  // Campos nuevos del complemento
  responsable?: string | null;
  perfil?: string[] | null;
  commit?: string | null;
  version_politica?: string | null;
  advertencias?: number | null;
  variacion_puntos?: number | null;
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
    n?: number;
    razon?: string;
    motivo?: string;
    responsable?: string;
    aprobada_por?: string;
    vence?: string;
    quedan_dias?: number;
    dias_restantes?: number;
    por_vencer?: boolean;
  } | null;
  // Campos nuevos del complemento
  fecha_revision?: string | null;
  frescura?: FrescuraInfo | null;
  evidencia?: string | null;
  ultimo_cambio?: string | null;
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
  n?: number;
  practica?: number;
  nombre?: string;
  razon?: string;
  motivo?: string;
  responsable?: string;
  aprobada_por?: string;
  vence: string;
  quedan_dias?: number;
  dias_restantes?: number;
  por_vencer?: boolean;
}

export interface EvaluacionDepartamento {
  fecha: string;
  via: string;
  nota: string;
  origen: string;
  commit?: string | null;
  version_politica?: string | null;
  responsable?: string | null;
  perfil?: string[] | null;
  advertencias?: number | null;
  variacion_puntos?: number | null;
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
  practica: number | null;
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
    badgeClass: 'bg-surface-2 text-text-muted border-border',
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
          <span>{etiqueta || 'En amarillo'}</span>
        </span>
      );
    case 'verde':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 whitespace-nowrap">
          <span aria-hidden="true">✓</span>
          <span>{etiqueta || 'En verde'}</span>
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

export const FrescuraBadge: React.FC<{
  frescura: FrescuraInfo | null | undefined;
  isNoAplica?: boolean;
}> = ({ frescura, isNoAplica }) => {
  if (isNoAplica) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-surface-2 text-text-muted border border-border whitespace-nowrap">
        —
      </span>
    );
  }
  if (!frescura) {
    return (
      <span className="text-text-muted font-mono text-[11px] whitespace-nowrap">
        sin datos todavía
      </span>
    );
  }
  const cls =
    frescura.id === 'al-dia'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
      : frescura.id === 'atrasado'
      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
      : 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30';

  const sym =
    frescura.id === 'al-dia' ? '✓' : frescura.id === 'atrasado' ? '◐' : '✕';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border whitespace-nowrap',
        cls
      )}
    >
      <span aria-hidden="true">{sym}</span>
      <span>{frescura.etiqueta}</span>
    </span>
  );
};

export const PrioridadBadge: React.FC<{ prioridad: string }> = ({ prioridad }) => {
  if (prioridad === 'Obligatoria') {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-text text-surface border border-text whitespace-nowrap">
        Obligatoria
      </span>
    );
  }
  if (prioridad === 'Recomendada') {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-surface text-text border border-border whitespace-nowrap">
        Recomendada
      </span>
    );
  }
  return (
    <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-surface text-text-muted border border-dashed border-border whitespace-nowrap">
      {prioridad}
    </span>
  );
};

function formatCumplimientoPct(val: number | null | undefined): string {
  if (val === null || val === undefined) return 'sin datos todavía';
  const pct = val <= 1 && val > 0 ? val * 100 : val;
  return `${new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(pct)} %`;
}

function formatVariacionPuntos(variacion: number | null | undefined): {
  text: string;
  colorClass: string;
} {
  if (variacion === null || variacion === undefined) {
    return {
      text: 'una sola medición',
      colorClass: 'text-text-muted',
    };
  }
  const formatted = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: Number.isInteger(variacion) ? 0 : 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(variacion));

  if (variacion > 0) {
    return {
      text: `▲ +${formatted} pts`,
      colorClass: 'text-emerald-700 dark:text-emerald-300',
    };
  }
  if (variacion < 0) {
    return {
      text: `▼ −${formatted} pts`,
      colorClass: 'text-red-700 dark:text-red-300',
    };
  }
  return {
    text: `= 0 pts`,
    colorClass: 'text-text-muted',
  };
}

function capitalizeText(s: string | null | undefined): string {
  if (!s) return '—';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function parsePasoComoSeHace(raw: string): { texto: string; tag: string | null } {
  if (!raw || typeof raw !== 'string') return { texto: '', tag: null };
  const trimmed = raw.trim();
  const match = trimmed.match(/^(.*?)(?:\s*\(([^()]+)\))?\s*$/);
  if (!match || !match[2]) {
    return { texto: trimmed, tag: null };
  }
  return { texto: match[1].trim(), tag: match[2].trim() };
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

  const initialUrlState = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        tab: 'departamentos' as ActiveTab,
        enfoque: null as EnfoqueMode,
        dept: 'ai-engineering',
        practica: null as number | null,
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
    const rawPractica = sp.get('practica');
    const practica = rawPractica ? parseInt(rawPractica, 10) : null;

    let tab: ActiveTab = 'departamentos';
    if (practica !== null && !isNaN(practica)) {
      tab = 'detalle';
    } else if (enfoque === 'puerta') {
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

    return {
      tab,
      enfoque,
      dept: deptParam,
      practica: practica && !isNaN(practica) ? practica : null,
    };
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
  const [compruebaFilter, setCompruebaFilter] = useState<string>('todas');
  const [soloProblemas, setSoloProblemas] = useState<boolean>(
    initialUrlState.enfoque === 'puerta'
  );
  const [practicaSearch, setPracticaSearch] = useState<string>('');
  const [collapsedFamilies, setCollapsedFamilies] = useState<
    Record<string, boolean>
  >({});
  const [selectedPracticaNum, setSelectedPracticaNum] = useState<number | null>(
    initialUrlState.practica
  );

  // Referencias para accesibilidad y retorno de foco
  const panelRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastActiveRowRef = useRef<string | null>(null);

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

      const rawP = sp.get('practica');
      if (rawP) {
        const pNum = parseInt(rawP, 10);
        if (!isNaN(pNum)) {
          setSelectedPracticaNum(pNum);
          setActiveTab('detalle');
        }
      } else {
        setSelectedPracticaNum(null);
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
        url.searchParams.delete('practica');
        setSelectedPracticaNum(null);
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

  // Abrir y cerrar el panel lateral con sincronización de URL y foco
  const handleOpenPanel = (num: number) => {
    lastActiveRowRef.current = `practica-row-${num}`;
    setSelectedPracticaNum(num);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('practica', String(num));
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleClosePanel = () => {
    const prevNum = selectedPracticaNum;
    const targetRowId =
      lastActiveRowRef.current || (prevNum ? `practica-row-${prevNum}` : null);
    setSelectedPracticaNum(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('practica');
      window.history.replaceState({}, '', url.toString());
    }
    if (targetRowId) {
      setTimeout(() => {
        const el = document.getElementById(targetRowId);
        if (el) el.focus();
      }, 50);
    }
  };

  // Teclado: Escape cierra el panel lateral
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedPracticaNum !== null) {
        handleClosePanel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPracticaNum]);

  // Foco inicial al botón de cerrar o al panel al abrirse
  useEffect(() => {
    if (selectedPracticaNum !== null) {
      const t = setTimeout(() => {
        if (closeBtnRef.current) {
          closeBtnRef.current.focus();
        } else if (panelRef.current) {
          panelRef.current.focus();
        }
      }, 50);
      return () => clearTimeout(t);
    }
  }, [selectedPracticaNum]);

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
            !d.id.toLowerCase().includes(q) &&
            !(d.responsable || '').toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const oa = ESTADO_GLOBAL_ORDER[a.estado_global] ?? 99;
        const ob = ESTADO_GLOBAL_ORDER[b.estado_global] ?? 99;
        if (oa !== ob) return oa - ob;
        return (a.cumplimiento ?? 1) - (b.cumplimiento ?? 1);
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
      const isNa = evP.estado === 'no-aplica';
      const fechaRevision =
        evP.fecha_revision !== undefined
          ? evP.fecha_revision
          : isNa
          ? null
          : activeEvaluacion.fecha;
      const frescura =
        evP.frescura !== undefined
          ? evP.frescura
          : isNa
          ? null
          : activeDeptMeta?.frescura || null;
      const evidencia =
        evP.evidencia !== undefined
          ? evP.evidencia
          : evP.estado === 'cumple' || evP.estado === 'parcial'
          ? evP.detalle
          : null;

      return {
        ...evP,
        nombre: cat?.nombre || `Práctica ${evP.n}`,
        familia: cat?.familia || 'General',
        corto: cat?.corto || cat?.familia || 'General',
        prioridad: cat?.prioridad || 'Recomendada',
        por_que: cat?.por_que || '',
        explicacion: cat?.explicacion ?? null,
        fecha_revision: fechaRevision,
        frescura,
        evidencia,
        ultimo_cambio: evP.ultimo_cambio ?? null,
      };
    });
  }, [activeEvaluacion, activeDeptMeta, catalogoMap]);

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

  // Opciones para los chips de Verificación (como_se_comprueba)
  const opcionesVerificacionChips = useMemo(() => {
    const set = new Set<string>();
    mergedPracticas.forEach((p) => {
      if (p.como_se_comprueba) set.add(p.como_se_comprueba);
    });
    const list = Array.from(set);
    if (list.length === 0) {
      return ['código', 'plataforma propia', 'manual'];
    }
    return list;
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
      if (compruebaFilter !== 'todas') {
        if ((p.como_se_comprueba || '') !== compruebaFilter) {
          return false;
        }
      }
      if (soloProblemas) {
        if (
          p.estado !== 'falla' &&
          p.estado !== 'parcial' &&
          p.estado !== 'pendiente' &&
          p.estado !== 'excepcion'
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
          (p.evidencia || '').toLowerCase().includes(q);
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
    if (selectedPracticaNum === null) return null;
    return mergedPracticas.find((p) => p.n === selectedPracticaNum) || null;
  }, [mergedPracticas, selectedPracticaNum]);

  // Navegación Anterior / Siguiente entre prácticas filtradas visibles
  const currentPracticaIndex = useMemo(() => {
    if (selectedPracticaNum === null) return -1;
    return filteredPracticas.findIndex((p) => p.n === selectedPracticaNum);
  }, [filteredPracticas, selectedPracticaNum]);

  const prevPractica = useMemo(() => {
    if (currentPracticaIndex > 0) {
      return filteredPracticas[currentPracticaIndex - 1];
    }
    return null;
  }, [filteredPracticas, currentPracticaIndex]);

  const nextPractica = useMemo(() => {
    if (
      currentPracticaIndex >= 0 &&
      currentPracticaIndex < filteredPracticas.length - 1
    ) {
      return filteredPracticas[currentPracticaIndex + 1];
    }
    return null;
  }, [filteredPracticas, currentPracticaIndex]);

  const handleGoPrev = () => {
    if (prevPractica) {
      handleOpenPanel(prevPractica.n);
      const rowEl = document.getElementById(`practica-row-${prevPractica.n}`);
      if (rowEl) rowEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleGoNext = () => {
    if (nextPractica) {
      handleOpenPanel(nextPractica.n);
      const rowEl = document.getElementById(`practica-row-${nextPractica.n}`);
      if (rowEl) rowEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleJumpToPractica = (num: number) => {
    handleOpenPanel(num);
    const target = mergedPracticas.find((p) => p.n === num);
    if (target) {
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

  const displayTitle =
    enfoque === 'puerta'
      ? 'Puerta: lo que frena publicar'
      : enfoque === 'vigilar'
      ? 'Vigilar: qué se salió de la regla'
      : data.titulo;

  const sortedExcepciones = [...excepciones].sort((a, b) =>
    String(a.vence || '').localeCompare(String(b.vence || ''))
  );

  // Chip reusable (réplica de .chip de la referencia adaptada a los tokens del tema)
  const chipClass = (isActive: boolean) =>
    cn(
      'min-h-[34px] px-3 py-1 rounded-full border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap select-none',
      isActive
        ? 'bg-action border-action text-white font-semibold'
        : 'bg-surface border-border text-text hover:bg-surface-2 hover:border-text-muted'
    );

  // Calcular advertencias para un departamento si no viene precalculado
  const getDeptAdvertencias = (dept: DepartamentoPracticaRow): number | null => {
    if (dept.advertencias !== undefined && dept.advertencias !== null) {
      return dept.advertencias;
    }
    if (dept.estado !== 'medido' || !dept.resumen) return null;
    const oblFalla = dept.obligatorias?.falla ?? dept.obligatorias_en_falla.length;
    const noOblFalla = Math.max(0, (dept.resumen.falla || 0) - oblFalla);
    return (dept.resumen.parcial || 0) + noOblFalla;
  };

  return (
    <div className="space-y-6 pb-10">
      {/* 1. Encabezado Oficial */}
      <SectionHeader
        routeId="buenas-practicas"
        numero={19}
        titulo={displayTitle}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={[]}
      />

      {/* Nota obligatoria de bloques.fuente.nota */}
      {fuente?.nota && (
        <div className="p-3.5 rounded-xl border border-border bg-surface-2/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start sm:items-center gap-2.5 text-text">
            <Info className="w-4 h-4 text-chart-1 shrink-0 mt-0.5 sm:mt-0" />
            <span>{fuente.nota}</span>
          </div>
          {fuente.catalogo && (
            <span className="font-mono text-[11px] text-text-muted shrink-0">
              Catálogo v{fuente.catalogo.version} · Hoy: {data.hoy}
            </span>
          )}
        </div>
      )}

      {/* Aviso de enfoque si está activo */}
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

      {/* Barra de las 3 Pestañas: Departamentos · Detalle · Excepciones */}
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
            'min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2',
            activeTab === 'departamentos'
              ? 'border-action text-text font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          )}
        >
          <span>Departamentos</span>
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
            'min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2',
            activeTab === 'detalle'
              ? 'border-action text-text font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          )}
        >
          <span>Detalle</span>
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
            'min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2',
            activeTab === 'excepciones'
              ? 'border-action text-text font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          )}
        >
          <span>Excepciones</span>
          <span className="px-1.5 py-0.5 rounded-full text-[11px] font-mono bg-surface-2 border border-border text-text-muted">
            {sortedExcepciones.length}
          </span>
        </button>
      </div>

      {/* ================================================================== */}
      {/* PESTAÑA 1: DEPARTAMENTOS (Vista portafolio de la referencia)       */}
      {/* ================================================================== */}
      {activeTab === 'departamentos' && (
        <div className="space-y-6">
          {enfoque === 'vigilar' && (
            <AlertasActivasPanel
              alertas={alertas}
              onOpenAlert={(deptId, pracNum) => {
                handleSelectTab('detalle', deptId);
                if (pracNum) setTimeout(() => handleJumpToPractica(pracNum), 80);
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
                  className="p-4 rounded-xl border border-border bg-surface flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="text-xs font-semibold text-text-muted leading-snug">
                        {kpi.etiqueta}
                      </span>
                      {stateBadge}
                    </div>
                    <div className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-text tabular-nums">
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

          {/* Tabla de Departamentos (13 columnas exactas) + Alertas activas al lado */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div
              className={cn(
                'rounded-xl border border-border bg-surface overflow-hidden',
                enfoque === 'vigilar' ? 'xl:col-span-12' : 'xl:col-span-8'
              )}
            >
              {/* Encabezado de la tarjeta Departamentos con buscador y chips como en la referencia */}
              <div className="p-4 border-b border-border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-text">
                    Departamentos ({sortedFilteredDepartamentos.length} de{' '}
                    {departamentos.length})
                  </h2>

                  <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end min-w-[220px]">
                    <span className="text-xs font-semibold text-text-muted">
                      Buscar
                    </span>
                    <div className="relative flex-1 sm:w-64">
                      <Search className="w-3.5 h-3.5 text-text-faint absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={deptSearch}
                        onChange={(e) => setDeptSearch(e.target.value)}
                        placeholder="Departamento o responsable"
                        aria-label="Buscar departamento"
                        className="w-full h-9 pl-8 pr-3 rounded-lg bg-surface-2 border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:ring-2 focus:ring-action"
                      />
                    </div>
                  </div>
                </div>

                {/* Chips Estado global */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-text-muted min-w-[88px]">
                    Estado global
                  </span>
                  {[
                    { id: 'todos', label: 'Todos' },
                    { id: 'rojo', label: 'En rojo' },
                    { id: 'amarillo', label: 'En amarillo' },
                    { id: 'verde', label: 'En verde' },
                    { id: 'sin-datos', label: 'Sin datos todavía' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={deptEstadoFilter === c.id}
                      onClick={() => setDeptEstadoFilter(c.id)}
                      className={chipClass(deptEstadoFilter === c.id)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                {/* Chips Frescura */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-text-muted min-w-[88px]">
                    Frescura
                  </span>
                  {[
                    { id: 'todas', label: 'Todas' },
                    { id: 'al-dia', label: 'Al día' },
                    { id: 'atrasado', label: 'Atrasado' },
                    { id: 'vencido', label: 'Vencido' },
                    { id: 'sin-datos', label: 'Sin datos todavía' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={deptFrescuraFilter === c.id}
                      onClick={() => setDeptFrescuraFilter(c.id)}
                      className={chipClass(deptFrescuraFilter === c.id)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tabla de 13 columnas en orden estricto */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[1620px] border-collapse">
                  <thead className="bg-surface-2 text-text-muted border-b border-border text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="px-3.5 py-3 font-bold">Departamento</th>
                      <th className="px-3.5 py-3 font-bold">Responsable</th>
                      <th className="px-3.5 py-3 font-bold">Perfil</th>
                      <th className="px-3.5 py-3 font-bold">Estado global</th>
                      <th className="px-3.5 py-3 font-bold min-w-[210px]">
                        Score
                      </th>
                      <th className="px-3.5 py-3 font-bold">Oblig. en falla</th>
                      <th className="px-3.5 py-3 font-bold">Advertencias</th>
                      <th className="px-3.5 py-3 font-bold">Excepciones</th>
                      <th className="px-3.5 py-3 font-bold">Pendientes</th>
                      <th className="px-3.5 py-3 font-bold">Último escaneo</th>
                      <th className="px-3.5 py-3 font-bold">Frescura</th>
                      <th className="px-3.5 py-3 font-bold">Commit</th>
                      <th className="px-3.5 py-3 font-bold">
                        Versión de política
                      </th>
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
                      const deltaInfo = formatVariacionPuntos(
                        dept.variacion_puntos
                      );
                      const advCount = getDeptAdvertencias(dept);
                      const perfilTags = Array.isArray(dept.perfil)
                        ? dept.perfil
                        : [];
                      const policyVersion =
                        dept.version_politica ??
                        (isMedido && fuente?.catalogo?.version
                          ? `catálogo ${fuente.catalogo.version}`
                          : null);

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
                          {/* 1. Departamento */}
                          <td className="px-3.5 py-3.5 font-semibold text-text">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor: isMedido
                                    ? dotColor
                                    : '#737373',
                                }}
                              />
                              <span className="text-action hover:underline">
                                {dept.nombre}
                              </span>
                            </div>
                          </td>

                          {/* 2. Responsable */}
                          <td className="px-3.5 py-3.5">
                            {dept.responsable ? (
                              <span className="text-text font-medium">
                                {dept.responsable}
                              </span>
                            ) : (
                              <span className="text-text-muted">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          {/* 3. Perfil (etiquetas) */}
                          <td className="px-3.5 py-3.5">
                            {perfilTags.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {perfilTags.map((tag, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-surface-2 text-text border border-border"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-text-muted">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          {/* 4. Estado global */}
                          <td className="px-3.5 py-3.5">
                            <GlobalEstadoBadge
                              estadoGlobal={dept.estado_global}
                              etiqueta={dept.etiqueta_global}
                            />
                          </td>

                          {/* 5. Score (cumplimiento, barra y variacion_puntos; null = «una sola medición») */}
                          <td className="px-3.5 py-3.5">
                            {pctNum !== null ? (
                              <div className="flex items-center gap-2.5">
                                <b className="font-mono text-sm font-bold text-text whitespace-nowrap">
                                  {formatCumplimientoPct(dept.cumplimiento)}
                                </b>
                                <span className="w-16 h-1.5 rounded-full bg-surface-2 overflow-hidden shrink-0 inline-block">
                                  <i
                                    className={cn(
                                      'block h-full rounded-full',
                                      dept.estado_global === 'rojo'
                                        ? 'bg-red-500'
                                        : dept.estado_global === 'amarillo'
                                        ? 'bg-amber-500'
                                        : 'bg-emerald-500'
                                    )}
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        Math.max(0, pctNum)
                                      )}%`,
                                    }}
                                  />
                                </span>
                                <span
                                  className={cn(
                                    'text-[11px] font-mono font-medium whitespace-nowrap',
                                    deltaInfo.colorClass
                                  )}
                                >
                                  {deltaInfo.text}
                                </span>
                              </div>
                            ) : (
                              <span className="text-text-muted font-mono text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          {/* 6. Oblig. en falla */}
                          <td className="px-3.5 py-3.5 font-mono">
                            {!isMedido ? (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            ) : dept.obligatorias_en_falla &&
                              dept.obligatorias_en_falla.length > 0 ? (
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="font-bold text-red-600 dark:text-red-400">
                                  {dept.obligatorias_en_falla.length}
                                </span>
                                <span className="text-text-muted text-[11px]">
                                  ({dept.obligatorias_en_falla.join(', ')})
                                </span>
                              </div>
                            ) : (
                              <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                                0
                              </span>
                            )}
                          </td>

                          {/* 7. Advertencias */}
                          <td className="px-3.5 py-3.5 font-mono">
                            {advCount !== null ? (
                              <span className="text-text font-semibold">
                                {advCount}
                              </span>
                            ) : (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          {/* 8. Excepciones (activas y por vencer) */}
                          <td className="px-3.5 py-3.5 font-mono">
                            {dept.excepciones_activas !== null &&
                            dept.excepciones_activas !== undefined ? (
                              <span className="whitespace-nowrap">
                                {dept.excepciones_activas} activas
                                {dept.excepciones_por_vencer
                                  ? ` · ${dept.excepciones_por_vencer} por vencer`
                                  : ` · 0 por vencer`}
                              </span>
                            ) : (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          {/* 9. Pendientes */}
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

                          {/* 10. Último escaneo (fecha y vía) */}
                          <td className="px-3.5 py-3.5 font-mono">
                            {dept.fecha ? (
                              <div className="flex flex-col leading-tight">
                                <span className="text-text">{dept.fecha}</span>
                                <span className="text-[11px] text-text-muted">
                                  {dept.via || '—'}
                                </span>
                              </div>
                            ) : (
                              <span className="text-text-muted text-[11px]">
                                sin datos todavía
                              </span>
                            )}
                          </td>

                          {/* 11. Frescura */}
                          <td className="px-3.5 py-3.5">
                            <FrescuraBadge frescura={dept.frescura} />
                          </td>

                          {/* 12. Commit */}
                          <td className="px-3.5 py-3.5 font-mono">
                            {dept.commit ? (
                              <span className="text-text">{dept.commit}</span>
                            ) : (
                              <span className="text-text-muted">—</span>
                            )}
                          </td>

                          {/* 13. Versión de política */}
                          <td className="px-3.5 py-3.5 font-mono text-[11px]">
                            {policyVersion ? (
                              <span className="text-text-muted">
                                {policyVersion}
                              </span>
                            ) : (
                              <span className="text-text-muted">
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

            {enfoque !== 'vigilar' && (
              <div className="xl:col-span-4">
                <AlertasActivasPanel
                  alertas={alertas}
                  onOpenAlert={(deptId, pracNum) => {
                    handleSelectTab('detalle', deptId);
                    if (pracNum)
                      setTimeout(() => handleJumpToPractica(pracNum), 80);
                  }}
                />
              </div>
            )}
          </div>

          {/* Tarjeta «Repositorios externos» */}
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
      {/* PESTAÑA 2: DETALLE (Vista departamento de la referencia)           */}
      {/* ================================================================== */}
      {activeTab === 'detalle' && (
        <div className="space-y-5">
          {/* Selector de Departamento con chips (como en la referencia) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-text-muted min-w-[92px]">
              Departamento
            </span>
            {departamentos.map((d) => {
              const isAct = activeDeptMeta?.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={isAct}
                  onClick={() => handleChangeDepartamentoInDetalle(d.id)}
                  className={chipClass(isAct)}
                >
                  {d.nombre}
                </button>
              );
            })}
          </div>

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
              {/* Cabecera del Detalle: estado global, Score con variación, Último escaneo con vía y commit, Frescura, versión de política y barras de tendencia desde historial (hasta 8) */}
              <div className="p-5 rounded-xl border border-border bg-surface flex flex-wrap items-center justify-between gap-6">
                {/* Identidad del departamento, responsable y perfil */}
                <div className="space-y-1.5 min-w-[240px] flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-bold text-text">
                      {activeDeptMeta.nombre}
                    </h2>
                    <GlobalEstadoBadge
                      estadoGlobal={activeDeptMeta.estado_global}
                      etiqueta={activeDeptMeta.etiqueta_global}
                    />
                  </div>
                  <div className="text-xs text-text-muted">
                    Responsable:{' '}
                    <strong className="text-text font-medium">
                      {activeDeptMeta.responsable ||
                        activeEvaluacion.responsable ||
                        'sin datos todavía'}
                    </strong>
                    {activeEvaluacion.nota && ` · ${activeEvaluacion.nota}`}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {(activeDeptMeta.perfil && activeDeptMeta.perfil.length > 0
                      ? activeDeptMeta.perfil
                      : []
                    ).map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[11px] font-semibold bg-surface-2 text-text border border-border"
                      >
                        {tag}
                      </span>
                    ))}
                    {(!activeDeptMeta.perfil ||
                      activeDeptMeta.perfil.length === 0) && (
                      <span className="text-[11px] font-mono text-text-muted">
                        Perfil: sin datos todavía
                      </span>
                    )}
                  </div>
                </div>

                {/* Tres columnas centrales: Score · Último escaneo · Frescura */}
                <div className="flex flex-wrap items-start gap-7">
                  {/* Score con variación */}
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-text-muted block">
                      Score
                    </span>
                    <b className="font-mono text-2xl sm:text-3xl font-bold text-text block">
                      {formatCumplimientoPct(activeDeptMeta.cumplimiento)}
                    </b>
                    <span
                      className={cn(
                        'text-xs font-mono font-semibold block',
                        formatVariacionPuntos(
                          activeDeptMeta.variacion_puntos ??
                            activeEvaluacion.variacion_puntos
                        ).colorClass
                      )}
                    >
                      {
                        formatVariacionPuntos(
                          activeDeptMeta.variacion_puntos ??
                            activeEvaluacion.variacion_puntos
                        ).text
                      }
                    </span>
                  </div>

                  {/* Último escaneo con vía y commit */}
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-text-muted block">
                      Último escaneo
                    </span>
                    <b className="font-mono text-base font-bold text-text block">
                      {activeEvaluacion.fecha}
                    </b>
                    <span className="text-xs text-text-muted block">
                      {activeEvaluacion.via} · commit{' '}
                      <span className="font-mono text-text">
                        {activeEvaluacion.commit ||
                          activeDeptMeta.commit ||
                          '—'}
                      </span>
                    </span>
                  </div>

                  {/* Frescura y versión de política */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-text-muted block">
                      Frescura
                    </span>
                    <div>
                      <FrescuraBadge frescura={activeDeptMeta.frescura} />
                    </div>
                    <span className="text-xs font-mono text-text-muted block">
                      {activeEvaluacion.version_politica ||
                        activeDeptMeta.version_politica ||
                        (fuente?.catalogo?.version
                          ? `catálogo ${fuente.catalogo.version}`
                          : '—')}
                    </span>
                  </div>
                </div>

                {/* Barras de tendencia desde historial (hasta 8) */}
                <div className="flex-1 min-w-[230px] max-w-[340px] space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-text-muted">
                    <span>Tendencia del score (historial)</span>
                    <span className="font-mono text-[11px]">
                      {activeEvaluacion.historial.length <= 1
                        ? 'una sola medición'
                        : `${activeEvaluacion.historial.length} mediciones`}
                    </span>
                  </div>
                  <div
                    role="img"
                    aria-label="Barras de tendencia del score"
                    className="h-20 px-2.5 pt-2 pb-1 rounded-lg bg-surface-2/50 border border-border flex items-end gap-2"
                  >
                    {activeEvaluacion.historial.slice(-8).map((hItem, idx, arr) => {
                      const pct =
                        hItem.cumplimiento <= 1
                          ? Math.round(hItem.cumplimiento * 1000) / 10
                          : hItem.cumplimiento;
                      const heightPct = Math.max(15, Math.min(100, pct));
                      const isLast = idx === arr.length - 1;
                      return (
                        <div
                          key={`${hItem.fecha}-${idx}`}
                          className="flex-1 flex flex-col items-center justify-end h-full gap-1 max-w-[44px]"
                          title={`${hItem.fecha}: ${formatCumplimientoPct(
                            hItem.cumplimiento
                          )}`}
                        >
                          <div
                            className={cn(
                              'w-full rounded-t transition-all',
                              isLast ? 'bg-action' : 'bg-chart-1/45'
                            )}
                            style={{ height: `${heightPct}%` }}
                          />
                          <span className="font-mono text-[9px] text-text-muted truncate">
                            {hItem.fecha.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 6 Tarjetas de conteo por estado (falla, parcial, pendiente, excepción, cumple, no aplica) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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
                        'p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2',
                        isSelected
                          ? 'ring-2 ring-action border-action bg-surface-2'
                          : 'border-border bg-surface hover:bg-surface-2/60'
                      )}
                    >
                      <div>
                        <PracticaEstadoBadge estado={estKey} />
                      </div>
                      <b className="font-mono text-2xl font-bold text-text tabular-nums">
                        {count}
                      </b>
                    </button>
                  );
                })}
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
                        Toca un chip para saltar a su fila en la tabla y abrir su detalle
                      </span>
                    </div>

                    <div className="divide-y divide-border rounded-lg border border-border">
                      {activeEvaluacion.que_resolver_primero.map((item) => (
                        <div
                          key={item.orden}
                          className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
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

              {/* Tabla «Prácticas por familia» a ancho completo 12/12 */}
              <div className="w-full rounded-xl border border-border bg-surface overflow-hidden">
                {/* Cabecera sobre la tabla: buscador, Solo problemas, Limpiar filtros, chips de Familia, Prioridad, Verificación, contador y línea de ayuda */}
                <div className="p-4 border-b border-border space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-bold text-text">
                      Prácticas por familia
                    </h3>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-text-muted">
                          Buscar
                        </span>
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-text-faint absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="search"
                            value={practicaSearch}
                            onChange={(e) =>
                              setPracticaSearch(e.target.value)
                            }
                            placeholder="N° o nombre"
                            aria-label="Buscar práctica por número o nombre"
                            className="h-9 pl-8 pr-3 rounded-lg bg-surface-2 border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:ring-2 focus:ring-action w-44 sm:w-52"
                          />
                        </div>
                      </label>

                      <button
                        type="button"
                        aria-pressed={soloProblemas}
                        onClick={() => setSoloProblemas(!soloProblemas)}
                        className={chipClass(soloProblemas)}
                      >
                        Solo problemas
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPracticaSearch('');
                          setFamiliaFilter('todas');
                          setPrioridadFilter('todas');
                          setPracticaEstadoFilter('todos');
                          setCompruebaFilter('todas');
                          setSoloProblemas(false);
                        }}
                        className={chipClass(false)}
                      >
                        Limpiar filtros
                      </button>
                    </div>
                  </div>

                  {/* Chips de Familia */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-text-muted min-w-[82px]">
                      Familia
                    </span>
                    <button
                      type="button"
                      aria-pressed={familiaFilter === 'todas'}
                      onClick={() => setFamiliaFilter('todas')}
                      className={chipClass(familiaFilter === 'todas')}
                    >
                      Todas
                    </button>
                    {familias.map((f) => (
                      <button
                        key={f.nombre}
                        type="button"
                        aria-pressed={familiaFilter === f.nombre}
                        onClick={() => setFamiliaFilter(f.nombre)}
                        className={chipClass(familiaFilter === f.nombre)}
                      >
                        {f.corto}
                      </button>
                    ))}
                  </div>

                  {/* Chips de Prioridad */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-text-muted min-w-[82px]">
                      Prioridad
                    </span>
                    {[
                      { id: 'todas', label: 'Todas' },
                      { id: 'Obligatoria', label: 'Obligatoria' },
                      { id: 'Recomendada', label: 'Recomendada' },
                      {
                        id: 'Según el proyecto',
                        label: 'Según el proyecto',
                      },
                    ].map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={prioridadFilter === c.id}
                        onClick={() => setPrioridadFilter(c.id)}
                        className={chipClass(prioridadFilter === c.id)}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>

                  {/* Chips de Verificación (como_se_comprueba) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-text-muted min-w-[82px]">
                      Verificación
                    </span>
                    <button
                      type="button"
                      aria-pressed={compruebaFilter === 'todas'}
                      onClick={() => setCompruebaFilter('todas')}
                      className={chipClass(compruebaFilter === 'todas')}
                    >
                      Todas
                    </button>
                    {opcionesVerificacionChips.map((ver) => (
                      <button
                        key={ver}
                        type="button"
                        aria-pressed={compruebaFilter === ver}
                        onClick={() => setCompruebaFilter(ver)}
                        className={chipClass(compruebaFilter === ver)}
                      >
                        {capitalizeText(ver)}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-border/50 text-xs text-text-muted">
                    {/* Contador «Mostrando X de 63 prácticas» */}
                    <div>
                      Mostrando {filteredPracticas.length} de{' '}
                      {mergedPracticas.length || 63} prácticas · ordenadas por
                      familia y prioridad
                    </div>

                    {/* Indicación de ayuda para abrir detalle */}
                    <div className="flex items-center gap-1.5 text-text-muted font-medium">
                      <Info className="w-3.5 h-3.5 text-action shrink-0" />
                      <span>
                        Haz clic en una práctica para ver qué significa y cómo afecta al proyecto
                      </span>
                    </div>
                  </div>
                </div>

                  {/* Contenedor con desplazamiento horizontal dentro de su caja y N° + Práctica fijos */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[1480px] border-collapse">
                      <thead className="bg-surface-2 text-text-muted border-b border-border text-[11px] uppercase tracking-wider">
                        <tr>
                          <th className="sticky left-0 z-20 bg-surface-2 w-[48px] min-w-[48px] max-w-[48px] px-3 py-2.5 font-bold text-right">
                            N°
                          </th>
                          <th className="sticky left-[48px] z-20 bg-surface-2 w-[260px] min-w-[260px] max-w-[260px] px-3.5 py-2.5 font-bold border-r border-border">
                            Práctica
                          </th>
                          <th className="px-3.5 py-2.5 font-bold">Prioridad</th>
                          <th className="px-3.5 py-2.5 font-bold">
                            Verificación
                          </th>
                          <th className="px-3.5 py-2.5 font-bold">Estado</th>
                          <th className="px-3.5 py-2.5 font-bold">
                            Último escaneo
                          </th>
                          <th className="px-3.5 py-2.5 font-bold">Frescura</th>
                          <th className="px-3.5 py-2.5 font-bold min-w-[220px]">
                            Evidencia
                          </th>
                          <th className="px-3.5 py-2.5 font-bold">
                            Excepción (vence)
                          </th>
                          <th className="px-3.5 py-2.5 font-bold min-w-[210px]">
                            Último cambio
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-border">
                        {activeEvaluacion.familias.map((famMeta, famIdx) => {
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
                              compruebaFilter !== 'todas' ||
                              soloProblemas ||
                              practicaSearch.trim())
                          ) {
                            return null;
                          }

                          const isCollapsed = Boolean(
                            collapsedFamilies[famMeta.nombre]
                          );
                          const hasFail = famMeta.falla > 0;
                          const hasParcial = famMeta.parcial > 0;
                          const hasPend = (famMeta.pendiente || 0) > 0;
                          const hasExc = (famMeta.excepcion || 0) > 0;
                          const sinProblemas =
                            !hasFail && !hasParcial && !hasPend && !hasExc;

                          return (
                            <React.Fragment key={famMeta.nombre}>
                              {/* Encabezado de cada familia: número y nombre, cantidad de prácticas y píldoras «N en falla», «N parciales» o «Sin problemas» */}
                              <tr className="bg-surface-2/80 border-y border-border">
                                <td colSpan={10} className="p-0">
                                  <div className="sticky left-0 w-fit px-3.5 py-2.5 flex flex-wrap items-center gap-2.5">
                                    <button
                                      type="button"
                                      aria-expanded={!isCollapsed}
                                      onClick={() =>
                                        setCollapsedFamilies((prev) => ({
                                          ...prev,
                                          [famMeta.nombre]:
                                            !prev[famMeta.nombre],
                                        }))
                                      }
                                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-text hover:text-action transition-colors cursor-pointer"
                                    >
                                      {isCollapsed ? (
                                        <ChevronRight className="w-4 h-4 text-text-muted shrink-0" />
                                      ) : (
                                        <ChevronDown className="w-4 h-4 text-text-muted shrink-0" />
                                      )}
                                      <span>
                                        {famIdx + 1}. {famMeta.nombre}
                                      </span>
                                    </button>

                                    <span className="text-xs text-text-muted font-mono">
                                      {famMeta.total} prácticas
                                    </span>

                                    {hasFail && (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/35">
                                        <span aria-hidden="true">✕</span>
                                        <span>{famMeta.falla} en falla</span>
                                      </span>
                                    )}

                                    {hasParcial && (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35">
                                        <span aria-hidden="true">◐</span>
                                        <span>{famMeta.parcial} parciales</span>
                                      </span>
                                    )}

                                    {hasPend && (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/35">
                                        <span aria-hidden="true">○</span>
                                        <span>
                                          {famMeta.pendiente} pendientes
                                        </span>
                                      </span>
                                    )}

                                    {hasExc && (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/35">
                                        <span aria-hidden="true">◇</span>
                                        <span>
                                          {famMeta.excepcion} excepciones
                                        </span>
                                      </span>
                                    )}

                                    {sinProblemas && (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                                        <span aria-hidden="true">✓</span>
                                        <span>Sin problemas</span>
                                      </span>
                                    )}
                                  </div>
                                </td>
                              </tr>

                              {!isCollapsed &&
                                famPracticas.map((p) => {
                                  const isSelectedRow =
                                    selectedPracticaDetail?.n === p.n;
                                  const isNa = p.estado === 'no-aplica';
                                  const stickyBg = isSelectedRow
                                    ? 'bg-surface-2'
                                    : 'bg-surface group-hover:bg-surface-2';

                                  const excText = p.excepcion
                                    ? `${
                                        p.excepcion.responsable ||
                                        p.excepcion.aprobada_por ||
                                        ''
                                      }${
                                        p.excepcion.vence
                                          ? ` · ${p.excepcion.vence}`
                                          : ''
                                      }`.replace(/^ · /, '')
                                    : '—';

                                  return (
                                    <tr
                                      key={p.n}
                                      id={`practica-row-${p.n}`}
                                      tabIndex={0}
                                      onClick={() => handleOpenPanel(p.n)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault();
                                          handleOpenPanel(p.n);
                                        }
                                      }}
                                      className={cn(
                                        'group transition-colors cursor-pointer outline-hidden',
                                        isSelectedRow
                                          ? 'bg-action/15 border-l-4 border-action font-semibold'
                                          : 'hover:bg-surface-2/60'
                                      )}
                                    >
                                      {/* 1. N° (Fijo) */}
                                      <td
                                        className={cn(
                                          'sticky left-0 z-10 w-[48px] min-w-[48px] max-w-[48px] px-3 py-2.5 font-mono font-bold text-right text-text tabular-nums transition-colors',
                                          stickyBg
                                        )}
                                      >
                                        {p.n}
                                      </td>

                                      {/* 2. Práctica (Fijo) */}
                                      <td
                                        className={cn(
                                          'sticky left-[48px] z-10 w-[260px] min-w-[260px] max-w-[260px] px-3.5 py-2.5 border-r border-border transition-colors',
                                          stickyBg
                                        )}
                                      >
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleOpenPanel(p.n);
                                          }}
                                          className="text-left font-medium text-text hover:text-action hover:underline cursor-pointer leading-snug"
                                        >
                                          {p.nombre}
                                        </button>
                                      </td>

                                      {/* 3. Prioridad */}
                                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                                        <PrioridadBadge
                                          prioridad={p.prioridad}
                                        />
                                      </td>

                                      {/* 4. Verificación (como_se_comprueba) */}
                                      <td className="px-3.5 py-2.5 text-text-muted whitespace-nowrap">
                                        {p.como_se_comprueba
                                          ? capitalizeText(p.como_se_comprueba)
                                          : '—'}
                                      </td>

                                      {/* 5. Estado */}
                                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                                        <PracticaEstadoBadge
                                          estado={p.estado}
                                        />
                                      </td>

                                      {/* 6. Último escaneo (fecha_revision) */}
                                      <td className="px-3.5 py-2.5 font-mono text-text whitespace-nowrap">
                                        {p.fecha_revision || '—'}
                                      </td>

                                      {/* 7. Frescura (frescura.etiqueta) */}
                                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                                        <FrescuraBadge
                                          frescura={p.frescura}
                                          isNoAplica={isNa}
                                        />
                                      </td>

                                      {/* 8. Evidencia (recortada; completa al pasar el cursor y en el panel) */}
                                      <td
                                        className="px-3.5 py-2.5 text-text-muted max-w-[230px] truncate"
                                        title={p.evidencia || p.detalle || '—'}
                                      >
                                        {p.evidencia || '—'}
                                      </td>

                                      {/* 9. Excepción (vence) */}
                                      <td className="px-3.5 py-2.5 font-mono text-text-muted whitespace-nowrap">
                                        {excText}
                                      </td>

                                      {/* 10. Último cambio (null = «sin cambios desde la primera medición») */}
                                      <td className="px-3.5 py-2.5 text-text-muted whitespace-nowrap">
                                        {p.ultimo_cambio ||
                                          'sin cambios desde la primera medición'}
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

                {/* Panel lateral deslizable desde la derecha (Drawer) */}
                {selectedPracticaDetail && (
                  <>
                    {/* Backdrop / Overlay para clic fuera */}
                    <div
                      className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity"
                      onClick={handleClosePanel}
                      aria-hidden="true"
                    />

                    {/* Hoja / Panel lateral */}
                    <aside
                      id="practica-detail-panel"
                      ref={panelRef}
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby="practica-panel-title"
                      tabIndex={-1}
                      className="fixed top-0 right-0 z-50 h-full w-full sm:w-[480px] sm:max-w-[40vw] max-w-full bg-surface border-l border-border shadow-2xl flex flex-col outline-hidden"
                    >
                      {/* Cabecera fija con «Práctica N · Familia», flechas, «Cerrar», título y píldoras */}
                      <div className="shrink-0 p-4 sm:p-5 border-b border-border bg-surface-2/70 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-text-muted uppercase">
                            Práctica {selectedPracticaDetail.n} ·{' '}
                            {selectedPracticaDetail.corto}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {/* Flechas Anterior / Siguiente en prácticas visibles */}
                            <div className="flex items-center rounded-md border border-border bg-surface overflow-hidden">
                              <button
                                type="button"
                                onClick={handleGoPrev}
                                disabled={!prevPractica}
                                aria-label="Práctica anterior"
                                className={cn(
                                  'px-2 py-1 text-xs font-medium transition flex items-center gap-0.5 border-r border-border',
                                  prevPractica
                                    ? 'text-text hover:bg-surface-2 cursor-pointer'
                                    : 'text-text-faint opacity-40 cursor-not-allowed'
                                )}
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Anterior</span>
                              </button>

                              <button
                                type="button"
                                onClick={handleGoNext}
                                disabled={!nextPractica}
                                aria-label="Práctica siguiente"
                                className={cn(
                                  'px-2 py-1 text-xs font-medium transition flex items-center gap-0.5',
                                  nextPractica
                                    ? 'text-text hover:bg-surface-2 cursor-pointer'
                                    : 'text-text-faint opacity-40 cursor-not-allowed'
                                )}
                              >
                                <span className="hidden sm:inline">Siguiente</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Botón Cerrar */}
                            <button
                              ref={closeBtnRef}
                              type="button"
                              onClick={handleClosePanel}
                              aria-label="Cerrar detalle"
                              className="px-2.5 py-1 rounded-md border border-border bg-surface text-xs font-medium text-text hover:bg-surface-2 transition flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cerrar</span>
                            </button>
                          </div>
                        </div>

                        <h3
                          id="practica-panel-title"
                          className="text-base sm:text-lg font-bold text-text leading-snug"
                        >
                          {selectedPracticaDetail.nombre}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <PrioridadBadge
                            prioridad={selectedPracticaDetail.prioridad}
                          />
                          <PracticaEstadoBadge
                            estado={selectedPracticaDetail.estado}
                          />
                          <FrescuraBadge
                            frescura={selectedPracticaDetail.frescura}
                            isNoAplica={
                              selectedPracticaDetail.estado === 'no-aplica'
                            }
                          />
                        </div>
                      </div>

                      {/* Contenido desplazable por dentro, en el orden exacto solicitado */}
                      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
                        {/* 1. QUÉ ES */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                            Qué es
                          </span>
                          {selectedPracticaDetail.explicacion ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 space-y-1.5">
                                <span className="text-[11px] font-mono font-bold text-text-muted uppercase block">
                                  En palabras técnicas
                                </span>
                                <p className="text-[13px] sm:text-sm leading-relaxed text-text">
                                  {selectedPracticaDetail.explicacion.tecnica ||
                                    'sin explicación todavía'}
                                </p>
                              </div>
                              <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 space-y-1.5">
                                <span className="text-[11px] font-mono font-bold text-text-muted uppercase block">
                                  En palabras sencillas
                                </span>
                                <p className="text-[13px] sm:text-sm leading-relaxed text-text">
                                  {selectedPracticaDetail.explicacion.sencilla ||
                                    'sin explicación todavía'}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 text-[13px] text-text-muted">
                              sin explicación todavía
                            </div>
                          )}
                        </div>

                        {/* 2. CÓMO AFECTA AL PROYECTO */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                            Cómo afecta al proyecto
                          </span>
                          {selectedPracticaDetail.explicacion ? (
                            <div className="space-y-3">
                              {/* Tarjeta «Si se cumple» */}
                              <div
                                className={cn(
                                  'p-3.5 rounded-lg border transition-all space-y-1.5',
                                  selectedPracticaDetail.estado === 'cumple'
                                    ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/50 shadow-xs'
                                    : 'border-emerald-500/30 bg-emerald-500/5 opacity-85'
                                )}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    <span>Si se cumple</span>
                                  </div>
                                  {selectedPracticaDetail.estado === 'cumple' && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-600 text-white shadow-xs">
                                      Esto pasa hoy
                                    </span>
                                  )}
                                </div>
                                <p className="text-[13px] sm:text-sm leading-relaxed text-text">
                                  {selectedPracticaDetail.explicacion
                                    .si_se_cumple || 'sin explicación todavía'}
                                </p>
                              </div>

                              {/* Tarjeta «Si no se cumple» */}
                              <div
                                className={cn(
                                  'p-3.5 rounded-lg border transition-all space-y-1.5',
                                  selectedPracticaDetail.estado === 'falla' ||
                                    selectedPracticaDetail.estado ===
                                      'parcial'
                                    ? 'border-red-500 bg-red-500/10 ring-1 ring-red-500/50 shadow-xs'
                                    : 'border-red-500/30 bg-red-500/5 opacity-85'
                                )}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 font-bold text-xs text-red-600 dark:text-red-400">
                                    <XCircle className="w-4 h-4 shrink-0" />
                                    <span>Si no se cumple</span>
                                  </div>
                                  {(selectedPracticaDetail.estado === 'falla' ||
                                    selectedPracticaDetail.estado ===
                                      'parcial') && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-red-600 text-white shadow-xs">
                                      Esto pasa hoy
                                    </span>
                                  )}
                                </div>
                                <p className="text-[13px] sm:text-sm leading-relaxed text-text">
                                  {selectedPracticaDetail.explicacion
                                    .si_no_se_cumple || 'sin explicación todavía'}
                                </p>
                              </div>

                              {/* Nota en No aplica */}
                              {selectedPracticaDetail.estado === 'no-aplica' && (
                                <div className="px-3.5 py-2.5 rounded-lg bg-surface-2 border border-border text-xs text-text-muted flex items-center gap-2">
                                  <Info className="w-4 h-4 shrink-0 text-text-muted" />
                                  <span>
                                    No aplica hoy a este departamento
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 text-[13px] text-text-muted">
                              sin explicación todavía
                            </div>
                          )}
                        </div>

                        {/* CÓMO SE HACE */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                            Cómo se hace
                          </span>
                          {selectedPracticaDetail.explicacion?.como_se_hace &&
                          selectedPracticaDetail.explicacion.como_se_hace.length > 0 ? (
                            <ol className="p-3.5 rounded-lg border border-border bg-surface-2/40 space-y-2.5">
                              {selectedPracticaDetail.explicacion.como_se_hace.map(
                                (rawPaso, idx) => {
                                  const parsed = parsePasoComoSeHace(rawPaso);
                                  return (
                                    <li
                                      key={idx}
                                      className="flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-2 text-[13px] sm:text-sm leading-relaxed text-text"
                                    >
                                      <div className="flex items-baseline gap-2.5">
                                        <span className="font-mono font-bold text-xs text-text-muted shrink-0">
                                          {idx + 1}.
                                        </span>
                                        <span>{parsed.texto}</span>
                                      </div>
                                      {parsed.tag && (
                                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface border border-border text-text-muted shrink-0 whitespace-nowrap">
                                          {parsed.tag}
                                        </span>
                                      )}
                                    </li>
                                  );
                                }
                              )}
                            </ol>
                          ) : (
                            <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 text-[13px] text-text-muted">
                              sin pasos todavía
                            </div>
                          )}
                        </div>

                        {/* 3. ESTADO EN ESTE DEPARTAMENTO */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                            Estado en este departamento
                          </span>
                          <div
                            className={cn(
                              'p-3.5 rounded-lg border space-y-2.5',
                              selectedPracticaDetail.estado === 'falla'
                                ? 'border-red-500/40 bg-red-500/10 text-red-950 dark:text-red-100'
                                : selectedPracticaDetail.estado === 'parcial'
                                ? 'border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100'
                                : selectedPracticaDetail.estado === 'cumple'
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                                : 'border-border bg-surface-2/40 text-text'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase font-mono tracking-wide">
                              Qué hay o qué falta
                            </span>
                            <PracticaEstadoBadge
                              estado={selectedPracticaDetail.estado}
                            />
                          </div>
                          <p className="text-[13px] sm:text-sm leading-relaxed font-medium">
                            {selectedPracticaDetail.detalle || '—'}
                          </p>

                          {selectedPracticaDetail.excepcion && (
                            <div className="pt-2.5 border-t border-border/40 text-xs space-y-1">
                              <span className="font-semibold block text-text">
                                Excepción aprobada:{' '}
                                {selectedPracticaDetail.excepcion.vence
                                  ? `vence ${selectedPracticaDetail.excepcion.vence}`
                                  : ''}
                              </span>
                              <p className="text-text-muted">
                                {selectedPracticaDetail.excepcion.motivo ||
                                  selectedPracticaDetail.excepcion.razon ||
                                  '—'}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 4. POR QUÉ IMPORTA */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                          Por qué importa
                        </span>
                        <p className="text-[13px] sm:text-sm leading-relaxed text-text p-3.5 rounded-lg border border-border bg-surface-2/30">
                          {selectedPracticaDetail.por_que || '—'}
                        </p>
                      </div>

                      {/* 5. VERIFICACIÓN */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                          Verificación
                        </span>
                        <div className="p-3.5 rounded-lg border border-border bg-surface-2/30 text-xs sm:text-[13px] space-y-2.5 text-text">
                          <div>
                            <span className="font-semibold text-text-muted block text-[11px] uppercase font-mono">
                              Cómo se comprueba
                            </span>
                            <span className="capitalize font-medium text-text">
                              {selectedPracticaDetail.como_se_comprueba || '—'}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-text-muted block text-[11px] uppercase font-mono">
                              Último resultado
                            </span>
                            <span className="font-mono text-text">
                              {selectedPracticaDetail.fecha_revision ||
                                activeEvaluacion?.fecha ||
                                '—'}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-text-muted block text-[11px] uppercase font-mono">
                              Evidencia completa
                            </span>
                            <div className="mt-1 p-2.5 rounded bg-surface border border-border font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-text">
                              {selectedPracticaDetail.evidencia ||
                                selectedPracticaDetail.detalle ||
                                '—'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 6. ÚLTIMO CAMBIO DE ESTADO */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                          Último cambio de estado
                        </span>
                        <div className="p-3 rounded-lg border border-border bg-surface-2/30 text-xs sm:text-[13px] text-text-muted font-mono">
                          {selectedPracticaDetail.ultimo_cambio ||
                            'sin cambios desde la primera medición'}
                        </div>
                      </div>
                    </div>
                  </aside>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* PESTAÑA 3: EXCEPCIONES (Registro ordenado por vencimiento)         */}
      {/* ================================================================== */}
      {activeTab === 'excepciones' && (
        <section className="rounded-xl border border-border bg-surface overflow-hidden">
          <div className="p-4 border-b border-border space-y-1">
            <h2 className="text-base font-bold text-text">
              Registro de excepciones
            </h2>
            <p className="text-xs text-text-muted">
              Ordenadas por vencimiento. Al vencer, la práctica vuelve a
              evaluarse y puede bloquear el despliegue.
            </p>
          </div>

          {sortedExcepciones.length === 0 ? (
            <div className="p-6">
              <EmptyState
                titulo="Sin excepciones registradas"
                mensaje="Hoy ningún departamento tiene excepciones activas ni por vencer. Cuando una práctica tenga una excepción temporal aprobada con fecha de vencimiento, aparecerá aquí ordenada por proximidad de caducidad."
                icono={<FileText className="w-5 h-5" />}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[960px]">
                <thead className="bg-surface-2 text-text-muted border-b border-border text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="px-3.5 py-2.5 font-bold">Departamento</th>
                    <th className="px-3.5 py-2.5 font-bold">N°</th>
                    <th className="px-3.5 py-2.5 font-bold">Práctica</th>
                    <th className="px-3.5 py-2.5 font-bold">Prioridad</th>
                    <th className="px-3.5 py-2.5 font-bold">Razón</th>
                    <th className="px-3.5 py-2.5 font-bold">Responsable</th>
                    <th className="px-3.5 py-2.5 font-bold">Vence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sortedExcepciones.map((ex, idx) => {
                    const num = Number(ex.n ?? ex.practica ?? 0);
                    const cat = catalogoMap.get(num);
                    return (
                      <tr key={idx} className="hover:bg-surface-2/50">
                        <td className="px-3.5 py-2.5 font-semibold text-text">
                          {ex.departamento || '—'}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono font-bold text-text">
                          {num || '—'}
                        </td>
                        <td className="px-3.5 py-2.5 text-text">
                          {ex.nombre || cat?.nombre || '—'}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <PrioridadBadge
                            prioridad={cat?.prioridad || 'Recomendada'}
                          />
                        </td>
                        <td className="px-3.5 py-2.5 text-text-muted">
                          {ex.razon || ex.motivo || '—'}
                        </td>
                        <td className="px-3.5 py-2.5 text-text">
                          {ex.responsable || ex.aprobada_por || '—'}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-text">
                          {ex.vence}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ================================================================== */}
      {/* PIE FIJO: Leyenda de estados, frescura y regla de score            */}
      {/* ================================================================== */}
      <footer className="p-5 rounded-xl border border-border bg-surface grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        <div className="space-y-2">
          <b className="text-sm font-bold text-text block">
            Estado de cada práctica
          </b>
          <div className="flex flex-wrap items-center gap-1.5">
            <PracticaEstadoBadge estado="cumple" />
            <PracticaEstadoBadge estado="falla" />
            <PracticaEstadoBadge estado="parcial" />
            <PracticaEstadoBadge estado="excepcion" />
            <PracticaEstadoBadge estado="pendiente" />
            <PracticaEstadoBadge estado="no-aplica" />
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-surface-2 text-text-muted border border-border">
              — sin datos todavía
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <b className="text-sm font-bold text-text block">
            Frescura del dato (umbrales)
          </b>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              ✓ Al día · {umbrales.frescura_dias.al_dia} días o menos
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              ◐ Atrasado · {umbrales.frescura_dias.al_dia + 1} a{' '}
              {umbrales.frescura_dias.atrasado} días
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30">
              ✕ Vencido · más de {umbrales.frescura_dias.atrasado} días
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <b className="text-sm font-bold text-text block">
            Score y estado global
          </b>
          <p className="text-text-muted leading-relaxed">
            Score = promedio ponderado de las prácticas que aplican (
            {Object.entries(umbrales.pesos).map(([k, v], idx) => (
              <React.Fragment key={k}>
                {idx > 0 && ', '}
                {k.toLowerCase()} {v}
              </React.Fragment>
            ))}
            ). Rojo si hay una obligatoria en falla o el dato está vencido;
            amarillo si hay parciales, fallas no obligatorias, pendientes,
            excepciones por vencer (≤ {umbrales.excepcion_por_vencer_dias} d) o
            revisión atrasada. Un dato vencido no cuenta como cumplido.
          </p>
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
  onOpenAlert: (deptId: string, practicaNum: number | null) => void;
}> = ({ alertas, onOpenAlert }) => {
  return (
    <aside className="rounded-xl border border-border bg-surface p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          <h2 className="text-base font-bold text-text">Alertas activas</h2>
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
        <div className="divide-y divide-border">
          {alertas.map((al, idx) => (
            <button
              key={`${al.departamento}-${al.practica}-${idx}`}
              type="button"
              onClick={() => onOpenAlert(al.departamento, al.practica)}
              className="w-full py-3 first:pt-1 last:pb-1 flex items-start gap-2.5 text-left hover:opacity-90 transition cursor-pointer"
            >
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/35 shrink-0 mt-0.5">
                <span aria-hidden="true">✕</span>
                <span>{capitalizeText(al.tipo)}</span>
              </span>
              <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                <b className="font-semibold text-text block">{al.titulo}</b>
                <span className="text-text-muted block leading-relaxed">
                  {al.detalle}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </aside>
  );
};
