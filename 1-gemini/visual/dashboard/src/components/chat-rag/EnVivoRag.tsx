// Grupo «D · En vivo» de «Observar y decidir»: 9 · Latencia, 10 · Evals en línea (apagado) y 11 · Alertas.
// Maqueta aprobada por Juanse: https://claude.ai/artifact/9NwCByCwh1yTQhJw3mtB6V
// Los datos vienen de la salud de Observability (en_vivo.py). No gastan tokens. Todo texto se pinta como texto.
import React from 'react';
import { cn } from '../../lib/utils';
import { tiempo } from './TrazasRag';

interface Percentiles {
  p50: number | null;
  p95: number | null;
  n: number;
}

export interface LatenciaSalud {
  dias: number;
  pasos: ({ paso: 'buscar' | 'reordenar' | 'redactar' } & Percentiles)[];
  total: Percentiles;
  total_busqueda: Percentiles;
  con_redaccion: boolean;
  paso_mas_lento: string | null;
}

export interface ReglaAlerta {
  id: string;
  indicador: string;
  nombre: string;
  op: '<' | '>';
  umbral: number;
  unidad: string;
  hoy: number | null;
  estado: 'disparada' | 'en-orden' | 'sin-datos';
}

export interface AlertasSalud {
  reglas: ReglaAlerta[];
  disparadas: number;
}

export interface EvalsLineaSalud {
  activo: boolean;
  muestra_pct: number;
  costo_por_juicio_usd: number | null;
  costo_semana_usd: number | null;
  requisitos: { id: string; texto: string; cumple: boolean | null; detalle: string; donde: string }[];
  faltan: number;
}

const NOMBRE_PASO: Record<string, string> = { buscar: 'Buscar', reordenar: 'Reordenar', redactar: 'Redactar' };

export const valor = (v: number | null, unidad: string): string => {
  if (v == null) return '—';
  if (unidad === 'ms') return tiempo(v);
  const n = v.toLocaleString('es-CO', { maximumFractionDigits: unidad === 'USD' ? 2 : 1 });
  return unidad === '%' ? `${n} %` : unidad === 'USD' ? `${n} USD` : n;
};

const Nota: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="rounded-lg border border-dashed border-border px-3 py-2 text-xs text-text-muted">{children}</p>
);

const SinVersion: React.FC = () => (
  <Nota>
    Este buscador es de una versión anterior: reinícialo con la versión nueva de <code className="font-mono">servidor.py</code>.
  </Nota>
);

