import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Info,
  Layers,
  Link2,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { KPI, SectionPayload } from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { getDepartmentDotColor } from '../lib/accents';
import { cn } from '../lib/utils';

/* -------------------------------------------------------------------------- */
/* Tipos del Contrato · Dashboard 20 · AgentOps                               */
/* -------------------------------------------------------------------------- */

export type PrioridadAgentOps = 'obligatoria' | 'recomendada' | 'segun-el-proyecto' | string;
export type VinculoTipo = 'igual' | 'relacionada' | 'solo-agentops' | string;

export interface VinculoLlmopsData {
  tipo: VinculoTipo;
  llmops: number[];
  etiqueta?: string;
}

export interface IndicadorCatalogoData {
  tecnico: string;
  simple: string;
  unidad: string;
  direccion: 'subir' | 'bajar' | string;
  meta: number | null;
  margen: number | null;
  medicion: string;
  regla: string;
  decision: string;
}

export interface IndicadorEvaluacionData extends IndicadorCatalogoData {
  estado: 'sin-medir' | 'cumple' | 'advertencia' | 'falla' | 'vencido' | 'dato-vencido' | 'medido-sin-meta' | string;
  etiqueta: string;
  valor: number | string | null;
  fecha: string | null;
  historial: number[];
  frescura: {
    id: string;
    etiqueta: string;
    dias?: number | null;
  } | null;
}

export interface CatalogoAgentOpsItem {
  n: number;
  familia: string;
  practica: string;
  termino: string;
  prioridad: PrioridadAgentOps;
  por_que: string;
  vinculo_llmops: VinculoLlmopsData;
  indicador: IndicadorCatalogoData;
  indicador_secundario?: IndicadorCatalogoData | null;
  que_significa: string;
  donde_se_construye: string;
  mover_resultado: string;
  capas: string[];
  si_falla: string;
  si_advierte?: string | null;
  como_se_implementa: string[];
}

export interface PracticaEvaluacionEstado {
  estado: 'cumple' | 'parcial' | 'falla' | 'no-aplica' | 'sin-evaluar' | string;
  etiqueta: string;
  fuente: 'llmops' | 'agentops' | string;
  llmops_n: number | null;
  detalle: string | null;
  evidencia: string | null;
  fecha_revision: string | null;
  ultimo_cambio: {
    de?: string;
    a?: string;
    fecha?: string;
  } | string | null;
}

export interface EvaluacionAgentOpsPracticaItem {
  n: number;
  practica: PracticaEvaluacionEstado;
  indicador: IndicadorEvaluacionData;
  indicador_secundario?: IndicadorEvaluacionData | null;
  vinculo_llmops: VinculoLlmopsData;
  lectura: string;
}

export interface EvaluacionAgentOpsDept {
  con_datos: boolean;
  fecha_llmops: string | null;
  practicas: EvaluacionAgentOpsPracticaItem[];
  resumen_practicas: {
    cumple: number;
    parcial: number;
    falla: number;
    'no-aplica': number;
    'sin-evaluar': number;
  };
  evaluadas: number;
  heredadas_de_llmops: number;
  indicadores_medidos: number;
  puntaje_indicadores: number | null;
  obligatorias_sin_construir: number[];
}

export interface DepartamentoAgentOpsRow {
  id: string;
  nombre: string;
  ruta?: {
    route: string;
    departamento: string;
  };
  estado: 'con-datos' | 'sin-datos' | string;
  construidas: number | null;
  evaluadas: number | null;
  heredadas_de_llmops?: number | null;
  indicadores_medidos: number | null;
  obligatorias_sin_construir: number[] | null;
  puntaje_indicadores: number | null;
}

export interface CicloAgentOpsStep {
  n: number;
  nombre: string;
  detalle: string;
}

export interface FamiliaAgentOpsMeta {
  id: string;
  nombre: string;
}

export interface UmbralesAgentOps {
  pesos: Record<string, number>;
  valor_estado: Record<string, number>;
  frescura_dias: {
    al_dia: number;
    atrasado: number;
  };
  orden_para_optimizar: string[];
}

export interface BloquesAgentOps {
  fuente: {
    nombre: string;
    version: string;
    fuente?: string;
    dashboard_referencia?: string;
    decision?: string;
    nota: string;
  };
  umbrales: UmbralesAgentOps;
  ciclo: CicloAgentOpsStep[];
  familias: FamiliaAgentOpsMeta[];
  capas: string[];
  catalogo: CatalogoAgentOpsItem[];
  senas: Record<string, string>;
  // En AI Engineering viene `evaluacion`
  evaluacion?: EvaluacionAgentOpsDept;
  // En General (oficina-ai) vienen `departamentos`, `evaluaciones` y `nota_general`
  departamentos?: DepartamentoAgentOpsRow[];
  evaluaciones?: Record<string, EvaluacionAgentOpsDept>;
  nota_general?: string;
}

export interface MergedAgentOpsRow {
  n: number;
  cat: CatalogoAgentOpsItem;
  evalItem: EvaluacionAgentOpsPracticaItem;
  familiaNombre: string;
}

/* -------------------------------------------------------------------------- */
/* Paleta oficial DevMinus por familia de AgentOps                            */
/* -------------------------------------------------------------------------- */

interface FamiliaColorTheme {
  accent: string;
  bg: string;
  border: string;
  badgeBg: string;
}

