import React from 'react';
import {
  X,
  Bot,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  FileText,
  ShieldAlert,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { getDepartmentDotColor } from '../../lib/accents';

export interface ModeloEvidencia {
  estado: 'probado' | 'por-regla';
  calidad_delta: number | null;
  n_casos: number | null;
}

export interface GastoAgente {
  corridas: number;
  tokens: number | null;
  tokens_mediana_corrida: number | null;
  usd_mediana_corrida: number | null;
  porcentaje: number | null;
}

export interface CalidadAgente {
  devoluciones: number | null;
  tasa_devolucion: number | null;
  fuentes_citadas: number | null;
  fuentes_falsas: number | null;
}

export interface TopesAgente {
  tokens_max_paso: number | null;
  uso_tope_paso: number | null;
  turnos_max: number | null;
  uso_turnos: number | null;
}

export interface FichaAgente {
  version: string;
  estado: string;
  aprobacion: string;
  caracteres: number;
  uso_limite_sistema: number;
}

export interface DepartamentoInfo {
  id: string;
  nombre: string;
  activo: boolean;
  agentes_total: number;
  opus: number;
  sonnet: number;
  haiku: number;
  fichas_aprobadas: number;
  gasto_porcentaje: number | null;
  estado: 'con-agentes' | 'sin-agentes';
  ruta: {
    route: string;
    departamento?: string;
  };
}

export interface AgenteDetalleItem {
  id: string;
  numero: number;
  nombre: string;
  rol: string;
  tipo_rol?: 'lider' | 'constructor' | 'revisor' | string;
  departamento?: {
    id: string;
    nombre: string;
  };
  modelo: string;
  modelo_router: string;
  modelo_evidencia: ModeloEvidencia;
  puede_editar: boolean | null;
  ficha: FichaAgente;
  pasos: string[];
  gasto: GastoAgente;
  calidad: CalidadAgente;
  topes: TopesAgente;
  ruta?: {
    route: string;
    departamento?: string;
    agente?: string;
  };
}

interface AgenteSheetProps {
  agente: AgenteDetalleItem | null;
  modo: 'claro' | 'oscuro';
  onClose: () => void;
}

const formatEntero = (val: number | null | undefined): string => {
  if (val === null || val === undefined) return '—';
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(val);
};

const formatDecimal = (val: number | null | undefined, dec = 1): string => {
  if (val === null || val === undefined) return '—';
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(val);
};

const formatUSD = (val: number | null | undefined): string => {
  if (val === null || val === undefined) return '—';
  const dec = val < 0.01 && val > 0 ? 4 : 2;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(val);
};

export const AgenteSheet: React.FC<AgenteSheetProps> = ({ agente, modo, onClose }) => {
  if (!agente) return null;

  const dotColor = getDepartmentDotColor(agente.departamento?.id, modo);
  const routerDifiere = agente.modelo.toLowerCase() !== agente.modelo_router.toLowerCase();
  const sinCorridas = (agente.gasto?.corridas ?? 0) === 0;

  // Regla estricta de qué mirar primero
  const getQueMirarPrimero = () => {
    if (sinCorridas) {
      return {
        titulo: 'Sin datos medidos todavía',
        mensaje: 'Este agente aún no ha ejecutado corridas activas en la fábrica.',
        tipo: 'neutro' as const,
      };
    }
    if ((agente.calidad?.fuentes_falsas ?? 0) > 0) {
      return {
        titulo: 'Revisar sus fuentes',
        mensaje: `Se detectaron ${agente.calidad.fuentes_falsas} afirmaciones con fuentes falsas o alucinadas. Requiere auditoría del corpus y RAG.`,
        tipo: 'rojo' as const,
      };
    }
    if ((agente.calidad?.devoluciones ?? 0) > 0) {
      return {
        titulo: 'Revisar por qué le devuelven el trabajo',
        mensaje: `Tiene ${agente.calidad.devoluciones} devoluciones registradas en revisión (tasa: ${formatDecimal(agente.calidad.tasa_devolucion, 2)} por corrida).`,
        tipo: 'ambar' as const,
      };
    }
    const cercaTope =
      (agente.topes?.uso_tope_paso ?? 0) >= 0.8 ||
      (agente.topes?.uso_turnos ?? 0) >= 0.8 ||
      (agente.ficha?.uso_limite_sistema ?? 0) >= 0.8;
    if (cercaTope) {
      return {
        titulo: 'Está cerca de un tope',
        mensaje: 'Uno de sus pasos de ejecución o tamaño de prompt supera el 80 % del límite operativo del arnés.',
        tipo: 'ambar' as const,
      };
    }
    if (agente.modelo_evidencia?.estado === 'por-regla' && routerDifiere) {
      return {
        titulo: 'Probar el modelo más barato (E01)',
        mensaje: `El router sugiere ${agente.modelo_router} en lugar de ${agente.modelo}. Realizar un experimento con al menos 10 casos medidos.`,
        tipo: 'ambar' as const,
      };
    }
    return {
      titulo: 'Sin señales para optimizar',
      mensaje: 'Métricas de consumo, calidad y topes dentro de los umbrales esperados.',
      tipo: 'ok' as const,
    };
  };

  const recomendacion = getQueMirarPrimero();

  const getBarColorClass = (ratio: number | null | undefined) => {
    if (ratio === null || ratio === undefined) return 'bg-border';
    if (ratio >= 1.0) return 'bg-red-500';
    if (ratio >= 0.8) return 'bg-amber-500';
    return 'bg-sel';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-agent-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-surface border-l border-border h-full p-6 overflow-y-auto shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          {/* Encabezado del Agente */}
          <div className="flex items-start justify-between border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-surface-2 border border-border flex items-center justify-center font-mono font-bold text-sm text-text-muted shrink-0">
                <Bot className="w-5 h-5 text-text-muted" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-text-faint">#{agente.numero}</span>
                  <h3 id="sheet-agent-title" className="font-bold text-base text-text">
                    {agente.nombre}
                  </h3>
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-text-muted font-mono">
                  <span>{agente.id}</span>
                  <span>·</span>
                  <span>{agente.rol}</span>
                  {agente.tipo_rol && (
                    <>
                      <span>·</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-action/10 text-action border border-action/30 uppercase font-semibold">
                        {agente.tipo_rol}
                      </span>
                    </>
                  )}
                  {agente.puede_editar !== null && (
                    <>
                      <span>·</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-surface-2 text-text-muted border border-border">
                        {agente.puede_editar ? 'edita código' : 'solo lee'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Cerrar panel"
              className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Banner «Qué mirar primero» */}
          <div
            className={cn(
              'p-4 rounded-xl border flex items-start gap-3',
              recomendacion.tipo === 'rojo'
                ? 'border-red-500/30 bg-red-500/5 text-red-400'
                : recomendacion.tipo === 'ambar'
                ? 'border-amber-500/30 bg-amber-500/5 text-amber-400'
                : recomendacion.tipo === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400'
                : 'border-border bg-surface-2 text-text-muted'
            )}
          >
            {recomendacion.tipo === 'rojo' && <ShieldAlert className="w-5 h-5 shrink-0 text-red-500" />}
            {recomendacion.tipo === 'ambar' && <AlertTriangle className="w-5 h-5 shrink-0 text-amber-500" />}
            {recomendacion.tipo === 'ok' && <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />}
            {recomendacion.tipo === 'neutro' && <HelpCircle className="w-5 h-5 shrink-0 text-text-muted" />}

            <div className="flex-1">
              <div className="text-xs font-mono uppercase tracking-wider font-bold">
                Qué mirar primero · {recomendacion.titulo}
              </div>
              <p className="text-xs text-text-muted mt-1 leading-relaxed">
                {recomendacion.mensaje}
              </p>
            </div>
          </div>

          {/* Departamento y Asignación de Modelo */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-border bg-surface flex flex-col justify-between">
              <span className="text-[10px] text-text-muted font-mono uppercase tracking-wider">
                Departamento
              </span>
              <div className="flex items-center gap-2 mt-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
                <span className="text-xs font-bold text-text truncate">
                  {agente.departamento?.nombre || 'AI Engineering y LLMOps'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-surface flex flex-col justify-between">
              <span className="text-[10px] text-text-muted font-mono uppercase tracking-wider">
                Modelo & Router
              </span>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="font-bold text-text capitalize">{agente.modelo}</span>
                {routerDifiere ? (
                  <span className="text-amber-500 font-semibold text-xs flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" /> → {agente.modelo_router}
                  </span>
                ) : (
                  <span className="text-text-faint text-[11px]">Coincide</span>
                )}
              </div>
            </div>
          </div>

          {/* SECCIÓN: PARA OPTIMIZAR */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text font-mono">
                Para Optimizar
              </h4>
              <span className="text-[11px] text-text-faint">
                {sinCorridas ? 'Sin corridas medidas' : `${agente.gasto?.corridas} corridas analizadas`}
              </span>
            </div>

            {/* 1. Gasto */}
            <div className="p-4 rounded-xl border border-border bg-surface space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                Consumo de Tokens y Equivalente API
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <span className="text-[10px] text-text-faint block">Total tokens</span>
                  <span className="text-sm font-mono font-bold text-text mt-0.5 block">
                    {sinCorridas ? '—' : formatEntero(agente.gasto?.tokens)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-text-faint block">Mediana / corrida</span>
                  <span className="text-sm font-mono font-bold text-text mt-0.5 block">
                    {sinCorridas ? '—' : formatEntero(agente.gasto?.tokens_mediana_corrida)}
                  </span>
                  <span className="text-[10px] text-text-muted font-mono block">
                    {sinCorridas ? '' : `≈ ${formatUSD(agente.gasto?.usd_mediana_corrida)}`}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-text-faint block">% del gasto oficina</span>
                  <span className="text-sm font-mono font-bold text-text mt-0.5 block">
                    {sinCorridas ? '—' : `${formatDecimal(agente.gasto?.porcentaje)} %`}
                  </span>
                </div>
              </div>

              {!sinCorridas && agente.gasto?.porcentaje !== null && (
                <div className="mt-2">
                  <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sel rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, agente.gasto.porcentaje))}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 2. Calidad: Devoluciones y Fuentes */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-border bg-surface">
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                  Devoluciones en Revisión
                </span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span
                    className={cn(
                      'text-xl font-mono font-bold',
                      (agente.calidad?.devoluciones ?? 0) > 0 ? 'text-amber-500' : 'text-text'
                    )}
                  >
                    {sinCorridas ? '—' : agente.calidad?.devoluciones ?? 0}
                  </span>
                  {!sinCorridas && (
                    <span className="text-[10px] text-text-muted font-mono">
                      (tasa: {formatDecimal(agente.calidad?.tasa_devolucion, 2)} / corr.)
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-text-faint mt-1 block">
                  Responsable en correcciones
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-surface">
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                  Fuentes Citadas & Falsas
                </span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span
                    className={cn(
                      'text-xl font-mono font-bold',
                      (agente.calidad?.fuentes_falsas ?? 0) > 0 ? 'text-red-500' : 'text-text'
                    )}
                  >
                    {sinCorridas ? '—' : `${agente.calidad?.fuentes_falsas ?? 0} / ${agente.calidad?.fuentes_citadas ?? 0}`}
                  </span>
                  {!sinCorridas && (agente.calidad?.fuentes_falsas ?? 0) > 0 && (
                    <span className="text-[10px] text-red-400 font-mono">alucinó</span>
                  )}
                </div>
                <span className="text-[10px] text-text-faint mt-1 block">
                  Falsas sobre total citadas
                </span>
              </div>
            </div>

            {/* 3. Topes Operativos (Paso y Turnos) */}
            <div className="p-4 rounded-xl border border-border bg-surface space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                Uso de Topes del Arnés
              </span>

              {/* Paso más caro */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Paso más caro (Tokens)</span>
                  <span className="font-mono text-text text-[11px]">
                    {sinCorridas
                      ? '—'
                      : `${formatEntero(agente.topes?.tokens_max_paso)} / 120.000 (${Math.round(
                          (agente.topes?.uso_tope_paso ?? 0) * 100
                        )} %)`}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', getBarColorClass(agente.topes?.uso_tope_paso))}
                    style={{
                      width: sinCorridas ? '0%' : `${Math.min(100, (agente.topes?.uso_tope_paso ?? 0) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Turnos de razonamiento */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Turnos de razonamiento</span>
                  <span className="font-mono text-text text-[11px]">
                    {sinCorridas
                      ? '—'
                      : `${agente.topes?.turnos_max ?? 0} / 30 (${Math.round(
                          (agente.topes?.uso_turnos ?? 0) * 100
                        )} %)`}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', getBarColorClass(agente.topes?.uso_turnos))}
                    style={{
                      width: sinCorridas ? '0%' : `${Math.min(100, (agente.topes?.uso_turnos ?? 0) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 4. Ficha y Límite de Sistema */}
            <div className="p-4 rounded-xl border border-border bg-surface space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-text flex items-center gap-1.5 font-mono">
                  <FileText className="w-3.5 h-3.5 text-text-muted" />
                  Gobernanza de Ficha Técnica
                </span>
                <span className="font-mono text-[11px] text-text-faint">
                  v{agente.ficha?.version} · {agente.ficha?.estado}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Tamaño del prompt de sistema</span>
                  <span className="font-mono text-text text-[11px]">
                    {formatEntero(agente.ficha?.caracteres)} / 24.000 caracteres (
                    {Math.round((agente.ficha?.uso_limite_sistema ?? 0) * 100)} %)
                  </span>
                </div>
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      getBarColorClass(agente.ficha?.uso_limite_sistema)
                    )}
                    style={{
                      width: `${Math.min(100, (agente.ficha?.uso_limite_sistema ?? 0) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                <span className="text-text-muted">Aprobación humana:</span>
                <span
                  className={cn(
                    'font-mono font-semibold',
                    agente.ficha?.aprobacion === 'aprobada' ? 'text-emerald-500' : 'text-amber-500'
                  )}
                >
                  {agente.ficha?.aprobacion}
                </span>
              </div>
            </div>

            {/* 5. Evidencia del Modelo */}
            <div className="p-3.5 rounded-xl border border-border bg-surface flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-text-faint font-mono uppercase tracking-wider block">
                  Evidencia Experimental del Modelo
                </span>
                <span className="text-xs font-semibold text-text mt-0.5 block">
                  {agente.modelo_evidencia?.estado === 'probado'
                    ? `Probado experimentalmente (${agente.modelo_evidencia.n_casos} casos)`
                    : 'Asignado por regla teórica'}
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-surface-2 text-text-muted border border-border">
                {agente.modelo_evidencia?.estado === 'probado' ? 'E01 validado' : 'sin experimento'}
              </span>
            </div>

            {/* 6. Pasos del Loop */}
            {agente.pasos && agente.pasos.length > 0 && (
              <div className="p-3.5 rounded-xl border border-border bg-surface space-y-2">
                <span className="text-[10px] text-text-faint font-mono uppercase tracking-wider block">
                  Pasos de Trabajo Asignados ({agente.pasos.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {agente.pasos.map((paso, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-surface-2 border border-border text-[11px] font-mono text-text"
                    >
                      {idx + 1}. {paso}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Botón Cerrar */}
        <div className="pt-4 border-t border-border mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-sel text-sel-t text-xs font-semibold hover:opacity-90 transition cursor-pointer shadow-xs"
          >
            Cerrar Ficha
          </button>
        </div>
      </div>
    </div>
  );
};
