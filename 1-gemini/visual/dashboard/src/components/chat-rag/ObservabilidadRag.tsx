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

// A qué pestaña del Modo análisis lleva cada «Analizar» (A118). Mismos nombres que el informe.
const DESTINO: Record<IdCombinacion, { pestana: string; tecnico: string }> = {
  juez: { pestana: '1 · Calibrar el juez', tecnico: 'judge vs human labels' },
  calidad: { pestana: '2 · Por qué falla', tecnico: 'retrieved vs ground truth' },
  nose: { pestana: '3 · Los «no sé»', tecnico: 'abstention vs unanswerable' },
  cambio: { pestana: '4 · Probar un cambio', tecnico: 'baseline vs candidate' },
  gasto: { pestana: '5 · Cuidar el gasto', tecnico: 'cost vs usage' },
};

// Botón sutil «Analizar» (A118): lleva al modo análisis con la combinación ya elegida.
// Al pararse encima dice el término técnico «(Observability)» y a qué pestaña lleva.
// Si esa combinación ya está abierta a la izquierda, lo dice en vez de ofrecer el botón.
const Analizar: React.FC<{ c: IdCombinacion; tec: string }> = ({ c, tec }) => {
  const ruta = useDashboardStore((s) => s.activeRoute);
  const { combinacion, elegir } = useModoAnalisisStore();
  const d = DESTINO[c];
  if (ruta === 'rag-analisis' && combinacion === c) {
    return (
      <span
        className="shrink-0 text-[11px] font-semibold text-action whitespace-nowrap"
        title={`${tec} (Observability) · abierto en el Modo análisis: ${d.pestana} (${d.tecnico})`}
      >
        ← en análisis
      </span>
    );
  }
  const idLetrero = `letrero-analizar-${c}`;
  return (
    <span className="relative shrink-0 group">
      <button
        type="button"
        onClick={() => {
          elegir(c);
          useDashboardStore.getState().navigateTo('rag-analisis');
        }}
        aria-describedby={idLetrero}
        className="inline-flex items-center gap-1 rounded-md border border-transparent px-1.5 py-0.5 text-[11px] text-text-faint hover:text-action hover:border-border focus-visible:text-action focus-visible:border-border whitespace-nowrap cursor-pointer"
      >
        <Columns2 className="w-3 h-3" aria-hidden="true" /> Analizar
      </button>
      <span
        id={idLetrero}
        role="tooltip"
        className="pointer-events-none absolute right-0 top-full mt-1.5 z-20 hidden w-60 rounded-lg bg-text px-3 py-2 text-[11px] leading-relaxed text-bg shadow-lg group-hover:block group-focus-within:block"
      >
        <span className="font-mono font-semibold">{tec}</span> <span className="opacity-75">(Observability)</span>
        <span className="block mt-1">
          Lo abre en el Modo análisis: {d.pestana} <span className="opacity-75">({d.tecnico})</span>
        </span>
      </span>
    </span>
  );
};

// Número de tema: con color para que no pase desapercibido.
const Numero: React.FC<{ n: number; chico?: boolean }> = ({ n, chico }) => (
  <span
    aria-hidden="true"
    className={cn(
      'shrink-0 grid place-items-center rounded-md bg-action text-white font-mono font-bold tabular-nums',
      chico ? 'w-5 h-5 text-[10px]' : 'w-6 h-6 text-xs'
    )}
  >
    {n}
  </span>
);

const idTema = (n: number) => `obs-tema-${n}`;
const VENCIDOS_VISIBLES = 4;

// Un tema de Observability: caja propia con número, título en español, término técnico y para qué sirve.
const Tema: React.FC<{
  n: number;
  titulo: string;
  tec: string;
  sub?: string;
  analizar?: IdCombinacion;
  children: React.ReactNode;
}> = ({ n, titulo, tec, sub, analizar, children }) => (
  <article
    id={idTema(n)}
    aria-labelledby={`${idTema(n)}-t`}
    className="rounded-xl border border-border bg-surface p-3.5 space-y-2.5 scroll-mt-3"
  >
    <div className="flex items-start gap-2.5">
      <Numero n={n} />
      <div className="flex-1">
        <h4 id={`${idTema(n)}-t`} className="text-sm font-semibold leading-tight">
          <span className="sr-only">{n}. </span>
          {titulo} <span className="ml-1 font-mono text-[11px] font-normal text-text-faint">{tec}</span>
        </h4>
        {sub && <p className="text-[11px] text-text-muted mt-0.5">{sub}</p>}
      </div>
      {analizar && <Analizar c={analizar} tec={tec} />}
    </div>
    {children}
  </article>
);

