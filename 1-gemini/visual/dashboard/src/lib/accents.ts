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

export const ROUTE_ACCENTS: Record<string, RouteAccent> = {
  inicio: {
    name: 'blue',
    darkHex: '#3b82f6',
    lightHex: '#2563eb',
    borderClass: 'border-blue-500/80',
    textClass: 'text-blue-600 dark:text-blue-400',
    bgSubtleClass: 'bg-blue-500/15',
    badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800/60',
  },
  overview: {
    name: 'blue',
    darkHex: '#3b82f6',
    lightHex: '#2563eb',
    borderClass: 'border-blue-500/80',
    textClass: 'text-blue-600 dark:text-blue-400',
    bgSubtleClass: 'bg-blue-500/15',
    badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800/60',
  },
  agentes: {
    name: 'violet',
    darkHex: '#a78bfa',
    lightHex: '#7c3aed',
    borderClass: 'border-violet-500/80',
    textClass: 'text-[#7c3aed] dark:text-[#a78bfa]',
    bgSubtleClass: 'bg-purple-500/15',
    badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800/60',
  },
  loops: {
    name: 'cyan',
    darkHex: '#22d3ee',
    lightHex: '#0e7490',
    borderClass: 'border-cyan-500/80',
    textClass: 'text-[#0e7490] dark:text-[#22d3ee]',
    bgSubtleClass: 'bg-cyan-500/15',
    badgeClass: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-800/60',
  },
  arnes: {
    name: 'orange',
    darkHex: '#fb923c',
    lightHex: '#c2410c',
    borderClass: 'border-orange-500/80',
    textClass: 'text-[#c2410c] dark:text-[#fb923c]',
    bgSubtleClass: 'bg-orange-500/15',
    badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300 border border-orange-300 dark:border-orange-800/60',
  },
  llmops: {
    name: 'fuchsia',
    darkHex: '#e879f9',
    lightHex: '#a21caf',
    borderClass: 'border-fuchsia-500/80',
    textClass: 'text-[#a21caf] dark:text-[#e879f9]',
    bgSubtleClass: 'bg-fuchsia-500/15',
    badgeClass: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/80 dark:text-fuchsia-300 border border-fuchsia-300 dark:border-fuchsia-800/60',
  },
  evals: {
    name: 'emerald',
    darkHex: '#34d399',
    lightHex: '#047857',
    borderClass: 'border-emerald-500/80',
    textClass: 'text-[#047857] dark:text-[#34d399]',
    bgSubtleClass: 'bg-emerald-500/15',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60',
  },
  costos: {
    name: 'amber',
    darkHex: '#fbbf24',
    lightHex: '#b45309',
    borderClass: 'border-amber-500/80',
    textClass: 'text-[#b45309] dark:text-[#fbbf24]',
    bgSubtleClass: 'bg-amber-500/15',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60',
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
        label: 'Neutro',
        icon: '•',
        classes: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700',
      };
  }
}
