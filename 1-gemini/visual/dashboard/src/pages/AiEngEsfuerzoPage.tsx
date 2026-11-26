import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { fetchAiEngEsfuerzo, AiEngEsfuerzoPayload } from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { cn } from '../lib/utils';

export const AiEngEsfuerzoPage: React.FC = () => {
  const { frameworkMode, setFrameworkMode } = useDashboardStore();
  const [data, setData] = useState<AiEngEsfuerzoPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    fetchAiEngEsfuerzo().then((res) => {
      if (mounted) {
        setData(res);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-28 bg-surface-2 rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-surface-2 rounded-xl" />
          <div className="h-96 bg-surface-2 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <EmptyState
        titulo="No se pudo cargar Esfuerzo"
        mensaje="No se encontró el archivo esfuerzo.ejemplo.json en el alcance ai-engineering."
      />
    );
  }

  const puntosPorTalla = data.puntos_por_talla || { S: 1, M: 3, L: 8 };
  const reemplazaSet = new Set(data.con_framework.reemplaza || []);
  const enParteSet = new Set(data.con_framework.en_parte || []);

  const getPuntos = (talla: string) => puntosPorTalla[talla] ?? 0;

  return (
    <div className="space-y-6">
      {/* Encabezado alineado con el resto del piso */}
      <SectionHeader
        routeId="esfuerzo"
        numero={null}
        titulo={`Σ · ${data.titulo}`}
        pregunta="¿Cuánto trabajo cuesta encender los 20 dashboards a mano frente a apoyarse en Langfuse?"
        ejemplo={data.ejemplo}
        estadoDatos="parcial"
        kpis={[]}
        aiEngConfig={{
          fase: 'govern',
          clase: 'informativo',
          frameworkMode,
          onFrameworkModeChange: setFrameworkMode,
          hideKpis: true,
          hideLegend: true,
        }}
      />

      {/* Escala de tallas discreta */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-text-muted">
        <div className="flex flex-wrap items-center gap-4 font-mono">
          <span>Escala de esfuerzo:</span>
          {Object.entries(puntosPorTalla).map(([talla, pts]) => (
            <span key={talla} className="text-text">
              <strong>{talla}</strong> = {pts} {pts === 1 ? 'punto' : 'puntos'}
            </span>
          ))}
        </div>
        <span className="font-mono">
          Base común obligatoria: <strong className="text-text">{data.base_comun_puntos} pts</strong>
        </span>
      </div>

      {/* Dos columnas iguales: «Todo sin framework» y «Con Langfuse» */}
      <div className="grid grid-cols-12 gap-6 items-stretch">
        {/* Columna 1: Todo sin framework */}
        <section
          className={cn(
            'col-span-12 lg:col-span-6 rounded-xl border bg-surface p-5 flex flex-col justify-between space-y-5',
            frameworkMode === 'sin-framework' ? 'border-text/40' : 'border-border'
          )}
        >
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-border">
              <div>
                <h2 className="text-base font-bold text-text">Todo sin framework</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Construyendo cada pieza en nuestro propio código
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-3xl sm:text-4xl font-bold text-text tabular-nums">
                  {data.sin_framework.puntos}
                </div>
                <div className="font-mono text-[11px] text-text-muted">puntos totales</div>
              </div>
            </div>

            {/* Lista de piezas con su talla y sus puntos */}
            <ul className="divide-y divide-border rounded-lg border border-border">
              {data.sin_framework.piezas_por_construir.map((item) => {
                const pts = getPuntos(item.talla);
                return (
                  <li
                    key={item.pieza}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-text font-medium">{item.nombre}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono">
                      <span className="px-2 py-0.5 rounded bg-surface-2 border border-border text-[11px] text-text font-semibold">
                        {item.talla}
                      </span>
                      <span className="w-12 text-right text-text-muted tabular-nums">
                        {pts} {pts === 1 ? 'pt' : 'pts'}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Columna 2: Con Langfuse */}
        <section
          className={cn(
            'col-span-12 lg:col-span-6 rounded-xl border bg-surface p-5 flex flex-col justify-between space-y-5',
            frameworkMode === 'con-langfuse' ? 'border-text/40' : 'border-border'
          )}
        >
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: 'var(--origen-framework)' }}
                  />
                  <h2 className="text-base font-bold text-text">Con Langfuse</h2>
                </div>
                <p className="text-xs text-text-muted mt-0.5">
                  Reemplazando piezas de observabilidad y evaluación manual
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-3xl sm:text-4xl font-bold text-text tabular-nums">
                  {data.con_framework.puntos}
                </div>
                <div className="font-mono text-[11px] text-text-muted">puntos totales</div>
              </div>
            </div>

            {/* Piezas originales: las que reemplaza van tachadas; las comunes quedan normales */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-text-muted">
                Piezas del camino base (tachadas las que reemplaza)
              </div>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {data.sin_framework.piezas_por_construir.map((item) => {
                  const isReplaced = reemplazaSet.has(item.pieza);
                  const isPartial = enParteSet.has(item.pieza);
                  const pts = getPuntos(item.talla);

                  return (
                    <li
                      key={item.pieza}
                      className={cn(
                        'px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs',
                        isReplaced && 'opacity-55 bg-surface-2/30'
                      )}
                    >
                      <div className="min-w-0 flex-1 flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            isReplaced
                              ? 'line-through text-text-muted'
                              : 'text-text font-medium'
                          )}
                        >
                          {item.nombre}
                        </span>
                        {isPartial && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-mono border"
                            style={{
                              color: 'var(--origen-framework)',
                              borderColor: 'var(--origen-framework)',
                            }}
                          >
                            reemplaza en parte
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 font-mono">
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded bg-surface-2 border border-border text-[11px]',
                            isReplaced ? 'line-through text-text-muted' : 'text-text font-semibold'
                          )}
                        >
                          {item.talla}
                        </span>
                        <span
                          className={cn(
                            'w-12 text-right tabular-nums',
                            isReplaced ? 'line-through text-text-faint' : 'text-text-muted'
                          )}
                        >
                          {isReplaced ? '0 pts' : `${pts} ${pts === 1 ? 'pt' : 'pts'}`}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Piezas propias de Langfuse en lila (--origen-framework) */}
            <div className="space-y-2 pt-1">
              <div
                className="text-[11px] font-mono uppercase tracking-wider font-semibold"
                style={{ color: 'var(--origen-framework)' }}
              >
                Piezas propias de integrar Langfuse
              </div>
              <ul
                className="divide-y divide-border rounded-lg border bg-surface-2/20"
                style={{ borderColor: 'var(--origen-framework)' }}
              >
                {data.con_framework.piezas_propias.map((propia) => {
                  const pts = getPuntos(propia.talla);
                  return (
                    <li
                      key={propia.pieza}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1 flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: 'var(--origen-framework)' }}
                        />
                        <span
                          className="font-medium"
                          style={{ color: 'var(--origen-framework)' }}
                        >
                          {propia.nombre}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono">
                        <span
                          className="px-2 py-0.5 rounded border bg-surface text-[11px] font-semibold"
                          style={{
                            color: 'var(--origen-framework)',
                            borderColor: 'var(--origen-framework)',
                          }}
                        >
                          {propia.talla}
                        </span>
                        <span
                          className="w-12 text-right tabular-nums font-medium"
                          style={{ color: 'var(--origen-framework)' }}
                        >
                          +{pts} {pts === 1 ? 'pt' : 'pts'}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Pie: «Ya existen (no suman)» + párrafo corto «la base es igual en los dos caminos» */}
      <section className="rounded-xl border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-text">Ya existen (no suman)</h2>
          <span className="font-mono text-xs text-text-muted">
            {data.ya_existen.length} piezas construidas hoy · 0 puntos por agregar
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.ya_existen.map((pieza) => (
            <div
              key={pieza.pieza}
              className="px-3.5 py-2.5 rounded-lg border border-border bg-surface-2/40 flex items-center gap-2.5 text-xs text-text"
            >
              <CheckCircle2
                className="w-4 h-4 shrink-0"
                style={{ color: 'var(--origen-real)' }}
              />
              <span className="leading-snug">{pieza.nombre}</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-text-muted pt-3 border-t border-border leading-relaxed">
          <strong className="text-text">La base es igual en los dos caminos ({data.base_comun_puntos} puntos):</strong>{' '}
          el generador <code className="font-mono">dashboard.py</code>, las primeras corridas reales del ejecutor,
          el lector de Git/GitHub y el registro de versiones A91 hay que hacerlos tanto sin framework como con Langfuse.
        </p>
      </section>
    </div>
  );
};
