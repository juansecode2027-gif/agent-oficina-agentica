import React, { useState } from 'react';
import {
  PanelLeft,
  Search,
  Moon,
  Sun,
  Bell,
  Github,
  ChevronDown,
  Palette,
  Type,
  Building2,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

export const AppHeader: React.FC = () => {
  const {
    activeRoute,
    alcance,
    theme,
    setTheme,
    modo,
    toggleModo,
    sidebarOpen,
    toggleSidebar,
    setSearchOpen,
  } = useDashboardStore();

  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);

  const routeTitles: Record<RouteId, string> = {
    inicio: 'Inicio',
    overview: 'Overview',
    agentes: '1 · Agentes',
    loops: '2 · Loops',
    arnes: '3 · Arnés',
    llmops: '4 · LLM / LLMOps',
    evals: '5 · Evals',
    costos: '6 · Costos',
    workspaces: 'Workspaces',
    product: 'Product',
    users: 'Users',
    kanban: 'Kanban',
    chat: 'Chat',
    'ai-chat': 'AI Chat',
    'forms/basic': 'Forms / Basic Form',
    'forms/multi-step': 'Forms / Multi-Step Form',
    'forms/sheet': 'Forms / Sheet & Dialog',
    'forms/advanced': 'Forms / Advanced Patterns',
    'react-query': 'React Query',
    icons: 'Icons',
    pro: 'Pro',
  };

  const themeList = [
    { id: 'astro-vista', label: 'Astro Vista' },
    { id: 'vercel', label: 'Vercel' },
    { id: 'claude', label: 'Claude' },
    { id: 'discord', label: 'Discord' },
    { id: 'supabase', label: 'Supabase' },
    { id: 'mono', label: 'Mono' },
    { id: 'notebook', label: 'Notebook' },
    { id: 'light-green', label: 'Light Green' },
    { id: 'zen', label: 'Zen' },
    { id: 'whatsapp', label: 'WhatsApp' },
  ];

  const currentThemeLabel =
    themeList.find((t) => t.id === theme)?.label || 'Astro Vista';

  const isDark = modo === 'oscuro';

  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-4 sticky top-0 z-20 backdrop-blur-md bg-surface/90 transition-colors">
      {/* Izquierda: Sidebar toggle, botón a Oficina 3D y migas de pan */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition cursor-pointer"
          title="Alternar barra lateral"
          aria-label="Alternar barra lateral"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        {/* Botón de retorno a la Oficina 3D */}
        <a
          href="http://localhost:5173/?concept=oficina-ai"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-700 dark:text-blue-300 text-xs font-semibold transition cursor-pointer shadow-xs"
          title="Regresar a la Oficina 3D interactiva"
        >
          <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>Volver a la Oficina 3D</span>
        </a>

        {/* Migas de pan */}
        <div className="hidden md:flex items-center gap-2 text-xs font-normal">
          <span className="text-text-faint">
            {alcance === 'oficina-ai' ? 'Oficina AI' : 'Proyectos'}
          </span>
          <span className="text-border">/</span>
          <span className="text-text font-semibold">
            {routeTitles[activeRoute] || activeRoute}
          </span>
        </div>
      </div>

      {/* Derecha: Acciones, buscador ⌘K, modo oscuro/claro y selector de tema */}
      <div className="flex items-center gap-2">
        {/* Buscador con ⌘ K */}
        <div
          onClick={() => setSearchOpen(true)}
          className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-text transition cursor-pointer text-xs w-48"
        >
          <Search className="w-3.5 h-3.5 text-text-faint shrink-0" />
          <span className="flex-1 truncate">Buscar en dashboard...</span>
          <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-text-faint bg-surface border border-border rounded">
            ⌘ K
          </kbd>
        </div>

        {/* Enlace Github */}
        <a
          href="https://github.com/juansecode2026-byte/oficina-agentica-devminus-dubai"
          target="_blank"
          rel="noreferrer"
          className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition hidden sm:inline-flex"
          title="Ver repositorio"
        >
          <Github className="w-4 h-4" />
        </a>

        {/* Botón Cuadrado Azul para Alternar Modo Claro / Oscuro */}
        <button
          onClick={toggleModo}
          aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer shadow-xs"
          title={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Selector de Tema */}
        <div className="relative">
          <button
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface-2 hover:bg-border text-text text-xs transition cursor-pointer font-medium"
            title="Seleccionar paleta de tema"
          >
            <Palette className="w-3.5 h-3.5 text-text-muted" />
            <span className="hidden sm:inline-block max-w-[90px] truncate">
              {currentThemeLabel}
            </span>
            <span className="hidden md:inline-flex items-center text-[10px] text-text-faint px-1 bg-surface rounded border border-border">
              <Type className="w-2.5 h-2.5 mr-0.5" />
            </span>
            <ChevronDown className="w-3 h-3 text-text-muted" />
          </button>

          {/* Menú flotante de temas */}
          {themeDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-border bg-surface shadow-2xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="text-[10px] uppercase font-bold text-text-faint px-2 py-1 tracking-wider">
                Temas Visuales
              </div>
              <div className="max-h-56 overflow-y-auto space-y-0.5">
                {themeList.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTheme(t.id);
                      setThemeDropdownOpen(false);
                    }}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded-md text-xs transition cursor-pointer flex items-center justify-between',
                      theme === t.id
                        ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 font-semibold'
                        : 'text-text hover:bg-surface-2'
                    )}
                  >
                    <span>{t.label}</span>
                    {theme === t.id && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notificaciones */}
        <button
          className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition relative cursor-pointer"
          title="Notificaciones"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500"></span>
        </button>
      </div>
    </header>
  );
};
