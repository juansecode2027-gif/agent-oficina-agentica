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
  LayoutGrid,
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
import {
  PracticaDetallePanel,
  AgentOpsReverseBadge,
  AgentOpsVinculoInverso,
} from '../components/practicas/PracticaDetallePanel';
import { BuenasPracticasTabSwitcher } from '../components/practicas/BuenasPracticasTabSwitcher';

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
  agentops?: AgentOpsVinculoInverso | null;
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
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap select-none',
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

/* -------------------------------------------------------------------------- */
/* Paleta y tema por familia (Branding oficial DevMinus)                      */
/* -------------------------------------------------------------------------- */

export interface FamiliaTheme {
  accent: string;
  bg: string;
  border: string;
  badgeBg: string;
}

export function getFamiliaTheme(
  nombreOrIndex: string | number,
  isDark: boolean
): FamiliaTheme {
  const str = String(nombreOrIndex).toLowerCase();

  // 1. Diseño y arquitectura (DevMinus Chart 1 - Blue)
  if (str.includes('diseño') || str === '0') {
    return isDark
      ? {
          accent: '#7ea6e8',
          bg: 'rgba(126, 166, 232, 0.12)',
          border: 'rgba(126, 166, 232, 0.35)',
          badgeBg: 'rgba(126, 166, 232, 0.22)',
        }
      : {
          accent: '#2554a5',
          bg: 'rgba(60, 99, 166, 0.08)',
          border: 'rgba(60, 99, 166, 0.3)',
          badgeBg: 'rgba(60, 99, 166, 0.15)',
        };
  }

  // 2. Prompts (DevMinus Action / Chart 2 - Orange)
  if (str.includes('prompt') || str === '1') {
    return isDark
      ? {
          accent: '#f26b3a',
          bg: 'rgba(242, 107, 58, 0.12)',
          border: 'rgba(242, 107, 58, 0.35)',
          badgeBg: 'rgba(242, 107, 58, 0.22)',
        }
      : {
          accent: '#c94413',
          bg: 'rgba(224, 83, 31, 0.08)',
          border: 'rgba(224, 83, 31, 0.3)',
          badgeBg: 'rgba(224, 83, 31, 0.15)',
        };
  }

  // 3. Evaluación (evals) (DevMinus State Ok - Emerald/Green)
  if (str.includes('evalua') || str === '2') {
    return isDark
      ? {
          accent: '#22c55e',
          bg: 'rgba(34, 197, 94, 0.12)',
          border: 'rgba(34, 197, 94, 0.35)',
          badgeBg: 'rgba(34, 197, 94, 0.22)',
        }
      : {
          accent: '#15803d',
          bg: 'rgba(22, 163, 74, 0.08)',
          border: 'rgba(22, 163, 74, 0.3)',
          badgeBg: 'rgba(22, 163, 74, 0.15)',
        };
  }

  // 4. Observabilidad y trazabilidad (DevMinus Chart 5 - Rose/Pink)
  if (str.includes('observa') || str === '3') {
    return isDark
      ? {
          accent: '#e58fb0',
          bg: 'rgba(229, 143, 176, 0.12)',
          border: 'rgba(229, 143, 176, 0.35)',
          badgeBg: 'rgba(229, 143, 176, 0.22)',
        }
      : {
          accent: '#9d365f',
          bg: 'rgba(176, 69, 111, 0.08)',
          border: 'rgba(176, 69, 111, 0.3)',
          badgeBg: 'rgba(176, 69, 111, 0.15)',
        };
  }

  // 5. Costos y rendimiento (DevMinus Amber/Gold)
  if (str.includes('costo') || str === '4') {
    return isDark
      ? {
          accent: '#fbbf24',
          bg: 'rgba(251, 191, 36, 0.12)',
          border: 'rgba(251, 191, 36, 0.35)',
          badgeBg: 'rgba(251, 191, 36, 0.22)',
        }
      : {
          accent: '#b45309',
          bg: 'rgba(217, 119, 6, 0.08)',
          border: 'rgba(217, 119, 6, 0.3)',
          badgeBg: 'rgba(217, 119, 6, 0.15)',
        };
  }

  // 6. Confiabilidad (DevMinus Chart 4 - Purple)
  if (str.includes('confia') || str === '5') {
    return isDark
      ? {
          accent: '#b8a1e0',
          bg: 'rgba(184, 161, 224, 0.12)',
          border: 'rgba(184, 161, 224, 0.35)',
          badgeBg: 'rgba(184, 161, 224, 0.22)',
        }
      : {
          accent: '#6b4f98',
          bg: 'rgba(122, 92, 168, 0.08)',
          border: 'rgba(122, 92, 168, 0.3)',
          badgeBg: 'rgba(122, 92, 168, 0.15)',
        };
  }

  // 7. Seguridad y guardrails (DevMinus State Error - Red)
  if (str.includes('seguridad') || str === '6') {
    return isDark
      ? {
          accent: '#f87171',
          bg: 'rgba(248, 113, 113, 0.12)',
          border: 'rgba(248, 113, 113, 0.35)',
          badgeBg: 'rgba(248, 113, 113, 0.22)',
        }
      : {
          accent: '#b91c1c',
          bg: 'rgba(220, 38, 38, 0.08)',
          border: 'rgba(220, 38, 38, 0.3)',
          badgeBg: 'rgba(220, 38, 38, 0.15)',
        };
  }

  // 8. RAG (recuperación de documentos) (DevMinus Chart 3 - Teal)
  if (str.includes('rag') || str === '7') {
    return isDark
      ? {
          accent: '#74bdb5',
          bg: 'rgba(116, 189, 181, 0.12)',
          border: 'rgba(116, 189, 181, 0.35)',
          badgeBg: 'rgba(116, 189, 181, 0.22)',
        }
      : {
          accent: '#23655f',
          bg: 'rgba(44, 123, 116, 0.08)',
          border: 'rgba(44, 123, 116, 0.3)',
          badgeBg: 'rgba(44, 123, 116, 0.15)',
        };
  }

  // 9. Despliegue y ciclo de vida (CI/CD) (DevMinus Cyan)
  if (str.includes('despliegue') || str.includes('ci/cd') || str === '8') {
    return isDark
      ? {
          accent: '#38bdf8',
          bg: 'rgba(56, 189, 248, 0.12)',
          border: 'rgba(56, 189, 248, 0.35)',
          badgeBg: 'rgba(56, 189, 248, 0.22)',
        }
      : {
          accent: '#0369a1',
          bg: 'rgba(2, 132, 199, 0.08)',
          border: 'rgba(2, 132, 199, 0.3)',
          badgeBg: 'rgba(2, 132, 199, 0.15)',
        };
  }

  // 10. Equipo y proceso (DevMinus Indigo)
  if (str.includes('equipo') || str === '9') {
    return isDark
      ? {
          accent: '#818cf8',
          bg: 'rgba(129, 140, 248, 0.12)',
          border: 'rgba(129, 140, 248, 0.35)',
          badgeBg: 'rgba(129, 140, 248, 0.22)',
        }
      : {
          accent: '#4338ca',
          bg: 'rgba(79, 70, 229, 0.08)',
          border: 'rgba(79, 70, 229, 0.3)',
          badgeBg: 'rgba(79, 70, 229, 0.15)',
        };
  }

  return isDark
    ? {
        accent: '#a1a1a1',
        bg: 'rgba(161, 161, 161, 0.10)',
        border: 'rgba(161, 161, 161, 0.35)',
        badgeBg: 'rgba(161, 161, 161, 0.18)',
      }
    : {
        accent: '#525252',
        bg: 'rgba(82, 82, 82, 0.06)',
        border: 'rgba(82, 82, 82, 0.25)',
        badgeBg: 'rgba(82, 82, 82, 0.12)',
      };
}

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
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap',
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

