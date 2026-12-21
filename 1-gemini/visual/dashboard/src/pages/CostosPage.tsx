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
import { SectionPillsNav } from '../components/common/SectionPillsNav';
import { EmptyState } from '../components/common/EmptyState';
import { DottedAreaChart } from '../components/dashboard/DottedAreaChart';
import { ExplicacionIndicador } from '../components/common/ExplicacionIndicador';
import { KPIS_COSTOS, TITULOS_COSTOS, COLUMNAS_COSTOS } from '../lib/explicacionesCostos';
import { AntesDeCorrerBlock } from '../components/dashboard/AntesDeCorrerBlock';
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
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="h-80 bg-surface-2 rounded-xl"></div>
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
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Inicio</span>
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
        explicaciones={KPIS_COSTOS}
      />

      {/* Fila de navegación rápida entre secciones */}
      <SectionPillsNav />

      {/* 0. Antes de correr (contrato §17, A113): cuánto podría gastar un trabajo */}
      {!esProyectos && <AntesDeCorrerBlock />}

      {/* 1. Serie Temporal de Consumo (Dotted Area Chart como la plantilla) */}
      {serie.length > 0 && (
        <div className="p-5 rounded-xl border border-border bg-surface space-y-4 shadow-xs">
          <DottedAreaChart
            data={serie.map((s) => ({
              label: s.fecha,
              value1: s.costo_usd,
            }))}
            title="Gasto Estimado en el Tiempo"
            explicacion={TITULOS_COSTOS.serie}
            subtitle={`Total acumulado: ${formatValue(total?.costo_usd, 'usd', 'usd')}`}
            serie1Name="USD"
            height={160}
          />

          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-3 border-t border-border">
            {serie.map((s, idx) => (
              <div key={idx} className="bg-surface-2/40 p-2 rounded-lg">
                <span className="text-text-faint block text-[10px] uppercase">{s.fecha}</span>
                <span className="font-bold text-text text-sm">
                  {formatValue(s.costo_usd, 'usd', 'usd')}
                </span>
                <span className="text-[10px] text-text-muted block font-sans">
                  ({formatValue(s.tokens, 'tokens', 'entero')})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Desglose de Costos por Agente */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
          <ExplicacionIndicador explicacion={TITULOS_COSTOS.por_agente}>Gasto Acumulado por Agente</ExplicacionIndicador>
        </h3>
        <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-2 text-text-muted border-b border-border">
                <tr>
                  <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.agente}>Agente</ExplicacionIndicador></th>
                  <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.tokens}>Tokens Consumidos</ExplicacionIndicador></th>
                  <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.inversion}>Inversión (USD)</ExplicacionIndicador></th>
                  <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.proporcion}>Proporción del Total</ExplicacionIndicador></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {por_agente.map((a) => {
                  const pct = total?.costo_usd ? (a.costo_usd / total.costo_usd) * 100 : 0;

                  return (
                    <tr key={a.agente} className="hover:bg-surface-2/60 transition">
                      <td className="px-4 py-3 font-mono font-medium text-text">
                        {a.agente}
                      </td>
                      <td className="px-4 py-3 font-mono text-text">
                        {formatValue(a.tokens, 'tokens', 'entero')}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-amber-600 dark:text-amber-400">
                        {formatValue(a.costo_usd, 'usd', 'usd')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-surface-2 h-2 rounded-full overflow-hidden border border-border">
                            <div
                              className="bg-amber-500 h-full rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-text-muted">
                            {pct.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 3. Escenarios de Reducción con Modelos */}
      {escenarios_modelo.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
            <ExplicacionIndicador explicacion={TITULOS_COSTOS.escenarios}>Escenarios de Ahorro y Optimización de Modelo</ExplicacionIndicador>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {escenarios_modelo.map((sc, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-border bg-surface space-y-3 shadow-xs"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-text">
                  <Coins className="w-4 h-4 text-amber-500" />
                  <span>{sc.nombre}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                  <div className="p-2 rounded-lg bg-surface-2 border border-border">
                    <span className="text-[10px] text-text-faint block">Bajo</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      -{sc.reduccion_pct.bajo}%
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-surface-2 border border-border">
                    <span className="text-[10px] text-text-faint block">Medio</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      -{sc.reduccion_pct.medio}%
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-surface-2 border border-border">
                    <span className="text-[10px] text-text-faint block">Alto</span>
                    <span className="font-bold text-text">
                      -{sc.reduccion_pct.alto}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Tabla por Repositorio (cuando el alcance es proyectos) */}
      {esProyectos && por_repo.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
            <ExplicacionIndicador explicacion={TITULOS_COSTOS.por_repo}>Costos Distribuidos por Repositorio</ExplicacionIndicador>
          </h3>
          <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-2 text-text-muted border-b border-border">
                  <tr>
                    <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.repositorio}>Repositorio</ExplicacionIndicador></th>
                    <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.piso}>Piso</ExplicacionIndicador></th>
                    <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.corridas}>Corridas</ExplicacionIndicador></th>
                    <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.tokens}>Tokens</ExplicacionIndicador></th>
                    <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={COLUMNAS_COSTOS.costo_total}>Costo Total</ExplicacionIndicador></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {por_repo.map((r) => (
                    <tr key={r.repo} className="hover:bg-surface-2/60 transition">
                      <td className="px-4 py-3 font-medium text-text">
                        <div className="flex items-center gap-2">
                          <FolderGit2 className="w-3.5 h-3.5 text-text-muted" />
                          <span>{r.nombre}</span>
                        </div>
                        <span className="text-[10px] font-mono text-text-faint">{r.repo}</span>
                      </td>
                      <td className="px-4 py-3 text-text-muted">{r.piso}</td>
                      <td className="px-4 py-3 font-mono text-text">{r.corridas}</td>
                      <td className="px-4 py-3 font-mono text-text">
                        {formatValue(r.tokens, 'tokens', 'entero')}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-amber-600 dark:text-amber-400">
                        {formatValue(r.costo_usd, 'usd', 'usd')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Nota al pie */}
      {nota && (
        <div className="flex items-start gap-2 p-3.5 rounded-xl border border-border bg-surface-2 text-xs text-text-muted">
          <Info className="w-4 h-4 text-text-faint shrink-0 mt-0.5" />
          <span>{nota}</span>
        </div>
      )}
    </div>
  );
};
