import React, { useEffect, useState, useRef } from 'react';
import {
  Bot,
  Repeat,
  Shield,
  Cpu,
  Award,
  DollarSign,
  Building2,
  ArrowUpRight,
} from 'lucide-react';
import { useDashboardStore, RouteId } from '../store/useDashboardStore';
import {
  fetchAiEngDashboard,
  AiEngDashboardPayload,
  AiEngBloque,
} from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { AiEngBlockCard } from '../components/ai-engineering/AiEngBlocks';
import { BuenasPracticasTabSwitcher } from '../components/practicas/BuenasPracticasTabSwitcher';
import { AI_ENG_VIOLET, getOrigenMeta } from '../lib/aiEngConstants';
import { cn } from '../lib/utils';

const ACCESO_RUTA_BY_NUM: Record<number, { route: RouteId; icon: React.ComponentType<{ className?: string }> }> = {
  1: { route: 'agentes', icon: Bot },
  2: { route: 'loops', icon: Repeat },
  3: { route: 'arnes', icon: Shield },
  4: { route: 'llmops', icon: Cpu },
  5: { route: 'evals', icon: Award },
  6: { route: 'costos', icon: DollarSign },
  7: { route: 'enterprise', icon: Building2 },
};

export const AiEngDashboardPage: React.FC<{ routeId: RouteId }> = ({ routeId }) => {
  const { frameworkMode, setFrameworkMode, setActiveRoute } = useDashboardStore();
  const [data, setData] = useState<AiEngDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const accessButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const effectiveSlug = routeId === 'overview' ? 'inicio' : routeId;

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    fetchAiEngDashboard(effectiveSlug).then((res) => {
      if (mounted) {
        setData(res);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [effectiveSlug]);

  // Atajos de teclado 1..7 en Inicio (0)
  useEffect(() => {
    if (effectiveSlug !== 'inicio') return;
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
        const btn = accessButtonRefs.current[keyNum - 1];
        if (btn) {
          e.preventDefault();
          btn.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [effectiveSlug]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-28 bg-surface-2 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-surface-2 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-6 h-60 bg-surface-2 rounded-xl" />
          <div className="col-span-12 lg:col-span-6 h-60 bg-surface-2 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="No se pudo cargar este dashboard del piso"
          mensaje={`No se encontraron datos para la ruta "${effectiveSlug}" en ai-engineering.`}
        />
      </div>
    );
  }

  const isInicio = effectiveSlug === 'inicio';
  const isEnterprise = effectiveSlug === 'enterprise';

  // Bloques especiales en Inicio (0)
  const accesoBloque = isInicio
    ? data.bloques.find((b) => b.id === 'accesos-a-las-secciones')
    : undefined;
  const saludoBloque = isInicio
    ? data.bloques.find((b) => b.id === 'saludo')
    : undefined;

  const gridBloques = isInicio
    ? data.bloques.filter(
      (b) => b.id !== 'accesos-a-las-secciones' && b.id !== 'saludo'
    )
    : data.bloques;

  const isPracticas = effectiveSlug === 'practicas';
  const headerTitle = isPracticas
    ? '19 · Buenas prácticas › LLMOps'
    : typeof data.numero === 'number' && data.numero > 0
      ? `${data.numero} · ${data.titulo}`
      : data.titulo;

  return (
    <div className="space-y-6">
      {isPracticas && (
        <BuenasPracticasTabSwitcher
          activeTab="llmops"
          isAiEngMode={true}
          llmopsSubtitle="63 prácticas en 10 familias · evaluación del piso AI Engineering"
          agentopsSubtitle="16 prácticas en 5 familias · indicadores operativos de agentes (8 compartidas)"
        />
      )}

      {/* 1, 2 y 3: Encabezado SectionHeader + Leyenda de origen + Fila de indicadores */}
      <SectionHeader
        routeId={routeId}
        numero={data.numero}
        titulo={headerTitle}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={[]}
        aiEngConfig={{
          fase: data.fase,
          clase: data.clase,
          frameworkMode,
          onFrameworkModeChange: setFrameworkMode,
          aiEngKpis: data.kpis,
        }}
      >
        {/* Trato especial Inicio (0): 7 tarjetas de acceso + Saludo del piso */}
        {isInicio && accesoBloque && (
          <InicioAccesosGrid
            bloque={accesoBloque}
            saludoTexto={saludoBloque?.contenido?.texto}
            onSelectRoute={(r) => setActiveRoute(r)}
            buttonRefs={accessButtonRefs}
          />
        )}

        {/* Trato especial Claude Enterprise (7): una sola pestaña «AI Engineering y LLMOps» */}
        {isEnterprise && (
          <div
            role="tablist"
            aria-label="Departamento en Claude Enterprise"
            className="border-b border-border flex items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={true}
              className="min-h-[40px] px-4 py-2 text-xs font-semibold text-text border-b-2 flex items-center gap-2 cursor-default"
              style={{ borderBottomColor: AI_ENG_VIOLET }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: AI_ENG_VIOLET }}
              />
              <span>AI Engineering y LLMOps</span>
              <span className="font-mono text-[11px] text-text-muted">12 agentes</span>
            </button>
          </div>
        )}
      </SectionHeader>

      {/* 4. Rejilla de 12 columnas con separación de 24 px (gap-6) */}
      <div className="grid grid-cols-12 gap-6 items-stretch">
        {gridBloques.map((bloque) => (
          <AiEngBlockCard
            key={bloque.id}
            bloque={bloque}
            frameworkMode={frameworkMode}
            isEnterprisePage={isEnterprise}
          />
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Trato especial Inicio (0): Las 7 tarjetas de acceso + Saludo               */
/* -------------------------------------------------------------------------- */

const InicioAccesosGrid: React.FC<{
  bloque: AiEngBloque;
  saludoTexto?: string;
  onSelectRoute: (route: RouteId) => void;
  buttonRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
}> = ({ bloque, saludoTexto, onSelectRoute, buttonRefs }) => {
  const filas: string[][] = bloque.contenido?.filas || [];
  const origMeta = getOrigenMeta(bloque.origen);

  return (
    <div className="space-y-6 pt-1">
      {/* Saludo destacado del piso */}
      {saludoTexto && (
        <div className="p-5 rounded-xl border border-border bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-text">
              Hola, Juanse. AI Engineering tiene 3 cosas esperando.
            </h2>
            {saludoTexto.replace('Hola, Juanse. AI Engineering tiene 3 cosas esperando.', '').trim() && (
              <p className="text-xs sm:text-sm text-text-muted mt-0.5">
                {saludoTexto.replace('Hola, Juanse. AI Engineering tiene 3 cosas esperando.', '').trim()}
              </p>
            )}
          </div>
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-text-muted shrink-0"
            title={origMeta.descripcion}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: origMeta.colorVar }}
            />
            <span>{origMeta.etiqueta}</span>
          </span>
        </div>
      )}

      {/* Las 7 tarjetas de acceso a las secciones del piso */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-text-muted px-0.5">
          <span>Accesos a las secciones del piso · teclas 1 a {filas.length}</span>
          <span>Enter para entrar</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">
          {filas.map((fila, idx) => {
            const rawSeccion = String(fila[0] || '');
            const cifra = String(fila[1] || '—');
            const nota = String(fila[2] || '');

            const numMatch = rawSeccion.match(/^(\d+)\s*·\s*(.+)$/);
            const num = numMatch ? parseInt(numMatch[1], 10) : idx + 1;
            const label = numMatch ? numMatch[2] : rawSeccion;
            const meta = ACCESO_RUTA_BY_NUM[num] || { route: 'agentes' as RouteId, icon: Bot };
            const Icon = meta.icon;

            return (
              <button
                key={rawSeccion}
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => onSelectRoute(meta.route)}
                className={cn(
                  'group p-4 rounded-xl border border-border bg-surface hover:bg-surface-2/70 hover:border-text-muted text-left transition-colors cursor-pointer flex flex-col justify-between min-h-[148px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-action'
                )}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-7 h-7 rounded-lg bg-surface-2 border border-border flex items-center justify-center text-text-muted group-hover:text-text transition-colors shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-text-muted">
                      {num}
                    </span>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-text truncate">
                      {label}
                    </div>
                    <div className="font-mono text-lg font-bold text-text mt-1 tabular-nums truncate">
                      {cifra}
                    </div>
                  </div>
                </div>

                <div className="pt-2 mt-2 border-t border-border flex items-center justify-between gap-1 text-[11px] text-text-muted">
                  <span className="truncate" title={nota}>
                    {nota}
                  </span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 text-text-faint group-hover:text-text transition-colors" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
