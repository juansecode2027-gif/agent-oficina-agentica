// Panel lateral del Chat RAG: pregunta a la documentación y muestra los fragmentos con su cita.
// Buscar no llama a ningún modelo. «Redactar respuesta» (en prueba) sí, y solo al pulsarlo.
// El navegador nunca ve la clave: habla con /__rag/buscar, /__rag/redactar y /__rag/observabilidad (vite.config.ts).
// El texto de los fragmentos y de la respuesta se pinta como texto, nunca como HTML.
// Segunda pestaña «RAG Observability» (A111): ObservabilidadRag.tsx.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, Send } from 'lucide-react';
import { useChatRagStore } from './chatRagStore';
import { ErrorObs, ObservabilidadRag, Salud, pedirObs } from './ObservabilidadRag';
import { cn } from '../../lib/utils';

interface Fragmento {
  cita: string;
  texto: string;
  vigente: boolean;
  puntaje: number;
  por: string;
}

interface Respuesta {
  no_se: boolean;
  motivo: string;
  resultados: Fragmento[];
  tokens: number;
  ms: number;
  busqueda_id?: string;
}

interface Mensaje {
  id: number;
  pregunta: string;
  respuesta?: Respuesta;
  error?: string;
}

interface Redaccion {
  respuesta: string;
  no_se: boolean;
  citas: { n: number; cita: string }[];
  revisar?: boolean;
  descartadas?: number;
  modelo?: string;
  tokens_entrada?: number;
  tokens_salida?: number;
  costo_usd?: number | null;
  ms?: number;
}

const MAXIMO = 500;

type Pestana = 'query' | 'obs';
const CLAVE_PESTANA = 'chat_rag_pestana';

// «¿Te sirvió?» debajo de una búsqueda: una sola opinión. Un 👎 abre un fallo en Improvement Loop.
const Opinion: React.FC<{ id: string; aplicar: (s: Salud) => void }> = ({ id, aplicar }) => {
  const [voto, setVoto] = useState<'si' | 'no' | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const opinar = async (v: 'si' | 'no') => {
    setEnviando(true);
    setMensaje('');
    try {
      aplicar(await pedirObs({ accion: 'opinar', id, voto: v }));
      setVoto(v);
      setMensaje(v === 'si' ? 'Gracias.' : 'Gracias. Quedó anotado como fallo para revisar.');
    } catch (e) {
      const err = e instanceof ErrorObs ? e : new ErrorObs('No se pudo guardar', 500);
      if (err.codigo === 409) setVoto(v); // ya votada: se bloquea igual
      setMensaje(
        err.codigo === 404
          ? 'El buscador ya no recuerda esta búsqueda (guarda las últimas 50): vuelve a buscar para opinar.'
          : err.message
      );
    } finally {
      setEnviando(false);
    }
  };

  const bloqueado = enviando || voto !== null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px]">
      <span className="text-text-muted">¿Te sirvió?</span>
      {(['si', 'no'] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => opinar(v)}
          disabled={bloqueado}
          aria-pressed={voto === v}
          aria-label={v === 'si' ? 'Me sirvió' : 'No me sirvió'}
          className={cn(
            'min-w-9 h-8 px-2 rounded-md border border-border cursor-pointer transition-colors disabled:cursor-default',
            voto === v ? 'bg-surface-2 border-action' : 'hover:bg-surface-2 disabled:opacity-50'
          )}
        >
          {v === 'si' ? '👍' : '👎'}
        </button>
      ))}
      {mensaje && (
        <span role="status" className="text-text-muted">
          {mensaje}
        </span>
      )}
    </div>
  );
};

async function pedir<T>(ruta: string, pregunta: string): Promise<T> {
  const r = await fetch(ruta, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pregunta, corpus: 'biblioteca-oficina' }),
  });
  // En un build estático no existe el puente: la respuesta no es JSON.
  const d = await r.json().catch(() => {
    throw new Error('El Chat RAG está disponible solo en local.');
  });
  if (!r.ok) throw new Error(d.error || `Error ${r.status}`);
  return d as T;
}

