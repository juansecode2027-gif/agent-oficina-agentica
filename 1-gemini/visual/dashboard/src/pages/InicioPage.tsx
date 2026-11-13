import React, { useEffect, useState, useRef } from 'react';
import {
  AlertTriangle,
  Bot,
  Repeat,
  Shield,
  Cpu,
  Award,
  DollarSign,
  TrendingUp,
  Clock,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
} from '../lib/DashboardDataSource';
import { ROUTE_ACCENTS, getStatusBadge } from '../lib/accents';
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
};

export const InicioPage: React.FC = () => {
  const { alcance, repo, setActiveRoute, alcancesMeta, modo } = useDashboardStore();
  const [data, setData] = useState<SectionPayload<BloquesInicio> | null>(null);
  const [loading, setLoading] = useState(true);

  // Referencias a los botones de la franja para teclas 1 a 6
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
      if (keyNum >= 1 && keyNum <= 6) {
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
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="grid grid-cols-2 min-[620px]:grid-cols-3 min-[1180px]:grid-cols-6 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-surface-2 rounded-xl"></div>
          ))}
        </div>
        <div className="h-96 bg-surface-2 rounded-xl mt-6"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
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

  return (
    <div className="space-y-8">
      {/* 1. Encabezado con Aviso «Datos de ejemplo», Título «Inicio» y Pregunta */}
      <SectionHeader
        routeId="inicio"
        numero={null}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={[]} // Los KPIs se renderizan abajo en su posición estructurada
      />

      {/* 2. Franja de accesos: una sola fila con los seis botones (teclas 1 a 6) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono uppercase tracking-wider text-text-faint font-medium">
            Ir a una sección · teclas 1 a 6
          </span>
          <span className="text-[11px] font-mono text-text-faint">
            Enter para entrar
          </span>
        </div>

        <div className="grid grid-cols-2 min-[620px]:grid-cols-3 min-[1180px]:grid-cols-6 gap-3">
          {tarjetas.map((t, idx) => {
            const metaRuta = alcancesMeta?.rutas?.find((r) => r.id === t.ruta);
            const routeNum = metaRuta?.numero ?? idx + 1;
            const routeName = metaRuta?.etiqueta ?? t.ruta;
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
                  'group p-3.5 rounded-xl border bg-surface border-border text-left transition-all duration-150 cursor-pointer',
                  'flex flex-col justify-between h-48 select-none shadow-xs outline-none',
                  'hover:-translate-y-px hover:shadow-md focus-visible:-translate-y-px focus-visible:ring-2 focus-visible:ring-offset-2'
                )}
                style={
                  {
                    '--hover-border': accentHex,
                  } as React.CSSProperties
                }
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = accentHex)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '')}
                onFocus={(e) => (e.currentTarget.style.borderColor = accentHex)}
                onBlur={(e) => (e.currentTarget.style.borderColor = '')}
                title={`Sección ${routeNum}: ${routeName} (Tecla ${routeNum})`}
              >
                {/* Cabecera del botón: Pastilla con ícono al 15% de fondo, nombre y número */}
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div
                        className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${accentHex}20`,
                          color: accentHex,
                        }}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-text truncate group-hover:text-text transition-colors">
                        {routeName}
                      </span>
                    </div>

                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 text-white shadow-2xs"
                      style={{ backgroundColor: accentHex }}
                    >
                      {routeNum}
                    </span>
                  </div>

                  {/* Cifra Clave */}
                  <div className="mt-3">
                    <div
                      className={cn(
                        'tabular-nums tracking-tight',
                        isNull
                          ? 'text-xs text-text-faint font-mono italic mt-1'
                          : 'text-2xl font-bold text-text leading-tight'
                      )}
                    >
                      {displayVal}
                    </div>

                    {/* Subtítulo en una sola línea, gris, con puntos suspensivos */}
                    <div className="text-[11px] text-text-muted mt-1 truncate">
                      {t.subtitulo}
                    </div>
                  </div>
                </div>

                {/* Pie del botón: Alerta o «Operación normal» y etiqueta «ejemplo» */}
                <div className="pt-2 border-t border-border/70 flex items-center justify-between text-[10px]">
                  {t.alerta ? (
                    <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium truncate max-w-[85%]">
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span className="truncate">{t.alerta.texto}</span>
                    </div>
                  ) : (
                    <span className="text-text-faint font-mono">Sin alertas</span>
                  )}

                  {data.ejemplo && (
                    <span className="px-1 py-0.2 rounded text-[9px] font-mono uppercase tracking-wider text-text-faint bg-surface-2 border border-border/60">
                      ejemplo
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          PARTE DE ABAJO DE INICIO: SALUDO + 4 KPIS + FILA 1 + FILA 2
         ========================================================================= */}

      {/* 1. Saludo personalizado */}
      {saludo && (
        <div className="pt-2 space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            {saludo.titulo}
          </h2>
          <p className="text-xs sm:text-sm text-text-muted font-medium">
            {saludo.subtitulo}
          </p>
        </div>
      )}

      {/* 2. Cuatro indicadores (kpis en el orden del archivo) */}
      {data.kpis && data.kpis.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {data.kpis.map((kpi) => {
            const status = getStatusBadge(kpi.estado);
            const isNull = kpi.valor === null || kpi.valor === undefined;
            const displayVal = formatValue(kpi.valor, kpi.unidad, kpi.formato);

            // Acentos semánticos según el KPI
            const isAlerta = kpi.estado === 'alerta';
            const isGasto = kpi.id.includes('gasto');
            const accentLineColor = isAlerta
              ? modo === 'claro' ? '#c2410c' : '#fb923c'
              : isGasto
              ? modo === 'claro' ? '#2563eb' : '#3b82f6'
              : modo === 'claro' ? '#6d28d9' : '#a78bfa';

            return (
              <div
                key={kpi.id}
                className="rounded-xl border bg-surface p-4 flex flex-col justify-between transition-all duration-200 shadow-2xs hover:shadow-md hover:-translate-y-0.5 relative overflow-hidden border-border"
              >
                {/* Remate superior de acento estructural */}
                <div
                  className="absolute top-0 left-0 right-0 h-[2.5px]"
                  style={{ backgroundColor: accentLineColor }}
                />

                {/* Etiqueta pequeña y gris arriba + Estado con ícono y texto */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-text-muted line-clamp-1">
                    {kpi.etiqueta}
                  </span>

                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 shrink-0',
                      status.classes
                    )}
                  >
                    <span>{status.icon}</span>
                    <span className="text-[9px] uppercase font-mono">{status.label}</span>
                  </span>
                </div>

                {/* Número grande en monospace tabular */}
                <div className="mt-3">
                  <div
                    className={cn(
                      'font-bold tracking-tight font-mono',
                      isNull
                        ? 'text-sm text-text-faint italic'
                        : 'text-3xl text-text'
                    )}
                  >
                    {displayVal}
                  </div>
                </div>

                {/* Variación o nota abajo */}
                {kpi.detalle ? (
                  <div className="mt-3 pt-2 border-t border-border/60 text-[11px] text-text-faint flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-text-muted shrink-0" />
                    <span className="truncate">{kpi.detalle}</span>
                  </div>
                ) : (
                  <div className="mt-3 pt-2 border-t border-border/60 text-[10px] text-text-faint font-mono">
                    <span>Sin notas adicionales</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Fila 1 (dos columnas, 1.75 : 1): Balance de gasto + Bandeja de decisiones */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-6 items-start">
        {balance_gasto ? (
          <BalanceGastoPanel data={balance_gasto} />
        ) : (
          <div className="rounded-2xl border border-border bg-surface p-6">
            <EmptyState
              titulo="Balance de gasto"
              mensaje="Sin datos de balance de gasto todavía para este alcance."
            />
          </div>
        )}

        <BandejaDecisionesPanel aprobaciones={aprobaciones} />
      </div>

      {/* 4. Fila 2 (mismas proporciones 1.75 : 1): Actividad de los agentes + Tokens frente al tope */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-6 items-start">
        <ActividadAgentesPanel actividad={actividad} />
        <TokensTopePanel data={tokens_por_corrida} />
      </div>
    </div>
  );
};
