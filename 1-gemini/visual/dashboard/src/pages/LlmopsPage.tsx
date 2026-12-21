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
  fetchSectionDataDepartamento,
  ResultadoDepartamento,
  formatValue,
} from '../lib/DashboardDataSource';
import { SelectorDepartamento } from '../components/common/SelectorDepartamento';
import { SectionHeader } from '../components/common/SectionHeader';
import { SectionPillsNav } from '../components/common/SectionPillsNav';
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
  const { alcance, repo, departamento, setActiveRoute } = useDashboardStore();
  const [resultado, setResultado] = useState<ResultadoDepartamento<BloquesLLMOps> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionDataDepartamento<BloquesLLMOps>(alcance, 'llmops', repo, departamento).then((res) => {
      if (isMounted) {
        setResultado(res);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [alcance, repo, departamento]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="h-96 bg-surface-2 rounded-xl"></div>
      </div>
    );
  }

  const volver = (
    <div className="flex items-center justify-between">
      <button
        onClick={() => setActiveRoute('inicio')}
        className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Volver a Inicio</span>
      </button>
    </div>
  );

  // Departamento sin datos: se dice así, nunca se muestra el total (§18).
  if (resultado?.tipo === 'sin-datos') {
    return (
      <div className="space-y-6">
        {volver}
        <SelectorDepartamento />
        <EmptyState
          titulo="Sin datos todavía"
          mensaje="Este departamento aún no tiene corridas con modelos, router ni trazas. Cuando las tenga, LLMOps las mostrará aquí con los mismos indicadores que el total."
        />
      </div>
    );
  }

  if (resultado?.tipo !== 'datos') {
    return (
      <div className="space-y-6">
        {volver}
        <SelectorDepartamento />
        <EmptyState
          titulo="Error al cargar LLMOps"
          mensaje="No se pudieron obtener las métricas de LLMOps para este alcance."
        />
      </div>
    );
  }

  const data = resultado.payload;
  const { modelos = [], router, latencia = [], checklist = [] } = data.bloques || {};

  return (
    <div className="space-y-8">
      {/* Botón de regreso a Inicio */}
      {volver}

      {/* Filtro de departamento (A115) */}
      <SelectorDepartamento />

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

      {/* Fila de navegación rápida entre secciones */}
      <SectionPillsNav />

      {/* Panel del Router en Sombra */}
      {router && (
        <div className="p-5 rounded-xl border border-fuchsia-300 dark:border-fuchsia-900/50 bg-fuchsia-50/30 dark:bg-fuchsia-950/15 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-fuchsia-200 dark:border-fuchsia-900/40 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-text">
                Router de Modelos · Modo: {router.modo}
              </h3>
            </div>
            <span className="text-[11px] font-mono text-fuchsia-700 dark:text-fuchsia-400">
              Reglas v{router.reglas_version}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-surface border border-border">
              <span className="text-text-faint block text-[10px] font-mono">Última Corrida</span>
              <span className="text-sm font-bold text-text capitalize mt-0.5 block">
                {router.tamano_ultima_corrida}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-surface border border-border">
              <span className="text-text-faint block text-[10px] font-mono">Pasos Redundantes</span>
              <span className="text-sm font-bold text-text mt-0.5 block">
                {router.pasos_que_sobran} pasos
              </span>
            </div>

            <div className="p-3 rounded-lg bg-surface border border-border">
              <span className="text-text-faint block text-[10px] font-mono">Operación Actual</span>
              <span className="text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-400 mt-0.5 block">
                Anota sin interferir
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tabla de Modelos por Agente */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
          Asignación de Modelos: Ficha frente a Router
        </h3>
        <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-2 text-text-muted border-b border-border">
                <tr>
                  <th className="px-4 py-3 font-semibold">Agente</th>
                  <th className="px-4 py-3 font-semibold">Modelo en Ficha</th>
                  <th className="px-4 py-3 font-semibold">Decisión del Router</th>
                  <th className="px-4 py-3 font-semibold">Evidencia Empírica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {modelos.map((m, idx) => (
                  <tr key={idx} className="hover:bg-surface-2/60 transition">
                    <td className="px-4 py-3 font-medium font-mono text-text">
                      {m.agente}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-surface-2 text-text-muted border border-border">
                        {m.ficha}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-800 dark:text-fuchsia-300 border border-fuchsia-300 dark:border-fuchsia-800/50">
                        {m.router}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-muted text-[11px]">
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
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
            Latencia por Paso (Segundos)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {latencia.map((l) => (
              <div
                key={l.paso}
                className="p-3 rounded-xl border border-border bg-surface shadow-xs flex flex-col justify-between"
              >
                <span className="text-[11px] font-bold text-text truncate">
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
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
            Checklist de Modelos y Observabilidad (M1–M3, L1–L6)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {checklist.map((c) => (
              <div
                key={c.codigo}
                className="p-3.5 rounded-xl border border-border bg-surface flex items-start justify-between gap-3 shadow-xs"
              >
                <div className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-xs px-1.5 py-0.5 rounded bg-surface-2 text-text-muted border border-border">
                    {c.codigo}
                  </span>
                  <span className="text-xs font-medium text-text leading-snug">
                    {c.punto}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold border capitalize bg-surface-2 text-text-muted border-border">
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