// Grupo de temas con título y subtítulo.
const Grupo: React.FC<{ letra: string; titulo: string; sub: string; children: React.ReactNode }> = ({ letra, titulo, sub, children }) => (
  <section aria-label={`${letra} · ${titulo}`} className="space-y-2">
    <div>
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-faint">
        {letra} · {titulo}
      </h3>
      <p className="text-[11px] text-text-faint">{sub}</p>
    </div>
    {children}
  </section>
);

const Cifras: React.FC<{ items: { v: string; e: string }[] }> = ({ items }) => (
  <div className={cn('grid gap-2', items.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
    {items.map((k) => (
      <div key={k.e} className="rounded-lg bg-surface-2 px-2.5 py-2">
        <div className="text-lg font-bold font-mono tabular-nums leading-tight">{k.v}</div>
        <div className="text-[11px] text-text-muted">{k.e}</div>
      </div>
    ))}
  </div>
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
    <div className={cn('space-y-1.5', chico && 'opacity-85')}>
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
      <p className="text-[11px] text-text-faint break-all">
        medido {m.fecha ? m.fecha.replace('T', ' ').slice(0, 16) : 'sin fecha'} · {m.archivo}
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
  const [todosVencidos, setTodosVencidos] = useState(false);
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
  const vencidos = vigencia.vencidos ?? [];
  const principal = salud.calidad.principal;
  const indice: { n: number; titulo: string; v: string }[] = [
    { n: 1, titulo: 'Uso', v: `${uso.busquedas} búsq.` },
    { n: 2, titulo: 'Opinión', v: opinion.util_pct == null ? '—' : `${opinion.util_pct} %` },
    { n: 3, titulo: 'Calidad de búsqueda', v: principal && principal.total ? `${Math.round((100 * principal.aciertos) / principal.total)} %` : '—' },
    ...(bandeja ? [{ n: 4, titulo: '«No sé» por revisar', v: String(bandeja.lista.length) }] : []),
    { n: 5, titulo: 'Revisión humana', v: String(revision.revisadas) },
    { n: 6, titulo: 'Ciclo de mejora', v: `${fallos.por_estado.abierto} abiertos` },
    { n: 7, titulo: 'Versiones', v: vigencia.vencidos == null ? '—' : `${vencidos.length} docs` },
  ];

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

      {/* Índice: los siete temas con su cifra principal */}
      <nav aria-label="Temas de RAG Observability" className="rounded-xl border border-border bg-surface px-3 py-2.5">
        <h3 className="text-[11px] font-semibold text-text-muted mb-1.5">En este panel</h3>
        <ol className="grid grid-cols-2 gap-x-3 gap-y-0.5">
          {indice.map((x) => (
            <li key={x.n}>
              <button
                type="button"
                onClick={() => document.getElementById(idTema(x.n))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="w-full flex items-center gap-2 rounded-md px-1.5 py-1 text-left text-xs hover:bg-surface-2 focus-visible:bg-surface-2 cursor-pointer"
              >
                <Numero n={x.n} chico />
                <span className="flex-1 leading-tight">{x.titulo}</span>
                <span className="font-mono tabular-nums text-[11px] text-text-muted whitespace-nowrap">{x.v}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {/* A · Uso y opinión */}
      <Grupo letra="A" titulo="Uso y opinión" sub="Cuánto se usa el buscador y qué te parece.">
        <Tema n={1} titulo="Uso" tec="Usage" sub={`Búsquedas de los últimos ${uso.dias} días.`} analizar="gasto">
          <Cifras
            items={[
              { v: String(uso.busquedas), e: 'búsquedas' },
              { v: `${pctNoSe} %`, e: `${uso.no_se} «no sé»` },
              { v: uso.ms_mediana != null ? String(uso.ms_mediana) : '—', e: 'ms (mediana)' },
            ]}
          />
        </Tema>
        <Tema n={2} titulo="Opinión" tec="User Feedback" sub="Tus 👍 y 👎 a las respuestas.">
          {opinion.util_pct == null ? (
            <Vacio>Sin opiniones todavía. Aparecen cuando calificas una respuesta en Query.</Vacio>
          ) : (
            <Cifras
              items={[
                { v: `${opinion.util_pct} %`, e: 'útil' },
                { v: String(opinion.si), e: '👍' },
                { v: String(opinion.no), e: '👎' },
              ]}
            />
          )}
        </Tema>
      </Grupo>

      {/* B · Calidad de las respuestas */}
      <Grupo letra="B" titulo="Calidad de las respuestas" sub="Si el buscador trae lo correcto y cuándo dice «no sé».">
        <Tema n={3} titulo="Calidad de búsqueda" tec="Retrieval Quality" sub="Acierto del último examen (golden set)." analizar="calidad">
          <Medida m={salud.calidad.principal} nombre="Examen principal" />
          {salud.calidad.chat && <Medida m={salud.calidad.chat} nombre="Examen del chat (no es el principal)" chico />}
        </Tema>

        {bandeja && (
          <Tema
            n={4}
            titulo={`«No sé» por revisar${bandeja.lista.length ? ` (${bandeja.lista.length})` : ''}`}
            tec="Abstention"
            sub={`Cada «no sé» de tus búsquedas, para que digas qué era. Al clasificar «bien dicho», el texto se borra. Bien dichos hasta hoy: ${bandeja.clasificados.bien}.`}
            analizar="nose"
          >
            {bandeja.lista.length === 0 && <Vacio>No queda ningún «no sé» por revisar.</Vacio>}
            {bandeja.lista.map((x) => (
              <div key={x.id} className="rounded-lg border border-border bg-surface-2/40 p-3 space-y-2">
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
              <div className="rounded-lg bg-surface-2 p-3 space-y-1">
                <p className="text-xs font-semibold">Documentos por escribir ({bandeja.documentos_faltantes.length})</p>
                {bandeja.documentos_faltantes.map((d, i) => (
                  <p key={i} className="text-[11px] break-words">
                    {d.pregunta} <span className="text-text-muted">· {d.fecha}</span>
                  </p>
                ))}
              </div>
            )}
          </Tema>
        )}

        <Tema n={5} titulo="Revisión humana" tec="Human Review" sub="Muestra al azar de tus búsquedas recientes, para calificarlas." analizar="juez">
          <Cifras
            items={[
              { v: String(revision.revisadas), e: 'revisadas' },
              { v: String(revision.correctas), e: 'correctas' },
            ]}
          />
          {revision.pendientes.length === 0 && <Vacio>No hay búsquedas por revisar. Aparecen cuando buscas en Query.</Vacio>}
          {revision.pendientes.map((p) => (
            <div key={p.id} className="rounded-lg border border-border bg-surface-2/40 p-3 space-y-2">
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
        </Tema>
      </Grupo>

      {/* C · Mejora y versiones */}
      <Grupo letra="C" titulo="Mejora y versiones" sub="Qué se rompió, qué se arregló y qué documentos ya no cuentan.">
        <Tema n={6} titulo="Ciclo de mejora" tec="Improvement Loop" sub="Comprobar un arreglo pide un examen medido después del arreglo.">
          <Cifras
            items={[
              { v: String(fallos.por_estado.abierto), e: 'abiertos' },
              { v: String(fallos.por_estado.arreglado), e: 'arreglados' },
              { v: String(fallos.por_estado.comprobado), e: 'comprobados' },
            ]}
          />
          {fallos.lista.length === 0 && <Vacio>Sin fallos. Un 👎, una revisión incorrecta o «Debió encontrarla» abre uno.</Vacio>}
          {fallos.lista.map((f) => (
            <div key={f.id} className="rounded-lg border border-border bg-surface-2/40 p-3 space-y-1.5">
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
        </Tema>

        <Tema
          n={7}
          titulo={`Versiones${vencidos.length ? ` (${vencidos.length})` : ''}`}
          tec="Versioning"
          sub="Documentos reemplazados que ya no se usan para responder."
          analizar="cambio"
        >
          {vigencia.vencidos == null ? (
            <Vacio>Índice no disponible.</Vacio>
          ) : vencidos.length === 0 ? (
            <Vacio>Ninguno.</Vacio>
          ) : (
            <>
              <ul className="divide-y divide-border border-y border-border">
                {(todosVencidos ? vencidos : vencidos.slice(0, VENCIDOS_VISIBLES)).map((v) => {
                  const corte = v.lastIndexOf('/');
                  return (
                    <li key={v} className="py-1.5">
                      <span className="block font-mono text-xs break-all">{corte >= 0 ? v.slice(corte + 1) : v}</span>
                      {corte >= 0 && <span className="block text-[11px] text-text-faint break-words">{v.slice(0, corte).split('/').join(' / ')}</span>}
                    </li>
                  );
                })}
              </ul>
              {vencidos.length > VENCIDOS_VISIBLES && (
                <button
                  type="button"
                  onClick={() => setTodosVencidos((x) => !x)}
                  aria-expanded={todosVencidos}
                  className="text-xs font-semibold text-action cursor-pointer"
                >
                  {todosVencidos ? 'Ver menos ↑' : `Ver los ${vencidos.length} ↓`}
                </button>
              )}
            </>
          )}
        </Tema>
      </Grupo>
    </div>
  );
};
