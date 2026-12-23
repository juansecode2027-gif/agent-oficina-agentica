// Tema 8 · Trazas (tracing): el camino de cada respuesta, paso a paso (pieza 1 de «Observar y decidir»).
// Maqueta aprobada por Juanse: https://claude.ai/artifact/9NwCByCwh1yTQhJw3mtB6V
// Los datos vienen de la salud de Observability (`trazas`): las últimas preguntas viven solo en la memoria del buscador
// (se pierden al cerrarlo) y en disco quedan solo medidas (A37). Todo texto se pinta como texto.
import React, { useState } from 'react';
import { cn } from '../../lib/utils';

export interface TrazaRag {
  id: string;
  fecha: string;
  pregunta: string;
  modo: string | null;
  no_se: boolean;
  ms_total: number | null;
  lenta: boolean;
  pasos: { buscar: number | null; reordenar: number | null; redactar: number | null };
  citas: (string | null)[];
  redaccion: { modelo: string | null; tokens_salida: number | null; costo_usd: number | null; citas: number } | null;
}

export interface TrazasSalud {
  lista: TrazaRag[];
  umbral_lenta_ms: number;
  semana: { busquedas: number; redactadas: number; lentas: number; no_se: number };
}

export const tiempo = (ms: number | null | undefined): string => {
  if (ms == null) return '—';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} s`;
};

const hora = (f: string) => (f.length >= 16 ? f.slice(11, 16) : f);

const PASOS: { clave: keyof TrazaRag['pasos']; nombre: string; detalle: (t: TrazaRag) => string }[] = [
  { clave: 'buscar', nombre: 'Buscar', detalle: (t) => `por texto y por significado${t.modo ? ` · modo ${t.modo}` : ''}` },
  { clave: 'reordenar', nombre: 'Reordenar', detalle: () => 'el reordenador lee pregunta y fragmentos juntos' },
  {
    clave: 'redactar',
    nombre: 'Redactar',
    detalle: (t) =>
      t.redaccion
        ? `${t.redaccion.modelo ?? 'modelo'} · ${t.redaccion.tokens_salida ?? '—'} tokens de salida · ${t.redaccion.citas} citas`
        : 'no se pidió redactar',
  },
];

const Estado: React.FC<{ t: TrazaRag }> = ({ t }) => {
  const [texto, clase] = t.no_se
    ? ['«no sé»', 'text-state-alerta']
    : t.lenta
      ? ['lenta', 'text-state-alerta']
      : ['a tiempo', 'text-state-ok'];
  return <span className={cn('shrink-0 text-xs font-bold', clase)}>{t.lenta || t.no_se ? '! ' : '✓ '}{texto}</span>;
};

const Cascada: React.FC<{ t: TrazaRag }> = ({ t }) => {
  const valores = PASOS.map((p) => t.pasos[p.clave] ?? 0);
  const total = valores.reduce((a, b) => a + b, 0) || 1;
  const mayor = Math.max(...valores);
  let inicio = 0;
  return (
    <div className="space-y-3 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-bold break-words">{t.pregunta}</p>
        <span className="font-mono text-xs text-text-muted">total {tiempo(t.ms_total)}</span>
      </div>
      {PASOS.map((p, i) => {
        const v = t.pasos[p.clave];
        const izq = (100 * inicio) / total;
        const ancho = v ? Math.max((100 * v) / total, 1) : 0;
        inicio += v ?? 0;
        const lento = t.lenta && v != null && v === mayor;
        return (
          <div key={p.clave} className="grid grid-cols-[88px_minmax(0,1fr)_64px] items-center gap-3">
            <span className="text-[13px] font-semibold">{p.nombre}</span>
            <div className="space-y-1">
              <div className="relative h-3.5 rounded bg-surface-2" aria-hidden="true">
                {v != null && (
                  <div
                    className={cn('absolute inset-y-0 rounded', lento ? 'bg-state-alerta' : 'bg-blue-600')}
                    style={{ left: `${izq}%`, width: `${ancho}%` }}
                  />
                )}
              </div>
              <span className="block text-xs text-text-muted">
                {v == null && i === 1 ? 'no se reordenó' : p.detalle(t)}
                {lento && <strong className="text-state-alerta"> · aquí se va el tiempo</strong>}
              </span>
            </div>
            <span className="text-right font-mono text-xs font-bold tabular-nums">{tiempo(v)}</span>
          </div>
        );
      })}
      {t.citas.filter(Boolean).length > 0 && (
        <div className="space-y-1 border-t border-border pt-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Lo que trajo</span>
          {t.citas.filter(Boolean).map((c) => (
            <div key={c} className="font-mono text-[11px] text-action break-all">
              {c}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const TrazasCuerpo: React.FC<{ trazas: TrazasSalud | undefined }> = ({ trazas }) => {
  const [elegida, setElegida] = useState<string | null>(null);
  if (!trazas) {
    return (
      <p className="rounded-lg border border-dashed border-border px-3 py-2 text-xs text-text-muted">
        Este buscador todavía no entrega trazas: reinícialo con la versión nueva de <code className="font-mono">servidor.py</code>.
      </p>
    );
  }
  const { lista, semana, umbral_lenta_ms } = trazas;
  const t = lista.find((x) => x.id === elegida) ?? lista[0];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { v: semana.busquedas, e: 'búsquedas · 7 días' },
          { v: semana.redactadas, e: 'redactadas' },
          { v: semana.lentas, e: `lentas (más de ${tiempo(umbral_lenta_ms)})`, alerta: semana.lentas > 0 },
          { v: semana.no_se, e: '«no sé»' },
        ].map((k) => (
          <div key={k.e} className={cn('rounded-lg px-2.5 py-2', k.alerta ? 'border border-state-alerta/50' : 'bg-surface-2')}>
            <div className={cn('font-mono text-lg font-bold tabular-nums leading-tight', k.alerta && 'text-state-alerta')}>{k.v}</div>
            <div className="text-[11px] text-text-muted">{k.e}</div>
          </div>
        ))}
      </div>

      {lista.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-2 text-xs text-text-muted">
          Aún no hay trazas en esta sesión: haz una pregunta en el Chat RAG. Las preguntas viven solo en la memoria del buscador y se
          borran al cerrarlo.
        </p>
      ) : (
        <>
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              Últimas preguntas · elige una para ver su traza
            </h4>
            <ul className="space-y-1.5">
              {lista.map((x) => {
                const activa = x.id === t.id;
                return (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => setElegida(x.id)}
                      aria-pressed={activa}
                      className={cn(
                        'flex w-full min-h-[44px] flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-left text-[13px] cursor-pointer',
                        activa ? 'border-blue-600 bg-blue-500/10' : 'border-border hover:bg-surface-2'
                      )}
                    >
                      <span className="shrink-0 font-mono text-[11px] text-text-muted">{hora(x.fecha)}</span>
                      <span className="min-w-0 flex-[1_1_220px] break-words">{x.pregunta}</span>
                      <span className="shrink-0 font-mono text-xs font-bold tabular-nums">{tiempo(x.ms_total)}</span>
                      <Estado t={x} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <Cascada t={t} />
        </>
      )}
      <p className="text-[11px] text-text-muted">
        Las trazas solo se leen: no gastan tokens. En disco quedan las medidas, nunca la pregunta ni la respuesta (A37).
      </p>
    </div>
  );
};
