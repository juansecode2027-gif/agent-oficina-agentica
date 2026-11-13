import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Box,
  Users,
  Kanban,
  MessageSquare,
  Sparkles,
  ClipboardList,
  CodeXml,
  Shapes,
  Crown,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Building2,
  FolderGit2,
  Check,
} from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

export const AppSidebar: React.FC = () => {
  const {
    activeRoute,
    setActiveRoute,
    alcance,
    setAlcance,
    repo,
    setRepo,
    alcancesMeta,
    sidebarOpen,
  } = useDashboardStore();

  const [formsOpen, setFormsOpen] = useState(true);
  const [alcanceDropdownOpen, setAlcanceDropdownOpen] = useState(false);

  const sidebarWidth = !sidebarOpen ? 'w-16' : 'w-64';

  const isDashboardActive = activeRoute === 'inicio' || activeRoute === 'overview';

  const navItemClass = (isActive: boolean) =>
    cn(
      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 select-none cursor-pointer',
      isActive
        ? 'bg-blue-600 text-white font-medium shadow-xs shadow-blue-500/20'
        : 'text-text-muted hover:text-text hover:bg-surface-2'
    );

  const repos = alcancesMeta?.alcances?.find((a) => a.tipo === 'proyectos')?.repos || [];

  return (
    <aside
      className={cn(
        'flex flex-col transition-all duration-200 select-none z-30 shrink-0 bg-surface border-r border-border min-h-screen sticky top-0 h-screen',
        sidebarWidth
      )}
    >
      {/* Selector de Alcance (Arriba, estilo caja shadcn con flechas arriba/abajo) */}
      <div className="p-3 border-b border-border relative">
        <div
          onClick={() => setAlcanceDropdownOpen(!alcanceDropdownOpen)}
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl bg-surface-2/80 hover:bg-surface-2 transition cursor-pointer border border-border',
            !sidebarOpen && 'justify-center p-1'
          )}
          title="Cambiar alcance o repositorio"
        >
          <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center shrink-0 shadow-xs shadow-orange-600/30">
            {alcance === 'oficina-ai' ? (
              <Building2 className="w-4 h-4 text-white" />
            ) : (
              <FolderGit2 className="w-4 h-4 text-white" />
            )}
          </div>

          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-text truncate">
                {alcance === 'oficina-ai' ? 'Oficina AI' : 'Proyectos'}
              </div>
              <div className="text-[11px] text-text-muted truncate">
                {alcance === 'oficina-ai'
                  ? 'AI Engineering'
                  : repo === 'todos'
                  ? 'Todos los repos'
                  : repo}
              </div>
            </div>
          )}

          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-text-muted shrink-0" />
          )}
        </div>

        {/* Dropdown de Selección de Alcance */}
        {alcanceDropdownOpen && sidebarOpen && (
          <div className="absolute top-full left-3 right-3 mt-1.5 p-2 bg-surface rounded-xl border border-border shadow-2xl z-50 space-y-2 animate-in fade-in zoom-in-95 duration-100">
            <div className="text-[10px] uppercase font-bold text-text-faint px-2 tracking-wider">
              Alcances Disponibles
            </div>

            <div className="space-y-1">
              {/* Opción 1: Oficina AI */}
              <button
                onClick={() => {
                  setAlcance('oficina-ai');
                  setAlcanceDropdownOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between p-2 rounded-lg text-xs transition cursor-pointer text-left',
                  alcance === 'oficina-ai'
                    ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-text hover:bg-surface-2'
                )}
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-orange-500" />
                  <div>
                    <div className="leading-tight">Oficina AI</div>
                    <div className="text-[10px] text-text-muted">AI Engineering</div>
                  </div>
                </div>
                {alcance === 'oficina-ai' && <Check className="w-3.5 h-3.5 text-blue-500" />}
              </button>

              {/* Opción 2: Proyectos (Todos) */}
              <button
                onClick={() => {
                  setAlcance('proyectos');
                  setRepo('todos');
                  setAlcanceDropdownOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between p-2 rounded-lg text-xs transition cursor-pointer text-left',
                  alcance === 'proyectos' && repo === 'todos'
                    ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-text hover:bg-surface-2'
                )}
              >
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-3.5 h-3.5 text-cyan-500" />
                  <div>
                    <div className="leading-tight">Proyectos</div>
                    <div className="text-[10px] text-text-muted">Todos los repositorios</div>
                  </div>
                </div>
                {alcance === 'proyectos' && repo === 'todos' && (
                  <Check className="w-3.5 h-3.5 text-blue-500" />
                )}
              </button>
            </div>

            {/* Repositorios individuales si existen */}
            {repos.length > 0 && (
              <div className="pt-2 border-t border-border space-y-1 max-h-36 overflow-y-auto">
                <div className="text-[10px] uppercase font-bold text-text-faint px-2 tracking-wider">
                  Repositorios
                </div>
                {repos.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setAlcance('proyectos');
                      setRepo(r.id);
                      setAlcanceDropdownOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition cursor-pointer text-left',
                      alcance === 'proyectos' && repo === r.id
                        ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 font-semibold'
                        : 'text-text hover:bg-surface-2'
                    )}
                  >
                    <span className="truncate">{r.nombre}</span>
                    {alcance === 'proyectos' && repo === r.id && (
                      <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navegación Shadcn Original */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Grupo 1: Overview */}
        <div>
          {sidebarOpen && (
            <div className="px-3 mb-2 font-semibold text-text-faint uppercase tracking-wider text-xs">
              Overview
            </div>
          )}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveRoute('inicio')}
              className={navItemClass(isDashboardActive)}
              title="Dashboard"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Dashboard</span>}
            </button>

            <button
              onClick={() => setActiveRoute('workspaces')}
              className={navItemClass(activeRoute === 'workspaces')}
              title="Workspaces"
            >
              <FolderKanban className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Workspaces</span>}
            </button>

            <button
              onClick={() => setActiveRoute('product')}
              className={navItemClass(activeRoute === 'product')}
              title="Product"
            >
              <Box className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Product</span>}
            </button>

            <button
              onClick={() => setActiveRoute('users')}
              className={navItemClass(activeRoute === 'users')}
              title="Users"
            >
              <Users className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Users</span>}
            </button>

            <button
              onClick={() => setActiveRoute('kanban')}
              className={navItemClass(activeRoute === 'kanban')}
              title="Kanban"
            >
              <Kanban className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Kanban</span>}
            </button>

            <button
              onClick={() => setActiveRoute('chat')}
              className={navItemClass(activeRoute === 'chat')}
              title="Chat"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Chat</span>}
            </button>

            <button
              onClick={() => setActiveRoute('ai-chat')}
              className={navItemClass(activeRoute === 'ai-chat')}
              title="AI Chat"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>AI Chat</span>}
            </button>
          </nav>
        </div>

        {/* Grupo 2: Elements */}
        <div>
          {sidebarOpen && (
            <div className="px-3 mb-2 font-semibold text-text-faint uppercase tracking-wider text-xs">
              Elements
            </div>
          )}
          <nav className="space-y-1">
            {/* Forms con subpáginas colapsables */}
            <div>
              <button
                onClick={() => setFormsOpen(!formsOpen)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-150 cursor-pointer',
                  activeRoute.startsWith('forms')
                    ? 'text-blue-600 dark:text-blue-400 font-medium'
                    : 'text-text-muted hover:text-text hover:bg-surface-2'
                )}
                title="Forms"
              >
                <div className="flex items-center gap-3">
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  {sidebarOpen && <span>Forms</span>}
                </div>
                {sidebarOpen && (
                  <div>
                    {formsOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-text-muted" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-text-muted" />
                    )}
                  </div>
                )}
              </button>

              {sidebarOpen && formsOpen && (
                <div className="ml-7 mt-1 pl-2 border-l border-border space-y-1">
                  <button
                    onClick={() => setActiveRoute('forms/basic')}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded text-xs transition cursor-pointer block',
                      activeRoute === 'forms/basic'
                        ? 'text-text font-semibold bg-surface-2'
                        : 'text-text-muted hover:text-text'
                    )}
                  >
                    Basic Form
                  </button>
                  <button
                    onClick={() => setActiveRoute('forms/multi-step')}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded text-xs transition cursor-pointer block',
                      activeRoute === 'forms/multi-step'
                        ? 'text-text font-semibold bg-surface-2'
                        : 'text-text-muted hover:text-text'
                    )}
                  >
                    Multi-Step Form
                  </button>
                  <button
                    onClick={() => setActiveRoute('forms/sheet')}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded text-xs transition cursor-pointer block',
                      activeRoute === 'forms/sheet'
                        ? 'text-text font-semibold bg-surface-2'
                        : 'text-text-muted hover:text-text'
                    )}
                  >
                    Sheet & Dialog
                  </button>
                  <button
                    onClick={() => setActiveRoute('forms/advanced')}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded text-xs transition cursor-pointer block',
                      activeRoute === 'forms/advanced'
                        ? 'text-text font-semibold bg-surface-2'
                        : 'text-text-muted hover:text-text'
                    )}
                  >
                    Advanced Patterns
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveRoute('react-query')}
              className={navItemClass(activeRoute === 'react-query')}
              title="React Query"
            >
              <CodeXml className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>React Query</span>}
            </button>

            <button
              onClick={() => setActiveRoute('icons')}
              className={navItemClass(activeRoute === 'icons')}
              title="Icons"
            >
              <Shapes className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Icons</span>}
            </button>

            <button
              onClick={() => setActiveRoute('pro')}
              className={navItemClass(activeRoute === 'pro')}
              title="Pro"
            >
              <Crown className="w-4 h-4 shrink-0" />
              {sidebarOpen && (
                <div className="flex items-center justify-between flex-1">
                  <span>Pro</span>
                  <ChevronRight className="w-3.5 h-3.5 text-text-muted" />
                </div>
              )}
            </button>
          </nav>
        </div>
      </div>

      {/* Menú de usuario abajo (Usuario de ejemplo, nunca datos reales) */}
      <div className="p-3 border-t border-border">
        <div
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl hover:bg-surface-2 transition cursor-pointer',
            !sidebarOpen && 'justify-center p-1'
          )}
        >
          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-border bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs font-bold shadow-2xs">
            <span className="text-[10px]">UE</span>
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-text truncate">
                Usuario de ejemplo
              </div>
              <div className="text-[10px] text-text-muted truncate">
                usuario@ejemplo.com
              </div>
            </div>
          )}
          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-text-muted shrink-0" />
          )}
        </div>
      </div>
    </aside>
  );
};
