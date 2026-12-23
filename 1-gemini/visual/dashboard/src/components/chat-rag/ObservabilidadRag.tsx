// RAG Observability (A111): los datos y las acciones de los 7 temas. Desde A119 se dibujan en «Observar y decidir»
// (pages/ObservarDecidirPage.tsx), ya no en el Chat RAG. Construido por Claude; Gemini lo pule.
// Habla con /__rag/observabilidad (vite.config.ts), que añade la clave en el servidor: el navegador nunca la ve.
// Todo texto del servidor se pinta como texto. Nada se guarda en el navegador: el único lugar es el buscador.
import React, { useCallback, useEffect, useState } from 'react';
import { cn } from '../../lib/utils';
import type { NumeroTema } from '../../lib/modoAnalisis';
import { TrazasCuerpo, type TrazasSalud } from './TrazasRag';
import {
  AlertasCuerpo,
  EvalsLineaCuerpo,
  LatenciaCuerpo,
  type AlertasSalud,
  type EvalsLineaSalud,
  type LatenciaSalud,
} from './EnVivoRag';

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
  /** Trazas por pregunta (tema 8); falta si el buscador es de una versión anterior. */
  trazas?: TrazasSalud;
  /** Grupo «D · En vivo» (en_vivo.py): faltan si el buscador es de una versión anterior. */
  latencia?: LatenciaSalud;
  alertas?: AlertasSalud;
  evals_en_linea?: EvalsLineaSalud;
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

// Número de tema: con color para que no pase desapercibido.
export const Numero: React.FC<{ n: number; chico?: boolean }> = ({ n, chico }) => (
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

const VENCIDOS_VISIBLES = 4;

export const Cifras: React.FC<{ items: { v: string; e: string }[] }> = ({ items }) => (
  <div className={cn('grid gap-2', items.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
    {items.map((k) => (
      <div key={k.e} className="rounded-lg bg-surface-2 px-2.5 py-2">
        <div className="text-lg font-bold font-mono tabular-nums leading-tight">{k.v}</div>
        <div className="text-[11px] text-text-muted">{k.e}</div>
      </div>
    ))}
  </div>
);

export const Vacio: React.FC<{ children: React.ReactNode }> = ({ children }) => (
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


export type AvisoObs = { texto: string; tono: 'ok' | 'aviso' | 'error' } | null;
export type AccionObs = (cuerpo: Record<string, unknown>, hecho: string) => void;

// Lee la salud del buscador y hace las acciones (clasificar, revisar, marcar fallos). Nada se guarda en el navegador.
export function useObservabilidad() {
  const [salud, setSalud] = useState<Salud | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<AvisoObs>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      setSalud(await pedirObs({ accion: 'salud' }));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo leer la observabilidad');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const accion: AccionObs = async (cuerpo, hecho) => {
    setEnviando(true);
    setAviso(null);
    try {
      setSalud(await pedirObs(cuerpo));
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

  return { salud, cargando, error, recargar, enviando, aviso, accion };
}

// Lo que se ve y se hace en cada tema: las mismas cifras, listas y botones que tenía la pestaña del chat.
export const CuerpoTema: React.FC<{ n: NumeroTema; salud: Salud; enviando: boolean; accion: AccionObs }> = ({
  n,
  salud,
  enviando,
  accion,
}) => {
  const [todosVencidos, setTodosVencidos] = useState(false);
  const { uso, opinion, revision, fallos, vigencia } = salud;
  const bandeja = salud.no_se_revisar;
  const pctNoSe = uso.busquedas ? Math.round((100 * uso.no_se) / uso.busquedas) : 0;
  const vencidos = vigencia.vencidos ?? [];

  switch (n) {
    case 1:
      return (
        <div className="space-y-3">
          <Cifras
            items={[
              { v: String(uso.busquedas), e: 'búsquedas' },
              { v: `${pctNoSe} %`, e: `${uso.no_se} «no sé»` },
              { v: uso.ms_mediana != null ? String(uso.ms_mediana) : '—', e: 'ms (mediana)' },
            ]}
          />
        </div>
      );
    case 2:
      return (
        <div className="space-y-3">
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
        </div>
      );
    case 3:
      return (
        <div className="space-y-4">
          <Medida m={salud.calidad.principal} nombre="Examen principal" />
          {salud.calidad.chat && <Medida m={salud.calidad.chat} nombre="Examen del chat (no es el principal)" chico />}
        </div>
      );
    case 4:
      if (!bandeja) return <Vacio>La bandeja de «no sé» no está disponible en este buscador.</Vacio>;
      return (
        <div className="space-y-3">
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
        </div>
      );
    case 5:
      return (
        <div className="space-y-3">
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
        </div>
      );
    case 6:
      return (
        <div className="space-y-3">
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
        </div>
      );
    case 7:
      return (
        <div className="space-y-3">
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
        </div>
      );
    case 8:
      return <TrazasCuerpo trazas={salud.trazas} />;
    case 9:
      return <LatenciaCuerpo lat={salud.latencia} />;
    case 10:
      return <EvalsLineaCuerpo e={salud.evals_en_linea} />;
    case 11:
      return <AlertasCuerpo alertas={salud.alertas} />;
  }
};
