import { RouteId } from '../store/useDashboardStore';

export interface RouteAccent {
  name: string;
  darkHex: string;
  lightHex: string;
}

export const ROUTE_ACCENTS: Record<string, RouteAccent> = {
  inicio: {
    name: 'chart-1',
    darkHex: '#7ea6e8',
    lightHex: '#3c63a6',
  },
  overview: {
    name: 'chart-1',
    darkHex: '#7ea6e8',
    lightHex: '#3c63a6',
  },
  agentes: {
    name: 'chart-4',
    darkHex: '#b8a1e0',
    lightHex: '#7a5ca8',
  },
  loops: {
    name: 'chart-3',
    darkHex: '#74bdb5',
    lightHex: '#2c7b74',
  },
  arnes: {
    name: 'action',
    darkHex: '#f26b3a',
    lightHex: '#e0531f',
  },
  llmops: {
    name: 'chart-5',
    darkHex: '#e58fb0',
    lightHex: '#b0456f',
  },
  evals: {
    name: 'state-ok',
    darkHex: '#22c55e',
    lightHex: '#16a34a',
  },
  costos: {
    name: 'chart-2',
    darkHex: '#f26b3a',
    lightHex: '#e0531f',
  },
  enterprise: {
    name: 'enterprise',
    darkHex: '#F472B6',
    lightHex: '#BE185D',
  },
  cicd: {
    name: 'chart-1',
    darkHex: '#00d2ff',
    lightHex: '#0097b2',
  },
  'buenas-practicas': {
    name: 'chart-4',
    darkHex: '#b8a1e0',
    lightHex: '#7a5ca8',
  },
  agentops: {
    name: 'chart-5',
    darkHex: '#e58fb0',
    lightHex: '#b0456f',
  },
};

export function getAccentHex(routeId: string, modo: 'claro' | 'oscuro'): string {
  const acc = ROUTE_ACCENTS[routeId] || ROUTE_ACCENTS.inicio;
  return modo === 'claro' ? acc.lightHex : acc.darkHex;
}

/**
 * Color del punto de departamento (9 px)
 * Paleta de datos oficial:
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
  */
export function getRatioColor(ratio: number, modo: 'claro' | 'oscuro'): {
  hex: string;
  varName: string;
  label: string;
} {
  const isDark = modo === 'oscuro';

  if (ratio >= 1.0) {
    return {
      hex: isDark ? '#ef4444' : '#dc2626',
      varName: 'var(--chart-5)',
      label: 'Límite superado (≥ 100 %)',
    };
  }
  if (ratio >= 0.8) {
    return {
      hex: isDark ? '#eab308' : '#a16207',
      varName: 'var(--chart-2)',
      label: 'Cerca del límite (80 % – 100 %)',
    };
  }
  if (ratio >= 0.5) {
    return {
      hex: isDark ? '#7ea6e8' : '#3c63a6',
      varName: 'var(--chart-1)',
      label: 'Gasto alto (50 % – 80 %)',
    };
  }
  if (ratio >= 0.2) {
    return {
      hex: isDark ? '#7ea6e89e' : '#3c63a69e',
      varName: 'var(--chart-1)',
      label: 'Gasto medio (20 % – 50 %)',
    };
  }
  return {
    hex: isDark ? '#7ea6e840' : '#3c63a640',
    varName: 'var(--chart-1)',
    label: 'Gasto bajo (< 20 %)',
  };
}

/**
 * Estados: insignias rellenas (como Active / Inactive en Users)
 */
export function getStatusBadge(estado: 'ok' | 'alerta' | 'error' | 'espera' | 'inactivo' | 'neutro') {
  switch (estado) {
    case 'ok':
      return {
        label: 'Aprobada',
        icon: '✓',
        classes:
          'bg-[#16a34a] text-white dark:bg-[#22c55e] dark:text-neutral-950 font-semibold px-2 py-0.5 rounded-full text-[10px] tracking-wide',
      };
    case 'espera':
      return {
        label: 'Sin aprobar',
        icon: '○',
        classes:
          'border border-border text-text-muted bg-transparent px-2 py-0.5 rounded-full text-[10px] tracking-wide',
      };
    case 'alerta':
      return {
        label: 'Alerta',
        icon: '⚠',
        classes:
          'bg-[#a16207] text-white dark:bg-[#eab308] dark:text-neutral-950 font-semibold px-2 py-0.5 rounded-full text-[10px] tracking-wide',
      };
    case 'error':
      return {
        label: 'Error',
        icon: '✕',
        classes:
          'bg-[#dc2626] text-white dark:bg-[#ef4444] dark:text-white font-semibold px-2 py-0.5 rounded-full text-[10px] tracking-wide',
      };
    case 'inactivo':
      return {
        label: 'Inactivo',
        icon: '—',
        classes:
          'bg-[#1e40af] text-white dark:bg-[#1e3a8a] dark:text-white font-semibold px-2 py-0.5 rounded-full text-[10px] tracking-wide',
      };
    case 'neutro':
    default:
      return {
        label: 'Normal',
        icon: '•',
        classes:
          'bg-surface-2 text-text-muted border border-border px-2 py-0.5 rounded-full text-[10px]',
      };
  }
}
