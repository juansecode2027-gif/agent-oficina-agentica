import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  TrendingUp,
  FlaskConical,
  Award,
  AlertCircle,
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

interface CalidadCorrida {
  corrida: string;
  fecha: string;
  calidad: number | null;
}

interface RubricaItem {
  id: string;
  nombre: string;
  version: string;
  aprobacion: string;
  criterios: number;
  cumplen_pct: number;
}

interface ExperimentoItem {
  id: string;
  nombre: string;
  estado: string;
  resultado: string;
}

interface BloquesEvals {
  calidad_por_corrida: CalidadCorrida[];
  rubricas: RubricaItem[];
  experimentos: ExperimentoItem[];
  rag: {
    hit: number;
    meta: number;
    fallan: string[];
  };
}

type EvalsEnfoqueTab = 'examen' | 'puerta' | 'en-uso-real';

const EVALS_TABS: Array<{
  id: EvalsEnfoqueTab;
  label: string;
  fase: string;
  color: string;
}> = [
  { id: 'examen', label: 'Examen', fase: 'Test · Probar', color: '#34d399' },
  { id: 'puerta', label: 'Puerta', fase: 'Deploy · Publicar', color: '#f5b942' },
  { id: 'en-uso-real', label: 'En uso real', fase: 'Monitor · Vigilar', color: '#f472b6' },
];

function getInitialEvalsEnfoque(): EvalsEnfoqueTab {
  if (typeof window === 'undefined') return 'examen';
  const raw = (new URLSearchParams(window.location.search).get('enfoque') || '').toLowerCase();
  if (raw === 'puerta') return 'puerta';
  if (raw === 'en-uso-real') return 'en-uso-real';
  return 'examen';
}

