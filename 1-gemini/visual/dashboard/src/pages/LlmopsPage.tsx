import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  ArrowLeft,
  Cpu,
  Activity,
  Zap,
  TrendingDown,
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

interface ModeloAgente {
  agente: string;
  ficha: string;
  router: string;
  evidencia: string;
}

interface LatenciaPaso {
  paso: string;
  segundos: number;
}

interface ChecklistItem {
  codigo: string;
  punto: string;
  estado: 'completo' | 'parcial' | 'falta' | 'no-aplica';
}

interface BloquesLLMOps {
  modelos: ModeloAgente[];
  router: {
    modo: string;
    reglas_version: string;
    tamano_ultima_corrida: string;
    pasos_que_sobran: number;
    tokens_con_router?: number;
    costo_con_router_usd?: number;
  };
  latencia: LatenciaPaso[];
  trazas: {
    almacen: string;
    eventos: number;
  };
  versionado: {
    prompts: string;
    fichas: string;
  };
  checklist: ChecklistItem[];
}

export const LlmopsPage: React.FC = () => {
  const { alcance, repo, setActiveRoute } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesLLMOps> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesLLMOps>(alcance, 'llmops', repo).then((res) => {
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
          titulo="Error al cargar LLMOps"
          mensaje="No se pudieron obtener las métricas de LLMOps para este alcance."
        />
      </div>
    );
  }

  const { modelos = [], router, latencia = [], checklist = [] } = data.bloques || {};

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
        routeId="llmops"
        numero={4}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* Panel del Router en Sombra */}
      {router && (
        <div className="p-5 rounded-xl border border-fuchsia-200 dark:border-fuchsia-900/50 bg-fuchsia-50/20 dark:bg-fuchsia-950/15 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-fuchsia-200 dark:border-fuchsia-900/40 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
                Router de Modelos · Modo: {router.modo}
              </h3>
            </div>
            <span className="text-[11px] font-mono text-fuchsia-600 dark:text-fuchsia-400">
              Reglas v{router.reglas_version}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="text-neutral-500 block text-[10px] font-mono">Última Corrida</span>
              <span className="text-sm font-bold text-neutral-900 dark:text-white capitalize mt-0.5 block">
                {router.tamano_ultima_corrida}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="text-neutral-500 block text-[10px] font-mono">Pasos Redundantes</span>
              <span className="text-sm font-bold text-neutral-900 dark:text-white mt-0.5 block">
                {router.pasos_que_sobran} pasos
              </span>
            </div>

            <div className="p-3 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <span className="text-neutral-500 block text-[10px] font-mono">Operación Actual</span>
              <span className="text-xs font-semibold text-fuchsia-600 dark:text-fuchsia-400 mt-0.5 block">
                Anota sin interferir
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tabla de Modelos por Agente */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-3">
          Asignación de Modelos: Ficha frente a Router
        </h3>
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 dark:bg-neutral-900/80 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Agente</th>
                  <th className="px-4 py-3 font-semibold">Modelo en Ficha</th>
                  <th className="px-4 py-3 font-semibold">Decisión del Router</th>
                  <th className="px-4 py-3 font-semibold">Evidencia Empírica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                {modelos.map((m, idx) => (
                  <tr key={idx} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition">
                    <td className="px-4 py-3 font-medium font-mono text-neutral-900 dark:text-neutral-100">
                      {m.agente}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                        {m.ficha}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-300 dark:border-fuchsia-800/50">
                        {m.router}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-neutral-500 text-[11px]">
                      {m.evidencia}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Latencia por Paso */}
      {latencia.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-3">
            Latencia por Paso (Segundos)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {latencia.map((l) => (
              <div
                key={l.paso}
                className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 shadow-xs flex flex-col justify-between"
              >
                <span className="text-[11px] font-bold text-neutral-800 dark:text-neutral-200 truncate">
                  {l.paso}
                </span>
                <span className="text-base font-mono font-bold text-fuchsia-600 dark:text-fuchsia-400 mt-1">
                  {l.segundos} s
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Checklist M y L */}
      {checklist.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-3">
            Checklist de Modelos y Observabilidad (M1–M3, L1–L6)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {checklist.map((c) => (
              <div
                key={c.codigo}
                className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 flex items-start justify-between gap-3 shadow-xs"
              >
                <div className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-xs px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                    {c.codigo}
                  </span>
                  <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 leading-snug">
                    {c.punto}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold border capitalize bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                  {c.estado}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

