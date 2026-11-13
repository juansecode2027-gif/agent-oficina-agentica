import { create } from 'zustand';

export type VisualModel = 'model-a' | 'model-b' | 'model-c';
export type ThemeName = 
  | 'astro-vista'
  | 'vercel'
  | 'claude'
  | 'discord'
  | 'supabase'
  | 'mono'
  | 'notebook'
  | 'light-green'
  | 'zen'
  | 'whatsapp';

export interface DashboardState {
  activeRoute: string;
  visualModel: VisualModel;
  theme: ThemeName;
  isDark: boolean;
  sidebarOpen: boolean;
  searchOpen: boolean;
  searchQuery: string;
  
  setActiveRoute: (route: string) => void;
  setVisualModel: (model: VisualModel) => void;
  setTheme: (theme: ThemeName) => void;
  toggleDarkMode: () => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
}

// Helper to initialize from URL query params
const getInitialFromUrl = () => {
  if (typeof window === 'undefined') return { model: 'model-a' as VisualModel, route: 'overview', theme: 'astro-vista' as ThemeName };
  const params = new URLSearchParams(window.location.search);
  const model = (params.get('model') as VisualModel) || 'model-a';
  const route = params.get('route') || 'overview';
  const theme = (params.get('theme') as ThemeName) || 'astro-vista';
  return { model, route, theme };
};

const initial = getInitialFromUrl();

export const useDashboardStore = create<DashboardState>((set) => ({
  activeRoute: initial.route,
  visualModel: initial.model,
  theme: initial.theme,
  isDark: true,
  sidebarOpen: true,
  searchOpen: false,
  searchQuery: '',

  setActiveRoute: (route) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('route', route);
      window.history.replaceState({}, '', url.toString());
    }
    set({ activeRoute: route });
  },
  setVisualModel: (visualModel) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('model', visualModel);
      window.history.replaceState({}, '', url.toString());
    }
    set({ visualModel });
  },
  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('theme', theme);
      window.history.replaceState({}, '', url.toString());
    }
    set({ theme });
  },
  toggleDarkMode: () => set((state) => ({ isDark: !state.isDark })),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
