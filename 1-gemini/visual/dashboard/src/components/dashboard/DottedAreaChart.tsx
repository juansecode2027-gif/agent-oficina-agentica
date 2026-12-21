import React from 'react';
import { cn } from '../../lib/utils';
import { ExplicacionIndicador, type Explicacion } from '../common/ExplicacionIndicador';

export interface DataPoint {
  label: string;
  value1: number;
  value2?: number;
}

interface DottedAreaChartProps {
  data: DataPoint[];
  title?: string;
  subtitle?: string;
  trendText?: string;
  trendPositive?: boolean;
  serie1Name?: string;
  serie2Name?: string;
  height?: number;
  limite?: number;
  limiteLabel?: string;
  /** Letrero del título (A116) */
  explicacion?: Explicacion;
}

export const DottedAreaChart: React.FC<DottedAreaChartProps> = ({
  data,
  title,
  subtitle,
  trendText,
  trendPositive = true,
  serie1Name = 'Tokens',
  serie2Name,
  height = 180,
  limite,
  limiteLabel,
  explicacion,
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-text-faint italic border border-dashed border-border rounded-xl">
        Sin datos para la gráfica
      </div>
    );
  }

  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.value1, d.value2 ?? 0)),
    limite ?? 0,
    1
  );

  const paddingLeft = 36;
  const paddingRight = 16;
  const paddingTop = 20;
  const paddingBottom = 28;
  const viewBoxWidth = 600;
  const viewBoxHeight = height;

  const chartW = viewBoxWidth - paddingLeft - paddingRight;
  const chartH = viewBoxHeight - paddingTop - paddingBottom;

  const getX = (idx: number) => {
    if (data.length <= 1) return paddingLeft + chartW / 2;
    return paddingLeft + (idx / (data.length - 1)) * chartW;
  };

  const getY = (val: number) => {
    return paddingTop + chartH - (val / maxVal) * chartH;
  };

  // Generador de curvas Bezier suaves (spline)
  const buildSmoothPath = (values: number[]) => {
    const points = values.map((v, i) => ({ x: getX(i), y: getY(v) }));
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      path += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return path;
  };

  const path1 = buildSmoothPath(data.map((d) => d.value1));
  const area1 =
    data.length > 0
      ? `${path1} L ${getX(data.length - 1)} ${paddingTop + chartH} L ${getX(0)} ${
          paddingTop + chartH
        } Z`
      : '';

  const hasSerie2 = data.some((d) => d.value2 !== undefined);
  const path2 = hasSerie2 ? buildSmoothPath(data.map((d) => d.value2 ?? 0)) : '';
  const area2 =
    hasSerie2 && data.length > 0
      ? `${path2} L ${getX(data.length - 1)} ${paddingTop + chartH} L ${getX(0)} ${
          paddingTop + chartH
        } Z`
      : '';

  const limiteY = limite !== undefined ? getY(limite) : null;

  return (
    <div className="space-y-3">
      {/* Encabezado de la Gráfica estilo Overview */}
      {(title || subtitle) && (
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              {title && (
                <h4 className="text-sm font-semibold text-text tracking-tight">
                  <ExplicacionIndicador explicacion={explicacion}>{title}</ExplicacionIndicador>
                </h4>
              )}
              {trendText && (
                <span
                  className={cn(
                    'px-1.5 py-0.2 rounded-full text-[10px] font-mono font-semibold border',
                    trendPositive
                      ? 'border-state-ok/40 text-state-ok bg-state-ok/5'
                      : 'border-state-alerta/40 text-state-alerta bg-state-alerta/5'
                  )}
                >
                  {trendText}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>
            )}
          </div>

          {/* Leyenda de Series */}
          <div className="flex items-center gap-3 text-[11px] font-mono text-text-muted">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-chart-1 inline-block" />
              <span>{serie1Name}</span>
            </span>
            {hasSerie2 && serie2Name && (
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-chart-2 inline-block" />
                <span>{serie2Name}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* SVG Canvas con Patrón de Puntos y Curvas */}
      <div className="w-full relative overflow-hidden rounded-lg bg-surface border border-border/60 p-2">
        <svg
          viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            {/* Patrón de puntos para la Serie 1 (--chart-1 azul) */}
            <pattern
              id="dotPattern1"
              x="0"
              y="0"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.2" fill="var(--chart-1)" fillOpacity="0.45" />
            </pattern>

            {/* Patrón de puntos para la Serie 2 (--chart-2 naranja) */}
            <pattern
              id="dotPattern2"
              x="0"
              y="0"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.2" fill="var(--chart-2)" fillOpacity="0.45" />
            </pattern>
          </defs>

          {/* Ejes limpios: 3 líneas guía horizontales muy sutiles */}
          {[0, 0.5, 1].map((pct, idx) => {
            const y = paddingTop + chartH * (1 - pct);
            const valLabel = Math.round(maxVal * pct);
            return (
              <g key={idx}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={viewBoxWidth - paddingRight}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="0.75"
                  strokeDasharray="2 4"
                />
                <text
                  x={paddingLeft - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fontFamily="monospace"
                  fill="var(--text-faint)"
                >
                  {valLabel >= 1000 ? `${(valLabel / 1000).toFixed(0)}k` : valLabel}
                </text>
              </g>
            );
          })}

          {/* Línea de Límite / Tope si aplica */}
          {limiteY !== null && (
            <g>
              <line
                x1={paddingLeft}
                y1={limiteY}
                x2={viewBoxWidth - paddingRight}
                y2={limiteY}
                stroke="var(--state-error)"
                strokeWidth="1.25"
                strokeDasharray="4 4"
              />
              <text
                x={viewBoxWidth - paddingRight}
                y={limiteY - 4}
                textAnchor="end"
                fontSize="9"
                fontFamily="monospace"
                fontWeight="bold"
                fill="var(--state-error)"
              >
                {limiteLabel || `Tope: ${limite}`}
              </text>
            </g>
          )}

          {/* Relleno con Patrón Punteado - Serie 1 */}
          <path d={area1} fill="url(#dotPattern1)" />

          {/* Relleno con Patrón Punteado - Serie 2 */}
          {hasSerie2 && <path d={area2} fill="url(#dotPattern2)" />}

          {/* Línea continua Serie 2 */}
          {hasSerie2 && (
            <path
              d={path2}
              fill="none"
              stroke="var(--chart-2)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}

          {/* Línea continua Serie 1 */}
          <path
            d={path1}
            fill="none"
            stroke="var(--chart-1)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Etiquetas del eje X (inferior) */}
          {data.map((d, i) => {
            const x = getX(i);
            const y = paddingTop + chartH + 16;
            return (
              <text
                key={i}
                x={x}
                y={y}
                textAnchor="middle"
                fontSize="9"
                fontFamily="monospace"
                fill="var(--text-faint)"
              >
                {d.label}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
