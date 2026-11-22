import React from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { formatValue } from '../../lib/DashboardDataSource';
import { getRatioColor } from '../../lib/accents';

export interface CorridaTopeItem {
  etiqueta: string;
  corrida: string;
  tokens: number;
}

export interface TokensPorCorridaData {
  tope_tokens: number;
  corridas: CorridaTopeItem[];
}

interface TokensTopePanelProps {
  data?: TokensPorCorridaData;
}

export const TokensTopePanel: React.FC<TokensTopePanelProps> = ({ data }) => {
  const { modo } = useDashboardStore();
  const isDark = modo === 'oscuro';

  const tope = data?.tope_tokens || 720000;
  const corridas = data?.corridas || [];
  const maxTokens = Math.max(tope, ...corridas.map((c) => c.tokens), 1);

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-4 shadow-xs flex flex-col justify-between">
      <div>
        {/* Encabezado */}
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <div>
            <h2 className="text-base font-bold text-text tracking-tight">
              Tokens por corrida frente al tope
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Consumo individual de cada ejecución comparado con el límite
            </p>
          </div>
        </div>

        {/* Gráfico de Barras con Línea de Tope */}
        {corridas.length === 0 ? (
          <div className="p-8 my-6 rounded-xl border border-dashed border-border flex flex-col items-center justify-center text-center">
            <p className="text-xs text-text-muted italic">
              Aún no hay corridas: nada que comparar con el tope.
            </p>
          </div>
        ) : (
          <div className="pt-2 space-y-2">
            <div className="h-44 w-full flex items-end gap-1.5 sm:gap-2 pt-6 pb-2 px-1 relative border-b border-border">
              {/* Línea discontinua en tope_tokens */}
              <div
                className="absolute left-0 right-0 border-b-2 border-dashed border-rose-500/80 dark:border-rose-400/80 z-10 pointer-events-none flex items-center justify-end pr-2"
                style={{
                  bottom: `${Math.min((tope / maxTokens) * 100, 95)}%`,
                }}
              >
                <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-surface border border-rose-500/40 text-rose-700 dark:text-rose-300 font-bold -translate-y-3 shadow-2xs">
                  Tope por trabajo: {formatValue(tope, 'tokens', 'entero')}
                </span>
              </div>

              {/* Barras de corridas */}
              {corridas.map((c, idx) => {
                const ratio = tope > 0 ? c.tokens / tope : 0;
                const colorInfo = getRatioColor(ratio, modo);
                const pctHeight = Math.min((c.tokens / maxTokens) * 100, 100);
                const tooltipText = `${c.etiqueta}: ${formatValue(c.tokens, 'tokens', 'entero')} (${Math.round(
                  ratio * 100
                )} % del tope)`;

                return (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center justify-end h-full group relative"
                  >
                    {/* Tooltip accesible on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none absolute -top-8 bg-sel text-sel-t text-[10px] font-mono px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-30">
                      {tooltipText}
                    </div>

                    <div
                      title={tooltipText}
                      className="w-full rounded-t-md transition-all duration-300 hover:brightness-110"
                      style={{
                        height: `${Math.max(pctHeight, 4)}%`,
                        backgroundColor: colorInfo.hex,
                      }}
                    />

                    <span className="text-[10px] font-mono text-text-faint mt-1.5 truncate max-w-full">
                      {c.etiqueta}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Leyenda debajo */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[10px] text-text-muted font-mono">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#3b82f640' : '#2563eb40' }} />
                  &lt; 20%
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#3b82f69e' : '#2563eb9e' }} />
                  20% – 50%
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#3b82f6' : '#2563eb' }} />
                  50% – 80%
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#f5a524' : '#a15c00' }} />
                  80% – 100%
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#f87171' : '#c0392b' }} />
                  ≥ 100%
                </span>
              </div>

              <span className="flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                <span className="w-3 border-b-2 border-dashed border-rose-500" />
                Tope máximo
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-border/60 text-[11px] text-text-faint">
        El tope garantiza que ningún agente exceda el presupuesto seguro por trabajo.
      </div>
    </div>
  );
};
