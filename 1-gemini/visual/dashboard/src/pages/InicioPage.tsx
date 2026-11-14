import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  AlertTriangle,
  Bot,
  Repeat,
  Shield,
  Cpu,
  Award,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Building2,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
} from '../lib/DashboardDataSource';
import { ROUTE_ACCENTS } from '../lib/accents';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import {
  BalanceGastoPanel,
  BalanceGastoData,
} from '../components/dashboard/BalanceGastoPanel';
import {
  BandejaDecisionesPanel,
  AprobacionItem,
} from '../components/dashboard/BandejaDecisionesPanel';
import {
  ActividadAgentesPanel,
  ActividadItem,
} from '../components/dashboard/ActividadAgentesPanel';
import {
  TokensTopePanel,
  TokensPorCorridaData,
} from '../components/dashboard/TokensTopePanel';
import { cn } from '../lib/utils';

interface TarjetaInicio {
  ruta: RouteId;
  cifra: {
    valor: number | string | null;
    unidad: string;
    formato: 'entero' | 'decimal' | 'porcentaje' | 'usd' | 'texto';
  };
  subtitulo: string;
  alerta: {
    nivel: 'ok' | 'alerta' | 'error' | 'neutro';
    texto: string;
  } | null;
}

interface BloquesInicio {
  tarjetas: TarjetaInicio[];
  aprobaciones?: AprobacionItem[];
  saludo?: {
    titulo: string;
    subtitulo: string;
  };
  balance_gasto?: BalanceGastoData;
  actividad?: ActividadItem[];
  tokens_por_corrida?: TokensPorCorridaData;
}

const ROUTE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  agentes: Bot,
  loops: Repeat,
  arnes: Shield,
  llmops: Cpu,
  evals: Award,
  costos: DollarSign,
  enterprise: Building2,
};

