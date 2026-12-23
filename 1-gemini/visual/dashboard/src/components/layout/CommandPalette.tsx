import React, { useEffect } from 'react';
import {
  Search,
  LayoutDashboard,
  Bot,
  Repeat,
  Shield,
  Cpu,
  Award,
  DollarSign,
  Building2,
  FolderGit2,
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
  GitBranch,
  X,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../../store/useDashboardStore';

export const CommandPalette: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    setActiveRoute,
    setAlcance,
    setRepo,
    alcancesMeta,
    departamento,
    aiEngIndice,
    activeRoute,
  } = useDashboardStore();

  const isAiEngMode = departamento === 'ai-engineering' && activeRoute !== 'buenas-practicas';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      }
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const baseRoutes: { id: RouteId; title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }[] = isAiEngMode
    ? [
        ...(aiEngIndice?.dashboards || []).map((d) => ({
          id: d.ruta as RouteId,
          title:
            d.numero === 0
              ? d.titulo
              : d.numero === 19 || d.ruta === 'practicas'
              ? '19 · Cumplimiento de prácticas'
              : d.numero === 20 || d.ruta === 'agentops'
              ? '20 · AgentOps'
              : `${d.numero} · ${d.titulo}`,
          subtitle: `AI Engineering · Fase ${d.fase} · ${d.clase}`,
          icon: Cpu,
        })),
        {
          id: 'esfuerzo' as RouteId,
          title: 'Σ · Esfuerzo: sin y con framework',
          subtitle: 'Comparación de piezas por construir a mano vs. Con Langfuse',
          icon: Sparkles,
        },
      ]
    : [
    // Secciones del Contrato
    { id: 'inicio', title: 'Inicio · Panel de Control', subtitle: 'Franja de accesos y Tablero Overview', icon: LayoutDashboard },
    { id: 'agentes', title: '1 · Agentes', subtitle: 'Catálogo de 12 agentes, shadow router y fichas', icon: Bot },
    { id: 'loops', title: '2 · Loops', subtitle: '4 loops operativos, grafo de orquestación y corridas', icon: Repeat },
    { id: 'arnes', title: '3 · Arnés', subtitle: 'Límites, memoria de 3 capas y checklist A1-A8 / S1-S5', icon: Shield },
    { id: 'llmops', title: '4 · LLM y LLMOps', subtitle: 'Router de modelos, latencias y guardrails', icon: Cpu },
    { id: 'evals', title: '5 · Evals', subtitle: 'Calidad histórica, rúbricas de evaluación y experimentos', icon: Award },
    { id: 'costos', title: '6 · Costos', subtitle: 'Inversión por agente, escenarios de modelo y repos', icon: DollarSign },
    { id: 'enterprise', title: '7 · Claude Enterprise', subtitle: 'Simulación de costos por asiento y tokens API', icon: Building2 },
    { id: 'cicd', title: '12 · Pipeline CI/CD', subtitle: 'Tablero de 22 indicadores LLMOps por fase (A a T), historial y prioridades', icon: GitBranch },
    { id: 'buenas-practicas', title: '19 · Cumplimiento de prácticas', subtitle: 'Cuántas de las 63 prácticas LLMOps cumple cada departamento y qué falta primero', icon: Shield },
    { id: 'agentops', title: '20 · AgentOps', subtitle: 'Las 16 prácticas e indicadores operativos para vigilar agentes', icon: Cpu },
    { id: 'rag-documentacion', title: '21 · RAG Documentación', subtitle: 'Los 44 indicadores del RAG de documentos y la tabla de calificación', icon: Cpu },
    { id: 'rag-analisis', title: 'Observar y decidir (RAG)', subtitle: 'RAG Observability y Modo análisis en una pantalla: elige un tema, observa y decide', icon: Cpu },
    { id: 'rag-juez-detalle', title: 'Tú vs el juez', subtitle: 'Tu nota frente a la del juez, respuesta por respuesta (se abre al terminar la hoja)', icon: Cpu },

      // Páginas Demo Shadcn
      { id: 'workspaces', title: 'Workspaces', subtitle: 'Espacios de trabajo y proyectos', icon: FolderKanban },
      { id: 'product', title: 'Product Catalog', subtitle: 'Catálogo de productos y catálogo demo', icon: Box },
      { id: 'users', title: 'Users Management', subtitle: 'Gestión de usuarios del sistema', icon: Users },
      { id: 'kanban', title: 'Kanban Board', subtitle: 'Tablero operativo de tareas', icon: Kanban },
      { id: 'chat', title: 'Chat Messenger', subtitle: 'Mensajería interna del equipo', icon: MessageSquare },
      { id: 'ai-chat', title: 'AI Chat Assistant', subtitle: 'Asistente de inteligencia artificial', icon: Sparkles },
      { id: 'forms/basic', title: 'Forms / Basic Form', subtitle: 'Formulario estándar shadcn', icon: ClipboardList },
      { id: 'forms/multi-step', title: 'Forms / Multi-Step Form', subtitle: 'Formulario por pasos interactivo', icon: ClipboardList },
      { id: 'forms/sheet', title: 'Forms / Sheet & Dialog', subtitle: 'Paneles laterales y modales', icon: ClipboardList },
      { id: 'forms/advanced', title: 'Forms / Advanced Patterns', subtitle: 'Patrones avanzados de formulario', icon: ClipboardList },
      { id: 'react-query', title: 'React Query Visualizer', subtitle: 'Visualizador de estado y caché', icon: CodeXml },
      { id: 'icons', title: 'Icons Gallery', subtitle: 'Galería de iconografía lucide', icon: Shapes },
      { id: 'pro', title: 'Pro Subscription', subtitle: 'Planes e infraestructura premium', icon: Crown },
    ];

  const filteredRoutes = baseRoutes.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const proyectosAlcance = alcancesMeta?.alcances?.find((a) => a.tipo === 'proyectos');
  const repos = proyectosAlcance?.repos || [];
  const filteredRepos = repos.filter(
    (r) =>
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.nombre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl rounded-2xl bg-surface border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center px-4 border-b border-border gap-3 py-3">
          <Search className="w-4 h-4 text-text-faint" />
          <input
            type="text"
            placeholder="Buscar sección, repositorio o comando (ej. agentes, costos, evals, users)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-sm text-text placeholder:text-text-faint focus:outline-none"
            autoFocus
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="text-text-muted hover:text-text p-1 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-2">
          {/* Rutas y Secciones */}
          <div>
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-text-faint tracking-wider">
              Navegación
            </div>
            {filteredRoutes.length === 0 ? (
              <div className="p-3 text-center text-xs text-text-muted">
                No se encontraron páginas para "{searchQuery}".
              </div>
            ) : (
              filteredRoutes.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveRoute(s.id);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-text hover:bg-surface-2 transition text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform shrink-0" />
                      <div>
                        <div className="font-semibold">{s.title}</div>
                        <div className="text-[11px] text-text-muted">{s.subtitle}</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-text-faint font-mono">↵ Ir</span>
                  </button>
                );
              })
            )}
          </div>

          {/* Alcances y Repositorios */}
          {filteredRepos.length > 0 && (
            <div className="pt-2 border-t border-border">
              <div className="px-3 py-1 text-[10px] uppercase font-bold text-text-faint tracking-wider">
                Repositorios de Proyectos
              </div>
              {filteredRepos.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setAlcance('proyectos');
                    setRepo(r.id);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-text hover:bg-surface-2 transition text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <FolderGit2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div>
                      <div className="font-semibold">{r.nombre}</div>
                      <div className="text-[10px] text-text-muted font-mono">{r.id}{r.piso ? ` · ${r.piso}` : ''}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-text-faint">Cambiar alcance</span>
                </button>
              ))}
            </div>
          )}

          {/* Acceso Rápido a Alcances */}
          <div className="pt-2 border-t border-border">
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-text-faint tracking-wider">
              Alcances Globales
            </div>
            <button
              onClick={() => {
                setAlcance('oficina-ai');
                setSearchOpen(false);
                setSearchQuery('');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-text hover:bg-surface-2 transition text-left cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Oficina Artificial Intelligence (AI Engineering y LLMOps)</span>
            </button>
            <button
              onClick={() => {
                setAlcance('proyectos');
                setRepo('todos');
                setSearchOpen(false);
                setSearchQuery('');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-text hover:bg-surface-2 transition text-left cursor-pointer"
            >
              <FolderGit2 className="w-4 h-4 text-cyan-500 shrink-0" />
              <span>Proyectos · Todos los repositorios</span>
            </button>
          </div>
        </div>

        <div className="px-4 py-2 bg-surface-2 border-t border-border flex items-center justify-between text-[11px] text-text-muted">
          <span>Selecciona con ↵ Enter o clic</span>
          <span>Cerrar con ESC</span>
        </div>
      </div>
    </div>
  );
};
