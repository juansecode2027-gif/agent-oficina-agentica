import React, { useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  XCircle,
  Info,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useDashboardStore } from '../../store/useDashboardStore';

/* -------------------------------------------------------------------------- */
/* Tipos para la data del Panel                                               */
/* -------------------------------------------------------------------------- */

export interface AgentOpsVinculoInverso {
  tipo: 'igual' | 'relacionada' | string;
  agentops?: number[];
  relacionadas?: number[];
  etiqueta?: string;
}

export interface ExplicacionData {
  tecnica?: string;
  sencilla?: string;
  si_se_cumple?: string;
  si_no_se_cumple?: string;
  como_se_hace?: string[] | null;
}

export interface FrescuraInfo {
  id: string;
  etiqueta: string;
}

export interface ExcepcionData {
  vence?: string;
  motivo?: string;
  razon?: string;
  responsable?: string;
}

export interface PracticaDetalleData {
  n: number;
  nombre: string;
  familia: string;
  corto?: string | null;
  prioridad: string;
  por_que?: string | null;
  explicacion?: ExplicacionData | null;
  estado: string; // 'cumple' | 'parcial' | 'falla' | 'no-aplica' | 'excepcion' | 'pendiente'
  estadoTabla?: string;
  estadoNoCoincide?: boolean;
  como_se_comprueba?: string | null;
  fecha_revision?: string | null;
  frescura?: FrescuraInfo | null;
  evidencia?: string | null;
  detalle?: string | null;
  excepcion?: ExcepcionData | null;
  ultimo_cambio?: string | null;
  agentops?: AgentOpsVinculoInverso | null;
}

export interface PracticaDetallePanelProps {
  practica: PracticaDetalleData | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  showGeneralLink?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Parser para los pasos de «Cómo se hace»                                    */
/* -------------------------------------------------------------------------- */

export function parsePasoComoSeHace(raw: string): { texto: string; tag: string | null } {
  if (!raw || typeof raw !== 'string') return { texto: '', tag: null };
  const trimmed = raw.trim();
  const match = trimmed.match(/^(.*?)(?:\s*\(([^()]+)\))?\s*$/);
  if (!match || !match[2]) {
    return { texto: trimmed, tag: null };
  }
  return { texto: match[1].trim(), tag: match[2].trim() };
}

/* -------------------------------------------------------------------------- */
/* Badges visuales reutilizables                                              */
/* -------------------------------------------------------------------------- */

export const FrescuraBadge: React.FC<{
  frescura?: FrescuraInfo | null;
  isNoAplica?: boolean;
}> = ({ frescura, isNoAplica }) => {
  if (isNoAplica) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-surface-2 text-text-muted border border-border whitespace-nowrap">
        —
      </span>
    );
  }
  if (!frescura) {
    return (
      <span className="text-text-muted font-mono text-[11px] whitespace-nowrap">
        sin datos todavía
      </span>
    );
  }
  const cls =
    frescura.id === 'al-dia'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
      : frescura.id === 'atrasado'
      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
      : 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30';

  const sym =
    frescura.id === 'al-dia' ? '✓' : frescura.id === 'atrasado' ? '◐' : '✕';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border whitespace-nowrap',
        cls
      )}
    >
      <span aria-hidden="true">{sym}</span>
      <span>{frescura.etiqueta}</span>
    </span>
  );
};

export const PrioridadBadge: React.FC<{ prioridad: string }> = ({ prioridad }) => {
  if (prioridad === 'Obligatoria') {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-text text-surface border border-text whitespace-nowrap">
        Obligatoria
      </span>
    );
  }
  if (prioridad === 'Recomendada') {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-surface text-text border border-border whitespace-nowrap">
        Recomendada
      </span>
    );
  }
  return (
    <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-surface text-text-muted border border-border whitespace-nowrap">
      {prioridad}
    </span>
  );
};

