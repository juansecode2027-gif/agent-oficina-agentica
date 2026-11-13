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
import { SectionPillsNav } from '../components/common/SectionPillsNav';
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
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-surface-2 rounded-xl"></div>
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
        routeId="loops"
        numero={2}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* Fila de navegación rápida entre secciones */}
      <SectionPillsNav />

      {/* Los 4 Loops del Sistema */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
          Los 4 Loops de la Fábrica
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {loops.map((loop) => (
            <div
              key={loop.id}
              className="p-4 rounded-xl border border-border bg-surface flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-text">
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
                <p className="mt-2 text-xs text-text-muted leading-relaxed">
                  {loop.motivo}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grafo del Loop */}
      {grafo && (
        <div className="p-5 rounded-xl border border-border bg-surface space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-text">
                Grafo de Orquestación: {grafo.orquestacion}
              </h3>
            </div>
            <span className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400">
              Máx. {grafo.vueltas_maximas} vueltas de corrección
            </span>
          </div>

          {/* Nodos del Grafo */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {grafo.nodos.map((nodo) => (
              <div
                key={nodo.id}
                className={cn(
                  'p-3 rounded-lg border text-xs flex flex-col justify-between h-20 shadow-2xs',
                  nodo.revisa
                    ? 'border-cyan-300 dark:border-cyan-800/80 bg-cyan-50/50 dark:bg-cyan-950/20'
                    : 'border-border bg-surface-2/60'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-text-faint">{nodo.id}</span>
                  {nodo.revisa && (
                    <span className="text-[9px] px-1 rounded bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-semibold">
                      revisa
                    </span>
                  )}
                </div>
                <div className="font-semibold text-text truncate mt-1">
                  {nodo.agente}
                </div>
                <div className="text-[10px] text-text-muted truncate">
                  {nodo.grupo || 'principal'}
                </div>
              </div>
            ))}
          </div>

          {/* Resumen de Flujo */}
          <div className="pt-3 border-t border-border flex items-center justify-between text-[11px] text-text-muted">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-cyan-500"></span>
                <span>Flujo estándar (sigue)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-b border-dashed border-cyan-500"></span>
                <span>Retorno correctivo (corrige)</span>
              </span>
            </div>
            <span className="font-mono text-text-faint">{grafo.aristas.length} transiciones</span>
          </div>
        </div>
      )}

      {/* Historial de Corridas */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
          Historial de Corridas Recientes ({corridas.length})
        </h3>

        {corridas.length === 0 ? (
          <EmptyState
            titulo="Aún no hay corridas registradas"
            mensaje="Las corridas de los loops aparecerán aquí conforme el orquestador ejecute tareas."
          />
        ) : (
          <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-2 text-text-muted border-b border-border">
                  <tr>
                    <th className="px-4 py-3 font-semibold">ID Corrida</th>
                    <th className="px-4 py-3 font-semibold">Fecha</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                    <th className="px-4 py-3 font-semibold">Vueltas</th>
                    <th className="px-4 py-3 font-semibold">Tokens</th>
                    <th className="px-4 py-3 font-semibold">Costo (USD)</th>
                    <th className="px-4 py-3 font-semibold">Calidad</th>
                    <th className="px-4 py-3 font-semibold">Tamaño</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {corridas.map((c) => (
                    <tr key={c.corrida} className="hover:bg-surface-2/60 transition">
                      <td className="px-4 py-3 font-mono font-medium text-text">
                        {c.corrida}
                      </td>
                      <td className="px-4 py-3 text-text-muted">
                        {new Date(c.fecha).toLocaleDateString('es-CO', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded text-[10px] font-semibold border capitalize',
                            c.estado === 'aprobada'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800/60'
                          )}
                        >
                          {c.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-text">
                        {c.vueltas}
                      </td>
                      <td className="px-4 py-3 font-mono text-text">
                        {formatValue(c.tokens, 'tokens', 'entero')}
                      </td>
                      <td className="px-4 py-3 font-mono text-text">
                        {formatValue(c.costo_usd, 'usd', 'usd')}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {formatValue(c.calidad, 'pts', 'decimal')}
                      </td>
                      <td className="px-4 py-3 text-text-muted uppercase text-[10px] font-mono">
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
