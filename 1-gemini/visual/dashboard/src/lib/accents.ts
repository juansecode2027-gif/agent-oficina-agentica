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
    lightHex: '#1d4ed8', // Azul profundo con alto contraste en fondo claro (7:1)
    borderClass: 'border-blue-500/80',
    textClass: 'text-blue-700 dark:text-blue-400',
    bgSubtleClass: 'bg-blue-500/15',
    badgeClass: 'bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800/60',
  },
  overview: {
    name: 'blue',
    darkHex: '#3b82f6',
    lightHex: '#1d4ed8',
    borderClass: 'border-blue-500/80',
    textClass: 'text-blue-700 dark:text-blue-400',
    bgSubtleClass: 'bg-blue-500/15',
    badgeClass: 'bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800/60',
  },
  agentes: {
    name: 'violet',
    darkHex: '#a78bfa',
    lightHex: '#6d28d9', // Púrpura intenso con contraste 7:1 en fondo claro
    borderClass: 'border-violet-500/80',
    textClass: 'text-violet-700 dark:text-violet-300',
    bgSubtleClass: 'bg-purple-500/15',
    badgeClass: 'bg-purple-100 text-purple-900 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800/60',
  },
  loops: {
    name: 'cyan',
    darkHex: '#22d3ee',
    lightHex: '#0e7490', // Azul petróleo profundo con contraste 6:1 en fondo claro
    borderClass: 'border-cyan-500/80',
    textClass: 'text-cyan-800 dark:text-cyan-300',
    bgSubtleClass: 'bg-cyan-500/15',
    badgeClass: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-950/80 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-800/60',
  },
  arnes: {
    name: 'orange',
    darkHex: '#fb923c',
    lightHex: '#c2410c', // Naranja terracota profundo con contraste 5.5:1 en fondo claro
    borderClass: 'border-orange-500/80',
    textClass: 'text-orange-800 dark:text-orange-300',
    bgSubtleClass: 'bg-orange-500/15',
    badgeClass: 'bg-orange-100 text-orange-900 dark:bg-orange-950/80 dark:text-orange-300 border border-orange-300 dark:border-orange-800/60',
  },
  llmops: {
    name: 'fuchsia',
    darkHex: '#e879f9',
    lightHex: '#a21caf', // Fucsia/Magenta oscuro con contraste 6:1 en fondo claro
    borderClass: 'border-fuchsia-500/80',
    textClass: 'text-fuchsia-800 dark:text-fuchsia-300',
    bgSubtleClass: 'bg-fuchsia-500/15',
    badgeClass: 'bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950/80 dark:text-fuchsia-300 border border-fuchsia-300 dark:border-fuchsia-800/60',
  },
  evals: {
    name: 'emerald',
    darkHex: '#34d399',
    lightHex: '#047857', // Esmeralda bosque oscuro con contraste 6:1 en fondo claro
    borderClass: 'border-emerald-500/80',
    textClass: 'text-emerald-800 dark:text-emerald-300',
    bgSubtleClass: 'bg-emerald-500/15',
    badgeClass: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60',
  },
  costos: {
    name: 'amber',
    darkHex: '#fbbf24',
    lightHex: '#b45309', // Ámbar/Bronce oscuro con contraste 5:1 en fondo claro
    borderClass: 'border-amber-500/80',
    textClass: 'text-amber-800 dark:text-amber-300',
    bgSubtleClass: 'bg-amber-500/15',
    badgeClass: 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60',
  },
};

/**
 * Retorna el color HEX óptimo según el entorno de iluminación:
 * - Modo Claro: Hex oscuro y saturado para contraste óptimo contra fondo blanco (>= 5:1).
 * - Modo Oscuro: Hex luminoso y brillante para destacar contra fondo negro.
 */
export function getAccentHex(routeId: string, modo: 'claro' | 'oscuro'): string {
  const acc = ROUTE_ACCENTS[routeId] || ROUTE_ACCENTS.inicio;
  return modo === 'claro' ? acc.lightHex : acc.darkHex;
}

/**
 * Semáforo unificado adaptado al entorno de luz / oscuridad
 */
export function getStatusBadge(estado: 'ok' | 'alerta' | 'error' | 'neutro') {
  switch (estado) {
    case 'ok':
      return {
        label: 'Correcto',
        icon: '✓',
        classes:
          'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800/60',
      };
    case 'alerta':
      return {
        label: 'Atención',
        icon: '⚠',
        classes:
          'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800/60',
      };
    case 'error':
      return {
        label: 'Fallo',
        icon: '✕',
        classes:
          'bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800/60',
      };
    case 'neutro':
    default:
      return {
        label: 'Neutro',
        icon: '•',
        classes:
          'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700',
      };
  }
}
