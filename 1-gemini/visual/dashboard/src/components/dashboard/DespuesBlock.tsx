import React, { useState } from 'react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ExplicacionIndicador } from '../common/ExplicacionIndicador';
import { DESPUES } from '../../lib/explicacionesCostos';

// «Después · ¿qué tan bien pronosticamos?» (contrato §17, A114). Versión mínima de Claude; Gemini la mejora después.

interface Ajuste { factor: number; activo: boolean; corridas: number; faltan: number; limitado: boolean; motivo: string }
interface Tendencia { corridas_por_lado: number; primeras_pct: number; ultimas_pct: number; sentido: 'mejora' | 'empeora' | 'igual' }
interface Punto { orden: number; id: string; nombre: string; inicio: string; tamano: string; desvio_pct: number; en_zona_buena: boolean; dentro_del_rango: boolean }
interface PorDep {
  id: string; nombre: string; corridas: number; pronostico_tipico_hoy: number | null; pronostico_tipico_mediana: number | null;
  real_mediana: number | null; brecha_pct: number | null; dentro_del_rango: { n: number; total: number } | null; tendencia: Tendencia | null; ajuste: Ajuste;
}
export interface Despues {
  zona_buena_pct: number;
  minimo_corridas_ajuste: number;
  resumen: {
    corridas_medidas: number; departamentos_con_corridas: number; departamentos: number;
    dentro_del_rango: { n: number; total: number; pct: number | null }; brecha_tipica_pct: number | null; tendencia: Tendencia | null;
  };
  serie: Punto[];
  por_departamento: PorDep[];
  ultima: { nombre: string; inicio: string; tamano: string; minimo: number; tipico: number; maximo: number; real: number; desvio_pct: number; dentro_del_rango: boolean } | null;
}

const n = (v: number | null | undefined) => (v == null ? '—' : Math.round(v).toLocaleString('es-CO'));
const pct = (v: number | null | undefined, signo = false) =>
  v == null ? '—' : `${signo && v > 0 ? '+' : ''}${v.toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`;
const TAMANO: Record<string, string> = { pequeno: 'pequeño', mediano: 'mediano', grande: 'grande' };

const TendenciaTexto: React.FC<{ t: Tendencia | null }> = ({ t }) => {
  if (!t) return <span className="text-text-faint">pocas corridas</span>;
  const Icono = t.sentido === 'mejora' ? TrendingDown : t.sentido === 'empeora' ? TrendingUp : Minus;
  return (
    <span className={cn('inline-flex items-center gap-1', t.sentido === 'mejora' ? 'text-emerald-700 dark:text-emerald-400' : t.sentido === 'empeora' ? 'text-rose-700 dark:text-rose-400' : 'text-text-muted')}>
      <Icono className="w-3.5 h-3.5" aria-hidden="true" /> {pct(t.primeras_pct)} → {pct(t.ultimas_pct)}
    </span>
  );
};

