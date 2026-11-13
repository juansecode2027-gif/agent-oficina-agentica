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
  Layers,
  Sparkles,
  Building2,
} from 'lucide-react';
import { useDashboardStore, VisualModel, ThemeName } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

export const AppHeader: React.FC = () => {
  const {
    activeRoute,
    visualModel,
    setVisualModel,
    theme,
    setTheme,
    isDark,
    toggleDarkMode,
    sidebarOpen,
    toggleSidebar,
    setSearchOpen,
  } = useDashboardStore();

  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);

  // Compute breadcrumb trail
  const formatBreadcrumb = (route: string) => {
    if (route.startsWith('forms/')) {
      const sub = route.split('/')[1];
      const subName = sub.charAt(0).toUpperCase() + sub.slice(1);
      return `Forms / ${subName}`;
    }
    return route.charAt(0).toUpperCase() + route.slice(1);
  };

  const themeList: { id: ThemeName; label: string }[] = [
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
    <header
      className={cn(
        'h-14 border-b flex items-center justify-between px-4 sticky top-0 z-20 backdrop-blur-md transition-colors',
        visualModel === 'model-c'
          ? 'mx-3 mt-3 rounded-2xl bg-neutral-950/70 border-neutral-800/80 shadow-md'
          : 'bg-neutral-950/90 border-neutral-800/80'
      )}
    >
      {/* Left: Sidebar toggle, Return to 3D Office, & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/60 transition cursor-pointer"
          title="Toggle Sidebar"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <a
          href="http://localhost:5173/?concept=oficina-ai"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-medium transition cursor-pointer shadow-xs"
          title="Regresar a la Oficina 3D interactiva"
        >
          <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>← Volver a la Oficina 3D</span>
        </a>

        <div className="hidden md:flex items-center gap-2 text-xs font-normal">
          <span className="text-neutral-400">Dashboard</span>
          <span className="text-neutral-600">/</span>
          <span className="text-neutral-100 font-medium">
            {formatBreadcrumb(activeRoute)}
          </span>
        </div>
      </div>

      {/* Center: Three Models Selector Pill */}
      <div className="hidden lg:flex items-center p-0.5 rounded-lg bg-neutral-900 border border-neutral-800/80 text-xs">
        <button
          onClick={() => setVisualModel('model-a')}
          className={cn(
            'px-2.5 py-1 rounded-md transition font-medium cursor-pointer',
            visualModel === 'model-a'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-neutral-400 hover:text-neutral-200'
          )}
          title="Modelo A: Réplica Canónica de Astro Vista (Screenshot exacto)"
        >
          Modelo A · Canónico
        </button>
        <button
          onClick={() => setVisualModel('model-b')}
          className={cn(
            'px-2.5 py-1 rounded-md transition font-medium cursor-pointer',
            visualModel === 'model-b'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-neutral-400 hover:text-neutral-200'
          )}
          title="Modelo B: Compact Ops (Alta densidad, barra 220px, badges técnicos)"
        >
          Modelo B · Compact Ops
        </button>
        <button
          onClick={() => setVisualModel('model-c')}
          className={cn(
            'px-2.5 py-1 rounded-md transition font-medium cursor-pointer',
            visualModel === 'model-c'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-neutral-400 hover:text-neutral-200'
          )}
          title="Modelo C: Floating Slate (Paneles flotantes, elevación suave)"
        >
          Modelo C · Flotante
        </button>
      </div>

      {/* Right controls matching screenshot */}
      <div className="flex items-center gap-2">
        {/* GitHub icon */}
        <button
          onClick={() =>
            window.open(
              'https://github.com/Kiranism/next-shadcn-dashboard-starter',
              '_blank'
            )
          }
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/60 transition cursor-pointer"
          title="GitHub Repository"
        >
          <Github className="w-4 h-4" />
        </button>

        {/* Search input with ⌘ K */}
        <div
          onClick={() => setSearchOpen(true)}
          className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800/80 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700 transition cursor-pointer text-xs w-44"
        >
          <Search className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
          <span className="flex-1 truncate">Search...</span>
          <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-[10px] text-neutral-400 font-mono">
            ⌘ K
          </kbd>
        </div>

        {/* Theme mode toggle: blue square button in screenshot */}
        <button
          onClick={toggleDarkMode}
          className="w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition shadow-sm shadow-blue-500/20 cursor-pointer"
          title="Toggle Light / Dark mode"
        >
          {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Theme Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 hover:bg-neutral-800 transition cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5 text-neutral-400" />
            <span>{currentThemeLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-500 ml-0.5" />
          </button>

          {themeDropdownOpen && (
            <div className="absolute right-0 mt-1 w-44 rounded-xl bg-neutral-900 border border-neutral-800 shadow-xl p-1 z-50">
              <div className="px-2 py-1 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                Select Theme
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
                        : 'text-neutral-300 hover:bg-neutral-800'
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

        {/* Font / TT button */}
        <button
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 transition cursor-pointer"
          title="Font settings"
        >
          <Type className="w-4 h-4" />
        </button>

        {/* Notification bell with red badge 3 */}
        <button
          className="relative p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 transition cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center border border-neutral-950">
            3
          </span>
        </button>
      </div>
    </header>
  );
};

