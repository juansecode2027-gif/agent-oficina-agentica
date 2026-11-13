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
 * Color del punto de departamento (pequeño, de 9 px, junto al nombre)
 * Contrato §10:
 * - ai-engineering: #7ea6e8 (oscuro) / #3c63a6 (claro)
 * - frontend-ux:    #b8a1e0 (oscuro) / #7a5ca8 (claro)
 * - backend-apis:   #74bdb5 (oscuro) / #2c7b74 (claro)
 * - Cualquier otro: #7d8597 (oscuro) / #8a92a3 (claro)
 */
export function getDepartmentDotColor(deptId: string | null | undefined, modo: 'claro' | 'oscuro'): string {
  const isDark = modo === 'oscuro';
  const id = deptId?.toLowerCase();
  if (id === 'ai-engineering') return isDark ? '#7ea6e8' : '#3c63a6';
  if (id === 'frontend-ux') return isDark ? '#b8a1e0' : '#7a5ca8';
  if (id === 'backend-apis') return isDark ? '#74bdb5' : '#2c7b74';
  return isDark ? '#7d8597' : '#8a92a3';
}

/**
 * Sistema de color B: color de cada barra según su razón con el límite (valor ÷ limite.tokens)
 * - < 20 %: --m1 (azul al 30%)
 * - 20 % a < 50 %: --m2 (azul al 62%)
 * - 50 % a < 80 %: --m3 (azul pleno)
 * - 80 % a < 100 %: ámbar de alerta (--alerta-b)
 * - >= 100 %: rojo (--rojo)
 */
export function getRatioColor(ratio: number, modo: 'claro' | 'oscuro'): {
  hex: string;
  varName: string;
  label: string;
} {
  const isDark = modo === 'oscuro';

  if (ratio >= 1.0) {
    return {
      hex: isDark ? '#f87171' : '#c0392b',
      varName: 'var(--rojo)',
      label: 'Límite superado (≥ 100 %)',
    };
  }
  if (ratio >= 0.8) {
    return {
      hex: isDark ? '#f5a524' : '#a15c00',
      varName: 'var(--alerta-b)',
      label: 'Cerca del límite (80 % – 100 %)',
    };
  }
  if (ratio >= 0.5) {
    return {
      hex: isDark ? '#3b82f6' : '#2563eb',
      varName: 'var(--m3)',
      label: 'Gasto alto (50 % – 80 %)',
    };
  }
  if (ratio >= 0.2) {
    return {
      hex: isDark ? '#3b82f69e' : '#2563eb9e',
      varName: 'var(--m2)',
      label: 'Gasto medio (20 % – 50 %)',
    };
  }
  return {
    hex: isDark ? '#3b82f640' : '#2563eb40',
    varName: 'var(--m1)',
    label: 'Gasto bajo (< 20 %)',
  };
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
