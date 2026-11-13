import React from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  Wrench,
  Lock,
  Crown,
  Cpu,
  AlertTriangle,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { cn } from '../lib/utils';

interface DecisionAgentItem {
  name: string;
  role: string;
  category: string;
  categoryColor: string;
  model: string;
  description: string;
  isBlocking?: boolean;
  avatarIcon: React.ReactNode;
  avatarBg: string;
}

const decisionAgents: DecisionAgentItem[] = [
  {
    name: 'Zarek · Seguridad y Costos',
    role: 'Paso 15 / 17',
    category: 'Detiene el trabajo',
    categoryColor: 'text-amber-400 bg-amber-950/80 border-amber-800/60',
    model: 'Claude 3.5 Sonnet',
    description: 'Consumo proyectado supera umbral de $40.00 en fase de diseño.',
    isBlocking: true,
    avatarIcon: <ShieldAlert className="w-4 h-4 text-amber-400" />,
    avatarBg: 'bg-amber-950/60 border-amber-800/60',
  },
  {
    name: 'Órbite · Herramientas y MCP',
    role: 'Paso 8 / 17',
    category: 'Solicitud herramienta',
    categoryColor: 'text-cyan-400 bg-cyan-950/80 border-cyan-800/60',
    model: 'Claude 3.5 Sonnet',
    description: 'Habilitar conector MCP SQLite para inspección de memoria persistente.',
    isBlocking: false,
    avatarIcon: <Wrench className="w-4 h-4 text-cyan-400" />,
    avatarBg: 'bg-cyan-950/60 border-cyan-800/60',
  },
  {
    name: 'Vane · Permisos y Guardrails',
    role: 'Paso 7 / 17',
    category: 'Aprobación requerida',
    categoryColor: 'text-purple-400 bg-purple-950/80 border-purple-800/60',
    model: 'Claude 3.5 Haiku',
    description: 'Solicitud de escritura en directorio de artefactos /dist/bundle.js.',
    isBlocking: false,
    avatarIcon: <Lock className="w-4 h-4 text-purple-400" />,
    avatarBg: 'bg-purple-950/60 border-purple-800/60',
  },
  {
    name: 'Orión · Líder Orquestador',
    role: 'Paso 2 / 17',
    category: 'Rúbrica superada',
    categoryColor: 'text-emerald-400 bg-emerald-950/80 border-emerald-800/60',
    model: 'Claude 3.5 Opus',
    description: 'Plan general de arquitectura validado con 98% de cumplimiento.',
    isBlocking: false,
    avatarIcon: <Crown className="w-4 h-4 text-emerald-400" />,
    avatarBg: 'bg-emerald-950/60 border-emerald-800/60',
  },
  {
    name: 'Tora · Ejecutor de Código',
    role: 'Paso 10 / 17',
    category: 'En ejecución',
    categoryColor: 'text-blue-400 bg-blue-950/80 border-blue-800/60',
    model: 'Claude 3.5 Sonnet',
    description: 'Construyendo el arnés de 12 agentes en TypeScript + Vite.',
    isBlocking: false,
    avatarIcon: <Cpu className="w-4 h-4 text-blue-400" />,
    avatarBg: 'bg-blue-950/60 border-blue-800/60',
  },
];

