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
  RefreshCw,
  Scale,
  BookOpen,
  Trophy,
  Columns2,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';
import { useChatRagStore } from '../chat-rag/chatRagStore';
import { pedirObs, ErrorObs } from '../chat-rag/ObservabilidadRag';
import { useRagNavStore, PestanaRag } from '../../lib/ragNav';
import { rutaConFiltroDepartamento } from '../../lib/filtroDepartamento';
import { fetchSectionData } from '../../lib/DashboardDataSource';
import {
  AI_ENG_FASES_ORDEN,
  AI_ENG_FALLBACK_INDICE,
  AI_ENG_VIOLET,
} from '../../lib/aiEngConstants';

// Ícono de cada dashboard según su ruta (lo usan la vista general y la de AI Engineering)
const getRouteIcon = (ruta: string): React.ComponentType<{ className?: string }> => {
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
    case 'buenas-practicas':
      return ShieldCheck;
    case 'agentops':
      return Cpu;
    case 'rag-documentacion':
      return Gauge;
    case 'rag-analisis':
      return Columns2;
    case 'rag-juez-detalle':
      return Scale;
    default:
      return LayoutDashboard;
  }
};

// Nombre corto en la barra lateral: el 4 y el 19 se distinguen (antes los dos decían «LLMOps»)
const nombreCorto = (numero: number, titulo: string): string => {
  if (numero === 4) return 'LLM y LLMOps';
  if (numero === 19) return 'Buenas prácticas';
  if (numero === 21) return 'RAG Documentación';
  return titulo;
};

interface ItemDashboardGeneral {
  numero: number;
  ruta: RouteId;
  titulo: string;
  soloOficina?: boolean;
  etiqueta?: string;
}

// Zona DASHBOARDS de la vista general: solo los que tienen página propia fuera del piso.
// Los demás (8–11 y 13–18) viven dentro de AI Engineering, que los agrupa con las mismas fases.
const GENERAL_FASES: { id: string; nombre: string; items: ItemDashboardGeneral[] }[] = [
  {
    id: 'build',
    nombre: 'Build',
    items: [
      { numero: 1, ruta: 'agentes', titulo: 'Agentes' },
      { numero: 2, ruta: 'loops', titulo: 'Loops' },
      { numero: 3, ruta: 'arnes', titulo: 'Arnés' },
    ],
  },
  { id: 'test', nombre: 'Test', items: [{ numero: 5, ruta: 'evals', titulo: 'Evals' }] },
  {
    id: 'deploy',
    nombre: 'Deploy',
    items: [{ numero: 12, ruta: 'cicd', titulo: 'Pipeline CI/CD' }],
  },
  {
    id: 'monitor',
    nombre: 'Monitor',
    items: [
      { numero: 4, ruta: 'llmops', titulo: 'LLM y LLMOps' },
      { numero: 20, ruta: 'agentops', titulo: 'AgentOps' },
      { numero: 21, ruta: 'rag-documentacion', titulo: 'RAG Documentación' },
    ],
  },
  {
    id: 'govern',
    nombre: 'Govern',
    items: [
      { numero: 6, ruta: 'costos', titulo: 'Costos' },
      { numero: 7, ruta: 'enterprise', titulo: 'Claude Enterprise', soloOficina: true, etiqueta: 'SIM' },
      { numero: 19, ruta: 'buenas-practicas', titulo: 'Buenas prácticas' },
    ],
  },
];

// Páginas de muestra que vinieron con la plantilla: no cuentan como dashboards
const DEMO_ITEMS: { ruta: RouteId; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { ruta: 'workspaces', label: 'Workspaces', Icon: FolderKanban },
  { ruta: 'product', label: 'Product', Icon: Box },
  { ruta: 'users', label: 'Users', Icon: Users },
  { ruta: 'kanban', label: 'Kanban', Icon: Kanban },
  { ruta: 'chat', label: 'Chat', Icon: MessageSquare },
  { ruta: 'ai-chat', label: 'AI Chat', Icon: Sparkles },
  { ruta: 'forms/basic', label: 'Basic Form', Icon: ClipboardList },
  { ruta: 'forms/multi-step', label: 'Multi-Step Form', Icon: ClipboardList },
  { ruta: 'forms/sheet', label: 'Sheet & Dialog', Icon: ClipboardList },
  { ruta: 'forms/advanced', label: 'Advanced Patterns', Icon: ClipboardList },
  { ruta: 'react-query', label: 'React Query', Icon: CodeXml },
  { ruta: 'icons', label: 'Icons', Icon: Shapes },
  { ruta: 'pro', label: 'Pro', Icon: Crown },
];

