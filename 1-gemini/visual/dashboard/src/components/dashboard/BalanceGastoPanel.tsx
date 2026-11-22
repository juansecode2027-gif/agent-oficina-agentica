import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { formatValue } from '../../lib/DashboardDataSource';
import { getDepartmentDotColor, getRatioColor } from '../../lib/accents';
import { cn } from '../../lib/utils';

export interface FuenteInfo {
  id: string;
  nombre: string;
  conectada: boolean;
  motivo?: string;
}

export interface SeriePunto {
  etiqueta: string;
  corrida?: string;
  local: {
    tokens: number;
    usd_equivalente_api: number;
  };
  api: {
    tokens: number;
    usd: number;
  };
}

export interface PeriodoDetalle {
  etiqueta: string;
  subtitulo: string;
  limite: {
    tokens: number;
    tipo: string;
    es_propuesta: boolean;
    descripcion: string;
  };
  serie: SeriePunto[];
  total: {
    local: {
      tokens: number;
      usd_equivalente_api: number;
    };
    api: {
      tokens: number;
      usd: number;
    };
  };
  anterior: {
    local: {
      tokens: number;
      usd_equivalente_api: number;
    };
    api: {
      tokens: number;
      usd: number;
    };
  };
}

export interface PorAgenteItem {
  agente: string | null;
  nombre: string;
  departamento: {
    id: string | null;
    nombre: string;
  };
  modelo?: string;
  porcentaje: number;
  periodos: {
    dia: { local: { tokens: number; usd_equivalente_api: number }; api: { tokens: number; usd: number } };
    semana: { local: { tokens: number; usd_equivalente_api: number }; api: { tokens: number; usd: number } };
    mes: { local: { tokens: number; usd_equivalente_api: number }; api: { tokens: number; usd: number } };
  };
  ruta: {
    route: string;
    departamento?: string;
    agente?: string;
  };
}

export interface PorDepartamentoItem {
  departamento: {
    id: string | null;
    nombre: string;
  };
  agentes: number;
  porcentaje: number;
  periodos: {
    dia: { local: { tokens: number; usd_equivalente_api: number }; api: { tokens: number; usd: number } };
    semana: { local: { tokens: number; usd_equivalente_api: number }; api: { tokens: number; usd: number } };
    mes: { local: { tokens: number; usd_equivalente_api: number }; api: { tokens: number; usd: number } };
  };
  ruta: {
    route: string;
    departamento?: string;
  };
}

export interface BalanceGastoData {
  nota_conversion: string;
  fuentes: FuenteInfo[];
  periodos: {
    dia: PeriodoDetalle;
    semana: PeriodoDetalle;
    mes: PeriodoDetalle;
  };
  por_agente: PorAgenteItem[];
  por_departamento: PorDepartamentoItem[];
}

interface BalanceGastoPanelProps {
  data: BalanceGastoData;
}

