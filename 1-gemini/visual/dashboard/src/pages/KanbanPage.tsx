import React, { useState } from 'react';
import {
  Layers,
  Sparkles,
  Terminal,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Bot,
  Shield,
  RefreshCw,
  Cpu,
  ArrowRight,
  User,
  Activity,
} from 'lucide-react';
import { cn } from '../lib/utils';

// Tipo de tarea adaptado al contexto real del proyecto DevMinus
interface KanbanTask {
  id: string;
  title: string;
  modulo: 'Agentes' | 'Loops' | 'Arnés' | 'LLMOps' | 'Evals';
  moduloColor: { dark: string; light: string };
  agente: string;
  prioridad: 'alta' | 'media' | 'baja';
  tiempo: string;
  meta?: string;
  progreso?: number;
}

type KanbanProposal = 'tactico' | 'studio' | 'pipeline';

export const KanbanPage: React.FC = () => {
  const [propuesta, setPropuesta] = useState<KanbanProposal>('studio');

  // Datos base compartidos entre las 3 propuestas (información esencial y concreta)
  const columns: { [key: string]: KanbanTask[] } = {
    'Por Hacer': [
      {
        id: 'DEV-01',
        title: 'Refactorizar guardrails anti-inyección en prompts',
        modulo: 'Arnés',
        moduloColor: { dark: '#fb923c', light: '#c2410c' },
        agente: 'Cora',
        prioridad: 'alta',
        tiempo: 'En cola',
        meta: 'Checklist 8/10',
      },
      {
        id: 'DEV-02',
        title: 'Calibrar umbrales de router inteligente Opus / Sonnet',
        modulo: 'LLMOps',
        moduloColor: { dark: '#e879f9', light: '#a21caf' },
        agente: 'Milos',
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
        moduloColor: { dark: '#22d3ee', light: '#0e7490' },
        agente: 'Veva',
        prioridad: 'alta',
        tiempo: 'Paso 3 de 4',
        progreso: 75,
        meta: 'Corrida #04',
      },
      {
        id: 'DEV-04',
        title: 'Verificación de rúbricas de tipado estricto en build',
        modulo: 'Evals',
        moduloColor: { dark: '#34d399', light: '#047857' },
        agente: 'Lyra',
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
        prioridad: 'alta',
        tiempo: 'Esperando OK',
        meta: 'Líder capatáz',
      },
    ],
    'Completado': [
      {
        id: 'DEV-06',
        title: 'Sincronización de tokens semánticos modo claro/oscuro',
        modulo: 'Arnés',
        moduloColor: { dark: '#fb923c', light: '#c2410c' },
        agente: 'Orion',
        prioridad: 'media',
        tiempo: 'Completado',
        meta: '0 errores',
      },
      {
        id: 'DEV-07',
        title: 'Mapeo de datos del contrato para franja de Inicio',
        modulo: 'Agentes',
        moduloColor: { dark: '#a78bfa', light: '#7c3aed' },
        agente: 'Milos',
        prioridad: 'baja',
        tiempo: 'Completado',
        meta: '6 secciones',
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Encabezado con selector de propuesta */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-text">Tablero Kanban</h1>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              3 Propuestas Visuales
            </span>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Información esencial por tarea: sin saturación, adaptada al branding de DevMinus.
          </p>
        </div>

        {/* Botones de selección de propuesta */}
        <div className="flex items-center p-1 rounded-xl bg-surface-2 border border-border">
          <button
            onClick={() => setPropuesta('studio')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer',
              propuesta === 'studio'
                ? 'bg-surface text-text shadow-xs border border-border'
                : 'text-text-muted hover:text-text'
            )}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Propuesta 1: Studio Glass</span>
          </button>

          <button
            onClick={() => setPropuesta('tactico')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer',
              propuesta === 'tactico'
                ? 'bg-surface text-text shadow-xs border border-border'
                : 'text-text-muted hover:text-text'
            )}
          >
            <Terminal className="w-3.5 h-3.5 text-purple-500" />
            <span>Propuesta 2: Táctico Minimal</span>
          </button>

          <button
            onClick={() => setPropuesta('pipeline')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer',
              propuesta === 'pipeline'
                ? 'bg-surface text-text shadow-xs border border-border'
                : 'text-text-muted hover:text-text'
            )}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-500" />
            <span>Propuesta 3: Pipeline Flujo</span>
          </button>
        </div>
      </div>

      {/* Ficha explicativa de la propuesta activa */}
      <div className="p-3.5 rounded-xl bg-surface border border-border/80 flex items-start gap-3">
        <div className="p-2 rounded-lg bg-surface-2 border border-border text-blue-500 shrink-0">
          {propuesta === 'studio' && <Sparkles className="w-4 h-4" />}
          {propuesta === 'tactico' && <Terminal className="w-4 h-4" />}
          {propuesta === 'pipeline' && <Layers className="w-4 h-4" />}
        </div>
        <div className="text-xs">
          <span className="font-semibold text-text">
            {propuesta === 'studio' && 'Propuesta 1 · Studio Glass (Ecosistema Inicio)'}
            {propuesta === 'tactico' && 'Propuesta 2 · Táctico Minimalista (Línea de Comando)'}
            {propuesta === 'pipeline' && 'Propuesta 3 · Pipeline de Flujo (Bandas de Estado & Métricas)'}
          </span>
          <p className="text-text-muted mt-0.5 leading-relaxed">
            {propuesta === 'studio' &&
              'Hereda el lenguaje visual de los botones de Inicio: pastilla con el acento del módulo, tarjeta elevada con borde tenue que reacciona al hover, avatar del agente ejecutor y píldora de estado al pie. Muy estética y limpia.'}
            {propuesta === 'tactico' &&
              'Enfoque de alta densidad técnica: tarjetas planas ultra-compactas, tipografía nítida, IDs monospace prominentes y una línea de acento superior por columna. Cero ruido ornamental para máxima rapidez mental.'}
            {propuesta === 'pipeline' &&
              'Foco en progreso operativo y entregables: cada tarjeta cuenta con una banda lateral de acento por módulo, una barra o métrica de avance clave y columnas diferenciadas sutilmente por su fase de avance.'}
          </p>
        </div>
      </div>

      {/* Renderizado de la propuesta seleccionada */}
      {propuesta === 'studio' && <KanbanStudio columns={columns} />}
      {propuesta === 'tactico' && <KanbanTactico columns={columns} />}
      {propuesta === 'pipeline' && <KanbanPipeline columns={columns} />}
    </div>
  );
};

