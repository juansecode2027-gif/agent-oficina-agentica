import React from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle, Clock, ShieldAlert } from 'lucide-react';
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
  const { navigateTo } = useDashboardStore();

  return (
    <div className="rounded-xl border border-border bg-surface p-5 space-y-4 shadow-2xs flex flex-col justify-between">
      <div>
        {/* Encabezado estilo Recent Sales */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold text-text tracking-tight flex items-center gap-2">
              <span>Bandeja de decisiones</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-action text-action-t">
                {aprobaciones.length}
              </span>
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              {aprobaciones.length > 0
                ? `${aprobaciones.length} acciones esperan tu autorización esta semana.`
                : 'No hay acciones pendientes en este momento.'}
            </p>
          </div>
        </div>

        {/* Lista de Decisiones estilo Recent Sales */}
        <div className="mt-3 divide-y divide-border/60">
          {aprobaciones.length === 0 ? (
            <div className="py-8 flex flex-col items-center justify-center text-center">
              <CheckCircle2 className="w-8 h-8 text-state-ok mb-2 opacity-80" />
              <p className="text-xs text-text-muted max-w-xs">
                No hay decisiones pendientes. Todo el pipeline opera normalmente.
              </p>
            </div>
          ) : (
            aprobaciones.map((ap) => {
              const isVencida = ap.urgencia === 'vencida';
              const isPendiente = ap.urgencia === 'pendiente';
              const dias = ap.antiguedad_dias !== undefined ? ap.antiguedad_dias : 3;

              return (
                <div
                  key={ap.id}
                  onClick={() => navigateTo(ap.ruta)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigateTo(ap.ruta);
                    }
                  }}
                  className="py-3 flex items-center justify-between gap-3 group cursor-pointer hover:bg-surface-2/60 px-2 -mx-2 rounded-lg transition"
                >
                  {/* Ícono redondo a la izquierda */}
                  <div
                    className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center shrink-0 border text-xs font-bold',
                      isVencida
                        ? 'bg-state-error/10 border-state-error/30 text-state-error'
                        : isPendiente
                        ? 'bg-state-alerta/10 border-state-alerta/30 text-state-alerta'
                        : 'bg-surface-2 border-border text-text-muted'
                    )}
                  >
                    {isVencida ? (
                      <ShieldAlert className="w-4 h-4" />
                    ) : isPendiente ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                  </div>

                  {/* Nombre en negrita + línea gris debajo */}
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-semibold text-text truncate group-hover:text-action transition-colors">
                      {ap.titulo}
                    </h4>
                    <p className="text-[11px] text-text-muted truncate mt-0.5">
                      {ap.tipo} · {isVencida ? `espera hace ${dias} días` : 'espera revisión técnica'}
                    </p>
                  </div>

                  {/* Valor o insignia de estado a la derecha */}
                  <div className="text-right shrink-0">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full',
                        isVencida
                          ? 'bg-state-error text-white'
                          : isPendiente
                          ? 'bg-state-alerta text-white dark:text-neutral-950'
                          : 'border border-border text-text-muted'
                      )}
                    >
                      {isVencida ? '● Vencida' : isPendiente ? '◐ Pendiente' : '○ Sin prisa'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-border text-[11px] text-text-faint flex items-center justify-between">
        <span>Clic en cualquier decisión para resolverla</span>
        <ArrowRight className="w-3.5 h-3.5 text-text-muted" />
      </div>
    </div>
  );
};
