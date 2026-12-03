// Panel lateral del Chat RAG: pregunta a la documentación y muestra los fragmentos con su cita.
// No redacta respuestas ni llama a ningún modelo. El navegador nunca ve la clave: habla con /__rag/buscar (vite.config.ts).
// El texto de los fragmentos se pinta como texto, nunca como HTML.
import React, { useEffect, useRef, useState } from 'react';
import { X, Send } from 'lucide-react';
import { useChatRagStore } from './chatRagStore';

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
}

interface Mensaje {
  id: number;
  pregunta: string;
  respuesta?: Respuesta;
  error?: string;
}

const MAXIMO = 500;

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
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState('');
  const [buscando, setBuscando] = useState(false);
  const caja = useRef<HTMLTextAreaElement>(null);
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    caja.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && cerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [cerrar]);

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
      const r = await fetch('/__rag/buscar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pregunta: limpia, corpus: 'biblioteca-oficina' }),
      });
      // En un build estático no existe el puente: la respuesta no es JSON.
      const d = await r.json().catch(() => {
        throw new Error('El Chat RAG está disponible solo en local.');
      });
      if (!r.ok) throw new Error(d.error || `Error ${r.status}`);
      completar({ respuesta: d as Respuesta });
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
          <p className="text-[11px] text-text-muted mt-1">Muestra fragmentos con su cita; no redacta respuestas (cero tokens).</p>
        </div>
        <button type="button" onClick={cerrar} aria-label="Cerrar Chat RAG" className="p-2 rounded-md hover:bg-surface-2 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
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
              </div>
            )}
            {m.respuesta && !m.respuesta.no_se && (
              <>
                {m.respuesta.resultados.map((f, i) => (
                  <Tarjeta key={`${m.id}-${i}`} f={f} />
                ))}
                <p className="text-[11px] text-text-muted">
                  {m.respuesta.resultados.length} fragmentos · {m.respuesta.ms} ms · {m.respuesta.tokens} tokens si un agente los leyera
                </p>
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
    </div>
  );
};

export const ChatRagPanel: React.FC = () => {
  const { abierto, cerrar } = useChatRagStore();
  return abierto ? <Contenido cerrar={cerrar} /> : null;
};
