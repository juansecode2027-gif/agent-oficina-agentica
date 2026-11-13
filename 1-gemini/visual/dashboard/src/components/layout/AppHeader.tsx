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
    agentes: '1 · Agentes',
    loops: '2 · Loops',
    arnes: '3 · Arnés',
    llmops: '4 · LLM / LLMOps',
    evals: '5 · Evals',
    costos: '6 · Costos',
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

  return (
    <header className="h-14 border-b border-neutral-200 dark:border-neutral-800/80 flex items-center justify-between px-4 sticky top-0 z-20 backdrop-blur-md bg-white/90 dark:bg-neutral-950/90 transition-colors">
      {/* Izquierda: Sidebar toggle, botón a Oficina 3D y migas de pan */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800/60 transition cursor-pointer"
          title="Alternar barra lateral"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        {/* Botón de retorno a la Oficina 3D */}
        <a
          href="http://localhost:5173/?concept=oficina-ai"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-700 dark:text-blue-300 text-xs font-semibold transition cursor-pointer shadow-xs"
          title="Regresar a la Oficina 3D interactiva"
        >
          <Building2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span>← Volver a la Oficina 3D</span>
        </a>

        {/* Migas de pan */}
        <div className="hidden md:flex items-center gap-2 text-xs font-normal">
          <span className="text-neutral-400">
            {alcance === 'oficina-ai' ? 'Oficina AI' : 'Proyectos'}
          </span>
          <span className="text-neutral-300 dark:text-neutral-700">/</span>
          <span className="text-neutral-900 dark:text-neutral-100 font-semibold">
            {routeTitles[activeRoute] || activeRoute}
          </span>
        </div>
      </div>

      {/* Derecha: Acciones, buscador ⌘K, modo oscuro/claro y selector de tema */}
      <div className="flex items-center gap-2">
        {/* Buscador con ⌘ K */}
        <div
          onClick={() => setSearchOpen(true)}
          className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 transition cursor-pointer text-xs w-44"
        >
          <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          <span className="flex-1 truncate">Buscar en dashboard...</span>
          <kbd className="px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-[10px] font-mono">
            ⌘ K
          </kbd>
        </div>

        {/* Botón de Modo Oscuro / Claro (en todas las secciones) */}
        <button
          onClick={toggleModo}
          className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center transition cursor-pointer shadow-xs"
          title={`Cambiar a modo ${modo === 'oscuro' ? 'claro' : 'oscuro'}`}
        >
          {modo === 'oscuro' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-neutral-700" />
          )}
        </button>

        {/* Selector de Tema */}
        <div className="relative">
          <button
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5 text-neutral-400" />
            <span className="hidden sm:inline">{currentThemeLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400 ml-0.5" />
          </button>

          {themeDropdownOpen && (
            <div className="absolute right-0 mt-1 w-44 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl p-1 z-50">
              <div className="px-2 py-1 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                Tema de Color
              </div>
              <div className="max-h-60 overflow-y-auto space-y-0.5">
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
                        ? 'bg-blue-600 text-white font-medium'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    )}
                  >
                    <span>{t.label}</span>
                    {theme === t.id && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
