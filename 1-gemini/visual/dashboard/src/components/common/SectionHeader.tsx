import React from 'react';
import {
  AlertTriangle,
  Info,
  ArrowUpRight,
  Sparkles,
  Cpu,
  Bot,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import { KPI, formatValue } from '../../lib/DashboardDataSource';
import { ROUTE_ACCENTS, getStatusBadge } from '../../lib/accents';
import { RouteId, useDashboardStore } from '../../store/useDashboardStore';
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
  const { modo } = useDashboardStore();
  const accent = ROUTE_ACCENTS[routeId] || ROUTE_ACCENTS.inicio;
  const accentHex = modo === 'claro' ? accent.lightHex : accent.darkHex;
  const isLight = modo === 'claro';

  // Identidad visual correlacionada según el entorno de luz u oscuridad
  const getKpiVisualIdentity = (kpi: KPI) => {
    const id = kpi.id.toLowerCase();
    const etiqueta = kpi.etiqueta.toLowerCase();

    // 1. Opus: Ámbar profundo en luz (contraste 7:1) / Oro brillante en oscuridad
    if (id.includes('opus') || etiqueta.includes('opus')) {
      const color = isLight ? '#b45309' : '#f59e0b';
      return {
        accentColor: color,
        bgTint: isLight ? 'bg-amber-500/[0.04]' : 'dark:bg-amber-950/20',
        borderTint: isLight ? 'border-amber-300' : 'dark:border-amber-800/60',
        icon: <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />,
        badgeText: 'Tier Cognitivo Alto',
        badgeClass: isLight
          ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold'
          : 'bg-amber-500/15 text-amber-300 border-amber-500/30 font-bold',
      };
    }

    // 2. Sonnet: Azul cobalto en luz (contraste 7:1) / Cian brillante en oscuridad
    if (id.includes('sonnet') || etiqueta.includes('sonnet')) {
      const color = isLight ? '#0369a1' : '#38bdf8';
      return {
        accentColor: color,
        bgTint: isLight ? 'bg-sky-500/[0.04]' : 'dark:bg-sky-950/20',
        borderTint: isLight ? 'border-sky-300' : 'dark:border-sky-800/60',
        icon: <Cpu className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />,
        badgeText: 'Tier Ejecución Ágil',
        badgeClass: isLight
          ? 'bg-sky-100 text-sky-950 border-sky-300 font-bold'
          : 'bg-sky-500/15 text-sky-300 border-sky-500/30 font-bold',
      };
    }

    // 3. Fuerza Agéntica: Púrpura intenso en luz / Violeta brillante en oscuridad
    if (id.includes('agente') || etiqueta.includes('agente')) {
      const color = isLight ? '#6d28d9' : '#a78bfa';
      return {
        accentColor: color,
        bgTint: isLight ? 'bg-purple-500/[0.04]' : 'dark:bg-purple-950/20',
        borderTint: isLight ? 'border-purple-300' : 'dark:border-purple-800/60',
        icon: <Bot className="w-3.5 h-3.5 text-purple-700 dark:text-purple-400" />,
        badgeText: 'Fuerza Total',
        badgeClass: isLight
          ? 'bg-purple-100 text-purple-950 border-purple-300 font-bold'
          : 'bg-purple-500/15 text-purple-300 border-purple-500/30 font-bold',
      };
    }

    // 4. Alerta / Gobernanza pendiente: Naranja terracota en luz / Naranja brillante en oscuridad
    if (kpi.estado === 'alerta' || id.includes('aprobada')) {
      const color = isLight ? '#c2410c' : '#fb923c';
      return {
        accentColor: color,
        bgTint: isLight ? 'bg-orange-500/[0.04]' : 'dark:bg-orange-950/25',
        borderTint: isLight ? 'border-orange-300' : 'dark:border-orange-800/70',
        icon: <ShieldAlert className="w-3.5 h-3.5 text-orange-700 dark:text-orange-400" />,
        badgeText: 'Requiere Atención',
        badgeClass: isLight
          ? 'bg-orange-100 text-orange-950 border-orange-300 font-bold'
          : 'bg-orange-500/15 text-orange-300 border-orange-500/30 font-bold',
      };
    }

    // 5. Estado OK: Verde bosque en luz / Menta brillante en oscuridad
    if (kpi.estado === 'ok') {
      const color = isLight ? '#047857' : '#34d399';
      return {
        accentColor: color,
        bgTint: isLight ? 'bg-emerald-500/[0.04]' : 'dark:bg-emerald-950/20',
        borderTint: isLight ? 'border-emerald-300' : 'dark:border-emerald-800/60',
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />,
        badgeText: 'Óptimo',
        badgeClass: isLight
          ? 'bg-emerald-100 text-emerald-950 border-emerald-300 font-bold'
          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 font-bold',
      };
    }

    // Default: color del módulo adaptado
    return {
      accentColor: accentHex,
      bgTint: 'bg-surface',
      borderTint: 'border-border',
      icon: <Layers className="w-3.5 h-3.5 text-text-muted" />,
      badgeText: null,
      badgeClass: 'bg-surface-2 text-text-muted border-border font-medium',
    };
  };

  return (
    <div className="space-y-4">
      {/* 1. Franja clara y visible de Datos de Ejemplo */}
      {ejemplo && (
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-amber-500/10 border-2 border-amber-500/40 text-amber-950 dark:text-amber-200 text-xs font-semibold shadow-xs">
          <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
          <div className="flex-1">
            <span>
              Datos de ejemplo: estos números son inventados para comprobar la interfaz antes de que Claude entregue los datos reales.
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-950 dark:text-amber-300 border border-amber-500/30">
            Simulación
          </span>
        </div>
      )}

      {/* Aviso de datos parciales cuando ejemplo es false */}
      {!ejemplo && estadoDatos === 'parcial' && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-950 dark:text-blue-200 text-xs font-medium">
          <Info className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
          <span>
            Datos parciales: la fábrica está operando y algunas métricas históricas aún se están consolidando.
          </span>
        </div>
      )}

      {/* Encabezado con número, título, acento y pregunta del contrato */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            {numero !== null && (
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs text-white shadow-xs"
                style={{ backgroundColor: accentHex }}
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

      {/* Fila estructurada de KPIs adaptada al entorno de iluminación */}
      {kpis && kpis.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {kpis.map((kpi) => {
            const visual = getKpiVisualIdentity(kpi);
            const status = getStatusBadge(kpi.estado);
            const isNull = kpi.valor === null || kpi.valor === undefined;
            const displayVal = formatValue(kpi.valor, kpi.unidad, kpi.formato);

            return (
              <div
                key={kpi.id}
                className={cn(
                  'rounded-xl border bg-surface p-4 flex flex-col justify-between transition-all duration-200 shadow-2xs hover:shadow-md hover:-translate-y-0.5 relative overflow-hidden',
                  visual.bgTint,
                  visual.borderTint
                )}
              >
                {/* Remate superior de acento estructural de 2.5px */}
                <div
                  className="absolute top-0 left-0 right-0 h-[2.5px]"
                  style={{ backgroundColor: visual.accentColor }}
                />

                {/* Cabecera del KPI: Etiqueta + Ícono + Badge Semántico */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-5 h-5 rounded-md flex items-center justify-center shadow-2xs"
                      style={{ backgroundColor: `${visual.accentColor}18` }}
                    >
                      {visual.icon}
                    </div>
                    <span className="text-xs font-semibold text-text line-clamp-1">
                      {kpi.etiqueta}
                    </span>
                  </div>

                  {visual.badgeText ? (
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded text-[9px] tracking-wide uppercase border',
                        visual.badgeClass
                      )}
                    >
                      {visual.badgeText}
                    </span>
                  ) : (
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 shrink-0',
                        status.classes
                      )}
                    >
                      <span>{status.icon}</span>
                      <span className="text-[9px] uppercase font-mono">{status.label}</span>
                    </span>
                  )}
                </div>

                {/* Cifra grande con formato es-CO */}
                <div className="mt-3">
                  <div
                    className={cn(
                      'font-bold tracking-tight font-mono',
                      isNull
                        ? 'text-sm text-text-faint italic'
                        : 'text-3xl text-text'
                    )}
                  >
                    {displayVal}
                  </div>
                </div>

                {/* Pie explicativo o alerta con contraste adaptado */}
                {kpi.detalle ? (
                  <div className="mt-3 pt-2 border-t border-border/60 flex items-center gap-1.5 text-[11px] font-semibold text-amber-900 dark:text-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                    <span className="truncate">{kpi.detalle}</span>
                  </div>
                ) : (
                  <div className="mt-3 pt-2 border-t border-border/60 flex items-center justify-between text-[10px] text-text-faint font-mono">
                    <span>Estado: Operativo</span>
                    <span className="flex items-center gap-0.5 text-text-muted">
                      <Clock className="w-2.5 h-2.5" /> En tiempo real
                    </span>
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
