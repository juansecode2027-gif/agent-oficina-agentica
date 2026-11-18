import React, { useEffect, useState, useMemo } from 'react';
import {
  Building2,
  AlertTriangle,
  ArrowUpDown,
  Filter,
  Search,
  CheckCircle2,
  Calendar,
  ExternalLink,
  Info,
  FileText,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { SectionPayload, fetchSectionData, formatUsd, formatValue } from '../lib/DashboardDataSource';
import { getDepartmentDotColor } from '../lib/accents';
import { cn } from '../lib/utils';

interface PrecioApiModel {
  modelo: string;
  entrada: number;
  salida: number;
  cache_lectura: number | null;
  nota?: string;
}

interface FuenteItem {
  que: string;
  url: string;
}

interface SupuestosEnterprise {
  modelo_de_cobro: string;
  asiento_usd_mes: number;
  minimo_asientos: number;
  facturacion: string;
  uso: string;
  limites: string;
  precios_api_usd_por_millon: Record<string, PrecioApiModel>;
  fuentes: FuenteItem[];
  consultado: string;
  aviso: string;
  supuesto_principal: string;
  prorrateo: string;
}

interface OrganizacionEnterprise {
  asientos: number;
  asientos_cobrados: number;
  asientos_por_minimo: number;
  asientos_usd_mes: number;
  asientos_usd_ano: number;
  asientos_usd_dia: number;
  tope_usd_mes: {
    valor: number;
    es_propuesta: boolean;
  };
}

interface CorridaDiaEnterprise {
  etiqueta: string;
  corrida: string;
  tokens: number;
  uso_usd: number;
}

interface SeriePuntoEnterprise {
  etiqueta: string;
  fecha?: string;
  tokens: number;
  asientos_usd: number;
  uso_usd: number;
  total_usd: number;
}

interface PeriodoTotalEnterprise {
  tokens: number;
  asientos_usd: number;
  uso_usd: number;
  total_usd: number;
}

interface PeriodoEnterprise {
  etiqueta: string;
  subtitulo: string;
  dias: number;
  serie: (CorridaDiaEnterprise | SeriePuntoEnterprise)[];
  total: PeriodoTotalEnterprise;
  solo_api: {
    total_usd: number;
  };
  tope_usd: {
    valor: number;
    es_propuesta: boolean;
  };
  uso_tope: number;
}

interface DepartamentoEnterprise {
  departamento: {
    id: string;
    nombre: string;
  };
  asientos: number;
  asientos_usd_mes: number;
  uso_usd_mes: number | null;
  total_usd_mes: number;
  tope_usd_mes: {
    valor: number;
    es_propuesta: boolean;
  };
  uso_tope: number;
  agentes_activos: number;
  vacantes_ociosas: number;
  estado: 'con-agentes' | 'sin-agentes';
  ruta: {
    route: string;
    departamento: string;
  };
}

interface AgenteEnterprise {
  agente: string;
  nombre: string;
  modelo: string;
  departamento: {
    id: string;
    nombre: string;
  };
  asiento_usd_mes: number;
  uso_usd_mes: number | null;
  total_usd_mes: number;
  tokens_mes: number | null;
  corridas_mes: number;
  activo: boolean;
  ruta: {
    route: string;
    departamento: string;
    agente: string;
  };
}

interface BloquesEnterprise {
  supuestos: SupuestosEnterprise;
  organizacion: OrganizacionEnterprise;
  periodos: {
    dia: PeriodoEnterprise;
    semana: PeriodoEnterprise;
    mes: PeriodoEnterprise;
  };
  por_departamento: DepartamentoEnterprise[];
  por_agente: AgenteEnterprise[];
}

type PeriodoKey = 'dia' | 'semana' | 'mes';
type ModoCosto = 'enterprise' | 'solo-api';
type SortAgenteCol = 'total_usd_mes' | 'uso_usd_mes' | 'tokens_mes' | 'corridas_mes' | 'nombre';

export const EnterprisePage: React.FC = () => {
  const { alcance, repo, modo, navigateTo } = useDashboardStore();

  const [data, setData] = useState<SectionPayload<BloquesEnterprise> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Parámetros de URL
  const [periodo, setPeriodo] = useState<PeriodoKey>('semana');
  const [modoCosto, setModoCosto] = useState<ModoCosto>('enterprise');

  // Filtros de tabla por agente
  const [filtroAgente, setFiltroAgente] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('todos');
  const [sortCol, setSortCol] = useState<SortAgenteCol>('total_usd_mes');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  // Sincronizar estado inicial desde la URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pParam = params.get('periodo');
    const mParam = params.get('modo_costo');

    if (pParam === 'dia' || pParam === 'semana' || pParam === 'mes') {
      setPeriodo(pParam);
    }
    if (mParam === 'enterprise' || mParam === 'solo-api') {
      setModoCosto(mParam);
    }
  }, []);

  const actualizarParams = (p: PeriodoKey, m: ModoCosto) => {
    setPeriodo(p);
    setModoCosto(m);

    const url = new URL(window.location.href);
    url.searchParams.set('periodo', p);
    url.searchParams.set('modo_costo', m);
    window.history.replaceState({}, '', url.toString());
  };

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    setError(null);

    fetchSectionData<BloquesEnterprise>(alcance, 'enterprise', repo)
      .then((res) => {
        if (cancel) return;
        if (!res || !res.bloques) {
          setError('No fue posible cargar la simulación de Claude Enterprise.');
        } else {
          setData(res);
        }
      })
      .catch((err) => {
        if (!cancel) setError(err?.message || 'Error de conexión');
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });

    return () => {
      cancel = true;
    };
  }, [alcance, repo]);

  const { supuestos, organizacion, periodos, por_departamento = [], por_agente = [] } =
    data?.bloques || {};

  const periodoActual = periodos ? periodos[periodo] : null;

  // Filtrado y ordenación de agentes
  const agentesFiltrados = useMemo(() => {
    return por_agente
      .filter((a) => {
        const matchesQuery =
          a.nombre.toLowerCase().includes(filtroAgente.toLowerCase()) ||
          a.departamento.nombre.toLowerCase().includes(filtroAgente.toLowerCase()) ||
          a.modelo.toLowerCase().includes(filtroAgente.toLowerCase()) ||
          a.agente.toLowerCase().includes(filtroAgente.toLowerCase());

        const matchesDept = deptFilter === 'todos' || a.departamento.id === deptFilter;

        return matchesQuery && matchesDept;
      })
      .sort((a, b) => {
        let valA: any = a[sortCol];
        let valB: any = b[sortCol];

        if (valA === null || valA === undefined) valA = -1;
        if (valB === null || valB === undefined) valB = -1;

        if (typeof valA === 'string') {
          return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortAsc ? valA - valB : valB - valA;
      });
  }, [por_agente, filtroAgente, deptFilter, sortCol, sortAsc]);

  const toggleSort = (col: SortAgenteCol) => {
    if (sortCol === col) {
      setSortAsc(!sortAsc);
    } else {
      setSortCol(col);
      setSortAsc(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-action border-t-transparent animate-spin" />
        <p className="text-xs text-text-muted">Cargando simulación Claude Enterprise...</p>
      </div>
    );
  }

  if (error || !data || !supuestos) {
    return (
      <div className="p-6 rounded-xl bg-surface border border-border text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-state-alerta mx-auto" />
        <h3 className="text-sm font-semibold text-text">Error al cargar simulación</h3>
        <p className="text-xs text-text-muted max-w-md mx-auto">
          {error || 'No hay datos simulados disponibles para este alcance.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Encabezado */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-7 h-7 rounded-lg bg-[var(--accent-enterprise)] text-white dark:text-zinc-950 flex items-center justify-center shadow-xs">
              <Building2 className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-text tracking-tight">Claude Enterprise</h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-enterprise)]/15 text-[var(--accent-enterprise)] border border-[var(--accent-enterprise)]/30 uppercase tracking-wider">
              Simulación
            </span>
            <span className="text-xs text-text-faint font-mono">
              Corte al {(data as any)?.hoy || '2026-11-18'}
            </span>
          </div>
          <p className="text-xs text-text-muted mt-1 max-w-2xl">
            {data.pregunta}
          </p>
          <div className="mt-2 text-xs text-text-faint flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-text-faint shrink-0" />
            <span className="italic">{supuestos.supuesto_principal}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => navigateTo({ route: 'inicio' })}
            className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-2 border border-border text-xs font-medium text-text transition cursor-pointer"
          >
            ← Volver a Inicio
          </button>
        </div>
      </div>

      {/* 2. Cinco Tarjetas con los KPIs en orden */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {data.kpis.map((kpi) => {
          const isAlerta = kpi.estado === 'alerta';
          const isNull = kpi.valor === null || kpi.valor === undefined;
          const valorDisplay =
            kpi.formato === 'usd'
              ? formatUsd(typeof kpi.valor === 'number' ? kpi.valor : null)
              : formatValue(kpi.valor, kpi.unidad, kpi.formato);

          return (
            <div
              key={kpi.id}
              className={cn(
                'p-4 rounded-xl bg-surface border transition shadow-2xs flex flex-col justify-between',
                isAlerta
                  ? 'border-state-alerta/50 bg-state-alerta/5 dark:bg-state-alerta/10'
                  : 'border-border'
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-medium text-text-muted truncate">
                    {kpi.etiqueta}
                  </span>
                  {isAlerta && (
                    <AlertTriangle className="w-3.5 h-3.5 text-state-alerta shrink-0" />
                  )}
                </div>
                <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-text">
                  {isNull ? '—' : valorDisplay}
                </div>
              </div>
              {kpi.detalle && (
                <div
                  className={cn(
                    'mt-2 text-[11px] leading-tight truncate',
                    isAlerta ? 'text-state-alerta font-medium' : 'text-text-faint'
                  )}
                  title={kpi.detalle}
                >
                  {kpi.detalle}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Gráfica de gasto (Día · Semana · Mes) + Selector (Enterprise · Solo API) */}
      <div className="p-5 rounded-xl bg-surface border border-border shadow-xs space-y-4">
        {/* Controles de la gráfica */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-text">Gasto del período</h2>
            <p className="text-xs text-text-muted mt-0.5">
              {modoCosto === 'enterprise'
                ? 'Barras apiladas: Asientos fijos abajo y consumo de tokens a precio de API arriba.'
                : 'Solo consumo de tokens a precio de API (excluye el costo fijo de asientos).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Selector de Modo de Costo */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-surface-2 border border-border text-xs">
              <button
                onClick={() => actualizarParams(periodo, 'enterprise')}
                className={cn(
                  'px-2.5 py-1 rounded-md font-medium transition cursor-pointer',
                  modoCosto === 'enterprise'
                    ? 'bg-surface text-text shadow-xs font-semibold'
                    : 'text-text-muted hover:text-text'
                )}
                aria-pressed={modoCosto === 'enterprise'}
              >
                Enterprise
              </button>
              <button
                onClick={() => actualizarParams(periodo, 'solo-api')}
                className={cn(
                  'px-2.5 py-1 rounded-md font-medium transition cursor-pointer',
                  modoCosto === 'solo-api'
                    ? 'bg-surface text-text shadow-xs font-semibold'
                    : 'text-text-muted hover:text-text'
                )}
                aria-pressed={modoCosto === 'solo-api'}
              >
                Solo API
              </button>
            </div>

            {/* Selector de Período */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-surface-2 border border-border text-xs">
              {(['dia', 'semana', 'mes'] as PeriodoKey[]).map((pKey) => (
                <button
                  key={pKey}
                  onClick={() => actualizarParams(pKey, modoCosto)}
                  className={cn(
                    'px-2.5 py-1 rounded-md font-medium transition capitalize cursor-pointer',
                    periodo === pKey
                      ? 'bg-surface text-text shadow-xs font-semibold'
                      : 'text-text-muted hover:text-text'
                  )}
                  aria-pressed={periodo === pKey}
                >
                  {pKey === 'dia' ? 'Día' : pKey === 'semana' ? 'Semana' : 'Mes'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visualización de las barras */}
        <div className="pt-2">
          {periodo === 'dia' ? (
            /* Vista Día: Barra por corrida (solo uso) + pastilla de asientos de hoy */
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-enterprise)]/10 text-[var(--accent-enterprise)] font-semibold text-xs border border-[var(--accent-enterprise)]/30">
                  <Calendar className="w-3.5 h-3.5" />
                  Asientos de hoy: {formatUsd(periodoActual?.total?.asientos_usd ?? organizacion?.asientos_usd_dia)}
                </span>
                <span className="text-xs text-text-faint font-mono">
                  {periodoActual?.serie?.length || 0} corridas ejecutadas hoy
                </span>
              </div>

              {/* Barras de corridas */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {periodoActual?.serie?.map((item: any) => (
                  <div
                    key={item.corrida || item.etiqueta}
                    className="p-3.5 rounded-lg bg-surface-2/60 border border-border space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text">{item.etiqueta}</span>
                      <span className="font-mono text-text-muted">
                        {(item.tokens || 0).toLocaleString('es-CO')} tok
                      </span>
                    </div>
                    <div className="h-6 w-full rounded bg-surface border border-border overflow-hidden flex">
                      <div
                        className="h-full bg-chart-1 flex items-center justify-end px-2 text-[10px] text-white font-mono font-bold"
                        style={{ width: `${Math.min(100, Math.max(15, ((item.uso_usd || 0) / 1.5) * 100))}%` }}
                      >
                        {formatUsd(item.uso_usd)}
                      </div>
                    </div>
                    <div className="text-[10px] text-text-faint flex justify-between">
                      <span className="truncate max-w-[150px]">{item.corrida || 'Uso API'}</span>
                      <span className="font-mono font-medium">{formatUsd(item.uso_usd)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Vista Semana / Mes: Barras apiladas (asientos neutro + uso azul) */
            <div className="space-y-4">
              {/* Leyenda y Tope propuesto */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-4">
                  {modoCosto === 'enterprise' && (
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-slate-500 dark:bg-slate-600" />
                      <span className="text-text-muted">Asientos (costo fijo)</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-chart-1" />
                    <span className="text-text-muted">Uso (API tokens)</span>
                  </div>
                </div>

                {periodoActual?.tope_usd && (
                  <div className="flex items-center gap-1.5 text-text-faint border border-dashed border-border px-2 py-0.5 rounded">
                    <span>- - -</span>
                    <span>
                      Tope ({periodoActual.tope_usd.es_propuesta ? 'propuesta' : 'límite'}):{' '}
                      <strong className="text-text font-mono">
                        {formatUsd(periodoActual.tope_usd.valor)}
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Contenedor de barras */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 lg:grid-cols-18 gap-1.5 pt-2 items-end min-h-[160px]">
                {(periodoActual?.serie as SeriePuntoEnterprise[])?.map((punto) => {
                  const maxVal = periodoActual?.tope_usd?.valor || 300;
                  const asientosH = modoCosto === 'enterprise' ? (punto.asientos_usd / maxVal) * 140 : 0;
                  const usoH = (punto.uso_usd / maxVal) * 140;

                  return (
                    <div key={punto.fecha || punto.etiqueta} className="flex flex-col items-center gap-1 group">
                      <div className="text-[9px] font-mono text-text-faint opacity-0 group-hover:opacity-100 transition truncate">
                        {formatUsd(modoCosto === 'enterprise' ? punto.total_usd : punto.uso_usd)}
                      </div>
                      <div className="w-full max-w-[36px] h-36 bg-surface-2/40 rounded-t border border-border flex flex-col justify-end overflow-hidden relative">
                        {/* Asientos (abajo en gris) */}
                        {modoCosto === 'enterprise' && (
                          <div
                            className="w-full bg-slate-400 dark:bg-slate-600 transition-all"
                            style={{ height: `${asientosH}px` }}
                            title={`Asientos: ${formatUsd(punto.asientos_usd)}`}
                          />
                        )}
                        {/* Uso (arriba en azul) */}
                        <div
                          className="w-full bg-chart-1 transition-all"
                          style={{ height: `${Math.max(punto.uso_usd > 0 ? 3 : 0, usoH)}px` }}
                          title={`Uso API: ${formatUsd(punto.uso_usd)}`}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-text-muted truncate">
                        {punto.etiqueta}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Barra de progreso inferior: Consumido del tope del período */}
          {periodoActual && (
            <div className="mt-4 pt-3 border-t border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-text">Consumido del tope del período</span>
                <span className="font-mono font-bold text-text">
                  {((periodoActual.uso_tope ?? 0) * 100).toFixed(1)} %
                </span>
              </div>

              {/* Barra de progreso con color del sistema B */}
              <div className="w-full h-2 rounded-full bg-surface-2 overflow-hidden border border-border">
                <div
                  className={cn(
                    'h-full transition-all duration-300',
                    (periodoActual.uso_tope ?? 0) >= 1.0
                      ? 'bg-state-error'
                      : (periodoActual.uso_tope ?? 0) >= 0.8
                      ? 'bg-state-alerta'
                      : 'bg-chart-1'
                  )}
                  style={{ width: `${Math.min(100, (periodoActual.uso_tope ?? 0) * 100)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-text-faint flex-wrap gap-2">
                <span>
                  Desglose:{' '}
                  <strong className="text-text font-mono">
                    {formatUsd(periodoActual.total.asientos_usd)}
                  </strong>{' '}
                  de asientos +{' '}
                  <strong className="text-text font-mono">
                    {formatUsd(periodoActual.total.uso_usd)}
                  </strong>{' '}
                  de uso
                </span>
                <span>
                  Total:{' '}
                  <strong className="text-text font-mono">
                    {formatUsd(periodoActual.total.total_usd)}
                  </strong>{' '}
                  /{' '}
                  <span className="font-mono">
                    {formatUsd(periodoActual.tope_usd.valor)} (propuesta)
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Tarjeta de la organización */}
      {organizacion && (
        <div className="p-5 rounded-xl bg-surface border border-border shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-action" />
              <h2 className="text-sm font-semibold text-text">Estructura de la Organización</h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-action/10 text-action border border-action/20">
              {organizacion.asientos} agentes · {organizacion.asientos_cobrados} asientos cobrados
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
            <div className="p-3 rounded-lg bg-surface-2/60 border border-border">
              <div className="text-[11px] text-text-muted">Asientos (agentes)</div>
              <div className="text-lg font-bold font-mono text-text mt-0.5">
                {organizacion.asientos}
              </div>
              <div className="text-[10px] text-text-faint">1 por cada agente</div>
            </div>

            <div className="p-3 rounded-lg bg-surface-2/60 border border-border">
              <div className="text-[11px] text-text-muted">Asientos cobrados</div>
              <div className="text-lg font-bold font-mono text-text mt-0.5">
                {organizacion.asientos_cobrados}
              </div>
              <div className="text-[10px] text-text-faint">
                {organizacion.asientos_por_minimo > 0
                  ? `Se cobran ${organizacion.asientos_cobrados} (mínimo)`
                  : 'Mínimo de 20 cubierto'}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-surface-2/60 border border-border">
              <div className="text-[11px] text-text-muted">US$ al mes</div>
              <div className="text-lg font-bold font-mono text-text mt-0.5">
                {formatUsd(organizacion.asientos_usd_mes)}
              </div>
              <div className="text-[10px] text-text-faint">Asientos fijos/mes</div>
            </div>

            <div className="p-3 rounded-lg bg-surface-2/60 border border-border">
              <div className="text-[11px] text-text-muted">US$ al año</div>
              <div className="text-lg font-bold font-mono text-text mt-0.5">
                {formatUsd(organizacion.asientos_usd_ano)}
              </div>
              <div className="text-[10px] text-text-faint">Facturación anual</div>
            </div>

            <div className="p-3 rounded-lg bg-surface-2/60 border border-border">
              <div className="text-[11px] text-text-muted">US$ por día</div>
              <div className="text-lg font-bold font-mono text-text mt-0.5">
                {formatUsd(organizacion.asientos_usd_dia)}
              </div>
              <div className="text-[10px] text-text-faint">Prorrateo diario</div>
            </div>

            <div className="p-3 rounded-lg bg-surface-2/60 border border-border">
              <div className="text-[11px] text-text-muted">Tope del mes</div>
              <div className="text-lg font-bold font-mono text-text mt-0.5">
                {formatUsd(organizacion.tope_usd_mes?.valor)}
              </div>
              <div className="text-[10px] text-action font-semibold">
                {organizacion.tope_usd_mes?.es_propuesta ? 'propuesta' : 'límite'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Tabla por departamento */}
      <div className="rounded-xl bg-surface border border-border overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-sm font-semibold text-text">Costos por Departamento</h2>
            <p className="text-xs text-text-muted mt-0.5">
              Distribución de asientos y consumo de tokens entre los 8 departamentos de la oficina.
            </p>
          </div>
          <span className="text-xs text-text-faint font-mono">
            {por_departamento.filter((d) => d.estado === 'con-agentes').length} activos ·{' '}
            {por_departamento.filter((d) => d.estado === 'sin-agentes').length} sin agentes
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 text-text-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 font-semibold">Departamento</th>
                <th className="px-4 py-3 font-semibold">Asientos</th>
                <th className="px-4 py-3 font-semibold">Asientos US$/mes</th>
                <th className="px-4 py-3 font-semibold">Uso US$/mes</th>
                <th className="px-4 py-3 font-semibold">Total US$/mes</th>
                <th className="px-4 py-3 font-semibold">Consumo tope</th>
                <th className="px-4 py-3 font-semibold">Vacantes ociosas</th>
                <th className="px-4 py-3 font-semibold text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {por_departamento.map((dept) => {
                const sinAgentes = dept.estado === 'sin-agentes';
                const dotColor = getDepartmentDotColor(dept.departamento.id, modo);

                return (
                  <tr
                    key={dept.departamento.id}
                    onClick={() => {
                      if (!sinAgentes) {
                        navigateTo({ route: 'agentes', departamento: dept.departamento.id });
                      }
                    }}
                    className={cn(
                      'transition text-text',
                      sinAgentes
                        ? 'opacity-50 bg-surface-2/30 cursor-not-allowed'
                        : 'hover:bg-surface-2/60 cursor-pointer'
                    )}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs"
                          style={{ backgroundColor: sinAgentes ? '#94A3B8' : dotColor }}
                        />
                        <span className="font-semibold text-text">{dept.departamento.nombre}</span>
                        {sinAgentes && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-surface-2 text-text-faint border border-border">
                            sin agentes, sin asientos
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-medium">
                      {sinAgentes ? '—' : dept.asientos}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {sinAgentes ? '—' : formatUsd(dept.asientos_usd_mes)}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {sinAgentes || dept.uso_usd_mes === null
                        ? '—'
                        : formatUsd(dept.uso_usd_mes)}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-text">
                      {sinAgentes ? '—' : formatUsd(dept.total_usd_mes)}
                    </td>
                    <td className="px-4 py-3 min-w-[140px]">
                      {sinAgentes ? (
                        <span className="text-text-faint">—</span>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-mono">
                              {((dept.uso_tope ?? 0) * 100).toFixed(0)} %
                            </span>
                            <span className="text-text-faint">propuesta</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-surface-2 overflow-hidden border border-border">
                            <div
                              className={cn(
                                'h-full transition-all',
                                (dept.uso_tope ?? 0) >= 1.0
                                  ? 'bg-state-error'
                                  : (dept.uso_tope ?? 0) >= 0.8
                                  ? 'bg-state-alerta'
                                  : 'bg-chart-1'
                              )}
                              style={{ width: `${Math.min(100, (dept.uso_tope ?? 0) * 100)}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {sinAgentes ? (
                        '—'
                      ) : dept.vacantes_ociosas > 0 ? (
                        <span className="text-state-alerta font-semibold">
                          {dept.vacantes_ociosas} ociosa{dept.vacantes_ociosas > 1 ? 's' : ''}
                        </span>
                      ) : (
                        <span className="text-text-faint">0</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!sinAgentes && (
                        <span className="text-action text-xs font-semibold hover:underline">
                          Ver →
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Tabla por agente */}
      <div className="rounded-xl bg-surface border border-border overflow-hidden shadow-xs space-y-0">
        <div className="p-4 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-text">Simulación por Agente</h2>
            <p className="text-xs text-text-muted mt-0.5">
              Costo de asiento Enterprise (US$20/mes) + uso API de cada agente ({agentesFiltrados.length} agentes listados).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Buscador */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface border border-border text-xs w-60">
              <Search className="w-3.5 h-3.5 text-text-faint shrink-0" />
              <input
                type="text"
                placeholder="Buscar agente..."
                value={filtroAgente}
                onChange={(e) => setFiltroAgente(e.target.value)}
                className="flex-1 bg-transparent text-text placeholder:text-text-faint focus:outline-none"
              />
            </div>

            {/* Filtro por departamento */}
            <div className="flex items-center gap-1.5 text-xs">
              <Filter className="w-3.5 h-3.5 text-text-muted" />
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="bg-surface border border-border rounded-lg px-2.5 py-1 text-xs text-text focus:outline-none"
              >
                <option value="todos">⊕ Todos los departamentos</option>
                <option value="ai-engineering">AI Engineering y LLMOps</option>
                <option value="frontend-ux">Frontend y UX</option>
                <option value="backend-apis">Backend y APIs</option>
                <option value="datos-sql">Datos y SQL</option>
                <option value="marketing-digital">Marketing digital</option>
                <option value="recepcion-triaje">Recepción y triaje</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 text-text-muted border-b border-border sticky top-0 z-10">
              <tr>
                <th
                  onClick={() => toggleSort('nombre')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-text select-none"
                  aria-sort={sortCol === 'nombre' ? (sortAsc ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="flex items-center gap-1">
                    <span>Agente</span>
                    <ArrowUpDown className="w-3 h-3 text-text-faint" />
                  </div>
                </th>
                <th className="px-4 py-3 font-semibold">Departamento</th>
                <th className="px-4 py-3 font-semibold">Modelo</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th
                  onClick={() => toggleSort('uso_usd_mes')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-text select-none"
                  aria-sort={sortCol === 'uso_usd_mes' ? (sortAsc ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="flex items-center gap-1">
                    <span>Uso API / mes</span>
                    <ArrowUpDown className="w-3 h-3 text-text-faint" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('total_usd_mes')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-text select-none"
                  aria-sort={sortCol === 'total_usd_mes' ? (sortAsc ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="flex items-center gap-1">
                    <span>Total US$/mes</span>
                    <ArrowUpDown className="w-3 h-3 text-text-faint" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('tokens_mes')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-text select-none"
                  aria-sort={sortCol === 'tokens_mes' ? (sortAsc ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="flex items-center gap-1">
                    <span>Tokens mes</span>
                    <ArrowUpDown className="w-3 h-3 text-text-faint" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('corridas_mes')}
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-text select-none"
                  aria-sort={sortCol === 'corridas_mes' ? (sortAsc ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="flex items-center gap-1">
                    <span>Corridas</span>
                    <ArrowUpDown className="w-3 h-3 text-text-faint" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {agentesFiltrados.map((agente) => {
                const dotColor = getDepartmentDotColor(agente.departamento.id, modo);

                return (
                  <tr
                    key={agente.agente}
                    onClick={() =>
                      navigateTo({
                        route: 'agentes',
                        departamento: agente.departamento.id,
                        agente: agente.agente,
                      })
                    }
                    className="hover:bg-surface-2/60 transition text-text cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-text">{agente.nombre}</div>
                      <div className="text-[10px] text-text-faint font-mono">{agente.agente}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span className="text-text-muted">{agente.departamento.nombre}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase bg-surface-2 border border-border">
                        {agente.modelo}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {agente.activo ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-surface-2 text-text-muted border border-border">
                          ociosa
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {agente.uso_usd_mes === null ? '—' : formatUsd(agente.uso_usd_mes)}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-text">
                      {formatUsd(agente.total_usd_mes)}
                    </td>
                    <td className="px-4 py-3 font-mono text-text-muted">
                      {agente.tokens_mes !== null
                        ? agente.tokens_mes.toLocaleString('es-CO')
                        : '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-text-muted">
                      {agente.corridas_mes}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7. Tarjeta de supuestos */}
      <div className="p-5 rounded-xl bg-surface border border-border shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-action" />
          <h2 className="text-sm font-semibold text-text">Supuestos y Metodología</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-surface-2/60 border border-border space-y-1">
            <span className="text-[11px] font-medium text-text-muted">Precio del Asiento</span>
            <div className="text-base font-bold font-mono text-text">
              US${supuestos.asiento_usd_mes} / mes
            </div>
            <div className="text-[10px] text-text-faint">{supuestos.facturacion}</div>
          </div>

          <div className="p-3 rounded-lg bg-surface-2/60 border border-border space-y-1">
            <span className="text-[11px] font-medium text-text-muted">Mínimo de Contratación</span>
            <div className="text-base font-bold font-mono text-text">
              {supuestos.minimo_asientos} asientos
            </div>
            <div className="text-[10px] text-text-faint">Término Enterprise oficial</div>
          </div>

          <div className="p-3 rounded-lg bg-surface-2/60 border border-border space-y-1">
            <span className="text-[11px] font-medium text-text-muted">Cobro de Uso</span>
            <div className="text-xs font-semibold text-text leading-tight mt-1">
              Precio API por tokens
            </div>
            <div className="text-[10px] text-text-faint">{supuestos.uso}</div>
          </div>

          <div className="p-3 rounded-lg bg-surface-2/60 border border-border space-y-1">
            <span className="text-[11px] font-medium text-text-muted">Prorrateo Diario</span>
            <div className="text-xs font-semibold text-text leading-tight mt-1">
              {supuestos.prorrateo}
            </div>
            <div className="text-[10px] text-text-faint">Fórmula anual ÷ 365</div>
          </div>
        </div>

        {/* Tabla pequeña de precios API por modelo */}
        <div className="space-y-1.5 pt-1">
          <span className="text-xs font-semibold text-text">
            Precios de API por Modelo (US$ por millón de tokens)
          </span>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-2 text-text-muted border-b border-border">
                <tr>
                  <th className="px-3 py-2 font-semibold">Modelo</th>
                  <th className="px-3 py-2 font-semibold">Entrada (US$/M)</th>
                  <th className="px-3 py-2 font-semibold">Salida (US$/M)</th>
                  <th className="px-3 py-2 font-semibold">Caché Lectura (US$/M)</th>
                  <th className="px-3 py-2 font-semibold">Nota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {Object.entries(supuestos.precios_api_usd_por_millon || {}).map(([key, p]) => (
                  <tr key={key} className="text-text font-mono">
                    <td className="px-3 py-2 font-sans font-semibold">{p.modelo}</td>
                    <td className="px-3 py-2">{formatUsd(p.entrada)}</td>
                    <td className="px-3 py-2">{formatUsd(p.salida)}</td>
                    <td className="px-3 py-2">{p.cache_lectura !== null ? formatUsd(p.cache_lectura) : '—'}</td>
                    <td className="px-3 py-2 font-sans text-[11px] text-text-faint">{p.nota || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fuentes y Fecha de consulta */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1 border-t border-border">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-text-muted font-medium">Fuentes:</span>
            {supuestos.fuentes.map((f) => (
              <a
                key={f.url}
                href={f.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-action hover:underline"
              >
                <span>{f.que}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            ))}
          </div>

          <div className="text-text-faint">
            Fecha de consulta de precios: <strong className="text-text font-mono">{supuestos.consultado}</strong>
          </div>
        </div>

        {/* Aviso legal discreto */}
        <div className="p-3 rounded-lg bg-surface-2/40 border border-border text-[11px] text-text-faint flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-text-muted shrink-0 mt-0.5" />
          <span>{supuestos.aviso}</span>
        </div>
      </div>
    </div>
  );
};
