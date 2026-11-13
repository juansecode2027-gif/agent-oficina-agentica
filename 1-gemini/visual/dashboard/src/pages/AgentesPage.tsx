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
import { SectionPillsNav } from '../components/common/SectionPillsNav';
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
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="h-96 bg-surface-2 rounded-xl"></div>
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
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Inicio</span>
        </button>

        {departamento && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20">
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

      {/* Fila de navegación rápida entre secciones */}
      <SectionPillsNav />

      {/* Tabla de Agentes */}
      {agentes.length === 0 ? (
        <EmptyState
          titulo="Aún no hay agentes registrados"
          mensaje="No se encontraron fichas de agentes para este departamento o repositorio."
        />
      ) : (
        <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Listado de Agentes ({agentes.length})
            </h3>
            <span className="text-[11px] text-text-faint">
              Haz clic en cualquier fila para ver la ficha completa
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-2 text-text-muted border-b border-border">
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
              <tbody className="divide-y divide-border">
                {agentes.map((ag) => {
                  const routerDifiere = ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();

                  return (
                    <tr
                      key={ag.id}
                      onClick={() => setSelectedAgent(ag)}
                      className="hover:bg-surface-2/60 transition cursor-pointer"
                    >
                      <td className="px-4 py-3 font-medium text-text">
                        <div className="flex items-center gap-2">
                          <Bot className="w-4 h-4 text-purple-500 shrink-0" />
                          <span className="font-semibold">{ag.nombre}</span>
                        </div>
                        <div className="text-[10px] text-text-faint font-mono mt-0.5">
                          {ag.id}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono capitalize bg-surface-2 text-text-muted border border-border">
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
                          <div className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">
                            <span>Router bajaría a {ag.modelo_router}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-text-faint">
                            Coincide ({ag.modelo_router})
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono font-medium text-text">
                            v{ag.ficha.version}
                          </span>
                          <span
                            className={cn(
                              'px-1.5 py-0.2 rounded text-[9px] font-semibold uppercase',
                              ag.ficha.estado === 'activa'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400'
                                : 'bg-surface-2 text-text-muted'
                            )}
                          >
                            {ag.ficha.estado}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-text-muted text-[11px]">
                        {ag.pasos?.length || 0} pasos
                      </td>

                      <td className="px-4 py-3 font-mono text-text">
                        {formatValue(ag.tokens_ultima_corrida, 'tokens', 'entero')}
                      </td>

                      <td className="px-4 py-3 font-mono font-semibold text-text">
                        {formatValue(ag.costo_ultima_corrida_usd, 'usd', 'usd')}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <ChevronRight className="w-4 h-4 text-text-faint inline-block" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Panel Deslizante (Sheet) para Detalle del Agente */}
      {selectedAgent && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-surface border-l border-border h-full p-6 overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-purple-500" />
                  <h3 className="font-bold text-base text-text">
                    {selectedAgent.nombre}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="p-1 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase text-text-faint tracking-wider">
                  Identificador y Rol
                </span>
                <div className="text-xs font-mono font-semibold text-text mt-0.5">
                  {selectedAgent.id} · {selectedAgent.rol}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-border bg-surface-2">
                  <span className="text-[10px] text-text-faint block">Modelo en Ficha</span>
                  <span className="text-sm font-bold text-text mt-1 block">
                    {selectedAgent.modelo}
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-border bg-surface-2">
                  <span className="text-[10px] text-text-faint block">Router en Sombra</span>
                  <span className="text-sm font-bold text-purple-600 dark:text-purple-400 mt-1 block">
                    {selectedAgent.modelo_router}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase text-text-faint tracking-wider block mb-2">
                  Pasos de Trabajo Asignados ({selectedAgent.pasos?.length || 0})
                </span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {selectedAgent.pasos?.map((paso, idx) => (
                    <div
                      key={idx}
                      className="text-xs p-2 rounded-lg bg-surface-2 text-text border border-border flex items-center gap-2"
                    >
                      <span className="w-4 h-4 rounded-full bg-border flex items-center justify-center text-[10px] font-mono font-bold text-text-muted">
                        {idx + 1}
                      </span>
                      <span className="truncate">{paso}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border bg-surface-2 space-y-2">
                <div className="text-xs font-semibold text-text">Ficha de Especificación</div>
                <div className="text-xs text-text-muted flex justify-between">
                  <span>Versión:</span>
                  <span className="font-mono text-text">v{selectedAgent.ficha.version}</span>
                </div>
                <div className="text-xs text-text-muted flex justify-between">
                  <span>Estado:</span>
                  <span className="font-mono text-text capitalize">{selectedAgent.ficha.estado}</span>
                </div>
                <div className="text-xs text-text-muted flex justify-between">
                  <span>Aprobación:</span>
                  <span className="font-mono text-text">{selectedAgent.ficha.aprobacion}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-end">
              <button
                onClick={() => setSelectedAgent(null)}
                className="px-4 py-2 rounded-lg bg-surface-2 hover:bg-border text-xs font-semibold text-text transition cursor-pointer"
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
