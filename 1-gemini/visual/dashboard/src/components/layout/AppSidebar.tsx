import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Repeat,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  Coins,
  ChevronDown,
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
import { fetchSectionData } from '../../lib/DashboardDataSource';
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
    setSidebarOpen,
    departamento: activeDept,
    setDepartamento,
    modo,
  } = useDashboardStore();

  const [agentesExpanded, setAgentesExpanded] = useState(true);
  const [ejemplosExpanded, setEjemplosExpanded] = useState(false);
  const [alcanceDropdownOpen, setAlcanceDropdownOpen] = useState(false);

  // Departamentos leídos dinámicamente de bloques.departamentos con fallback exacto del contrato A59
  const [deptList, setDeptList] = useState<{ id: string; nombre: string; agentes_total: number }[]>([
    { id: 'ai-engineering', nombre: 'AI Engineering', agentes_total: 12 },
    { id: 'frontend-ux', nombre: 'Frontend y UX', agentes_total: 7 },
    { id: 'backend-apis', nombre: 'Backend y APIs', agentes_total: 8 },
    { id: 'datos-sql', nombre: 'Datos y SQL', agentes_total: 5 },
    { id: 'marketing-digital', nombre: 'Marketing digital', agentes_total: 13 },
    { id: 'recepcion-triaje', nombre: 'Recepción y triaje', agentes_total: 4 },
  ]);

  useEffect(() => {
    let isMounted = true;
    fetchSectionData(alcance, 'agentes', repo).then((res) => {
      if (!isMounted || !res?.bloques?.departamentos) return;
      const validDepts = (res.bloques.departamentos as any[])
        .filter((d) => d.estado !== 'sin-agentes' && d.agentes_total > 0)
        .map((d) => ({
          id: d.id,
          nombre: d.nombre,
          agentes_total: d.agentes_total,
        }));
      if (validDepts.length > 0) {
        setDeptList(validDepts);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [alcance, repo]);

  const totalAgentes = deptList.reduce((acc, d) => acc + (d.agentes_total || 0), 0);
  const totalDepts = deptList.length;

  const repos = alcancesMeta?.alcances?.find((a) => a.tipo === 'proyectos')?.repos || [];

  const navItemClass = (isActive: boolean) =>
    cn(
      'w-full h-8 flex items-center gap-2 px-2 rounded-md text-sm font-normal transition-colors select-none cursor-pointer text-left focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
      isActive
        ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      !sidebarOpen && 'justify-center px-0'
    );

  return (
    <>
      {/* Backdrop en móvil cuando el cajón está abierto */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'flex flex-col transition-all duration-200 motion-reduce:transition-none select-none shrink-0 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 font-sans z-40',
          // En escritorio: 16rem (256px) abierto, 3rem (48px) plegado
          'hidden md:flex',
          sidebarOpen ? 'w-64' : 'w-12',
          // En móvil: cuando está abierto se proyecta como cajón flotante
          sidebarOpen && 'flex fixed inset-y-0 left-0 w-64 shadow-2xl'
        )}
      >
      {/* 1. Selector de Alcance (Botón alto de 48 px, cuadrado naranja de 32 px) */}
      <div className="p-2 border-b border-sidebar-border relative">
        <button
          onClick={() => setAlcanceDropdownOpen(!alcanceDropdownOpen)}
          className={cn(
            'w-full h-12 flex items-center gap-2 px-2 rounded-md transition-colors cursor-pointer text-left focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            !sidebarOpen && 'justify-center px-0'
          )}
          title={sidebarOpen ? undefined : (alcance === 'oficina-ai' ? 'Oficina AI' : 'Proyectos')}
          aria-expanded={alcanceDropdownOpen}
          aria-label="Selector de alcance"
        >
          {/* Cuadrado naranja de 32 px con esquinas de 8 px e ícono en blanco */}
          <div className="w-8 h-8 rounded-lg bg-action text-white flex items-center justify-center shrink-0 shadow-xs">
            {alcance === 'oficina-ai' ? (
              <Building2 className="w-4 h-4 text-white" />
            ) : (
              <FolderGit2 className="w-4 h-4 text-white" />
            )}
          </div>

          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-sidebar-foreground truncate leading-none">
                {alcance === 'oficina-ai' ? 'Oficina AI' : 'Proyectos'}
              </div>
              <div className="text-xs text-sidebar-foreground/70 truncate leading-none mt-1">
                {alcance === 'oficina-ai'
                  ? `${totalAgentes} agentes · ${totalDepts} departamentos`
                  : repo === 'todos'
                  ? 'Todos los repositorios'
                  : repo}
              </div>
            </div>
          )}

          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-sidebar-foreground/70 shrink-0 ml-auto" />
          )}
        </button>

        {/* Dropdown de Alcances */}
        {alcanceDropdownOpen && sidebarOpen && (
          <div className="absolute top-full left-2 right-2 mt-1 p-1 bg-sidebar rounded-md border border-sidebar-border shadow-lg z-50 space-y-1 animate-in fade-in zoom-in-95 duration-100">
            <div className="text-xs font-medium text-sidebar-foreground/70 px-2 py-1">
              Alcances
            </div>

            <div className="space-y-0.5">
              <button
                onClick={() => {
                  setAlcance('oficina-ai');
                  setAlcanceDropdownOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer text-left',
                  alcance === 'oficina-ai'
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                )}
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-action" />
                  <div>
                    <div className="leading-tight font-semibold">Oficina AI</div>
                    <div className="text-xs text-sidebar-foreground/70">
                      {totalAgentes} agentes · {totalDepts} depts
                    </div>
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
                  'w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer text-left',
                  alcance === 'proyectos' && repo === 'todos'
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                )}
              >
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-chart-1" />
                  <div>
                    <div className="leading-tight font-semibold">Proyectos</div>
                    <div className="text-xs text-sidebar-foreground/70">Todos los repositorios</div>
                  </div>
                </div>
                {alcance === 'proyectos' && repo === 'todos' && (
                  <Check className="w-3.5 h-3.5 text-action" />
                )}
              </button>
            </div>

            {repos.length > 0 && (
              <div className="pt-1 border-t border-sidebar-border space-y-0.5 max-h-36 overflow-y-auto">
                <div className="text-xs font-medium text-sidebar-foreground/70 px-2 py-1">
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
                      'w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer text-left',
                      alcance === 'proyectos' && repo === r.id
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent'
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
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {/* Grupo Oficina */}
        <div>
          {sidebarOpen && (
            <div className="h-8 flex items-center px-2 text-xs font-medium text-sidebar-foreground/70 select-none">
              Oficina
            </div>
          )}

          <nav className="space-y-0.5">
            {/* Inicio */}
            <button
              onClick={() => setActiveRoute('inicio')}
              className={navItemClass(activeRoute === 'inicio')}
              title="Inicio"
              aria-current={activeRoute === 'inicio' ? 'page' : undefined}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
              {sidebarOpen && <span>Inicio</span>}
              {/* Aviso discreto: 3 decisiones con punto naranja de 6 px */}
              {sidebarOpen && (
                <span className="inline-flex items-center gap-1.5 ml-auto text-xs text-sidebar-foreground/70 tabular-nums shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-action shrink-0" />
                  3
                </span>
              )}
            </button>

            {/* 1 · Agentes (desplegable) */}
            <div>
              <div
                className={cn(
                  navItemClass(activeRoute === 'agentes' && activeDept === null),
                  'justify-between'
                )}
                onClick={() => {
                  setActiveRoute('agentes');
                  setDepartamento(null);
                }}
                title="1 · Agentes"
                aria-current={activeRoute === 'agentes' && activeDept === null ? 'page' : undefined}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Users className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                  {sidebarOpen && <span className="truncate">1 · Agentes</span>}
                </div>

                {sidebarOpen && (
                  <div className="flex items-center gap-1.5 ml-auto shrink-0">
                    {/* Conteo discreto: texto gris de 12 px tabular sin pastilla */}
                    <span className="text-xs text-sidebar-foreground/70 tabular-nums">
                      {totalAgentes}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAgentesExpanded(!agentesExpanded);
                      }}
                      className="p-0.5 hover:text-sidebar-accent-foreground rounded transition-colors"
                      aria-label={agentesExpanded ? 'Plegar departamentos' : 'Desplegar departamentos'}
                      aria-expanded={agentesExpanded}
                    >
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 text-sidebar-foreground/70 transition-transform duration-200 motion-reduce:transition-none',
                          !agentesExpanded && '-rotate-90'
                        )}
                      />
                    </button>
                  </div>
                )}
              </div>

              {/* Subdepartamentos desplegables con línea guía vertical */}
              {sidebarOpen && agentesExpanded && (
                <div className="ml-3.5 pl-2.5 border-l border-sidebar-border space-y-0.5 my-0.5">
                  {deptList.map((dept) => {
                    const isDeptActive =
                      activeRoute === 'agentes' && activeDept === dept.id;
                    const dotColor = getDepartmentDotColor(dept.id, modo);

                    return (
                      <button
                        key={dept.id}
                        onClick={() => {
                          setActiveRoute('agentes');
                          setDepartamento(dept.id);
                        }}
                        className={cn(
                          'w-full h-7 flex items-center px-2 rounded-md text-sm font-normal transition-colors cursor-pointer text-left focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
                          isDeptActive
                            ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                        )}
                        aria-current={isDeptActive ? 'page' : undefined}
                      >
                        {/* Punto de color de 8 px antes del nombre */}
                        <span
                          className="w-2 h-2 rounded-full shrink-0 mr-2"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span className="truncate flex-1">{dept.nombre}</span>
                        {/* Conteo: texto gris de 12 px tabular sin pastilla */}
                        <span className="text-xs text-sidebar-foreground/70 tabular-nums shrink-0 ml-2">
                          {dept.agentes_total}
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
              aria-current={activeRoute === 'loops' ? 'page' : undefined}
            >
              <Repeat className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
              {sidebarOpen && <span>2 · Loops</span>}
            </button>

            {/* 3 · Arnés */}
            <button
              onClick={() => setActiveRoute('arnes')}
              className={navItemClass(activeRoute === 'arnes')}
              title="3 · Arnés"
              aria-current={activeRoute === 'arnes' ? 'page' : undefined}
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
              {sidebarOpen && <span>3 · Arnés</span>}
              {/* Aviso discreto: 81% con punto ámbar de 6 px */}
              {sidebarOpen && (
                <span className="inline-flex items-center gap-1.5 ml-auto text-xs text-sidebar-foreground/70 tabular-nums shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-state-alerta shrink-0" />
                  81%
                </span>
              )}
            </button>

            {/* 4 · LLM / LLMOps */}
            <button
              onClick={() => setActiveRoute('llmops')}
              className={navItemClass(activeRoute === 'llmops')}
              title="4 · LLM / LLMOps"
              aria-current={activeRoute === 'llmops' ? 'page' : undefined}
            >
              <Cpu className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
              {sidebarOpen && <span>4 · LLM / LLMOps</span>}
            </button>

            {/* 5 · Evals */}
            <button
              onClick={() => setActiveRoute('evals')}
              className={navItemClass(activeRoute === 'evals')}
              title="5 · Evals"
              aria-current={activeRoute === 'evals' ? 'page' : undefined}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
              {sidebarOpen && <span>5 · Evals</span>}
            </button>

            {/* 6 · Costos */}
            <button
              onClick={() => setActiveRoute('costos')}
              className={navItemClass(activeRoute === 'costos')}
              title="6 · Costos"
              aria-current={activeRoute === 'costos' ? 'page' : undefined}
            >
              <Coins className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
              {sidebarOpen && <span>6 · Costos</span>}
            </button>
          </nav>
        </div>

        {/* Grupo Ejemplos de la plantilla (plegado por defecto) */}
        <div className="pt-2 border-t border-sidebar-border">
          {sidebarOpen ? (
            <button
              onClick={() => setEjemplosExpanded(!ejemplosExpanded)}
              className="w-full h-8 flex items-center justify-between px-2 text-xs font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors cursor-pointer rounded-md focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring"
              aria-expanded={ejemplosExpanded}
            >
              <span>Ejemplos de la plantilla</span>
              <ChevronDown
                className={cn(
                  'w-4 h-4 text-sidebar-foreground/70 transition-transform duration-200 motion-reduce:transition-none',
                  !ejemplosExpanded && '-rotate-90'
                )}
              />
            </button>
          ) : (
            <div className="h-4" />
          )}

          {ejemplosExpanded && (
            <nav className="space-y-0.5 mt-0.5">
              <button
                onClick={() => setActiveRoute('workspaces')}
                className={navItemClass(activeRoute === 'workspaces')}
                title="Workspaces"
              >
                <FolderKanban className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Workspaces</span>}
              </button>

              <button
                onClick={() => setActiveRoute('product')}
                className={navItemClass(activeRoute === 'product')}
                title="Product"
              >
                <Box className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Product</span>}
              </button>

              <button
                onClick={() => setActiveRoute('users')}
                className={navItemClass(activeRoute === 'users')}
                title="Users"
              >
                <Users className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Users</span>}
              </button>

              <button
                onClick={() => setActiveRoute('kanban')}
                className={navItemClass(activeRoute === 'kanban')}
                title="Kanban"
              >
                <Kanban className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Kanban</span>}
              </button>

              <button
                onClick={() => setActiveRoute('chat')}
                className={navItemClass(activeRoute === 'chat')}
                title="Chat"
              >
                <MessageSquare className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Chat</span>}
              </button>

              <button
                onClick={() => setActiveRoute('ai-chat')}
                className={navItemClass(activeRoute === 'ai-chat')}
                title="AI Chat"
              >
                <Sparkles className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>AI Chat</span>}
              </button>

              <button
                onClick={() => setActiveRoute('forms/basic')}
                className={navItemClass(activeRoute.startsWith('forms'))}
                title="Forms"
              >
                <ClipboardList className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Forms</span>}
              </button>

              <button
                onClick={() => setActiveRoute('react-query')}
                className={navItemClass(activeRoute === 'react-query')}
                title="React Query"
              >
                <CodeXml className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>React Query</span>}
              </button>

              <button
                onClick={() => setActiveRoute('icons')}
                className={navItemClass(activeRoute === 'icons')}
                title="Icons"
              >
                <Shapes className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Icons</span>}
              </button>

              <button
                onClick={() => setActiveRoute('pro')}
                className={navItemClass(activeRoute === 'pro')}
                title="Pro"
              >
                <Crown className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Pro</span>}
              </button>
            </nav>
          )}
        </div>
      </div>

      {/* 3. Menú de Usuario abajo (Avatar redondo de 32 px, tipografía idéntica sans) */}
      <div className="p-2 border-t border-sidebar-border mt-auto">
        <div
          className={cn(
            'w-full h-12 flex items-center gap-2 px-2 rounded-md hover:bg-sidebar-accent transition-colors cursor-pointer select-none',
            !sidebarOpen && 'justify-center px-0'
          )}
          title={sidebarOpen ? undefined : 'Usuario de ejemplo'}
        >
          {/* Avatar redondo de 32 px */}
          <div className="w-8 h-8 rounded-full bg-sidebar-accent text-sidebar-accent-foreground flex items-center justify-center font-semibold text-xs border border-sidebar-border shrink-0">
            UE
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-sidebar-foreground truncate leading-none">
                Usuario de ejemplo
              </div>
              <div className="text-xs text-sidebar-foreground/70 truncate leading-none mt-1">
                usuario@ejemplo.com
              </div>
            </div>
          )}
          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-sidebar-foreground/70 shrink-0 ml-auto" />
          )}
        </div>
      </div>
    </aside>
  </>
);
};
