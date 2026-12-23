import { create } from 'zustand';
import {
  AlcancesData,
  AiEngIndiceData,
  fetchAlcances,
  fetchAiEngIndice,
} from '../lib/DashboardDataSource';

export type RouteId =
  | 'inicio'
  | 'agentes'
  | 'loops'
  | 'arnes'
  | 'llmops'
  | 'evals'
  | 'costos'
  | 'enterprise'
  | 'panel'
  | 'archivador'
  | 'decisiones'
  | 'tablero'
  | 'cicd'
  | 'memoria'
  | 'versiones'
  | 'trazas'
  | 'avance'
  | 'calidad'
  | 'eficiencia'
  | 'practicas'
  | 'buenas-practicas'
  | 'agentops'
  | 'rag-documentacion'
  | 'rag-analisis'
  | 'rag-juez-detalle'
  | 'esfuerzo'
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
export type FrameworkMode = 'sin-framework' | 'con-langfuse';

export interface NavTarget {
  route: RouteId | string;
  departamento?: string | null;
  agente?: string | null;
}

export interface DashboardState {
  visualModel: 'model-a' | 'model-b' | 'model-c';
  activeRoute: RouteId;
  alcance: AlcanceId;
  repo: string;
  theme: string;
  modo: ModoColor;
  departamento: string | null;
  agente: string | null;
  frameworkMode: FrameworkMode;
  sidebarOpen: boolean;
  searchOpen: boolean;
  searchQuery: string;
  alcancesMeta: AlcancesData | null;
  loadingAlcances: boolean;
  aiEngIndice: AiEngIndiceData | null;
  loadingAiEngIndice: boolean;

  setActiveRoute: (route: RouteId) => void;
  setAlcance: (alcance: AlcanceId) => void;
  setRepo: (repo: string) => void;
  setTheme: (theme: string) => void;
  setModo: (modo: ModoColor) => void;
  setDepartamento: (departamento: string | null) => void;
  setAgente: (agente: string | null) => void;
  setFrameworkMode: (mode: FrameworkMode) => void;
  exitDepartamentoMode: () => void;
  navigateTo: (target: string | NavTarget) => void;
  toggleModo: () => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  loadAlcances: () => Promise<void>;
  loadAiEngIndice: () => Promise<void>;
}

const GENERAL_VALID_ROUTES = new Set<string>([
  'inicio',
  'agentes',
  'loops',
  'arnes',
  'llmops',
  'evals',
  'costos',
  'enterprise',
  'cicd',
  'buenas-practicas',
  'agentops',
  'rag-documentacion',
  'rag-analisis',
  'rag-juez-detalle',
  'overview',
  'workspaces',
  'product',
  'users',
  'kanban',
  'chat',
  'ai-chat',
  'forms/basic',
  'forms/multi-step',
  'forms/sheet',
  'forms/advanced',
  'react-query',
  'icons',
  'pro',
]);

// Helper para leer parámetros iniciales desde la URL, localStorage o preferencias del SO
const getInitialState = () => {
  if (typeof window === 'undefined') {
    return {
      route: 'inicio' as RouteId,
      alcance: 'oficina-ai' as AlcanceId,
      repo: 'todos',
      theme: 'astro-vista',
      modo: 'oscuro' as ModoColor,
      departamento: null,
      agente: null,
      frameworkMode: 'sin-framework' as FrameworkMode,
      sidebarOpen: false,
    };
  }

  const params = new URLSearchParams(window.location.search);
  let routeParam = (params.get('route') as RouteId) || 'inicio';
  if (routeParam === 'overview') routeParam = 'inicio';

  const rawAlcance = params.get('alcance');
  const alcance: AlcanceId =
    rawAlcance === 'proyectos' ? 'proyectos' : 'oficina-ai';
  const repo = params.get('repo') || 'todos';
  const theme = params.get('theme') || 'astro-vista';
  const departamento =
    params.get('departamento') ||
    (rawAlcance === 'ai-engineering' ? 'ai-engineering' : null);
  const agente = params.get('agente') || null;

  let frameworkMode: FrameworkMode = 'sin-framework';
  const fwParam = params.get('framework');
  if (fwParam === 'con-langfuse' || fwParam === 'sin-framework') {
    frameworkMode = fwParam;
  } else {
    try {
      const savedFw = localStorage.getItem('dashboard_ai_eng_framework');
      if (savedFw === 'con-langfuse' || savedFw === 'sin-framework') {
        frameworkMode = savedFw;
      }
    } catch {}
  }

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

  // Estado del menú lateral: En modo ai-engineering (cuando no es el dashboard general buenas-practicas) en escritorio (>= 768px) inicia abierto para ver las fases; en general sigue su preferencia
  const isPisoAiEng = departamento === 'ai-engineering' && routeParam !== 'buenas-practicas';
  let sidebarOpen = isPisoAiEng && window.innerWidth >= 768 ? true : false;
  try {
    const savedSidebar = localStorage.getItem('dashboard_sidebar_abierto');
    if (savedSidebar !== null && !isPisoAiEng) {
      sidebarOpen = savedSidebar === 'true';
    }
  } catch {
    // Ignorar error de localStorage
  }

  return {
    route: routeParam,
    alcance,
    repo,
    theme,
    modo,
    departamento,
    agente,
    frameworkMode,
    sidebarOpen,
  };
};