const Redactor: React.FC<{ pregunta: string }> = ({ pregunta }) => {
  const [dato, setDato] = useState<Redaccion>();
  const [error, setError] = useState('');
  const [esperando, setEsperando] = useState(false);

  const redactar = async () => {
    setEsperando(true);
    setError('');
    try {
      setDato(await pedir<Redaccion>('/__rag/redactar', pregunta));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo redactar');
    } finally {
      setEsperando(false);
    }
  };

  if (!dato) {
    return (
      <div className="space-y-1">
        <button
          type="button"
          onClick={redactar}
          disabled={esperando}
          className="w-full rounded-md bg-action text-white text-xs font-semibold py-2 cursor-pointer disabled:opacity-50 disabled:cursor-default"
        >
          {esperando ? 'Redactando…' : error ? '✍ Reintentar' : '✍ Redactar respuesta (gasta tokens)'}
        </button>
        {error && <p className="text-[11px] text-text-muted" role="alert">No se pudo redactar: {error}</p>}
      </div>
    );
  }

  return (
    <div className="rounded-lg border-2 border-action bg-surface p-3 space-y-2">
      <p className="text-xs font-semibold">{dato.no_se ? 'No sé' : 'Respuesta redactada'}</p>
      <p className="text-sm text-text whitespace-pre-wrap break-words">{dato.respuesta}</p>
      {dato.citas.map((c) => (
        <div key={c.n} className="font-mono text-[11px] text-action break-all">[{c.n}] {c.cita}</div>
      ))}
      {dato.revisar && <p className="text-[11px] font-semibold">⚠ No citó ningún fragmento válido: no confíes en esta respuesta.</p>}
      {!!dato.descartadas && <p className="text-[11px] font-semibold">⚠ Se descartaron {dato.descartadas} citas que no existían.</p>}
      <p className="text-[11px] text-text-muted">
        {dato.modelo
          ? `${dato.modelo} · ${dato.tokens_entrada} tokens de entrada, ${dato.tokens_salida} de salida` +
            (dato.costo_usd != null ? ` · ${dato.costo_usd.toFixed(4)} USD` : '') +
            ` · ${((dato.ms ?? 0) / 1000).toFixed(1)} s · puede equivocarse: revisa las citas`
          : 'no se llamó a Claude: 0 tokens'}
      </p>
    </div>
  );
};

const Tarjeta: React.FC<{ f: Fragmento }> = ({ f }) => {
  const [todo, setTodo] = useState(false);
  return (
    <div className="rounded-lg border border-border bg-surface p-3 space-y-1">
      <div className="font-mono text-[11px] text-action break-all">
        {f.cita}
        {!f.vigente && <span className="ml-2 font-sans font-semibold text-text-muted">REEMPLAZADA</span>}
      </div>
      <div className="text-[11px] text-text-muted">encontrado por {f.por} · puntaje {f.puntaje}</div>
      <p className={'text-xs text-text whitespace-pre-wrap break-words ' + (todo ? '' : 'line-clamp-6')}>{f.texto}</p>
      {f.texto.length > 320 && (
        <button type="button" onClick={() => setTodo(!todo)} className="text-[11px] font-semibold text-action cursor-pointer">
          {todo ? 'ver menos' : 'ver más'}
        </button>
      )}
    </div>
  );
};

