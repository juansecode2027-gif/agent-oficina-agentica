// Pestaña «RAG Observability» del Chat RAG (A111; construida por Claude, Gemini la pule).
// Habla con /__rag/observabilidad (vite.config.ts), que añade la clave en el servidor: el navegador nunca la ve.
// Todo texto del servidor se pinta como texto. Nada se guarda en el navegador: el único lugar es el buscador.
import React, { useState } from 'react';
import { Columns2, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useDashboardStore } from '../../store/useDashboardStore';
import { useModoAnalisisStore, type IdCombinacion } from '../../lib/modoAnalisis';

export interface Medicion {
  archivo: string;
  fecha: string | null;
  aciertos: number;
  total: number;
}

interface Cercano {
  cita: string;
  dato?: string;
}

interface NoSe {
  id: string;
  fecha: string;
  pregunta: string;
  tipo: string;
  motivo: string;
  cercanos: Cercano[];
}

interface Fallo {
  id: string;
  pregunta: string;
  citas: (string | null)[];
  origen: string;
  estado: 'abierto' | 'arreglado' | 'comprobado';
  abierto: string;
  arreglado: string | null;
  comprobado: string | null;
}

export interface Salud {
  calidad: { principal: Medicion | null; chat: Medicion | null };
  uso: { dias: number; busquedas: number; no_se: number; ms_mediana: number | null };
  opinion: { si: number; no: number; util_pct: number | null };
  revision: { revisadas: number; correctas: number; pendientes: { id: string; pregunta: string; citas: (string | null)[] }[] };
  fallos: { por_estado: { abierto: number; arreglado: number; comprobado: number }; lista: Fallo[] };
  vigencia: { vencidos: string[] | null };
  no_se_revisar?: {
    lista: NoSe[];
    clasificados: { bien: number; falta: number; debio: number };
    documentos_faltantes: { pregunta: string; fecha: string }[];
  };
  pendientes: number;
}

export class ErrorObs extends Error {
  codigo: number;
  constructor(mensaje: string, codigo: number) {
    super(mensaje);
    this.codigo = codigo;
  }
}

// Una acción de observabilidad. Las que cambian algo devuelven { ok, salud }; «salud» devuelve la salud directa.
export async function pedirObs(cuerpo: Record<string, unknown>): Promise<Salud> {
  const r = await fetch('/__rag/observabilidad', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  const d = await r.json().catch(() => {
    throw new ErrorObs('El Chat RAG está disponible solo en local.', 0);
  });
  if (!r.ok) throw new ErrorObs(d.error || `Error ${r.status}`, r.status);
  return (d.salud ?? d) as Salud;
}

const TIPOS_NO_SE: Record<string, string> = {
  guardia: 'Guardia',
  coseno: 'Tema poco parecido',
  nota: 'Ningún fragmento responde',
  'sin coincidencias': 'Sin coincidencias',
};

const ESTADO_FALLO: Record<Fallo['estado'], string> = {
  abierto: 'border-state-error/50 text-state-error',
  arreglado: 'border-state-alerta/50 text-state-alerta',
  comprobado: 'border-state-ok/50 text-state-ok',
};

// Botón sutil «Analizar» (A118): lleva al modo análisis con la combinación ya elegida.
// Si esa combinación ya está abierta a la izquierda, lo dice en vez de ofrecer el botón.
const Analizar: React.FC<{ c: IdCombinacion }> = ({ c }) => {
  const ruta = useDashboardStore((s) => s.activeRoute);
  const { combinacion, elegir } = useModoAnalisisStore();
  if (ruta === 'rag-analisis' && combinacion === c) {
    return <span className="text-[10px] text-action whitespace-nowrap">← en análisis</span>;
  }
  return (
    <button
      type="button"
      onClick={() => {
        elegir(c);
        useDashboardStore.getState().navigateTo('rag-analisis');
      }}
      title="Abrir esta comparación en el modo análisis (pantalla izquierda)"
      className="inline-flex items-center gap-1 text-[10px] text-text-faint hover:text-action focus-visible:text-action whitespace-nowrap"
    >
      <Columns2 className="w-3 h-3" aria-hidden="true" /> Analizar
    </button>
  );
};

const Seccion: React.FC<{ titulo: string; sub?: string; analizar?: IdCombinacion; children: React.ReactNode }> = ({ titulo, sub, analizar, children }) => (
  <section className="space-y-2">
    <div className="flex items-start justify-between gap-2">
      <div>
        <h3 className="text-sm font-semibold">{titulo}</h3>
        {sub && <p className="text-[11px] text-text-muted">{sub}</p>}
      </div>
      {analizar && <Analizar c={analizar} />}
    </div>
    {children}
  </section>
);

const Vacio: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-xs text-text-muted rounded-lg border border-dashed border-border px-3 py-2">{children}</p>
);

