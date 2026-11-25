import React, { useEffect, useState } from 'react';
import {
  Shield,
  ArrowLeft,
  Lock,
  Cpu,
  Brain,
  CheckCircle2,
  AlertCircle,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
} from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { SectionPillsNav } from '../components/common/SectionPillsNav';
import { EmptyState } from '../components/common/EmptyState';
import { cn } from '../lib/utils';

interface TopesArnes {
  tokens_por_llamada: number;
  tokens_por_paso: number;
  tokens_por_trabajo: number;
  turnos_por_paso: number;
  vueltas_maximas: number;
}

interface PermisoAgente {
  agente: string;
  herramientas: number;
  rutas: number;
}

interface MemoriaArnes {
  episodica: {
    corridas?: number;
    en_git?: string;
  } | string;
  semantica: {
    rag_hit: number;
    meta: number;
    preguntas: number;
    fallan: string[];
  };
  procedimental: {
    vigente: number;
    cambiado: number;
    sin_aprobar: number;
    retirado: number;
  };
}

interface ChecklistItem {
  codigo: string;
  punto: string;
  estado: 'completo' | 'parcial' | 'falta' | 'no-aplica';
}

interface BloquesArnes {
  topes: TopesArnes;
  permisos: PermisoAgente[];
  guardia: {
    negados: number;
    deshechos: number;
  };
  memoria: MemoriaArnes;
  checklist: ChecklistItem[];
}

