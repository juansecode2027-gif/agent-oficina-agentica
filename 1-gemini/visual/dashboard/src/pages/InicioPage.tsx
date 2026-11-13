import React, { useEffect, useState, useRef } from 'react';
import {
  AlertTriangle,
  Bot,
  Repeat,
  Shield,
  Cpu,
  Award,
  DollarSign,
  CheckCircle2,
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
import { TableroOriginal } from '../components/dashboard/TableroOriginal';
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
      // Ignorar si el usuario está escribiendo en un input, textarea o usando modificadores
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
        <div className="h-80 bg-surface-2 rounded-xl mt-6"></div>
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

  const { tarjetas = [] } = data.bloques || {};

  return (
    <div className="space-y-8">
      {/* 1 & 2. Encabezado con Aviso «Datos de ejemplo», Título «Inicio», Pregunta y KPIs del contrato */}
      <SectionHeader
        routeId="inicio"
        numero={null}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* 3. Franja de accesos: una sola fila con los seis botones */}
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
                    <div className="flex items-center gap-1 text-text-faint font-mono truncate">
                      <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-500/70" />
                      <span className="truncate">Operación normal</span>
                    </div>
                  )}

                  {data.ejemplo && (
                    <span className="px-1 py-0.2 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono text-[9px] border border-amber-500/20 shrink-0">
                      ejemplo
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Tablero original de shadcn debajo, a todo el ancho */}
      <TableroOriginal />
    </div>
  );
};
