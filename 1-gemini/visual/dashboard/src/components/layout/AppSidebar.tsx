import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Bot,
  RotateCcw,
  Shield,
  Zap,
  Award,
  DollarSign,
  ChevronsUpDown,
  Building2,
  FolderGit2,
  Check,
} from 'lucide-react';
import { useDashboardStore, RouteId, AlcanceId } from '../../store/useDashboardStore';
import { ROUTE_ACCENTS } from '../../lib/accents';
import { cn } from '../../lib/utils';

export const AppSidebar: React.FC = () => {
  const {
    activeRoute,
    setActiveRoute,
    alcance,
    setAlcance,
    repo,
    setRepo,
    sidebarOpen,
    alcancesMeta,
    loadAlcances,
  } = useDashboardStore();

  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
  const [repoDropdownOpen, setRepoDropdownOpen] = useState(false);

  useEffect(() => {
    if (!alcancesMeta) {
      loadAlcances();
    }
  }, [alcancesMeta, loadAlcances]);

  const sidebarWidth = !sidebarOpen ? 'w-16' : 'w-64';

  const navRoutes: { id: RouteId; num: number | null; label: string; icon: React.ElementType }[] = [
    { id: 'inicio', num: null, label: 'Inicio', icon: LayoutDashboard },
    { id: 'agentes', num: 1, label: 'Agentes', icon: Bot },
    { id: 'loops', num: 2, label: 'Loops', icon: RotateCcw },
    { id: 'arnes', num: 3, label: 'Arnés', icon: Shield },
    { id: 'llmops', num: 4, label: 'LLM / LLMOps', icon: Zap },
    { id: 'evals', num: 5, label: 'Evals', icon: Award },
    { id: 'costos', num: 6, label: 'Costos', icon: DollarSign },
  ];

  const currentAlcanceMeta = alcancesMeta?.alcances.find((a) => a.id === alcance);
  const reposList = alcancesMeta?.alcances.find((a) => a.id === 'proyectos')?.repos || [];
  const currentRepoName = reposList.find((r) => r.id === repo)?.nombre || 'Todos los repositorios';

  return (
    <aside
      className={cn(
        'flex flex-col transition-all duration-200 select-none z-30 shrink-0 bg-neutral-950 border-r border-neutral-800/80 min-h-screen text-neutral-200',
        sidebarWidth
      )}
    >
      {/* 1. Selector de Alcance (Reemplaza a "Create Organization") */}
      <div className="p-3 border-b border-neutral-800/60 relative">
        <div
          onClick={() => setScopeDropdownOpen(!scopeDropdownOpen)}
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl bg-neutral-900/90 hover:bg-neutral-800/80 transition cursor-pointer border border-neutral-800',
            !sidebarOpen && 'justify-center p-1'
          )}
        >
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 font-bold text-white shadow-md shadow-blue-600/30">
            {alcance === 'oficina-ai' ? (
              <Building2 className="w-4 h-4 text-white" />
            ) : (
              <FolderGit2 className="w-4 h-4 text-white" />
            )}
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-neutral-100 truncate">
                {alcance === 'oficina-ai'
                  ? 'Oficina Artificial Intelligence'
                  : 'Proyectos'}
              </div>
              <div className="text-[10px] text-neutral-400 truncate">
                {alcance === 'oficina-ai'
                  ? 'Piso AI Engineering'
                  : currentRepoName}
              </div>
            </div>
          )}
          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-neutral-400 shrink-0" />
          )}
        </div>

        {/* Dropdown de Alcance */}
        {scopeDropdownOpen && (
          <div className="absolute top-16 left-3 right-3 bg-neutral-900 border border-neutral-800 rounded-xl p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100 text-xs">
            <div className="px-2 py-1 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
              Seleccionar Alcance
            </div>

            <button
              onClick={() => {
                setAlcance('oficina-ai');
                setScopeDropdownOpen(false);
              }}
              className={cn(
                'w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition cursor-pointer',
                alcance === 'oficina-ai'
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'text-neutral-300 hover:bg-neutral-800'
              )}
            >
              <div className="flex items-center gap-2 truncate">
                <Building2 className="w-3.5 h-3.5" />
                <span className="truncate">Oficina Artificial Intelligence</span>
              </div>
              {alcance === 'oficina-ai' && <Check className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => {
                setAlcance('proyectos');
                setScopeDropdownOpen(false);
              }}
              className={cn(
                'w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition cursor-pointer mt-0.5',
                alcance === 'proyectos'
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'text-neutral-300 hover:bg-neutral-800'
              )}
            >
              <div className="flex items-center gap-2 truncate">
                <FolderGit2 className="w-3.5 h-3.5" />
                <span className="truncate">Proyectos (Repositorios)</span>
              </div>
              {alcance === 'proyectos' && <Check className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}

        {/* Segundo Selector: Repositorios (Solo cuando alcance === 'proyectos') */}
        {sidebarOpen && alcance === 'proyectos' && (
          <div className="mt-2 relative">
            <div
              onClick={() => setRepoDropdownOpen(!repoDropdownOpen)}
              className="px-2.5 py-1.5 rounded-lg bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 flex items-center justify-between text-[11px] text-neutral-300 cursor-pointer"
            >
              <span className="truncate">{currentRepoName}</span>
              <ChevronsUpDown className="w-3 h-3 text-neutral-500 shrink-0 ml-1" />
            </div>

            {repoDropdownOpen && (
              <div className="absolute top-8 left-0 right-0 bg-neutral-900 border border-neutral-800 rounded-xl p-1 shadow-2xl z-50 max-h-48 overflow-y-auto">
                {reposList.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setRepo(r.id);
                      setRepoDropdownOpen(false);
                    }}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded-md text-[11px] transition flex items-center justify-between',
                      repo === r.id
                        ? 'bg-blue-600 text-white font-medium'
                        : 'text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
                    )}
                  >
                    <span className="truncate">{r.nombre}</span>
                    {repo === r.id && <Check className="w-3 h-3" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Lista de las 7 Secciones Fijas */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {sidebarOpen && (
          <div className="px-3 mb-2 font-medium text-neutral-500 uppercase tracking-wider text-[11px]">
            Secciones
          </div>
        )}

        <nav className="space-y-1">
          {navRoutes.map((r) => {
            const isActive = activeRoute === r.id;
            const Icon = r.icon;
            const accent = ROUTE_ACCENTS[r.id];

            return (
              <button
                key={r.id}
                onClick={() => setActiveRoute(r.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition select-none cursor-pointer text-left',
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow-xs shadow-blue-500/30'
                    : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/50'
                )}
                title={r.label}
              >
                {r.num !== null ? (
                  <span
                    className={cn(
                      'w-4 h-4 rounded flex items-center justify-center font-mono text-[10px] font-bold shrink-0',
                      isActive ? 'bg-white/20 text-white' : 'text-neutral-400'
                    )}
                  >
                    {r.num}
                  </span>
                ) : (
                  <Icon className="w-4 h-4 shrink-0" />
                )}

                {sidebarOpen && (
                  <span className="truncate flex-1">
                    {r.num !== null ? `${r.num} · ${r.label}` : r.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 3. Pie de Usuario (Privacidad: Juanse sin correo real) */}
      <div className="p-3 border-t border-neutral-800/60">
        <div
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl hover:bg-neutral-900 transition cursor-pointer',
            !sidebarOpen && 'justify-center p-1'
          )}
        >
          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-200">
            J
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-neutral-200 truncate">
                Juanse
              </div>
              <div className="text-[10px] text-neutral-400 truncate">
                Operaciones
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