export const ArnesPage: React.FC = () => {
  const { alcance, repo, setActiveRoute } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesArnes> | null>(null);
  const [loading, setLoading] = useState(true);
  const [highlightPermisos, setHighlightPermisos] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesArnes>(alcance, 'arnes', repo).then((res) => {
      if (isMounted) {
        setData(res);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [alcance, repo]);

  useEffect(() => {
    if (loading || !data) return;
    if (typeof window === 'undefined') return;
    const enfoque = (new URLSearchParams(window.location.search).get('enfoque') || '').toLowerCase();
    if (enfoque === 'permisos') {
      const targetEl = document.getElementById('arnes-permisos-block');
      if (targetEl) {
        setHighlightPermisos(true);
        setTimeout(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
        const timer = setTimeout(() => setHighlightPermisos(false), 3200);
        return () => clearTimeout(timer);
      }
    }
  }, [loading, data]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 bg-surface-2 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="Error al cargar Arnés"
          mensaje="No se pudieron obtener las especificaciones del arnés para este alcance."
        />
      </div>
    );
  }

  const { topes, memoria, permisos = [], guardia, checklist = [] } = data.bloques || {};

  const checklistClass = (estado: ChecklistItem['estado']) => {
    switch (estado) {
      case 'completo':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60';
      case 'parcial':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800/60';
      case 'falta':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300 dark:border-rose-800/60';
      case 'no-aplica':
      default:
        return 'bg-surface-2 text-text-muted border-border';
    }
  };

  return (
    <div className="space-y-8">
      {/* Botón de regreso a Inicio */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveRoute('inicio')}
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Inicio</span>
        </button>
      </div>

      {/* Encabezado y KPIs */}
      <SectionHeader
        routeId="arnes"
        numero={3}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* Fila de navegación rápida entre secciones */}
      <SectionPillsNav />

      {/* 1. Topes y Cuotas Operacionales */}
      {topes && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
            Topes y Cuotas del Arnés
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="p-3.5 rounded-xl border border-border bg-surface shadow-xs">
              <span className="text-[10px] font-mono text-text-faint block">Tokens / Llamada</span>
              <div className="text-lg font-bold font-mono text-text mt-1">
                {formatValue(topes.tokens_por_llamada, 'tokens', 'entero')}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-surface shadow-xs">
              <span className="text-[10px] font-mono text-text-faint block">Tokens / Paso</span>
              <div className="text-lg font-bold font-mono text-text mt-1">
                {formatValue(topes.tokens_por_paso, 'tokens', 'entero')}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-surface shadow-xs">
              <span className="text-[10px] font-mono text-text-faint block">Tokens / Trabajo</span>
              <div className="text-lg font-bold font-mono text-orange-600 dark:text-orange-400 mt-1">
                {formatValue(topes.tokens_por_trabajo, 'tokens', 'entero')}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-surface shadow-xs">
              <span className="text-[10px] font-mono text-text-faint block">Turnos / Paso</span>
              <div className="text-lg font-bold font-mono text-text mt-1">
                {topes.turnos_por_paso}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-surface shadow-xs">
              <span className="text-[10px] font-mono text-text-faint block">Vueltas Máximas</span>
              <div className="text-lg font-bold font-mono text-text mt-1">
                {topes.vueltas_maximas}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Memoria en Tres Paneles */}
      {memoria && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
            Estructura de Memoria a 3 Capas
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Panel 1: Episódica */}
            <div className="p-5 rounded-xl border border-border bg-surface space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-text">
                <Brain className="w-4 h-4 text-orange-500" />
                <span>1. Memoria Episódica</span>
              </div>
              {typeof memoria.episodica === 'object' && memoria.episodica !== null ? (
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-surface-2 border border-border flex justify-between items-center">
                    <span className="text-text-muted">Corridas registradas</span>
                    <span className="font-mono font-bold text-text">
                      {memoria.episodica.corridas ?? 'N/A'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-surface-2 border border-border flex justify-between items-center">
                    <span className="text-text-muted">Estado en Git</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                      {memoria.episodica.en_git ?? 'N/A'}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-text-muted leading-relaxed">
                  {String(memoria.episodica || 'Registro temporal por corrida en SQLite y trazas.')}
                </p>
              )}
            </div>

            {/* Panel 2: Semántica (RAG) */}
            <div className="p-5 rounded-xl border border-border bg-surface space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-text">
                  <Cpu className="w-4 h-4 text-orange-500" />
                  <span>2. Memoria Semántica (RAG)</span>
                </div>
                <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                  {formatValue(memoria.semantica.rag_hit, '%', 'porcentaje')}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-text-muted">
                  <span>Acierto actual vs Meta ({formatValue(memoria.semantica.meta, '%', 'porcentaje')})</span>
                </div>
                <div className="w-full bg-surface-2 h-2 rounded-full overflow-hidden border border-border">
                  <div
                    className="bg-amber-500 h-full rounded-full"
                    style={{ width: `${memoria.semantica.rag_hit * 100}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-border text-[11px]">
                <span className="text-text-muted">Preguntas que fallan ({memoria.semantica.fallan?.length || 0}):</span>
                <div className="flex flex-wrap gap-1 mt-1 font-mono text-[10px]">
                  {memoria.semantica.fallan?.map((q, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.2 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50"
                    >
                      {q}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Panel 3: Procedimental */}
            <div className="p-5 rounded-xl border border-border bg-surface space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-text">
                <FileText className="w-4 h-4 text-orange-500" />
                <span>3. Memoria Procedimental</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1 font-mono">
                <div className="p-2 rounded bg-surface-2 border border-border">
                  <span className="text-[10px] text-text-faint block font-sans">Vigente</span>
                  <span className="font-bold text-text">{memoria.procedimental.vigente}</span>
                </div>

                <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50">
                  <span className="text-[10px] text-amber-700 dark:text-amber-400 block font-sans">Sin Aprobar</span>
                  <span className="font-bold text-amber-700 dark:text-amber-300">
                    {memoria.procedimental.sin_aprobar}
                  </span>
                </div>

                <div className="p-2 rounded bg-surface-2 border border-border">
                  <span className="text-[10px] text-text-faint block font-sans">Cambiado</span>
                  <span className="font-bold text-text">{memoria.procedimental.cambiado}</span>
                </div>

                <div className="p-2 rounded bg-surface-2 border border-border">
                  <span className="text-[10px] text-text-faint block font-sans">Retirado</span>
                  <span className="font-bold text-text">{memoria.procedimental.retirado}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Permisos por Agente y Guardia (Govern · Permisos) */}
      <div
        id="arnes-permisos-block"
        className={cn(
          'rounded-xl transition-all duration-500',
          highlightPermisos && 'ring-2 ring-purple-500 p-3 bg-purple-500/5'
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-purple-500" />
            <span>Permisos Mínimos por Agente y Guardia</span>
          </h3>
          {guardia && (
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                Acciones negadas: <strong>{guardia.negados}</strong>
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                Cambios deshechos: <strong>{guardia.deshechos}</strong>
              </span>
            </div>
          )}
        </div>
        {permisos.length === 0 ? (
          <div className="p-4 rounded-xl border border-border bg-surface text-xs text-text-muted">
            Sin desglose de permisos por agente en este alcance.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {permisos.map((p) => (
              <div
                key={p.agente}
                className="p-3.5 rounded-xl border border-border bg-surface flex items-center justify-between gap-2 shadow-xs"
              >
                <div>
                  <div className="text-xs font-bold font-mono text-text">{p.agente}</div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    {p.herramientas} herramientas · {p.rutas} rutas
                  </div>
                </div>
                <Shield className="w-4 h-4 text-purple-500 shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Checklist A1-A8 y S1-S5 */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
          Checklist de Especificación y Seguridad (A1–A8 y S1–S5)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {checklist.map((item) => (
            <div
              key={item.codigo}
              className="p-3.5 rounded-xl border border-border bg-surface flex items-start justify-between gap-3 shadow-xs"
            >
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-xs px-1.5 py-0.5 rounded bg-surface-2 text-text-muted border border-border">
                  {item.codigo}
                </span>
                <span className="text-xs font-medium text-text leading-snug">
                  {item.punto}
                </span>
              </div>
              <span
                className={cn(
                  'px-2 py-0.5 rounded text-[10px] font-semibold border capitalize shrink-0',
                  checklistClass(item.estado)
                )}
              >
                {item.estado}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