export const DespuesBlock: React.FC<{ d: Despues }> = ({ d }) => {
  const [filtro, setFiltro] = useState<string>('todos');
  const r = d.resumen;

  if (!r.corridas_medidas) {
    return (
      <div className="space-y-2">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-text-muted"><ExplicacionIndicador explicacion={DESPUES.titulo}>Después · ¿qué tan bien pronosticamos?</ExplicacionIndicador></h4>
        <p className="text-xs text-text-muted p-3 rounded-xl border border-dashed border-border">
          Sin corridas reales todavía. Cada corrida guardará su pronóstico al lanzarse y aquí se comparará con lo que gastó; con {d.minimo_corridas_ajuste} corridas de un departamento, su pronóstico se ajusta solo.
        </p>
      </div>
    );
  }

  const conCorridas = d.por_departamento.filter((x) => x.corridas > 0);
  const serie = filtro === 'todos' ? d.serie : d.serie.filter((p) => p.id === filtro);
  const ESCALA = 40; // ±40 %: lo de más se corta en el borde
  const zonaAlto = (d.zona_buena_pct / ESCALA) * 50;
  const u = d.ultima;
  const posicion = (v: number) => (u ? Math.min(100, Math.max(0, ((v - u.minimo) / (u.maximo - u.minimo || 1)) * 100)) : 0);

  return (
    <div className="space-y-5">
      <div>
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-text-muted"><ExplicacionIndicador explicacion={DESPUES.titulo}>Después · ¿qué tan bien pronosticamos?</ExplicacionIndicador></h4>
        <p className="text-xs text-text-muted mt-1">Cada corrida guarda el pronóstico que se mostró antes de lanzarla; al cerrar se compara con lo que gastó. La meta: que la brecha se achique.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {([
          ['corridas_medidas', 'Corridas medidas', String(r.corridas_medidas), `en ${r.departamentos_con_corridas} de ${r.departamentos} departamentos`],
          ['dentro_del_rango', 'Dentro del rango', pct(r.dentro_del_rango.pct), `${r.dentro_del_rango.n} de ${r.dentro_del_rango.total} entre el mínimo y el máximo`],
          ['brecha_tipica', 'Brecha típica', pct(r.brecha_tipica_pct), 'mediana del error contra el típico'],
        ] as const).map(([k, t, v, s]) => (
          <div key={k} className="p-4 rounded-xl border border-border bg-surface shadow-xs">
            <span className="text-[10px] uppercase tracking-wider text-text-muted block"><ExplicacionIndicador explicacion={DESPUES[k]}>{t}</ExplicacionIndicador></span>
            <span className="font-mono font-bold text-xl text-text block">{v}</span>
            <span className="text-[11px] text-text-muted block">{s}</span>
          </div>
        ))}
        <div className="p-4 rounded-xl border border-border bg-surface shadow-xs">
          <span className="text-[10px] uppercase tracking-wider text-text-muted block"><ExplicacionIndicador explicacion={DESPUES.tendencia}>Tendencia</ExplicacionIndicador></span>
          <span className="font-mono font-bold text-xl block"><TendenciaTexto t={r.tendencia} /></span>
          <span className="text-[11px] text-text-muted block">primeras corridas frente a las últimas</span>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-border bg-surface shadow-xs space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-text block"><ExplicacionIndicador explicacion={DESPUES.grafico}>La brecha, corrida por corrida</ExplicacionIndicador></span>
            <span className="text-[11px] text-text-muted">Arriba: gastó más de lo pronosticado. Abajo: menos. La franja es la zona buena (±{d.zona_buena_pct} %).</span>
          </div>
          <div role="radiogroup" aria-label="Departamento" className="flex flex-wrap rounded-lg border border-border text-xs">
            {[{ id: 'todos', nombre: 'Todos' }, ...conCorridas].map((x, i, arr) => (
              <button key={x.id} role="radio" aria-checked={filtro === x.id} onClick={() => setFiltro(x.id)}
                className={cn('px-3 py-1.5 cursor-pointer transition', i === 0 && 'rounded-l-lg', i === arr.length - 1 && 'rounded-r-lg',
                  filtro === x.id ? 'bg-text text-surface font-semibold' : 'bg-surface text-text-muted hover:bg-surface-2')}>
                {x.nombre}
              </button>
            ))}
          </div>
        </div>
        <div className="relative h-56" role="img" aria-label={`Brecha de ${serie.length} corridas`}>
          <div className="absolute inset-x-0 bg-emerald-50 dark:bg-emerald-950/30 border-y border-dashed border-emerald-300 dark:border-emerald-800"
            style={{ top: `${50 - zonaAlto}%`, height: `${zonaAlto * 2}%` }} />
          <div className="absolute inset-x-0 top-1/2 border-t border-text-faint" />
          <div className="absolute inset-0 flex gap-1.5 px-1">
            {serie.map((p) => {
              const alto = (Math.min(Math.abs(p.desvio_pct), ESCALA) / ESCALA) * 50;
              return (
                <div key={p.orden} className="relative flex-1 min-w-0" title={`${p.nombre} · ${pct(p.desvio_pct, true)}`}>
                  <div className={cn('absolute left-1/2 -translate-x-1/2 w-full max-w-7', p.en_zona_buena ? 'bg-emerald-800 dark:bg-emerald-500' : 'bg-orange-400',
                    p.desvio_pct >= 0 ? 'rounded-t' : 'rounded-b')}
                    style={p.desvio_pct >= 0 ? { bottom: '50%', height: `${alto}%` } : { top: '50%', height: `${alto}%` }} />
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-[11px] text-text-muted">
          <span>Corrida más vieja</span>
          <span className="flex gap-3">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-800 dark:bg-emerald-500" />Dentro de la zona buena</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-orange-400" />Fuera de la zona</span>
          </span>
          <span>Más reciente</span>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-surface-2 text-text-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={DESPUES.departamento}>Departamento</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold text-right"><ExplicacionIndicador explicacion={DESPUES.corridas}>Corridas</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold text-right"><ExplicacionIndicador explicacion={DESPUES.pronostico}>Pronóstico típico</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold text-right"><ExplicacionIndicador explicacion={DESPUES.real}>Real (mediana)</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold text-right"><ExplicacionIndicador explicacion={DESPUES.brecha}>Brecha</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={DESPUES.rango}>Dentro del rango</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={DESPUES.tendencia_col}>Tendencia</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={DESPUES.ajuste}>Ajuste del pronóstico</ExplicacionIndicador></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {d.por_departamento.map((x) => (
                <tr key={x.id} className={cn('hover:bg-surface-2/60 transition', !x.corridas && 'text-text-faint')}>
                  <td className="px-4 py-3 font-medium">{x.nombre}</td>
                  <td className="px-4 py-3 font-mono text-right">{x.corridas}</td>
                  <td className="px-4 py-3 font-mono text-right">{n(x.pronostico_tipico_mediana)}</td>
                  <td className="px-4 py-3 font-mono text-right">{n(x.real_mediana)}</td>
                  <td className={cn('px-4 py-3 font-mono text-right font-bold', x.brecha_pct != null && Math.abs(x.brecha_pct) > d.zona_buena_pct && 'text-orange-700 dark:text-orange-400')}>
                    {pct(x.brecha_pct, true)}
                  </td>
                  <td className="px-4 py-3 font-mono">{x.dentro_del_rango ? `${x.dentro_del_rango.n} de ${x.dentro_del_rango.total}` : '—'}</td>
                  <td className="px-4 py-3">{x.corridas ? <TendenciaTexto t={x.tendencia} /> : 'Sin corridas'}</td>
                  <td className="px-4 py-3" title={x.ajuste.motivo}>
                    {x.ajuste.activo
                      ? <span className="font-semibold text-text">×{x.ajuste.factor.toLocaleString('es-CO', { minimumFractionDigits: 2 })} aplicado</span>
                      : x.corridas
                        ? <span className="font-semibold text-orange-700 dark:text-orange-400">Faltan {x.ajuste.faltan} corrida{x.ajuste.faltan === 1 ? '' : 's'}</span>
                        : 'Usa la prueba de humo'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {u && (
        <div className="p-4 rounded-xl border border-border bg-surface shadow-xs space-y-3">
          <div>
            <span className="text-xs font-semibold text-text block"><ExplicacionIndicador explicacion={DESPUES.de_cerca}>Una corrida de cerca</ExplicacionIndicador></span>
            <span className="text-[11px] text-text-muted">{u.nombre} · encargo {TAMANO[u.tamano] ?? u.tamano} · {u.inicio?.slice(0, 10)} · lo que se mostró antes de correr y dónde cayó</span>
          </div>
          <div className="relative h-16 mx-2">
            <div className="absolute inset-x-0 top-6 h-3 rounded-full bg-gradient-to-r from-emerald-200 via-orange-200 to-rose-300 dark:from-emerald-900 dark:via-orange-900 dark:to-rose-900" />
            <div className="absolute top-5 h-5 border-l-2 border-text" style={{ left: `${posicion(u.tipico)}%` }} />
            <span className="absolute top-0 -translate-x-1/2 text-[11px] font-bold text-text whitespace-nowrap" style={{ left: `${posicion(u.real)}%` }}>▼ real {n(u.real)}</span>
            <span className="absolute left-0 top-10 font-mono text-[11px] text-text-muted">mín {n(u.minimo)}</span>
            <span className="absolute right-0 top-10 font-mono text-[11px] text-text-muted">máx {n(u.maximo)}</span>
          </div>
          <p className="text-xs text-text-muted">
            Brecha <strong className="text-text">{pct(u.desvio_pct, true)}</strong> contra el típico ({n(u.tipico)}) ·{' '}
            <strong className="text-text">{u.dentro_del_rango ? 'dentro del rango' : 'fuera del rango'}</strong>.
          </p>
        </div>
      )}

      <p className="text-[11px] text-text-muted">
        Con {d.minimo_corridas_ajuste} corridas o más de un departamento, su mínimo y su típico se corrigen solos: mediana de real ÷ pronóstico en las últimas {d.minimo_corridas_ajuste}, entre ×0,5 y ×2. El máximo no se toca: sale de los topes.
      </p>
    </div>
  );
};