export const EvalsPage: React.FC = () => {
  const { alcance, repo, setActiveRoute } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesEvals> | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<EvalsEnfoqueTab>(getInitialEvalsEnfoque);

  const handleSelectTab = (tabId: EvalsEnfoqueTab) => {
    setActiveTab(tabId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('enfoque', tabId);
      window.history.replaceState({}, '', url.toString());
    }
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesEvals>(alcance, 'evals', repo).then((res) => {
      if (isMounted) {
        setData(res);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [alcance, repo]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="h-72 bg-surface-2 rounded-xl"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="Error al cargar Evals"
          mensaje="No se pudieron obtener los datos de evaluación para este alcance."
        />
      </div>
    );
  }

  const {
    calidad_por_corrida = [],
    rubricas = [],
    experimentos = [],
    rag,
  } = data.bloques || {};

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
        routeId="evals"
        numero={5}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* Fila de navegación rápida entre secciones */}
      <SectionPillsNav />

      {/* Pestañas de enfoque por fase del ciclo ADLC (Examen · Puerta · En uso real) */}
      <div
        role="tablist"
        aria-label="Enfoque de Evals por fase del ciclo ADLC"
        className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl border border-border bg-surface-2/70"
      >
        {EVALS_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`evals-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`evals-panel-${tab.id}`}
              onClick={() => handleSelectTab(tab.id)}
              className={cn(
                'px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-2 cursor-pointer',
                isActive
                  ? 'bg-surface text-text shadow-xs border border-border'
                  : 'text-text-muted hover:text-text hover:bg-surface/50 border border-transparent'
              )}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: tab.color }}
              />
              <span>{tab.label}</span>
              <span className="font-mono text-[10px] text-text-faint">{tab.fase}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'puerta' ? (
        <div
          id="evals-panel-puerta"
          role="tabpanel"
          aria-labelledby="evals-tab-puerta"
        >
          <EmptyState
            titulo="Aún sin datos: se enciende con la puerta de calidad"
            mensaje="En Deploy · Publicar, esta pestaña comparará cada versión candidata contra la línea base y bloqueará la publicación si baja la calidad."
          />
        </div>
      ) : activeTab === 'en-uso-real' ? (
        <div
          id="evals-panel-en-uso-real"
          role="tabpanel"
          aria-labelledby="evals-tab-en-uso-real"
        >
          <EmptyState
            titulo="Aún sin datos: se enciende con la primera corrida real"
            mensaje="En Monitor · Vigilar, esta pestaña evaluará una muestra de corridas reales para detectar si la calidad baja con el tiempo."
          />
        </div>
      ) : (
        <div
          id="evals-panel-examen"
          role="tabpanel"
          aria-labelledby="evals-tab-examen"
          className="space-y-8"
        >
      {/* 1. Evolución de la Calidad por Corrida */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
          Evolución de la Calidad por Corrida (Puntos 0–100)
        </h3>

        {calidad_por_corrida.length === 0 ? (
          <EmptyState
            titulo="Aún no hay corridas evaluadas"
            mensaje="La métrica de calidad se graficará tan pronto se completen corridas evaluadas."
          />
        ) : (
          <div className="p-5 rounded-xl border border-border bg-surface space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted font-mono">
                Línea base esperada: 80 puntos
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Tendencia Positiva</span>
              </span>
            </div>

            {/* Curva SVG punteada con acento verde esmeralda */}
            <div className="w-full h-44 relative flex items-center justify-center">
              <svg
                className="w-full h-full overflow-visible"
                viewBox="0 0 600 140"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="evalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                <path
                  d="M 20,140 L 20,40 C 150,30 250,55 350,55 C 450,55 520,15 580,15 L 580,140 Z"
                  fill="url(#evalGrad)"
                />
                <path
                  d="M 20,40 C 150,30 250,55 350,55 C 450,55 520,15 580,15"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                />

                {/* Puntos destacados */}
                <circle cx="20" cy="40" r="4" fill="#10b981" />
                <circle cx="580" cy="15" r="4" fill="#10b981" />
              </svg>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-text-muted pt-2 border-t border-border">
              {calidad_por_corrida.map((c) => (
                <div key={c.corrida} className="text-center">
                  <div className="font-bold text-text">
                    {c.calidad !== null ? `${c.calidad} pts` : 'sin datos'}
                  </div>
                  <div className="text-[10px] text-text-faint truncate max-w-[140px]">
                    {c.corrida.replace('fab-ai-engineering-', '')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Rúbricas de Verificación */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
          Rúbricas del Loop 2
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rubricas.map((r) => (
            <div
              key={r.id}
              className="p-5 rounded-xl border border-border bg-surface space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-500" />
                  <h4 className="text-sm font-bold text-text">
                    {r.nombre}
                  </h4>
                </div>
                <span className="font-mono text-xs text-text-faint">v{r.version}</span>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-text-muted">{r.criterios} criterios calificados</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatValue(r.cumplen_pct, '%', 'porcentaje')} cumplen
                </span>
              </div>

              <div className="w-full bg-surface-2 h-2 rounded-full overflow-hidden border border-border">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: `${r.cumplen_pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-text-muted">Estado de aprobación:</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 border border-amber-300 dark:border-amber-800/60">
                  {r.aprobacion}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Experimentos E00–E05 */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
          Experimentos E00–E05 (Mejora Continua)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {experimentos.map((e) => (
            <div
              key={e.id}
              className="p-3.5 rounded-xl border border-border bg-surface flex items-start justify-between gap-3 shadow-xs"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                  {e.id}
                </div>
                <div>
                  <div className="text-xs font-bold text-text">
                    {e.nombre}
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    {e.resultado}
                  </div>
                </div>
              </div>

              <span
                className={cn(
                  'px-2 py-0.5 rounded text-[10px] font-semibold border capitalize shrink-0',
                  e.estado === 'hecho'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60'
                    : 'bg-surface-2 text-text-muted border-border'
                )}
              >
                {e.estado}
              </span>
            </div>
          ))}
        </div>
      </div>
      </div>
      )}
    </div>
  );
};