const initial = getInitialState();

export const useDashboardStore = create<DashboardState>((set, get) => ({
  visualModel: 'model-a',
  activeRoute: initial.route,
  alcance: initial.alcance,
  repo: initial.repo,
  theme: initial.theme,
  modo: initial.modo,
  departamento: initial.departamento,
  agente: initial.agente,
  frameworkMode: initial.frameworkMode,
  sidebarOpen: initial.sidebarOpen,
  searchOpen: false,
  searchQuery: '',
  alcancesMeta: null,
  loadingAlcances: false,
  aiEngIndice: null,
  loadingAiEngIndice: false,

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
  setDepartamento: (departamento) => {
    syncUrl({ departamento: departamento || undefined });
    set({ departamento });
  },
  setAgente: (agente) => {
    syncUrl({ agente: agente || undefined });
    set({ agente });
  },
  setFrameworkMode: (frameworkMode) => {
    try {
      localStorage.setItem('dashboard_ai_eng_framework', frameworkMode);
    } catch {}
    set({ frameworkMode });
  },
  exitDepartamentoMode: () => {
    const currentRoute = get().activeRoute;
    const nextRoute: RouteId = GENERAL_VALID_ROUTES.has(currentRoute) ? currentRoute : 'inicio';
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('route', nextRoute);
      url.searchParams.delete('departamento');
      url.searchParams.delete('dep');
      url.searchParams.delete('framework');
      window.history.pushState({}, '', url.toString());
    }
    set({ activeRoute: nextRoute, departamento: null });
  },
  navigateTo: (target) => {
    if (typeof target === 'string') {
      const canonical = target === 'overview' ? 'inicio' : (target as RouteId);
      syncUrl({ route: canonical, departamento: undefined, agente: undefined });
      set({ activeRoute: canonical, departamento: null, agente: null });
    } else {
      const canonical = (target.route === 'overview' ? 'inicio' : target.route) as RouteId;
      syncUrl({
        route: canonical,
        departamento: target.departamento || undefined,
        agente: target.agente || undefined,
      });
      set({
        activeRoute: canonical,
        departamento: target.departamento || null,
        agente: target.agente || null,
      });
    }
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
  toggleSidebar: () => set((state) => {
    const next = !state.sidebarOpen;
    try {
      localStorage.setItem('dashboard_sidebar_abierto', String(next));
    } catch {}
    return { sidebarOpen: next };
  }),
  setSidebarOpen: (sidebarOpen) => {
    try {
      localStorage.setItem('dashboard_sidebar_abierto', String(sidebarOpen));
    } catch {}
    set({ sidebarOpen });
  },
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  loadAlcances: async () => {
    set({ loadingAlcances: true });
    const data = await fetchAlcances();
    set({ alcancesMeta: data, loadingAlcances: false });
  },
  loadAiEngIndice: async () => {
    if (get().aiEngIndice || get().loadingAiEngIndice) return;
    set({ loadingAiEngIndice: true });
    const data = await fetchAiEngIndice();
    set({ aiEngIndice: data, loadingAiEngIndice: false });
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

function syncUrl(updates: Partial<{
  route: string;
  alcance: string;
  repo: string;
  theme: string;
  modo: string;
  departamento?: string;
  agente?: string;
}>) {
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

  if (updates.departamento !== undefined) {
    if (updates.departamento) url.searchParams.set('departamento', updates.departamento);
    else url.searchParams.delete('departamento');
  }
  if (updates.agente !== undefined) {
    if (updates.agente) url.searchParams.set('agente', updates.agente);
    else url.searchParams.delete('agente');
  }

  window.history.pushState({}, '', url.toString());
}
