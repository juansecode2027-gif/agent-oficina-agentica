import React, { useEffect } from 'react';
import {
  PanelLeft,
  Search,
  Moon,
  Sun,
  Bell,
  Building2,
  ChevronRight,
  Compass,
  MessageSquare,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';
import { useChatRagStore } from '../chat-rag/chatRagStore';

// Fase de cada dashboard de la vista general, para mostrarla en las migas de pan (igual que la zona DASHBOARDS)
const FASE_GENERAL: Partial<Record<RouteId, string>> = {
  agentes: 'Build',
  loops: 'Build',
  arnes: 'Build',
  evals: 'Test',
  cicd: 'Deploy',
  llmops: 'Monitor',
  agentops: 'Monitor',
  'rag-documentacion': 'Monitor',
  'rag-analisis': 'Monitor',
  'rag-juez-detalle': 'Monitor',
  costos: 'Govern',
  enterprise: 'Govern',
  'buenas-practicas': 'Govern',
};

export const AppHeader: React.FC = () => {
  const { abierto: chatAbierto, abrir: abrirChat, cerrar: cerrarChat } = useChatRagStore();

  // Atajo Ctrl+J / ⌘J para abrir o cerrar el Chat RAG desde cualquier dashboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'j' || e.key === 'J')) {
        e.preventDefault();
        if (useChatRagStore.getState().abierto) cerrarChat();
        else abrirChat();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [abrirChat, cerrarChat]);

  const {
    activeRoute,
    setActiveRoute,
    alcance,
    setAlcance,
    modo,
    toggleModo,
    toggleSidebar,
    setSearchOpen,
    departamento,
    setDepartamento,
    exitDepartamentoMode,
  } = useDashboardStore();

  const isDark = modo === 'oscuro';
  const isAiEngMode = departamento === 'ai-engineering' && activeRoute !== 'buenas-practicas';

  const routeNames: Record<RouteId, string> = {
    inicio: 'Inicio',
    overview: 'Overview',
    agentes: '1 · Agentes',
    loops: '2 · Loops',
    arnes: '3 · Arnés',
    llmops: '4 · LLM y LLMOps',
    evals: '5 · Evals',
    costos: '6 · Costos',
    enterprise: '7 · Claude Enterprise',
    panel: '8 · Panel de agentes',
    archivador: '9 · Archivador',
    decisiones: '10 · Decisiones',
    tablero: '11 · Tablero',
    cicd: '12 · Pipeline CI/CD',
    memoria: '13 · Memoria y Evals',
    versiones: '14 · Versiones',
    trazas: '15 · Trazas y alertas',
    avance: '16 · Avance',
    calidad: '17 · Calidad contra costo',
    eficiencia: '18 · Eficiencia',
    practicas: '19 · Buenas prácticas',
    'buenas-practicas': '19 · Buenas prácticas',
    agentops: '20 · AgentOps',
    'rag-documentacion': '21 · RAG Documentación',
    'rag-analisis': 'Modo análisis del RAG',
    'rag-juez-detalle': 'Tú vs el juez',
    esfuerzo: 'Σ · Esfuerzo',
    workspaces: 'Workspaces',
    product: 'Product',
    users: 'Users',
    kanban: 'Kanban',
    chat: 'Chat',
    'ai-chat': 'AI Chat',
    'forms/basic': 'Basic Form',
    'forms/multi-step': 'Multi-Step Form',
    'forms/sheet': 'Sheet & Dialog',
    'forms/advanced': 'Advanced Patterns',
    'react-query': 'React Query',
    icons: 'Icons',
    pro: 'Pro',
  };

  const deptNames: Record<string, string> = {
    'ai-engineering': 'AI Engineering y LLMOps',
    'frontend-ux': 'Frontend y UX',
    'backend-apis': 'Backend y APIs',
    'datos-sql': 'Datos y SQL',
    'marketing-digital': 'Marketing digital',
    'recepcion-triaje': 'Recepción y triaje',
    'costos-eficiencia': 'Costos y eficiencia',
    'devops-cloud': 'DevOps y LLMOps de producción',
  };

  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20 backdrop-blur-md bg-surface/90 transition-colors">
      {/* Izquierda: Botón móvil (en escritorio el control único vive en AppSidebar), enlace a 3D Office y Migas de Pan */}
      <div className="flex items-center gap-3 min-w-0">
        {/* En móvil (< md) abre el cajón flotante; en escritorio el botón único está sobre la izquierda en AppSidebar */}
        <button
          onClick={toggleSidebar}
          className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition cursor-pointer"
          title="Alternar barra lateral (Ctrl+B)"
          aria-label="Alternar barra lateral"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-border md:hidden" />

        {/* Retorno al Campus 3D (Vista General) */}
        <a
          href="http://localhost:5173/?concept=concept4&ir=general"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-text-muted hover:text-text hover:bg-surface-2 border border-border transition cursor-pointer whitespace-nowrap shrink-0"
          title="Ver Campus 3D (Vista General: Sovereign Cyber-Foundry)"
        >
          <Compass className="w-3.5 h-3.5 text-action shrink-0" />
          <span>Campus 3D</span>
        </a>

        {/* Retorno a la Oficina 3D */}
        <a
          href="http://localhost:5173/?concept=oficina-ai"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-text-muted hover:text-text hover:bg-surface-2 border border-border transition cursor-pointer whitespace-nowrap shrink-0"
          title="Regresar a la Oficina 3D interactiva"
        >
          <Building2 className="w-3.5 h-3.5 text-action shrink-0" />
          <span>Oficina 3D</span>
        </a>

        {/* Migas de pan navegables: idénticas en los dos modos (última en negrita, demás en gris) */}
        {isAiEngMode ? (
          <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-xs min-w-0">
            <button
              onClick={exitDepartamentoMode}
              className="text-text-muted hover:text-text font-medium transition cursor-pointer hidden sm:inline"
              title="Volver al dashboard general"
            >
              Oficina AI
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-text-faint shrink-0 hidden sm:inline" />
            <button
              onClick={() => setActiveRoute('inicio')}
              className="text-text-muted hover:text-text font-medium transition cursor-pointer truncate max-w-[140px] sm:max-w-none"
            >
              AI Engineering
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-text-faint shrink-0" />
            <span className="text-text font-bold truncate">
              {routeNames[activeRoute] || activeRoute}
            </span>
          </nav>
        ) : (
          <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-xs min-w-0 whitespace-nowrap overflow-hidden">
            <button
              onClick={() => setAlcance('oficina-ai')}
              className="text-text-muted hover:text-text font-medium transition cursor-pointer"
            >
              {alcance === 'oficina-ai' ? 'Oficina AI' : 'Proyectos'}
            </button>

            <ChevronRight className="w-3.5 h-3.5 text-text-faint shrink-0" />

            {!departamento && FASE_GENERAL[activeRoute] && (
              <>
                <span className="text-text-muted font-medium hidden sm:inline">
                  {FASE_GENERAL[activeRoute]}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-text-faint shrink-0 hidden sm:inline" />
              </>
            )}

            <button
              onClick={() => {
                if (
                  (activeRoute === 'agentes' ||
                    activeRoute === 'loops' ||
                    activeRoute === 'buenas-practicas') &&
                  departamento
                ) {
                  setDepartamento(null);
                }
              }}
              className={cn(
                'transition cursor-pointer',
                departamento
                  ? 'text-text-muted hover:text-text font-medium'
                  : 'text-text font-bold'
              )}
            >
              {routeNames[activeRoute] || activeRoute}
            </button>

            {(activeRoute === 'agentes' ||
              activeRoute === 'loops' ||
              activeRoute === 'buenas-practicas') &&
              departamento && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-text-faint shrink-0" />
                  <span className="text-text font-bold">
                    {deptNames[departamento] || departamento}
                  </span>
                </>
              )}
          </nav>
        )}
      </div>

      {/* Derecha: Búsqueda ⌘K, Modo Oscuro/Claro, Campana con Decisiones, Menú Usuario */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Buscador estilo template con ⌘ K */}
        <button
          onClick={() => setSearchOpen(true)}
          className={cn('hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-2/70 border border-border text-text-muted hover:text-text hover:border-text-muted transition cursor-pointer text-xs', chatAbierto ? 'w-36' : 'w-44 md:w-56')}
          title="Abrir buscador global"
        >
          <Search className="w-3.5 h-3.5 text-text-faint shrink-0" />
          <span className="flex-1 text-left truncate">Buscar...</span>
          <kbd className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-text-faint bg-surface border border-border rounded">
            ⌘K
          </kbd>
        </button>

        {/* RAG y Observability: la acción principal de la barra, siempre visible y con el naranja de marca.
            Abre el Chat RAG, que tiene las pestañas Consulta y RAG Observability (A111). */}
        <button
          type="button"
          onClick={() => (chatAbierto ? cerrarChat() : abrirChat())}
          aria-expanded={chatAbierto}
          aria-label="RAG y Observability: preguntar al RAG o ver RAG Observability"
          title="Preguntar al RAG o ver RAG Observability · Ctrl+J"
          className={cn(
            'h-9 flex items-center gap-2 px-2.5 sm:px-3.5 rounded-lg bg-action text-action-t text-xs sm:text-sm font-semibold shadow-xs ring-2 ring-action/25 transition cursor-pointer hover:brightness-110 focus-visible:outline-hidden focus-visible:ring-action/60',
            chatAbierto && 'ring-action/60'
          )}
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span className={cn('whitespace-nowrap', chatAbierto ? 'hidden' : 'hidden sm:inline')}>RAG y Observability</span>
          <kbd className={cn(chatAbierto ? 'hidden' : 'hidden lg:inline-flex', 'items-center px-1.5 py-0.5 text-[10px] font-mono rounded bg-black/15 border border-white/25')}>
            ⌘J
          </kbd>
        </button>

        {/* Alternador de Modo Claro / Oscuro */}
        <button
          onClick={toggleModo}
          aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 border border-border transition cursor-pointer"
          title={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-text-muted" />}
        </button>

        {/* Campana con el número de decisiones que esperan (3 en badge naranja de acción) */}
        <button
          onClick={() => setActiveRoute('inicio')}
          className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 border border-border transition cursor-pointer relative"
          title="3 decisiones esperan tu aprobación"
          aria-label="3 decisiones pendientes"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-action text-action-t text-[10px] font-mono font-bold flex items-center justify-center shadow-xs">
            3
          </span>
        </button>

        {/* Avatar de Usuario de ejemplo */}
        <div
          className="w-8 h-8 rounded-lg overflow-hidden border border-border bg-surface-2 flex items-center justify-center text-xs font-bold font-mono text-text hover:border-action transition cursor-pointer ml-1"
          title="Usuario de ejemplo (usuario@ejemplo.com)"
        >
          UE
        </div>
      </div>
    </header>
  );
};
