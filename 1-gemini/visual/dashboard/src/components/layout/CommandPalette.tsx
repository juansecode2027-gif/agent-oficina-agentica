import React, { useEffect } from 'react';
import {
  Search,
  LayoutDashboard,
  Bot,
  Repeat,
  ShieldAlert,
  Cpu,
  Award,
  DollarSign,
  Building2,
  FolderGit2,
  X,
} from 'lucide-react';
import { useDashboardStore, RouteId, AlcanceId } from '../../store/useDashboardStore';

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
  } = useDashboardStore();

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

  const sections: { id: RouteId; title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'inicio', title: 'Inicio · Panel de Control', subtitle: 'Botones de sección y Bandeja de decisiones', icon: LayoutDashboard },
    { id: 'agentes', title: '1 · Agentes', subtitle: 'Inventario de 12 agentes, shadow router y estados', icon: Bot },
    { id: 'loops', title: '2 · Loops', subtitle: '4 loops operativos, flujo orquestador y corridas', icon: Repeat },
    { id: 'arnes', title: '3 · Arnés', subtitle: 'Límites, memoria de 3 capas y checklist A1-A8 / S1-S5', icon: ShieldAlert },
    { id: 'llmops', title: '4 · LLM / LLMOps', subtitle: 'Router de modelos, latencias y guardrails', icon: Cpu },
    { id: 'evals', title: '5 · Evals', subtitle: 'Calidad histórica, rúbricas de evaluación y experimentos', icon: Award },
    { id: 'costos', title: '6 · Costos', subtitle: 'Inversión por agente, escenarios de modelo y repos', icon: DollarSign },
  ];

  const filteredSections = sections.filter(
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
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center px-4 border-b border-neutral-800 gap-3 py-3">
          <Search className="w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Buscar sección, repositorio o comando (ej. agentes, costos, evals)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
            autoFocus
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="text-neutral-500 hover:text-neutral-300 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-2">
          {/* Secciones del Dashboard */}
          <div>
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-neutral-500 tracking-wider">
              Secciones del Dashboard (Contrato v1)
            </div>
            {filteredSections.length === 0 ? (
              <div className="p-3 text-center text-xs text-neutral-500">
                No se encontraron secciones para "{searchQuery}".
              </div>
            ) : (
              filteredSections.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveRoute(s.id);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-neutral-200 hover:text-white hover:bg-neutral-800/80 transition text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                      <div>
                        <div className="font-semibold">{s.title}</div>
                        <div className="text-[11px] text-neutral-500">{s.subtitle}</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-neutral-600 font-mono">↵ Ir</span>
                  </button>
                );
              })
            )}
          </div>

          {/* Alcances y Repositorios */}
          {filteredRepos.length > 0 && (
            <div className="pt-2 border-t border-neutral-800/60">
              <div className="px-3 py-1 text-[10px] uppercase font-bold text-neutral-500 tracking-wider">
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
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-neutral-200 hover:text-white hover:bg-neutral-800/80 transition text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <FolderGit2 className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold">{r.nombre}</div>
                      <div className="text-[10px] text-neutral-500 font-mono">{r.id}{r.piso ? ` · ${r.piso}` : ''}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-neutral-500">Cambiar alcance</span>
                </button>
              ))}
            </div>
          )}

          {/* Acceso Rápido a Alcances */}
          <div className="pt-2 border-t border-neutral-800/60">
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-neutral-500 tracking-wider">
              Alcances Globales
            </div>
            <button
              onClick={() => {
                setAlcance('oficina-ai');
                setSearchOpen(false);
                setSearchQuery('');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-neutral-200 hover:text-white hover:bg-neutral-800/80 transition text-left cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>Oficina Artificial Intelligence (AI Engineering)</span>
            </button>
            <button
              onClick={() => {
                setAlcance('proyectos');
                setRepo('todos');
                setSearchOpen(false);
                setSearchQuery('');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-neutral-200 hover:text-white hover:bg-neutral-800/80 transition text-left cursor-pointer"
            >
              <FolderGit2 className="w-4 h-4 text-cyan-400" />
              <span>Proyectos · Todos los repositorios</span>
            </button>
          </div>
        </div>

        <div className="px-4 py-2 bg-neutral-950/80 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500">
          <span>Selecciona con ↵ Enter o clic</span>
          <span>Cerrar con ESC</span>
        </div>
      </div>
    </div>
  );
};