/* -------------------------------------------------------------------------- */
/* Orden visual del Detalle (2026-12-23): naranja = actuar/elegido; el color   */
/* de estado solo en el estado. Ver 2-contrato/prompts-gemini/                */
/* gemini-dashboard-19-orden-visual.md                                        */
/* -------------------------------------------------------------------------- */

const ORDEN_ESTADOS: EstadoPractica[] = [
  'falla',
  'parcial',
  'pendiente',
  'excepcion',
  'cumple',
  'no-aplica',
];

const BARRA_ESTADO: Record<EstadoPractica, string> = {
  falla: 'bg-red-600 dark:bg-red-500',
  parcial: 'bg-amber-500 dark:bg-amber-400',
  pendiente: 'bg-blue-500 dark:bg-blue-400',
  excepcion: 'bg-purple-500 dark:bg-purple-400',
  cumple: 'bg-emerald-600 dark:bg-emerald-500',
  'no-aplica': 'bg-zinc-300 dark:bg-zinc-600',
};

const INSIGNIA_ESTADO: Record<EstadoPractica, string> = {
  falla: 'bg-red-500/15 text-red-700 dark:text-red-300',
  parcial: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  pendiente: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  excepcion: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
  cumple: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  'no-aplica': 'bg-surface-2 text-text-muted',
};

/** Estado como insignia: fondo suave y sin borde, para que no parezca un botón. */
const EstadoInsignia: React.FC<{ estado: EstadoPractica | string }> = ({ estado }) => {
  const est = (ESTADO_PRACTICA_META[estado as EstadoPractica] ? estado : 'no-aplica') as EstadoPractica;
  const meta = ESTADO_PRACTICA_META[est];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap',
        INSIGNIA_ESTADO[est]
      )}
    >
      <span aria-hidden="true">{meta.symbol}</span>
      {meta.label}
    </span>
  );
};

/** Estado global del departamento con la misma forma de insignia. */
const EstadoGlobalInsignia: React.FC<{ estadoGlobal: EstadoGlobalDept; etiqueta?: string }> = ({
  estadoGlobal,
  etiqueta,
}) => {
  const clase =
    estadoGlobal === 'rojo'
      ? INSIGNIA_ESTADO.falla
      : estadoGlobal === 'amarillo'
      ? INSIGNIA_ESTADO.parcial
      : estadoGlobal === 'verde'
      ? INSIGNIA_ESTADO.cumple
      : INSIGNIA_ESTADO['no-aplica'];
  const texto =
    etiqueta ||
    (estadoGlobal === 'rojo'
      ? 'En rojo'
      : estadoGlobal === 'amarillo'
      ? 'En amarillo'
      : estadoGlobal === 'verde'
      ? 'En verde'
      : 'sin datos todavía');
  return (
    <span className={cn('px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap', clase)}>
      {texto}
    </span>
  );
};

/** Prioridad como texto con un punto: negro = obligatoria, gris = el resto. */
const PrioridadTexto: React.FC<{ prioridad: string }> = ({ prioridad }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-text">
    <span
      aria-hidden="true"
      className={cn(
        'w-1.5 h-1.5 rounded-full',
        prioridad === 'Obligatoria' ? 'bg-text' : 'bg-text-faint'
      )}
    />
    {prioridad}
  </span>
);

/** Una sola línea: fecha del escaneo, hace cuánto y la frescura en su color. */
const LineaEscaneo: React.FC<{
  fecha: string | null | undefined;
  dias: number | null | undefined;
  frescura: FrescuraInfo | null | undefined;
}> = ({ fecha, dias, frescura }) => {
  const color =
    frescura?.id === 'al-dia'
      ? { punto: 'bg-emerald-500', texto: 'text-emerald-700 dark:text-emerald-300' }
      : frescura?.id === 'atrasado'
      ? { punto: 'bg-amber-500', texto: 'text-amber-700 dark:text-amber-300' }
      : frescura
      ? { punto: 'bg-red-500', texto: 'text-red-700 dark:text-red-300' }
      : { punto: 'bg-text-faint', texto: 'text-text-muted' };
  const palabra = frescura
    ? frescura.id === 'al-dia'
      ? 'al día'
      : frescura.id === 'atrasado'
      ? 'atrasado'
      : frescura.etiqueta.split('·')[0].trim().toLowerCase()
    : 'sin datos de frescura';
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-text-muted">
      <span aria-hidden="true" className={cn('w-2 h-2 rounded-full', color.punto)} />
      <span>
        Último escaneo <span className="font-mono text-text">{fecha || '—'}</span>
        {dias != null && ` · hace ${dias} ${dias === 1 ? 'día' : 'días'}`}
        {' · '}
        <span className={cn('font-medium', color.texto)}>{palabra}</span>
      </span>
    </div>
  );
};