export const InicioPage: React.FC = () => {
  const { alcance, repo, setActiveRoute, alcancesMeta, modo } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesInicio> | null>(null);
  const [loading, setLoading] = useState(true);

  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesInicio>(alcance, 'inicio', repo).then((res) => {
      if (isMounted) {
        setData(res);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [alcance, repo]);

  // Atajos de teclado: teclas 1 a 6 enfocan el botón correspondiente
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }

      const keyNum = parseInt(e.key, 10);
      if (keyNum >= 1 && keyNum <= 7) {
        const targetBtn = buttonRefs.current[keyNum - 1];
        if (targetBtn) {
          e.preventDefault();
          targetBtn.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse" aria-busy="true">
        <div className="h-24 bg-surface-2 rounded-xl"></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-36 bg-surface-2 rounded-xl"></div>
          ))}
        </div>
        <div className="h-80 bg-surface-2 rounded-xl mt-4"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <EmptyState
          titulo="Error al cargar Inicio"
          mensaje="No se pudo obtener la configuración de inicio para este alcance."
        />
      </div>
    );
  }

  const {
    tarjetas = [],
    saludo,
    balance_gasto,
    aprobaciones = [],
    actividad = [],
    tokens_por_corrida,
  } = data.bloques || {};

  // En alcance oficina-ai, la tarjeta Enterprise va después de Costos
  const tarjetasFinal = useMemo(() => {
    const list = [...tarjetas];
    if (alcance === 'oficina-ai' && !list.some((t) => t.ruta === 'enterprise')) {
      list.push({
        ruta: 'enterprise' as RouteId,
        cifra: {
          valor: 1004.50,
          unidad: 'usd',
          formato: 'usd',
        },
        subtitulo: 'US$980 asientos · US$24,50 uso',
        alerta: null,
      });
    }
    return list;
  }, [tarjetas, alcance]);

  return (
    <div className="space-y-4">
      {/* 1. Encabezado de Sección Oficial */}
      <SectionHeader
        routeId="inicio"
        numero={null}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={[]}
      />

      {/* 2. Franja de accesos: fila con los botones de sección */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-text-faint">
          <span>Ir a una sección · teclas 1 a {tarjetasFinal.length}</span>
          <span>Enter para entrar</span>
        </div>

        <div className={cn(
          'grid grid-cols-2 sm:grid-cols-3 gap-4',
          tarjetasFinal.length >= 7 ? 'xl:grid-cols-7' : 'xl:grid-cols-6'
        )}>
          {tarjetasFinal.map((t: TarjetaInicio, idx: number) => {
            const isEnterprise = t.ruta === 'enterprise';
            const metaRuta = alcancesMeta?.rutas?.find((r) => r.id === t.ruta);
            const routeNum = metaRuta?.numero ?? idx + 1;
            const routeName = isEnterprise ? '7 · Claude Enterprise' : (metaRuta?.etiqueta ?? t.ruta);
            const accent = ROUTE_ACCENTS[t.ruta] || ROUTE_ACCENTS.inicio;
            const accentHex = modo === 'claro' ? accent.lightHex : accent.darkHex;
            const Icon = ROUTE_ICONS[t.ruta] || Bot;

            const isNull = t.cifra.valor === null || t.cifra.valor === undefined;
            const displayVal = formatValue(t.cifra.valor, t.cifra.unidad, t.cifra.formato);

            return (
              <button
                key={t.ruta}
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                onClick={() => setActiveRoute(t.ruta)}
                className={cn(
                  'group p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-44 shadow-2xs outline-none focus-visible:ring-2',
                  isEnterprise
                    ? 'bg-[var(--accent-enterprise)] border-[var(--accent-enterprise)] text-white dark:text-zinc-950 shadow-md hover:brightness-105 focus-visible:ring-white dark:focus-visible:ring-zinc-950'
                    : 'bg-surface border-border text-text hover:border-action focus-visible:ring-action'
                )}
                title={`Sección ${routeNum}: ${routeName} (Tecla ${routeNum})`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={cn(
                          'w-6 h-6 rounded-md flex items-center justify-center shrink-0 border',
                          isEnterprise
                            ? 'bg-white/20 dark:bg-black/20 text-white dark:text-zinc-950 border-white/30 dark:border-black/30'
                            : ''
                        )}
                        style={
                          isEnterprise
                            ? undefined
                            : {
                                borderColor: `${accentHex}40`,
                                backgroundColor: `${accentHex}15`,
                                color: accentHex,
                              }
                        }
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className={cn('text-xs font-semibold truncate', isEnterprise ? 'text-white dark:text-zinc-950 font-bold' : 'text-text')}>
                        {routeName}
                      </span>
                    </div>

                    <span
                      className={cn(
                        'w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0',
                        isEnterprise
                          ? 'bg-white/25 dark:bg-black/25 text-white dark:text-zinc-950'
                          : 'text-white'
                      )}
                      style={isEnterprise ? undefined : { backgroundColor: accentHex }}
                    >
                      {routeNum}
                    </span>
                  </div>

                  {/* Cifra Clave */}
                  <div className="mt-3">
                    <div
                      className={cn(
                        'tabular-nums tracking-tight font-mono',
                        isNull
                          ? 'text-xs italic mt-1 font-normal opacity-75'
                          : 'text-2xl font-bold leading-tight',
                        isEnterprise ? 'text-white dark:text-zinc-950' : 'text-text'
                      )}
                    >
                      {displayVal}
                    </div>

                    <div className={cn('text-[11px] mt-1 truncate', isEnterprise ? 'text-white/80 dark:text-zinc-950/80 font-medium' : 'text-text-muted')}>
                      {t.subtitulo}
                    </div>
                  </div>
                </div>

                {/* Pie del botón */}
                <div className={cn(
                  'pt-2 border-t flex items-center justify-between text-[10px]',
                  isEnterprise ? 'border-white/20 dark:border-black/20' : 'border-border'
                )}>
                  {isEnterprise ? (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/25 dark:bg-black/25 text-white dark:text-zinc-950">
                      Simulación
                    </span>
                  ) : t.alerta ? (
                    <div className="flex items-center gap-1 text-state-alerta font-medium truncate max-w-[85%]">
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span className="truncate">{t.alerta.texto}</span>
                    </div>
                  ) : (
                    <span className="text-text-faint font-mono">Sin alertas</span>
                  )}

                  <span className={cn(
                    'px-1 py-0.2 rounded text-[9px] font-mono uppercase tracking-wider',
                    isEnterprise
                      ? 'bg-white/20 dark:bg-black/20 text-white dark:text-zinc-950 font-bold'
                      : 'text-text-faint bg-surface-2 border border-border'
                  )}>
                    {isEnterprise ? 'oficina' : 'ejemplo'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Saludo estilo Overview (Hi, Welcome back 👋) */}
      {saludo && (
        <div className="pt-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            {saludo.titulo}
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            {saludo.subtitulo}
          </p>
        </div>
      )}

      {/* 4. Cuatro indicadores (Overview KPI Cards pattern) */}
      {data.kpis && data.kpis.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.kpis.map((kpi) => {
            const isNull = kpi.valor === null || kpi.valor === undefined;
            const displayVal = formatValue(kpi.valor, kpi.unidad as any, kpi.formato as any);
            const isAlerta = kpi.estado === 'alerta';
            const isOk = kpi.estado === 'ok';

            return (
              <div
                key={kpi.id}
                className="p-4 rounded-xl border border-border bg-surface flex flex-col justify-between shadow-2xs hover:border-text-muted/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-text-muted line-clamp-1">
                      {kpi.etiqueta}
                    </span>

                    {/* Pastilla de tendencia en la esquina superior derecha */}
                    {isAlerta ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border border-state-alerta/30 text-state-alerta">
                        <TrendingDown className="w-2.5 h-2.5" />
                        <span>atención</span>
                      </span>
                    ) : isOk ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border border-state-ok/30 text-state-ok">
                        <TrendingUp className="w-2.5 h-2.5" />
                        <span>óptimo</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-2">
                    <span
                      className={cn(
                        'font-mono tracking-tight tabular-nums',
                        isNull
                          ? 'text-sm text-text-faint italic font-normal'
                          : 'text-2xl sm:text-3xl font-semibold text-text'
                      )}
                    >
                      {displayVal}
                    </span>
                  </div>
                </div>

                {/* Línea divisoria y parte inferior */}
                <div className="border-t border-border mt-3 pt-2">
                  <div className="text-xs font-semibold text-text flex items-center gap-1 line-clamp-1">
                    <span
                      className={cn(
                        'truncate',
                        isAlerta ? 'text-state-alerta' : isOk ? 'text-state-ok' : 'text-text'
                      )}
                    >
                      {kpi.detalle || 'Operación normal'}
                    </span>
                    <ArrowUpRight className="w-3 h-3 text-text-faint shrink-0" />
                  </div>
                  <span className="text-[10px] text-text-muted block mt-0.5">
                    Métrica de control en tiempo real
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. Fila 1: Balance de gasto (60%) + Bandeja de decisiones (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-4 items-start">
        {balance_gasto ? (
          <BalanceGastoPanel data={balance_gasto} />
        ) : (
          <div className="rounded-xl border border-border bg-surface p-6">
            <EmptyState
              titulo="Balance de gasto"
              mensaje="Sin datos de balance de gasto todavía para este alcance."
            />
          </div>
        )}

        <BandejaDecisionesPanel aprobaciones={aprobaciones} />
      </div>

      {/* 6. Fila 2: Actividad de los agentes (60%) + Tokens frente al tope (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-4 items-start">
        <ActividadAgentesPanel actividad={actividad} />
        <TokensTopePanel data={tokens_por_corrida} />
      </div>
    </div>
  );
};
