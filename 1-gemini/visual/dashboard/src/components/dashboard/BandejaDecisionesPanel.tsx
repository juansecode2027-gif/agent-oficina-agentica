import React from 'react';
import { ArrowRight, Inbox, CheckCircle2 } from 'lucide-react';
import { useDashboardStore, RouteId } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

export interface AprobacionItem {
  id: string;
  tipo: string;
  titulo: string;
  desde: string;
  antiguedad_dias?: number;
  urgencia: 'vencida' | 'pendiente' | 'sin-prisa';
  ruta: RouteId | string;
}

interface BandejaDecisionesPanelProps {
  aprobaciones?: AprobacionItem[];
}

export const BandejaDecisionesPanel: React.FC<BandejaDecisionesPanelProps> = ({
  aprobaciones = [],
}) => {
  const { modo, navigateTo } = useDashboardStore();
  const isDark = modo === 'oscuro';

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-4 shadow-xs flex flex-col justify-between">
      <div>
        {/* Encabezado */}
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <div>
            <h2 className="text-base font-bold text-text tracking-tight flex items-center gap-2">
              <span>Bandeja de decisiones</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/30">
                {aprobaciones.length}
              </span>
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Acciones que esperan tu autorización para continuar
            </p>
          </div>
        </div>

        {/* Leyenda sobre la lista */}
        <div className="pt-2.5 pb-1 flex flex-wrap items-center gap-3 text-[10px] font-mono text-text-muted">
          <span className="flex items-center gap-1 text-rose-700 dark:text-rose-400 font-semibold">
            <span>●</span> Vencida (más de 3 días)
          </span>
          <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
            <span>◐</span> Pendiente
          </span>
          <span className="flex items-center gap-1 text-text-faint">
            <span>○</span> Sin prisa
          </span>
        </div>

        {/* Lista de Decisiones */}
        <div className="mt-3 space-y-2.5">
          {aprobaciones.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-border flex flex-col items-center justify-center text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2 opacity-80" />
              <p className="text-xs text-text-muted max-w-xs">
                No hay nada esperándote. Cuando un agente necesite una decisión, aparecerá aquí.
              </p>
            </div>
          ) : (
            aprobaciones.map((ap) => {
              const isVencida = ap.urgencia === 'vencida';
              const isPendiente = ap.urgencia === 'pendiente';

              // Color y texto de urgencia
              let borderLeftColor = isDark ? '#71717a' : '#94a3b8'; // sin-prisa
              let urgenciaTexto = `○ Sin prisa`;
              let urgenciaClase = 'text-text-faint';

              if (isVencida) {
                borderLeftColor = isDark ? '#f87171' : '#c0392b';
                const dias = ap.antiguedad_dias !== undefined ? ap.antiguedad_dias : 3;
                urgenciaTexto = `● Vencida · hace ${dias} días`;
                urgenciaClase = 'text-rose-700 dark:text-rose-400 font-bold';
              } else if (isPendiente) {
                borderLeftColor = isDark ? '#f5a524' : '#a15c00';
                urgenciaTexto = `◐ Pendiente`;
                urgenciaClase = 'text-amber-700 dark:text-amber-400 font-semibold';
              }

              return (
                <div
                  key={ap.id}
                  onClick={() => navigateTo(ap.ruta)}
                  tabIndex={0}
                  role="link"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigateTo(ap.ruta);
                    }
                  }}
                  className={cn(
                    'group p-3 rounded-xl border border-border transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 shadow-2xs hover:shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                    isVencida
                      ? 'bg-rose-500/[0.06] hover:bg-rose-500/[0.1] border-rose-300/60 dark:border-rose-900/40'
                      : 'bg-surface hover:bg-surface-2'
                  )}
                  style={{
                    borderLeftWidth: '4px',
                    borderLeftColor: borderLeftColor,
                  }}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.2 rounded bg-surface-2 border border-border text-text-muted font-bold">
                        {ap.tipo}
                      </span>
                      <span className={cn('text-[11px] font-mono', urgenciaClase)}>
                        {urgenciaTexto}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-text leading-snug truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {ap.titulo}
                    </h4>
                  </div>

                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex items-center gap-0.5 shrink-0">
                    Ir <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-border/60 text-[11px] text-text-faint">
        Haz clic en cualquier decisión para ir al módulo correspondiente y resolverla.
      </div>
    </div>
  );
};