export const PracticaEstadoBadge: React.FC<{ estado: string }> = ({ estado }) => {
  switch (estado) {
    case 'cumple':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35 whitespace-nowrap">
          <span>✓</span>
          <span>Cumple</span>
        </span>
      );
    case 'parcial':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35 whitespace-nowrap">
          <span>◐</span>
          <span>Parcial</span>
        </span>
      );
    case 'falla':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/35 whitespace-nowrap">
          <span>✕</span>
          <span>Falla</span>
        </span>
      );
    case 'no-aplica':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-surface-2 text-text-muted border-border whitespace-nowrap">
          <span>—</span>
          <span>No aplica</span>
        </span>
      );
    case 'excepcion':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/35 whitespace-nowrap">
          <span>🛡</span>
          <span>Excepción</span>
        </span>
      );
    case 'pendiente':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35 whitespace-nowrap">
          <span>⏱</span>
          <span>Pendiente</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-surface-2 text-text-muted border-border whitespace-nowrap">
          <span>{estado}</span>
        </span>
      );
  }
};

/**
 * Seña inversa en el Dashboard 19 hacia el Dashboard 20 (AgentOps):
 * - tipo «igual»: etiqueta rellena 🔗 «También en AgentOps · N° 1»
 * - tipo «relacionada»: borde punteado ≈ «Relacionada con AgentOps · N° 12»
 * - si «relacionadas» no está vacío, debajo y en pequeño: «Relacionada también con AgentOps · N° 5»
 */
