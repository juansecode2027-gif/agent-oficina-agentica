import React from 'react';
import { Bot, Check, AlertTriangle, ArrowRight } from 'lucide-react';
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

function formatearHoraRelativa(isoString: string): string {
  try {
    const fecha = new Date(isoString);
    const ahora = new Date('2026-11-18T16:00:00-05:00');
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
    <div className="rounded-xl border border-border bg-surface p-5 space-y-4 shadow-2xs flex flex-col justify-between">
      <div>
        {/* Encabezado estilo Recent Sales */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold text-text tracking-tight flex items-center gap-2">
              <span>Actividad de los agentes</span>
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              Se registraron {actividad.length} acciones de ejecución esta semana.
            </p>
          </div>
        </div>

        {/* Lista de Actividad estilo Recent Sales */}
        <div className="mt-3 divide-y divide-border/60">
          {actividad.length === 0 ? (
            <div className="py-8 flex flex-col items-center justify-center text-center">
              <Bot className="w-8 h-8 text-text-muted mb-2 opacity-50" />
              <p className="text-xs text-text-muted max-w-xs">
                Todavía ningún agente ha trabajado en este alcance.
              </p>
            </div>
          ) : (
            actividad.map((act, idx) => {
              const deptId = act.agente.departamento?.id;
              const deptNombre = act.agente.departamento?.nombre || 'General';
              const dotColor = getDepartmentDotColor(deptId, modo);
              const horaRel = formatearHoraRelativa(act.cuando);

              const iniciales = act.agente.nombre
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('');

              const isDevuelto = (act.estado || '').toLowerCase() === 'devuelto';

              return (
                <div
                  key={idx}
                  onClick={() => navigateTo(act.ruta as any)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigateTo(act.ruta as any);
                    }
                  }}
                  className="py-3 flex items-center justify-between gap-3 group cursor-pointer hover:bg-surface-2/60 px-2 -mx-2 rounded-lg transition"
                >
                  {/* Avatar redondo con anillo fino del color de su departamento */}
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono text-text shadow-2xs shrink-0 border"
                    style={{
                      borderColor: dotColor,
                      backgroundColor: `${dotColor}18`,
                    }}
                    title={`Departamento: ${deptNombre}`}
                  >
                    {iniciales}
                  </div>

                  {/* Nombre en negrita + línea gris debajo */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-text truncate group-hover:text-action transition-colors">
                        {act.agente.nombre}
                      </h4>
                      <span className="text-[10px] text-text-faint font-mono">
                        · {horaRel}
                      </span>
                    </div>
                    <p className="text-[11px] text-text-muted truncate mt-0.5">
                      {act.que_hizo || 'Sin detalle (solo cantidades)'}
                    </p>
                  </div>

                  {/* Valor en números tabulares a la derecha */}
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-semibold text-text tabular-nums">
                      +{formatValue(act.tokens, 'tokens', 'entero')}
                    </div>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 text-[9px] font-mono uppercase px-1.5 py-0.2 rounded mt-0.5',
                        isDevuelto
                          ? 'bg-state-alerta text-white font-bold'
                          : 'text-text-muted bg-surface-2 border border-border'
                      )}
                    >
                      {act.estado}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-border text-[11px] text-text-faint flex items-center justify-between">
        <span>Datos derivados del historial de ejecución</span>
        <ArrowRight className="w-3.5 h-3.5 text-text-muted" />
      </div>
    </div>
  );
};
