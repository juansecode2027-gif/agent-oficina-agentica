import React, { useEffect, useState } from 'react';
import {
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  Clock,
  GitBranch,
  CornerDownLeft,
  Layers,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
} from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { cn } from '../lib/utils';

interface LoopMeta {
  id: string;
  nombre: string;
  estado: 'construido' | 'disenado' | 'pendiente' | 'no-aplica';
  motivo: string;
}

interface GrafoNodo {
  id: string;
  agente: string;
  opcional: boolean;
  revisa: boolean;
  grupo: string | null;
  mide_tamano?: boolean;
}

interface GrafoArista {
  de: string;
  a: string;
  tipo: 'sigue' | 'corrige';
}

interface CorridaItem {
  corrida: string;
  fecha: string;
  estado: string;
  vueltas: number;
  tokens: number | null;
  costo_usd: number | null;
  calidad: number | null;
  tamano: string;
}

interface BloquesLoops {
  loops: LoopMeta[];
  grafo: {
    orquestacion: string;
    vueltas_maximas: number;
    nodos: GrafoNodo[];
    aristas: GrafoArista[];
  };
  corridas: CorridaItem[];
}

export const LoopsPage: React.FC = () => {
  const { alcance, repo, setActiveRoute } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesLoops> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesLoops>(alcance, 'loops', repo).then((res) => {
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-neutral-200 dark:bg-neutral-900 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="Error al cargar Loops"
          mensaje="No se pudieron obtener los datos de loops y corridas para este alcance."
        />
      </div>
    );
  }

  const { loops = [], grafo, corridas = [] } = data.bloques || {};

  const loopStatusClass = (estado: LoopMeta['estado']) => {
    switch (estado) {
      case 'construido':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800';
      case 'disenado':
        return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800';
      case 'pendiente':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800';
      case 'no-aplica':
      default:
        return 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700';
    }
  };

  return (
    <div className="space-y-8">
      {/* Botón de regreso a Inicio */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveRoute('inicio')}
          className="flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>← Volver a Inicio</span>
        </button>
      </div>

      {/* Encabezado y KPIs */}
      <SectionHeader
        routeId="loops"
        numero={2}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* Los 4 Loops del Sistema */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-3">
          Los 4 Loops de la Fábrica
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {loops.map((loop) => (
            <div
              key={loop.id}
              className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                    {loop.nombre}
                  </h4>
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded text-[10px] font-semibold border capitalize',
                      loopStatusClass(loop.estado)
                    )}
                  >
                    {loop.estado}
                  </span>
                </div>
                <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {loop.motivo}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grafo del Loop */}
      {grafo && (
        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-cyan-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                Grafo de Orquestación: {grafo.orquestacion}
              </h3>
            </div>
            <span className="text-[11px] font-mono text-cyan-600 dark:text-cyan-400">
              Máx. {grafo.vueltas_maximas} vueltas de corrección
            </span>
          </div>

          {/* Nodos del Grafo */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {grafo.nodos.map((n) => (
              <div
                key={n.id}
                className={cn(
                  'p-2.5 rounded-lg border text-xs flex flex-col justify-between transition',
                  n.opcional
                    ? 'border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-950/40'
                    : 'border-solid border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950',
                  n.revisa && 'border-cyan-500/60 bg-cyan-50/20 dark:bg-cyan-950/20'
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-neutral-900 dark:text-neutral-100 truncate">
                    {n.id}
                  </span>
                  {n.revisa && (
                    <span className="text-[9px] font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-100 dark:bg-cyan-950 px-1 py-0.2 rounded border border-cyan-300 dark:border-cyan-800">
                      Revisor
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-neutral-500 truncate mt-1">
                  {n.agente}
                </div>
              </div>
            ))}
          </div>

          {/* Aristas de Retorno / Corrección */}
          <div className="pt-2">
            <span className="text-[11px] font-mono text-neutral-500 block mb-2">
              Aristas de corrección en reversa (vueltas de verificación):
            </span>
            <div className="flex flex-wrap gap-2">
              {grafo.aristas
                .filter((a) => a.tipo === 'corrige')
                .map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-50 dark:bg-rose-950/40 border border-dashed border-rose-300 dark:border-rose-800/60 text-rose-700 dark:text-rose-400 text-xs font-mono"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                    <span>{a.de}</span>
                    <span>→</span>
                    <span className="font-bold">{a.a}</span>
                    <span className="text-[9px] uppercase font-sans">(corrige)</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Historial de Corridas */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Historial de Corridas ({corridas.length})
          </h3>
        </div>

        {corridas.length === 0 ? (
          <EmptyState
            titulo="Aún no hay corridas reales"
            mensaje="Las corridas se registrarán automáticamente cuando el lanzador ejecute el flujo de trabajo."
          />
        ) : (
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 dark:bg-neutral-900/80 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Corrida</th>
                    <th className="px-4 py-3 font-semibold">Fecha</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                    <th className="px-4 py-3 font-semibold">Vueltas</th>
                    <th className="px-4 py-3 font-semibold">Tokens</th>
                    <th className="px-4 py-3 font-semibold">Costo USD</th>
                    <th className="px-4 py-3 font-semibold">Calidad</th>
                    <th className="px-4 py-3 font-semibold">Tamaño</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-mono">
                  {corridas.map((c) => (
                    <tr
                      key={c.corrida}
                      className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition text-neutral-800 dark:text-neutral-200"
                    >
                      <td className="px-4 py-3 font-semibold text-cyan-600 dark:text-cyan-400">
                        {c.corrida}
                      </td>
                      <td className="px-4 py-3 text-neutral-500">
                        {c.fecha.replace('T', ' ').slice(0, 16)}
                      </td>
                      <td className="px-4 py-3 font-sans">
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded text-[10px] font-bold uppercase',
                            c.estado === 'aprobada'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800/60'
                          )}
                        >
                          {c.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3">{c.vueltas}</td>
                      <td className="px-4 py-3">
                        {formatValue(c.tokens, 'tokens', 'entero')}
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {formatValue(c.costo_usd, 'usd', 'usd')}
                      </td>
                      <td className="px-4 py-3">
                        {formatValue(c.calidad, 'pts', 'decimal')}
                      </td>
                      <td className="px-4 py-3 capitalize font-sans text-neutral-500">
                        {c.tamano}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