/** Resumen en texto de los estados de varias prácticas («1 en falla · 4 parciales»). */
function resumenEstados(estados: (EstadoPractica | undefined)[]): { texto: string; color: string } {
  const c: Record<string, number> = {};
  estados.forEach((e) => {
    const k = e || 'pendiente';
    c[k] = (c[k] || 0) + 1;
  });
  const partes: string[] = [];
  if (c.falla) partes.push(`${c.falla} en falla`);
  if (c.parcial) partes.push(`${c.parcial} ${c.parcial === 1 ? 'parcial' : 'parciales'}`);
  if (c.pendiente) partes.push(`${c.pendiente} ${c.pendiente === 1 ? 'pendiente' : 'pendientes'}`);
  if (c.excepcion) partes.push(`${c.excepcion} ${c.excepcion === 1 ? 'excepción' : 'excepciones'}`);
  if (c.cumple) partes.push(`${c.cumple} ${c.cumple === 1 ? 'cumple' : 'cumplen'}`);
  const color = c.falla
    ? 'text-red-700 dark:text-red-300'
    : c.parcial
    ? 'text-amber-700 dark:text-amber-300'
    : 'text-text-muted';
  return { texto: partes.join(' · ') || '—', color };
}

const tabDeptClass = (on: boolean) =>
  cn(
    'h-11 px-3.5 -mb-px border-b-2 text-sm whitespace-nowrap transition-colors cursor-pointer',
    on
      ? 'border-action text-text font-semibold'
      : 'border-transparent text-text-muted hover:text-text'
  );

const railClass = (on: boolean) =>
  cn(
    'w-full min-h-[44px] px-2.5 rounded-lg flex items-center gap-2.5 text-sm text-left transition-colors cursor-pointer',
    on
      ? 'bg-action/12 text-text font-semibold'
      : 'text-text-muted hover:text-text hover:bg-surface-2/70'
  );

/** Marca a la derecha de cada departamento: su score con el color del estado, o «sin medir». */
const MarcaDepartamento: React.FC<{ dept: DepartamentoPracticaRow }> = ({ dept }) => {
  if (dept.estado !== 'medido') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-text-muted whitespace-nowrap">
        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-text-faint" />
        sin medir
      </span>
    );
  }
  const tono =
    dept.estado_global === 'rojo'
      ? { punto: BARRA_ESTADO.falla, texto: 'text-red-700 dark:text-red-300' }
      : dept.estado_global === 'amarillo'
      ? { punto: BARRA_ESTADO.parcial, texto: 'text-amber-700 dark:text-amber-300' }
      : dept.estado_global === 'verde'
      ? { punto: BARRA_ESTADO.cumple, texto: 'text-emerald-700 dark:text-emerald-300' }
      : { punto: 'bg-text-faint', texto: 'text-text-muted' };
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-mono whitespace-nowrap', tono.texto)}>
      <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full', tono.punto)} />
      {formatCumplimientoPct(dept.cumplimiento)}
    </span>
  );
};

const segGrupoClass =
  'flex flex-wrap items-center gap-0.5 p-0.5 rounded-lg bg-surface-2 ring-1 ring-border';

