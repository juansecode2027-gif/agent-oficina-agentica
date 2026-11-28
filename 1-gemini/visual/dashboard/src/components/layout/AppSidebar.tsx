import React, { useState, useEffect } from 'react';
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
  CircleUser,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Building2,
  FolderGit2,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  GitBranch,
  ArrowLeft,
  Cpu,
  ShieldCheck,
  Bot,
  Repeat,
  Shield,
  Award,
  DollarSign,
  Activity,
  FileText,
  CheckCircle2,
  Database,
  History,
  BellRing,
  TrendingUp,
  Gauge,
  Zap,
  Calculator,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';
import { fetchSectionData } from '../../lib/DashboardDataSource';
import {
  AI_ENG_FASES_ORDEN,
  AI_ENG_FALLBACK_INDICE,
  AI_ENG_VIOLET,
} from '../../lib/aiEngConstants';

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
    toggleSidebar,
    departamento,
    exitDepartamentoMode,
    aiEngIndice,
    loadAiEngIndice,
  } = useDashboardStore();

  const isAiEngMode = departamento === 'ai-engineering' && activeRoute !== 'buenas-practicas';

  useEffect(() => {
    if (isAiEngMode) {
      loadAiEngIndice();
    }
  }, [isAiEngMode, loadAiEngIndice]);

  const isFormsRoute = activeRoute.startsWith('forms');

  // Grupos desplegables: por defecto cerrados (false), a menos que se guarde en localStorage
  // o que la página activa pertenezca al grupo (ej: forms/basic abre forms)
  const [formsOpen, setFormsOpen] = useState<boolean>(() => {
    if (isFormsRoute) return true;
    try {
      const saved = localStorage.getItem('dashboard_sidebar_grupos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.forms === 'boolean') return parsed.forms;
      }
    } catch {}
    return false;
  });

  const [accountOpen, setAccountOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('dashboard_sidebar_grupos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.account === 'boolean') return parsed.account;
      }
    } catch {}
    return false;
  });

  const saveGrupos = (formsVal: boolean, accountVal: boolean) => {
    try {
      localStorage.setItem(
        'dashboard_sidebar_grupos',
        JSON.stringify({ forms: formsVal, account: accountVal })
      );
    } catch {}
  };

  // Abrir Forms automáticamente si se entra por ruta directa
  useEffect(() => {
    if (isFormsRoute && !formsOpen) {
      setFormsOpen(true);
      saveGrupos(true, accountOpen);
    }
  }, [activeRoute, isFormsRoute]);

  // Atajo de teclado global Ctrl+B / Cmd+B para alternar barra lateral
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  const [alcanceDropdownOpen, setAlcanceDropdownOpen] = useState(false);
  const [counts, setCounts] = useState<{ agentes: number; depts: number } | null>(null);

  useEffect(() => {
    let cancel = false;
    fetchSectionData('oficina-ai', 'agentes')
      .then((data) => {
        if (cancel || !data || !data.bloques) return;
        const b = data.bloques;
        const totalAgentes = Array.isArray(b.agentes)
          ? b.agentes.length
          : Array.isArray(b.departamentos)
          ? b.departamentos.reduce((acc: number, d: any) => acc + (d.agentes_total || 0), 0)
          : 0;
        const conAgentesDepts = Array.isArray(b.departamentos)
          ? b.departamentos.filter(
              (d: any) => d.estado === 'con-agentes' || (d.agentes_total && d.agentes_total > 0)
            ).length
          : 0;

        if (totalAgentes > 0 && conAgentesDepts > 0) {
          setCounts({ agentes: totalAgentes, depts: conAgentesDepts });
        }
      })
      .catch(() => {});

    return () => {
      cancel = true;
    };
  }, []);

  const oficinaSubtitulo = counts
    ? `${counts.agentes} agentes · ${counts.depts} departamentos`
    : null;

  const repos = alcancesMeta?.alcances?.find((a) => a.tipo === 'proyectos')?.repos || [];

  const navItemClass = (isActive: boolean, hoverClass = 'hover:bg-sidebar-accent') =>
    cn(
      'w-full h-8 flex items-center gap-2 px-2 rounded-md text-sm font-medium transition-colors select-none cursor-pointer text-left relative focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
      isActive
        ? 'bg-action/14 text-sidebar-foreground font-semibold shadow-2xs'
        : cn(
            'text-sidebar-foreground hover:text-sidebar-foreground',
            hoverClass
          ),
      !sidebarOpen && 'justify-center px-0'
    );

  const subItemClass = (isActive: boolean, hoverClass = 'hover:bg-sidebar-accent') =>
    cn(
      'w-full h-7 flex items-center px-2 rounded-md text-sm font-medium transition-colors cursor-pointer text-left relative focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
      isActive
        ? 'bg-action/14 text-sidebar-foreground font-semibold'
        : cn(
            'text-sidebar-foreground hover:text-sidebar-foreground',
            hoverClass
          )
    );

  // Tokens visuales por fase (contraste AA en claro y oscuro, sobrios y sin fondos saturados)
  const getPhaseVisualStyle = (faseId: string) => {
    switch (faseId) {
      case 'build': // Azul
        return {
          barClass: 'bg-blue-600 dark:bg-blue-400',
          titleClass: 'text-blue-700 dark:text-blue-300',
          iconClass: 'text-blue-600 dark:text-blue-400',
          badgeClass:
            'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/35',
          hoverClass: 'hover:bg-blue-500/10 dark:hover:bg-blue-400/12',
        };
      case 'test': // Verde
        return {
          barClass: 'bg-emerald-600 dark:bg-emerald-400',
          titleClass: 'text-emerald-700 dark:text-emerald-300',
          iconClass: 'text-emerald-600 dark:text-emerald-400',
          badgeClass:
            'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
          hoverClass: 'hover:bg-emerald-500/10 dark:hover:bg-emerald-400/12',
        };
      case 'deploy': // Ámbar
        return {
          barClass: 'bg-amber-600 dark:bg-amber-400',
          titleClass: 'text-amber-700 dark:text-amber-300',
          iconClass: 'text-amber-600 dark:text-amber-400',
          badgeClass:
            'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/35',
          hoverClass: 'hover:bg-amber-500/10 dark:hover:bg-amber-400/12',
        };
      case 'monitor': // Rosa / Magenta
        return {
          barClass: 'bg-pink-600 dark:bg-pink-400',
          titleClass: 'text-pink-700 dark:text-pink-300',
          iconClass: 'text-pink-600 dark:text-pink-400',
          badgeClass:
            'bg-pink-500/12 text-pink-700 dark:text-pink-300 border-pink-500/35',
          hoverClass: 'hover:bg-pink-500/10 dark:hover:bg-pink-400/12',
        };
      case 'govern': // Violeta
        return {
          barClass: 'bg-violet-600 dark:bg-violet-400',
          titleClass: 'text-violet-700 dark:text-violet-300',
          iconClass: 'text-violet-600 dark:text-violet-400',
          badgeClass:
            'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/35',
          hoverClass: 'hover:bg-violet-500/10 dark:hover:bg-violet-400/12',
        };
      case 'general':
      default: // Neutro
        return {
          barClass: 'bg-zinc-500 dark:bg-zinc-400',
          titleClass: 'text-sidebar-foreground/85',
          iconClass: 'text-sidebar-foreground/75',
          badgeClass:
            'bg-zinc-500/12 text-sidebar-foreground/85 border-zinc-500/30',
          hoverClass: 'hover:bg-sidebar-accent',
        };
    }
  };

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
          'flex flex-col transition-all duration-200 motion-reduce:transition-none select-none shrink-0 bg-sidebar border-r border-sidebar-border h-screen font-sans z-40',
          // En escritorio (>= md): sticky en el flujo normal (256px abierto, 48px plegado)
          'hidden md:flex md:sticky md:top-0',
          sidebarOpen ? 'md:w-64' : 'md:w-12',
          // Solo en móvil (< md): cuando está abierto se proyecta como cajón flotante
          sidebarOpen && 'max-md:flex max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:w-64 max-md:shadow-2xl'
        )}
      >
        {isAiEngMode ? (
          <>
            {/* 1. Cabecera del menú en AI Engineering con la MISMA tarjeta que «Oficina AI · 49 agentes» */}
            <div className="p-2 border-b border-sidebar-border relative">
              {sidebarOpen ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setAlcanceDropdownOpen(!alcanceDropdownOpen)}
                    className="flex-1 h-12 flex items-center gap-2 px-2 rounded-md transition-colors cursor-pointer text-left hover:bg-sidebar-accent focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring min-w-0"
                    aria-expanded={alcanceDropdownOpen}
                    aria-label="Selector de piso y alcance"
                  >
                    {/* Cuadrado naranja idéntico al general */}
                    <div className="w-8 h-8 rounded-lg bg-action text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Cpu className="w-4 h-4 text-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-sidebar-foreground truncate leading-tight">
                        AI ENGINEER
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-sidebar-foreground/70 truncate leading-tight mt-0.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: AI_ENG_VIOLET }}
                          aria-hidden="true"
                        />
                        <span className="truncate">Piso · 12 agentes</span>
                      </div>
                    </div>

                    <ChevronsUpDown className="w-4 h-4 text-sidebar-foreground/70 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={toggleSidebar}
                    className="p-2 rounded-md hover:bg-sidebar-accent text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors cursor-pointer shrink-0"
                    title="Plegar barra lateral (Ctrl+B)"
                    aria-label="Plegar barra lateral"
                  >
                    <PanelLeftClose className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={toggleSidebar}
                    className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-sidebar-accent text-action hover:text-action transition-colors cursor-pointer"
                    title="Desplegar barra lateral hacia la derecha (Ctrl+B)"
                    aria-label="Desplegar barra lateral hacia la derecha"
                  >
                    <PanelLeftOpen className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setAlcanceDropdownOpen(!alcanceDropdownOpen)}
                    className="w-8 h-8 rounded-lg bg-action text-white flex items-center justify-center shadow-xs cursor-pointer hover:opacity-90 transition-opacity"
                    title="AI ENGINEER (Piso · 12 agentes)"
                    aria-expanded={alcanceDropdownOpen}
                    aria-label="AI ENGINEER"
                  >
                    <Cpu className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}

              {/* Menú desplegable rápido para volver a Oficina AI o Proyectos */}
              {alcanceDropdownOpen && sidebarOpen && (
                <div className="absolute top-full left-2 right-2 mt-1 p-1 bg-sidebar rounded-md border border-sidebar-border shadow-xl z-50 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                  <div className="text-xs font-medium text-sidebar-foreground/70 px-2 py-1">
                    Cambiar vista
                  </div>
                  <button
                    onClick={() => {
                      setAlcanceDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs bg-sidebar-accent text-sidebar-accent-foreground font-semibold cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-action" />
                      <div>
                        <div className="leading-tight font-semibold">AI ENGINEER</div>
                        <div className="text-xs text-sidebar-foreground/70">Piso · 12 agentes</div>
                      </div>
                    </div>
                    <Check className="w-3.5 h-3.5 text-action" />
                  </button>
                  <button
                    onClick={() => {
                      setAlcanceDropdownOpen(false);
                      exitDepartamentoMode();
                    }}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs text-sidebar-foreground hover:bg-sidebar-accent transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-sidebar-foreground/70" />
                      <div>
                        <div className="leading-tight font-semibold">Oficina AI</div>
                        <div className="text-xs text-sidebar-foreground/70">
                          {oficinaSubtitulo || '49 agentes · 6 departamentos'}
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* 2. Dashboards agrupados por fase ADLC con barra de color de fase, mayor contraste e insignias con tinte */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {AI_ENG_FASES_ORDEN.map((fase, faseIdx) => {
                const rawItems = (aiEngIndice?.dashboards || AI_ENG_FALLBACK_INDICE).filter(
                  (d) =>
                    (d.fase === fase.id && d.numero !== 20 && d.ruta !== 'agentops') ||
                    (fase.id === 'govern' && (d.numero === 20 || d.ruta === 'agentops'))
                );
                if (rawItems.length === 0) return null;

                // Asegurar que en Govern estén tanto 19 · LLMOps como 20 · AgentOps ordenados por número
                const has20InGovern =
                  fase.id === 'govern' &&
                  rawItems.some((d) => d.numero === 20 || d.ruta === 'agentops');
                const itemsList = [
                  ...rawItems,
                  ...(fase.id === 'govern' && !has20InGovern
                    ? [
                        {
                          numero: 20,
                          ruta: 'agentops',
                          titulo: 'AgentOps',
                          fase: 'govern' as const,
                          clase: 'accionable' as const,
                        },
                      ]
                    : []),
                ].sort((a, b) => a.numero - b.numero);

                const phaseStyle = getPhaseVisualStyle(fase.id);

                const getRouteIcon = (ruta: string) => {
                  switch (ruta) {
                    case 'inicio':
                      return LayoutDashboard;
                    case 'agentes':
                      return Bot;
                    case 'loops':
                      return Repeat;
                    case 'arnes':
                      return Shield;
                    case 'llmops':
                      return Cpu;
                    case 'evals':
                      return Award;
                    case 'costos':
                      return DollarSign;
                    case 'enterprise':
                      return Building2;
                    case 'panel':
                      return Activity;
                    case 'archivador':
                      return FileText;
                    case 'decisiones':
                      return CheckCircle2;
                    case 'tablero':
                      return Kanban;
                    case 'cicd':
                      return GitBranch;
                    case 'memoria':
                      return Database;
                    case 'versiones':
                      return History;
                    case 'trazas':
                      return BellRing;
                    case 'avance':
                      return TrendingUp;
                    case 'calidad':
                      return Gauge;
                    case 'eficiencia':
                      return Zap;
                    case 'practicas':
                      return ShieldCheck;
                    case 'agentops':
                      return Cpu;
                    default:
                      return LayoutDashboard;
                  }
                };

                return (
                  <div
                    key={fase.id}
                    className={cn(
                      faseIdx > 0 && 'pt-2.5 mt-1 border-t border-sidebar-border/60'
                    )}
                  >
                    {sidebarOpen ? (
                      <div className="h-8 flex items-center gap-2 px-2 select-none">
                        <span
                          className={cn('w-[3px] h-3.5 rounded-full shrink-0', phaseStyle.barClass)}
                          aria-hidden="true"
                        />
                        <span
                          className={cn(
                            'text-[13px] font-semibold tracking-tight truncate',
                            phaseStyle.titleClass
                          )}
                        >
                          {fase.nombre}
                        </span>
                      </div>
                    ) : (
                      <div className="flex justify-center py-1.5" title={fase.nombre}>
                        <span
                          className={cn('w-3 h-[3px] rounded-full', phaseStyle.barClass)}
                        />
                      </div>
                    )}

                    <nav className="space-y-0.5" aria-label={`Dashboards en fase ${fase.nombre}`}>
                      {itemsList.map((item) => {
                        const isLlmops19 = item.numero === 19 || item.ruta === 'practicas';
                        const isAgentops20 = item.numero === 20 || item.ruta === 'agentops';
                        const isActive =
                          activeRoute === item.ruta ||
                          (item.ruta === 'inicio' && activeRoute === 'overview');
                        const IconComp = getRouteIcon(item.ruta);
                        const displayTitle = isLlmops19
                          ? 'LLMOps'
                          : isAgentops20
                          ? 'AgentOps'
                          : item.titulo;

                        return (
                          <button
                            key={item.ruta}
                            onClick={() => {
                              setActiveRoute(item.ruta as RouteId);
                              if (typeof window !== 'undefined' && window.innerWidth < 768) {
                                setSidebarOpen(false);
                              }
                            }}
                            title={`${item.numero} · ${displayTitle}`}
                            className={navItemClass(isActive, phaseStyle.hoverClass)}
                          >
                            {/* Barra izquierda de 3 px del color de la fase cuando está activo */}
                            {isActive && (
                              <span
                                className={cn(
                                  'absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full',
                                  phaseStyle.barClass
                                )}
                                aria-hidden="true"
                              />
                            )}
                            <IconComp
                              className={cn(
                                'w-4 h-4 shrink-0 transition-colors',
                                isActive ? 'text-action' : phaseStyle.iconClass
                              )}
                            />
                            {sidebarOpen && (
                              <div className="flex items-center justify-between flex-1 min-w-0">
                                <span className="truncate">{displayTitle}</span>
                                <span
                                  className={cn(
                                    'text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ml-1 tabular-nums',
                                    phaseStyle.badgeClass
                                  )}
                                >
                                  {item.numero}
                                </span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                );
              })}

              {/* 3. Botón separado «Esfuerzo: sin y con framework» en neutro con insignia Σ a la derecha */}
              <div className="pt-2.5 mt-1 border-t border-sidebar-border/60">
                <button
                  onClick={() => {
                    setActiveRoute('esfuerzo');
                    if (typeof window !== 'undefined' && window.innerWidth < 768) {
                      setSidebarOpen(false);
                    }
                  }}
                  title="Σ Esfuerzo: sin y con framework"
                  className={navItemClass(activeRoute === 'esfuerzo')}
                >
                  {activeRoute === 'esfuerzo' && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                      aria-hidden="true"
                    />
                  )}
                  <Calculator
                    className={cn(
                      'w-4 h-4 shrink-0',
                      activeRoute === 'esfuerzo'
                        ? 'text-action'
                        : 'text-sidebar-foreground/75'
                    )}
                  />
                  {sidebarOpen && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="truncate">Esfuerzo: sin y con framework</span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-500/12 text-sidebar-foreground/85 border border-zinc-500/30 shrink-0 ml-1">
                        Σ
                      </span>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* 4. Pie del menú: «Volver al general» con el mismo estilo que la tarjeta de usuario del general */}
            <div className="p-2 border-t border-sidebar-border mt-auto">
              <button
                onClick={exitDepartamentoMode}
                title="Volver al general (Oficina AI)"
                className={cn(
                  'w-full h-12 flex items-center gap-2 px-2 rounded-md hover:bg-sidebar-accent transition-colors cursor-pointer select-none text-left',
                  !sidebarOpen && 'justify-center px-0'
                )}
              >
                <div className="w-8 h-8 rounded-full bg-sidebar-accent text-sidebar-accent-foreground flex items-center justify-center font-semibold text-xs border border-sidebar-border shrink-0">
                  <ArrowLeft className="w-4 h-4" />
                </div>
                {sidebarOpen && (
                  <>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-sidebar-foreground truncate leading-tight">
                        Volver al general
                      </div>
                      <div className="text-[11px] text-sidebar-foreground/70 truncate leading-tight mt-0.5">
                        Oficina AI · Vista global
                      </div>
                    </div>
                    <ChevronsUpDown className="w-4 h-4 text-sidebar-foreground/70 shrink-0" />
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          <>
        {/* 1. Selector Superior de Alcance (Oficina AI / Proyectos) + Botón para esconder/mostrar */}
        <div className="p-2 border-b border-sidebar-border relative">
          {sidebarOpen ? (
            <div className="flex items-center gap-1.5">
              {/* Botón principal del selector */}
              <button
                onClick={() => setAlcanceDropdownOpen(!alcanceDropdownOpen)}
                className="flex-1 h-12 flex items-center gap-2 px-2 rounded-md transition-colors cursor-pointer text-left hover:bg-sidebar-accent focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring min-w-0"
                aria-expanded={alcanceDropdownOpen}
                aria-label="Selector de alcance"
              >
                {/* Cuadrado naranja con ícono */}
                <div className="w-8 h-8 rounded-lg bg-action text-white flex items-center justify-center shrink-0 shadow-xs">
                  {alcance === 'oficina-ai' ? (
                    <Building2 className="w-4 h-4 text-white" />
                  ) : (
                    <FolderGit2 className="w-4 h-4 text-white" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-sidebar-foreground truncate leading-tight">
                    {alcance === 'oficina-ai' ? 'Oficina AI' : 'Proyectos'}
                  </div>
                  {alcance === 'oficina-ai' ? (
                    oficinaSubtitulo && (
                      <div className="text-xs text-sidebar-foreground/70 truncate leading-tight mt-0.5">
                        {oficinaSubtitulo}
                      </div>
                    )
                  ) : (
                    <div className="text-xs text-sidebar-foreground/70 truncate leading-tight mt-0.5">
                      {repo === 'todos' ? 'Todos los repositorios' : repo}
                    </div>
                  )}
                </div>

                <ChevronsUpDown className="w-4 h-4 text-sidebar-foreground/70 shrink-0 ml-1" />
              </button>

              {/* Botón para esconder el panel lateral (plegar a la izquierda) */}
              <button
                onClick={toggleSidebar}
                className="p-2 rounded-md hover:bg-sidebar-accent text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors cursor-pointer shrink-0"
                title="Plegar barra lateral (Ctrl+B)"
                aria-label="Plegar barra lateral"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Modo PLEGADO sobre la izquierda del todo */
            <div className="flex flex-col items-center gap-2">
              {/* Botón de despliegue sobre la izquierda del todo */}
              <button
                onClick={toggleSidebar}
                className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-sidebar-accent text-action hover:text-action transition-colors cursor-pointer"
                title="Desplegar barra lateral hacia la derecha (Ctrl+B)"
                aria-label="Desplegar barra lateral hacia la derecha"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>

              {/* Selector de alcance colapsado en icono */}
              <button
                onClick={() => setAlcanceDropdownOpen(!alcanceDropdownOpen)}
                className="w-8 h-8 rounded-lg bg-action text-white flex items-center justify-center shadow-xs cursor-pointer hover:opacity-90 transition-opacity"
                title={
                  alcance === 'oficina-ai'
                    ? oficinaSubtitulo
                      ? `Oficina AI (${oficinaSubtitulo})`
                      : 'Oficina AI'
                    : 'Proyectos'
                }
                aria-expanded={alcanceDropdownOpen}
                aria-label="Selector de alcance"
              >
                {alcance === 'oficina-ai' ? (
                  <Building2 className="w-4 h-4 text-white" />
                ) : (
                  <FolderGit2 className="w-4 h-4 text-white" />
                )}
              </button>
            </div>
          )}

          {/* Menú desplegable para cambiar entre Oficina AI y Proyectos */}
          {alcanceDropdownOpen && sidebarOpen && (
            <div className="absolute top-full left-2 right-2 mt-1 p-1 bg-sidebar rounded-md border border-sidebar-border shadow-xl z-50 space-y-1 animate-in fade-in zoom-in-95 duration-100">
              <div className="text-xs font-medium text-sidebar-foreground/70 px-2 py-1">
                Cambiar alcance
              </div>

              <div className="space-y-0.5">
                {/* Opción Oficina AI */}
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
                      {oficinaSubtitulo && (
                        <div className="text-xs text-sidebar-foreground/70">
                          {oficinaSubtitulo}
                        </div>
                      )}
                    </div>
                  </div>
                  {alcance === 'oficina-ai' && <Check className="w-3.5 h-3.5 text-action" />}
                </button>

                {/* Opción Proyectos */}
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
                      <div className="text-xs text-sidebar-foreground/70">
                        Todos los repositorios
                      </div>
                    </div>
                  </div>
                  {alcance === 'proyectos' && repo === 'todos' && (
                    <Check className="w-3.5 h-3.5 text-action" />
                  )}
                </button>
              </div>

              {/* Lista de repositorios si aplica */}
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

        {/* 2. Secciones de Navegación del general con el mismo sistema visual (barra de grupo, contraste alto e insignias por fase) */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {/* Grupo: Overview */}
          <div>
            {sidebarOpen ? (
              <div className="h-8 flex items-center gap-2 px-2 select-none">
                <span
                  className="w-[3px] h-3.5 rounded-full bg-zinc-500 dark:bg-zinc-400 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[13px] font-semibold tracking-tight text-sidebar-foreground/85 truncate">
                  Overview
                </span>
              </div>
            ) : (
              <div className="flex justify-center py-1.5" title="Overview">
                <span className="w-3 h-[3px] rounded-full bg-zinc-500 dark:bg-zinc-400" />
              </div>
            )}
            <nav className="space-y-0.5">
              <button
                onClick={() => setActiveRoute('overview')}
                className={navItemClass(activeRoute === 'overview' || activeRoute === 'inicio')}
                title="Dashboard"
              >
                {(activeRoute === 'overview' || activeRoute === 'inicio') && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <LayoutDashboard
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'overview' || activeRoute === 'inicio'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>Dashboard</span>}
              </button>

              <button
                onClick={() => setActiveRoute('workspaces')}
                className={navItemClass(activeRoute === 'workspaces')}
                title="Workspaces"
              >
                {activeRoute === 'workspaces' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <FolderKanban
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'workspaces'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>Workspaces</span>}
              </button>

              <button
                onClick={() => setActiveRoute('product')}
                className={navItemClass(activeRoute === 'product')}
                title="Product"
              >
                {activeRoute === 'product' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <Box
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'product'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>Product</span>}
              </button>

              <button
                onClick={() => setActiveRoute('users')}
                className={navItemClass(activeRoute === 'users')}
                title="Users"
              >
                {activeRoute === 'users' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <Users
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'users'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>Users</span>}
              </button>

              <button
                onClick={() => setActiveRoute('kanban')}
                className={navItemClass(activeRoute === 'kanban')}
                title="Kanban"
              >
                {activeRoute === 'kanban' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <Kanban
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'kanban'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>Kanban</span>}
              </button>

              <button
                onClick={() => setActiveRoute('chat')}
                className={navItemClass(activeRoute === 'chat')}
                title="Chat"
              >
                {activeRoute === 'chat' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <MessageSquare
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'chat'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>Chat</span>}
              </button>

              <button
                onClick={() => setActiveRoute('ai-chat')}
                className={navItemClass(activeRoute === 'ai-chat')}
                title="AI Chat"
              >
                {activeRoute === 'ai-chat' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <Sparkles
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'ai-chat'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>AI Chat</span>}
              </button>

              {/* Botón destacado 7 · Claude Enterprise (solo en oficina-ai) */}
              {alcance === 'oficina-ai' && (
                <div className="pt-1.5">
                  <button
                    onClick={() => setActiveRoute('enterprise')}
                    className={cn(
                      'w-full h-8 flex items-center gap-2 px-2 rounded-md text-sm font-semibold transition-all select-none cursor-pointer text-left',
                      'bg-[var(--accent-enterprise)] text-white dark:text-zinc-950 shadow-xs hover:opacity-95 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
                      activeRoute === 'enterprise' && 'ring-2 ring-offset-1 ring-[var(--accent-enterprise)]',
                      !sidebarOpen && 'justify-center px-0'
                    )}
                    title="7 · Claude Enterprise (Simulación)"
                  >
                    <Building2 className="w-4 h-4 shrink-0 text-white dark:text-zinc-950" />
                    {sidebarOpen && (
                      <div className="flex items-center justify-between flex-1 min-w-0">
                        <span className="truncate">Claude Enterprise</span>
                        <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-white/25 dark:bg-black/25 text-white dark:text-zinc-950 tracking-wider shrink-0 ml-1">
                          Simulación
                        </span>
                      </div>
                    )}
                  </button>
                </div>
              )}

              {/* Botón 12 · Pipeline CI/CD (Fase Deploy: ámbar) */}
              <div className="pt-1">
                <button
                  onClick={() => setActiveRoute('cicd')}
                  className={navItemClass(
                    activeRoute === 'cicd',
                    getPhaseVisualStyle('deploy').hoverClass
                  )}
                  title="12 · Pipeline CI/CD"
                >
                  {activeRoute === 'cicd' && (
                    <span
                      className={cn(
                        'absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full',
                        getPhaseVisualStyle('deploy').barClass
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <GitBranch
                    className={cn(
                      'w-4 h-4 shrink-0',
                      activeRoute === 'cicd'
                        ? 'text-action'
                        : getPhaseVisualStyle('deploy').iconClass
                    )}
                  />
                  {sidebarOpen && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="truncate">Pipeline CI/CD</span>
                      <span
                        className={cn(
                          'text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ml-1 tabular-nums',
                          getPhaseVisualStyle('deploy').badgeClass
                        )}
                      >
                        12
                      </span>
                    </div>
                  )}
                </button>
              </div>

              {/* Botón 19 · LLMOps (Fase Govern: violeta) */}
              <div className="pt-0.5">
                <button
                  onClick={() => setActiveRoute('buenas-practicas')}
                  className={navItemClass(
                    activeRoute === 'buenas-practicas',
                    getPhaseVisualStyle('govern').hoverClass
                  )}
                  title="19 · LLMOps"
                >
                  {activeRoute === 'buenas-practicas' && (
                    <span
                      className={cn(
                        'absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full',
                        getPhaseVisualStyle('govern').barClass
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <ShieldCheck
                    className={cn(
                      'w-4 h-4 shrink-0',
                      activeRoute === 'buenas-practicas'
                        ? 'text-action'
                        : getPhaseVisualStyle('govern').iconClass
                    )}
                  />
                  {sidebarOpen && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="truncate">LLMOps</span>
                      <span
                        className={cn(
                          'text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ml-1 tabular-nums',
                          getPhaseVisualStyle('govern').badgeClass
                        )}
                      >
                        19
                      </span>
                    </div>
                  )}
                </button>
              </div>

              {/* Botón 20 · AgentOps (Fase Govern/Monitor: violeta en Govern) */}
              <div className="pt-0.5">
                <button
                  onClick={() => setActiveRoute('agentops')}
                  className={navItemClass(
                    activeRoute === 'agentops',
                    getPhaseVisualStyle('govern').hoverClass
                  )}
                  title="20 · AgentOps"
                >
                  {activeRoute === 'agentops' && (
                    <span
                      className={cn(
                        'absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full',
                        getPhaseVisualStyle('govern').barClass
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <Cpu
                    className={cn(
                      'w-4 h-4 shrink-0',
                      activeRoute === 'agentops'
                        ? 'text-action'
                        : getPhaseVisualStyle('govern').iconClass
                    )}
                  />
                  {sidebarOpen && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="truncate">AgentOps</span>
                      <span
                        className={cn(
                          'text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ml-1 tabular-nums',
                          getPhaseVisualStyle('govern').badgeClass
                        )}
                      >
                        20
                      </span>
                    </div>
                  )}
                </button>
              </div>
            </nav>
          </div>

          {/* Grupo: Elements */}
          <div className="pt-2.5 mt-1 border-t border-sidebar-border/60">
            {sidebarOpen ? (
              <div className="h-8 flex items-center gap-2 px-2 select-none">
                <span
                  className="w-[3px] h-3.5 rounded-full bg-zinc-500 dark:bg-zinc-400 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[13px] font-semibold tracking-tight text-sidebar-foreground/85 truncate">
                  Elements
                </span>
              </div>
            ) : (
              <div className="flex justify-center py-1.5" title="Elements">
                <span className="w-3 h-[3px] rounded-full bg-zinc-500 dark:bg-zinc-400" />
              </div>
            )}
            <nav className="space-y-0.5">
              {/* Forms (Desplegable) */}
              <div>
                <button
                  onClick={() => {
                    const next = !formsOpen;
                    setFormsOpen(next);
                    saveGrupos(next, accountOpen);
                  }}
                  className={cn(navItemClass(activeRoute.startsWith('forms')), 'justify-between')}
                  title="Forms"
                >
                  {activeRoute.startsWith('forms') && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex items-center gap-2 min-w-0">
                    <ClipboardList
                      className={cn(
                        'w-4 h-4 shrink-0',
                        activeRoute.startsWith('forms')
                          ? 'text-action'
                          : 'text-sidebar-foreground/75'
                      )}
                    />
                    {sidebarOpen && <span className="truncate">Forms</span>}
                  </div>
                  {sidebarOpen && (
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-sidebar-foreground/70 transition-transform duration-200 motion-reduce:transition-none shrink-0',
                        !formsOpen && '-rotate-90'
                      )}
                    />
                  )}
                </button>

                {sidebarOpen && formsOpen && (
                  <div className="ml-3.5 pl-2.5 border-l border-sidebar-border space-y-0.5 my-0.5">
                    <button
                      onClick={() => setActiveRoute('forms/basic')}
                      className={subItemClass(activeRoute === 'forms/basic')}
                    >
                      Basic Form
                    </button>
                    <button
                      onClick={() => setActiveRoute('forms/multi-step')}
                      className={subItemClass(activeRoute === 'forms/multi-step')}
                    >
                      Multi-Step Form
                    </button>
                    <button
                      onClick={() => setActiveRoute('forms/sheet')}
                      className={subItemClass(activeRoute === 'forms/sheet')}
                    >
                      Sheet & Dialog
                    </button>
                    <button
                      onClick={() => setActiveRoute('forms/advanced')}
                      className={subItemClass(activeRoute === 'forms/advanced')}
                    >
                      Advanced Patterns
                    </button>
                  </div>
                )}
              </div>

              {/* React Query */}
              <button
                onClick={() => setActiveRoute('react-query')}
                className={navItemClass(activeRoute === 'react-query')}
                title="React Query"
              >
                {activeRoute === 'react-query' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <CodeXml
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'react-query'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>React Query</span>}
              </button>

              {/* Icons */}
              <button
                onClick={() => setActiveRoute('icons')}
                className={navItemClass(activeRoute === 'icons')}
                title="Icons"
              >
                {activeRoute === 'icons' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <Shapes
                  className={cn(
                    'w-4 h-4 shrink-0',
                    activeRoute === 'icons'
                      ? 'text-action'
                      : 'text-sidebar-foreground/75'
                  )}
                />
                {sidebarOpen && <span>Icons</span>}
              </button>

              {/* Pro */}
              <button
                onClick={() => setActiveRoute('pro')}
                className={cn(navItemClass(activeRoute === 'pro'), 'justify-between')}
                title="Pro"
              >
                {activeRoute === 'pro' && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-500 dark:bg-zinc-400"
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-center gap-2 min-w-0">
                  <Crown
                    className={cn(
                      'w-4 h-4 shrink-0',
                      activeRoute === 'pro'
                        ? 'text-action'
                        : 'text-sidebar-foreground/75'
                    )}
                  />
                  {sidebarOpen && <span>Pro</span>}
                </div>
                {sidebarOpen && (
                  <ChevronRight className="w-4 h-4 text-sidebar-foreground/70 shrink-0" />
                )}
              </button>

              {/* Account (Desplegable) */}
              <div>
                <button
                  onClick={() => {
                    const next = !accountOpen;
                    setAccountOpen(next);
                    saveGrupos(formsOpen, next);
                  }}
                  className={cn(navItemClass(false), 'justify-between')}
                  title="Account"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CircleUser className="w-4 h-4 shrink-0 text-sidebar-foreground/75" />
                    {sidebarOpen && <span className="truncate">Account</span>}
                  </div>
                  {sidebarOpen && (
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-sidebar-foreground/70 transition-transform duration-200 motion-reduce:transition-none shrink-0',
                        !accountOpen && '-rotate-90'
                      )}
                    />
                  )}
                </button>

                {sidebarOpen && accountOpen && (
                  <div className="ml-3.5 pl-2.5 border-l border-sidebar-border space-y-0.5 my-0.5">
                    <button
                      onClick={() => {}}
                      className={subItemClass(false)}
                    >
                      Profile
                    </button>
                    <button
                      onClick={() => {}}
                      className={subItemClass(false)}
                    >
                      Notifications
                    </button>
                    <button
                      onClick={() => {}}
                      className={subItemClass(false)}
                    >
                      Login
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>

        {/* 3. Menú de Usuario abajo */}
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
          </>
        )}
      </aside>
    </>
  );
};