export const BalanceGastoPanel: React.FC<BalanceGastoPanelProps> = ({ data }) => {
  const { modo, navigateTo } = useDashboardStore();
  const isDark = modo === 'oscuro';

  const [periodo, setPeriodo] = useState<'dia' | 'semana' | 'mes'>('semana');
  const [fuente, setFuente] = useState<'local' | 'api' | 'total'>('total');
  const [unidad, setUnidad] = useState<'tokens' | 'usd'>('tokens');
  const [desglose, setDesglose] = useState<'agente' | 'departamento'>('agente');

  const pData = data.periodos[periodo];
  const apiFuente = data.fuentes?.find((f) => f.id === 'api');
  const apiConectada = apiFuente?.conectada ?? false;

  // Cálculos de valores según Fuente y Unidad
  const getTokensAndUsd = (entry?: { local?: { tokens: number; usd_equivalente_api: number }; api?: { tokens: number; usd: number } }) => {
    if (!entry) return { tokens: 0, usd: 0 };
    const locT = entry.local?.tokens ?? 0;
    const locU = entry.local?.usd_equivalente_api ?? 0;
    const apiT = entry.api?.tokens ?? 0;
    const apiU = entry.api?.usd ?? 0;

    if (fuente === 'local') return { tokens: locT, usd: locU };
    if (fuente === 'api') return { tokens: apiT, usd: apiU };
    return { tokens: locT + apiT, usd: locU + apiU };
  };

  const curr = getTokensAndUsd(pData?.total);
  const prev = getTokensAndUsd(pData?.anterior);

  // Valor principal y secundario del gran total
  const valorPrincipal = unidad === 'tokens' ? curr.tokens : curr.usd;
  const textoPrincipal =
    unidad === 'tokens'
      ? formatValue(curr.tokens, 'tokens', 'entero')
      : formatValue(curr.usd, 'usd', 'usd');

  const textoSecundario =
    unidad === 'tokens'
      ? `≈ ${formatValue(curr.usd, 'usd', 'usd')} si se pagara por API (estimado)`
      : `${formatValue(curr.tokens, 'tokens', 'entero')} del plan local`;

  // Diferencia porcentual frente al período anterior
  const diffVal = prev.tokens > 0 ? ((curr.tokens - prev.tokens) / prev.tokens) * 100 : 0;
  const periodoNombre = periodo === 'dia' ? 'día anterior' : periodo === 'semana' ? 'semana anterior' : 'mes anterior';
  const signoDiff = diffVal > 0 ? '+' : '';
  const diffTexto = `${signoDiff}${Math.round(diffVal)} % frente al ${periodoNombre}`;

  // Chips de fuente en la unidad elegida
  const localVal =
    unidad === 'tokens'
      ? formatValue(pData?.total?.local?.tokens ?? 0, 'tokens', 'entero')
      : formatValue(pData?.total?.local?.usd_equivalente_api ?? 0, 'usd', 'usd');

  const apiVal =
    unidad === 'tokens'
      ? formatValue(pData?.total?.api?.tokens ?? 0, 'tokens', 'entero')
      : formatValue(pData?.total?.api?.usd ?? 0, 'usd', 'usd');

  const totalVal =
    unidad === 'tokens'
      ? formatValue((pData?.total?.local?.tokens ?? 0) + (pData?.total?.api?.tokens ?? 0), 'tokens', 'entero')
      : formatValue((pData?.total?.local?.usd_equivalente_api ?? 0) + (pData?.total?.api?.usd ?? 0), 'usd', 'usd');

  // Cálculos para gráfico de barras
  const serie = pData?.serie || [];
  const limiteTokens = pData?.limite?.tokens || 1;
  const maxBarTokens = Math.max(limiteTokens, ...serie.map((s) => s.local.tokens + s.api.tokens), 1);

  // Medidor «Consumido del presupuesto del período»
  const presupuestoTotalPeriodo = limiteTokens * Math.max(serie.length, 1);
  const totalTokensPeriodo = (pData?.total?.local?.tokens ?? 0) + (pData?.total?.api?.tokens ?? 0);
  const ratioPresupuesto = presupuestoTotalPeriodo > 0 ? totalTokensPeriodo / presupuestoTotalPeriodo : 0;
  const pctPresupuesto = Math.min(Math.round(ratioPresupuesto * 100), 100);
  const colorMedidor = getRatioColor(ratioPresupuesto, modo);

  // Desglose: Por Agente o Por Departamento
  const breakdownList =
    desglose === 'agente'
      ? (data.por_agente || []).map((ag) => {
          const per = ag.periodos?.[periodo];
          const tokens = (per?.local?.tokens ?? 0) + (per?.api?.tokens ?? 0);
          const usd = (per?.local?.usd_equivalente_api ?? 0) + (per?.api?.usd ?? 0);
          return {
            id: ag.agente || ag.nombre,
            nombre: ag.nombre,
            deptId: ag.departamento?.id,
            deptNombre: ag.departamento?.nombre,
            sublabel: null,
            tokens,
            usd,
            porcentaje: ag.porcentaje,
            ruta: ag.ruta,
          };
        })
      : (data.por_departamento || []).map((dept) => {
          const per = dept.periodos?.[periodo];
          const tokens = (per?.local?.tokens ?? 0) + (per?.api?.tokens ?? 0);
          const usd = (per?.local?.usd_equivalente_api ?? 0) + (per?.api?.usd ?? 0);
          return {
            id: dept.departamento?.id || dept.departamento?.nombre,
            nombre: dept.departamento?.nombre,
            deptId: dept.departamento?.id,
            deptNombre: dept.departamento?.nombre,
            sublabel: `${dept.agentes} agentes`,
            tokens,
            usd,
            porcentaje: dept.porcentaje,
            ruta: dept.ruta,
          };
        });

  // Ordenar de mayor a menor gasto
  const sortedBreakdown = [...breakdownList].sort((a, b) => b.tokens - a.tokens);
  const maxBreakdownTokens = Math.max(...sortedBreakdown.map((i) => i.tokens), 1);

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-6 shadow-xs flex flex-col justify-between">
      {/* 1. Encabezado y Selectores Segmentados */}
      <div className="space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text tracking-tight">
              Balance de gasto en tokens y dólares
            </h2>
            <p className="text-xs text-text-muted mt-0.5 font-medium">
              {pData?.subtitulo || 'Período seleccionado'}
            </p>
          </div>

          {/* Tres Selectores Segmentados (Contraste con --sel y --sel-t) */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Selector de Período */}
            <div
              role="group"
              aria-label="Selector de período"
              className="inline-flex p-0.5 rounded-xl bg-surface-2 border border-border"
            >
              {(['dia', 'semana', 'mes'] as const).map((p) => {
                const isSelected = periodo === p;
                const labels = { dia: 'Día', semana: 'Semana', mes: 'Mes' };
                return (
                  <button
                    key={p}
                    onClick={() => setPeriodo(p)}
                    aria-pressed={isSelected}
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none',
                      isSelected
                        ? 'bg-sel text-sel-t shadow-xs font-semibold'
                        : 'text-text-muted hover:text-text'
                    )}
                  >
                    {labels[p]}
                  </button>
                );
              })}
            </div>

            {/* Selector de Fuente */}
            <div
              role="group"
              aria-label="Selector de fuente"
              className="inline-flex p-0.5 rounded-xl bg-surface-2 border border-border"
            >
              {(['local', 'api', 'total'] as const).map((f) => {
                const isSelected = fuente === f;
                const labels = { local: 'Local', api: 'API', total: 'Total' };
                return (
                  <button
                    key={f}
                    onClick={() => setFuente(f)}
                    aria-pressed={isSelected}
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none',
                      isSelected
                        ? 'bg-sel text-sel-t shadow-xs font-semibold'
                        : 'text-text-muted hover:text-text'
                    )}
                  >
                    {labels[f]}
                  </button>
                );
              })}
            </div>

            {/* Selector de Unidad */}
            <div
              role="group"
              aria-label="Selector de unidad"
              className="inline-flex p-0.5 rounded-xl bg-surface-2 border border-border"
            >
              {(['tokens', 'usd'] as const).map((u) => {
                const isSelected = unidad === u;
                const labels = { tokens: 'Tokens', usd: 'Dólares' };
                return (
                  <button
                    key={u}
                    onClick={() => setUnidad(u)}
                    aria-pressed={isSelected}
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none',
                      isSelected
                        ? 'bg-sel text-sel-t shadow-xs font-semibold'
                        : 'text-text-muted hover:text-text'
                    )}
                  >
                    {labels[u]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. Gran Total y Chips de Fuente */}
        <div className="pt-2 flex flex-col md:flex-row md:items-baseline justify-between gap-4 border-t border-border/60">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-text">
                {textoPrincipal}
              </span>
              <span className="text-xs font-semibold text-text-muted uppercase tracking-wider font-mono">
                {unidad === 'tokens' ? 'tokens' : 'equivalente en API'}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
              <span>{textoSecundario}</span>
              <span>·</span>
              <span
                className={cn(
                  'font-medium inline-flex items-center gap-0.5',
                  diffVal > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
                )}
              >
                {diffVal > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {diffTexto}
              </span>
            </div>
          </div>

          {/* Tres chips de fuente */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-surface-2 border border-border text-xs text-text font-mono">
              <span className="text-text-muted mr-1">Local:</span>
              <strong className="text-text">{localVal}</strong>
            </span>

            <span className="px-2.5 py-1 rounded-lg bg-surface-2 border border-dashed border-border text-xs text-text font-mono">
              <span className="text-text-muted mr-1">API real:</span>
              <strong className="text-text">{apiVal}</strong>
            </span>

            <span className="px-2.5 py-1 rounded-lg bg-surface-2 border border-border text-xs text-text font-mono font-bold shadow-2xs">
              <span className="text-text-muted mr-1">Total:</span>
              <strong className="text-text">{totalVal}</strong>
            </span>
          </div>
        </div>

        {/* Aviso si la fuente elegida es API y no está conectada */}
        {fuente === 'api' && !apiConectada && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-950 dark:text-amber-200 text-xs font-medium">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              La API no está conectada: se muestra en cero hasta que se conecte una clave de administración.
            </span>
          </div>
        )}
      </div>

      {/* 3. Gráfico de Barras por Período */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between text-xs text-text-muted font-mono">
          <span>Distribución por corrida / día</span>
          <span className="text-[11px] text-text-faint">
            {pData?.limite?.descripcion}
          </span>
        </div>

        {/* Área del Gráfico con barras */}
        <div className="h-44 w-full flex items-end gap-1.5 sm:gap-2.5 pt-6 pb-2 px-1 relative border-b border-border">
          {/* Línea de Límite Discontinua */}
          <div
            className="absolute left-0 right-0 border-b border-dashed border-rose-500/70 dark:border-rose-400/60 z-10 pointer-events-none flex items-center justify-end pr-2"
            style={{
              bottom: `${Math.min((limiteTokens / maxBarTokens) * 100, 95)}%`,
            }}
          >
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-surface/90 border border-rose-500/30 text-rose-700 dark:text-rose-300 font-bold -translate-y-2.5 shadow-2xs">
              Tope: {formatValue(limiteTokens, 'tokens', 'entero')}
            </span>
          </div>

          {/* Barras */}
          {serie.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center text-xs text-text-faint italic">
              Sin datos de serie para este período
            </div>
          ) : (
            serie.map((pt, idx) => {
              const { tokens, usd } = getTokensAndUsd(pt);
              const valNum = unidad === 'tokens' ? tokens : usd;
              const ratio = limiteTokens > 0 ? tokens / limiteTokens : 0;
              const colorInfo = getRatioColor(ratio, modo);
              const pctHeight = Math.min((tokens / maxBarTokens) * 100, 100);

              const tooltipText = `${pt.etiqueta}: ${formatValue(tokens, 'tokens', 'entero')} (${Math.round(
                ratio * 100
              )} % del límite) · ${formatValue(usd, 'usd', 'usd')} equiv. API`;

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  {/* Tooltip accesible on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none absolute -top-8 bg-sel text-sel-t text-[10px] font-mono px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-30">
                    {tooltipText}
                  </div>

                  {tokens === 0 ? (
                    /* Valor cero: línea fina gris */
                    <div
                      title={tooltipText}
                      className="w-full h-0.5 bg-border rounded-full"
                    />
                  ) : (
                    <div
                      title={tooltipText}
                      className="w-full rounded-t-md transition-all duration-300 hover:brightness-110"
                      style={{
                        height: `${Math.max(pctHeight, 4)}%`,
                        backgroundColor: colorInfo.hex,
                      }}
                    />
                  )}

                  <span className="text-[10px] font-mono text-text-faint mt-1.5 truncate max-w-full">
                    {pt.etiqueta}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Leyenda de los 5 Colores y Línea de Límite */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[10px] text-text-muted font-mono">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#3b82f640' : '#2563eb40' }} />
              &lt; 20%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#3b82f69e' : '#2563eb9e' }} />
              20% – 50%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#3b82f6' : '#2563eb' }} />
              50% – 80%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#f5a524' : '#a15c00' }} />
              80% – 100%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: isDark ? '#f87171' : '#c0392b' }} />
              ≥ 100%
            </span>
          </div>

          <span className="flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
            <span className="w-3 border-b-2 border-dashed border-rose-500" />
            Límite presupuesto
          </span>
        </div>
      </div>

      {/* 4. Medidor «Consumido del presupuesto del período» */}
      <div className="p-3.5 rounded-xl bg-surface-2/60 border border-border space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-text">
            Consumido del presupuesto del período
          </span>
          <span className="font-mono font-bold text-xs" style={{ color: colorMedidor.hex }}>
            {pctPresupuesto}% · {formatValue(totalTokensPeriodo, 'tokens', 'entero')} de{' '}
            {formatValue(presupuestoTotalPeriodo, 'tokens', 'entero')}
          </span>
        </div>

        {/* Barra con marca fija al 80% */}
        <div className="relative w-full h-2.5 bg-surface rounded-full overflow-hidden border border-border">
          {/* Marca fija en el 80% */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-500 z-10"
            style={{ left: '80%' }}
            title="80 % · Marca de Alerta"
          />

          {/* Relleno del progreso */}
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pctPresupuesto}%`,
              backgroundColor: colorMedidor.hex,
            }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] text-text-faint font-mono">
          <span>0%</span>
          <span className="text-amber-600 dark:text-amber-400 font-semibold">80% · Alerta</span>
          <span>100%</span>
        </div>
      </div>

      {/* 5. Gasto por Agente o por Departamento */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-text uppercase tracking-wider font-mono">
            Distribución de consumo
          </span>

          {/* Selector Por Agente / Por Departamento */}
          <div
            role="group"
            aria-label="Selector de desglose"
            className="inline-flex p-0.5 rounded-xl bg-surface-2 border border-border"
          >
            <button
              onClick={() => setDesglose('agente')}
              aria-pressed={desglose === 'agente'}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none',
                desglose === 'agente'
                  ? 'bg-sel text-sel-t shadow-xs font-semibold'
                  : 'text-text-muted hover:text-text'
              )}
            >
              Por agente
            </button>
            <button
              onClick={() => setDesglose('departamento')}
              aria-pressed={desglose === 'departamento'}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer select-none',
                desglose === 'departamento'
                  ? 'bg-sel text-sel-t shadow-xs font-semibold'
                  : 'text-text-muted hover:text-text'
              )}
            >
              Por departamento
            </button>
          </div>
        </div>

        {/* Lista de Filas con enlace a su sección */}
        <div className="space-y-2">
          {sortedBreakdown.map((item, idx) => {
            const dotColor = getDepartmentDotColor(item.deptId, modo);
            const valP =
              unidad === 'tokens'
                ? formatValue(item.tokens, 'tokens', 'entero')
                : formatValue(item.usd, 'usd', 'usd');

            const valS =
              unidad === 'tokens'
                ? formatValue(item.usd, 'usd', 'usd')
                : formatValue(item.tokens, 'tokens', 'entero');

            // Color de barras: la de mayor gasto en --m3, > 50% de la mayor en --m2, el resto en --m1
            const barWidth = Math.min((item.tokens / maxBreakdownTokens) * 100, 100);
            let barColorHex = isDark ? '#3b82f640' : '#2563eb40'; // --m1
            if (idx === 0) {
              barColorHex = isDark ? '#3b82f6' : '#2563eb'; // --m3
            } else if (item.tokens >= maxBreakdownTokens * 0.5) {
              barColorHex = isDark ? '#3b82f69e' : '#2563eb9e'; // --m2
            }

            return (
              <div
                key={item.id}
                onClick={() => navigateTo(item.ruta as any)}
                tabIndex={0}
                role="link"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigateTo(item.ruta as any);
                  }
                }}
                className="group p-2.5 rounded-xl bg-surface-2/40 hover:bg-surface-2 border border-border/80 hover:border-blue-500/40 transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {/* Nombre y Punto de Departamento */}
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className="w-[9px] h-[9px] rounded-full shrink-0 shadow-2xs"
                    style={{ backgroundColor: dotColor }}
                    title={`Departamento: ${item.deptNombre || 'Varios'}`}
                  />
                  <div className="min-w-0 flex flex-col">
                    <span className="text-xs font-semibold text-text truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {item.nombre}
                    </span>
                    <span className="text-[10px] text-text-faint truncate font-mono">
                      {item.sublabel ? `${item.deptNombre} · ${item.sublabel}` : item.deptNombre}
                    </span>
                  </div>
                </div>

                {/* Barra horizontal proporcional (oculta en móvil muy angosto) */}
                <div className="hidden sm:block w-32 md:w-44 h-2 bg-surface rounded-full overflow-hidden border border-border/60 shrink-0">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${barWidth}%`,
                      backgroundColor: barColorHex,
                    }}
                  />
                </div>

                {/* Valores a la derecha y Acción "Ir →" */}
                <div className="flex items-center gap-3 shrink-0 text-right">
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-mono font-bold text-text">
                      {valP}
                    </span>
                    <span className="text-[10px] font-mono text-text-faint">
                      {valS}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex items-center gap-0.5">
                    Ir <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Pie con Nota de Conversión y Enlace de navegación */}
      <div className="pt-3 border-t border-border/60 text-[11px] text-text-faint space-y-1">
        <p className="leading-relaxed">
          {data.nota_conversion}
        </p>
        <p className="text-text-muted font-medium">
          Haz clic en un agente o en un departamento para ir a su sección.
        </p>
      </div>
    </div>
  );
};