const Contenido: React.FC<{ cerrar: () => void }> = ({ cerrar }) => {
  const [pestana, setPestanaEstado] = useState<Pestana>(() => {
    const pedida = useChatRagStore.getState().pestanaPedida;
    if (pedida) return pedida;
    try {
      return localStorage.getItem(CLAVE_PESTANA) === 'obs' ? 'obs' : 'query';
    } catch {
      return 'query';
    }
  });
  const [salud, setSalud] = useState<Salud | null>(null);
  const [cargandoSalud, setCargandoSalud] = useState(false);
  const [errorSalud, setErrorSalud] = useState('');
  const pestanas = useRef<Record<Pestana, HTMLButtonElement | null>>({ query: null, obs: null });
  // Si el menú pide una pestaña con el panel ya abierto, se cambia a ella
  const pestanaPedida = useChatRagStore((st) => st.pestanaPedida);
  const limpiarPedido = useChatRagStore((st) => st.limpiarPedido);

  const setPestana = (p: Pestana) => {
    setPestanaEstado(p);
    try {
      localStorage.setItem(CLAVE_PESTANA, p); // solo se recuerda la pestaña, nunca preguntas ni opiniones
    } catch {}
  };

  useEffect(() => {
    if (pestanaPedida) {
      setPestana(pestanaPedida);
      limpiarPedido();
    }
  }, [pestanaPedida]);

  const cargarSalud = useCallback(async () => {
    setCargandoSalud(true);
    setErrorSalud('');
    try {
      setSalud(await pedirObs({ accion: 'salud' }));
    } catch (e) {
      setErrorSalud(e instanceof Error ? e.message : 'No se pudo leer la observabilidad');
    } finally {
      setCargandoSalud(false);
    }
  }, []);

  // Al abrir el panel (para el contador) y cada vez que se cambia de pestaña, se pide la salud de nuevo
  useEffect(() => {
    cargarSalud();
  }, [pestana, cargarSalud]);

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState('');
  const [buscando, setBuscando] = useState(false);
  const caja = useRef<HTMLTextAreaElement>(null);
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pestana === 'query') caja.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && cerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [cerrar, pestana]);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'end' });
  }, [mensajes, buscando]);

  const preguntar = async (pregunta: string) => {
    const limpia = pregunta.trim();
    if (!limpia || buscando) return;
    const id = Date.now();
    setMensajes((m) => [...m, { id, pregunta: limpia }]);
    setTexto('');
    setBuscando(true);
    const completar = (cambio: Partial<Mensaje>) => setMensajes((m) => m.map((x) => (x.id === id ? { ...x, ...cambio } : x)));
    try {
      completar({ respuesta: await pedir<Respuesta>('/__rag/buscar', limpia) });
      if (salud) cargarSalud(); // la búsqueda nueva cambia el uso y puede sumar un «no sé» por revisar
    } catch (e) {
      completar({ error: e instanceof Error ? e.message : 'No se pudo buscar' });
    } finally {
      setBuscando(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Chat RAG"
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] flex flex-col bg-bg text-text border-l border-border shadow-2xl"
    >
      <div className="flex items-start gap-3 p-4 border-b border-border">
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold leading-tight">Chat RAG</h2>
          <p className="text-xs text-text-muted mt-0.5">Retrieval-Augmented Generation · busca en la documentación de la oficina</p>
          <p className="text-[11px] text-text-muted mt-1">Buscar es gratis; redactar gasta tokens y solo ocurre al pulsar el botón.</p>
        </div>
        <button type="button" onClick={cerrar} aria-label="Cerrar Chat RAG" className="p-2 rounded-md hover:bg-surface-2 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div role="tablist" aria-label="Secciones del Chat RAG" className="flex gap-1 px-3 pt-2 border-b border-border">
        {(
          [
            { id: 'query', label: 'Query' },
            { id: 'obs', label: 'RAG Observability' },
          ] as { id: Pestana; label: string }[]
        ).map((t, i, todas) => {
          const activa = pestana === t.id;
          const pendientes = t.id === 'obs' ? salud?.pendientes ?? 0 : 0;
          return (
            <button
              key={t.id}
              ref={(el) => {
                pestanas.current[t.id] = el;
              }}
              type="button"
              role="tab"
              id={`chat-rag-tab-${t.id}`}
              aria-selected={activa}
              aria-controls={`chat-rag-panel-${t.id}`}
              tabIndex={activa ? 0 : -1}
              onClick={() => setPestana(t.id)}
              onKeyDown={(e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                e.preventDefault();
                const sig = todas[(i + (e.key === 'ArrowRight' ? 1 : todas.length - 1)) % todas.length].id;
                setPestana(sig);
                pestanas.current[sig]?.focus();
              }}
              className={cn(
                'relative h-10 px-3 flex items-center gap-1.5 text-sm cursor-pointer transition-colors -mb-px border-b-2 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-action',
                activa ? 'border-action text-text font-semibold' : 'border-transparent text-text-muted hover:text-text'
              )}
            >
              {t.label}
              {pendientes > 0 && (
                <span
                  className="min-w-5 h-5 px-1.5 rounded-full bg-state-error text-white text-[11px] font-bold font-mono tabular-nums flex items-center justify-center"
                  aria-label={`${pendientes} pendientes`}
                >
                  {pendientes}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {pestana === 'obs' && (
        <div id="chat-rag-panel-obs" role="tabpanel" aria-labelledby="chat-rag-tab-obs" className="flex-1 overflow-y-auto p-4">
          <ObservabilidadRag salud={salud} cargando={cargandoSalud} error={errorSalud} recargar={cargarSalud} aplicar={setSalud} />
        </div>
      )}

      {pestana === 'query' && (
      <>
      <div id="chat-rag-panel-query" role="tabpanel" aria-labelledby="chat-rag-tab-query" className="flex-1 overflow-y-auto p-4 space-y-4">
        {mensajes.length === 0 && <p className="text-xs text-text-muted">Pregunta algo, por ejemplo: «¿Cuándo es obligatorio el sandbox?»</p>}
        {mensajes.map((m) => (
          <div key={m.id} className="space-y-2">
            <div className="ml-8 rounded-lg bg-surface-2 px-3 py-2 text-sm break-words">{m.pregunta}</div>
            {m.error && (
              <div className="rounded-lg border border-border bg-surface p-3 text-xs space-y-2">
                <p className="font-semibold">{m.error}</p>
                <p className="text-text-muted">
                  Si está apagado, ábrelo con <code className="font-mono">python -I 3-claude/rag/servidor.py</code>
                </p>
                <button type="button" onClick={() => preguntar(m.pregunta)} className="font-semibold text-action cursor-pointer">
                  Reintentar
                </button>
              </div>
            )}
            {m.respuesta?.no_se && (
              <div className="rounded-lg border border-border bg-surface p-3 text-xs">
                <p className="font-semibold">No sé</p>
                <p className="text-text-muted">{m.respuesta.motivo}</p>
                <p className="text-text-muted mt-1">Quedó en «No sé por revisar» (pestaña RAG Observability) para que digas qué era.</p>
              </div>
            )}
            {m.respuesta && !m.respuesta.no_se && (
              <>
                {m.respuesta.resultados.length > 0 && <Redactor pregunta={m.pregunta} />}
                {m.respuesta.resultados.map((f, i) => (
                  <Tarjeta key={`${m.id}-${i}`} f={f} />
                ))}
                <p className="text-[11px] text-text-muted">
                  {m.respuesta.resultados.length} fragmentos · {m.respuesta.ms} ms · {m.respuesta.tokens} tokens si un agente los leyera
                </p>
                {m.respuesta.busqueda_id && <Opinion id={m.respuesta.busqueda_id} aplicar={setSalud} />}
              </>
            )}
          </div>
        ))}
        {buscando && <p className="text-xs text-text-muted" role="status">Buscando…</p>}
        <div ref={fin} />
      </div>

      <form
        className="p-3 border-t border-border space-y-1"
        onSubmit={(e) => {
          e.preventDefault();
          preguntar(texto);
        }}
      >
        <div className="flex items-end gap-2 rounded-lg border border-border bg-surface p-2">
          <textarea
            ref={caja}
            value={texto}
            maxLength={MAXIMO}
            rows={2}
            aria-label="Pregunta"
            placeholder="Pregunta sobre la oficina…"
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                preguntar(texto);
              }
            }}
            className="flex-1 resize-none bg-transparent text-sm outline-hidden min-w-0"
          />
          <button
            type="submit"
            disabled={buscando || !texto.trim()}
            aria-label="Buscar"
            className="w-10 h-10 rounded-md bg-action text-white flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-default shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[11px] text-text-muted text-right">{texto.length} / {MAXIMO}</p>
      </form>
      </>
      )}
    </div>
  );
};

export const ChatRagPanel: React.FC = () => {
  const { abierto, cerrar } = useChatRagStore();
  return abierto ? <Contenido cerrar={cerrar} /> : null;
};