const faseDeRutaGeneral = (ruta: string): string | null =>
  GENERAL_FASES.find((f) => f.items.some((i) => i.ruta === ruta))?.id ?? null;

// La zona Departamentos se pliega como una fase y guarda su estado con ellas
const ZONA_DEPARTAMENTOS = 'departamentos';
// Zona RAG · Buscador: todo lo del buscador junto (chat, observabilidad, indicadores, examen, manual, índice y juez)
const ZONA_RAG = 'rag';

interface EstadoIndice {
  indexado: string | null;
  pendientes: number | null;
  actualizando: boolean;
  error: string | null;
}

// Resume el estado de los índices en una frase corta para el menú
const resumirIndices = (indices: Record<string, EstadoIndice>): { texto: string; sigue: boolean } => {
  const lista = Object.values(indices || {});
  if (lista.length === 0) return { texto: 'Sin índices que revisar', sigue: false };
  if (lista.some((i) => i.actualizando)) return { texto: 'Actualizando lo que cambió…', sigue: true };
  if (lista.some((i) => i.error)) return { texto: 'No se pudo actualizar; sigue el índice anterior', sigue: false };
  const pendientes = lista.reduce((n, i) => n + (i.pendientes || 0), 0);
  return pendientes > 0
    ? { texto: `${pendientes} documentos por indexar`, sigue: true }
    : { texto: 'Al día', sigue: false };
};
// La zona DASHBOARDS también se pliega, pero empieza abierta: solo se cierra si se guardó `false`
const ZONA_DASHBOARDS = 'dashboards';