const segClass = (on: boolean) =>
  cn(
    'h-8 px-2.5 rounded-md text-xs whitespace-nowrap transition-colors cursor-pointer',
    on
      ? 'bg-surface text-text font-semibold shadow-xs'
      : 'bg-transparent text-text-muted hover:text-text'
  );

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
  const isDark = modo === 'oscuro';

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
  const [detallesAbiertos, setDetallesAbiertos] = useState<boolean>(false);
  const [resolverAbierto, setResolverAbierto] = useState<number | null>(null);
  const [sinMedirAbierto, setSinMedirAbierto] = useState<boolean>(false);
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
      window.history.pushState({}, '', url.toString());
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
        agentops: cat?.agentops ?? null,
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

  // Orden visual: estados con datos (barra), estados en 0 (se avisan) y si la frescura es la misma en todas las filas
  const estadosConDatos = ORDEN_ESTADOS.filter((e) => conteosEstadoDetalle[e] > 0);
  const estadosEnCero = ORDEN_ESTADOS.filter(
    (e) => conteosEstadoDetalle[e] === 0 && (e === 'pendiente' || e === 'excepcion')
  );
  const frescuraUniforme = mergedPracticas.every(
    (p) =>
      p.estado === 'no-aplica' ||
      !p.frescura ||
      p.frescura.id === (activeDeptMeta?.frescura?.id ?? p.frescura.id)
  );
  const columnasTabla = frescuraUniforme ? 6 : 7;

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
          El archivo de 19 · Cumplimiento de prácticas reporta{' '}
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
        titulo="Error al cargar 19 · Cumplimiento de prácticas"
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
      'px-2.5 py-0.5 rounded-full border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap select-none',
      isActive
        ? 'bg-action border-action text-white font-semibold shadow-2xs'
        : 'bg-surface border-border text-text-muted hover:text-text hover:bg-surface-2'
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

  // Columna de departamentos: los medidos primero, todos con el mismo estilo (ninguno contiene a los otros)
  const railDepartamentos = [...departamentos].sort(
    (a, b) => (a.estado === 'medido' ? 0 : 1) - (b.estado === 'medido' ? 0 : 1)
  );
  // Tabla «Todos · comparar»: los sin medir van plegados en una fila
  const medidosDept = sortedFilteredDepartamentos.filter((d) => d.estado === 'medido');
  const sinMedirDept = sortedFilteredDepartamentos.filter((d) => d.estado !== 'medido');
  const verSinMedir =
    sinMedirAbierto || deptEstadoFilter === 'sin-datos' || deptSearch.trim() !== '';
  const filasDepartamentos = verSinMedir ? [...medidosDept, ...sinMedirDept] : medidosDept;
  const filaSinMedir = sinMedirDept.length > 0 && (
    <tr>
      <td colSpan={13} className="p-0">
        <button
          type="button"
          aria-expanded={verSinMedir}
          onClick={() => setSinMedirAbierto(!sinMedirAbierto)}
          className="w-full min-h-[44px] px-3.5 inline-flex items-center gap-2 text-left text-sm text-text-muted bg-surface-2/50 hover:text-text cursor-pointer"
        >
          {verSinMedir ? (
            <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          {sinMedirDept.length}{' '}
          {sinMedirDept.length === 1 ? 'departamento sin medir' : 'departamentos sin medir'} todavía
        </button>
      </td>
    </tr>
  );
  // Excepciones del departamento elegido (tarjeta al lado de «Qué resolver primero»)
  const excepcionesDept = [...(activeEvaluacion?.excepciones || [])].sort((a, b) =>
    String(a.vence || '').localeCompare(String(b.vence || ''))
  );
  const excepcionesPorVencer = excepcionesDept.filter((e) => e.por_vencer).length;

  return (
    <div className="space-y-6 pb-10">
      {/* 1. Encabezado: título, selector LLMOps / AgentOps compacto y un solo aviso */}
      <SectionHeader
        routeId="buenas-practicas"
        numero={19}
        titulo="Cumplimiento de prácticas"
        subtituloTecnico="LLMOps & AgentOps scorecard"
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={[]}
        ocultarAvisoParcial
      />

      <div className="flex flex-wrap items-center gap-3">
        <BuenasPracticasTabSwitcher
          activeTab="llmops"
          isAiEngMode={false}
          variante="compacto"
          llmopsSubtitle={`${departamentos.filter((d) => d.estado === 'medido').length} de ${departamentos.length} departamentos medidos · catálogo de 63 prácticas`}
          agentopsSubtitle="16 prácticas para operar agentes que deciden y actúan · 8 compartidas con LLMOps"
        />
        <div className="flex-[1_1_420px] min-w-0 flex flex-wrap items-center gap-x-3 gap-y-1 px-3.5 py-2.5 rounded-lg border border-border bg-surface text-xs text-text-muted">
          <Info className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
          <span className="flex-1 min-w-[220px]">
            {[
              fuente?.nota,
              !data.ejemplo && data.estado_datos === 'parcial'
                ? 'Sin corridas reales todavía: lo que depende de ellas aparece como —.'
                : null,
            ]
              .filter(Boolean)
              .join(' ')}
          </span>
          {fuente?.catalogo && (
            <span className="font-mono text-[11px] shrink-0">
              Catálogo v{fuente.catalogo.version} · Hoy: {data.hoy}
            </span>
          )}
        </div>
      </div>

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

      {/* Columna de departamentos a la izquierda (todos como pares) y el contenido a la derecha */}
      <div className="flex flex-wrap gap-5 items-start">
        <nav
          aria-label="Departamentos"
          className="flex-[1_1_240px] lg:max-w-[280px] rounded-xl border border-border bg-surface p-2 space-y-0.5 lg:sticky lg:top-4"
        >
          <button
            type="button"
            aria-current={activeTab === 'departamentos' ? 'page' : undefined}
            onClick={() => handleSelectTab('departamentos')}
            className={railClass(activeTab === 'departamentos')}
          >
            <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">Todos · comparar</span>
          </button>
          <div className="px-2.5 pt-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Departamentos
          </div>
          {railDepartamentos.map((d) => {
            const on = activeTab === 'detalle' && activeDeptMeta?.id === d.id;
            return (
              <button
                key={d.id}
                type="button"
                aria-current={on ? 'page' : undefined}
                onClick={() => handleSelectTab('detalle', d.id)}
                className={railClass(on)}
              >
                <span className="flex-1 min-w-0 truncate">{d.nombre}</span>
                <MarcaDepartamento dept={d} />
              </button>
            );
          })}
          <div className="my-1.5 border-t border-border" />
          <button
            type="button"
            aria-current={activeTab === 'excepciones' ? 'page' : undefined}
            onClick={() => handleSelectTab('excepciones')}
            className={railClass(activeTab === 'excepciones')}
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">Registro de excepciones</span>
            <span className="font-mono text-xs text-text-muted">{sortedExcepciones.length}</span>
          </button>
        </nav>

        <div className="flex-[999_1_640px] min-w-0 space-y-6">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data.kpis || []).map((kpi: KPI) => {
              const isNull = kpi.valor === null || kpi.valor === undefined;
              const valFormatted = isNull
                ? 'sin datos todavía'
                : formatValue(kpi.valor, kpi.unidad, kpi.formato);

              const colorNumero =
                kpi.estado === 'error'
                  ? 'text-red-700 dark:text-red-300'
                  : kpi.estado === 'alerta'
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-text';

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
                    </div>
                    <div className={cn('mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums', colorNumero)}>
                      {valFormatted}
                    </div>
                  </div>
                  <div className="text-xs text-text-muted leading-snug">
                    {kpi.detalle || 'sin datos todavía'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tabla de Departamentos (13 columnas exactas) + Alertas activas al lado */}
          <div className="grid grid-cols-1 gap-6 items-start">
            <div
              className={cn(
                'rounded-xl border border-border bg-surface overflow-hidden',
                enfoque === 'vigilar' ? 'xl:col-span-12' : 'xl:col-span-8'
              )}
            >
              {/* Encabezado de la tarjeta Departamentos con buscador y chips como en la referencia */}
              <div className="p-4 border-b border-border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[15px] font-semibold text-text">
                    Comparar departamentos ({sortedFilteredDepartamentos.length} de{' '}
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

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-3 rounded-xl bg-surface-2/60">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted">Estado</span>
                    <div role="group" aria-label="Estado global" className={segGrupoClass}>
                      {[
                        { id: 'todos', label: 'Todos' },
                        { id: 'rojo', label: 'En rojo' },
                        { id: 'amarillo', label: 'En amarillo' },
                        { id: 'verde', label: 'En verde' },
                        { id: 'sin-datos', label: 'Sin medir' },
                      ].map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={deptEstadoFilter === c.id}
                          onClick={() => setDeptEstadoFilter(c.id)}
                          className={segClass(deptEstadoFilter === c.id)}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted">Frescura</span>
                    <div role="group" aria-label="Frescura" className={segGrupoClass}>
                      {[
                        { id: 'todas', label: 'Todas' },
                        { id: 'al-dia', label: 'Al día' },
                        { id: 'atrasado', label: 'Atrasado' },
                        { id: 'vencido', label: 'Vencido' },
                      ].map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={deptFrescuraFilter === c.id}
                          onClick={() => setDeptFrescuraFilter(c.id)}
                          className={segClass(deptFrescuraFilter === c.id)}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabla de 13 columnas en orden estricto */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[1620px] border-collapse">
                  <thead className="text-text-muted border-b border-border text-xs">
                    <tr>
                      <th className="px-3.5 py-3 font-medium">Departamento</th>
                      <th className="px-3.5 py-3 font-medium">Responsable</th>
                      <th className="px-3.5 py-3 font-medium">Perfil</th>
                      <th className="px-3.5 py-3 font-medium">Estado global</th>
                      <th className="px-3.5 py-3 font-medium min-w-[210px]">
                        Score
                      </th>
                      <th className="px-3.5 py-3 font-medium">Oblig. en falla</th>
                      <th className="px-3.5 py-3 font-medium">Advertencias</th>
                      <th className="px-3.5 py-3 font-medium">Excepciones</th>
                      <th className="px-3.5 py-3 font-medium">Pendientes</th>
                      <th className="px-3.5 py-3 font-medium">Último escaneo</th>
                      <th className="px-3.5 py-3 font-medium">Frescura</th>
                      <th className="px-3.5 py-3 font-medium">Commit</th>
                      <th className="px-3.5 py-3 font-medium">
                        Versión de política
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {medidosDept.length === 0 && filaSinMedir}
                    {filasDepartamentos.map((dept, idxDept) => {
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
                        <React.Fragment key={dept.id}>
                        <tr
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
                              <span className="text-text underline decoration-border underline-offset-4">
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
                            <EstadoGlobalInsignia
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
                        {idxDept === medidosDept.length - 1 && filaSinMedir}
                        </React.Fragment>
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
          {!activeDeptMeta ||
          activeDeptMeta.estado !== 'medido' ||
          !activeEvaluacion ? (
            <section className="rounded-xl border border-border bg-surface px-8 py-10 flex flex-col items-start gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-text">
                {activeDeptMeta?.nombre || 'Departamento'}
              </h2>
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-surface-2 text-text-muted">
                Sin medir todavía
              </span>
              <p className="max-w-[560px] text-sm text-text-muted leading-relaxed">
                Este departamento aún no se ha medido contra las 63 prácticas. Cuando
                se mida, aquí aparecerán su score, qué resolver primero y sus
                excepciones. No se inventa ninguna cifra.
              </p>
            </section>
          ) : (
            <>
              {/* Resumen del departamento en una sola tarjeta: score y escaneo a la izquierda, estado de las prácticas a la derecha */}
              <section className="p-6 rounded-xl border border-border bg-surface flex flex-wrap gap-x-10 gap-y-6 items-center">
                <div className="flex-[1_1_320px] min-w-0 space-y-2.5">
                  <h2 className="text-xl sm:text-2xl font-bold text-text">
                    {activeDeptMeta.nombre}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <b className="font-mono text-4xl sm:text-5xl font-bold text-text leading-none tabular-nums">
                      {formatCumplimientoPct(activeDeptMeta.cumplimiento)}
                    </b>
                    <EstadoGlobalInsignia
                      estadoGlobal={activeDeptMeta.estado_global}
                      etiqueta={activeDeptMeta.etiqueta_global}
                    />
                    {(activeDeptMeta.variacion_puntos ??
                      activeEvaluacion.variacion_puntos) != null && (
                      <span
                        className={cn(
                          'text-xs font-mono font-semibold',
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
                    )}
                  </div>
                  <LineaEscaneo
                    fecha={activeEvaluacion.fecha}
                    dias={activeDeptMeta.dias}
                    frescura={activeDeptMeta.frescura}
                  />
                  {activeEvaluacion.historial.length <= 1 ? (
                    <p className="text-xs text-text-muted">
                      La tendencia aparece con la 2.ª medición.
                    </p>
                  ) : (
                    <div className="max-w-[300px] space-y-1">
                      <span className="text-xs text-text-muted">
                        Tendencia · {activeEvaluacion.historial.length} mediciones
                      </span>
                      <div
                        role="img"
                        aria-label="Barras de tendencia del score"
                        className="h-14 flex items-end gap-1.5"
                      >
                        {activeEvaluacion.historial.slice(-8).map((hItem, idx, arr) => {
                          const pct =
                            hItem.cumplimiento <= 1
                              ? Math.round(hItem.cumplimiento * 1000) / 10
                              : hItem.cumplimiento;
                          const heightPct = Math.max(12, Math.min(100, pct));
                          const isLast = idx === arr.length - 1;
                          return (
                            <div
                              key={`${hItem.fecha}-${idx}`}
                              className="flex-1 flex flex-col items-center justify-end h-full gap-1 max-w-[36px]"
                              title={`${hItem.fecha}: ${formatCumplimientoPct(
                                hItem.cumplimiento
                              )}`}
                            >
                              <div
                                className={cn(
                                  'w-full rounded-t',
                                  isLast ? 'bg-text/70' : 'bg-text/20'
                                )}
                                style={{ height: `${heightPct}%` }}
                              />
                              <span className="font-mono text-[10px] text-text-muted">
                                {hItem.fecha.slice(5)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex-[1_1_380px] min-w-0 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-text">
                      Estado de las {mergedPracticas.length || 63} prácticas
                    </h3>
                    <button
                      type="button"
                      aria-expanded={detallesAbiertos}
                      onClick={() => setDetallesAbiertos((v) => !v)}
                      className="h-9 px-3 rounded-lg border border-border bg-surface text-xs text-text inline-flex items-center gap-1.5 hover:bg-surface-2 transition-colors cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5 text-text-muted" aria-hidden="true" />
                      Detalles
                    </button>
                  </div>
                  <div className="flex h-3.5 rounded-full overflow-hidden gap-0.5">
                    {estadosConDatos.map((est) => {
                      const sel = practicaEstadoFilter === est;
                      const atenuado = practicaEstadoFilter !== 'todos' && !sel;
                      return (
                        <button
                          key={est}
                          type="button"
                          aria-pressed={sel}
                          aria-label={`${ESTADO_PRACTICA_META[est].label}: ${conteosEstadoDetalle[est]}`}
                          onClick={() => setPracticaEstadoFilter(sel ? 'todos' : est)}
                          className={cn(
                            'h-full cursor-pointer transition-opacity',
                            BARRA_ESTADO[est],
                            atenuado && 'opacity-30'
                          )}
                          style={{ flexGrow: conteosEstadoDetalle[est] }}
                        />
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap gap-x-1.5 gap-y-1">
                    {estadosConDatos.map((est) => {
                      const sel = practicaEstadoFilter === est;
                      return (
                        <button
                          key={est}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => setPracticaEstadoFilter(sel ? 'todos' : est)}
                          className={cn(
                            'h-9 px-2.5 rounded-lg inline-flex items-center gap-2 text-sm cursor-pointer transition-colors',
                            sel
                              ? 'bg-surface-2 ring-1 ring-action text-text'
                              : 'text-text-muted hover:text-text hover:bg-surface-2/60'
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn('w-2.5 h-2.5 rounded-sm', BARRA_ESTADO[est])}
                          />
                          {ESTADO_PRACTICA_META[est].label}
                          <b className="font-mono text-text tabular-nums">
                            {conteosEstadoDetalle[est]}
                          </b>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-text-muted">
                    {estadosEnCero.length > 0
                      ? `${estadosEnCero
                          .map((e) => ESTADO_PRACTICA_META[e].label)
                          .join(' y ')} en 0: no se muestran · `
                      : ''}
                    Haz clic en un color para filtrar la tabla
                  </p>
                </div>

                {detallesAbiertos && (
                  <dl className="basis-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 p-4 rounded-lg bg-surface-2/60 text-xs">
                    <div>
                      <dt className="text-text-muted">Responsable</dt>
                      <dd className="text-text font-medium">
                        {activeDeptMeta.responsable ||
                          activeEvaluacion.responsable ||
                          'sin datos todavía'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Vía y commit</dt>
                      <dd className="text-text">
                        {activeEvaluacion.via} · commit{' '}
                        <span className="font-mono">
                          {activeEvaluacion.commit || activeDeptMeta.commit || '—'}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Versión de política</dt>
                      <dd className="text-text font-mono">
                        {activeEvaluacion.version_politica ||
                          activeDeptMeta.version_politica ||
                          (fuente?.catalogo?.version
                            ? `catálogo ${fuente.catalogo.version}`
                            : '—')}
                      </dd>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <dt className="text-text-muted">Perfil</dt>
                      <dd className="text-text">
                        {activeDeptMeta.perfil && activeDeptMeta.perfil.length > 0
                          ? activeDeptMeta.perfil.join(' · ')
                          : 'sin datos todavía'}
                      </dd>
                    </div>
                    {activeEvaluacion.nota && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-text-muted">Nota</dt>
                        <dd className="text-text leading-relaxed">
                          {activeEvaluacion.nota}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-stretch">
              <div className="xl:col-span-3 min-w-0">
              {/* «Qué resolver primero»: lista numerada con el resumen en texto; al abrir, los números llevan a su fila */}
              {activeEvaluacion.que_resolver_primero &&
                activeEvaluacion.que_resolver_primero.length > 0 && (
                  <section className="p-5 sm:px-6 rounded-xl border border-border bg-surface">
                    <h3 className="text-[15px] font-semibold text-text mb-2">
                      Qué resolver primero
                    </h3>
                    <ul className="divide-y divide-border">
                      {activeEvaluacion.que_resolver_primero.map((item) => {
                        const abierto = resolverAbierto === item.orden;
                        const resumen = resumenEstados(
                          item.practicas.map(
                            (n) => mergedPracticas.find((p) => p.n === n)?.estado
                          )
                        );
                        return (
                          <li key={item.orden}>
                            <button
                              type="button"
                              aria-expanded={abierto}
                              onClick={() =>
                                setResolverAbierto(abierto ? null : item.orden)
                              }
                              className="w-full min-h-[48px] py-2 flex items-center gap-3.5 text-left cursor-pointer group"
                            >
                              <span className="w-6 h-6 rounded-full bg-surface-2 text-text-muted text-xs font-semibold flex items-center justify-center shrink-0">
                                {item.orden}
                              </span>
                              <span className="flex-1 min-w-0 text-sm text-text group-hover:underline decoration-border underline-offset-4">
                                {item.accion}
                                {item.junto_con && (
                                  <span className="ml-2 text-xs text-text-muted">
                                    junto con {item.junto_con}
                                  </span>
                                )}
                              </span>
                              <span
                                className={cn(
                                  'text-xs font-medium whitespace-nowrap',
                                  resumen.color
                                )}
                              >
                                {resumen.texto}
                              </span>
                              {abierto ? (
                                <ChevronDown className="w-4 h-4 text-text-faint shrink-0" aria-hidden="true" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-text-faint shrink-0" aria-hidden="true" />
                              )}
                            </button>
                            {abierto && (
                              <div className="pl-10 pb-3 flex flex-wrap gap-x-4 gap-y-1.5">
                                {item.practicas.map((n) => {
                                  const pInfo = mergedPracticas.find((p) => p.n === n);
                                  const est = (pInfo?.estado || 'falla') as EstadoPractica;
                                  return (
                                    <button
                                      key={n}
                                      type="button"
                                      onClick={() => handleJumpToPractica(n)}
                                      className="inline-flex items-center gap-1.5 text-xs text-text hover:underline underline-offset-4 cursor-pointer"
                                    >
                                      <span
                                        aria-hidden="true"
                                        className={cn('w-2 h-2 rounded-full', BARRA_ESTADO[est])}
                                      />
                                      <span className="font-mono text-text-muted">#{n}</span>
                                      <span>{pInfo?.nombre || `Práctica ${n}`}</span>
                                      <span className="sr-only">
                                        ({ESTADO_PRACTICA_META[est]?.label})
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}

              </div>
              <section className="xl:col-span-2 min-w-0 p-5 sm:px-6 rounded-xl border border-border bg-surface flex flex-col gap-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[15px] font-semibold text-text">Excepciones</h3>
                  <span className="text-xs text-text-muted">
                    {excepcionesDept.length} activas · {excepcionesPorVencer} por vencer
                  </span>
                </div>
                {excepcionesDept.length === 0 ? (
                  <div className="flex-1 rounded-lg border border-dashed border-border p-5 flex flex-col justify-center gap-1.5">
                    <span className="text-sm font-medium text-text">
                      Ninguna excepción aprobada
                    </span>
                    <span className="text-[13px] text-text-muted leading-relaxed">
                      Cuando apruebes una, aquí verás la práctica, el motivo, quién
                      la aprobó y cuándo vence.
                    </span>
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {excepcionesDept.map((ex, i) => {
                      const num = Number(ex.n ?? ex.practica ?? 0);
                      const cat = catalogoMap.get(num);
                      return (
                        <li key={i} className="py-2.5 flex items-start justify-between gap-3 text-[13px]">
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => num && handleJumpToPractica(num)}
                              className="text-left text-text hover:underline underline-offset-4 cursor-pointer"
                            >
                              <span className="font-mono text-text-muted mr-1.5">#{num || '—'}</span>
                              {ex.nombre || cat?.nombre || '—'}
                            </button>
                            <div className="text-xs text-text-muted">
                              {ex.razon || ex.motivo || '—'}
                            </div>
                          </div>
                          <span
                            className={cn(
                              'text-xs font-mono whitespace-nowrap',
                              ex.por_vencer
                                ? 'text-amber-700 dark:text-amber-300'
                                : 'text-text-muted'
                            )}
                          >
                            vence {ex.vence}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
              </div>

              {/* Tabla «Prácticas por familia»: filtros en una franja, segmentados; estado como único color de la fila */}
              <section className="w-full rounded-xl border border-border bg-surface overflow-hidden">
                <div className="p-5 sm:px-6 space-y-4 border-b border-border">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-[15px] font-semibold text-text flex-1 min-w-[180px]">
                      Prácticas por familia
                      <span className="block text-xs font-normal text-text-muted mt-0.5">
                        Haz clic en una práctica para ver qué significa y cómo afecta al proyecto
                      </span>
                    </h3>
                    <div className="relative">
                      <Search className="w-4 h-4 text-text-faint absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        type="search"
                        value={practicaSearch}
                        onChange={(e) => setPracticaSearch(e.target.value)}
                        placeholder="Buscar N° o nombre"
                        aria-label="Buscar práctica por número o nombre"
                        className="h-9 pl-9 pr-3 rounded-lg bg-surface border border-border text-sm text-text placeholder:text-text-faint focus:outline-hidden focus:ring-2 focus:ring-action/40 w-52"
                      />
                    </div>
                    <span className="text-xs text-text-muted whitespace-nowrap">
                      Mostrando <b className="text-text font-mono">{filteredPracticas.length}</b> de{' '}
                      <b className="text-text font-mono">{mergedPracticas.length || 63}</b>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-3 rounded-xl bg-surface-2/60">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-text-muted">Familia</span>
                      <div role="group" aria-label="Familia" className={segGrupoClass}>
                        <button
                          type="button"
                          aria-pressed={familiaFilter === 'todas'}
                          onClick={() => setFamiliaFilter('todas')}
                          className={segClass(familiaFilter === 'todas')}
                        >
                          Todas
                        </button>
                        {familias.slice(0, 4).map((f) => (
                          <button
                            key={f.nombre}
                            type="button"
                            aria-pressed={familiaFilter === f.nombre}
                            onClick={() => setFamiliaFilter(f.nombre)}
                            className={segClass(familiaFilter === f.nombre)}
                          >
                            {f.corto}
                          </button>
                        ))}
                        {familias.length > 4 && (
                          <select
                            aria-label="Más familias"
                            value={
                              familias.slice(4).some((f) => f.nombre === familiaFilter)
                                ? familiaFilter
                                : ''
                            }
                            onChange={(e) =>
                              setFamiliaFilter(e.target.value || 'todas')
                            }
                            className={cn(
                              segClass(
                                familias.slice(4).some((f) => f.nombre === familiaFilter)
                              ),
                              'border-0 outline-hidden appearance-none pr-6 bg-no-repeat'
                            )}
                            style={{
                              backgroundImage:
                                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
                              backgroundPosition: 'right 8px center',
                            }}
                          >
                            <option value="">Más…</option>
                            {familias.slice(4).map((f) => (
                              <option key={f.nombre} value={f.nombre}>
                                {f.corto}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-text-muted">Prioridad</span>
                      <div role="group" aria-label="Prioridad" className={segGrupoClass}>
                        {[
                          { id: 'todas', label: 'Todas' },
                          { id: 'Obligatoria', label: 'Obligatoria' },
                          { id: 'Recomendada', label: 'Recomendada' },
                          { id: 'Según el proyecto', label: 'Según el proyecto' },
                        ].map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            aria-pressed={prioridadFilter === c.id}
                            onClick={() => setPrioridadFilter(c.id)}
                            className={segClass(prioridadFilter === c.id)}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-text-muted">Verificación</span>
                      <div role="group" aria-label="Verificación" className={segGrupoClass}>
                        <button
                          type="button"
                          aria-pressed={compruebaFilter === 'todas'}
                          onClick={() => setCompruebaFilter('todas')}
                          className={segClass(compruebaFilter === 'todas')}
                        >
                          Todas
                        </button>
                        {opcionesVerificacionChips.map((ver) => (
                          <button
                            key={ver}
                            type="button"
                            aria-pressed={compruebaFilter === ver}
                            onClick={() => setCompruebaFilter(ver)}
                            className={segClass(compruebaFilter === ver)}
                          >
                            {capitalizeText(ver)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 ml-auto">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={soloProblemas}
                        onClick={() => setSoloProblemas(!soloProblemas)}
                        className="h-9 inline-flex items-center gap-2 text-sm text-text cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'w-9 h-5 rounded-full p-0.5 flex transition-colors',
                            soloProblemas ? 'bg-action justify-end' : 'bg-border justify-start'
                          )}
                        >
                          <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                        </span>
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
                        className="h-9 text-sm text-text-muted underline underline-offset-4 decoration-border hover:text-text cursor-pointer"
                      >
                        Limpiar filtros
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tabla: sin columna Frescura si todas las filas comparten la del departamento */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px] border-collapse">
                    <thead className="text-text-muted border-b border-border text-xs">
                      <tr>
                        <th scope="col" className="w-12 px-4 py-3 font-medium text-right">N°</th>
                        <th scope="col" className="px-4 py-3 font-medium">Práctica</th>
                        <th scope="col" className="px-4 py-3 font-medium">Prioridad</th>
                        <th scope="col" className="px-4 py-3 font-medium">Verificación</th>
                        <th scope="col" className="px-4 py-3 font-medium">Estado</th>
                        {!frescuraUniforme && (
                          <th scope="col" className="px-4 py-3 font-medium">Frescura</th>
                        )}
                        <th scope="col" className="px-4 py-3 font-medium">Evidencia</th>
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
                        const partes: { texto: string; color: string }[] = [];
                        if (famMeta.falla > 0)
                          partes.push({ texto: `${famMeta.falla} en falla`, color: 'text-red-700 dark:text-red-300' });
                        if (famMeta.parcial > 0)
                          partes.push({
                            texto: `${famMeta.parcial} ${famMeta.parcial === 1 ? 'parcial' : 'parciales'}`,
                            color: 'text-amber-700 dark:text-amber-300',
                          });
                        if ((famMeta.pendiente || 0) > 0)
                          partes.push({ texto: `${famMeta.pendiente} pendientes`, color: 'text-blue-700 dark:text-blue-300' });
                        if ((famMeta.excepcion || 0) > 0)
                          partes.push({ texto: `${famMeta.excepcion} excepciones`, color: 'text-purple-700 dark:text-purple-300' });

                        return (
                          <React.Fragment key={famMeta.nombre}>
                            <tr className="bg-surface-2/50">
                              <td colSpan={columnasTabla} className="px-4 py-2.5">
                                <button
                                  type="button"
                                  aria-expanded={!isCollapsed}
                                  onClick={() =>
                                    setCollapsedFamilies((prev) => ({
                                      ...prev,
                                      [famMeta.nombre]: !prev[famMeta.nombre],
                                    }))
                                  }
                                  className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-left cursor-pointer"
                                >
                                  {isCollapsed ? (
                                    <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
                                  )}
                                  <span className="text-sm font-semibold text-text">
                                    <span className="font-mono text-text-muted mr-1.5">{famIdx + 1}</span>
                                    {famMeta.nombre}
                                  </span>
                                  <span className="text-xs text-text-muted">
                                    {famMeta.total} prácticas
                                  </span>
                                  {partes.length === 0 ? (
                                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                      ✓ sin problemas
                                    </span>
                                  ) : (
                                    partes.map((pt) => (
                                      <span key={pt.texto} className={cn('text-xs font-medium', pt.color)}>
                                        {pt.texto}
                                      </span>
                                    ))
                                  )}
                                </button>
                              </td>
                            </tr>

                            {!isCollapsed &&
                              famPracticas.map((p) => {
                                const isSelectedRow =
                                  selectedPracticaDetail?.n === p.n;
                                const frescuraDistinta =
                                  p.estado !== 'no-aplica' &&
                                  p.frescura &&
                                  p.frescura.id !== activeDeptMeta.frescura?.id;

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
                                      'transition-colors cursor-pointer outline-hidden align-middle focus-visible:bg-surface-2',
                                      isSelectedRow ? 'bg-surface-2' : 'hover:bg-surface-2/60'
                                    )}
                                  >
                                    <td className="w-12 px-4 py-3 font-mono text-right text-text-muted tabular-nums">
                                      {p.n}
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="flex flex-col items-start gap-1">
                                        <span className="font-medium text-text leading-snug">
                                          {p.nombre}
                                        </span>
                                        <AgentOpsReverseBadge
                                          agentops={p.agentops}
                                          isAiEngMode={false}
                                        />
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                      <PrioridadTexto prioridad={p.prioridad} />
                                    </td>
                                    <td className="px-4 py-3 text-xs text-text-muted whitespace-nowrap">
                                      {p.como_se_comprueba
                                        ? capitalizeText(p.como_se_comprueba)
                                        : '—'}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                      <EstadoInsignia estado={p.estado} />
                                    </td>
                                    {!frescuraUniforme && (
                                      <td className="px-4 py-3 whitespace-nowrap text-xs">
                                        {frescuraDistinta ? (
                                          <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                                            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                            {p.frescura?.etiqueta}
                                          </span>
                                        ) : (
                                          <span className="text-text-faint">como el departamento</span>
                                        )}
                                      </td>
                                    )}
                                    <td
                                      className="px-4 py-3 text-xs text-text-muted max-w-[280px] truncate"
                                      title={p.evidencia || p.detalle || '—'}
                                    >
                                      {p.evidencia || '—'}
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
              </section>

                {/* Panel lateral deslizable desde la derecha (Drawer compartido) */}
                <PracticaDetallePanel
                  practica={selectedPracticaDetail}
                  onClose={handleClosePanel}
                  onPrev={handleGoPrev}
                  onNext={handleGoNext}
                  hasPrev={Boolean(prevPractica)}
                  hasNext={Boolean(nextPractica)}
                  showGeneralLink={false}
                />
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

        </div>
      </div>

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
