import React from 'react';
import {
  Info,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
} from 'lucide-react';
import { KPI, formatValue } from '../../lib/DashboardDataSource';
import { RouteId } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

interface PrimaryAction {
  label: string;
  onClick?: () => void;
  icon?: React.ReactNode;
}

interface SectionHeaderProps {
  routeId: RouteId;
  numero: number | null;
  titulo: string;
  pregunta: string;
  ejemplo: boolean;
  estadoDatos: 'real' | 'parcial' | 'sin-datos';
  kpis: KPI[];
  primaryAction?: PrimaryAction;
  children?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  titulo,
  pregunta,
  ejemplo,
  estadoDatos,
  kpis,
  primaryAction,
  children,
}) => {
  return (
    <div className="space-y-4">
      {/* 1. Encabezado de Página estilo Shadcn Template */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
              {titulo}
            </h1>

            {/* 5. Insignia pequeña Datos de Ejemplo con tooltip honesto */}
            {ejemplo && (
              <div
                tabIndex={0}
                role="note"
                aria-label="Datos de ejemplo"
                className="group relative inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-amber-500/60 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-medium cursor-help focus:outline-hidden focus:ring-2 focus:ring-amber-500/50 select-none"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Datos de ejemplo</span>
                <div
                  role="tooltip"
                  className="absolute left-0 top-full mt-1.5 hidden group-hover:block group-focus:block group-focus-within:block z-50 w-72 p-2.5 rounded-xl bg-surface border border-border shadow-2xl text-xs text-text font-normal normal-case pointer-events-none transition animate-in fade-in zoom-in-95"
                >
                  Estos números son inventados para probar la interfaz; los reales llegan con la primera corrida.
                </div>
              </div>
            )}

            {/* Ícono de información con tooltip que incluye pregunta y contrato */}
            <div className="relative group inline-block">
              <button
                tabIndex={0}
                className="p-1 rounded-full text-text-faint hover:text-text hover:bg-surface-2 transition cursor-help focus:outline-hidden focus:ring-2 focus:ring-action"
                aria-label={pregunta}
              >
                <Info className="w-4 h-4" />
              </button>
              <div
                role="tooltip"
                className="absolute left-0 top-full mt-1.5 hidden group-hover:block group-focus-within:block z-50 w-80 p-2.5 rounded-xl bg-surface border border-border shadow-2xl text-xs text-text font-normal normal-case pointer-events-none transition animate-in fade-in zoom-in-95"
              >
                <div className="font-semibold text-text mb-1">{pregunta}</div>
                <div className="text-[10px] text-text-muted font-mono">
                  Contrato A51 · 2-contrato/dashboard.md
                </div>
              </div>
            </div>
          </div>
          <p className="text-sm text-text-muted mt-0.5">
            {pregunta}
          </p>
        </div>

        {/* Botón de Acción Principal Naranja (como + Add User de Users) */}
        {primaryAction && (
          <button
            onClick={primaryAction.onClick}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-action hover:bg-action-hover text-action-t font-semibold text-xs transition cursor-pointer shadow-xs shrink-0 self-start sm:self-auto"
          >
            {primaryAction.icon}
            <span>{primaryAction.label}</span>
          </button>
        )}
      </div>

      {/* Franja discreta si faltan datos */}
      {!ejemplo && estadoDatos === 'parcial' && (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-2 border border-border text-text-muted text-xs">
          <Info className="w-3.5 h-3.5 text-chart-1 shrink-0" />
          <span>Sin corridas reales todavía: lo que depende de corridas aparece como —.</span>
        </div>
      )}

      {/* 3. Rejilla de Tarjetas de Indicadores (Overview Pattern) */}
      {kpis && kpis.length > 0 && (
        <div
          className={cn(
            'grid gap-4',
            kpis.length === 5
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5'
              : kpis.length === 3
              ? 'grid-cols-1 md:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          )}
        >
          {kpis.map((kpi) => {
            const isNull = kpi.valor === null || kpi.valor === undefined;
            const displayVal = formatValue(kpi.valor, kpi.unidad as any, kpi.formato as any);
            const isAlerta = kpi.estado === 'alerta';
            const isOk = kpi.estado === 'ok';
            const customTooltip = (kpi as any).tooltip;
            const customSubdetalle = (kpi as any).subdetalle;

            return (
              <div
                key={kpi.id}
                className="p-4 rounded-xl border border-border bg-surface flex flex-col justify-between shadow-2xs transition-all hover:border-text-muted/40"
              >
                {/* Parte superior: Rótulo + Cifra grande + Pastilla de tendencia */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 line-clamp-1">
                      <span className="text-xs font-medium text-text-muted">
                        {kpi.etiqueta}
                      </span>
                      {customTooltip && (
                        <div className="relative group inline-block">
                          <button
                            tabIndex={0}
                            className="text-text-faint hover:text-text cursor-help focus:outline-hidden"
                            aria-label={customTooltip}
                          >
                            <Info className="w-3 h-3" />
                          </button>
                          <div
                            role="tooltip"
                            className="absolute left-0 bottom-full mb-1.5 hidden group-hover:block group-focus:block group-focus-within:block z-50 w-64 p-2 rounded-lg bg-surface border border-border shadow-xl text-[11px] text-text font-normal normal-case pointer-events-none"
                          >
                            {customTooltip}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Pastilla de tendencia si aplica */}
                    {isAlerta ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border border-state-alerta/30 text-state-alerta">
                        <TrendingDown className="w-2.5 h-2.5" />
                        <span>atención</span>
                      </span>
                    ) : isOk && !isNull && kpi.id !== 'router-bajaria' ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border border-state-ok/30 text-state-ok">
                        <TrendingUp className="w-2.5 h-2.5" />
                        <span>óptimo</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-2">
                    <span
                      className={cn(
                        'font-mono tracking-tight tabular-nums',
                        isNull
                          ? 'text-sm text-text-faint italic font-normal'
                          : 'text-2xl sm:text-3xl font-semibold text-text'
                      )}
                    >
                      {isNull ? '—' : displayVal}
                    </span>
                  </div>
                </div>

                {/* Línea divisoria y parte inferior */}
                <div className="border-t border-border mt-3 pt-2">
                  <div className="text-xs font-semibold text-text flex items-center gap-1 line-clamp-1">
                    <span
                      className={cn(
                        'truncate',
                        isAlerta ? 'text-state-alerta' : isOk ? 'text-state-ok' : 'text-text'
                      )}
                    >
                      {kpi.detalle || 'Operación normal'}
                    </span>
                    <ArrowUpRight className="w-3 h-3 text-text-faint shrink-0" />
                  </div>
                  <span className="text-[10px] text-text-muted block mt-0.5">
                    {customSubdetalle || (isNull ? 'Aparece con la primera corrida real' : kpi.id === 'router-bajaria' ? 'Revisión por router' : 'Métrica de gobernanza activa')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Contenido complementario bajo las tarjetas (e.g. barra de modelos) */}
      {children}
    </div>
  );
};
