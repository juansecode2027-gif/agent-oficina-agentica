// Modo análisis del RAG (A118, contrato §19). Dibujo de Claude por excepción de zona; Gemini lo pule con el branding.
// Cruza RAG Observability (panel derecho) con el Dashboard 21 en cinco combinaciones, todas con la misma plantilla:
// A · Qué decides · B · Cifras · C · Qué pasó · D · Decisión. Los datos los escribe 3-claude/rag/informe_analisis.py.
// Todo texto se pinta como texto, nunca como HTML. Los botones de decisión no escriben nada: decide Juanse.
import React, { useEffect, useState } from 'react';
import { ArrowLeft, Columns2, Lock, Scale } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { useChatRagStore } from '../components/chat-rag/chatRagStore';
import { EmptyState } from '../components/common/EmptyState';
import {
  cargarInforme,
  CombinacionAnalisis,
  ESTADO_ANALISIS,
  InformeAnalisis,
  RUTA_INFORME_MD,
  useModoAnalisisStore,
} from '../lib/modoAnalisis';
import { cn } from '../lib/utils';

const Etiqueta: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted pt-1">{children}</div>
);

const Fila: React.FC<{ etiqueta: string; ultima?: boolean; children: React.ReactNode }> = ({ etiqueta, ultima, children }) => (
  <section className={cn('grid gap-2 md:grid-cols-[140px_minmax(0,1fr)] md:gap-6 py-5', !ultima && 'border-b border-border/60')}>
    <Etiqueta>{etiqueta}</Etiqueta>
    <div className="min-w-0">{children}</div>
  </section>
);

const Punto: React.FC<{ c: CombinacionAnalisis }> = ({ c }) => (
  <span className={cn('inline-block w-2 h-2 rounded-full shrink-0', ESTADO_ANALISIS[c.estado].punto)} aria-hidden="true" />
);

