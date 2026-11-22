import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Bot,
  Shield,
  RefreshCw,
  Cpu,
  Sparkles,
  User,
  Activity,
  Plus,
  Filter,
  Layers,
  ArrowUpRight,
  Search,
  Check,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useDashboardStore } from '../store/useDashboardStore';

interface KanbanTask {
  id: string;
  title: string;
  modulo: 'Agentes' | 'Loops' | 'Arnés' | 'LLMOps' | 'Evals';
  moduloColor: { dark: string; light: string };
  agente: string;
  rol: string;
  prioridad: 'alta' | 'media' | 'baja';
  tiempo: string;
  meta?: string;
  progreso?: number;
}

interface ColumnConfig {
  id: string;
  title: string;
  subtitle: string;
  accent: {
    dark: string;
    light: string;
    borderDark: string;
    borderLight: string;
    bgDark: string;
    bgLight: string;
  };
  icon: React.ReactNode;
}

export const KanbanPage: React.FC = () => {
  const { modo } = useDashboardStore();
  const isLight = modo === 'claro';
  const [activeModuleFilter, setActiveModuleFilter] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const columnsConfig: ColumnConfig[] = [
    {
      id: 'Por Hacer',
      title: 'Por Hacer',
      subtitle: 'Cola y backlog priorizado',
      accent: {
        dark: '#64748b',
        light: '#475569',
        borderDark: 'border-slate-800/80',
        borderLight: 'border-slate-300',
        bgDark: 'bg-slate-900/20',
        bgLight: 'bg-slate-500/[0.04]',
      },
      icon: <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400" />,
    },
    {
      id: 'En Proceso',
      title: 'En Proceso',
      subtitle: 'Ejecución activa de agentes',
      accent: {
        dark: '#06b6d4',
        light: '#0891b2',
        borderDark: 'border-cyan-800/60',
        borderLight: 'border-cyan-300',
        bgDark: 'bg-cyan-950/20',
        bgLight: 'bg-cyan-500/[0.05]',
      },
      icon: <Activity className="w-4 h-4 text-cyan-500 animate-pulse" />,
    },
    {
      id: 'En Revisión',
      title: 'En Revisión',
      subtitle: 'Puertas de calidad y líder',
      accent: {
        dark: '#a855f7',
        light: '#9333ea',
        borderDark: 'border-purple-800/60',
        borderLight: 'border-purple-300',
        bgDark: 'bg-purple-950/20',
        bgLight: 'bg-purple-500/[0.05]',
      },
      icon: <Shield className="w-4 h-4 text-purple-500" />,
    },
    {
      id: 'Completado',
      title: 'Completado',
      subtitle: 'Verificado con rúbricas OK',
      accent: {
        dark: '#10b981',
        light: '#059669',
        borderDark: 'border-emerald-800/60',
        borderLight: 'border-emerald-300',
        bgDark: 'bg-emerald-950/20',
        bgLight: 'bg-emerald-500/[0.05]',
      },
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
    },
  ];

  const tasksData: { [key: string]: KanbanTask[] } = {
    'Por Hacer': [
      {
        id: 'DEV-01',
        title: 'Refactorizar guardrails anti-inyección en prompts',
        modulo: 'Arnés',
        moduloColor: { dark: '#fb923c', light: '#ea580c' },
        agente: 'Cora',
        rol: 'Seguridad',
        prioridad: 'alta',
        tiempo: 'En cola',
        meta: 'Checklist 8/10',
      },
      {
        id: 'DEV-02',
        title: 'Calibrar umbrales de router inteligente Opus / Sonnet',
        modulo: 'LLMOps',
        moduloColor: { dark: '#e879f9', light: '#c026d3' },
        agente: 'Milos',
        rol: 'Router',
        prioridad: 'media',
        tiempo: 'Estimado 2h',
        meta: 'Ahorro ~18%',
      },
    ],
    'En Proceso': [
      {
        id: 'DEV-03',
        title: 'Validación de corrida multi-agente en repositorio cliente',
        modulo: 'Loops',
        moduloColor: { dark: '#22d3ee', light: '#0891b2' },
        agente: 'Veva',
        rol: 'Loop Runner',
        prioridad: 'alta',
        tiempo: 'Paso 3 de 4',
        progreso: 75,
        meta: 'Corrida #04',
      },
      {
        id: 'DEV-04',
        title: 'Verificación de rúbricas de tipado estricto en build',
        modulo: 'Evals',
        moduloColor: { dark: '#34d399', light: '#059669' },
        agente: 'Lyra',
        rol: 'Evaluador',
        prioridad: 'media',
        tiempo: 'Ejecutando',
        progreso: 45,
        meta: 'Score > 85%',
      },
    ],
    'En Revisión': [
      {
        id: 'DEV-05',
        title: 'Aprobación de líder para despliegue de contrato v1.1',
        modulo: 'Agentes',
        moduloColor: { dark: '#a78bfa', light: '#7c3aed' },
        agente: 'Orion',
        rol: 'Líder capatáz',
        prioridad: 'alta',
        tiempo: 'Esperando OK',
        meta: 'Puerta final',
      },
    ],
    'Completado': [
      {
        id: 'DEV-06',
        title: 'Sincronización de tokens semánticos modo claro/oscuro',
        modulo: 'Arnés',
        moduloColor: { dark: '#fb923c', light: '#ea580c' },
        agente: 'Orion',
        rol: 'Líder',
        prioridad: 'media',
        tiempo: 'Verificado',
        meta: '0 errores',
      },
      {
        id: 'DEV-07',
        title: 'Mapeo de datos del contrato para franja de Inicio',
        modulo: 'Agentes',
        moduloColor: { dark: '#a78bfa', light: '#7c3aed' },
        agente: 'Milos',
        rol: 'Ingeniería',
        prioridad: 'baja',
        tiempo: 'Verificado',
        meta: '6 secciones',
      },
    ],
  };

  // Filtrado de tareas
  const filteredTasks = (colName: string): KanbanTask[] => {
    const list = tasksData[colName] || [];
    return list.filter((task) => {
      const matchModule =
        activeModuleFilter === 'todos' ||
        task.modulo.toLowerCase() === activeModuleFilter.toLowerCase();
      const matchSearch =
        !searchQuery ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.agente.toLowerCase().includes(searchQuery.toLowerCase());
      return matchModule && matchSearch;
    });
  };

  const totalTareas = Object.values(tasksData).flat().length;
  const enProceso = tasksData['En Proceso'].length;
  const enRevision = tasksData['En Revisión'].length;
  const completadas = tasksData['Completado'].length;

  return (
    <div className="space-y-6">
      {/* Encabezado Principal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-text">
              Tablero Kanban Operativo
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25">
              Pipeline de Flujo
            </span>
          </div>
          <p className="text-xs text-text-muted mt-1">
            Supervisión visual de tareas por módulo y etapa de ciclo de vida de los 12 agentes.
          </p>
        </div>

        {/* Indicadores Ejecutivos Rápidos */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-surface border border-border shadow-2xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-xs text-text-muted">Activas:</span>
            <span className="text-xs font-bold font-mono text-text">{enProceso}</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-surface border border-border shadow-2xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            <span className="text-xs text-text-muted">En Revisión:</span>
            <span className="text-xs font-bold font-mono text-text">{enRevision}</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-surface border border-border shadow-2xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-text-muted">Completadas:</span>
            <span className="text-xs font-bold font-mono text-text">{completadas}</span>
          </div>
        </div>
      </div>

      {/* Barra de Filtros y Módulos con Color */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-surface border border-border shadow-xs">
        {/* Filtros por Módulo */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-text-muted mr-1.5 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Módulo:
          </span>

          <button
            onClick={() => setActiveModuleFilter('todos')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer',
              activeModuleFilter === 'todos'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-surface-2 text-text-muted hover:text-text border border-border'
            )}
          >
            Todos ({totalTareas})
          </button>

          <button
            onClick={() => setActiveModuleFilter('arnés')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5',
              activeModuleFilter === 'arnés'
                ? 'bg-orange-500 text-white shadow-2xs font-semibold'
                : 'bg-orange-500/10 text-orange-600 dark:text-orange-400 hover:bg-orange-500/20 border border-orange-500/20'
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
            Arnés
          </button>

          <button
            onClick={() => setActiveModuleFilter('loops')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5',
              activeModuleFilter === 'loops'
                ? 'bg-cyan-500 text-white shadow-2xs font-semibold'
                : 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/20'
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
            Loops
          </button>

          <button
            onClick={() => setActiveModuleFilter('llmops')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5',
              activeModuleFilter === 'llmops'
                ? 'bg-fuchsia-500 text-white shadow-2xs font-semibold'
                : 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 hover:bg-fuchsia-500/20 border border-fuchsia-500/20'
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-500" />
            LLMOps
          </button>

          <button
            onClick={() => setActiveModuleFilter('evals')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5',
              activeModuleFilter === 'evals'
                ? 'bg-emerald-500 text-white shadow-2xs font-semibold'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Evals
          </button>

          <button
            onClick={() => setActiveModuleFilter('agentes')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5',
              activeModuleFilter === 'agentes'
                ? 'bg-purple-600 text-white shadow-2xs font-semibold'
                : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 border border-purple-500/20'
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            Agentes
          </button>
        </div>

        {/* Búsqueda rápida */}
        <div className="relative w-full sm:w-60">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
          <input
            type="text"
            placeholder="Buscar por ID, título o agente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-surface-2 border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:border-blue-500 transition"
          />
        </div>
      </div>

      {/* Grilla del Tablero Kanban (Pipeline con Bandas de Color) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {columnsConfig.map((col) => {
          const tasks = filteredTasks(col.id);
          const colAccent = isLight ? col.accent.light : col.accent.dark;

          return (
            <div
              key={col.id}
              className={cn(
                'rounded-2xl border flex flex-col transition-colors duration-200 overflow-hidden shadow-xs',
                col.accent.bgLight,
                'dark:' + col.accent.bgDark,
                col.accent.borderLight,
                'dark:' + col.accent.borderDark
              )}
            >
              {/* Barra superior de acento estructural de columna */}
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: colAccent }}
              />

              {/* Cabecera de Columna */}
              <div className="p-3.5 pb-3 border-b border-border/70 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-surface border border-border shadow-2xs">
                    {col.icon}
                  </div>
                  <div>
                    <h2 className="text-xs font-bold text-text leading-tight">
                      {col.title}
                    </h2>
                    <span className="text-[10px] text-text-muted">
                      {col.subtitle}
                    </span>
                  </div>
                </div>

                <span
                  className="px-2 py-0.5 rounded-full text-xs font-mono font-bold shadow-2xs"
                  style={{
                    backgroundColor: `${colAccent}20`,
                    color: colAccent,
                  }}
                >
                  {tasks.length}
                </span>
              </div>

              {/* Contenedor de Tarjetas */}
              <div className="p-3 space-y-3 min-h-[360px]">
                {tasks.length === 0 ? (
                  <div className="h-32 flex flex-col items-center justify-center text-center p-4 border border-dashed border-border/70 rounded-xl bg-surface/40">
                    <span className="text-[11px] text-text-muted italic">
                      Sin tareas en esta etapa
                    </span>
                  </div>
                ) : (
                  tasks.map((task) => {
                    const taskColor = isLight ? task.moduloColor.light : task.moduloColor.dark;

                    return (
                      <div
                        key={task.id}
                        className="rounded-xl bg-surface border border-border hover:border-text-muted/40 transition-all duration-200 shadow-2xs hover:shadow-md hover:-translate-y-0.5 group overflow-hidden"
                        style={{
                          borderLeftWidth: '4px',
                          borderLeftColor: taskColor,
                        }}
                      >
                        <div className="p-3.5 space-y-2.5">
                          {/* Cabecera de la tarjeta: Badge de módulo + ID */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide"
                              style={{
                                backgroundColor: `${taskColor}18`,
                                color: taskColor,
                              }}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: taskColor }}
                              />
                              {task.modulo}
                            </span>

                            <span className="px-1.5 py-0.5 rounded bg-surface-2 border border-border text-[10px] font-mono font-medium text-text-muted">
                              {task.id}
                            </span>
                          </div>

                          {/* Título de la tarea */}
                          <h3 className="text-xs font-semibold text-text leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {task.title}
                          </h3>

                          {/* Barra de Progreso dinámica para tareas en proceso */}
                          {task.progreso !== undefined && (
                            <div className="pt-1">
                              <div className="flex justify-between items-center text-[10px] text-text-muted font-mono mb-1">
                                <span className="text-text-faint">Avance del loop</span>
                                <span className="font-bold text-text">{task.progreso}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-surface-2 rounded-full overflow-hidden border border-border/60">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{
                                    width: `${task.progreso}%`,
                                    backgroundColor: taskColor,
                                  }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Pie de tarjeta: Agente asignado y meta/tiempo */}
                          <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
                            {/* Agente responsable */}
                            <div className="flex items-center gap-1.5">
                              <div
                                className="w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-bold text-white shadow-2xs"
                                style={{ backgroundColor: taskColor }}
                                title={`${task.agente} (${task.rol})`}
                              >
                                {task.agente[0]}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[10px] font-medium text-text leading-none">
                                  {task.agente}
                                </span>
                                <span className="text-[9px] text-text-faint leading-none mt-0.5">
                                  {task.rol}
                                </span>
                              </div>
                            </div>

                            {/* Meta o tiempo de ciclo */}
                            <div className="flex items-center gap-1">
                              {task.meta ? (
                                <span className="px-2 py-0.5 rounded-md bg-surface-2 border border-border text-[10px] font-mono text-text font-medium">
                                  {task.meta}
                                </span>
                              ) : (
                                <span className="text-[10px] font-mono text-text-faint flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {task.tiempo}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
