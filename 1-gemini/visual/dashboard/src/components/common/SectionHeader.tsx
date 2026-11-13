import React from 'react';
import { AlertTriangle, Info, ArrowUpRight } from 'lucide-react';
import { KPI, formatValue } from '../../lib/DashboardDataSource';
import { ROUTE_ACCENTS, getStatusBadge } from '../../lib/accents';
import { RouteId } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

interface SectionHeaderProps {
  routeId: RouteId;
  numero: number | null;
  titulo: string;
  pregunta: string;
  ejemplo: boolean;
  estadoDatos: 'real' | 'parcial' | 'sin-datos';
  kpis: KPI[];
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  routeId,
  numero,
  titulo,
  pregunta,
  ejemplo,
  estadoDatos,
  kpis,
}) => {
  const accent = ROUTE_ACCENTS[routeId] || ROUTE_ACCENTS.inicio;

  return (
    <div className="space-y-4">
      {/* 1. Franja clara y visible de Datos de Ejemplo */}
      {ejemplo && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-amber-500/15 border-2 border-amber-500/40 text-amber-950 dark:text-amber-200 text-xs font-semibold shadow-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="flex-1">
            <span>Datos de ejemplo: estos números son inventados para comprobar la interfaz antes de que Claude entregue los datos reales.</span>
          </div>
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-[10px] font-mono uppercase tracking-wider text-amber-900 dark:text-amber-300">
            Simulación
          </span>
        </div>
      )}

      {/* Aviso de datos parciales cuando ejemplo es false */}
      {!ejemplo && estadoDatos === 'parcial' && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-900 dark:text-blue-200 text-xs font-medium">
          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>Datos parciales: la fábrica está operando y algunas métricas históricas aún se están consolidando.</span>
        </div>
      )}

      {/* Encabezado con número, título, acento y pregunta del contrato */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            {numero !== null && (
              <span
                className="w-6 h-6 rounded-md flex items-center justify-center font-mono font-bold text-xs text-white shadow-xs"
                style={{ backgroundColor: accent.darkHex }}
              >
                {numero}
              </span>
            )}
            <h1 className="text-2xl font-bold tracking-tight text-text">
              {titulo}
            </h1>
          </div>
          <p className="text-xs text-text-muted mt-1 font-medium">
            {pregunta}
          </p>
        </div>

        <div className="text-[11px] font-mono text-text-faint">
          Contrato A51 · 2-contrato/dashboard.md
        </div>
      </div>

      {/* Fila estándar de KPIs de la sección */}
      {kpis && kpis.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {kpis.map((kpi) => {
            const status = getStatusBadge(kpi.estado);
            const isNull = kpi.valor === null || kpi.valor === undefined;
            const displayVal = formatValue(kpi.valor, kpi.unidad, kpi.formato);

            return (
              <div
                key={kpi.id}
                className="p-4 rounded-xl border bg-surface border-border hover:border-text-faint transition-colors shadow-xs flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-text-muted line-clamp-1">
                    {kpi.etiqueta}
                  </span>
                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 shrink-0',
                      status.classes
                    )}
                    title={`Estado: ${status.label}`}
                  >
                    <span>{status.icon}</span>
                    <span className="text-[9px] uppercase font-mono">{status.label}</span>
                  </span>
                </div>

                <div className="mt-2.5">
                  <div
                    className={cn(
                      'font-bold tracking-tight',
                      isNull
                        ? 'text-sm text-text-faint font-mono italic'
                        : 'text-2xl text-text'
                    )}
                  >
                    {displayVal}
                  </div>
                </div>

                {kpi.detalle && (
                  <div className="mt-2 pt-2 border-t border-border/70 text-[11px] text-text-faint flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3 shrink-0 text-text-muted" />
                    <span className="truncate">{kpi.detalle}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