const Cita: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="font-mono text-[11px] text-action break-all">{children}</div>
);

const Boton: React.FC<{ onClick: () => void; disabled: boolean; tono?: 'ok' | 'error' | 'alerta'; children: React.ReactNode }> = ({
  onClick,
  disabled,
  tono,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={cn(
      'min-h-8 px-2.5 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-default',
      tono === 'ok' && 'border-state-ok/50 text-state-ok hover:bg-state-ok/10',
      tono === 'error' && 'border-state-error/50 text-state-error hover:bg-state-error/10',
      tono === 'alerta' && 'border-state-alerta/50 text-state-alerta hover:bg-state-alerta/10',
      !tono && 'border-border text-text hover:bg-surface-2'
    )}
  >
    {children}
  </button>
);

const Medida: React.FC<{ m: Medicion | null; nombre: string; chico?: boolean }> = ({ m, nombre, chico }) => {
  if (!m) return <Vacio>{nombre}: aún no hay examen.</Vacio>;
  const pct = m.total ? Math.round((100 * m.aciertos) / m.total) : 0;
  return (
    <div className={cn('rounded-lg border border-border bg-surface p-3 space-y-1.5', chico && 'opacity-85')}>
      <div className="flex items-baseline justify-between gap-2">
        <span className={cn('font-semibold', chico ? 'text-xs' : 'text-sm')}>{nombre}</span>
        <span className={cn('font-mono tabular-nums font-bold', chico ? 'text-xs' : 'text-base')}>
          {m.aciertos} de {m.total} ({pct} %)
        </span>
      </div>
      <div
        className="h-1.5 rounded-full bg-surface-2 overflow-hidden"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={m.total}
        aria-valuenow={m.aciertos}
        aria-label={`${nombre}: ${pct} %`}
      >
        <div className="h-full bg-action" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-[11px] text-text-muted break-all">
        medido {m.fecha || 'sin fecha'} · {m.archivo}
      </p>
    </div>
  );
};

export const ObservabilidadRag: React.FC<{
  salud: Salud | null;
  cargando: boolean;
  error: string;
  recargar: () => void;
  aplicar: (s: Salud) => void;
}> = ({ salud, cargando, error, recargar, aplicar }) => {
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; tono: 'ok' | 'aviso' | 'error' } | null>(null);

  const accion = async (cuerpo: Record<string, unknown>, hecho: string) => {
    setEnviando(true);
    setAviso(null);
    try {
      aplicar(await pedirObs(cuerpo));
      setAviso({ texto: hecho, tono: 'ok' });
    } catch (e) {
      const err = e instanceof ErrorObs ? e : new ErrorObs('No se pudo guardar', 500);
      // 409 = el servidor no deja el cambio por una regla (p. ej. comprobar sin examen nuevo): es un aviso, no un error
      setAviso({ texto: err.message, tono: err.codigo === 409 || err.codigo === 404 ? 'aviso' : 'error' });
      if (err.codigo === 404) recargar();
    } finally {
      setEnviando(false);
    }
  };

  if (cargando && !salud) {
    return (
      <div className="space-y-3" role="status" aria-label="Cargando RAG Observability">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 rounded-lg bg-surface-2 animate-pulse motion-reduce:animate-none" />
        ))}
      </div>
    );
  }

  if (error && !salud) {
    return (
      <div className="rounded-lg border border-border bg-surface p-3 text-xs space-y-2" role="alert">
        <p className="font-semibold">{error}</p>
        <p className="text-text-muted">
          Si el buscador está apagado, ábrelo con <code className="font-mono">python -I 3-claude/rag/servidor.py</code>
        </p>
        <button type="button" onClick={recargar} className="font-semibold text-action cursor-pointer">
          Reintentar
        </button>
      </div>
    );
  }

  if (!salud) return null;

  const { uso, opinion, revision, fallos, vigencia } = salud;
  const bandeja = salud.no_se_revisar;
  const pctNoSe = uso.busquedas ? Math.round((100 * uso.no_se) / uso.busquedas) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-text-muted">Datos del buscador local · nada se guarda en este navegador</p>
        <button
          type="button"
          onClick={recargar}
          disabled={cargando}
          aria-label="Actualizar RAG Observability"
          className="p-1.5 rounded-md hover:bg-surface-2 text-text-muted cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={cn('w-3.5 h-3.5', cargando && 'animate-spin motion-reduce:animate-none')} />
        </button>
      </div>

      {aviso && (
        <p
          role={aviso.tono === 'error' ? 'alert' : 'status'}
          className={cn(
            'text-xs rounded-md border px-3 py-2',
            aviso.tono === 'ok' && 'border-state-ok/40 text-state-ok',
            aviso.tono === 'aviso' && 'border-state-alerta/40 text-state-alerta',
            aviso.tono === 'error' && 'border-state-error/40 text-state-error'
          )}
        >
          {aviso.tono === 'ok' ? '✓ ' : '⚠ '}
          {aviso.texto}
        </p>
      )}

      {/* Resumen */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { a: 'gasto' as IdCombinacion, v: String(uso.busquedas), t: `Usage · búsquedas en ${uso.dias} días`, s: `${uso.no_se} «no sé» (${pctNoSe} %)${uso.ms_mediana != null ? ` · ${uso.ms_mediana} ms` : ''}` },
          { a: undefined, v: opinion.util_pct == null ? '—' : `${opinion.util_pct} %`, t: 'User Feedback · útil', s: opinion.util_pct == null ? 'Sin opiniones todavía' : `${opinion.si} 👍 · ${opinion.no} 👎` },
          { a: 'juez' as IdCombinacion, v: String(revision.revisadas), t: 'Human Review · revisadas', s: `${revision.correctas} correctas` },
          { a: undefined, v: String(fallos.por_estado.abierto), t: 'Fallos abiertos', s: `${fallos.por_estado.arreglado} arreglados · ${fallos.por_estado.comprobado} comprobados` },
        ].map((k) => (
          <div key={k.t} className="rounded-lg border border-border bg-surface p-2.5">
            <div className="text-lg font-bold font-mono tabular-nums leading-tight">{k.v}</div>
            <div className="text-[11px] font-semibold mt-0.5">{k.t}</div>
            <div className="text-[11px] text-text-muted">{k.s}</div>
            {k.a && <div className="mt-1"><Analizar c={k.a} /></div>}
          </div>
        ))}
      </div>

      {/* «No sé» por revisar (A109) */}
      {bandeja && (
        <Seccion
          analizar="nose"
          titulo={`«No sé» por revisar${bandeja.lista.length ? ` (${bandeja.lista.length})` : ''}`}
          sub={`Cada «no sé» de tus búsquedas, para que digas qué era. Al clasificar «bien dicho», el texto se borra. Bien dichos hasta hoy: ${bandeja.clasificados.bien}.`}
        >
          {bandeja.lista.length === 0 && <Vacio>No queda ningún «no sé» por revisar.</Vacio>}
          {bandeja.lista.map((x) => (
            <div key={x.id} className="rounded-lg border border-border bg-surface p-3 space-y-2">
              <p className="text-sm font-semibold break-words">{x.pregunta}</p>
              <p className="text-[11px] text-text-muted">
                {x.fecha} · {TIPOS_NO_SE[x.tipo] || x.tipo}
                {x.motivo ? `: ${x.motivo}` : ''}
              </p>
              {x.cercanos.length > 0 ? (
                <div className="space-y-0.5">
                  <p className="text-[11px] text-text-muted">Lo más cercano que encontró:</p>
                  {x.cercanos.map((c, i) => (
                    <Cita key={i}>
                      {c.cita}
                      {c.dato ? ` · ${c.dato}` : ''}
                    </Cita>
                  ))}
                </div>
              ) : (
                x.tipo === 'guardia' && <p className="text-[11px] text-text-muted">No buscó: la guardia respondió antes de abrir el índice.</p>
              )}
              <div className="flex flex-wrap gap-1.5">
                <Boton tono="ok" disabled={enviando} onClick={() => accion({ accion: 'no_se', id: x.id, categoria: 'bien' }, 'Clasificado como bien dicho; el texto se borró.')}>
                  Bien dicho
                </Boton>
                <Boton tono="alerta" disabled={enviando} onClick={() => accion({ accion: 'no_se', id: x.id, categoria: 'falta' }, 'Anotado en documentos por escribir.')}>
                  Falta un documento
                </Boton>
                <Boton tono="error" disabled={enviando} onClick={() => accion({ accion: 'no_se', id: x.id, categoria: 'debio' }, 'Quedó como fallo abierto en Improvement Loop.')}>
                  Debió encontrarla
                </Boton>
              </div>
            </div>
          ))}
          {bandeja.documentos_faltantes.length > 0 && (
            <div className="rounded-lg border border-border bg-surface-2/50 p-3 space-y-1">
              <p className="text-xs font-semibold">Documentos por escribir ({bandeja.documentos_faltantes.length})</p>
              {bandeja.documentos_faltantes.map((d, i) => (
                <p key={i} className="text-[11px] break-words">
                  {d.pregunta} <span className="text-text-muted">· {d.fecha}</span>
                </p>
              ))}
            </div>
          )}
        </Seccion>
      )}

      {/* Retrieval Quality */}
      <Seccion analizar="calidad" titulo="Retrieval Quality" sub="Acierto del último examen (golden set).">
        <Medida m={salud.calidad.principal} nombre="Examen principal" />
        {salud.calidad.chat && <Medida m={salud.calidad.chat} nombre="Examen del chat (no es el principal)" chico />}
      </Seccion>

      {/* Human Review */}
      <Seccion titulo="Human Review" sub={`${revision.revisadas} revisadas · ${revision.correctas} correctas. Muestra al azar de tus búsquedas recientes.`}>
        {revision.pendientes.length === 0 && <Vacio>No hay búsquedas por revisar. Aparecen cuando buscas en la pestaña Query.</Vacio>}
        {revision.pendientes.map((p) => (
          <div key={p.id} className="rounded-lg border border-border bg-surface p-3 space-y-2">
            <p className="text-sm font-semibold break-words">{p.pregunta}</p>
            {p.citas.filter(Boolean).map((c, i) => (
              <Cita key={i}>{c}</Cita>
            ))}
            <div className="flex flex-wrap gap-1.5">
              <Boton tono="ok" disabled={enviando} onClick={() => accion({ accion: 'revisar', id: p.id, correcta: true }, 'Revisión guardada: correcta.')}>
                Correcta
              </Boton>
              <Boton tono="error" disabled={enviando} onClick={() => accion({ accion: 'revisar', id: p.id, correcta: false }, 'Revisión guardada: incorrecta; se abrió un fallo.')}>
                Incorrecta
              </Boton>
            </div>
          </div>
        ))}
      </Seccion>

      {/* Improvement Loop */}
      <Seccion
        titulo="Improvement Loop"
        sub={`${fallos.por_estado.abierto} abiertos · ${fallos.por_estado.arreglado} arreglados · ${fallos.por_estado.comprobado} comprobados. Comprobar pide un examen medido después del arreglo.`}
      >
        {fallos.lista.length === 0 && <Vacio>Sin fallos. Un 👎, una revisión incorrecta o «Debió encontrarla» abre uno.</Vacio>}
        {fallos.lista.map((f) => (
          <div key={f.id} className="rounded-lg border border-border bg-surface p-3 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold break-words">{f.pregunta}</p>
              <span className={cn('shrink-0 text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border', ESTADO_FALLO[f.estado])}>
                {f.estado}
              </span>
            </div>
            <p className="text-[11px] text-text-muted">
              llegó por {f.origen} · abierto {f.abierto}
              {f.arreglado ? ` · arreglado ${f.arreglado}` : ''}
              {f.comprobado ? ` · comprobado ${f.comprobado}` : ''}
            </p>
            {f.estado === 'abierto' && (
              <Boton disabled={enviando} onClick={() => accion({ accion: 'fallo', id: f.id, estado: 'arreglado' }, 'Fallo marcado como arreglado.')}>
                Marcar arreglado
              </Boton>
            )}
            {f.estado === 'arreglado' && (
              <Boton tono="ok" disabled={enviando} onClick={() => accion({ accion: 'fallo', id: f.id, estado: 'comprobado' }, 'Fallo comprobado con el examen.')}>
                Marcar comprobado
              </Boton>
            )}
          </div>
        ))}
      </Seccion>

      {/* Versioning */}
      <Seccion analizar="cambio" titulo="Versioning" sub="Documentos reemplazados que ya no se usan para responder.">
        {vigencia.vencidos == null ? (
          <Vacio>Índice no disponible.</Vacio>
        ) : vigencia.vencidos.length === 0 ? (
          <Vacio>Ninguno.</Vacio>
        ) : (
          <div className="space-y-0.5">
            {vigencia.vencidos.map((v) => (
              <Cita key={v}>{v}</Cita>
            ))}
          </div>
        )}
      </Seccion>
    </div>
  );
};