export const OverviewPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
  const isModelB = visualModel === 'model-b';
  const isModelC = visualModel === 'model-c';

  const cardBaseClass = cn(
    'transition-all duration-150',
    isModelC
      ? 'rounded-2xl bg-neutral-900/60 backdrop-blur-md border border-neutral-800/80 p-6 shadow-xl shadow-black/30'
      : isModelB
      ? 'rounded-lg bg-neutral-900/90 border border-neutral-800 p-3.5 shadow-sm'
      : 'rounded-xl bg-neutral-900/40 border border-neutral-800/80 p-5 shadow-sm'
  );

  return (
    <div className={cn('space-y-6', isModelB && 'space-y-4')}>
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1
            className={cn(
              'font-bold text-neutral-100 tracking-tight flex items-center gap-2',
              isModelB ? 'text-xl' : 'text-2xl'
            )}
          >
            <span>Oficina AI Engineering</span>
            <span className="text-blue-500 font-mono text-sm px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800/50">
              Piso 4
            </span>
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Puesto de Mando y Arnés Multi-Agente DevMinus v1.1 · Torre Corporativa
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/50 text-[11px] font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Simulación Activa · 12 Agentes
          </span>
        </div>
      </div>

      {/* 4 KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Calidad Media */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-neutral-400">
            <span className={cn('font-normal', isModelB ? 'text-[11px]' : 'text-xs')}>
              Calidad Media (Evals)
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800/60">
              <span className="text-[10px]">↗</span>
              <span>+17.6%</span>
            </div>
          </div>
          <div
            className={cn(
              'font-bold text-white tracking-tight mt-2.5',
              isModelB ? 'text-2xl font-mono' : 'text-3xl'
            )}
          >
            96.8%
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-neutral-300 font-normal">
              <span>Línea base: 79.2%</span>
              <ArrowUpRight className="w-3 h-3 text-emerald-400" />
            </div>
            <div className="text-neutral-500">Rúbricas del Loop 2 superadas</div>
          </div>
        </div>

        {/* KPI 2: Agentes en Puesto */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-neutral-400">
            <span className={cn('font-normal', isModelB ? 'text-[11px]' : 'text-xs')}>
              Agentes en Puesto
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-800/60">
              <span className="text-[10px]">●</span>
              <span>100%</span>
            </div>
          </div>
          <div
            className={cn(
              'font-bold text-white tracking-tight mt-2.5',
              isModelB ? 'text-2xl font-mono' : 'text-3xl'
            )}
          >
            12 / 12
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-neutral-300 font-normal">
              <span>3 islas + Líder Orión</span>
              <ArrowUpRight className="w-3 h-3 text-neutral-400" />
            </div>
            <div className="text-neutral-500">Sin saturación de turnos</div>
          </div>
        </div>

        {/* KPI 3: Progreso del Pipeline */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-neutral-400">
            <span className={cn('font-normal', isModelB ? 'text-[11px]' : 'text-xs')}>
              Progreso del Pipeline
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded-md border border-purple-800/60">
              <span className="text-[10px]">↘</span>
              <span>Paso 5 / 17</span>
            </div>
          </div>
          <div
            className={cn(
              'font-bold text-white tracking-tight mt-2.5',
              isModelB ? 'text-2xl font-mono' : 'text-3xl'
            )}
          >
            Diseño
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-neutral-300 font-normal">
              <span>Arquitecto en ejecución</span>
              <ArrowDownRight className="w-3 h-3 text-neutral-400" />
            </div>
            <div className="text-neutral-500">Validando arquitectura modular</div>
          </div>
        </div>

        {/* KPI 4: Bandeja de Decisiones */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-neutral-400">
            <span className={cn('font-normal', isModelB ? 'text-[11px]' : 'text-xs')}>
              Bandeja de Decisiones
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-800/60">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              <span>1 Bloqueo</span>
            </div>
          </div>
          <div
            className={cn(
              'font-bold text-white tracking-tight mt-2.5',
              isModelB ? 'text-2xl font-mono' : 'text-3xl'
            )}
          >
            4 Activas
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-amber-300 font-normal">
              <span>1 detiene el trabajo</span>
              <ArrowUpRight className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-neutral-500">Requiere intervención de Juanse</div>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Dotted Area Chart (Left) & Bandeja de Decisiones (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Dotted Area Chart (7 cols on large screens) */}
        <div className={cn(cardBaseClass, 'lg:col-span-7 flex flex-col')}>
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-neutral-100">
                  Telemetría de Ejecución: Tokens vs Latencia
                </h2>
                <div className="flex items-center gap-1 text-[10px] font-medium text-neutral-300 bg-neutral-800/80 px-1.5 py-0.5 rounded border border-neutral-700/60">
                  <span className="text-[9px]">↘</span>
                  <span>-5.2% latencia</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Curvas de consumo de tokens y tiempos de respuesta a lo largo de los 17 pasos
            </p>
          </div>

          {/* Dotted Curves Chart */}
          <div className="w-full h-[320px] mt-4 relative flex items-center justify-center">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 650 280"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="blueGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="amberGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#f97316" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              {/* Blue Area fill (Tokens k) */}
              <path
                d="M 20,280 L 20,260 C 50,230 70,120 100,120 C 130,120 160,220 190,220 C 220,220 240,160 270,160 C 300,160 320,250 350,250 C 380,250 400,90 430,90 C 460,90 490,220 520,220 C 550,220 570,130 600,130 C 620,130 635,240 650,270 L 650,280 Z"
                fill="url(#blueGlow)"
              />

              {/* Blue Dotted Curve */}
              <path
                d="M 20,260 C 50,230 70,120 100,120 C 130,120 160,220 190,220 C 220,220 240,160 270,160 C 300,160 320,250 350,250 C 380,250 400,90 430,90 C 460,90 490,220 520,220 C 550,220 570,130 600,130 C 620,130 635,240 650,270"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />

              {/* Amber Area fill (Latencia ms) */}
              <path
                d="M 20,280 L 20,275 C 50,270 70,250 100,250 C 130,250 160,265 190,265 C 220,265 240,240 270,240 C 300,240 320,270 350,270 C 380,270 400,220 430,220 C 460,220 490,265 520,265 C 550,265 570,230 600,230 C 620,230 635,260 650,275 L 650,280 Z"
                fill="url(#amberGlow)"
              />

              {/* Amber Dotted Curve */}
              <path
                d="M 20,275 C 50,270 70,250 100,250 C 130,250 160,265 190,265 C 220,265 240,240 270,240 C 300,240 320,270 350,270 C 380,270 400,220 430,220 C 460,220 490,265 520,265 C 550,265 570,230 600,230 C 620,230 635,260 650,275"
                fill="none"
                stroke="#fb923c"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-2 border-t border-neutral-800/80">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-blue-400"></span>
                <span>Tokens Consumidos (k)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-orange-400"></span>
                <span>Latencia de Ejecución (ms / 10)</span>
              </span>
            </div>
            <span className="text-neutral-500 font-mono">17 Pasos · Simulación en Vivo</span>
          </div>
        </div>

        {/* Bandeja de Decisiones & Agentes (5 cols on large screens) */}
        <div className={cn(cardBaseClass, 'lg:col-span-5 flex flex-col justify-between')}>
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-100">
                Bandeja de Decisiones & Agentes
              </h2>
              <span className="text-[10px] font-mono text-neutral-400 bg-neutral-800 px-1.5 py-0.5 rounded">
                HITL Activo
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Interacciones pendientes de revisión humana en el arnés.
            </p>
          </div>

          <div className="my-auto py-2 space-y-3.5">
            {decisionAgents.map((item, index) => (
              <div
                key={index}
                className={cn(
                  'p-2.5 rounded-lg border transition-all text-xs',
                  item.isBlocking
                    ? 'bg-amber-950/20 border-amber-800/50 hover:border-amber-700'
                    : 'bg-neutral-900/60 border-neutral-800/80 hover:border-neutral-700'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center border shrink-0',
                        item.avatarBg
                      )}
                    >
                      {item.avatarIcon}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-neutral-100 truncate">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-neutral-400 truncate">
                        {item.role} · <span className="font-mono text-neutral-300">{item.model}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={cn(
                      'px-2 py-0.5 rounded text-[9px] font-semibold border shrink-0',
                      item.categoryColor
                    )}
                  >
                    {item.category}
                  </span>
                </div>

                <p className="mt-2 text-[11px] text-neutral-300 leading-snug pl-9">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-xs">
            <span className="text-neutral-400 text-[11px]">
              Contrato: <span className="font-mono text-neutral-300">2-contrato/decisiones.md</span>
            </span>
            <button
              onClick={() => (window.location.href = 'http://localhost:5173/?concept=oficina-ai')}
              className="text-blue-400 hover:text-blue-300 text-[11px] font-medium transition cursor-pointer"
            >
              Ver en 3D ↗
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