const Pestanas: React.FC<{ combos: CombinacionAnalisis[] }> = ({ combos }) => {
  const { combinacion, elegir } = useModoAnalisisStore();
  return (
    <div role="tablist" aria-label="Combinaciones del análisis" className="flex flex-wrap border-b border-border">
      {combos.map((c) => {
        const sel = c.id === combinacion;
        return (
          <div key={c.id} className="relative group">
            <button
              type="button"
              role="tab"
              aria-selected={sel}
              aria-describedby={`tip-analisis-${c.id}`}
              onClick={() => elegir(c.id)}
              className={cn(
                'flex items-center gap-2 min-h-[52px] px-3 py-1 text-left border-b-2 -mb-px cursor-pointer transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action',
                sel ? 'border-action text-text font-semibold' : 'border-transparent text-text-muted hover:text-text'
              )}
            >
              <span className="font-mono text-[11px] text-text-faint">{c.n}</span>
              <span className="flex flex-col leading-tight">
                <span className="text-[13px]">{c.corto}</span>
                <span className="font-mono text-[10px] font-medium text-text-muted">({c.tecnico})</span>
              </span>
              <Punto c={c} />
            </button>
            <div
              id={`tip-analisis-${c.id}`}
              role="tooltip"
              className="hidden group-hover:block group-focus-within:block absolute left-1 top-[54px] z-30 w-80 rounded-xl bg-zinc-900 text-zinc-200 p-3 text-xs leading-relaxed shadow-xl"
            >
              <strong className="block text-white text-[13px]">{c.titulo}</strong>
              <span className="block font-mono text-[11px] text-zinc-400 mb-1.5">{c.tecnico}</span>
              <span className="block"><strong className="text-orange-300">Qué decides:</strong> {c.pregunta}</span>
              <span className="block mt-1"><strong className="text-orange-300">Qué se compara:</strong> {c.compara}</span>
              <span className="block mt-1"><strong className="text-orange-300">Por qué se compara:</strong> {c.porque_compara}</span>
              <span className="block mt-1"><strong className="text-orange-300">Por qué las dos pantallas:</strong> {c.porque_dos}</span>
              <span className="block mt-1.5 text-zinc-400">Punto: {ESTADO_ANALISIS[c.estado].texto}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Tabla: React.FC<{ c: CombinacionAnalisis }> = ({ c }) =>
  c.tabla.filas.length === 0 ? (
    <p className="text-xs text-text-muted rounded-lg border border-dashed border-border px-3 py-2">Sin datos todavía.</p>
  ) : (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[440px] text-[13px] border-collapse">
        <thead>
          <tr className="bg-surface-2/60 text-left text-[11px] uppercase tracking-wider text-text-muted">
            {c.tabla.columnas.map((col) => (
              <th key={col} className="px-3 py-2 font-semibold">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {c.tabla.filas.map((f, i) => (
            <tr key={i} className="border-t border-border/60">
              {f.map((v, j) => (
                <td key={j} className={cn('px-3 py-2.5 align-top', j === 0 ? 'font-mono text-text-muted whitespace-nowrap' : 'text-text')}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

// «Revelar notas del juez»: bloqueado hasta que Juanse termine la hoja a ciegas. El bloqueo de verdad está en el
// servidor: mientras falte calificar, el informe no escribe rag-juez-detalle.json, así que no hay nada que espiar.
const RevelarJuez: React.FC<{ c: CombinacionAnalisis }> = ({ c }) => {
  const [aviso, setAviso] = useState('');
  const disponible = !!c.detalle?.disponible;
  const faltan = c.detalle?.faltan;
  const abrir = () => {
    if (disponible) {
      useDashboardStore.getState().navigateTo('rag-juez-detalle');
      return;
    }
    setAviso(
      faltan
        ? `Primero califica tus respuestas: te faltan ${faltan}. Al terminar se revelan las notas del juez.`
        : 'Primero termina de calificar la hoja a ciegas. Al terminar se revelan las notas del juez.'
    );
  };
  return (
    <div className="mt-4">
      {/* Naranja DevMinus en los dos estados, para que no pase desapercibido. Bloqueado: un aro que late
          (se apaga con «reducir movimiento»); el candado y el texto dicen que aún no se abre. */}
      <span className="relative inline-flex">
        {!disponible && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-lg bg-action/40 animate-ping motion-reduce:animate-none pointer-events-none"
          />
        )}
        <button
          type="button"
          onClick={abrir}
          aria-disabled={!disponible}
          className={cn(
            'relative inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg text-sm font-bold cursor-pointer',
            'bg-action text-white shadow-lg shadow-action/30 ring-2 ring-action/40 ring-offset-2 ring-offset-bg',
            'hover:brightness-110 focus-visible:outline-none focus-visible:ring-4'
          )}
        >
          {disponible ? <Scale className="w-4 h-4" aria-hidden="true" /> : <Lock className="w-4 h-4" aria-hidden="true" />}
          {disponible ? 'Ver «Tú vs el juez»' : 'Revelar notas del juez'}
        </button>
      </span>
      {aviso && !disponible && (
        <p role="status" className="mt-2 text-xs text-state-alerta">
          {aviso}
        </p>
      )}
    </div>
  );
};

const Visual: React.FC<{ c: CombinacionAnalisis }> = ({ c }) => (
  <div className="px-1">
    <Fila etiqueta="A · Qué decides">
      <h2 className="text-xl md:text-[22px] font-bold leading-snug">{c.pregunta}</h2>
      <p className="mt-2 text-[13px] text-text-muted leading-relaxed">
        <strong className="text-text">Se compara</strong> {c.compara} <strong className="text-text">Por qué:</strong> {c.porque_compara}
      </p>
      <p className="mt-2 text-xs text-text-muted">
        Miras (derecha): <strong className="text-text">{c.mira}</strong> · Actúas: <strong className="text-text">{c.actua}</strong>
      </p>
    </Fila>
    <Fila etiqueta="B · Cifras">
      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {c.cifras.map((k) => (
          <div key={k.etiqueta} className="border-l border-border pl-3">
            <dt className="text-xs text-text-muted">{k.etiqueta}</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums">{k.valor}</dd>
            {k.detalle && <dd className="text-[11px] text-text-muted">{k.detalle}</dd>}
          </div>
        ))}
      </dl>
      {c.id === 'juez' && <RevelarJuez c={c} />}
    </Fila>
    <Fila etiqueta="C · Qué pasó">
      <Tabla c={c} />
    </Fila>
    <Fila etiqueta="D · Decisión" ultima>
      <p className="text-[13px] leading-relaxed">
        <strong>Sugerencia del informe:</strong> {c.sugerencia} <span className="text-text-muted">Decides tú.</span>
      </p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Opciones (todavía no guardan nada)">
        {c.opciones.map((o, i) => (
          <button
            key={o}
            type="button"
            disabled
            title="Por ahora solo muestra las opciones: la decisión la anotas tú en DECISIONES."
            className={cn(
              'min-h-[40px] px-4 rounded-lg text-[13px] font-semibold border cursor-not-allowed opacity-55',
              i === 0 ? 'bg-action text-white border-action' : 'bg-surface text-text border-border'
            )}
          >
            {o}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-text-faint">
        Los botones todavía no guardan nada: anota la decisión en DECISIONES.
      </p>
    </Fila>
  </div>
);

const Informe: React.FC<{ datos: InformeAnalisis; activa: string }> = ({ datos, activa }) => (
  <div className="mt-5 rounded-xl border border-border overflow-hidden">
    <div className="flex flex-wrap justify-between gap-2 px-4 py-2.5 bg-surface-2/60 border-b border-border text-xs text-text-muted">
      <span className="font-mono break-all">{RUTA_INFORME_MD}</span>
      <span>Generado por <span className="font-mono">informe_analisis.py</span> · sin tokens</span>
    </div>
    <article className="p-5 space-y-2 text-[13px] leading-relaxed">
      <h2 className="text-lg font-bold">Informe de análisis del RAG · {datos.generado.slice(0, 16).replace('T', ' ')}</h2>
      <p className="text-text-muted">Cinco combinaciones. Lo marcado «sin datos» no inventa nada. Decides tú.</p>
      {datos.combinaciones.map((c) => (
        <section key={c.id} className={cn('rounded-lg px-4 py-3', c.id === activa ? 'bg-action/10' : 'bg-surface')}>
          <h3 className="font-mono text-[13px] font-bold flex items-center gap-2">
            ## {c.n} · {c.titulo} ({c.tecnico}) <Punto c={c} />
          </h3>
          <p className="mt-1"><strong>A · Qué decides:</strong> {c.pregunta}</p>
          <p><strong>Se compara:</strong> {c.compara}</p>
          <p><strong>B · Cifras:</strong> {c.cifras.map((k) => `${k.etiqueta}: ${k.valor}`).join(' · ')}</p>
          <p><strong>C · Qué pasó:</strong> {c.tabla.filas.length ? c.tabla.filas.map((f) => f.filter(Boolean).join(' — ')).join(' | ') : 'sin datos'}</p>
          <p><strong>D · Sugerencia:</strong> {c.sugerencia}</p>
        </section>
      ))}
    </article>
  </div>
);

export const ModoAnalisisPage: React.FC = () => {
  const { setActiveRoute } = useDashboardStore();
  const { combinacion, vista, setVista } = useModoAnalisisStore();
  const { abierto, abrir } = useChatRagStore();
  const [datos, setDatos] = useState<InformeAnalisis | null | undefined>(undefined);

  useEffect(() => {
    let vivo = true;
    cargarInforme().then((d) => vivo && setDatos(d));
    return () => {
      vivo = false;
    };
  }, []);

  if (datos === undefined) return <p className="p-6 text-sm text-text-muted">Cargando el informe…</p>;
  if (datos === null)
    return (
      <EmptyState
        titulo="Sin informe todavía"
        mensaje="Genera el informe con: python 3-claude/rag/informe_analisis.py (o midiendo el examen con dashboard_rag.py)."
      />
    );

  const c = datos.combinaciones.find((x) => x.id === combinacion) || datos.combinaciones[0];

  return (
    <div className="max-w-5xl space-y-1">
      <button
        type="button"
        onClick={() => setActiveRoute('inicio')}
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Volver a Inicio
      </button>

      <div className="flex flex-wrap items-end justify-between gap-3 pt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Modo análisis del RAG
            {datos.fuente === 'ejemplo' && (
              <span className="text-[11px] font-semibold rounded-full border border-state-alerta/50 text-state-alerta px-2 py-0.5">Datos de ejemplo</span>
            )}
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Informe generado el {datos.generado.slice(0, 16).replace('T', ' ')} · se rehace al medir el examen
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!abierto && (
            <button
              type="button"
              onClick={() => abrir('obs')}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg border border-action/40 text-action text-xs font-semibold hover:bg-action/10"
            >
              <Columns2 className="w-3.5 h-3.5" /> Abrir Observability al lado
            </button>
          )}
          <div role="group" aria-label="Vista" className="flex gap-0.5 p-0.5 rounded-lg bg-surface-2">
            {(['visual', 'informe'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={vista === v}
                onClick={() => setVista(v)}
                className={cn(
                  'min-h-[32px] px-3 rounded-md text-xs font-medium',
                  vista === v ? 'bg-surface text-text font-semibold shadow-sm' : 'text-text-muted hover:text-text'
                )}
              >
                {v === 'visual' ? 'Visual' : 'Informe (.md)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Pestanas combos={datos.combinaciones} />
      {vista === 'visual' ? <Visual c={c} /> : <Informe datos={datos} activa={c.id} />}
    </div>
  );
};

export default ModoAnalisisPage;
