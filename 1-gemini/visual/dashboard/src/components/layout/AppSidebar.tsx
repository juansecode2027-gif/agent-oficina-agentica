import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Repeat,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  Coins,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Building2,
  FolderGit2,
  Check,
  FolderKanban,
  Box,
  Kanban,
  MessageSquare,
  Sparkles,
  ClipboardList,
  CodeXml,
  Shapes,
  Crown,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';
import { getDepartmentDotColor } from '../../lib/accents';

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
    departamento: activeDept,
    setDepartamento,
    modo,
  } = useDashboardStore();

  const [agentesExpanded, setAgentesExpanded] = useState(true);
  const [ejemplosExpanded, setEjemplosExpanded] = useState(false);
  const [alcanceDropdownOpen, setAlcanceDropdownOpen] = useState(false);

  const sidebarWidth = !sidebarOpen ? 'w-16' : 'w-64';

  const departamentos = [
    { id: 'ai-engineering', nombre: 'AI Engineering', count: 12 },
    { id: 'frontend-ux', nombre: 'Frontend y UX', count: 7 },
    { id: 'backend-apis', nombre: 'Backend y APIs', count: 9 },
    { id: 'datos-sql', nombre: 'Datos y SQL', count: 8 },
    { id: 'marketing-digital', nombre: 'Marketing digital', count: 7 },
    { id: 'recepcion-triaje', nombre: 'Recepción y triaje', count: 6 },
  ];

  const repos = alcancesMeta?.alcances?.find((a) => a.tipo === 'proyectos')?.repos || [];

  const navItemClass = (isActive: boolean) =>
    cn(
      'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all select-none cursor-pointer text-left',
      isActive
        ? 'bg-blue-600/10 dark:bg-blue-950/40 text-text font-medium'
        : 'text-text-muted hover:text-text hover:bg-surface-2'
    );

  return (
    <aside
      className={cn(
        'flex flex-col transition-all duration-200 select-none z-30 shrink-0 bg-surface border-r border-border min-h-screen sticky top-0 h-screen',
        sidebarWidth
      )}
    >
      {/* 1. Selector de Alcance (Estilo Organization Switcher de la plantilla) */}
      <div className="p-3 border-b border-border relative">
        <div
          onClick={() => setAlcanceDropdownOpen(!alcanceDropdownOpen)}
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl bg-surface-2/60 hover:bg-surface-2 transition cursor-pointer border border-border',
            !sidebarOpen && 'justify-center p-1'
          )}
          title="Cambiar alcance o proyecto"
        >
          {/* Cuadrado de acción naranja */}
          <div className="w-8 h-8 rounded-lg bg-action text-action-t flex items-center justify-center shrink-0 shadow-xs font-bold text-sm">
            {alcance === 'oficina-ai' ? (
              <Building2 className="w-4 h-4" />
            ) : (
              <FolderGit2 className="w-4 h-4" />
            )}
          </div>

          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-text truncate">
                {alcance === 'oficina-ai' ? 'Oficina AI' : 'Proyectos'}
              </div>
              <div className="text-[11px] text-text-muted truncate">
                {alcance === 'oficina-ai'
                  ? '49 agentes · 6 departamentos'
                  : repo === 'todos'
                  ? 'Todos los repositorios'
                  : repo}
              </div>
            </div>
          )}

          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-text-faint shrink-0" />
          )}
        </div>

        {/* Dropdown de Alcances */}
        {alcanceDropdownOpen && sidebarOpen && (
          <div className="absolute top-full left-3 right-3 mt-1.5 p-2 bg-surface rounded-xl border border-border shadow-2xl z-50 space-y-2 animate-in fade-in zoom-in-95 duration-100">
            <div className="text-[10px] uppercase font-bold text-text-faint px-2 tracking-wider">
              Alcances Disponibles
            </div>

            <div className="space-y-1">
              <button
                onClick={() => {
                  setAlcance('oficina-ai');
                  setAlcanceDropdownOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between p-2 rounded-lg text-xs transition cursor-pointer text-left',
                  alcance === 'oficina-ai'
                    ? 'bg-action/10 text-action font-semibold'
                    : 'text-text hover:bg-surface-2'
                )}
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-action" />
                  <div>
                    <div className="leading-tight font-bold">Oficina AI</div>
                    <div className="text-[10px] text-text-muted">49 agentes · 6 depts</div>
                  </div>
                </div>
                {alcance === 'oficina-ai' && <Check className="w-3.5 h-3.5 text-action" />}
              </button>

              <button
                onClick={() => {
                  setAlcance('proyectos');
                  setRepo('todos');
                  setAlcanceDropdownOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between p-2 rounded-lg text-xs transition cursor-pointer text-left',
                  alcance === 'proyectos' && repo === 'todos'
                    ? 'bg-action/10 text-action font-semibold'
                    : 'text-text hover:bg-surface-2'
                )}
              >
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-chart-1" />
                  <div>
                    <div className="leading-tight font-bold">Proyectos</div>
                    <div className="text-[10px] text-text-muted">Todos los repositorios</div>
                  </div>
                </div>
                {alcance === 'proyectos' && repo === 'todos' && (
                  <Check className="w-3.5 h-3.5 text-action" />
                )}
              </button>
            </div>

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
                        ? 'bg-action/10 text-action font-semibold'
                        : 'text-text hover:bg-surface-2'
                    )}
                  >
                    <span className="truncate">{r.nombre}</span>
                    {alcance === 'proyectos' && repo === r.id && (
                      <Check className="w-3.5 h-3.5 text-action shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Navegación Principal */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* GRUPO: OFICINA (Las 7 secciones del contrato) */}
        <div>
          {sidebarOpen && (
            <div className="px-3 mb-2 font-semibold text-text-faint uppercase tracking-wider text-xs font-mono">
              Oficina
            </div>
          )}
          <nav className="space-y-1">
            {/* Inicio */}
            <button
              onClick={() => setActiveRoute('inicio')}
              className={navItemClass(activeRoute === 'inicio')}
              title="Inicio"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0 text-text-muted" />
              {sidebarOpen && (
                <div className="flex items-center justify-between flex-1">
                  <span>Inicio</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-action text-action-t">
                    3
                  </span>
                </div>
              )}
            </button>

            {/* 1 · Agentes (Desplegable como Forms) */}
            <div>
              <div
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all cursor-pointer',
                  activeRoute === 'agentes' && !activeDept
                    ? 'bg-blue-600/10 dark:bg-blue-950/40 text-text font-medium'
                    : 'text-text-muted hover:text-text hover:bg-surface-2'
                )}
                onClick={() => {
                  setActiveRoute('agentes');
                  setDepartamento(null);
                }}
                title="1 · Agentes"
              >
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 shrink-0 text-text-muted" />
                  {sidebarOpen && <span>1 · Agentes</span>}
                </div>
                {sidebarOpen && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-text-faint">49</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAgentesExpanded(!agentesExpanded);
                      }}
                      className="p-0.5 hover:bg-surface rounded"
                    >
                      {agentesExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-text-muted" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-text-muted" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Sub-departamentos con línea guía vertical */}
              {sidebarOpen && agentesExpanded && (
                <div className="ml-7 mt-1 pl-2 border-l border-border space-y-1">
                  {departamentos.map((dept) => {
                    const isSelected = activeRoute === 'agentes' && activeDept === dept.id;
                    const dotColor = getDepartmentDotColor(dept.id, modo);

                    return (
                      <button
                        key={dept.id}
                        onClick={() => {
                          setActiveRoute('agentes');
                          setDepartamento(dept.id);
                        }}
                        className={cn(
                          'w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs transition cursor-pointer text-left',
                          isSelected
                            ? 'text-text font-semibold bg-surface-2'
                            : 'text-text-muted hover:text-text hover:bg-surface-2/60'
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span className="truncate">{dept.nombre}</span>
                        </div>
                        <span className="text-[10px] text-text-faint font-mono ml-1">
                          {dept.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2 · Loops */}
            <button
              onClick={() => setActiveRoute('loops')}
              className={navItemClass(activeRoute === 'loops')}
              title="2 · Loops"
            >
              <Repeat className="w-4 h-4 shrink-0 text-text-muted" />
              {sidebarOpen && <span>2 · Loops</span>}
            </button>

            {/* 3 · Arnés */}
            <button
              onClick={() => setActiveRoute('arnes')}
              className={navItemClass(activeRoute === 'arnes')}
              title="3 · Arnés"
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-text-muted" />
              {sidebarOpen && (
                <div className="flex items-center justify-between flex-1">
                  <span>3 · Arnés</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-state-alerta text-white font-bold">
                    81%
                  </span>
                </div>
              )}
            </button>

            {/* 4 · LLMOps */}
            <button
              onClick={() => setActiveRoute('llmops')}
              className={navItemClass(activeRoute === 'llmops')}
              title="4 · LLM / LLMOps"
            >
              <Cpu className="w-4 h-4 shrink-0 text-text-muted" />
              {sidebarOpen && <span>4 · LLM / LLMOps</span>}
            </button>

            {/* 5 · Evals */}
            <button
              onClick={() => setActiveRoute('evals')}
              className={navItemClass(activeRoute === 'evals')}
              title="5 · Evals"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-text-muted" />
              {sidebarOpen && <span>5 · Evals</span>}
            </button>

            {/* 6 · Costos */}
            <button
              onClick={() => setActiveRoute('costos')}
              className={navItemClass(activeRoute === 'costos')}
              title="6 · Costos"
            >
              <Coins className="w-4 h-4 shrink-0 text-text-muted" />
              {sidebarOpen && <span>6 · Costos</span>}
            </button>
          </nav>
        </div>

        {/* GRUPO: EJEMPLOS DE LA PLANTILLA (Plegado por defecto) */}
        <div>
          <button
            onClick={() => setEjemplosExpanded(!ejemplosExpanded)}
            className="w-full flex items-center justify-between px-3 mb-2 font-semibold text-text-faint uppercase tracking-wider text-xs font-mono cursor-pointer"
          >
            {sidebarOpen && <span>Ejemplos de la plantilla</span>}
            {sidebarOpen && (
              <div>
                {ejemplosExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-text-faint" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-text-faint" />
                )}
              </div>
            )}
          </button>

          {ejemplosExpanded && (
            <nav className="space-y-1">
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

              <button
                onClick={() => setActiveRoute('forms/basic')}
                className={navItemClass(activeRoute.startsWith('forms'))}
                title="Forms"
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                {sidebarOpen && <span>Forms</span>}
              </button>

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
                {sidebarOpen && <span>Pro</span>}
              </button>
            </nav>
          )}
        </div>
      </div>

      {/* 3. Menú de Usuario abajo (Usuario de ejemplo, nunca datos reales) */}
      <div className="p-3 border-t border-border">
        <div
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl hover:bg-surface-2 transition cursor-pointer',
            !sidebarOpen && 'justify-center p-1'
          )}
        >
          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-border bg-action/15 text-action flex items-center justify-center text-xs font-bold shadow-2xs">
            <span className="text-[10px] font-mono">UE</span>
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-text truncate">
                Usuario de ejemplo
              </div>
              <div className="text-[10px] text-text-muted truncate font-mono">
                usuario@ejemplo.com
              </div>
            </div>
          )}
          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-text-faint shrink-0" />
          )}
        </div>
      </div>
    </aside>
  );
};