/* =========================================================================
   PROPUESTA 1: STUDIO GLASS (Estilo Inicio / Botones del Dashboard)
   ========================================================================= */
const KanbanStudio: React.FC<{ columns: { [key: string]: KanbanTask[] } }> = ({ columns }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {Object.entries(columns).map(([colName, tasks]) => (
        <div
          key={colName}
          className="rounded-2xl bg-surface-2/40 border border-border p-3.5 flex flex-col"
        >
          {/* Cabecera de columna */}
          <div className="flex items-center justify-between pb-3 border-b border-border/70">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-text">{colName}</span>
              <span className="px-2 py-0.5 rounded-full bg-surface border border-border text-text-muted text-[11px] font-mono font-medium">
                {tasks.length}
              </span>
            </div>
          </div>

          {/* Tarjetas */}
          <div className="mt-3.5 space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="p-3.5 rounded-xl bg-surface border border-border hover:border-text-muted/40 transition-all duration-150 shadow-xs group"
              >
                {/* Header de la tarjeta: Badge de módulo + ID */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium"
                    style={{
                      backgroundColor: `${task.moduloColor.dark}18`,
                      color: task.moduloColor.dark,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: task.moduloColor.dark }}
                    />
                    {task.modulo}
                  </span>
                  <span className="text-[10px] font-mono text-text-faint">{task.id}</span>
                </div>

                {/* Título esencial */}
                <h3 className="text-xs font-medium text-text mt-2.5 leading-snug line-clamp-2">
                  {task.title}
                </h3>

                {/* Pie con agente y estado */}
                <div className="mt-3 pt-2.5 border-t border-border/60 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 text-text-muted">
                    <div className="w-4 h-4 rounded-full bg-surface-2 border border-border flex items-center justify-center text-[9px] font-bold text-text">
                      {task.agente[0]}
                    </div>
                    <span className="text-[10px] font-medium text-text-muted">{task.agente}</span>
                  </div>

                  <span className="text-[10px] font-mono text-text-faint flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {task.tiempo}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

/* =========================================================================
   PROPUESTA 2: TÁCTICO MINIMALISTA (Alta densidad, técnico, mono)
   ========================================================================= */
const KanbanTactico: React.FC<{ columns: { [key: string]: KanbanTask[] } }> = ({ columns }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 items-start font-sans">
      {Object.entries(columns).map(([colName, tasks], idx) => {
        // Línea de acento sutil según la columna
        const colAccents = ['#64748b', '#06b6d4', '#a855f7', '#10b981'];
        const accent = colAccents[idx % colAccents.length];

        return (
          <div
            key={colName}
            className="rounded-lg bg-surface border border-border p-2.5 flex flex-col"
          >
            {/* Cabecera compacta con acento superior */}
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <div
                  className="w-1.5 h-3 rounded-xs"
                  style={{ backgroundColor: accent }}
                />
                <span className="text-[11px] font-bold tracking-tight uppercase text-text">
                  {colName}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-text-muted">
                [{tasks.length}]
              </span>
            </div>

            {/* Tarjetas compactas */}
            <div className="mt-2.5 space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-2.5 rounded-md bg-surface-2/60 border border-border/80 hover:border-text-faint transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-text-muted font-bold">{task.id}</span>
                    <span
                      className="px-1.5 py-0.2 rounded text-[9px] uppercase font-semibold"
                      style={{
                        color: task.moduloColor.dark,
                        backgroundColor: `${task.moduloColor.dark}15`,
                      }}
                    >
                      {task.modulo}
                    </span>
                  </div>

                  <p className="text-xs font-normal text-text mt-1.5 leading-snug">
                    {task.title}
                  </p>

                  <div className="mt-2 pt-1.5 border-t border-border/50 flex items-center justify-between text-[10px] text-text-faint font-mono">
                    <span>@{task.agente.toLowerCase()}</span>
                    <span>{task.meta || task.tiempo}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* =========================================================================
   PROPUESTA 3: PIPELINE DE FLUJO (Bandas de módulo & foco en entregables)
   ========================================================================= */
const KanbanPipeline: React.FC<{ columns: { [key: string]: KanbanTask[] } }> = ({ columns }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {Object.entries(columns).map(([colName, tasks], idx) => {
        const bgHighlights = [
          'bg-slate-500/5',
          'bg-cyan-500/5',
          'bg-purple-500/5',
          'bg-emerald-500/5',
        ];
        const highlight = bgHighlights[idx % bgHighlights.length];

        return (
          <div
            key={colName}
            className={cn(
              'rounded-xl border border-border p-3.5 flex flex-col',
              highlight
            )}
          >
            {/* Cabecera */}
            <div className="flex items-center justify-between pb-2.5 border-b border-border">
              <span className="text-xs font-bold text-text">{colName}</span>
              <span className="px-2 py-0.5 rounded-md bg-surface border border-border text-text text-[10px] font-mono font-semibold">
                {tasks.length}
              </span>
            </div>

            {/* Tarjetas con banda lateral */}
            <div className="mt-3 space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg bg-surface border border-border shadow-2xs hover:shadow-xs transition overflow-hidden"
                  style={{
                    borderLeftWidth: '3.5px',
                    borderLeftColor: task.moduloColor.dark,
                  }}
                >
                  <div className="p-3">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-text-muted">{task.modulo}</span>
                      <span className="font-mono text-text-faint">{task.id}</span>
                    </div>

                    <h4 className="text-xs font-medium text-text mt-1.5 leading-snug">
                      {task.title}
                    </h4>

                    {/* Barra de progreso si está en proceso */}
                    {task.progreso !== undefined && (
                      <div className="mt-2.5">
                        <div className="flex justify-between text-[9px] text-text-muted font-mono mb-1">
                          <span>Progreso</span>
                          <span>{task.progreso}%</span>
                        </div>
                        <div className="w-full h-1 bg-surface-2 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${task.progreso}%`,
                              backgroundColor: task.moduloColor.dark,
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Pie esencial: responsable y meta/tiempo */}
                    <div className="mt-2.5 pt-2 border-t border-border flex items-center justify-between text-[10px]">
                      <span className="inline-flex items-center gap-1 text-text-muted">
                        <Bot className="w-3 h-3 text-text-faint" />
                        {task.agente}
                      </span>
                      {task.meta && (
                        <span className="px-1.5 py-0.5 rounded bg-surface-2 border border-border text-[9px] font-mono text-text-muted">
                          {task.meta}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