export const AgentOpsReverseBadge: React.FC<{
  agentops?: AgentOpsVinculoInverso | null;
  isAiEngMode?: boolean;
}> = ({ agentops, isAiEngMode = false }) => {
  if (!agentops || !agentops.tipo) return null;

  const primaryNum =
    Array.isArray(agentops.agentops) && agentops.agentops.length > 0
      ? agentops.agentops[0]
      : null;

  const relNums = Array.isArray(agentops.relacionadas) ? agentops.relacionadas : [];
  const primaryLabel =
    agentops.etiqueta ||
    (agentops.tipo === 'igual'
      ? `También en AgentOps · N° ${(agentops.agentops || []).join(', ')}`
      : `Relacionada con AgentOps · N° ${(agentops.agentops || []).join(', ')}`);

  const buildHref = (targetN: number | null) => {
    if (targetN === null) return '#';
    return isAiEngMode
      ? `?alcance=ai-engineering&route=agentops&practica=${targetN}`
      : `?alcance=oficina-ai&route=agentops&practica=${targetN}`;
  };

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, targetN: number | null) => {
    e.stopPropagation();
    if (targetN === null) return;
    e.preventDefault();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (isAiEngMode) {
        url.searchParams.set('alcance', 'ai-engineering');
        url.searchParams.set('departamento', 'ai-engineering');
        url.searchParams.set('route', 'agentops');
        url.searchParams.set('practica', String(targetN));
        window.history.pushState({}, '', url.toString());
        useDashboardStore.setState({
          activeRoute: 'agentops',
          departamento: 'ai-engineering',
        });
      } else {
        url.searchParams.set('alcance', 'oficina-ai');
        url.searchParams.delete('departamento');
        url.searchParams.set('route', 'agentops');
        url.searchParams.set('practica', String(targetN));
        window.history.pushState({}, '', url.toString());
        useDashboardStore.setState({
          activeRoute: 'agentops',
          alcance: 'oficina-ai',
          departamento: null,
        });
      }
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-0.5">
      {agentops.tipo === 'igual' ? (
        <a
          href={buildHref(primaryNum)}
          onClick={(e) => handleJump(e, primaryNum)}
          title={`Abrir práctica ${primaryNum ?? ''} en el dashboard 20 · AgentOps`}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-chart-5/20 text-chart-5 border border-chart-5/40 hover:bg-chart-5/30 transition cursor-pointer whitespace-nowrap"
        >
          <span aria-hidden="true">🔗</span>
          <span>{primaryLabel}</span>
        </a>
      ) : (
        <a
          href={buildHref(primaryNum)}
          onClick={(e) => handleJump(e, primaryNum)}
          title={`Abrir práctica ${primaryNum ?? ''} en el dashboard 20 · AgentOps`}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-surface text-text-muted border border-dashed border-text-muted/60 hover:text-text hover:border-text transition cursor-pointer whitespace-nowrap"
        >
          <span aria-hidden="true" className="font-bold">
            ≈
          </span>
          <span>{primaryLabel}</span>
        </a>
      )}

      {relNums.length > 0 && (
        <a
          href={buildHref(relNums[0])}
          onClick={(e) => handleJump(e, relNums[0])}
          className="text-[10px] font-mono text-text-muted hover:text-action hover:underline pl-1 cursor-pointer whitespace-nowrap"
        >
          Relacionada también con AgentOps · N° {relNums.join(', ')}
        </a>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Componente Principal: PracticaDetallePanel                                 */
/* -------------------------------------------------------------------------- */

export const PracticaDetallePanel: React.FC<PracticaDetallePanelProps> = ({
  practica,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  showGeneralLink = false,
}) => {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Cerrar con Escape
  useEffect(() => {
    if (!practica) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [practica, onClose]);

  // Foco inicial al botón de cerrar o al panel
  useEffect(() => {
    if (practica) {
      const t = setTimeout(() => {
        if (closeBtnRef.current) {
          closeBtnRef.current.focus();
        } else if (panelRef.current) {
          panelRef.current.focus();
        }
      }, 50);
      return () => clearTimeout(t);
    }
  }, [practica]);

  if (!practica) return null;

  const isCumple = practica.estado === 'cumple';
  const isFalla = practica.estado === 'falla';
  const isParcial = practica.estado === 'parcial';
  const isNoAplica = practica.estado === 'no-aplica';

  return (
    <>
      {/* Backdrop / Overlay para clic fuera */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Hoja / Panel lateral deslizable */}
      <aside
        id="practica-detail-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="practica-panel-title"
        tabIndex={-1}
        className="fixed top-0 right-0 z-50 h-full w-full sm:w-[480px] sm:max-w-[40vw] max-w-full bg-surface border-l border-border shadow-2xl flex flex-col outline-hidden"
      >
        {/* Cabecera fija con «Práctica N · Familia», flechas, «Cerrar», título y píldoras */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-border bg-surface-2/70 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-text-muted uppercase">
              Práctica {practica.n} · {practica.corto || practica.familia}
            </span>

            <div className="flex items-center gap-1.5">
              {/* Flechas Anterior / Siguiente */}
              <div className="flex items-center rounded-md border border-border bg-surface overflow-hidden">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  aria-label="Práctica anterior"
                  className={cn(
                    'px-2 py-1 text-xs font-medium transition flex items-center gap-0.5 border-r border-border',
                    hasPrev
                      ? 'text-text hover:bg-surface-2 cursor-pointer'
                      : 'text-text-faint opacity-40 cursor-not-allowed'
                  )}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  aria-label="Práctica siguiente"
                  className={cn(
                    'px-2 py-1 text-xs font-medium transition flex items-center gap-0.5',
                    hasNext
                      ? 'text-text hover:bg-surface-2 cursor-pointer'
                      : 'text-text-faint opacity-40 cursor-not-allowed'
                  )}
                >
                  <span className="hidden sm:inline">Siguiente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Botón Cerrar */}
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Cerrar detalle"
                className="px-2.5 py-1 rounded-md border border-border bg-surface text-xs font-medium text-text hover:bg-surface-2 transition flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cerrar</span>
              </button>
            </div>
          </div>

          <h3
            id="practica-panel-title"
            className="text-base sm:text-lg font-bold text-text leading-snug"
          >
            {practica.nombre}
          </h3>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <PrioridadBadge prioridad={practica.prioridad} />
              <PracticaEstadoBadge estado={practica.estado} />
              <FrescuraBadge
                frescura={practica.frescura}
                isNoAplica={isNoAplica}
              />
              <AgentOpsReverseBadge
                agentops={practica.agentops}
                isAiEngMode={Boolean(showGeneralLink)}
              />
              {practica.estadoNoCoincide && (
                <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                  Estado actualizado desde el 19 general
                </span>
              )}
            </div>

            {showGeneralLink && (
              <a
                href={`?alcance=oficina-ai&route=buenas-practicas&departamento=ai-engineering&practica=${practica.n}`}
                className="inline-flex items-center gap-1 text-xs text-action hover:underline font-medium"
              >
                Ver en el 19 general ↗
              </a>
            )}
          </div>
        </div>

        {/* Contenido desplazable por dentro, en el orden exacto solicitado */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
          {/* 1. QUÉ ES */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
              Qué es
            </span>
            {practica.explicacion ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 space-y-1.5">
                  <span className="text-[11px] font-mono font-bold text-text-muted uppercase block">
                    En palabras técnicas
                  </span>
                  <p className="text-[13px] sm:text-sm leading-relaxed text-text">
                    {practica.explicacion.tecnica || 'sin explicación todavía'}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 space-y-1.5">
                  <span className="text-[11px] font-mono font-bold text-text-muted uppercase block">
                    En palabras sencillas
                  </span>
                  <p className="text-[13px] sm:text-sm leading-relaxed text-text">
                    {practica.explicacion.sencilla || 'sin explicación todavía'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 text-[13px] text-text-muted">
                sin explicación todavía
              </div>
            )}
          </div>

          {/* 2. CÓMO AFECTA AL PROYECTO */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
              Cómo afecta al proyecto
            </span>
            {practica.explicacion ? (
              <div className="space-y-3">
                {/* Tarjeta «Si se cumple» */}
                <div
                  className={cn(
                    'p-3.5 rounded-lg border transition-all space-y-1.5',
                    isCumple
                      ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/50 shadow-xs'
                      : 'border-emerald-500/30 bg-emerald-500/5 opacity-85'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Si se cumple</span>
                    </div>
                    {isCumple && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-600 text-white shadow-xs">
                        Esto pasa hoy
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] sm:text-sm leading-relaxed text-text">
                    {practica.explicacion.si_se_cumple || 'sin explicación todavía'}
                  </p>
                </div>

                {/* Tarjeta «Si no se cumple» */}
                <div
                  className={cn(
                    'p-3.5 rounded-lg border transition-all space-y-1.5',
                    isFalla || isParcial
                      ? 'border-red-500 bg-red-500/10 ring-1 ring-red-500/50 shadow-xs'
                      : 'border-red-500/30 bg-red-500/5 opacity-85'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-red-600 dark:text-red-400">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>Si no se cumple</span>
                    </div>
                    {(isFalla || isParcial) && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-red-600 text-white shadow-xs">
                        Esto pasa hoy
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] sm:text-sm leading-relaxed text-text">
                    {practica.explicacion.si_no_se_cumple || 'sin explicación todavía'}
                  </p>
                </div>

                {/* Nota en No aplica */}
                {isNoAplica && (
                  <div className="px-3.5 py-2.5 rounded-lg bg-surface-2 border border-border text-xs text-text-muted flex items-center gap-2">
                    <Info className="w-4 h-4 shrink-0 text-text-muted" />
                    <span>No aplica hoy a este departamento</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 text-[13px] text-text-muted">
                sin explicación todavía
              </div>
            )}
          </div>

          {/* 3. CÓMO SE HACE */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
              Cómo se hace
            </span>
            {practica.explicacion?.como_se_hace &&
            practica.explicacion.como_se_hace.length > 0 ? (
              <ol className="p-3.5 rounded-lg border border-border bg-surface-2/40 space-y-2.5">
                {practica.explicacion.como_se_hace.map((rawPaso, idx) => {
                  const parsed = parsePasoComoSeHace(rawPaso);
                  return (
                    <li
                      key={idx}
                      className="flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-2 text-[13px] sm:text-sm leading-relaxed text-text"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono font-bold text-xs text-text-muted shrink-0">
                          {idx + 1}.
                        </span>
                        <span>{parsed.texto}</span>
                      </div>
                      {parsed.tag && (
                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface border border-border text-text-muted shrink-0 whitespace-nowrap">
                          {parsed.tag}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div className="p-3.5 rounded-lg border border-border bg-surface-2/40 text-[13px] text-text-muted">
                sin pasos todavía
              </div>
            )}
          </div>

          {/* 4. ESTADO EN ESTE DEPARTAMENTO */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
              Estado en este departamento
            </span>
            <div
              className={cn(
                'p-3.5 rounded-lg border space-y-2.5',
                isFalla
                  ? 'border-red-500/40 bg-red-500/10 text-red-950 dark:text-red-100'
                  : isParcial
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100'
                  : isCumple
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                  : 'border-border bg-surface-2/40 text-text'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase font-mono tracking-wide">
                  Qué hay o qué falta
                </span>
                <div className="flex items-center gap-2">
                  {practica.estadoNoCoincide && (
                    <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                      Estado actualizado desde el 19 general
                    </span>
                  )}
                  <PracticaEstadoBadge estado={practica.estado} />
                </div>
              </div>
              <p className="text-[13px] sm:text-sm leading-relaxed font-medium">
                {practica.detalle || '—'}
              </p>

              {practica.excepcion && (
                <div className="pt-2.5 border-t border-border/40 text-xs space-y-1">
                  <span className="font-semibold block text-text">
                    Excepción aprobada:{' '}
                    {practica.excepcion.vence
                      ? `vence ${practica.excepcion.vence}`
                      : ''}
                  </span>
                  <p className="text-text-muted">
                    {practica.excepcion.motivo ||
                      practica.excepcion.razon ||
                      '—'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 5. POR QUÉ IMPORTA */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
              Por qué importa
            </span>
            <p className="text-[13px] sm:text-sm leading-relaxed text-text p-3.5 rounded-lg border border-border bg-surface-2/30">
              {practica.por_que || '—'}
            </p>
          </div>

          {/* 6. VERIFICACIÓN */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
              Verificación
            </span>
            <div className="p-3.5 rounded-lg border border-border bg-surface-2/30 text-xs sm:text-[13px] space-y-2.5 text-text">
              <div>
                <span className="font-semibold text-text-muted block text-[11px] uppercase font-mono">
                  Cómo se comprueba
                </span>
                <span className="capitalize font-medium text-text">
                  {practica.como_se_comprueba || '—'}
                </span>
              </div>
              <div>
                <span className="font-semibold text-text-muted block text-[11px] uppercase font-mono">
                  Último resultado
                </span>
                <span className="font-mono text-text">
                  {practica.fecha_revision || '—'}
                </span>
              </div>
              <div>
                <span className="font-semibold text-text-muted block text-[11px] uppercase font-mono">
                  Evidencia completa
                </span>
                <div className="mt-1 p-2.5 rounded bg-surface border border-border font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-text">
                  {practica.evidencia || practica.detalle || '—'}
                </div>
              </div>
            </div>
          </div>

          {/* 7. ÚLTIMO CAMBIO DE ESTADO */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-bold block">
              Último cambio de estado
            </span>
            <div className="p-3 rounded-lg border border-border bg-surface-2/30 text-xs sm:text-[13px] text-text-muted font-mono">
              {practica.ultimo_cambio ||
                'sin cambios desde la primera medición'}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
