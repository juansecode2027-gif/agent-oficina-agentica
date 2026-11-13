import React from 'react';
import { ArrowRight, Bot, Check, AlertTriangle, HelpCircle, Activity } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { formatValue } from '../../lib/DashboardDataSource';
import { getDepartmentDotColor } from '../../lib/accents';
import { cn } from '../../lib/utils';

export interface ActividadItem {
  cuando: string;
  agente: {
    id: string;
    nombre: string;
    departamento?: {
      id: string;
      nombre: string;
    };
  };
  tipo: string;
  estado: string;
  que_hizo: string | null;
  paso: string;
  corrida?: string;
  tokens: number;
  usd_equivalente_api?: number;
  ruta: {
    route: string;
    departamento?: string;
    agente?: string;
  };
}

interface ActividadAgentesPanelProps {
  actividad?: ActividadItem[];
}

// Helper para calcular tiempo relativo legible
function formatearHoraRelativa(isoString: string): string {
  try {
    const fecha = new Date(isoString);
    const ahora = new Date('2026-11-18T16:00:00-05:00'); // Fecha base del generador/contrato
    const diffMs = ahora.getTime() - fecha.getTime();
    const diffMins = Math.round(diffMs / (1000 * 60));

    if (diffMins < 0 || isNaN(diffMins)) return 'reciente';
    if (diffMins < 60) return `hace ${Math.max(diffMins, 1)} min`;
    const diffHoras = Math.round(diffMins / 60);
    if (diffHoras < 24) return `hace ${diffHoras} h`;
    const diffDias = Math.round(diffHoras / 24);
    if (diffDias === 1) return 'ayer';
    return `hace ${diffDias} días`;
  } catch {
    return 'reciente';
  }
}

export const ActividadAgentesPanel: React.FC<ActividadAgentesPanelProps> = ({
  actividad = [],
}) => {
  const { modo, navigateTo } = useDashboardStore();

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-4 shadow-xs flex flex-col justify-between">
      <div>
        {/* Encabezado */}
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <div>
            <h2 className="text-base font-bold text-text tracking-tight flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-500 animate-pulse" />
              <span>Actividad de los agentes</span>
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Últimas acciones registradas en el loop de trabajo agéntico
            </p>
          </div>
        </div>

        {/* Lista de Actividad */}
        <div className="mt-3 space-y-2.5">
          {actividad.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-border flex flex-col items-center justify-center text-center">
              <Bot className="w-8 h-8 text-text-muted mb-2 opacity-50" />
              <p className="text-xs text-text-muted max-w-xs">
                Todavía ningún agente ha trabajado. Cuando se dispare el primero, aquí verás qué hizo.
              </p>
            </div>
          ) : (
            actividad.map((act, idx) => {
              const deptId = act.agente.departamento?.id;
              const deptNombre = act.agente.departamento?.nombre || 'General';
              const dotColor = getDepartmentDotColor(deptId, modo);
              const horaRel = formatearHoraRelativa(act.cuando);

              // Iniciales del agente
              const iniciales = act.agente.nombre
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('');

              // Estado: DEVUELTO usa color de alerta; las demás ok o neutro
              const est = (act.estado || '').toLowerCase();
              const isDevuelto = est === 'devuelto';
              const isOk = est === 'ok' || est === 'hecho';

              return (
                <div
                  key={idx}
                  onClick={() => navigateTo(act.ruta as any)}
                  tabIndex={0}
                  role="link"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigateTo(act.ruta as any);
                    }
                  }}
                  className="group p-3 rounded-xl bg-surface-2/40 hover:bg-surface-2 border border-border/80 hover:border-blue-500/40 transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Avatar redondo con iniciales */}
                    <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-[11px] font-bold text-text shadow-2xs shrink-0">
                      {iniciales}
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      {/* Nombre del agente + punto de departamento + hora relativa */}
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-bold text-text truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {act.agente.nombre}
                        </span>

                        <span className="flex items-center gap-1 text-[10px] text-text-muted font-medium">
                          <span
                            className="w-[9px] h-[9px] rounded-full inline-block shadow-2xs"
                            style={{ backgroundColor: dotColor }}
                            title={`Departamento: ${deptNombre}`}
                          />
                          <span>{deptNombre}</span>
                        </span>

                        <span className="text-[10px] text-text-faint font-mono">
                          · {horaRel}
                        </span>
                      </div>

                      {/* Qué hizo + Badge de estado */}
                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className={cn(
                            'px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase tracking-wider shrink-0 border',
                            isDevuelto
                              ? 'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800'
                              : isOk
                              ? 'bg-emerald-100 text-emerald-950 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800'
                              : 'bg-surface-2 text-text-muted border-border'
                          )}
                        >
                          {act.estado.toUpperCase()}
                        </span>

                        <p className="text-xs text-text-muted truncate">
                          {act.que_hizo ? act.que_hizo : 'Sin detalle (solo cantidades)'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Tokens y acción "Ir →" */}
                  <div className="flex items-center gap-3 shrink-0 text-right">
                    <span className="text-xs font-mono font-semibold text-text">
                      {formatValue(act.tokens, 'tokens', 'entero')}
                    </span>

                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex items-center gap-0.5">
                      Ir <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Nota de privacidad al pie */}
      <div className="pt-3 border-t border-border/60 text-[11px] text-text-faint">
        Para repositorios externos solo se muestran códigos y cantidades, nunca el texto de lo que hizo el agente.
      </div>
    </div>
  );
};