const leerGrupos = (): { fases?: Record<string, boolean>; demo?: boolean } => {
  try {
    const saved = localStorage.getItem('dashboard_sidebar_grupos_v2');
    if (saved) return JSON.parse(saved);
  } catch {}
  return {};
};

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
    navigateTo,
    aiEngIndice,
    loadAiEngIndice,
  } = useDashboardStore();

  // Las rutas con filtro de departamento (A115) ya no cambian al modo AI Engineering.
  const isAiEngMode =
    departamento === 'ai-engineering' &&
    activeRoute !== 'buenas-practicas' &&
    !rutaConFiltroDepartamento(activeRoute);

  useEffect(() => {
    if (isAiEngMode) {
      loadAiEngIndice();
    }
  }, [isAiEngMode, loadAiEngIndice]);

  const isDemoRoute = DEMO_ITEMS.some((d) => d.ruta === activeRoute);

  // Fases plegables de la zona DASHBOARDS: se recuerdan en localStorage y la del dashboard activo se abre sola
  const [fasesAbiertas, setFasesAbiertas] = useState<Record<string, boolean>>(() => {
    const guardadas = leerGrupos().fases || {};
    const faseActiva = faseDeRutaGeneral(activeRoute);
    return faseActiva ? { ...guardadas, [faseActiva]: true, [ZONA_DASHBOARDS]: true } : guardadas;
  });
  const [demoOpen, setDemoOpen] = useState<boolean>(() => isDemoRoute || leerGrupos().demo === true);

  const guardarGrupos = (fases: Record<string, boolean>, demo: boolean) => {
    try {
      localStorage.setItem('dashboard_sidebar_grupos_v2', JSON.stringify({ fases, demo }));
    } catch {}
  };

  const toggleFase = (faseId: string) => {
    const next = { ...fasesAbiertas, [faseId]: !fasesAbiertas[faseId] };
    setFasesAbiertas(next);
    guardarGrupos(next, demoOpen);
  };

  const dashboardsAbiertos = fasesAbiertas[ZONA_DASHBOARDS] !== false;
  const toggleDashboards = () => {
    const next = { ...fasesAbiertas, [ZONA_DASHBOARDS]: !dashboardsAbiertos };
    setFasesAbiertas(next);
    guardarGrupos(next, demoOpen);
  };

  // «Reindexar ahora»: le pide al buscador que revise ya y sigue el estado unos segundos (PR #174)
  const [reindex, setReindex] = useState<{ ocupado: boolean; texto: string }>({ ocupado: false, texto: '' });
  const reindexar = async () => {
    if (reindex.ocupado) return;
    setReindex({ ocupado: true, texto: 'Pidiendo la revisión…' });
    try {
      let d = (await pedirObs({ accion: 'actualizar_indice' })) as unknown as { indices: Record<string, EstadoIndice> };
      let r = resumirIndices(d.indices);
      for (let i = 0; r.sigue && i < 40; i++) {
        setReindex({ ocupado: true, texto: r.texto });
        await new Promise((ok) => setTimeout(ok, 3000));
        d = (await pedirObs({ accion: 'indice' })) as unknown as { indices: Record<string, EstadoIndice> };
        r = resumirIndices(d.indices);
      }
      setReindex({ ocupado: false, texto: r.texto });
    } catch (e) {
      const codigo = e instanceof ErrorObs ? e.codigo : 0;
      setReindex({
        ocupado: false,
        texto:
          codigo === 0
            ? 'El buscador no está encendido'
            : codigo === 404 || codigo === 400 || codigo === 409
            ? 'El buscador todavía no tiene este botón (PR #174)'
            : e instanceof Error
            ? e.message
            : 'No se pudo pedir',
      });
    }
  };

  const toggleDemo = () => {
    setDemoOpen(!demoOpen);
    guardarGrupos(fasesAbiertas, !demoOpen);
  };

  // Al llegar a un dashboard por URL, buscador o enlace, abrir su fase (y la plantilla si es una demo).
  // Viendo un departamento (Agentes filtrado), se abre también la zona Departamentos.
  useEffect(() => {
    const faseActiva = faseDeRutaGeneral(activeRoute);
    const abrir: string[] = [];
    if (faseActiva && !fasesAbiertas[faseActiva]) abrir.push(faseActiva);
    if (faseActiva && fasesAbiertas[ZONA_DASHBOARDS] === false) abrir.push(ZONA_DASHBOARDS);
    if (activeRoute === 'agentes' && departamento && !fasesAbiertas[ZONA_DEPARTAMENTOS]) abrir.push(ZONA_DEPARTAMENTOS);
    if (abrir.length > 0) {
      const next = { ...fasesAbiertas, ...Object.fromEntries(abrir.map((id) => [id, true])) };
      setFasesAbiertas(next);
      guardarGrupos(next, demoOpen);
    }
    if (isDemoRoute && !demoOpen) {
      setDemoOpen(true);
      guardarGrupos(fasesAbiertas, true);
    }
  }, [activeRoute, departamento]);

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
  // Departamentos de la zona DEPARTAMENTOS, con su total de agentes (de 1 · Agentes)
  const [deptosMenu, setDeptosMenu] = useState<{ id: string; nombre: string; agentes: number }[]>([]);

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

        if (Array.isArray(b.departamentos)) {
          setDeptosMenu(
            b.departamentos.map((d: any) => ({
              id: String(d.id),
              nombre: String(d.nombre),
              agentes: typeof d.agentes_total === 'number' ? d.agentes_total : 0,
            }))
          );
        }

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

  // Encabezado reutilizable de grupo/fase para que AI Engineering y el general usen exactamente el mismo componente
  const renderPhaseGroupHeader = (title: string, faseId: string) => {
    const phaseStyle = getPhaseVisualStyle(faseId);
    return sidebarOpen ? (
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
          {title}
        </span>
      </div>
    ) : (
      <div className="flex justify-center py-1.5" title={title}>
        <span className={cn('w-3 h-[3px] rounded-full', phaseStyle.barClass)} />
      </div>
    );
  };

  // Rótulo de zona (DASHBOARDS, DEPARTAMENTOS); en la barra plegada se vuelve una línea separadora
  const renderZoneLabel = (texto: string) =>
    sidebarOpen ? (
      <div className="px-2 pt-4 pb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-sidebar-foreground/70 select-none">
        {texto}
      </div>
    ) : (
      <div className="mx-2 my-2 h-px bg-sidebar-border/60" aria-hidden="true" />
    );

  // Rótulo de zona plegable (DASHBOARDS, DEPARTAMENTOS): flecha, nombre y cantidad; en la barra plegada, una línea
  const renderZonaPlegable = (texto: string, controla: string, abierta: boolean, alternar: () => void, cantidad: number) =>
    sidebarOpen ? (
      <button
        type="button"
        onClick={alternar}
        aria-expanded={abierta}
        aria-controls={controla}
        className="w-full h-8 mt-3 flex items-center gap-2 px-2 rounded-md select-none cursor-pointer text-left transition-colors hover:bg-sidebar-accent focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring"
      >
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-sidebar-foreground/70 shrink-0 transition-transform duration-200 motion-reduce:transition-none',
            !abierta && '-rotate-90'
          )}
          aria-hidden="true"
        />
        <span className="flex-1 text-[11px] font-bold uppercase tracking-[0.12em] text-sidebar-foreground/70 truncate">
          {texto}
        </span>
        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border border-sidebar-border text-sidebar-foreground/70 tabular-nums">
          {cantidad}
        </span>
      </button>
    ) : (
      renderZoneLabel(texto)
    );

  // Ítem de navegación reutilizable con color de fase, barra activa de 3px e insignia opcional
  const renderPhaseNavItem = (opts: {
    keyId: string;
    route: RouteId;
    isActive: boolean;
    label: string;
    titleAttr?: string;
    Icon: React.ComponentType<{ className?: string }>;
    faseId: string;
    badgeNumber?: number | string;
    extraTag?: string;
  }) => {
    const phaseStyle = getPhaseVisualStyle(opts.faseId);
    const IconComp = opts.Icon;
    return (
      <button
        key={opts.keyId}
        onClick={() => {
          setActiveRoute(opts.route);
          if (typeof window !== 'undefined' && window.innerWidth < 768) {
            setSidebarOpen(false);
          }
        }}
        title={
          opts.titleAttr ||
          (opts.badgeNumber !== undefined ? `${opts.badgeNumber} · ${opts.label}` : opts.label)
        }
        className={navItemClass(opts.isActive, phaseStyle.hoverClass)}
      >
        {opts.isActive && (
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
            opts.isActive ? 'text-action' : phaseStyle.iconClass
          )}
        />
        {sidebarOpen && (
          <div className="flex items-center justify-between flex-1 min-w-0">
            <span className="truncate">{opts.label}</span>
            {(opts.extraTag || opts.badgeNumber !== undefined) && (
              <div className="flex items-center gap-1 shrink-0 ml-1">
                {opts.extraTag && (
                  <span
                    className={cn(
                      'text-[9px] font-mono uppercase font-bold px-1.5 py-0.5 rounded border tracking-wider',
                      phaseStyle.badgeClass
                    )}
                  >
                    {opts.extraTag}
                  </span>
                )}
                {opts.badgeNumber !== undefined && (
                  <span
                    className={cn(
                      'text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border tabular-nums',
                      phaseStyle.badgeClass
                    )}
                  >
                    {opts.badgeNumber}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </button>
    );
  };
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
                // Cada dashboard va en la fase que dice el índice; AgentOps (20) queda en Monitor, igual que en la vista general
                const itemsList = (aiEngIndice?.dashboards || AI_ENG_FALLBACK_INDICE)
                  .filter((d) => d.fase === fase.id)
                  .sort((a, b) => a.numero - b.numero);
                if (itemsList.length === 0) return null;

                return (
                  <div
                    key={fase.id}
                    className={cn(
                      faseIdx > 0 && 'pt-2.5 mt-1 border-t border-sidebar-border/60'
                    )}
                  >
                    {renderPhaseGroupHeader(fase.nombre, fase.id)}

                    <nav className="space-y-0.5" aria-label={`Dashboards en fase ${fase.nombre}`}>
                      {itemsList.map((item) => {
                        const isActive =
                          activeRoute === item.ruta ||
                          (item.ruta === 'inicio' && activeRoute === 'overview');
                        const IconComp = getRouteIcon(item.ruta);
                        const displayTitle = nombreCorto(item.numero, item.titulo);

                        return renderPhaseNavItem({
                          keyId: item.ruta,
                          route: item.ruta as RouteId,
                          isActive,
                          label: displayTitle,
                          Icon: IconComp,
                          faseId: fase.id,
                          badgeNumber: item.numero,
                        });
                      })}
                    </nav>
                  </div>
                );
              })}

              {/* 3. Botón separado «Esfuerzo: sin y con framework» en neutro con insignia Σ a la derecha */}
              <div className="pt-2.5 mt-1 border-t border-sidebar-border/60">
                {renderPhaseNavItem({
                  keyId: 'esfuerzo',
                  route: 'esfuerzo',
                  isActive: activeRoute === 'esfuerzo',
                  label: 'Esfuerzo: sin y con framework',
                  titleAttr: 'Σ Esfuerzo: sin y con framework',
                  Icon: Calculator,
                  faseId: 'general',
                  badgeNumber: 'Σ',
                })}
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

        {/* 2. Navegación general por zonas: Inicio, DASHBOARDS (fases plegables), Departamentos y Plantilla (demo) */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <nav className="space-y-0.5" aria-label="Inicio">
            {renderPhaseNavItem({
              keyId: 'inicio',
              route: 'inicio',
              isActive: activeRoute === 'inicio' || activeRoute === 'overview',
              label: 'Inicio',
              Icon: LayoutDashboard,
              faseId: 'general',
              badgeNumber: 0,
            })}
          </nav>

          {/* Zona DASHBOARDS: plegable (empieza abierta), con las mismas fases y colores que dentro de AI Engineering */}
          {renderZonaPlegable(
            'Dashboards',
            'zona-dashboards',
            dashboardsAbiertos,
            toggleDashboards,
            GENERAL_FASES.filter((f) => f.items.some((i) => !i.soloOficina || alcance === 'oficina-ai')).length
          )}
          {(dashboardsAbiertos || !sidebarOpen) && (
          <div id="zona-dashboards">
          {GENERAL_FASES.map((fase) => {
            const items = fase.items.filter((i) => !i.soloOficina || alcance === 'oficina-ai');
            if (items.length === 0) return null;
            const abierta = !!fasesAbiertas[fase.id];
            const phaseStyle = getPhaseVisualStyle(fase.id);
            return (
              <div key={fase.id}>
                {sidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleFase(fase.id)}
                    aria-expanded={abierta}
                    aria-controls={`fase-${fase.id}`}
                    className={cn(
                      'w-full h-8 flex items-center gap-2 px-2 rounded-md select-none cursor-pointer text-left transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
                      phaseStyle.hoverClass
                    )}
                  >
                    <ChevronDown
                      className={cn(
                        'w-3.5 h-3.5 text-sidebar-foreground/70 shrink-0 transition-transform duration-200 motion-reduce:transition-none',
                        !abierta && '-rotate-90'
                      )}
                      aria-hidden="true"
                    />
                    <span className={cn('w-[3px] h-3.5 rounded-full shrink-0', phaseStyle.barClass)} aria-hidden="true" />
                    <span className={cn('flex-1 text-[13px] font-semibold tracking-tight truncate', phaseStyle.titleClass)}>
                      {fase.nombre}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border border-sidebar-border text-sidebar-foreground/70 tabular-nums">
                      {items.length}
                    </span>
                  </button>
                ) : (
                  <div className="flex justify-center py-1.5" title={fase.nombre}>
                    <span className={cn('w-3 h-[3px] rounded-full', phaseStyle.barClass)} />
                  </div>
                )}

                {/* Plegada: en la barra angosta se ven siempre los íconos para no esconder nada */}
                {(abierta || !sidebarOpen) && (
                  <nav
                    id={`fase-${fase.id}`}
                    className={cn('space-y-0.5', sidebarOpen && 'ml-3.5 pl-2 border-l border-sidebar-border/60 my-0.5')}
                    aria-label={`Dashboards en fase ${fase.nombre}`}
                  >
                    {items.map((item) =>
                      renderPhaseNavItem({
                        keyId: item.ruta,
                        route: item.ruta,
                        isActive: activeRoute === item.ruta,
                        label: item.titulo,
                        titleAttr: `${item.numero} · ${item.titulo}${item.etiqueta ? ' (simulación)' : ''}`,
                        Icon: getRouteIcon(item.ruta),
                        faseId: fase.id,
                        badgeNumber: item.numero,
                        extraTag: item.etiqueta,
                      })
                    )}
                  </nav>
                )}
              </div>
            );
          })}
          </div>
          )}

          {/* Departamentos: todos, con su total de agentes. AI Engineering entra a su piso;
              los demás todavía no tienen piso y abren 1 · Agentes filtrado por ese departamento */}
          {(() => {
            const deptosLista =
              deptosMenu.length > 0 ? deptosMenu : [{ id: 'ai-engineering', nombre: 'AI Engineering', agentes: 12 }];
            const deptosAbiertos = !!fasesAbiertas[ZONA_DEPARTAMENTOS];
            return (
              <>
                {renderZonaPlegable('Departamentos', 'zona-departamentos', deptosAbiertos, () => toggleFase(ZONA_DEPARTAMENTOS), deptosLista.length)}
                {(deptosAbiertos || !sidebarOpen) && (
          <nav id="zona-departamentos" className="space-y-0.5" aria-label="Departamentos">
            {deptosLista.map((d) => {
              const esAiEng = d.id === 'ai-engineering';
              const nombre = esAiEng ? 'AI Engineering' : d.nombre;
              const cantidad = d.agentes > 0 ? `${d.agentes} agentes` : 'sin agentes';
              const activo = !esAiEng && activeRoute === 'agentes' && departamento === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    navigateTo(
                      esAiEng
                        ? { route: 'inicio', departamento: 'ai-engineering' }
                        : { route: 'agentes', departamento: d.id }
                    );
                    if (typeof window !== 'undefined' && window.innerWidth < 768) {
                      setSidebarOpen(false);
                    }
                  }}
                  aria-current={activo ? 'page' : undefined}
                  title={
                    esAiEng
                      ? `Entrar al piso AI Engineering (${cantidad} · 21 dashboards)`
                      : `${nombre} (${cantidad}): ver sus agentes en 1 · Agentes`
                  }
                  className={navItemClass(activo, 'hover:bg-violet-500/10 dark:hover:bg-violet-400/12')}
                >
                  {esAiEng ? (
                    <Cpu className="w-4 h-4 shrink-0" style={{ color: AI_ENG_VIOLET }} />
                  ) : (
                    <Building2 className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                  )}
                  {sidebarOpen && (
                    <>
                      <span className="flex-1 truncate">{nombre}</span>
                      <span className="text-[11px] text-sidebar-foreground/70 shrink-0">{cantidad}</span>
                      <ChevronRight className="w-4 h-4 text-sidebar-foreground/70 shrink-0" />
                    </>
                  )}
                </button>
              );
            })}
          </nav>
                )}
              </>
            );
          })()}

          {/* Zona RAG · Buscador: plegable, empieza cerrada */}
          {(() => {
            const ragAbierto = !!fasesAbiertas[ZONA_RAG];
            const abrirChat = useChatRagStore.getState().abrir;
            const irA21 = (p: PestanaRag) => {
              useRagNavStore.getState().pedir(p);
              navigateTo('rag-documentacion');
              if (typeof window !== 'undefined' && window.innerWidth < 768) setSidebarOpen(false);
            };
            const items: {
              id: string;
              label: string;
              title: string;
              Icon: React.ComponentType<{ className?: string }>;
              accion?: () => void;
              detalle?: string;
              etiqueta?: string;
              activo?: boolean;
            }[] = [
              { id: 'chat', label: 'Chat', title: 'Hacerle preguntas al RAG (pestaña Consulta del Chat RAG)', Icon: MessageSquare, accion: () => abrirChat('query') },
              { id: 'obs', label: 'Observability', title: 'Cómo está el buscador y la bandeja «No sé por revisar» (RAG Observability)', Icon: Activity, accion: () => abrirChat('obs') },
              {
                id: 'analisis',
                label: 'Modo análisis',
                title: 'Modo análisis (A118): elige qué comparar —juez, calidad, «no sé», cambio o gasto— y míralo como pantalla visual o como informe, con Observability abierta al lado',
                Icon: Columns2,
                accion: () => {
                  navigateTo('rag-analisis');
                  if (typeof window !== 'undefined' && window.innerWidth < 768) setSidebarOpen(false);
                },
                etiqueta: 'nuevo',
                activo: activeRoute === 'rag-analisis' || activeRoute === 'rag-juez-detalle',
              },
              { id: 'ind', label: 'Indicadores (21)', title: '21 · RAG Documentación: los 44 indicadores con sus letreros', Icon: Gauge, accion: () => irA21('indicadores') },
              { id: 'golden', label: 'Golden set (examen)', title: 'Golden set: las preguntas de prueba con su respuesta correcta, con las que se examina al RAG', Icon: Trophy, accion: () => irA21('golden') },
              { id: 'manual', label: 'Manual', title: 'Manual de uso del RAG, con su glosario', Icon: BookOpen, accion: () => irA21('manual') },
              {
                id: 'reindex',
                label: 'Reindexar ahora',
                title: 'Pedirle al buscador que revise ya los documentos y rehaga solo lo que cambió (lo hace solo cada 10 minutos)',
                Icon: RefreshCw,
                accion: reindexar,
                detalle: reindex.texto,
              },
              {
                id: 'juez',
                label: 'Juez LLM (LLM-as-a-judge)',
                title: 'Por construir (punto 21 del checklist): un modelo califica si cada respuesta se apoya en los fragmentos (indicadores 67, 69 y 75). Gasta unos 135.000 tokens: se construye solo con permiso de Juanse.',
                Icon: Scale,
                etiqueta: 'por construir',
              },
            ];
            return (
              <>
                {renderZonaPlegable('RAG · Buscador', 'zona-rag', ragAbierto, () => toggleFase(ZONA_RAG), items.length)}
                {(ragAbierto || !sidebarOpen) && (
                  <nav id="zona-rag" className="space-y-0.5" aria-label="RAG · Buscador">
                    {items.map((it) => {
                      const desactivado = !it.accion;
                      const girando = it.id === 'reindex' && reindex.ocupado;
                      return (
                        <div key={it.id}>
                          <button
                            type="button"
                            onClick={it.accion}
                            aria-disabled={desactivado || undefined}
                            disabled={desactivado}
                            title={it.title}
                            className={cn(
                              navItemClass(!!it.activo, 'hover:bg-orange-500/10 dark:hover:bg-orange-400/12'),
                              desactivado && 'opacity-60 cursor-not-allowed hover:bg-transparent'
                            )}
                          >
                            <it.Icon
                              className={cn(
                                'w-4 h-4 shrink-0 text-action',
                                girando && 'animate-spin motion-reduce:animate-none'
                              )}
                            />
                            {sidebarOpen && (
                              <>
                                <span className="flex-1 truncate">{it.label}</span>
                                {it.etiqueta && (
                                  <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border border-sidebar-border text-sidebar-foreground/70 shrink-0">
                                    {it.etiqueta}
                                  </span>
                                )}
                              </>
                            )}
                          </button>
                          {sidebarOpen && it.detalle && (
                            <p className="pl-8 pr-2 -mt-0.5 mb-1 text-[11px] text-sidebar-foreground/70" aria-live="polite">
                              {it.detalle}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </nav>
                )}
              </>
            );
          })()}

          {/* Plantilla (demo): páginas de muestra que no son dashboards; plegadas por defecto */}
          <div className="pt-2 mt-2 border-t border-sidebar-border/60">
            <button
              type="button"
              onClick={toggleDemo}
              aria-expanded={demoOpen}
              aria-controls="grupo-plantilla-demo"
              title="Plantilla (demo): páginas de muestra"
              className={cn(navItemClass(false), 'text-sidebar-foreground/70 font-normal')}
            >
              {sidebarOpen ? (
                <>
                  <ChevronDown
                    className={cn(
                      'w-3.5 h-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none',
                      !demoOpen && '-rotate-90'
                    )}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate">Plantilla (demo)</span>
                </>
              ) : (
                <Shapes className="w-4 h-4 shrink-0" />
              )}
            </button>
            {sidebarOpen && demoOpen && (
              <nav
                id="grupo-plantilla-demo"
                className="ml-3.5 pl-2 border-l border-sidebar-border/60 space-y-0.5 my-0.5"
                aria-label="Páginas de muestra de la plantilla"
              >
                {DEMO_ITEMS.map((d) =>
                  renderPhaseNavItem({
                    keyId: d.ruta,
                    route: d.ruta,
                    isActive: activeRoute === d.ruta,
                    label: d.label,
                    Icon: d.Icon,
                    faseId: 'general',
                  })
                )}
              </nav>
            )}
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
