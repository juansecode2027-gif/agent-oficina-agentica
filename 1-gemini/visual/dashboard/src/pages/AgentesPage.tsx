import React, { useEffect, useState } from 'react';
import {
  Users,
  Bot,
  ArrowUpDown,
  X,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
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

interface AgenteItem {
  id: string;
  nombre: string;
  rol: string;
  modelo: string;
  modelo_router: string;
  ficha: {
    version: string;
    estado: string;
    aprobacion: string;
  };
  pasos: string[];
  tokens_ultima_corrida: number | null;
  costo_ultima_corrida_usd: number | null;
}

interface BloquesAgentes {
  departamento: {
    id: string;
    nombre: string;
  };
  agentes: AgenteItem[];
}

export const AgentesPage: React.FC = () => {
  const { alcance, repo, setActiveRoute } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesAgentes> | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState<AgenteItem | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesAgentes>(alcance, 'agentes', repo).then((res) => {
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
        <div className="h-96 bg-neutral-200 dark:bg-neutral-900 rounded-xl"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="Error al cargar Agentes"
          mensaje="No se pudo obtener el catálogo de agentes para este alcance."
        />
      </div>
    );
  }

  const { agentes = [], departamento } = data.bloques || {};

  return (
    <div className="space-y-6">
      {/* Botón de regreso a Inicio */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveRoute('inicio')}
          className="flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>← Volver a Inicio</span>
        </button>

        {departamento && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/20">
            {departamento.nombre}
          </span>
        )}
      </div>

      {/* Encabezado y KPIs */}
      <SectionHeader
        routeId="agentes"
        numero={1}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* Tabla de Agentes */}
      {agentes.length === 0 ? (
        <EmptyState
          titulo="Aún no hay agentes registrados"
          mensaje="No se encontraron fichas de agentes para este departamento o repositorio."
        />
      ) : (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Listado de Agentes ({agentes.length})
            </h3>
            <span className="text-[11px] text-neutral-500">
              Haz clic en cualquier fila para ver la ficha completa
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 dark:bg-neutral-900/80 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Agente</th>
                  <th className="px-4 py-3 font-semibold">Rol</th>
                  <th className="px-4 py-3 font-semibold">Modelo</th>
                  <th className="px-4 py-3 font-semibold">Router en Sombra</th>
                  <th className="px-4 py-3 font-semibold">Ficha</th>
                  <th className="px-4 py-3 font-semibold">Pasos</th>
                  <th className="px-4 py-3 font-semibold">Tokens (Última)</th>
                  <th className="px-4 py-3 font-semibold">Costo (USD)</th>
                  <th className="px-4 py-3 font-semibold text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                {agentes.map((ag) => {
                  const routerDifiere = ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();

                  return (
                    <tr
                      key={ag.id}
                      onClick={() => setSelectedAgent(ag)}
                      className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition cursor-pointer"
                    >
                      <td className="px-4 py-3 font-medium text-neutral-900 dark:text-neutral-100">
                        <div className="flex items-center gap-2">
                          <Bot className="w-4 h-4 text-violet-500 shrink-0" />
                          <span className="font-semibold">{ag.nombre}</span>
                        </div>
                        <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                          {ag.id}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono capitalize bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                          {ag.rol}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider',
                            ag.modelo.toLowerCase().includes('opus')
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300 dark:border-blue-800/60'
                          )}
                        >
                          {ag.modelo}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        {routerDifiere ? (
                          <div className="text-[11px] text-violet-600 dark:text-violet-400 font-medium">
                            <span>Router bajaría a {ag.modelo_router}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-neutral-400">
                            Coincide ({ag.modelo_router})
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px]">v{ag.ficha.version}</span>
                          <span
                            className={cn(
                              'px-1.5 py-0.2 rounded text-[9px] font-bold uppercase',
                              ag.ficha.aprobacion.toLowerCase().includes('sin')
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border border-amber-300 dark:border-amber-800/50'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/50'
                            )}
                          >
                            {ag.ficha.aprobacion}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1 max-w-[150px]">
                          {ag.pasos.map((p, idx) => (
                            <span
                              key={idx}
                              className="px-1.5 py-0.2 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 font-mono text-[10px]"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3 font-mono text-neutral-700 dark:text-neutral-300">
                        {formatValue(ag.tokens_ultima_corrida, 'tokens', 'entero')}
                      </td>

                      <td className="px-4 py-3 font-mono font-semibold text-neutral-900 dark:text-neutral-100">
                        {formatValue(ag.costo_ultima_corrida_usd, 'usd', 'usd')}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <ChevronRight className="w-4 h-4 text-neutral-400 ml-auto" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sheet Lateral: Ficha Detallada del Agente */}
      {selectedAgent && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 h-full p-6 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-violet-500" />
                  <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                    Ficha del Agente
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="p-1 rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-xs">
                <div>
                  <label className="text-neutral-400 uppercase font-mono text-[10px]">
                    Nombre del Agente
                  </label>
                  <div className="text-base font-bold text-neutral-900 dark:text-white mt-0.5">
                    {selectedAgent.nombre}
                  </div>
                  <div className="text-neutral-400 font-mono text-[11px]">
                    ID: {selectedAgent.id}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                    <span className="text-[10px] text-neutral-400 font-mono">Rol de Operación</span>
                    <div className="font-semibold capitalize text-neutral-800 dark:text-neutral-200 mt-1">
                      {selectedAgent.rol}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                    <span className="text-[10px] text-neutral-400 font-mono">Modelo Asignado</span>
                    <div className="font-semibold uppercase text-violet-600 dark:text-violet-400 mt-1">
                      {selectedAgent.modelo}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                  <span className="text-[10px] text-neutral-400 font-mono">Estado de la Ficha</span>
                  <div className="flex items-center justify-between text-xs">
                    <span>Versión:</span>
                    <span className="font-mono font-semibold">v{selectedAgent.ficha.version}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Estado:</span>
                    <span className="capitalize">{selectedAgent.ficha.estado}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Aprobación:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {selectedAgent.ficha.aprobacion}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 uppercase font-mono text-[10px]">
                    Pasos Asignados en el Pipeline
                  </label>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selectedAgent.pasos.map((p, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 font-mono text-xs"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                    <span className="text-[10px] text-neutral-400 font-mono">Tokens (Última)</span>
                    <div className="font-mono font-bold text-neutral-900 dark:text-white mt-1">
                      {formatValue(selectedAgent.tokens_ultima_corrida, 'tokens', 'entero')}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                    <span className="text-[10px] text-neutral-400 font-mono">Costo Estimado</span>
                    <div className="font-mono font-bold text-neutral-900 dark:text-white mt-1">
                      {formatValue(selectedAgent.costo_ultima_corrida_usd, 'usd', 'usd')}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
              <button
                onClick={() => setSelectedAgent(null)}
                className="px-4 py-2 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-semibold cursor-pointer"
              >
                Cerrar Ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

