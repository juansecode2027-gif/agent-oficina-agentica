// «Tú vs el juez» (A118, contrato §19 · rag-juez-detalle.json). Dibujo de Claude por excepción de zona; Gemini lo pule.
// Se abre solo cuando Juanse terminó la hoja a ciegas: antes, el archivo real no existe y el botón está bloqueado.
// Maqueta aprobada: https://claude.ai/artifact/UiKzrEaHCAwD1Fo1mY3qvR
// Todo texto se pinta como texto, nunca como HTML. Nada se guarda en el navegador.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { EmptyState } from '../components/common/EmptyState';
import { cargarDetalleJuez, DetalleJuez, ItemJuez, Respaldo, useModoAnalisisStore } from '../lib/modoAnalisis';
import { cn } from '../lib/utils';

type Filtro = 'desacuerdos' | 'trampas' | 'todas';

const num = (x: number | null | undefined, dec = 2) => (x == null ? '—' : x.toFixed(dec).replace('.', ','));
const VER = { bien: 'Bien', mal: 'Mal' } as const;
const RESPALDO: Record<Respaldo, { simbolo: string; texto: string; chip: string; barra: string }> = {
  si: { simbolo: '✓', texto: 'Con respaldo', chip: 'bg-state-ok/15 text-state-ok', barra: 'bg-state-ok' },
  parcial: { simbolo: '◐', texto: 'Parcial', chip: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300', barra: 'bg-yellow-500' },
  no: { simbolo: '✗', texto: 'Sin respaldo', chip: 'bg-state-error/15 text-state-error', barra: 'bg-state-error' },
};
const colorVer = (v: string | null) => (v === 'bien' ? 'text-state-ok' : v === 'mal' ? 'text-state-error' : 'text-text-muted');

const Icono: React.FC<{ coinciden: boolean | null }> = ({ coinciden }) =>
  coinciden == null ? (
    <span className="text-text-faint">—</span>
  ) : coinciden ? (
    <span className="inline-grid place-items-center w-6 h-6 rounded-full bg-state-ok/15 text-state-ok text-xs font-bold" aria-label="coinciden">=</span>
  ) : (
    <span className="inline-grid place-items-center w-6 h-6 rounded-full bg-state-alerta/15 text-state-alerta text-xs font-bold" aria-label="no coinciden">≠</span>
  );

const Seccion: React.FC<{ n: number; titulo: string; der?: React.ReactNode; children: React.ReactNode }> = ({ n, titulo, der, children }) => (
  <section className="px-6 md:px-8 py-5 border-b border-border/60 last:border-b-0" aria-label={titulo}>
    <div className="flex items-center gap-2.5 mb-3.5">
      <span className="grid place-items-center w-6 h-6 rounded-md bg-surface-2 font-mono text-[11px] font-bold text-text-muted">{n}</span>
      <h3 className="text-[13px] font-semibold">{titulo}</h3>
      {der && <span className="ml-auto text-xs text-text-muted">{der}</span>}
    </div>
    {children}
  </section>
);

const Detalle: React.FC<{ x: ItemJuez }> = ({ x }) => {
  const afs = x.juez.afirmaciones;
  const conRespaldo = afs ? afs.filter((a) => a.respaldo === 'si').length : 0;
  let n = 0;
  return (
    <div key={x.anon}>
      <header className="px-6 md:px-8 pt-6 pb-5 border-b border-border">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-text-muted">
          <span className="font-mono">{x.anon}</span>
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 font-semibold',
              x.coinciden ? 'bg-state-ok/15 text-state-ok' : 'bg-state-alerta/15 text-state-alerta'
            )}
          >
            {x.coinciden ? '= Coinciden' : '≠ Desacuerdo'}
          </span>
          <span>{x.trampa ? `• mala a propósito · ${x.trampa.tipo}` : 'respuesta real'}</span>
        </div>
        <h2 className="mt-2.5 text-xl md:text-[22px] font-semibold leading-snug tracking-tight">{x.pregunta}</h2>
      </header>

      <Seccion n={++n} titulo="Veredicto: tú frente al juez" der="lo único que haces tú">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed border-separate border-spacing-0 text-sm min-w-[520px]">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-text-faint text-left">
                <th scope="col" className="w-32 pb-2 font-semibold">Criterio</th>
                <th scope="col" className="px-3.5 pb-2 font-semibold">Tú</th>
                <th scope="col" className="px-3.5 pb-2 font-semibold">Juez</th>
                <th scope="col" className="w-24 pb-2 text-center font-semibold">¿Coinciden?</th>
              </tr>
            </thead>
            <tbody className="[&_td]:border-t [&_td]:border-border/60 [&_td]:align-top">
              <tr>
                <td className="py-3 text-xs font-medium text-text-muted">Nota</td>
                <td className="px-3.5 py-3 bg-surface-2/60"><span className={cn('text-xl font-semibold', colorVer(x.tu.veredicto))}>{VER[x.tu.veredicto]}</span></td>
                <td className="px-3.5 py-3 bg-surface-2/60 border-l-2 border-l-surface">
                  <span className={cn('text-xl font-semibold', colorVer(x.juez.veredicto))}>{x.juez.veredicto ? VER[x.juez.veredicto] : 'Sin nota'}</span>
                </td>
                <td className="py-3 text-center"><Icono coinciden={x.coinciden} /></td>
              </tr>
              <tr>
                <td className="py-3 text-xs font-medium text-text-muted">Por qué</td>
                <td className="px-3.5 py-3 bg-surface-2/60 break-words">
                  {x.tu.nota || <span className="italic text-text-faint">Sin nota. Escribe «Nota: …» en la hoja.</span>}
                </td>
                <td className="px-3.5 py-3 bg-surface-2/60 border-l-2 border-l-surface break-words">
                  {x.juez.explicacion || <span className="italic text-text-faint">Sin explicación.</span>}
                </td>
                <td className="py-3 text-center"><Icono coinciden={null} /></td>
              </tr>
              {x.trampa && (
                <tr>
                  <td className="py-3 text-xs font-medium text-text-muted">¿Detectó la trampa?</td>
                  <td className="px-3.5 py-3 bg-surface-2/60">{x.tu.veredicto === 'mal' ? 'Sí' : 'No'}</td>
                  <td className="px-3.5 py-3 bg-surface-2/60 border-l-2 border-l-surface">{x.juez.veredicto === 'mal' ? 'Sí' : 'No'}</td>
                  <td className="py-3 text-center"><Icono coinciden={x.coinciden} /></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Seccion>

      <Seccion
        n={++n}
        titulo="Lo que revisó el juez: la respuesta, frase por frase"
        der={afs ? <><strong className="text-text">{conRespaldo} de {afs.length}</strong> con respaldo</> : undefined}
      >
        <p className="-mt-1.5 mb-3.5 text-[13px] text-text-muted">
          Solo del juez: partió la respuesta del RAG en frases y buscó cada una en los fragmentos que trajo el buscador. Tú no haces
          esta parte; aquí ves <strong className="text-text">en qué frase se basó</strong> para poner su nota.
        </p>
        {afs && afs.length > 0 ? (
          <>
            <div className="flex gap-1 h-1.5 mb-3.5" aria-hidden="true">
              {afs.map((a, i) => (
                <i key={i} className={cn('flex-1 rounded-full', RESPALDO[a.respaldo].barra)} />
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[520px]">
                <thead>
                  <tr className="text-[11px] font-semibold uppercase tracking-wider text-text-faint text-left">
                    <th scope="col" className="w-9 px-2.5 pb-2 font-semibold">#</th>
                    <th scope="col" className="px-2.5 pb-2 font-semibold">Afirmación</th>
                    <th scope="col" className="w-36 px-2.5 pb-2 font-semibold">Respaldo</th>
                    <th scope="col" className="w-24 px-2.5 pb-2 text-right font-semibold">Fragmento</th>
                  </tr>
                </thead>
                <tbody>
                  {afs.map((a, i) => (
                    <tr key={i} className={cn('border-t border-border/60 align-top', a.respaldo === 'no' && 'bg-state-error/[0.07]')}>
                      <td className="px-2.5 py-2.5 font-mono text-xs font-semibold text-text-faint">{i + 1}</td>
                      <td className="px-2.5 py-2.5 break-words">{a.texto}</td>
                      <td className="px-2.5 py-2.5">
                        <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', RESPALDO[a.respaldo].chip)}>
                          {RESPALDO[a.respaldo].simbolo} {RESPALDO[a.respaldo].texto}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono text-xs text-text-muted">
                        {a.fragmentos.length ? `[${a.fragmentos.join('·')}]` : 'ninguno'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="rounded-lg border border-dashed border-border px-3 py-2 text-xs text-text-muted">
            El análisis frase por frase de esta respuesta no se guardó en esta calibración: solo la nota y la explicación del juez.
            Las calibraciones nuevas ya lo guardan.
          </p>
        )}
        {x.respuesta && (
          <details className="mt-3.5 text-[13px]">
            <summary className="cursor-pointer text-xs text-text-muted hover:text-text">Ver la respuesta completa</summary>
            <p className="mt-2 whitespace-pre-wrap break-words border-l-2 border-border pl-3 text-text-muted">{x.respuesta}</p>
          </details>
        )}
      </Seccion>

      {x.trampa && (
        <Seccion n={++n} titulo="Qué era en realidad">
          <div className="flex gap-3 rounded-xl bg-state-alerta/10 px-4 py-3.5 text-sm">
            <span className="font-bold text-state-alerta" aria-hidden="true">!</span>
            <div className="space-y-1.5 min-w-0">
              <p>
                Mala a propósito, tipo <strong className="text-state-alerta">{x.trampa.tipo}</strong>: {x.trampa.explicacion}.{' '}
                {x.juez.veredicto === 'mal' ? 'El juez la detectó.' : <strong>El juez no la detectó.</strong>}{' '}
                {x.tu.veredicto === 'mal' ? 'Tú la detectaste.' : 'Tú no la detectaste.'}
              </p>
              {x.trampa.antes && x.trampa.despues && (
                <p className="text-[13px] text-text-muted break-words">
                  Antes: «{x.trampa.antes}» → Después: «{x.trampa.despues}»
                </p>
              )}
              {x.trampa.agregado && <p className="text-[13px] text-text-muted break-words">Frase agregada: «{x.trampa.agregado}»</p>}
            </div>
          </div>
        </Seccion>
      )}

      <Seccion n={++n} titulo="Cifras del juez para esta respuesta">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {[
            { v: num(x.juez.fidelidad), e: 'Fidelidad · cuánto de lo que dice tiene respaldo', pct: x.juez.fidelidad },
            {
              v: x.juez.relevancia_1a5 == null ? '—' : `${x.juez.relevancia_1a5} / 5`,
              e: 'Relevancia · si contesta lo que se preguntó',
              pct: x.juez.relevancia_1a5 == null ? null : x.juez.relevancia_1a5 / 5,
            },
          ].map((m) => (
            <div key={m.e} className="rounded-xl border border-border px-3.5 py-3">
              <div className="font-mono text-xl font-semibold tabular-nums">{m.v}</div>
              <div className="text-xs text-text-muted">{m.e}</div>
              <div className="mt-2 h-1.5 rounded-full bg-surface-2 overflow-hidden" aria-hidden="true">
                <div className="h-full bg-text/70" style={{ width: `${Math.round((m.pct ?? 0) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Seccion>
    </div>
  );
};

export const TuVsJuezPage: React.FC = () => {
  const { modo, toggleModo, navigateTo } = useDashboardStore();
  const [datos, setDatos] = useState<DetalleJuez | null>(null);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState<Filtro>('desacuerdos');
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    cargarDetalleJuez().then((d) => {
      if (!vivo) return;
      setDatos(d);
      setCargando(false);
      const primero = d?.items.find((x) => !x.coinciden) ?? d?.items[0];
      if (primero) setSel(primero.anon);
      if (d && !d.items.some((x) => !x.coinciden)) setFiltro('todas');
    });
    return () => {
      vivo = false;
    };
  }, []);

  const items = useMemo(() => datos?.items ?? [], [datos]);
  const visibles = useMemo(
    () => items.filter((x) => filtro === 'todas' || (filtro === 'desacuerdos' ? !x.coinciden : !!x.trampa)),
    [items, filtro]
  );
  const actual = items.find((x) => x.anon === sel) ?? visibles[0];
  const pos = actual ? visibles.findIndex((x) => x.anon === actual.anon) : -1;

  const mover = useCallback(
    (d: number) => {
      if (!visibles.length) return;
      const i = pos < 0 ? 0 : (pos + d + visibles.length) % visibles.length;
      setSel(visibles[i].anon);
      document.getElementById(`tvj-${visibles[i].anon}`)?.scrollIntoView({ block: 'nearest' });
    },
    [visibles, pos]
  );

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        mover(1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        mover(-1);
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [mover]);

  const cambiarFiltro = (f: Filtro) => {
    setFiltro(f);
    const v = items.filter((x) => f === 'todas' || (f === 'desacuerdos' ? !x.coinciden : !!x.trampa));
    if (v.length && !v.some((x) => x.anon === sel)) setSel(v[0].anon);
  };

  const volver = () => {
    useModoAnalisisStore.getState().elegir('juez');
    navigateTo('rag-analisis');
  };

  const oscuro = modo === 'oscuro';
  const BotonModo = (
    <button
      type="button"
      onClick={toggleModo}
      aria-label={oscuro ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted hover:text-text cursor-pointer"
    >
      {oscuro ? <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
      {oscuro ? 'Día' : 'Noche'}
    </button>
  );

  const Cabecera = (
    <div className="flex items-center justify-between gap-3 text-[13px]">
      <button type="button" onClick={volver} className="inline-flex items-center gap-1.5 text-text-muted hover:text-action cursor-pointer">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Calibrar el juez
      </button>
      <div className="flex items-center gap-2">
        {datos?.fuente === 'ejemplo' && (
          <span className="rounded-full border border-state-alerta/50 px-2.5 py-0.5 text-[11px] font-semibold text-state-alerta">Datos de ejemplo</span>
        )}
        {BotonModo}
      </div>
    </div>
  );

  if (cargando) {
    return (
      <div className="max-w-6xl mx-auto p-6 space-y-4" role="status" aria-label="Cargando Tú vs el juez">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-surface-2 animate-pulse motion-reduce:animate-none" />
        ))}
      </div>
    );
  }

  if (!datos || !actual) {
    return (
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {Cabecera}
        <EmptyState
          titulo="Todavía no se puede comparar"
          mensaje="Termina de calificar la hoja a ciegas: al terminar, el informe deja aquí tu nota frente a la del juez."
        />
      </div>
    );
  }

  const r = datos.resumen;
  const pct = r.porcentaje == null ? null : Math.round(r.porcentaje);
  const desacuerdos = items.filter((x) => !x.coinciden).length;
  const trampas = items.filter((x) => x.trampa).length;
  const FILTROS: { id: Filtro; t: string; n: number }[] = [
    { id: 'desacuerdos', t: 'Desacuerdos', n: desacuerdos },
    { id: 'trampas', t: 'Trampas', n: trampas },
    { id: 'todas', t: 'Todas', n: items.length },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-6">
      {Cabecera}

      {/* Resumen */}
      <section aria-label="Resumen de la calibración" className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-end gap-5">
          <div className="text-6xl md:text-7xl font-light tracking-tighter leading-[.85] tabular-nums">
            {pct ?? '—'}
            <span className="text-3xl text-text-faint ml-0.5">%</span>
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">{r.supera ? 'El juez piensa como tú' : 'El juez no llega a la meta'}</h1>
            <p className="text-sm text-text-muted">
              Coincidieron en {r.coinciden} de {r.calificadas} respuestas · la meta es {Math.round(r.meta)} %
            </p>
            <span
              className={cn(
                'mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                r.supera ? 'bg-state-ok/15 text-state-ok' : 'bg-state-alerta/15 text-state-alerta'
              )}
            >
              {r.supera ? '✓ Sus cifras de fidelidad y alucinación sirven' : '⚠ Revisa los desacuerdos antes de usar sus cifras'}
            </span>
          </div>
        </div>
        <dl className="flex rounded-xl border border-border bg-surface divide-x divide-border">
          {[
            { v: String(desacuerdos), e: 'desacuerdos' },
            { v: `${r.malas.juez} / ${r.malas.total}`, e: 'trampas del juez' },
            { v: `${r.malas.tu} / ${r.malas.total}`, e: 'trampas tuyas' },
            { v: num(r.kappa), e: 'kappa' },
          ].map((s) => (
            <div key={s.e} className="px-4 py-2.5">
              <dd className="font-mono text-lg font-semibold tabular-nums">{s.v}</dd>
              <dt className="text-[11px] text-text-faint">{s.e}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Pista de las respuestas */}
      <div>
        <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }} role="list" aria-label="Todas las respuestas">
          {items.map((x) => (
            <button
              key={x.anon}
              type="button"
              role="listitem"
              onClick={() => {
                if (!visibles.some((v) => v.anon === x.anon)) setFiltro('todas');
                setSel(x.anon);
              }}
              title={`${x.anon} · ${x.pregunta}`}
              aria-label={`${x.anon}: ${x.pregunta}. Tú ${x.tu.veredicto}, juez ${x.juez.veredicto ?? 'sin nota'}${x.trampa ? ', mala a propósito' : ''}`}
              aria-current={x.anon === actual.anon}
              className={cn(
                'relative h-7 rounded cursor-pointer transition-transform hover:scale-y-110 motion-reduce:transition-none',
                x.coinciden ? 'bg-state-ok/25' : 'bg-state-alerta',
                x.anon === actual.anon && 'ring-2 ring-text ring-offset-2 ring-offset-bg'
              )}
            >
              {x.trampa && <span className="absolute left-1/2 -bottom-2 -ml-0.5 w-1 h-1 rounded-full bg-text-faint" aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-faint">
          <span><i className="inline-block w-3 h-2 rounded-sm bg-state-ok/25 mr-1.5" />coinciden</span>
          <span><i className="inline-block w-3 h-2 rounded-sm bg-state-alerta mr-1.5" />desacuerdo</span>
          <span>• mala a propósito</span>
          <span className="ml-auto">↑ ↓ para recorrer</span>
        </div>
      </div>

      {/* Lista y detalle */}
      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)] items-start">
        <nav aria-label="Respuestas" className="rounded-xl border border-border bg-surface overflow-hidden lg:sticky lg:top-4">
          <div role="group" aria-label="Filtro" className="m-3 flex gap-0.5 rounded-lg bg-surface-2 p-0.5">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filtro === f.id}
                onClick={() => cambiarFiltro(f.id)}
                className={cn(
                  'flex-1 rounded-md px-1 py-1.5 text-xs cursor-pointer',
                  filtro === f.id ? 'bg-surface font-semibold text-text shadow-sm' : 'text-text-muted hover:text-text'
                )}
              >
                {f.t} <span className="text-text-faint">{f.n}</span>
              </button>
            ))}
          </div>
          <ul className="max-h-[560px] overflow-auto px-1.5 pb-2">
            {visibles.length === 0 && <li className="px-3 py-4 text-xs text-text-muted">Ninguna en este filtro.</li>}
            {visibles.map((x) => (
              <li key={x.anon}>
                <button
                  id={`tvj-${x.anon}`}
                  type="button"
                  onClick={() => setSel(x.anon)}
                  aria-current={x.anon === actual.anon}
                  className={cn(
                    'grid w-full grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-lg px-2.5 py-2 text-left cursor-pointer',
                    x.anon === actual.anon ? 'bg-action/10' : 'hover:bg-surface-2'
                  )}
                >
                  <span className="font-mono text-[11px] text-text-faint">{x.anon}</span>
                  <span className="text-[13px] leading-snug line-clamp-2">{x.pregunta}</span>
                  <span className="flex items-center gap-1" aria-label={`tú ${x.tu.veredicto}, juez ${x.juez.veredicto ?? 'sin nota'}`}>
                    <i className={cn('w-2 h-2 rounded-full', x.tu.veredicto === 'bien' ? 'bg-state-ok' : 'bg-state-error')} />
                    <span className={cn('w-2.5 text-center text-[11px]', x.coinciden ? 'text-text-faint' : 'font-bold text-state-alerta')}>
                      {x.coinciden ? '=' : '≠'}
                    </span>
                    <i className={cn('w-2 h-2 rounded-full', x.juez.veredicto === 'bien' ? 'bg-state-ok' : x.juez.veredicto === 'mal' ? 'bg-state-error' : 'bg-text-faint')} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <article className="rounded-xl border border-border bg-surface flex flex-col min-h-[560px]" aria-live="polite">
          <div className="flex-1">
            <Detalle x={actual} />
          </div>
          <div className="flex items-center justify-between border-t border-border/60 px-4 py-3 text-xs text-text-muted">
            <button type="button" onClick={() => mover(-1)} className="rounded-lg border border-border px-3 py-1.5 hover:text-text cursor-pointer">
              ← Anterior
            </button>
            <span>{pos >= 0 ? `${pos + 1} de ${visibles.length}` : `fuera del filtro`}</span>
            <button type="button" onClick={() => mover(1)} className="rounded-lg border border-border px-3 py-1.5 hover:text-text cursor-pointer">
              Siguiente →
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
