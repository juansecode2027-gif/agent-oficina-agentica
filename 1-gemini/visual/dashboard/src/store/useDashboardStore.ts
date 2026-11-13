import { create } from 'zustand';
import { AlcancesData, fetchAlcances } from '../lib/DashboardDataSource';

export type RouteId =
  | 'inicio'
  | 'agentes'
  | 'loops'
  | 'arnes'
  | 'llmops'
  | 'evals'
  | 'costos'
  | 'overview'
  | 'workspaces'
  | 'product'
  | 'users'
  | 'kanban'
  | 'chat'
  | 'ai-chat'
  | 'forms/basic'
  | 'forms/multi-step'
  | 'forms/sheet'
  | 'forms/advanced'
  | 'react-query'
  | 'icons'
  | 'pro';

export type AlcanceId = 'oficina-ai' | 'proyectos';
export type ModoColor = 'oscuro' | 'claro';

export interface DashboardState {
  visualModel: 'model-a' | 'model-b' | 'model-c';
  activeRoute: RouteId;
  alcance: AlcanceId;
  repo: string;
  theme: string;
  modo: ModoColor;
  sidebarOpen: boolean;
  searchOpen: boolean;
  searchQuery: string;
  alcancesMeta: AlcancesData | null;
  loadingAlcances: boolean;

  setActiveRoute: (route: RouteId) => void;
  setAlcance: (alcance: AlcanceId) => void;
  setRepo: (repo: string) => void;
  setTheme: (theme: string) => void;
  setModo: (modo: ModoColor) => void;
  toggleModo: () => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  loadAlcances: () => Promise<void>;
}

// Helper para leer parámetros iniciales desde la URL, localStorage o preferencias del SO
const getInitialState = () => {
  if (typeof window === 'undefined') {
    return {
      route: 'inicio' as RouteId,
      alcance: 'oficina-ai' as AlcanceId,
      repo: 'todos',
      theme: 'astro-vista',
      modo: 'oscuro' as ModoColor,
    };
  }

  const params = new URLSearchParams(window.location.search);
  let routeParam = (params.get('route') as RouteId) || 'inicio';
  if (routeParam === 'overview') routeParam = 'inicio';

  const alcance = (params.get('alcance') as AlcanceId) || 'oficina-ai';
  const repo = params.get('repo') || 'todos';
  const theme = params.get('theme') || 'astro-vista';

  // Modo: 1. URL (?modo=), 2. localStorage, 3. Preferencia del sistema
  let modo: ModoColor = 'oscuro';
  const paramModo = params.get('modo');
  if (paramModo === 'claro' || paramModo === 'oscuro') {
    modo = paramModo;
  } else {
    try {
      const saved = localStorage.getItem('dashboard_modo');
      if (saved === 'claro' || saved === 'oscuro') {
        modo = saved;
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        modo = 'claro';
      }
    } catch {
      // Ignorar error de localStorage
    }
  }

  // Aplicar inmediatamente la clase al root sin parpadeo (FOUC)
  const root = document.documentElement;
  if (modo === 'oscuro') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
  }

  return { route: routeParam, alcance, repo, theme, modo };
};

const initial = getInitialState();

export const useDashboardStore = create<DashboardState>((set, get) => ({
  visualModel: 'model-a',
  activeRoute: initial.route,
  alcance: initial.alcance,
  repo: initial.repo,
  theme: initial.theme,
  modo: initial.modo,
  sidebarOpen: true,
  searchOpen: false,
  searchQuery: '',
  alcancesMeta: null,
  loadingAlcances: false,

  setActiveRoute: (route) => {
    const canonicalRoute = route === 'overview' ? 'inicio' : route;
    syncUrl({ route: canonicalRoute });
    set({ activeRoute: canonicalRoute });
  },
  setAlcance: (alcance) => {
    syncUrl({ alcance });
    set({ alcance });
  },
  setRepo: (repo) => {
    syncUrl({ repo });
    set({ repo });
  },
  setTheme: (theme) => {
    syncUrl({ theme });
    set({ theme });
  },
  setModo: (modo) => {
    try {
      localStorage.setItem('dashboard_modo', modo);
    } catch {}
    applyModoToDom(modo);
    syncUrl({ modo });
    set({ modo });
  },
  toggleModo: () => {
    const next = get().modo === 'oscuro' ? 'claro' : 'oscuro';
    try {
      localStorage.setItem('dashboard_modo', next);
    } catch {}
    applyModoToDom(next);
    syncUrl({ modo: next });
    set({ modo: next });
  },
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  loadAlcances: async () => {
    set({ loadingAlcances: true });
    const data = await fetchAlcances();
    set({ alcancesMeta: data, loadingAlcances: false });
  },
}));

function applyModoToDom(modo: ModoColor) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (modo === 'oscuro') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
  }
}

function syncUrl(updates: Partial<{ route: string; alcance: string; repo: string; theme: string; modo: string }>) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (updates.route !== undefined) url.searchParams.set('route', updates.route);
  if (updates.alcance !== undefined) url.searchParams.set('alcance', updates.alcance);
  if (updates.repo !== undefined) {
    if (updates.repo) url.searchParams.set('repo', updates.repo);
    else url.searchParams.delete('repo');
  }
  if (updates.theme !== undefined) url.searchParams.set('theme', updates.theme);
  if (updates.modo !== undefined) url.searchParams.set('modo', updates.modo);
  window.history.replaceState({}, '', url.toString());
}
