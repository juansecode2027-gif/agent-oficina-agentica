import React from 'react';
import {
  Info,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
} from 'lucide-react';
import { KPI, formatValue, AiEngKpi, FaseAdlc, ClaseDashboard } from '../../lib/DashboardDataSource';
import { RouteId, FrameworkMode } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';
import { ExplicacionIndicador, type Explicacion } from './ExplicacionIndicador';
import {
  AI_ENG_ORIGENES,
  AI_ENG_VIOLET,
  getClaseLabel,
  getFaseMeta,
  getOrigenMeta,
} from '../../lib/aiEngConstants';

interface PrimaryAction {
  label: string;
  onClick?: () => void;
  icon?: React.ReactNode;
}

interface AiEngHeaderConfig {
  fase?: FaseAdlc;
  clase?: ClaseDashboard;
  frameworkMode: FrameworkMode;
  onFrameworkModeChange: (mode: FrameworkMode) => void;
  aiEngKpis?: AiEngKpi[];
  hideKpis?: boolean;
  hideLegend?: boolean;
}

interface SectionHeaderProps {
  routeId: RouteId;
  numero: number | null;
  titulo: string;
  pregunta: string;
  ejemplo: boolean;
  estadoDatos: 'real' | 'parcial' | 'sin-datos';
  /** La página ya dice lo de «sin corridas reales» en su propio aviso único. */
  ocultarAvisoParcial?: boolean;
  /** Nombre técnico en inglés bajo el título (como «RAG observability & evals»). */
  subtituloTecnico?: string;
  kpis: KPI[];
  primaryAction?: PrimaryAction;
  children?: React.ReactNode;
  aiEngConfig?: AiEngHeaderConfig;
  /** Letreros por id de tarjeta (A116): qué es, para qué, por qué y qué mejorar */
  explicaciones?: Record<string, Explicacion>;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  titulo,
  pregunta,
  ejemplo,
  estadoDatos,
  ocultarAvisoParcial = false,
  subtituloTecnico,
  kpis,
  primaryAction,
  children,
  aiEngConfig,
  explicaciones,
}) => {
  if (aiEngConfig) {
    const faseMeta = aiEngConfig.fase ? getFaseMeta(aiEngConfig.fase) : null;
    const claseTxt = aiEngConfig.clase ? getClaseLabel(aiEngConfig.clase) : null;
    const isConLangfuse = aiEngConfig.frameworkMode === 'con-langfuse';
    const aiKpis = aiEngConfig.aiEngKpis || [];

    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-surface overflow-hidden">
          <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0 space-y-1.5">
              {/* Una sola línea con título, píldora Datos del piso, fase con su color y clase */}
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-text">
                  {titulo}
                </h1>

                {/* Píldora «Datos del piso» en naranja DevMinus #F26B21 */}
                <span
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white select-none"
                  style={{ backgroundColor: '#F26B21' }}
                >
                  Datos del piso
                </span>

                {/* Punto pequeño de identidad del piso en lugar de la etiqueta PISO con borde */}
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-surface-2 border border-border text-text-muted select-none">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: AI_ENG_VIOLET }}
                  />
                  <span>AI Engineering</span>
                </span>

                {faseMeta && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-surface-2 border border-border text-text select-none">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: faseMeta.colorVar }}
                    />
                    <span>{faseMeta.nombre}</span>
                  </span>
                )}

                {claseTxt && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono text-text-muted bg-surface-2 border border-border select-none">
                    {claseTxt}
                  </span>
                )}
              </div>

              {/* Pregunta debajo en --text-muted */}
              {pregunta && (
                <p className="text-sm text-text-muted">
                  {pregunta}
                </p>
              )}
            </div>

            {/* Control segmentado a la derecha: «Sin framework» y «Con Langfuse» (mínimo 40px táctil) */}
            <div
              role="group"
              aria-label="Modo de instrumentación"
              className="inline-flex items-center p-1 rounded-xl bg-surface-2 border border-border shrink-0 self-start lg:self-center"
            >
              <button
                type="button"
                aria-pressed={!isConLangfuse}
                onClick={() => aiEngConfig.onFrameworkModeChange('sin-framework')}
                className={cn(
                  'min-h-[40px] px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer select-none',
                  !isConLangfuse
                    ? 'bg-surface text-text font-semibold border border-border'
                    : 'text-text-muted hover:text-text border border-transparent'
                )}
              >
                Sin framework
              </button>
              <button
                type="button"
                aria-pressed={isConLangfuse}
                onClick={() => aiEngConfig.onFrameworkModeChange('con-langfuse')}
                className={cn(
                  'min-h-[40px] px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer select-none flex items-center gap-1.5',
                  isConLangfuse
                    ? 'bg-surface text-text font-semibold border border-border'
                    : 'text-text-muted hover:text-text border border-transparent'
                )}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--origen-framework)' }}
                />
                <span>Con Langfuse</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. Leyenda de origen: una sola fila discreta con los 4 puntos de 8px y su nombre */}
        {!aiEngConfig.hideLegend && (
          <div
            aria-label="Leyenda de origen de los datos"
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-1 text-xs text-text-muted"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-faint">
              Origen:
            </span>
            {AI_ENG_ORIGENES.map((orig) => (
              <div
                key={orig.id}
                className="inline-flex items-center gap-2"
                title={orig.descripcion}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: orig.colorVar }}
                />
                <span className="font-medium text-text">{orig.etiqueta}</span>
              </div>
            ))}
          </div>
        )}

        {/* 3. Fila de indicadores (4 a 6 tarjetas del mismo alto y ancho) */}
        {!aiEngConfig.hideKpis && aiKpis.length > 0 && (
          <div
            className={cn(
              'grid gap-4 items-stretch',
              aiKpis.length === 6
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6'
                : aiKpis.length === 5
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            )}
          >
            {aiKpis.map((kpi) => {
              const origMeta = getOrigenMeta(kpi.origen);
              const isNull = kpi.valor === null || kpi.valor === undefined;
              const isFrameworkMuted = kpi.origen === 'framework' && !isConLangfuse;
              const displayValue = isNull ? '—' : String(kpi.valor);

              let bottomNote = kpi.detalle;
              if (!bottomNote) {
                if (kpi.origen === 'corridas') {
                  bottomNote = 'Saldrá cuando corra la fábrica';
                } else if (kpi.origen === 'generador') {
                  bottomNote = 'Falta lector en dashboard.py';
                } else if (kpi.origen === 'framework') {
                  bottomNote = isConLangfuse
                    ? 'Lo entrega Langfuse al correr'
                    : 'Solo existe con Langfuse';
                } else {
                  bottomNote = 'Dato medido hoy en el piso';
                }
              }

              return (
                <div
                  key={kpi.id}
                  className={cn(
                    'p-5 rounded-xl border border-border bg-surface flex flex-col justify-between min-h-[136px] transition-opacity',
                    isFrameworkMuted && 'opacity-50'
                  )}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-text-muted leading-snug">
                        {kpi.etiqueta}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0 mt-1"
                        style={{ backgroundColor: origMeta.colorVar }}
                        title={`${origMeta.etiqueta}: ${origMeta.descripcion}`}
                        aria-label={origMeta.etiqueta}
                      />
                    </div>

                    <div className="mt-2.5">
                      <span
                        className={cn(
                          'font-mono tracking-tight tabular-nums text-2xl sm:text-3xl font-semibold',
                          isNull ? 'text-text-muted' : 'text-text'
                        )}
                      >
                        {displayValue}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-border mt-3 pt-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs text-text-muted truncate" title={bottomNote}>
                      {bottomNote}
                    </span>
                    {kpi.origen !== 'real' && (
                      <span
                        className="text-[10px] font-mono shrink-0"
                        style={{ color: origMeta.colorVar }}
                      >
                        {origMeta.etiqueta}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {children}
      </div>
    );
  }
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
          {subtituloTecnico && (
            <p className="font-mono text-sm font-semibold text-violet-700 dark:text-violet-300 mt-0.5">
              {subtituloTecnico}
            </p>
          )}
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
      {!ejemplo && estadoDatos === 'parcial' && !ocultarAvisoParcial && (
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
            kpis.length === 6
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6'
              : kpis.length === 5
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
                        <ExplicacionIndicador explicacion={explicaciones?.[kpi.id]}>{kpi.etiqueta}</ExplicacionIndicador>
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