function getAgentOpsFamiliaTheme(famIdOrIndex: string | number, isDark: boolean): FamiliaColorTheme {
  const key = String(famIdOrIndex).toLowerCase();

  // 1. trz: Trazabilidad de la ejecución (Chart 1 Blue)
  if (key === 'trz' || key.includes('trazabilidad') || key === '0') {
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

  // 2. per: Permisos y autonomía (Action Orange)
  if (key === 'per' || key.includes('permiso') || key === '1') {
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

  // 3. tra: Evaluación de trayectorias (State Ok Emerald)
  if (key === 'tra' || key.includes('trayectoria') || key === '2') {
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

  // 4. lim: Límites, costo y fiabilidad (Amber / Gold)
  if (key === 'lim' || key.includes('límite') || key.includes('limite') || key === '3') {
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

  // 5. dep: Depuración y coordinación (Chart 4 Purple)
  if (key === 'dep' || key.includes('depura') || key === '4') {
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

/* -------------------------------------------------------------------------- */
/* Helpers de formato y estado                                                */
/* -------------------------------------------------------------------------- */

export function formatPrioridadLabel(prio: string): string {
  const lower = (prio || '').toLowerCase();
  if (lower === 'obligatoria') return 'Obligatoria';
  if (lower === 'recomendada') return 'Recomendada';
  if (lower === 'segun-el-proyecto' || lower.includes('según')) return 'Según el proyecto';
  return prio || '—';
}

export const AgentOpsPrioridadBadge: React.FC<{ prioridad: string }> = ({ prioridad }) => {
  const label = formatPrioridadLabel(prioridad);
  if (label === 'Obligatoria') {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-text text-surface border border-text whitespace-nowrap">
        Obligatoria
      </span>
    );
  }
  if (label === 'Recomendada') {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-surface text-text border border-border whitespace-nowrap">
        Recomendada
      </span>
    );
  }
  return (
    <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-surface text-text-muted border border-dashed border-border whitespace-nowrap">
      {label}
    </span>
  );
};

/**
 * Píldora 1: Estado de la PRÁCTICA
 * Construida ✓ (verde) · Construida en parte ◐ (ámbar) · Sin construir ✕ (rojo) · No aplica — (gris) · Sin evaluar todavía ○ (gris)
 */
export const PracticaConstruccionPill: React.FC<{
  practica: PracticaEvaluacionEstado;
  showFuenteNote?: boolean;
}> = ({ practica, showFuenteNote = true }) => {
  const estado = practica.estado;
  const etiqueta = practica.etiqueta || 'Sin evaluar todavía';

  let badgeClass = 'bg-surface-2 text-text-muted border-border';
  let symbol = '○';

  if (estado === 'cumple') {
    badgeClass = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35';
    symbol = '✓';
  } else if (estado === 'parcial') {
    badgeClass = 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35';
    symbol = '◐';
  } else if (estado === 'falla') {
    badgeClass = 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/35';
    symbol = '✕';
  } else if (estado === 'no-aplica') {
    badgeClass = 'bg-surface-2 text-text-muted border-border';
    symbol = '—';
  } else {
    badgeClass = 'bg-surface-2 text-text-muted border-border';
    symbol = '○';
  }

  return (
    <div className="inline-flex flex-col gap-0.5">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-semibold">
          Práctica:
        </span>
        <span
          className={cn(
            'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border whitespace-nowrap select-none',
            badgeClass
          )}
        >
          <span aria-hidden="true">{symbol}</span>
          <span>{etiqueta}</span>
        </span>
      </div>
      {showFuenteNote && practica.fuente === 'llmops' && (
        <span className="text-[10px] font-mono text-text-muted pl-1">
          estado tomado de LLMOps
        </span>
      )}
    </div>
  );
};

/**
 * Píldora 2: Estado del INDICADOR
 * Sin medir todavía ○ (gris con borde punteado) · Cumple ✓ (verde) · Advertencia ◐ (ámbar) · Falla ✕ (rojo) · Dato vencido ⏱ (café) · Medido · sin meta (gris)
 */
export const IndicadorMedicionPill: React.FC<{
  indicador: { estado: string; etiqueta: string };
}> = ({ indicador }) => {
  const estado = indicador.estado;
  const etiqueta = indicador.etiqueta || 'Sin medir todavía';

  let badgeClass = 'bg-surface text-text-muted border-dashed border-border';
  let symbol = '○';

  if (estado === 'cumple') {
    badgeClass = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35';
    symbol = '✓';
  } else if (estado === 'advertencia') {
    badgeClass = 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35';
    symbol = '◐';
  } else if (estado === 'falla') {
    badgeClass = 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/35';
    symbol = '✕';
  } else if (estado === 'vencido' || estado === 'dato-vencido') {
    badgeClass = 'bg-amber-900/20 text-amber-800 dark:text-amber-300 border-amber-700/45';
    symbol = '⏱';
  } else if (estado === 'medido-sin-meta' || estado === 'sin-meta') {
    badgeClass = 'bg-surface-2 text-text-muted border-border';
    symbol = '•';
  } else {
    // sin-medir: gris con borde punteado
    badgeClass = 'bg-surface text-text-muted border-dashed border-border';
    symbol = '○';
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-semibold">
        Indicador:
      </span>
      <span
        className={cn(
          'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border whitespace-nowrap select-none',
          badgeClass
        )}
      >
        <span aria-hidden="true">{symbol}</span>
        <span>{etiqueta}</span>
      </span>
    </div>
  );
};

/**
 * Formatea la línea de meta y margen debajo del nombre técnico del indicador:
 * «Meta ≥ 100 % · margen ≥ 95 %» (meta o margen null = «se fija con la línea base»)
 */
export function formatIndicadorMetaLine(ind: IndicadorCatalogoData): string {
  const op = ind.direccion === 'bajar' ? '≤' : '≥';
  const unitSuffix = ind.unidad ? ` ${ind.unidad}` : '';

  const metaPart =
    ind.meta !== null && ind.meta !== undefined
      ? `Meta ${op} ${ind.meta}${unitSuffix}`
      : 'Meta: se fija con la línea base';

  const margenPart =
    ind.margen !== null && ind.margen !== undefined
      ? `margen ${op} ${ind.margen}${unitSuffix}`
      : 'margen: se fija con la línea base';

  return `${metaPart} · ${margenPart}`;
}

export function formatIndicadorValor(
  valor: number | string | null | undefined,
  unidad: string
): string {
  if (valor === null || valor === undefined) {
    return 'sin medir todavía';
  }
  if (typeof valor === 'number') {
    const formatted = new Intl.NumberFormat('es-CO', {
      maximumFractionDigits: 2,
    }).format(valor);
    return unidad ? `${formatted} ${unidad}` : formatted;
  }
  return unidad ? `${valor} ${unidad}` : String(valor);
}

/**
 * Seña del vínculo con LLMOps:
 * - igual: etiqueta rellena con 🔗 y texto («También en LLMOps · N° 23»)
 * - relacionada: etiqueta con borde punteado y ≈ («Relacionada con LLMOps · N° 33»)
 * - solo-agentops: etiqueta gris «Solo AgentOps»
 * Es un enlace al 19 de AI Engineering (?alcance=ai-engineering&route=practicas&practica=N)
 * o al 19 general (?alcance=oficina-ai&route=buenas-practicas&practica=N).
 */
export const VinculoLlmopsBadge: React.FC<{
  vinculo: VinculoLlmopsData;
  isAiEngMode: boolean;
}> = ({ vinculo, isAiEngMode }) => {
  const tipo = vinculo.tipo;
  const targetNum = Array.isArray(vinculo.llmops) && vinculo.llmops.length > 0 ? vinculo.llmops[0] : null;
  const label =
    vinculo.etiqueta ||
    (tipo === 'igual'
      ? `También en LLMOps · N° ${vinculo.llmops?.join(', ') || ''}`
      : tipo === 'relacionada'
      ? `Relacionada con LLMOps · N° ${vinculo.llmops?.join(', ') || ''}`
      : 'Solo AgentOps');

  const href =
    targetNum !== null
      ? isAiEngMode
        ? `?alcance=ai-engineering&route=practicas&practica=${targetNum}`
        : `?alcance=oficina-ai&route=buenas-practicas&practica=${targetNum}`
      : null;

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    if (!href || targetNum === null) return;
    e.preventDefault();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (isAiEngMode) {
        url.searchParams.set('alcance', 'ai-engineering');
        url.searchParams.set('departamento', 'ai-engineering');
        url.searchParams.set('route', 'practicas');
        url.searchParams.set('practica', String(targetNum));
        window.history.pushState({}, '', url.toString());
        useDashboardStore.setState({
          activeRoute: 'practicas',
          departamento: 'ai-engineering',
        });
      } else {
        url.searchParams.set('alcance', 'oficina-ai');
        url.searchParams.delete('departamento');
        url.searchParams.set('route', 'buenas-practicas');
        url.searchParams.set('practica', String(targetNum));
        window.history.pushState({}, '', url.toString());
        useDashboardStore.setState({
          activeRoute: 'buenas-practicas',
          alcance: 'oficina-ai',
          departamento: null,
        });
      }
    }
  };

  if (tipo === 'igual') {
    const content = (
      <>
        <span aria-hidden="true">🔗</span>
        <span>{label}</span>
      </>
    );
    const cls =
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-chart-1/20 text-chart-1 border border-chart-1/40 hover:bg-chart-1/30 transition whitespace-nowrap';
    return href ? (
      <a
        href={href}
        onClick={handleNavigate}
        title={`Abrir práctica ${targetNum} en el dashboard 19 · Buenas prácticas LLMOps`}
        className={cn(cls, 'cursor-pointer')}
      >
        {content}
      </a>
    ) : (
      <span className={cls}>{content}</span>
    );
  }

  if (tipo === 'relacionada') {
    const content = (
      <>
        <span aria-hidden="true" className="font-bold">
          ≈
        </span>
        <span>{label}</span>
      </>
    );
    const cls =
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-surface text-text-muted border border-dashed border-text-muted/60 hover:text-text hover:border-text transition whitespace-nowrap';
    return href ? (
      <a
        href={href}
        onClick={handleNavigate}
        title={`Abrir práctica ${targetNum} en el dashboard 19 · Buenas prácticas LLMOps`}
        className={cn(cls, 'cursor-pointer')}
      >
        {content}
      </a>
    ) : (
      <span className={cls}>{content}</span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-surface-2 text-text-muted border border-border whitespace-nowrap">
      <span>{label}</span>
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* Panel Lateral de Detalle de Práctica AgentOps                              */
/* -------------------------------------------------------------------------- */

const AgentOpsDetallePanel: React.FC<{
  item: MergedAgentOpsRow | null;
  isAiEngMode: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}> = ({ item, isAiEngMode, onClose, onPrev, onNext, hasPrev, hasNext }) => {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  useEffect(() => {
    if (item) {
      const t = setTimeout(() => {
        if (closeBtnRef.current) {
          closeBtnRef.current.focus();
        } else if (panelRef.current) {
          panelRef.current.focus();
        }
      }, 50);
      return () => clearTimeout(t);
    }
  }, [item]);

  if (!item) return null;

  const { cat, evalItem, familiaNombre } = item;
  const prac = evalItem.practica;
  const ind = evalItem.indicador;
  const indSec = evalItem.indicador_secundario;

  const ultimoCambioTexto = (() => {
    if (!prac.ultimo_cambio) return 'sin cambios registrados todavía';
    if (typeof prac.ultimo_cambio === 'string') return prac.ultimo_cambio;
    const { de, a, fecha } = prac.ultimo_cambio;
    return `${de || '—'} → ${a || '—'}${fecha ? ` (${fecha})` : ''}`;
  })();

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="agentops-detail-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="agentops-panel-title"
        tabIndex={-1}
        className="fixed top-0 right-0 z-50 h-full w-full sm:w-[480px] sm:max-w-[40vw] max-w-full bg-surface border-l border-border shadow-2xl flex flex-col outline-hidden"
      >
        {/* Cabecera fija */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-border bg-surface-2/70 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-text-muted uppercase">
              Práctica {item.n} · {familiaNombre}
            </span>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center rounded-md border border-border bg-surface overflow-hidden">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  aria-label="Práctica anterior"
                  className={cn(
                    'px-2 py-1 text-xs font-medium transition flex items-center gap-0.5 border-r border-border',
                    hasPrev
                      ? 'text-text hover:bg-surface-2 cursor-pointer'
                      : 'text-text-faint opacity-40 cursor-not-allowed'
                  )}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  aria-label="Práctica siguiente"
                  className={cn(
                    'px-2 py-1 text-xs font-medium transition flex items-center gap-0.5',
                    hasNext
                      ? 'text-text hover:bg-surface-2 cursor-pointer'
                      : 'text-text-faint opacity-40 cursor-not-allowed'
                  )}
                >
                  <span className="hidden sm:inline">Siguiente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Cerrar detalle"
                className="px-2.5 py-1 rounded-md border border-border bg-surface text-xs font-medium text-text hover:bg-surface-2 transition flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cerrar</span>
              </button>
            </div>
          </div>

          <div>
            <h3
              id="agentops-panel-title"
              className="text-base sm:text-lg font-bold text-text leading-snug"
            >
              {cat.practica}
            </h3>
            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-surface border border-border font-mono text-[11px] text-text-muted">
              {cat.termino}
            </span>
          </div>

          {/* Las dos píldoras + Prioridad + Seña */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <AgentOpsPrioridadBadge prioridad={cat.prioridad} />
            <VinculoLlmopsBadge vinculo={evalItem.vinculo_llmops} isAiEngMode={isAiEngMode} />
          </div>

          <div className="flex flex-wrap items-start gap-3 pt-1 border-t border-border/60">
            <PracticaConstruccionPill practica={prac} />
            <IndicadorMedicionPill indicador={ind} />
          </div>
        </div>

        {/* Contenido desplazable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 text-xs">
          {/* 1. Por qué importa */}
          <section className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Por qué importa
            </h4>
            <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 text-text leading-relaxed">
              {cat.por_que || 'sin datos todavía'}
            </div>
          </section>

          {/* 2. Qué hay o qué falta y evidencia */}
          <section className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Estado de la práctica (qué hay o qué falta)
            </h4>
            <div className="p-3.5 rounded-lg border border-border bg-surface-2/30 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <PracticaConstruccionPill practica={prac} />
                {prac.fecha_revision && (
                  <span className="font-mono text-[11px] text-text-muted">
                    Revisión: {prac.fecha_revision}
                  </span>
                )}
              </div>
              <div className="space-y-1 pt-1 border-t border-border/60">
                <div className="text-[11px] font-semibold text-text-muted">
                  Detalle (qué hay o qué falta):
                </div>
                <p className="text-text leading-relaxed">
                  {prac.detalle || 'sin datos todavía'}
                </p>
              </div>
              <div className="space-y-1 pt-1 border-t border-border/60">
                <div className="text-[11px] font-semibold text-text-muted">Evidencia:</div>
                <p className="font-mono text-[11px] text-text break-words">
                  {prac.evidencia || '—'}
                </p>
              </div>
            </div>
          </section>

          {/* 3. El indicador completo */}
          <section className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Indicador operativo
            </h4>
            <div className="p-3.5 rounded-lg border border-border bg-surface-2/30 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-mono font-bold text-sm text-text">{ind.tecnico}</div>
                  <div className="text-text-muted">{ind.simple}</div>
                </div>
                <IndicadorMedicionPill indicador={ind} />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-border/60">
                <div className="p-2.5 rounded bg-surface border border-border">
                  <div className="text-[10px] font-mono uppercase text-text-muted">Valor actual</div>
                  <div className="font-mono font-bold text-sm text-text mt-0.5">
                    {formatIndicadorValor(ind.valor, ind.unidad)}
                  </div>
                </div>
                <div className="p-2.5 rounded bg-surface border border-border">
                  <div className="text-[10px] font-mono uppercase text-text-muted">Meta y margen</div>
                  <div className="font-mono text-[11px] text-text mt-0.5 leading-snug">
                    {formatIndicadorMetaLine(ind)}
                  </div>
                </div>
              </div>

              <dl className="space-y-2 pt-2 border-t border-border/60">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-text-muted font-medium">Medición:</dt>
                  <dd className="text-text font-mono text-[11px] sm:text-right">{ind.medicion}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-text-muted font-medium">Regla:</dt>
                  <dd className="text-text font-mono text-[11px] sm:text-right">{ind.regla}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-text-muted font-medium">Decisión:</dt>
                  <dd className="text-text font-semibold text-[11px] sm:text-right">{ind.decision}</dd>
                </div>
              </dl>

              {/* Indicador secundario (Práctica 4) */}
              {indSec && (
                <div className="mt-3 pt-3 border-t-2 border-dashed border-border space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-action font-semibold">
                        Segunda cifra en la misma práctica
                      </span>
                      <div className="font-mono font-bold text-sm text-text">{indSec.tecnico}</div>
                      <div className="text-text-muted">{indSec.simple}</div>
                    </div>
                    <IndicadorMedicionPill indicador={indSec} />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded bg-surface border border-border">
                      <div className="text-[10px] font-mono uppercase text-text-muted">Valor actual</div>
                      <div className="font-mono font-bold text-sm text-text mt-0.5">
                        {formatIndicadorValor(indSec.valor, indSec.unidad)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded bg-surface border border-border">
                      <div className="text-[10px] font-mono uppercase text-text-muted">Meta y margen</div>
                      <div className="font-mono text-[11px] text-text mt-0.5 leading-snug">
                        {formatIndicadorMetaLine(indSec)}
                      </div>
                    </div>
                  </div>

                  <dl className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-text-muted">Medición:</dt>
                      <dd className="text-text font-mono text-right">{indSec.medicion}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-text-muted">Regla:</dt>
                      <dd className="text-text font-mono text-right">{indSec.regla}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-text-muted">Decisión:</dt>
                      <dd className="text-text font-semibold text-right">{indSec.decision}</dd>
                    </div>
                  </dl>
                </div>
              )}

              {/* Qué significa / Dónde se construye / Mover el resultado */}
              <div className="space-y-2 pt-2 border-t border-border/60">
                <div>
                  <span className="font-semibold text-text-muted">Qué significa: </span>
                  <span className="text-text leading-relaxed">{cat.que_significa}</span>
                </div>
                <div>
                  <span className="font-semibold text-text-muted">Dónde se construye: </span>
                  <span className="font-mono text-text">{cat.donde_se_construye}</span>
                </div>
                <div>
                  <span className="font-semibold text-text-muted">Mover el resultado: </span>
                  <span className="text-text leading-relaxed">{cat.mover_resultado}</span>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Si falla / Si advierte */}
          <section className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Qué hacer según el resultado
            </h4>
            <div className="grid grid-cols-1 gap-2.5">
              <div className="p-3.5 rounded-lg border border-red-500/40 bg-red-500/10 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-red-700 dark:text-red-300">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Si falla</span>
                </div>
                <p className="text-text leading-relaxed">{cat.si_falla || '—'}</p>
              </div>

              {cat.si_advierte && (
                <div className="p-3.5 rounded-lg border border-amber-500/40 bg-amber-500/10 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Si advierte</span>
                  </div>
                  <p className="text-text leading-relaxed">{cat.si_advierte}</p>
                </div>
              )}
            </div>
          </section>

          {/* 5. Cómo se implementa (5 pasos numerados) */}
          <section className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Cómo se implementa
            </h4>
            {Array.isArray(cat.como_se_implementa) && cat.como_se_implementa.length > 0 ? (
              <ol className="space-y-2 p-3.5 rounded-lg border border-border bg-surface-2/30">
                {cat.como_se_implementa.map((paso, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-surface-2 border border-border font-mono text-[11px] font-bold text-text flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-text flex-1">{paso}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="p-3.5 rounded-lg border border-border bg-surface-2/30 text-text-muted italic">
                sin pasos todavía
              </div>
            )}
          </section>

          {/* 6. Capas del arnés */}
          <section className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Capas donde se mueve el resultado
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {(cat.capas || []).map((capa) => (
                <span
                  key={capa}
                  className="px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-surface-2 text-text border border-border"
                >
                  {capa}
                </span>
              ))}
            </div>
          </section>

          {/* 7. Último cambio */}
          <section className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Último cambio
            </h4>
            <div className="p-3 rounded-lg border border-border bg-surface-2/20 font-mono text-[11px] text-text-muted">
              {ultimoCambioTexto}
            </div>
          </section>
        </div>
      </aside>
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* Sección Completa de Evaluación AgentOps (Parte A y Detalle de Parte B)     */
/* -------------------------------------------------------------------------- */

const AgentOpsEvaluacionView: React.FC<{
  evaluacion: EvaluacionAgentOpsDept;
  bloques: BloquesAgentOps;
  isAiEngMode: boolean;
  isDark: boolean;
}> = ({ evaluacion, bloques, isAiEngMode, isDark }) => {
  const { familias = [], catalogo = [], ciclo = [], umbrales } = bloques;

  // Estados de filtros
  const [familiaFilter, setFamiliaFilter] = useState<string>('todas');
  const [practicaEstadoFilter, setPracticaEstadoFilter] = useState<string>('todas');
  const [indicadorEstadoFilter, setIndicadorEstadoFilter] = useState<string>('todos');
  const [prioridadFilter, setPrioridadFilter] = useState<string>('todas');
  const [vinculoFilter, setVinculoFilter] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [soloProblemas, setSoloProblemas] = useState<boolean>(false);
  const [collapsedFamilies, setCollapsedFamilies] = useState<Record<string, boolean>>({});

  // Pestaña activa por fila: 'que_significa' | 'donde_se_construye' | 'mover_resultado'
  const [rowTabMap, setRowTabMap] = useState<
    Record<number, 'que_significa' | 'donde_se_construye' | 'mover_resultado'>
  >({});

  // Panel lateral (?practica=N)
  const [selectedPracticaNum, setSelectedPracticaNum] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null;
    const p = new URLSearchParams(window.location.search).get('practica');
    const parsed = p ? parseInt(p, 10) : NaN;
    return !isNaN(parsed) ? parsed : null;
  });

  const lastActiveRowRef = useRef<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      const p = new URLSearchParams(window.location.search).get('practica');
      const parsed = p ? parseInt(p, 10) : NaN;
      setSelectedPracticaNum(!isNaN(parsed) ? parsed : null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Unir catálogo con evaluación por número `n`
  const mergedRows: MergedAgentOpsRow[] = useMemo(() => {
    const catByN = new Map<number, CatalogoAgentOpsItem>();
    catalogo.forEach((c) => catByN.set(c.n, c));

    const famNameById = new Map<string, string>();
    familias.forEach((f) => famNameById.set(f.id, f.nombre));

    const evalByN = new Map<number, EvaluacionAgentOpsPracticaItem>();
    (evaluacion?.practicas || []).forEach((p) => evalByN.set(p.n, p));

    return catalogo.map((cat) => {
      const ev = evalByN.get(cat.n) || {
        n: cat.n,
        practica: {
          estado: 'sin-evaluar',
          etiqueta: 'Sin evaluar todavía',
          fuente: 'agentops',
          llmops_n: null,
          detalle: null,
          evidencia: null,
          fecha_revision: null,
          ultimo_cambio: null,
        },
        indicador: {
          ...cat.indicador,
          estado: 'sin-medir',
          etiqueta: 'Sin medir todavía',
          valor: null,
          fecha: null,
          historial: [],
          frescura: null,
        },
        indicador_secundario: cat.indicador_secundario
          ? {
              ...cat.indicador_secundario,
              estado: 'sin-medir',
              etiqueta: 'Sin medir todavía',
              valor: null,
              fecha: null,
              historial: [],
              frescura: null,
            }
          : null,
        vinculo_llmops: cat.vinculo_llmops,
        lectura: 'Sin evaluar todavía · Sin medir todavía',
      };

      return {
        n: cat.n,
        cat,
        evalItem: ev,
        familiaNombre: famNameById.get(cat.familia) || cat.familia,
      };
    });
  }, [catalogo, evaluacion, familias]);

  // Filtrado
  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return mergedRows.filter((row) => {
      const { cat, evalItem } = row;
      if (familiaFilter !== 'todas' && cat.familia !== familiaFilter) return false;
      if (
        practicaEstadoFilter !== 'todas' &&
        evalItem.practica.estado !== practicaEstadoFilter
      ) {
        return false;
      }
      if (
        indicadorEstadoFilter !== 'todos' &&
        evalItem.indicador.estado !== indicadorEstadoFilter
      ) {
        return false;
      }
      if (prioridadFilter !== 'todas' && cat.prioridad !== prioridadFilter) {
        return false;
      }
      if (vinculoFilter !== 'todas' && evalItem.vinculo_llmops.tipo !== vinculoFilter) {
        return false;
      }
      if (soloProblemas) {
        const isPracProblem =
          evalItem.practica.estado === 'falla' || evalItem.practica.estado === 'parcial';
        const isIndProblem =
          evalItem.indicador.estado === 'falla' ||
          evalItem.indicador.estado === 'advertencia' ||
          evalItem.indicador.estado === 'vencido';
        if (!isPracProblem && !isIndProblem) return false;
      }
      if (q) {
        const matchN = String(row.n) === q || `#${row.n}` === q;
        const matchText =
          cat.practica.toLowerCase().includes(q) ||
          cat.termino.toLowerCase().includes(q) ||
          cat.indicador.tecnico.toLowerCase().includes(q) ||
          cat.indicador.simple.toLowerCase().includes(q) ||
          (evalItem.vinculo_llmops.etiqueta || '').toLowerCase().includes(q);
        if (!matchN && !matchText) return false;
      }
      return true;
    });
  }, [
    mergedRows,
    familiaFilter,
    practicaEstadoFilter,
    indicadorEstadoFilter,
    prioridadFilter,
    vinculoFilter,
    soloProblemas,
    searchQuery,
  ]);

  const hasActiveFilters =
    familiaFilter !== 'todas' ||
    practicaEstadoFilter !== 'todas' ||
    indicadorEstadoFilter !== 'todos' ||
    prioridadFilter !== 'todas' ||
    vinculoFilter !== 'todas' ||
    soloProblemas ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setFamiliaFilter('todas');
    setPracticaEstadoFilter('todas');
    setIndicadorEstadoFilter('todos');
    setPrioridadFilter('todas');
    setVinculoFilter('todas');
    setSoloProblemas(false);
    setSearchQuery('');
  };

  // Selección para el panel lateral
  const selectedRow = useMemo(() => {
    if (selectedPracticaNum === null) return null;
    return mergedRows.find((r) => r.n === selectedPracticaNum) || null;
  }, [mergedRows, selectedPracticaNum]);

  const currentVisibleIndex = useMemo(() => {
    if (selectedPracticaNum === null) return -1;
    return filteredRows.findIndex((r) => r.n === selectedPracticaNum);
  }, [filteredRows, selectedPracticaNum]);

  const prevRow =
    currentVisibleIndex > 0 ? filteredRows[currentVisibleIndex - 1] : null;
  const nextRow =
    currentVisibleIndex >= 0 && currentVisibleIndex < filteredRows.length - 1
      ? filteredRows[currentVisibleIndex + 1]
      : null;

  const openPanel = (n: number) => {
    setSelectedPracticaNum(n);
    lastActiveRowRef.current = `agentops-row-${n}`;
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('practica', String(n));
      window.history.replaceState({}, '', url.toString());
    }
  };

  const closePanel = () => {
    const prevN = selectedPracticaNum;
    const targetId = lastActiveRowRef.current || (prevN ? `agentops-row-${prevN}` : null);
    setSelectedPracticaNum(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('practica');
      window.history.replaceState({}, '', url.toString());
    }
    if (targetId) {
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.focus();
      }, 50);
    }
  };

  // Cálculo de «Dónde optimizar»
  const capasEnProblema = useMemo(() => {
    if ((evaluacion?.indicadores_medidos || 0) === 0) return [];
    const orden = umbrales?.orden_para_optimizar || [
      'Prompt',
      'Herramientas',
      'Grafo',
      'Arnés: límites y permisos',
      'RAG / contexto',
      'Modelo',
    ];
    const countsByCapa = new Map<string, { fallas: number; advertencias: number; practicas: number[] }>();

    mergedRows.forEach((r) => {
      const st = r.evalItem.indicador.estado;
      if (st === 'falla' || st === 'advertencia') {
        (r.cat.capas || []).forEach((capa) => {
          const cur = countsByCapa.get(capa) || { fallas: 0, advertencias: 0, practicas: [] };
          if (st === 'falla') cur.fallas += 1;
          else cur.advertencias += 1;
          cur.practicas.push(r.n);
          countsByCapa.set(capa, cur);
        });
      }
    });

    return Array.from(countsByCapa.entries())
      .map(([capa, stats]) => ({
        capa,
        ...stats,
        rank: orden.indexOf(capa) === -1 ? 99 : orden.indexOf(capa),
      }))
      .sort((a, b) => {
        if (b.fallas !== a.fallas) return b.fallas - a.fallas;
        return a.rank - b.rank;
      });
  }, [evaluacion, mergedRows, umbrales]);

  const chipClass = (active: boolean) =>
    cn(
      'px-2.5 py-1 rounded-full text-xs font-medium border transition cursor-pointer select-none whitespace-nowrap',
      active
        ? 'bg-action text-white border-action font-semibold shadow-2xs'
        : 'bg-surface text-text-muted border-border hover:text-text hover:bg-surface-2'
    );

  return (
    <div className="space-y-6">
      {/* 2. Ciclo de construcción en 6 pasos (bloques.ciclo), sin marcar etapa actual */}
      <section className="p-4 sm:p-5 rounded-xl border border-border bg-surface space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-text">
              Ciclo de construcción en 6 etapas
            </h2>
            <p className="text-xs text-text-muted">
              Orden para instrumentar, fijar línea base, limitar, definir umbrales, automatizar y mejorar cada agente.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-surface-2 text-text-muted border border-border">
            <span>Etapa actual:</span>
            <strong className="text-text">sin datos todavía</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          {ciclo.map((step) => (
            <div
              key={step.n}
              className="p-3 rounded-lg border border-border bg-surface-2/40 flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-surface border border-border font-mono text-xs font-bold text-text-muted flex items-center justify-center shrink-0">
                  {step.n}
                </span>
                <span className="font-bold text-xs text-text">{step.nombre}</span>
              </div>
              <p className="text-[11px] text-text-muted leading-snug">{step.detalle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Indicadores por familia */}
      <section className="rounded-xl border border-border bg-surface overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-text">
                Indicadores por familia (16 prácticas · 5 familias)
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                Haz clic en cualquier práctica para abrir su panel lateral con los 5 pasos de implementación, reglas y evidencia.
              </p>
            </div>

            {/* Buscador + Solo problemas + Limpiar */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-64 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar práctica, término o indicador..."
                  aria-label="Buscar práctica o indicador"
                  className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-surface-2 border border-border text-xs text-text placeholder:text-text-muted focus:outline-hidden focus:ring-1 focus:ring-action"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                aria-pressed={soloProblemas}
                onClick={() => setSoloProblemas((v) => !v)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5',
                  soloProblemas
                    ? 'bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/50'
                    : 'bg-surface-2 text-text-muted border-border hover:text-text'
                )}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Solo problemas</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-action hover:bg-surface-2 border border-border transition cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Limpiar filtros</span>
                </button>
              )}
            </div>
          </div>

          {/* Nota fija obligatoria cuando indicadores_medidos === 0 */}
          {(evaluacion?.indicadores_medidos ?? 0) === 0 && (
            <div
              role="note"
              className="p-3.5 rounded-lg border border-amber-500/40 bg-amber-500/10 flex items-start gap-2.5 text-xs text-text"
            >
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed font-medium">
                Construida = la práctica existe. Medida = su indicador tiene un número. Hoy no hay corridas reales: ningún indicador está medido.
              </div>
            </div>
          )}

          {/* Barra de filtros por chips */}
          <div className="space-y-2 pt-1">
            {/* Familia */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-text-muted min-w-[95px]">
                Familia
              </span>
              <button
                type="button"
                onClick={() => setFamiliaFilter('todas')}
                className={chipClass(familiaFilter === 'todas')}
              >
                Todas
              </button>
              {familias.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFamiliaFilter(f.id)}
                  className={chipClass(familiaFilter === f.id)}
                >
                  {f.nombre}
                </button>
              ))}
            </div>

            {/* Vínculo con LLMOps */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-text-muted min-w-[95px]">
                Vínculo
              </span>
              {[
                { id: 'todas', label: 'Todas' },
                { id: 'igual', label: 'También en LLMOps' },
                { id: 'relacionada', label: 'Relacionadas' },
                { id: 'solo-agentops', label: 'Solo AgentOps' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVinculoFilter(v.id)}
                  className={chipClass(vinculoFilter === v.id)}
                >
                  {v.label}
                </button>
              ))}
            </div>

            {/* Estado de la práctica */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-text-muted min-w-[95px]">
                Práctica
              </span>
              {[
                { id: 'todas', label: 'Todas' },
                { id: 'cumple', label: 'Construida' },
                { id: 'parcial', label: 'Construida en parte' },
                { id: 'falla', label: 'Sin construir' },
                { id: 'sin-evaluar', label: 'Sin evaluar todavía' },
                { id: 'no-aplica', label: 'No aplica' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setPracticaEstadoFilter(s.id)}
                  className={chipClass(practicaEstadoFilter === s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Estado del indicador */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-text-muted min-w-[95px]">
                Indicador
              </span>
              {[
                { id: 'todos', label: 'Todos' },
                { id: 'sin-medir', label: 'Sin medir todavía' },
                { id: 'cumple', label: 'Cumple' },
                { id: 'advertencia', label: 'Advertencia' },
                { id: 'falla', label: 'Falla' },
                { id: 'vencido', label: 'Dato vencido' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndicadorEstadoFilter(s.id)}
                  className={chipClass(indicadorEstadoFilter === s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Prioridad */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-text-muted min-w-[95px]">
                Prioridad
              </span>
              {[
                { id: 'todas', label: 'Todas' },
                { id: 'obligatoria', label: 'Obligatoria' },
                { id: 'recomendada', label: 'Recomendada' },
                { id: 'segun-el-proyecto', label: 'Según el proyecto' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPrioridadFilter(p.id)}
                  className={chipClass(prioridadFilter === p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-text-muted pt-1">
            <span>
              Mostrando <strong className="font-mono text-text">{filteredRows.length}</strong> de{' '}
              <strong className="font-mono text-text">{mergedRows.length}</strong> prácticas
            </span>
          </div>
        </div>

        {/* Tabla desplazable con los 5 grupos plegables */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[980px]">
            <thead className="bg-surface-2/90 text-text-muted border-b border-border uppercase font-mono text-[11px]">
              <tr>
                <th className="py-2.5 px-3 w-12 text-right">N°</th>
                <th className="py-2.5 px-3 min-w-[260px]">Práctica y término</th>
                <th className="py-2.5 px-3">Prioridad</th>
                <th className="py-2.5 px-3">Vínculo con LLMOps</th>
                <th className="py-2.5 px-3 min-w-[270px]">
                  Estados (Práctica · Indicador)
                </th>
                <th className="py-2.5 px-3 min-w-[240px]">Indicador y meta</th>
                <th className="py-2.5 px-3">Valor</th>
                <th className="py-2.5 px-3">Tendencia</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {familias.map((fam, famIdx) => {
                const famRows = filteredRows.filter((r) => r.cat.familia === fam.id);
                if (famRows.length === 0 && hasActiveFilters) {
                  return null;
                }

                const isCollapsed = Boolean(collapsedFamilies[fam.id]);
                const famTheme = getAgentOpsFamiliaTheme(fam.id, isDark);

                const countConstruidas = famRows.filter(
                  (r) => r.evalItem.practica.estado === 'cumple'
                ).length;
                const countSinConstruir = famRows.filter(
                  (r) => r.evalItem.practica.estado === 'falla'
                ).length;
                const countSinEvaluar = famRows.filter(
                  (r) => r.evalItem.practica.estado === 'sin-evaluar'
                ).length;

                return (
                  <React.Fragment key={fam.id}>
                    {famIdx > 0 && (
                      <tr aria-hidden="true" className="select-none pointer-events-none">
                        <td colSpan={8} className="p-0 border-none bg-bg/95">
                          <div className="h-5 flex items-center px-4">
                            <div className="w-full h-px bg-border/80" />
                          </div>
                        </td>
                      </tr>
                    )}

                    {/* Encabezado plegable de la familia */}
                    <tr
                      className="border-y transition-colors"
                      style={{
                        backgroundColor: famTheme.bg,
                        borderTop: `2px solid ${famTheme.accent}`,
                        borderBottom: `1px solid ${famTheme.border}`,
                      }}
                    >
                      <td colSpan={8} className="p-0">
                        <div className="sticky left-0 w-fit px-3.5 py-2.5 flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            aria-expanded={!isCollapsed}
                            onClick={() =>
                              setCollapsedFamilies((prev) => ({
                                ...prev,
                                [fam.id]: !prev[fam.id],
                              }))
                            }
                            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-opacity cursor-pointer hover:opacity-85"
                          >
                            <span style={{ color: famTheme.accent }}>
                              {isCollapsed ? (
                                <ChevronRight className="w-4 h-4 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 shrink-0" />
                              )}
                            </span>
                            <span
                              className="px-2 py-0.5 rounded font-mono text-xs font-bold border tracking-tight"
                              style={{
                                backgroundColor: famTheme.badgeBg,
                                color: famTheme.accent,
                                borderColor: famTheme.border,
                              }}
                            >
                              {famIdx + 1}
                            </span>
                            <span
                              className="font-bold tracking-tight text-xs sm:text-sm"
                              style={{ color: famTheme.accent }}
                            >
                              {fam.nombre}
                            </span>
                          </button>

                          <span className="text-xs text-text-muted font-mono font-medium">
                            {famRows.length} prácticas
                          </span>

                          {countConstruidas > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                              <span>✓</span>
                              <span>{countConstruidas} construidas</span>
                            </span>
                          )}

                          {countSinConstruir > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/35">
                              <span>✕</span>
                              <span>{countSinConstruir} sin construir</span>
                            </span>
                          )}

                          {countSinEvaluar > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-surface-2 text-text-muted border border-border">
                              <span>○</span>
                              <span>{countSinEvaluar} sin evaluar</span>
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>

                    {!isCollapsed &&
                      famRows.map((row) => {
                        const { cat, evalItem } = row;
                        const isSelected = selectedPracticaNum === row.n;
                        const activeInlineTab = rowTabMap[row.n] || 'que_significa';
                        const ind = evalItem.indicador;
                        const indSec = evalItem.indicador_secundario;

                        return (
                          <tr
                            key={row.n}
                            id={`agentops-row-${row.n}`}
                            tabIndex={0}
                            role="button"
                            aria-label={`Práctica ${row.n}: ${cat.practica}`}
                            onClick={() => openPanel(row.n)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openPanel(row.n);
                              }
                            }}
                            className={cn(
                              'group transition-colors cursor-pointer align-top outline-hidden',
                              isSelected
                                ? 'bg-action/15 ring-1 ring-inset ring-action/50'
                                : 'hover:bg-surface-2/60'
                            )}
                          >
                            {/* 1. N° */}
                            <td className="py-3 px-3 font-mono font-bold text-text-muted text-right tabular-nums">
                              {row.n}
                            </td>

                            {/* 2. Práctica, término técnico y pestañas dentro de la fila */}
                            <td className="py-3 px-3 space-y-2 max-w-md">
                              <div>
                                <div className="font-bold text-text group-hover:text-action transition-colors leading-snug">
                                  {cat.practica}
                                </div>
                                <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-surface-2 border border-border font-mono text-[10px] text-text-muted">
                                  {cat.termino}
                                </span>
                              </div>

                              {/* Pestañas dentro de la fila: Qué significa · Dónde se construye · Mover el resultado */}
                              <div
                                className="pt-1 space-y-1.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="inline-flex flex-wrap rounded-md border border-border bg-surface-2/60 p-0.5 gap-0.5">
                                  {(
                                    [
                                      { id: 'que_significa', label: 'Qué significa' },
                                      { id: 'donde_se_construye', label: 'Dónde se construye' },
                                      { id: 'mover_resultado', label: 'Mover el resultado' },
                                    ] as const
                                  ).map((t) => {
                                    const active = activeInlineTab === t.id;
                                    return (
                                      <button
                                        key={t.id}
                                        type="button"
                                        onClick={() =>
                                          setRowTabMap((prev) => ({
                                            ...prev,
                                            [row.n]: t.id,
                                          }))
                                        }
                                        className={cn(
                                          'px-2 py-0.5 rounded text-[10px] font-medium transition cursor-pointer',
                                          active
                                            ? 'bg-surface text-text font-semibold shadow-2xs'
                                            : 'text-text-muted hover:text-text'
                                        )}
                                      >
                                        {t.label}
                                      </button>
                                    );
                                  })}
                                </div>

                                <div className="p-2 rounded bg-surface-2/40 border border-border/60 text-[11px] text-text-muted leading-relaxed">
                                  {activeInlineTab === 'que_significa' && (
                                    <span>{cat.que_significa}</span>
                                  )}
                                  {activeInlineTab === 'donde_se_construye' && (
                                    <span className="font-mono text-text">
                                      {cat.donde_se_construye}
                                    </span>
                                  )}
                                  {activeInlineTab === 'mover_resultado' && (
                                    <div className="space-y-1.5">
                                      <p className="text-text">{cat.mover_resultado}</p>
                                      {Array.isArray(cat.capas) && cat.capas.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-1">
                                          <span className="text-[10px] font-mono uppercase text-text-muted">
                                            Capas:
                                          </span>
                                          {cat.capas.map((capa) => (
                                            <span
                                              key={capa}
                                              className="px-1.5 py-0.5 rounded bg-surface border border-border font-mono text-[10px] text-text"
                                            >
                                              {capa}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* 3. Prioridad */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <AgentOpsPrioridadBadge prioridad={cat.prioridad} />
                            </td>

                            {/* 4. Seña del vínculo con LLMOps */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <VinculoLlmopsBadge
                                vinculo={evalItem.vinculo_llmops}
                                isAiEngMode={isAiEngMode}
                              />
                            </td>

                            {/* 5. LAS DOS PÍLDORAS LADO A LADO (Práctica e Indicador) */}
                            <td className="py-3 px-3">
                              <div className="flex flex-wrap items-start gap-2.5">
                                <PracticaConstruccionPill practica={evalItem.practica} />
                                <IndicadorMedicionPill indicador={ind} />
                              </div>
                            </td>

                            {/* 6. Indicador técnico y simple con su meta (y secundario en la 4) */}
                            <td className="py-3 px-3 space-y-2">
                              <div>
                                <div className="font-mono font-bold text-text">
                                  {ind.tecnico}
                                </div>
                                <div className="text-[11px] text-text-muted">
                                  {ind.simple}
                                </div>
                                <div className="text-[10px] font-mono text-text-muted mt-0.5">
                                  {formatIndicadorMetaLine(ind)}
                                </div>
                              </div>

                              {indSec && (
                                <div className="pt-2 border-t border-dashed border-border">
                                  <div className="font-mono font-bold text-text">
                                    {indSec.tecnico}
                                  </div>
                                  <div className="text-[11px] text-text-muted">
                                    {indSec.simple}
                                  </div>
                                  <div className="text-[10px] font-mono text-text-muted mt-0.5">
                                    {formatIndicadorMetaLine(indSec)}
                                  </div>
                                </div>
                              )}
                            </td>

                            {/* 7. Valor (o «sin medir todavía», en la 4 muestra las dos cifras) */}
                            <td className="py-3 px-3 font-mono whitespace-nowrap">
                              <div className="space-y-2">
                                <div>
                                  <span
                                    className={cn(
                                      ind.valor === null || ind.valor === undefined
                                        ? 'text-text-muted text-[11px]'
                                        : 'font-bold text-text text-xs'
                                    )}
                                  >
                                    {formatIndicadorValor(ind.valor, ind.unidad)}
                                  </span>
                                </div>

                                {indSec && (
                                  <div className="pt-2 border-t border-dashed border-border">
                                    <span
                                      className={cn(
                                        indSec.valor === null || indSec.valor === undefined
                                          ? 'text-text-muted text-[11px]'
                                          : 'font-bold text-text text-xs'
                                      )}
                                    >
                                      {formatIndicadorValor(indSec.valor, indSec.unidad)}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </td>

                            {/* 8. Tendencia (historial; vacío = «sin historial») */}
                            <td className="py-3 px-3 font-mono text-[11px] text-text-muted whitespace-nowrap">
                              {Array.isArray(ind.historial) && ind.historial.length > 0 ? (
                                <span>{ind.historial.join(' → ')}</span>
                              ) : (
                                <span>sin historial</span>
                              )}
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

      {/* 5. «Dónde optimizar» */}
      <section className="p-4 sm:p-5 rounded-xl border border-border bg-surface space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-text">
              Dónde optimizar
            </h2>
            <p className="text-xs text-text-muted">
              Capas de los indicadores en falla o advertencia, ordenadas del cambio más barato al más costoso.
            </p>
          </div>
        </div>

        {capasEnProblema.length === 0 ? (
          <div className="p-4 rounded-lg border border-dashed border-border bg-surface-2/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-text">
              <Clock className="w-4 h-4 text-text-muted shrink-0" />
              <span>Se calcula cuando haya indicadores medidos</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-text-muted">
              <span>Orden previsto:</span>
              {(umbrales?.orden_para_optimizar || []).map((capa, i, arr) => (
                <React.Fragment key={capa}>
                  <span className="px-2 py-0.5 rounded bg-surface border border-border text-text">
                    {i + 1}. {capa}
                  </span>
                  {i < arr.length - 1 && <span>→</span>}
                </React.Fragment>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {capasEnProblema.map((item, idx) => (
              <div
                key={item.capa}
                className="p-3.5 rounded-lg border border-border bg-surface-2/40 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-text">
                    {idx + 1}. {item.capa}
                  </span>
                  <span className="font-mono text-[11px] text-red-600 dark:text-red-400">
                    {item.fallas} fallas · {item.advertencias} adv.
                  </span>
                </div>
                <div className="text-[11px] text-text-muted font-mono">
                  Prácticas: {item.practicas.map((n) => `#${n}`).join(', ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 6. Al pie: Leyenda de los dos estados, de la seña y la regla del puntaje */}
      <section className="p-4 sm:p-5 rounded-xl border border-border bg-surface space-y-4 text-xs">
        <h3 className="text-sm font-bold text-text">
          Leyenda de estados, vínculo con LLMOps y regla del puntaje
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Columna 1: Los dos estados */}
          <div className="p-3.5 rounded-lg border border-border bg-surface-2/30 space-y-2.5">
            <div className="font-bold text-text">
              1. Dos estados independientes (Construida ≠ Medida)
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-text-muted">
                Estado de la Práctica (si la pieza existe):
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                  ✓ Construida
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35">
                  ◐ Construida en parte
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/35">
                  ✕ Sin construir
                </span>
                <span className="px-2 py-0.5 rounded-full bg-surface-2 text-text-muted border border-border">
                  ○ Sin evaluar todavía
                </span>
                <span className="px-2 py-0.5 rounded-full bg-surface-2 text-text-muted border border-border">
                  — No aplica
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1 border-t border-border/60">
              <div className="text-[11px] font-semibold text-text-muted">
                Estado del Indicador (si se mide en corridas reales):
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-surface text-text-muted border border-dashed border-border">
                  ○ Sin medir todavía
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                  ✓ Cumple
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35">
                  ◐ Advertencia
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/35">
                  ✕ Falla
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-900/20 text-amber-800 dark:text-amber-300 border border-amber-700/45">
                  ⏱ Dato vencido
                </span>
                <span className="px-2 py-0.5 rounded-full bg-surface-2 text-text-muted border border-border">
                  • Medido · sin meta
                </span>
              </div>
            </div>
          </div>

          {/* Columna 2: La seña del vínculo con LLMOps */}
          <div className="p-3.5 rounded-lg border border-border bg-surface-2/30 space-y-2.5">
            <div className="font-bold text-text">
              2. Seña del vínculo con el Dashboard 19 (LLMOps)
            </div>
            <ul className="space-y-2 text-[11px] text-text-muted leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="px-2 py-0.5 rounded-full font-mono font-semibold bg-chart-1/20 text-chart-1 border border-chart-1/40 shrink-0">
                  🔗 También en LLMOps
                </span>
                <span>
                  La práctica es la misma en ambos catálogos. Su estado de construcción sale de la evaluación de LLMOps.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="px-2 py-0.5 rounded-full font-mono font-medium bg-surface text-text-muted border border-dashed border-text-muted/60 shrink-0">
                  ≈ Relacionada con LLMOps
                </span>
                <span>
                  Toca el mismo tema que una práctica del 19, pero evalúa un ángulo específico de agentes.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="px-2 py-0.5 rounded-full font-mono font-medium bg-surface-2 text-text-muted border border-border shrink-0">
                  Solo AgentOps
                </span>
                <span>
                  Exclusiva de agentes que deciden, llaman herramientas o delegan trabajo.
                </span>
              </li>
            </ul>
          </div>

          {/* Columna 3: Regla del puntaje */}
          <div className="p-3.5 rounded-lg border border-border bg-surface-2/30 space-y-2.5">
            <div className="font-bold text-text">
              3. Regla del puntaje de indicadores y frescura
            </div>
            <div className="space-y-1.5 text-[11px] text-text-muted">
              <div>
                <strong className="text-text">Pesos por prioridad:</strong>{' '}
                <span className="font-mono">
                  Obligatoria = {umbrales?.pesos?.obligatoria ?? 3} · Recomendada ={' '}
                  {umbrales?.pesos?.recomendada ?? 2} · Según el proyecto ={' '}
                  {umbrales?.pesos?.['segun-el-proyecto'] ?? 1}
                </span>
              </div>
              <div>
                <strong className="text-text">Valor por estado del indicador:</strong>{' '}
                <span className="font-mono">
                  Cumple = {umbrales?.valor_estado?.cumple ?? 1} · Advertencia ={' '}
                  {String(umbrales?.valor_estado?.advertencia ?? 0.5).replace('.', ',')} · Falla / Vencido ={' '}
                  {umbrales?.valor_estado?.falla ?? 0}
                </span>
              </div>
              <div>
                <strong className="text-text">Frescura de la medición:</strong>{' '}
                <span className="font-mono">
                  Al día ≤ {umbrales?.frescura_dias?.al_dia ?? 7} días · Atrasado{' '}
                  {(umbrales?.frescura_dias?.al_dia ?? 7) + 1}–
                  {umbrales?.frescura_dias?.atrasado ?? 14} días · Vencido &gt;{' '}
                  {umbrales?.frescura_dias?.atrasado ?? 14} días
                </span>
              </div>
              <p className="pt-1 text-text-muted italic">
                {bloques.fuente?.nota}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Panel lateral de detalle */}
      <AgentOpsDetallePanel
        item={selectedRow}
        isAiEngMode={isAiEngMode}
        onClose={closePanel}
        onPrev={() => prevRow && openPanel(prevRow.n)}
        onNext={() => nextRow && openPanel(nextRow.n)}
        hasPrev={Boolean(prevRow)}
        hasNext={Boolean(nextRow)}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Cargador con verificación estricta de `version === 1`                      */
/* -------------------------------------------------------------------------- */

async function loadAgentOpsRaw(
  scopeFolder: 'ai-engineering' | 'oficina-ai'
): Promise<{
  payload: SectionPayload<BloquesAgentOps> | null;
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
    payload: SectionPayload<BloquesAgentOps> | null;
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
        payload: { ...(json as SectionPayload<BloquesAgentOps>), fuente },
        invalidVersion: null,
      };
    } catch {
      return { found: false, payload: null, invalidVersion: null };
    }
  };

  if (!forceEjemplo) {
    const realRes = await tryUrl(
      `/__dashboard/real/${scopeFolder}/agentops.json`,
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
    `/__dashboard/ejemplo/${scopeFolder}/agentops.json`,
    'ejemplo'
  );
  return {
    payload: ejRes.payload,
    invalidVersion: ejRes.invalidVersion,
  };
}

/* -------------------------------------------------------------------------- */
/* Componente Principal: AgentOpsPage (Parte A: AI Eng · Parte B: General)    */
/* -------------------------------------------------------------------------- */

export const AgentOpsPage: React.FC<{ isAiEngMode?: boolean }> = ({
  isAiEngMode = false,
}) => {
  const { modo, frameworkMode, setFrameworkMode } = useDashboardStore();
  const isDark = modo === 'oscuro';

  const scopeFolder = isAiEngMode ? 'ai-engineering' : 'oficina-ai';

  const [data, setData] = useState<SectionPayload<BloquesAgentOps> | null>(null);
  const [invalidVersion, setInvalidVersion] = useState<number | string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // En vista general (Parte B): departamento seleccionado al hacer clic en la tabla de 8 departamentos
  const [selectedGeneralDeptId, setSelectedGeneralDeptId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('practica')) return 'ai-engineering';
    return sp.get('depto') || null;
  });

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    loadAgentOpsRaw(scopeFolder).then((res) => {
      if (!mounted) return;
      setData(res.payload);
      setInvalidVersion(res.invalidVersion);
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [scopeFolder]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-28 bg-surface-2 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 bg-surface-2 rounded-xl" />
          ))}
        </div>
        <div className="h-96 bg-surface-2 rounded-xl" />
      </div>
    );
  }

  if (invalidVersion !== null) {
    return (
      <div className="space-y-6">
        <div
          role="alert"
          className="p-5 rounded-xl border border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300 space-y-2"
        >
          <div className="font-bold text-sm">
            Versión de contrato incompatible (version: {String(invalidVersion)})
          </div>
          <p className="text-xs">
            El archivo de datos para 20 · AgentOps no tiene <code>version === 1</code>. No se dibuja el tablero por seguridad del contrato.
          </p>
        </div>
      </div>
    );
  }

  if (!data || !data.bloques) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="No se pudo cargar 20 · AgentOps"
          mensaje={`No se encontró el archivo agentops.json para el alcance ${scopeFolder}.`}
        />
      </div>
    );
  }

  const { bloques, kpis = [] } = data;
  const headerTitle =
    typeof data.numero === 'number' ? `${data.numero} · ${data.titulo}` : data.titulo;

  // PARTE A: AI ENGINEERING
  if (isAiEngMode) {
    const evalData = bloques.evaluacion;
    return (
      <div className="space-y-6">
        <SectionHeader
          routeId="agentops"
          numero={data.numero ?? 20}
          titulo={headerTitle}
          pregunta={data.pregunta}
          ejemplo={data.ejemplo}
          estadoDatos={data.estado_datos}
          kpis={[]}
          aiEngConfig={{
            fase: data.fase || 'monitor',
            clase: data.clase || 'accionable',
            frameworkMode,
            onFrameworkModeChange: setFrameworkMode,
            aiEngKpis: kpis.map((k) => ({
              id: k.id,
              etiqueta: k.etiqueta,
              valor: k.valor,
              detalle: k.detalle,
              origen:
                k.id === 'indicadores-medidos' || k.id === 'puntaje-indicadores'
                  ? 'corridas'
                  : 'real',
            })),
          }}
        />

        {/* Banner con fuente y nota de conexión con el 19 */}
        {bloques.fuente?.nota && (
          <div className="px-4 py-3 rounded-xl border border-border bg-surface flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-chart-1 shrink-0" />
              <span>{bloques.fuente.nota}</span>
            </div>
            <span className="font-mono text-[11px] text-text-muted">
              Catálogo {bloques.fuente.nombre} v{bloques.fuente.version}
              {data.hoy ? ` · Hoy: ${data.hoy}` : ''}
            </span>
          </div>
        )}

        {evalData ? (
          <AgentOpsEvaluacionView
            evaluacion={evalData}
            bloques={bloques}
            isAiEngMode={true}
            isDark={isDark}
          />
        ) : (
          <EmptyState
            titulo="Sin evaluación de AgentOps"
            mensaje="No hay datos de evaluación en este archivo."
          />
        )}
      </div>
    );
  }

  // PARTE B: DASHBOARD 20 GENERAL (oficina-ai)
  const departamentos = bloques.departamentos || [];
  const evaluaciones = bloques.evaluaciones || {};
  const activeGeneralEval =
    selectedGeneralDeptId && evaluaciones[selectedGeneralDeptId]
      ? evaluaciones[selectedGeneralDeptId]
      : null;
  const selectedDeptMeta = departamentos.find((d) => d.id === selectedGeneralDeptId);

  return (
    <div className="space-y-6">
      <SectionHeader
        routeId="agentops"
        numero={data.numero ?? 20}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={kpis}
      />

      {/* Nota general arriba (bloques.nota_general) */}
      {bloques.nota_general && (
        <div className="px-4 py-3 rounded-xl border border-chart-1/35 bg-chart-1/10 flex flex-wrap items-center justify-between gap-2 text-xs text-text">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-chart-1 shrink-0" />
            <span>{bloques.nota_general}</span>
          </div>
          {bloques.fuente && (
            <span className="font-mono text-[11px] text-text-muted">
              {bloques.fuente.nombre} v{bloques.fuente.version}
              {data.hoy ? ` · Hoy: ${data.hoy}` : ''}
            </span>
          )}
        </div>
      )}

      {/* Tabla de los 8 departamentos */}
      <section className="rounded-xl border border-border bg-surface overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-text">
              Estado de AgentOps por departamento ({departamentos.length} departamentos)
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Haz clic en un departamento con datos para abrir su detalle con las 16 prácticas y sus indicadores.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[780px]">
            <thead className="bg-surface-2/90 text-text-muted border-b border-border uppercase font-mono text-[11px]">
              <tr>
                <th className="py-2.5 px-4">Departamento</th>
                <th className="py-2.5 px-3">Estado</th>
                <th className="py-2.5 px-3">Construidas</th>
                <th className="py-2.5 px-3">Evaluadas (y heredadas de LLMOps)</th>
                <th className="py-2.5 px-3">Indicadores medidos</th>
                <th className="py-2.5 px-3">Obligatorias sin construir</th>
                <th className="py-2.5 px-3">Puntaje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {departamentos.map((dept) => {
                const conDatos = dept.estado === 'con-datos';
                const isSelected = selectedGeneralDeptId === dept.id;
                const dotColor = getDepartmentDotColor(dept.id, modo);
                const evalDept = evaluaciones[dept.id];
                const heredadas =
                  dept.heredadas_de_llmops ?? evalDept?.heredadas_de_llmops ?? null;

                return (
                  <tr
                    key={dept.id}
                    tabIndex={conDatos ? 0 : -1}
                    role={conDatos ? 'button' : undefined}
                    onClick={() => {
                      if (!conDatos) return;
                      setSelectedGeneralDeptId((prev) =>
                        prev === dept.id ? null : dept.id
                      );
                    }}
                    onKeyDown={(e) => {
                      if (!conDatos) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedGeneralDeptId((prev) =>
                          prev === dept.id ? null : dept.id
                        );
                      }
                    }}
                    className={cn(
                      'transition-colors',
                      conDatos
                        ? 'cursor-pointer hover:bg-surface-2/70'
                        : 'opacity-75',
                      isSelected && 'bg-action/10 ring-1 ring-inset ring-action/40'
                    )}
                  >
                    <td className="py-3 px-4 font-semibold text-text">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span>{dept.nombre}</span>
                        {conDatos && (
                          <span className="text-[11px] font-mono text-action ml-1">
                            {isSelected ? '▾ Ocultar detalle' : '▸ Ver detalle'}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {conDatos ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                          <span>✓</span>
                          <span>Con datos</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-surface-2 text-text-muted border border-border">
                          <span>—</span>
                          <span>sin datos todavía</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      {conDatos && dept.construidas !== null ? (
                        <span className="font-bold text-text">
                          {dept.construidas} <span className="text-text-muted font-normal">/ 16</span>
                        </span>
                      ) : (
                        <span className="text-text-muted">sin datos todavía</span>
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      {conDatos && dept.evaluadas !== null ? (
                        <div>
                          <span className="font-bold text-text">{dept.evaluadas}</span>
                          <span className="text-text-muted"> / 16</span>
                          {heredadas !== null && (
                            <span className="ml-1.5 text-[11px] text-text-muted">
                              ({heredadas} heredadas de LLMOps)
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-text-muted">sin datos todavía</span>
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      {conDatos && dept.indicadores_medidos !== null ? (
                        <span className="text-text">
                          {dept.indicadores_medidos} <span className="text-text-muted">/ 16</span>
                        </span>
                      ) : (
                        <span className="text-text-muted">sin datos todavía</span>
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      {conDatos && Array.isArray(dept.obligatorias_sin_construir) ? (
                        dept.obligatorias_sin_construir.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {dept.obligatorias_sin_construir.map((n) => (
                              <span
                                key={n}
                                className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/35"
                              >
                                #{n}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400">0</span>
                        )
                      ) : (
                        <span className="text-text-muted">sin datos todavía</span>
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      {conDatos && dept.puntaje_indicadores !== null ? (
                        <span className="font-bold text-text">
                          {dept.puntaje_indicadores} %
                        </span>
                      ) : (
                        <span className="text-text-muted">sin datos todavía</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Detalle del departamento seleccionado con la misma tabla de la Parte A */}
      {activeGeneralEval && selectedDeptMeta && (
        <div className="space-y-4 pt-2">
          <div className="p-4 rounded-xl border border-border bg-surface-2/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{
                  backgroundColor: getDepartmentDotColor(selectedDeptMeta.id, modo),
                }}
              />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-text">
                  Detalle de AgentOps · {selectedDeptMeta.nombre}
                </h3>
                <p className="text-xs text-text-muted">
                  Evaluación detallada desde bloques.evaluaciones[&apos;{selectedDeptMeta.id}&apos;]
                </p>
              </div>
            </div>

            {selectedDeptMeta.id === 'ai-engineering' && (
              <a
                href="?alcance=ai-engineering&route=agentops"
                onClick={(e) => {
                  e.preventDefault();
                  const url = new URL(window.location.href);
                  url.searchParams.set('alcance', 'ai-engineering');
                  url.searchParams.set('departamento', 'ai-engineering');
                  url.searchParams.set('route', 'agentops');
                  window.history.pushState({}, '', url.toString());
                  useDashboardStore.setState({
                    activeRoute: 'agentops',
                    departamento: 'ai-engineering',
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-action text-white text-xs font-semibold hover:opacity-90 transition cursor-pointer"
              >
                <span>Ir al dashboard 20 en AI Engineering</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <AgentOpsEvaluacionView
            evaluacion={activeGeneralEval}
            bloques={bloques}
            isAiEngMode={false}
            isDark={isDark}
          />
        </div>
      )}
    </div>
  );
};