// --- 9 · Latencia ---
export const LatenciaCuerpo: React.FC<{ lat: LatenciaSalud | undefined }> = ({ lat }) => {
  if (!lat) return <SinVersion />;
  const max = Math.max(1, ...lat.pasos.map((p) => p.p95 ?? 0));
  const medidos = lat.pasos.some((p) => p.n > 0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {[
          { v: tiempo(lat.total.p50), e: `p50 total · lo típico${lat.con_redaccion ? ' (con redactar)' : ''}` },
          { v: tiempo(lat.total.p95), e: 'p95 total · los peores casos' },
          { v: String(lat.total.n), e: `medidas · ${lat.dias} días` },
        ].map((k) => (
          <div key={k.e} className="rounded-lg bg-surface-2 px-2.5 py-2">
            <div className="font-mono text-lg font-bold tabular-nums leading-tight">{k.v}</div>
            <div className="text-[11px] text-text-muted">{k.e}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">Tiempo por paso</h4>
        <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
          <span aria-hidden="true" className="h-2.5 w-3.5 rounded-sm bg-blue-600" />
          p50 · lo típico
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
          <span aria-hidden="true" className="h-2.5 w-3.5 rounded-sm border-2 border-state-alerta" />
          p95 · los peores casos
        </span>
      </div>
      {!medidos ? (
        <Nota>
          Aún no hay pasos medidos: el tiempo de cada paso se guarda desde esta versión. Haz preguntas en el Chat RAG y aparecerán aquí.
        </Nota>
      ) : (
        <div className="space-y-3">
          {lat.pasos.map((p) => (
            <div key={p.paso} className="grid grid-cols-[88px_minmax(0,1fr)_120px] items-center gap-3">
              <span className="text-[13px] font-semibold">
                {NOMBRE_PASO[p.paso]}
                {lat.paso_mas_lento === p.paso && <span className="block text-[11px] font-bold text-state-alerta">el más lento</span>}
              </span>
              <div className="space-y-1" aria-hidden="true">
                <div className="h-3 rounded-sm bg-blue-600" style={{ width: `${p.p50 ? Math.max((100 * p.p50) / max, 1) : 0}%` }} />
                <div
                  className="h-3 rounded-sm border-2 border-state-alerta"
                  style={{ width: `${p.p95 ? Math.max((100 * p.p95) / max, 1) : 0}%` }}
                />
              </div>
              <span className="text-right font-mono text-xs tabular-nums">
                {p.n ? (
                  <>
                    {tiempo(p.p50)} · <strong>{tiempo(p.p95)}</strong>
                  </>
                ) : (
                  'sin medidas'
                )}
              </span>
            </div>
          ))}
        </div>
      )}
      <p className="text-[11px] text-text-muted">Se calcula con las medidas guardadas: no gasta tokens.</p>
    </div>
  );
};

// --- 11 · Alertas ---
const ESTADO_ALERTA: Record<ReglaAlerta['estado'], { texto: string; clase: string }> = {
  disparada: { texto: '! disparada', clase: 'text-state-alerta' },
  'en-orden': { texto: '✓ en orden', clase: 'text-state-ok' },
  'sin-datos': { texto: '— sin datos', clase: 'text-text-muted' },
};

export const AlertasCuerpo: React.FC<{ alertas: AlertasSalud | undefined }> = ({ alertas }) => {
  if (!alertas) return <SinVersion />;
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
        Reglas · la cifra de hoy contra su umbral
      </h4>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-border text-[11px] text-text-muted">
              <th scope="col" className="px-3 py-2 font-semibold">Avisar si</th>
              <th scope="col" className="px-3 py-2 font-semibold">Umbral</th>
              <th scope="col" className="px-3 py-2 font-semibold">Hoy</th>
              <th scope="col" className="px-3 py-2 font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {alertas.reglas.map((r) => (
              <tr key={r.id} className="border-b border-border/60 last:border-0">
                <th scope="row" className="px-3 py-2.5 font-medium">
                  {r.nombre} {r.op === '<' ? 'baja de' : 'pasa de'}
                </th>
                <td className="px-3 py-2.5 font-mono tabular-nums">{valor(r.umbral, r.unidad)}</td>
                <td className="px-3 py-2.5 font-mono font-bold tabular-nums">{valor(r.hoy, r.unidad)}</td>
                <td className={cn('px-3 py-2.5 font-bold', ESTADO_ALERTA[r.estado].clase)}>{ESTADO_ALERTA[r.estado].texto}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-text-muted">
        Los umbrales se cambian en <code className="font-mono">3-claude/rag/en-vivo.json</code>. Una regla sin dato nunca se dispara. No
        gasta tokens.
      </p>
    </div>
  );
};

// Franja de arriba: solo aparece cuando hay alguna alerta disparada.
export const FranjaAlertas: React.FC<{ alertas: AlertasSalud | undefined; ver: () => void }> = ({ alertas, ver }) => {
  const disparadas = alertas?.reglas.filter((r) => r.estado === 'disparada') ?? [];
  if (!disparadas.length) return null;
  const r = disparadas[0];
  return (
    <section
      aria-label="Alertas activas"
      className="flex flex-wrap items-center gap-3.5 rounded-2xl border border-state-alerta/50 bg-state-alerta/10 px-5 py-3.5"
    >
      <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-state-alerta font-mono font-bold text-black">
        !
      </span>
      <div className="min-w-0 flex-[1_1_320px]">
        <p className="text-sm font-bold">
          {disparadas.length === 1 ? '1 alerta activa' : `${disparadas.length} alertas activas`} · {r.nombre}: {valor(r.hoy, r.unidad)}{' '}
          ({r.op === '<' ? 'mínimo' : 'máximo'} {valor(r.umbral, r.unidad)})
        </p>
        <p className="text-xs text-text-muted">Esta franja solo aparece cuando una cifra cruza su umbral.</p>
      </div>
      <button
        type="button"
        onClick={ver}
        className="min-h-[44px] rounded-xl border border-state-alerta px-4 text-[13px] font-semibold text-state-alerta hover:bg-state-alerta/10 cursor-pointer"
      >
        Ver alertas →
      </button>
    </section>
  );
};

// --- 10 · Evals en línea (apagado) ---
export const EvalsLineaCuerpo: React.FC<{ e: EvalsLineaSalud | undefined }> = ({ e }) => {
  if (!e) return <SinVersion />;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-state-alerta/50 bg-state-alerta/10 px-4 py-3">
        <span className="rounded-full border border-state-alerta px-2.5 py-0.5 text-xs font-bold text-state-alerta">Apagado</span>
        <p className="min-w-0 flex-1 text-sm">
          Todavía no corre. Faltan <strong>{e.faltan}</strong> de {e.requisitos.length} pasos para encenderlo; aquí abajo están, en orden.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-surface-2 px-2.5 py-2">
          <div className="font-mono text-lg font-bold tabular-nums leading-tight">
            {e.costo_por_juicio_usd != null ? valor(e.costo_por_juicio_usd, 'USD') : '—'}
          </div>
          <div className="text-[11px] text-text-muted">por respuesta calificada (estimado)</div>
        </div>
        <div className="rounded-lg bg-surface-2 px-2.5 py-2">
          <div className="font-mono text-lg font-bold tabular-nums leading-tight">
            {e.costo_semana_usd != null ? valor(e.costo_semana_usd, 'USD') : '—'}
          </div>
          <div className="text-[11px] text-text-muted">por semana con el {e.muestra_pct} % de tus respuestas de esta semana</div>
        </div>
      </div>
      <div className="space-y-1.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">Qué falta para que corra</h4>
        <ol className="space-y-2">
          {e.requisitos.map((r, i) => (
            <li key={r.id} className="flex gap-3 rounded-xl border border-border px-3.5 py-3">
              <span
                aria-hidden="true"
                className={cn(
                  'grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-xs font-bold',
                  r.cumple === true ? 'bg-state-ok text-white' : 'border-2 border-border text-text-muted'
                )}
              >
                {r.cumple === true ? '✓' : i + 1}
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[13px] font-semibold">
                  {r.texto}
                  <span className="sr-only">{r.cumple === true ? ' (hecho)' : ' (pendiente)'}</span>
                </p>
                <p className={cn('text-xs', r.cumple === true ? 'text-state-ok' : 'text-text-muted')}>{r.detalle}</p>
                <p className="text-[11px] text-text-faint">Dónde: {r.donde}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="text-[11px] text-text-muted">
        Cuando corra, el juez calificará una muestra de tus respuestas reales al momento y guardará solo la nota, nunca la pregunta ni
        la respuesta.
      </p>
    </div>
  );
};
