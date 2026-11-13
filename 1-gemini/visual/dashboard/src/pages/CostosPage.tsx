import React, { useEffect, useState } from 'react';
import {
  DollarSign,
  ArrowLeft,
  Coins,
  TrendingDown,
  Layers,
  FolderGit2,
  Info,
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

interface GastoPorAgente {
  agente: string;
  tokens: number;
  costo_usd: number;
}

interface SerieTemporalItem {
  fecha: string;
  tokens: number;
  costo_usd: number;
}

interface EscenarioModelo {
  nombre: string;
  reduccion_pct: {
    bajo: number;
    medio: number;
    alto: number;
  };
}

interface GastoPorRepo {
  repo: string;
  nombre: string;
  piso: string;
  tokens: number;
  costo_usd: number;
  corridas: number;
}

interface BloquesCostos {
  total: {
    tokens: number;
    costo_usd: number;
    corridas: number;
  };
  por_agente: GastoPorAgente[];
  serie: SerieTemporalItem[];
  escenarios_modelo: EscenarioModelo[];
  por_repo?: GastoPorRepo[];
  nota: string;
}

export const CostosPage: React.FC = () => {
  const { alcance, repo, setActiveRoute } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesCostos> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesCostos>(alcance, 'costos', repo).then((res) => {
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
        <div className="h-80 bg-neutral-200 dark:bg-neutral-900 rounded-xl"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="Error al cargar Costos"
          mensaje="No se pudieron obtener las métricas financieras para este alcance."
        />
      </div>
    );
  }

  const {
    total,
    por_agente = [],
    serie = [],
    escenarios_modelo = [],
    por_repo = [],
    nota,
  } = data.bloques || {};

  const esProyectos = alcance === 'proyectos';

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
        routeId="costos"
        numero={6}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* 1. Serie Temporal de Consumo (Área con Acento Ámbar) */}
      {serie.length > 0 && (
        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Gasto Estimado en el Tiempo
            </h3>
            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
              Total acumulado: {formatValue(total?.costo_usd, 'usd', 'usd')}
            </span>
          </div>

          <div className="w-full h-44 relative flex items-center justify-center">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 600 140"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="amberCostGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <path
                d="M 20,140 L 20,60 C 150,55 300,10 450,15 C 520,40 550,85 580,85 L 580,140 Z"
                fill="url(#amberCostGrad)"
              />
              <path
                d="M 20,60 C 150,55 300,10 450,15 C 520,40 550,85 580,85"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <circle cx="20" cy="60" r="4" fill="#f59e0b" />
              <circle cx="300" cy="10" r="4" fill="#f59e0b" />
              <circle cx="580" cy="85" r="4" fill="#f59e0b" />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-2 border-t border-neutral-100 dark:border-neutral-800">
            {serie.map((s, idx) => (
              <div key={idx}>
                <span className="text-neutral-500 block text-[10px]">{s.fecha}</span>
                <span className="font-bold text-neutral-900 dark:text-white">
                  {formatValue(s.costo_usd, 'usd', 'usd')}
                </span>
                <span className="text-[10px] text-neutral-400 block font-sans">
                  ({formatValue(s.tokens, 'tokens', 'entero')})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Desglose de Costos por Agente */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-3">
          Consumo y Costo por Agente
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {por_agente.map((ag) => (
            <div
              key={ag.agente}
              className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 shadow-xs flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100 font-mono truncate block">
                  {ag.agente}
                </span>
                <span className="text-[11px] text-neutral-500 font-mono block mt-1">
                  {formatValue(ag.tokens, 'tokens', 'entero')}
                </span>
              </div>
              <div className="mt-3 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-sm font-mono font-bold text-amber-600 dark:text-amber-400">
                {formatValue(ag.costo_usd, 'usd', 'usd')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Tabla por Repositorio (Solo en Alcance Proyectos) */}
      {esProyectos && por_repo.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FolderGit2 className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Desglose de Costos por Repositorio
            </h3>
          </div>

          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-neutral-50 dark:bg-neutral-900/80 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
                <tr>
                  <th className="px-4 py-3 font-semibold font-sans">Repositorio</th>
                  <th className="px-4 py-3 font-semibold font-sans">Piso / Función</th>
                  <th className="px-4 py-3 font-semibold font-sans">Corridas</th>
                  <th className="px-4 py-3 font-semibold font-sans">Tokens</th>
                  <th className="px-4 py-3 font-semibold font-sans">Costo Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                {por_repo.map((r) => (
                  <tr key={r.repo} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition">
                    <td className="px-4 py-3 font-semibold text-amber-600 dark:text-amber-400">
                      <div>{r.nombre}</div>
                      <div className="text-[10px] text-neutral-400">{r.repo}</div>
                    </td>
                    <td className="px-4 py-3 font-sans text-neutral-600 dark:text-neutral-300">
                      {r.piso}
                    </td>
                    <td className="px-4 py-3">{r.corridas}</td>
                    <td className="px-4 py-3">{formatValue(r.tokens, 'tokens', 'entero')}</td>
                    <td className="px-4 py-3 font-bold text-neutral-900 dark:text-white">
                      {formatValue(r.costo_usd, 'usd', 'usd')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Escenarios de Ahorro y Simulación de Modelos */}
      {escenarios_modelo.length > 0 && (
        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 space-y-3 shadow-xs">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-emerald-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
              Escenarios de Reducción de Costos con Router
            </h3>
          </div>

          <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
            {escenarios_modelo.map((esc, i) => (
              <div key={i} className="py-2.5 flex items-center justify-between">
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  {esc.nombre}
                </span>
                <div className="flex items-center gap-4 font-mono text-[11px]">
                  <span>Bajo: <strong className="text-emerald-500">{esc.reduccion_pct.bajo} %</strong></span>
                  <span>Medio: <strong className="text-emerald-500">{esc.reduccion_pct.medio} %</strong></span>
                  <span>Alto: <strong className="text-emerald-500">{esc.reduccion_pct.alto} %</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Nota técnica al pie */}
      {nota && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500">
          <Info className="w-4 h-4 shrink-0 text-neutral-400" />
          <span>{nota}</span>
        </div>
      )}
    </div>
  );
};

