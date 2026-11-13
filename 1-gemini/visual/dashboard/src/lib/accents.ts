import { RouteId } from '../store/useDashboardStore';

export interface RouteAccent {
  name: string;
  darkHex: string;
  lightHex: string;
  borderClass: string;
  textClass: string;
  bgSubtleClass: string;
  badgeClass: string;
}

export const ROUTE_ACCENTS: Record<RouteId, RouteAccent> = {
  inicio: {
    name: 'blue',
    darkHex: '#3b82f6',
    lightHex: '#2563eb',
    borderClass: 'border-blue-500/80',
    textClass: 'text-blue-500 dark:text-blue-400',
    bgSubtleClass: 'bg-blue-500/10 dark:bg-blue-500/15',
    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-400 border border-blue-300 dark:border-blue-800/60',
  },
  agentes: {
    name: 'violet',
    darkHex: '#a855f7',
    lightHex: '#7c3aed',
    borderClass: 'border-violet-500/80',
    textClass: 'text-violet-600 dark:text-violet-400',
    bgSubtleClass: 'bg-violet-500/10 dark:bg-violet-500/15',
    badgeClass: 'bg-violet-100 text-violet-700 dark:bg-violet-950/80 dark:text-violet-400 border border-violet-300 dark:border-violet-800/60',
  },
  loops: {
    name: 'cyan',
    darkHex: '#22d3ee',
    lightHex: '#0891b2',
    borderClass: 'border-cyan-500/80',
    textClass: 'text-cyan-600 dark:text-cyan-400',
    bgSubtleClass: 'bg-cyan-500/10 dark:bg-cyan-500/15',
    badgeClass: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/80 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-800/60',
  },
  arnes: {
    name: 'orange',
    darkHex: '#fb923c',
    lightHex: '#ea580c',
    borderClass: 'border-orange-500/80',
    textClass: 'text-orange-600 dark:text-orange-400',
    bgSubtleClass: 'bg-orange-500/10 dark:bg-orange-500/15',
    badgeClass: 'bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-400 border border-orange-300 dark:border-orange-800/60',
  },
  llmops: {
    name: 'fuchsia',
    darkHex: '#e879f9',
    lightHex: '#c026d3',
    borderClass: 'border-fuchsia-500/80',
    textClass: 'text-fuchsia-600 dark:text-fuchsia-400',
    bgSubtleClass: 'bg-fuchsia-500/10 dark:bg-fuchsia-500/15',
    badgeClass: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/80 dark:text-fuchsia-400 border border-fuchsia-300 dark:border-fuchsia-800/60',
  },
  evals: {
    name: 'emerald',
    darkHex: '#34d399',
    lightHex: '#059669',
    borderClass: 'border-emerald-500/80',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    bgSubtleClass: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/60',
  },
  costos: {
    name: 'amber',
    darkHex: '#fbbf24',
    lightHex: '#d97706',
    borderClass: 'border-amber-500/80',
    textClass: 'text-amber-600 dark:text-amber-400',
    bgSubtleClass: 'bg-amber-500/10 dark:bg-amber-500/15',
    badgeClass: 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-400 border border-amber-300 dark:border-amber-800/60',
  },
};

/**
 * Semáforo unificado (estado de salud) - siempre con icono y texto
 */
export function getStatusBadge(estado: 'ok' | 'alerta' | 'error' | 'neutro') {
  switch (estado) {
    case 'ok':
      return {
        label: 'Correcto',
        icon: '✓',
        classes: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60',
      };
    case 'alerta':
      return {
        label: 'Atención',
        icon: '⚠',
        classes: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60',
      };
    case 'error':
      return {
        label: 'Fallo',
        icon: '✕',
        classes: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800/60',
      };
    case 'neutro':
    default:
      return {
        label: 'Informativo',
        icon: '●',
        classes: 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700',
      };
  }
}

