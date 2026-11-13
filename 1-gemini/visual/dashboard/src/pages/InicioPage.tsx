import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  AlertTriangle,
  Clock,
  ShieldCheck,
  ChevronRight,
  Building2,
  ExternalLink,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
} from '../lib/DashboardDataSource';
import { ROUTE_ACCENTS, getStatusBadge } from '../lib/accents';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { cn } from '../lib/utils';

interface TarjetaInicio {
  ruta: RouteId;
  cifra: {
    valor: number | string | null;
    unidad: string;
    formato: 'entero' | 'decimal' | 'porcentaje' | 'usd' | 'texto';
  };
  subtitulo: string;
  alerta: {
    nivel: 'ok' | 'alerta' | 'error' | 'neutro';
    texto: string;
  } | null;
}

interface AprobacionInicio {
  id: string;
  tipo: string;
  titulo: string;
  desde: string;
  ruta: RouteId;
}

interface BloquesInicio {
  tarjetas: TarjetaInicio[];
  aprobaciones: AprobacionInicio[];
}

export const InicioPage: React.FC = () => {
  const { alcance, repo, setActiveRoute } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesInicio> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesInicio>(alcance, 'inicio', repo).then((res) => {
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
        <div className="h-28 bg-neutral-200 dark:bg-neutral-900 rounded-xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-neutral-200 dark:bg-neutral-900 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="Error al cargar Inicio"
          mensaje="No se pudo obtener la configuración de inicio para este alcance."
        />
      </div>
    );
  }

  const { tarjetas = [], aprobaciones = [] } = data.bloques || {};

  // Nombres y números visibles de las secciones
  const routeMeta: Record<RouteId, { num: number; label: string }> = {
    inicio: { num: 0, label: 'Inicio' },
    agentes: { num: 1, label: 'Agentes' },
    loops: { num: 2, label: 'Loops' },
    arnes: { num: 3, label: 'Arnés' },
    llmops: { num: 4, label: 'LLM / LLMOps' },
    evals: { num: 5, label: 'Evals' },
    costos: { num: 6, label: 'Costos' },
  };

  return (
    <div className="space-y-8">
      {/* Encabezado y KPIs */}
      <SectionHeader
        routeId="inicio"
        numero={null}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* Panel de Botones Grandes (Cuadrícula 3x2 en escritorio) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Secciones del Proyecto · Pulsa para entrar
          </h2>
          <span className="text-xs text-neutral-500 font-mono">6 Módulos</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tarjetas.map((t) => {
            const meta = routeMeta[t.ruta] || { num: 0, label: t.ruta };
            const accent = ROUTE_ACCENTS[t.ruta] || ROUTE_ACCENTS.inicio;
            const isNull = t.cifra.valor === null || t.cifra.valor === undefined;
            const displayVal = formatValue(t.cifra.valor, t.cifra.unidad, t.cifra.formato);

            return (
              <button
                key={t.ruta}
                onClick={() => setActiveRoute(t.ruta)}
                className={cn(
                  'group p-5 rounded-xl border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between relative overflow-hidden shadow-xs hover:shadow-md',
                  'bg-white dark:bg-neutral-900/60 border-neutral-200 dark:border-neutral-800/80 hover:border-neutral-400 dark:hover:border-neutral-700'
                )}
              >
                {/* Franja superior con el acento de la sección */}
                <div
                  className="absolute top-0 left-0 right-0 h-1.5 transition-opacity opacity-90 group-hover:opacity-100"
                  style={{ backgroundColor: accent.darkHex }}
                />

                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-5 h-5 rounded flex items-center justify-center font-mono font-bold text-[11px] text-white"
                        style={{ backgroundColor: accent.darkHex }}
                      >
                        {meta.num}
                      </span>
                      <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200 group-hover:text-neutral-950 dark:group-hover:text-white transition">
                        {meta.label}
                      </span>
                    </div>

                    {/* Marca de dato de ejemplo en cada tarjeta (Ajuste 1) */}
                    {data.ejemplo && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        ejemplo
                      </span>
                    )}
                  </div>

                  {/* Cifra Clave */}
                  <div className="mt-4">
                    <div
                      className={cn(
                        'font-bold tracking-tight',
                        isNull
                          ? 'text-sm font-mono text-neutral-400 dark:text-neutral-500 italic'
                          : 'text-3xl text-neutral-900 dark:text-white'
                      )}
                    >
                      {displayVal}
                    </div>
                    <div className="text-xs text-neutral-500 mt-1 line-clamp-1">
                      {t.subtitulo}
                    </div>
                  </div>
                </div>

                {/* Pie de la tarjeta: Alerta y botón de navegación */}
                <div className="mt-5 pt-3 border-t border-neutral-100 dark:border-neutral-800/60 flex items-center justify-between">
                  {t.alerta ? (
                    <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[190px]">{t.alerta.texto}</span>
                    </div>
                  ) : (
                    <span className="text-[11px] text-neutral-400 dark:text-neutral-600 font-mono">
                      Operación normal
                    </span>
                  )}

                  <div className="flex items-center gap-1 text-xs font-medium text-neutral-500 group-hover:text-blue-500 transition">
                    <span>Entrar</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bandeja de Aprobaciones (Hoja azul hielo) */}
      <div className="p-6 rounded-2xl border border-[#C3D5EA] dark:border-blue-900/40 bg-[#DCE9F7]/70 dark:bg-blue-950/20 backdrop-blur-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#0E1A2E] dark:text-blue-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Bandeja de Aprobaciones · Esperan tu Decisión</span>
            </h3>
            <p className="text-xs text-[#3F5373] dark:text-blue-300/80 mt-0.5">
              Decisiones pendientes en el arnés que requieren validación humana (HITL).
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-600 text-white">
            {aprobaciones.length} Pendientes
          </span>
        </div>

        {aprobaciones.length === 0 ? (
          <EmptyState
            titulo="No hay aprobaciones pendientes"
            mensaje="Todas las decisiones y rúbricas del arnés han sido resueltas."
          />
        ) : (
          <div className="space-y-2.5">
            {aprobaciones.map((ap) => (
              <div
                key={ap.id}
                onClick={() => setActiveRoute(ap.ruta)}
                className="p-3.5 rounded-xl bg-[#F5F9FE] dark:bg-neutral-900 border border-[#C3D5EA] dark:border-neutral-800 flex items-center justify-between gap-3 hover:border-blue-500 transition cursor-pointer group shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                      {ap.titulo}
                    </div>
                    <div className="text-[11px] text-neutral-500 flex items-center gap-2">
                      <span className="capitalize font-mono text-[10px] bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.2 rounded">
                        {ap.tipo}
                      </span>
                      <span>•</span>
                      <span>Sección {ap.ruta}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition flex items-center gap-1 shadow-xs">
                    <span>Revisar</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Botón inferior alternativo de regreso a la Oficina 3D */}
      <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500">
        <span>DevMinus Dubai · Complejo Industrial Agéntico</span>
        <a
          href="http://localhost:5173/?concept=oficina-ai"
          className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-medium hover:underline"
        >
          <Building2 className="w-4 h-4" />
          <span>Volver a la Oficina 3D interactiva ↗</span>
        </a>
      </div>
    </div>
  );
};

