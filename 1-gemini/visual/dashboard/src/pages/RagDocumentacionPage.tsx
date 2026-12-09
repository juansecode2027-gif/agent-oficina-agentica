// Dashboard 21 · RAG Documentación (BORRADOR hecho por Claude como excepción de zona; Gemini lo mejora con el branding).
// Solo números: los 44 indicadores del RAG de documentos y los resultados del examen y el Golden set. La teoría vive en
// Documentación/RAG/Documentación RAG/. Contrato: 2-contrato/dashboard.md §16. Todo texto se pinta como texto, nunca como HTML.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { EmptyState } from '../components/common/EmptyState';
import { cn } from '../lib/utils';

interface Kpi {
  id: string;
  etiqueta: string;
  valor: number | null;
  unidad?: string;
  meta?: number;
  detalle?: string;
}

interface Indicador {
  n: number;
  familia: number;
  indicador: string;
  meta: string;
  prioridad: string;
  estado: string;
  etiqueta: string;
  adelantado: boolean;
  detalle: string | null;
}

type Fila = Record<string, string | number | boolean | string[] | null>;

interface Datos {
  version: number;
  ejemplo?: boolean;
  titulo: string;
  pregunta: string;
  hoy: string;
  kpis: Kpi[];
  bloques: {
    resumen_estados: Record<string, number>;
    familias: { id: number; nombre: string }[];
    indicadores: Indicador[];
    tabla: { columnas: string[]; filas: Fila[]; filtros: Record<string, string[]> };
    configuracion?: {
      filas: {
        id: string;
        perilla: string;
        valor: string | number | boolean | null;
        unidad?: string | null;
        valor_anterior: string | number | boolean | null;
        cambio_el: string | null;
        efecto: { acierto_5: number | null; no_se: number | null; atribuible: boolean; motivo: string | null } | null;
        alimenta: string;
        donde_vive: string;
      }[];
      huella: string;
      huella_documentos: string | null;
      medicion_anterior: string | null;
      mediciones: number;
    };
    golden?: {
      resumen: {
        con_respuesta: number;
        sin_respuesta: number;
        del_chat: number;
        reales_de_juanse: number | null;
        meta_con_fuente: number;
        meta_reales: number;
      };
      filas: { id: string; pregunta: string; tema: string | null; origen: string; tipo: string; fuentes: string[] }[];
    };
    fuente?: { teoria?: string; estado?: string };
  };
  fuente?: 'real' | 'ejemplo';
}

const ESTADOS: Record<string, { simbolo: string; texto: string; clase: string }> = {
  cumplido: { simbolo: '✓', texto: 'Cumplido', clase: 'text-emerald-500 border-emerald-500/40 bg-emerald-500/10' },
  pendiente: { simbolo: '✕', texto: 'Pendiente', clase: 'text-red-500 border-red-500/40 bg-red-500/10' },
  'puede-esperar': { simbolo: '🕓', texto: 'Puede esperar', clase: 'text-text-muted border-border bg-surface-2' },
  'antes-de-cliente': { simbolo: '🔒', texto: 'Antes de un cliente', clase: 'text-amber-500 border-amber-500/40 bg-amber-500/10' },
  'no-aplica': { simbolo: '—', texto: 'No aplica aquí', clase: 'text-text-muted border-border bg-surface-2' },
};

const FALLO: Record<string, string> = { busqueda: 'Búsqueda', datos: 'Datos', respuesta: 'Respuesta' };
const CALIFICADOR: Record<string, string> = { codigo: '1 Código', juez: '2 Juez LLM', humano: '3 Humano' };

async function cargar(alcance: string): Promise<Datos | null> {
  for (const origen of ['real', 'ejemplo'] as const) {
    try {
      const nombre = origen === 'real' ? 'rag-documentacion.json' : 'rag-documentacion.ejemplo.json';
      const r = await fetch(`/__dashboard/${origen}/${alcance}/${nombre}`, { headers: { Accept: 'application/json' } });
      if (!r.ok || !(r.headers.get('content-type') || '').includes('application/json')) continue;
      const d = await r.json();
      if (d && d.version === 1 && d.bloques) return { ...d, fuente: origen };
    } catch {
      /* se prueba el siguiente */
    }
  }
  return null;
}

const Select: React.FC<{ etiqueta: string; valor: string; opciones: [string, string][]; onChange: (v: string) => void }> = ({
  etiqueta,
  valor,
  opciones,
  onChange,
}) => (
  <label className="flex flex-col gap-1 text-[11px] text-text-muted">
    {etiqueta}
    <select
      value={valor}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md border border-border bg-surface px-2 py-1.5 text-xs text-text"
    >
      <option value="">Todos</option>
      {opciones.map(([v, t]) => (
        <option key={v} value={v}>
          {t}
        </option>
      ))}
    </select>
  </label>
);

// Caja con desplazamiento horizontal: barra visible más botones ‹ › para moverse a la derecha o a la izquierda.
const Desplazable: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const caja = useRef<HTMLDivElement>(null);
  const mover = (dx: number) => caja.current?.scrollBy({ left: dx, behavior: 'smooth' });
  const boton = 'rounded-md border border-border bg-surface p-1 text-text hover:bg-surface-2 cursor-pointer';
  return (
    <div className={className}>
      <div className="flex justify-end gap-1 px-2 py-1">
        <button type="button" aria-label="Mover a la izquierda" onClick={() => mover(-360)} className={boton}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button type="button" aria-label="Mover a la derecha" onClick={() => mover(360)} className={boton}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div ref={caja} className="overflow-x-scroll">
        {children}
      </div>
    </div>
  );
};

export const RagDocumentacionPage: React.FC<{ isAiEngMode?: boolean }> = ({ isAiEngMode = false }) => {
  const { setActiveRoute } = useDashboardStore();
  const alcance = isAiEngMode ? 'ai-engineering' : 'oficina-ai';
  const [datos, setDatos] = useState<Datos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [pestana, setPestana] = useState<'indicadores' | 'tabla' | 'golden' | 'configuracion'>('indicadores');
  const [gTema, setGTema] = useState('');
  const [gTipo, setGTipo] = useState('');
  const [gOrigen, setGOrigen] = useState('');
  const [fEstado, setFEstado] = useState('');
  const [fPrioridad, setFPrioridad] = useState('');
  const [fFamilia, setFFamilia] = useState('');
  const [busca, setBusca] = useState('');
  const [soloPendientes, setSoloPendientes] = useState(false);
  const [tCalif, setTCalif] = useState('');
  const [tEstrato, setTEstrato] = useState('');
  const [tVeredicto, setTVeredicto] = useState('');
  const [tFallo, setTFallo] = useState('');
  const [vistaCompleta, setVistaCompleta] = useState(false);

  useEffect(() => {
    let vivo = true;
    setCargando(true);
    cargar(alcance).then((d) => {
      if (vivo) {
        setDatos(d);
        setCargando(false);
      }
    });
    return () => {
      vivo = false;
    };
  }, [alcance]);

  const indicadores = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return (datos?.bloques.indicadores || []).filter(
      (i) =>
        (!fEstado || i.estado === fEstado) &&
        (!fPrioridad || i.prioridad === fPrioridad) &&
        (!fFamilia || String(i.familia) === fFamilia) &&
        (!soloPendientes || i.estado === 'pendiente') &&
        (!q || `${i.n} ${i.indicador} ${i.meta}`.toLowerCase().includes(q))
    );
  }, [datos, fEstado, fPrioridad, fFamilia, busca, soloPendientes]);

  const filas = useMemo(
    () =>
      (datos?.bloques.tabla.filas || []).filter(
        (f) =>
          (!tCalif || f.tipo_de_calificador === tCalif) &&
          (!tEstrato || f.estrato === tEstrato) &&
          (!tVeredicto || (tVeredicto === 'sin calificar' ? f.veredicto_final == null : f.veredicto_final === tVeredicto)) &&
          (!tFallo || f.donde_fallo === tFallo)
      ),
    [datos, tCalif, tEstrato, tVeredicto, tFallo]
  );

  const golden = datos?.bloques.golden;
  const filasGolden = useMemo(
    () =>
      (golden?.filas || []).filter(
        (f) => (!gTema || f.tema === gTema) && (!gTipo || f.tipo === gTipo) && (!gOrigen || f.origen === gOrigen)
      ),
    [golden, gTema, gTipo, gOrigen]
  );

  if (cargando) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-surface-2 rounded-xl" />
        <div className="h-72 bg-surface-2 rounded-xl" />
      </div>
    );
  }
  if (!datos) {
    return <EmptyState titulo="Sin datos todavía" mensaje="No hay datos del Dashboard RAG Documentación para este alcance." />;
  }

  const { bloques } = datos;
  const prioridades = Array.from(new Set(bloques.indicadores.map((i) => i.prioridad)));
  const estratos = Array.from(new Set(bloques.tabla.filas.map((f) => String(f.estrato))));
  const celda = (v: Fila[string]) => (v == null || v === '' ? '—' : Array.isArray(v) ? v.join(' · ') : typeof v === 'boolean' ? (v ? 'sí' : 'no') : String(v));

  return (
    <div className="space-y-6">
      <button
        onClick={() => setActiveRoute('inicio')}
        className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Volver a Inicio</span>
      </button>

      <header className="space-y-1">
        <p className="text-[11px] font-mono uppercase tracking-wider text-text-muted">Dashboard 21 · Monitor · Vigilar</p>
        <h1 className="text-xl font-bold text-text">Dashboard RAG Documentación</h1>
        <p className="text-sm text-text-muted">{datos.pregunta}</p>
        {datos.fuente === 'ejemplo' && (
          <span className="inline-block text-[11px] font-semibold rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-500 px-2 py-0.5">
            Datos de ejemplo
          </span>
        )}
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-3 gap-3" aria-label="Indicadores clave">
        {datos.kpis.map((k) => (
          <div key={k.id} className="rounded-xl border border-border bg-surface p-4 space-y-1">
            <p className="text-[11px] text-text-muted">{k.etiqueta}</p>
            <p className="text-2xl font-bold text-text">{k.valor == null ? '—' : `${k.valor}${k.unidad ? ' ' + k.unidad : ''}`}</p>
            <p className="text-[11px] text-text-muted">
              {k.meta != null && <span>Meta {k.meta} {k.unidad} · </span>}
              {k.valor == null ? 'sin medir todavía' : k.detalle}
            </p>
          </div>
        ))}
      </section>

      <div role="tablist" className="flex gap-3 rounded-2xl border border-border bg-surface-2/50 p-2">
        {(['indicadores', 'tabla', 'golden', 'configuracion'] as const).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={pestana === p}
            onClick={() => setPestana(p)}
            className={cn(
              'flex-1 rounded-xl px-3 py-4 text-sm sm:text-lg font-extrabold tracking-wide cursor-pointer transition-all',
              pestana === p
                ? p === 'indicadores'
                  ? 'bg-gradient-to-r from-fuchsia-500 to-violet-600 text-white shadow-lg shadow-fuchsia-500/40 ring-2 ring-white/30'
                  : p === 'tabla'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-lg shadow-orange-500/40 ring-2 ring-white/30'
                    : p === 'golden'
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-black shadow-lg shadow-teal-500/40 ring-2 ring-white/30'
                      : 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-lg shadow-blue-500/40 ring-2 ring-white/30'
                : 'bg-surface text-text border border-border hover:scale-[1.02] hover:border-white/40'
            )}
          >
            {p === 'indicadores' ? '📊 Indicadores' : p === 'tabla' ? '📋 Resultados del examen' : p === 'golden' ? '🏆 Golden set' : '⚙️ Configuración del pipeline'}
          </button>
        ))}
      </div>

      {pestana === 'indicadores' && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            {Object.entries(ESTADOS).map(([id, e]) => (
              <span key={id} className={cn('rounded-md border px-2 py-1 font-semibold', e.clase)}>
                {e.simbolo} {e.texto} · {bloques.resumen_estados[id] ?? 0}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface-2/50 p-3">
            <Select etiqueta="Estado" valor={fEstado} onChange={setFEstado} opciones={Object.entries(ESTADOS).map(([id, e]) => [id, e.texto])} />
            <Select etiqueta="Prioridad" valor={fPrioridad} onChange={setFPrioridad} opciones={prioridades.map((p) => [p, p])} />
            <Select etiqueta="Familia" valor={fFamilia} onChange={setFFamilia} opciones={bloques.familias.map((f) => [String(f.id), `${f.id}. ${f.nombre}`])} />
            <label className="flex flex-col gap-1 text-[11px] text-text-muted flex-1 min-w-40">
              Buscar
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Nombre o número"
                className="rounded-md border border-border bg-surface px-2 py-1.5 text-xs text-text"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs text-text pb-1.5 cursor-pointer">
              <input type="checkbox" checked={soloPendientes} onChange={(e) => setSoloPendientes(e.target.checked)} />
              Solo pendientes
            </label>
          </div>
          <p className="text-[11px] text-text-muted">Mostrando {indicadores.length} de {bloques.indicadores.length} indicadores</p>

          {bloques.familias.map((f) => {
            const items = indicadores.filter((i) => i.familia === f.id);
            if (items.length === 0) return null;
            return (
              <details key={f.id} open className="rounded-xl border border-border bg-surface">
                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-text">
                  {f.id}. {f.nombre} <span className="text-text-muted font-normal">· {items.length}</span>
                </summary>
                <Desplazable>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-text-muted border-t border-border">
                        <th className="px-4 py-2 w-12">N.º</th>
                        <th className="px-2 py-2">Indicador</th>
                        <th className="px-2 py-2">Meta</th>
                        <th className="px-2 py-2">Prioridad</th>
                        <th className="px-2 py-2">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((i) => {
                        const e = ESTADOS[i.estado] || ESTADOS['no-aplica'];
                        return (
                          <tr key={i.n} className="border-t border-border align-top">
                            <td className="px-4 py-2 font-mono text-text-muted">{i.n}</td>
                            <td className="px-2 py-2 font-semibold text-text">{i.indicador}</td>
                            <td className="px-2 py-2 text-text-muted">{i.meta}</td>
                            <td className="px-2 py-2 text-text-muted">{i.prioridad}</td>
                            <td className="px-2 py-2 space-y-1">
                              <span className={cn('inline-block rounded-md border px-2 py-0.5 font-semibold whitespace-nowrap', e.clase)}>
                                {e.simbolo} {i.etiqueta}
                              </span>
                              {i.adelantado && <span className="ml-1 text-[10px] text-text-muted">adelantado</span>}
                              {i.detalle && <p className="text-[11px] text-text-muted">{i.detalle}</p>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </Desplazable>
              </details>
            );
          })}
        </section>
      )}

      {pestana === 'tabla' && (
        <section className="space-y-4">
          <div className="rounded-xl border border-border bg-surface-2/50 p-3 space-y-1">
            <h2 className="text-base font-bold text-text">Resultados del examen</h2>
            <p className="text-xs text-text-muted">
              Cada pregunta del Golden set con la nota que sacó hoy, calificada por código (búsqueda). Las fases 7, 8 y 10 aparecen
              «sin calificar» porque todavía no se miden.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface-2/50 p-3">
            <Select etiqueta="Tipo de calificador" valor={tCalif} onChange={setTCalif} opciones={Object.entries(CALIFICADOR)} />
            <Select etiqueta="Estrato" valor={tEstrato} onChange={setTEstrato} opciones={estratos.map((e) => [e, e])} />
            <Select
              etiqueta="Veredicto final"
              valor={tVeredicto}
              onChange={setTVeredicto}
              opciones={[['correcto', 'Correcto'], ['incorrecto', 'Incorrecto'], ['sin calificar', 'Sin calificar']]}
            />
            <Select etiqueta="Dónde falló" valor={tFallo} onChange={setTFallo} opciones={Object.entries(FALLO)} />
            <button
              type="button"
              onClick={() => {
                setTCalif('');
                setTEstrato('');
                setTVeredicto('');
                setTFallo('');
              }}
              className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-text-muted">Mostrando {filas.length} de {bloques.tabla.filas.length} filas</p>
            <button
              type="button"
              onClick={() => setVistaCompleta((v) => !v)}
              className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text cursor-pointer hover:bg-surface-2"
            >
              {vistaCompleta ? 'Ver la vista resumida' : `Ver las ${bloques.tabla.columnas.length} columnas`}
            </button>
          </div>

          {vistaCompleta ? (
            <Desplazable className="rounded-xl border border-border bg-surface">
            <table className="w-full text-xs whitespace-nowrap">
              <thead>
                <tr className="text-left text-text-muted bg-surface-2/60">
                  {bloques.tabla.columnas.map((c, idx) => (
                    <th key={c} className={cn('px-3 py-2 font-mono font-semibold', idx === 0 && 'sticky left-0 bg-surface-2')}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filas.map((f, r) => (
                  <tr key={r} className="border-t border-border align-top">
                    {bloques.tabla.columnas.map((c, idx) => {
                      const v = f[c];
                      let contenido: React.ReactNode = celda(v);
                      if (c === 'veredicto_final') {
                        contenido = v == null ? <span className="text-text-muted italic">sin calificar</span> : (
                          <span className={cn('rounded-md border px-2 py-0.5 font-semibold', v === 'correcto' ? ESTADOS.cumplido.clase : ESTADOS.pendiente.clase)}>
                            {String(v)}
                          </span>
                        );
                      } else if (c === 'donde_fallo' && v) {
                        contenido = <span className="rounded-md border border-border bg-surface-2 px-2 py-0.5">{FALLO[String(v)] || String(v)}</span>;
                      } else if (c === 'tipo_de_calificador' && v) {
                        contenido = CALIFICADOR[String(v)] || String(v);
                      }
                      return (
                        <td key={c} className={cn('px-3 py-2 max-w-72 overflow-hidden text-ellipsis', idx === 0 && 'sticky left-0 bg-surface font-mono')} title={typeof v === 'string' ? v : undefined}>
                          {contenido}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </Desplazable>
          ) : (
            <div className="space-y-3">
              {([
                ['chunk_correcto_en_top_k', '¿Encontró la fuente correcta?', 'Preguntas con respuesta: el fragmento esperado debe salir entre los 5 primeros.', 'border-l-sky-500'],
                ['abstencion', '¿Dijo «no sé» cuando debía?', 'Preguntas sin respuesta en los documentos.', 'border-l-amber-500'],
              ] as const).map(([campo, titulo, ayuda, color]) => {
                const items = filas.filter((f) => f.campo === campo);
                if (items.length === 0) return null;
                const bien = items.filter((f) => f.veredicto_final === 'correcto').length;
                const pct = Math.round((100 * bien) / items.length);
                const corto = (r: string) => (r.split(' · ')[0].split('#')[0].split('/').pop() || r).trim();
                return (
                  <div key={campo} className={cn('rounded-xl border border-border border-l-4 bg-surface overflow-hidden', color)}>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-surface-2/60">
                      <div>
                        <h3 className="text-sm font-bold text-text">
                          <span className="font-mono text-text-muted mr-2">6</span>
                          {titulo}
                        </h3>
                        <p className="text-[11px] text-text-muted">{ayuda}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-emerald-500 font-semibold">{bien} correctas</span>
                        <span className="text-red-500 font-semibold">{items.length - bien} incorrectas</span>
                        <div className="h-2 w-28 rounded-full bg-red-500/30 overflow-hidden" aria-label={`${pct} % correctas`}>
                          <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="font-bold text-text">{pct} %</span>
                      </div>
                    </div>
                    <Desplazable>
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-[11px] uppercase tracking-wider text-text-muted">
                            <th className="px-4 py-2 font-semibold w-16">Id</th>
                            <th className="px-4 py-2 font-semibold">Pregunta</th>
                            <th className="px-4 py-2 font-semibold w-32">Veredicto</th>
                            <th className="px-4 py-2 font-semibold w-28">Dónde falló</th>
                            {campo === 'chunk_correcto_en_top_k' && <th className="px-4 py-2 font-semibold">Fuente esperada</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((f) => {
                            const ok = f.veredicto_final === 'correcto';
                            const recuperados = Array.isArray(f.chunks_recuperados) ? f.chunks_recuperados : [];
                            const esperadas = String(f.chunk_esperado || '').split(' · ').filter(Boolean);
                            return (
                              <tr
                                key={String(f.n_orden)}
                                className={cn('border-t border-border align-top', !ok && 'bg-red-500/5')}
                                title={recuperados.length ? `Recuperados:\n${recuperados.join('\n')}` : undefined}
                              >
                                <td className="px-4 py-2.5 font-mono text-xs text-text-muted whitespace-nowrap">{String(f.id_caso)}</td>
                                <td className="px-4 py-2.5 text-text min-w-72">
                                  {String(f.pregunta)}
                                  {f.origen === 'chat' && (
                                    <span className="ml-2 rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-500">
                                      chat
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-2.5 whitespace-nowrap">
                                  <span className={cn('rounded-md border px-2 py-0.5 text-xs font-semibold', ok ? ESTADOS.cumplido.clase : ESTADOS.pendiente.clase)}>
                                    {ok ? '✓ correcto' : '✕ incorrecto'}
                                  </span>
                                </td>
                                <td className="px-4 py-2.5 whitespace-nowrap text-xs">
                                  {f.donde_fallo ? (
                                    <span className="rounded-md bg-surface-2 px-2 py-0.5 text-text">{FALLO[String(f.donde_fallo)] || String(f.donde_fallo)}</span>
                                  ) : (
                                    <span className="text-text-muted">—</span>
                                  )}
                                </td>
                                {campo === 'chunk_correcto_en_top_k' && (
                                  <td className="px-4 py-2.5">
                                    <div className="flex flex-wrap gap-1">
                                      {esperadas.map((r) => (
                                        <span key={r} title={r} className="rounded-md border border-border px-2 py-0.5 font-mono text-[11px] text-text whitespace-nowrap">
                                          {corto(r)}
                                        </span>
                                      ))}
                                    </div>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </Desplazable>
                  </div>
                );
              })}

              {filas.some((f) => f.veredicto_final == null) && (
                <div className="rounded-xl border border-dashed border-border border-l-4 border-l-slate-400 bg-surface overflow-hidden">
                  <div className="px-4 py-3 bg-surface-2/60">
                    <h3 className="text-sm font-bold text-text">Fases que todavía no se miden</h3>
                    <p className="text-[11px] text-text-muted">Se ven para que se note lo que falta. Ninguna tiene nota inventada.</p>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-wider text-text-muted">
                        <th className="px-4 py-2 font-semibold">Fase</th>
                        <th className="px-4 py-2 font-semibold">Qué se medirá</th>
                        <th className="px-4 py-2 font-semibold">Quién califica</th>
                        <th className="px-4 py-2 font-semibold">Indicador</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filas
                        .filter((f) => f.veredicto_final == null)
                        .map((f) => (
                          <tr key={String(f.n_orden)} className="border-t border-border">
                            <td className="px-4 py-2.5 whitespace-nowrap text-text">{String(f.fase_del_pipeline)}</td>
                            <td className="px-4 py-2.5 text-text-muted">{String(f.variante)}</td>
                            <td className="px-4 py-2.5 whitespace-nowrap text-text-muted">{CALIFICADOR[String(f.tipo_de_calificador)] || '—'}</td>
                            <td className="px-4 py-2.5 whitespace-nowrap text-text-muted">{String(f.alimenta)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="text-[11px] text-text-muted">Pasa el cursor sobre una fila para ver los fragmentos que recuperó el buscador.</p>
            </div>
          )}
        </section>
      )}

      {pestana === 'configuracion' && (
        <section className="space-y-4">
          <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 p-4 space-y-1">
            <h2 className="text-base font-bold text-text">Configuración del pipeline</h2>
            <p className="text-xs text-text-muted">
              Los ajustes (hiperparámetros) con los que se midió, en el orden del pipeline. Se mueve una perilla por vez: si cambian varias
              entre dos mediciones, el efecto no se puede atribuir.
            </p>
          </div>
          {!bloques.configuracion ? (
            <EmptyState titulo="Sin datos todavía" mensaje="Los datos de ejemplo no traen la configuración; aparece con los datos reales." />
          ) : (
            (() => {
              const cfg = bloques.configuracion;
              const fmt = (v: string | number | boolean | null) =>
                v == null ? '—' : typeof v === 'boolean' ? (v ? 'Sí' : 'No') : typeof v === 'number' ? v.toLocaleString('es') : String(v);
              const pts = (n: number | null) => (n == null ? '—' : `${n > 0 ? '▲ +' : n < 0 ? '▼ ' : ''}${n.toLocaleString('es')} pts`);
              const ETAPAS: { n: string; titulo: string; color: string }[] = [
                { n: '22', titulo: 'Troceo de los documentos', color: 'border-l-fuchsia-500' },
                { n: '24', titulo: 'Significado (embeddings)', color: 'border-l-violet-500' },
                { n: '62', titulo: 'Búsqueda', color: 'border-l-sky-500' },
                { n: '41', titulo: 'Reordenador', color: 'border-l-emerald-500' },
                { n: '45', titulo: 'Umbrales del «no sé»', color: 'border-l-amber-500' },
              ];
              const numero = (a: string) => a.split(' ')[0];
              const conteo: Record<string, number> = {};
              cfg.filas.forEach((f) => (conteo[f.donde_vive] = (conteo[f.donde_vive] || 0) + 1));
              const principal = Object.entries(conteo).sort((a, b) => b[1] - a[1])[0]?.[0];
              const excepciones = cfg.filas.filter((f) => f.donde_vive !== principal);
              const cambiadas = cfg.filas.filter((f) => f.efecto).length;
              return (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      ['Perillas', String(cfg.filas.length), `${cambiadas} cambiaron desde la medición anterior`],
                      ['Mediciones guardadas', String(cfg.mediciones), 'Contando la de hoy'],
                      [
                        'Medición anterior',
                        cfg.medicion_anterior ? cfg.medicion_anterior.slice(0, 10) : 'Ninguna',
                        cfg.medicion_anterior ? 'Contra esta se compara' : 'La de hoy es la línea base',
                      ],
                      ['Huellas', cfg.huella, `Documentos: ${cfg.huella_documentos || '—'}`],
                    ].map(([t, v, d]) => (
                      <div key={t} className="rounded-xl border border-border bg-surface p-4 space-y-1">
                        <p className="text-[11px] uppercase tracking-wider text-text-muted">{t}</p>
                        <p className="text-xl font-bold text-text">{v}</p>
                        <p className="text-[11px] text-text-muted">{d}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {ETAPAS.map((e, k) => {
                      const items = cfg.filas.filter((f) => numero(f.alimenta) === e.n);
                      if (items.length === 0) return null;
                      const indicador = items[0].alimenta.slice(e.n.length + 1);
                      return (
                        <div key={e.n} className={cn('rounded-xl border border-border border-l-4 bg-surface overflow-hidden', e.color)}>
                          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-surface-2/60">
                            <h3 className="text-sm font-bold text-text">
                              <span className="text-text-muted font-mono mr-2">{k + 1}</span>
                              {e.titulo}
                            </h3>
                            <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] text-text-muted">
                              Mueve el indicador <b className="text-text">{e.n}</b> · {indicador}
                            </span>
                          </div>
                          <table className="w-full text-sm">
                            <colgroup>
                              <col className="w-[44%]" />
                              <col className="w-[22%]" />
                              <col />
                            </colgroup>
                            <thead>
                              <tr className="text-left text-[11px] uppercase tracking-wider text-text-muted">
                                <th className="px-4 py-2 font-semibold">Perilla</th>
                                <th className="px-4 py-2 font-semibold">Valor</th>
                                <th className="px-4 py-2 font-semibold">Último cambio</th>
                              </tr>
                            </thead>
                            <tbody>
                              {items.map((f) => (
                                <tr key={f.id} className={cn('border-t border-border', f.efecto && 'bg-blue-500/5')} title={`Dónde vive: ${f.donde_vive}`}>
                                  <td className="px-4 py-2.5 text-text">{f.perilla}</td>
                                  <td className="px-4 py-2.5">
                                    <span className="inline-block rounded-md bg-surface-2 px-2 py-0.5 font-mono text-text">{fmt(f.valor)}</span>
                                    {f.unidad && <span className="ml-1.5 text-xs text-text-muted">{f.unidad}</span>}
                                  </td>
                                  <td className="px-4 py-2.5 text-xs">
                                    {!f.efecto ? (
                                      <span className="text-text-muted">Sin cambios</span>
                                    ) : (
                                      <div className="space-y-0.5">
                                        <p className="text-text">
                                          <span className="font-mono">{fmt(f.valor_anterior)}</span> → <span className="font-mono">{fmt(f.valor)}</span>
                                          <span className="text-text-muted"> · {f.cambio_el}</span>
                                        </p>
                                        {f.efecto.atribuible ? (
                                          <p className="text-text-muted">
                                            Acierto 5: <b className="text-text">{pts(f.efecto.acierto_5)}</b> · «No sé»:{' '}
                                            <b className="text-text">{pts(f.efecto.no_se)}</b>
                                          </p>
                                        ) : (
                                          <p className="text-amber-500">No se puede atribuir: {f.efecto.motivo}</p>
                                        )}
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-text-muted">
                    Dónde viven: <span className="font-mono">{principal}</span>
                    {excepciones.length > 0 &&
                      `, salvo ${excepciones.map((f) => `«${f.perilla}» (${f.donde_vive})`).join(', ')}`}
                    . Pasa el cursor sobre una fila para ver la suya.
                  </p>
                </>
              );
            })()
          )}
        </section>
      )}

      {pestana === 'golden' && (
        <section className="space-y-4">
          <div className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-3 space-y-1">
            <h2 className="text-base font-bold text-text">Golden set · evaluación de recuperación</h2>
            <p className="text-xs text-text-muted">
              El examen fijo con el que se mide el buscador, antes de calificarlo. Versión inicial: preguntas escritas por Claude,
              todavía no son de uso real.
            </p>
          </div>
          {!golden ? (
            <EmptyState titulo="Sin datos todavía" mensaje="Los datos de ejemplo no traen el Golden set; aparece con los datos reales." />
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  ['Con respuesta', String(golden.resumen.con_respuesta), `Meta ${golden.resumen.meta_con_fuente} con fuente`],
                  ['Sin respuesta', String(golden.resumen.sin_respuesta), 'Para probar el «no sé»'],
                  ['Del chat', String(golden.resumen.del_chat), 'Incluidas en las de arriba'],
                  [
                    'Reales de Juanse',
                    golden.resumen.reales_de_juanse == null ? '—' : String(golden.resumen.reales_de_juanse),
                    `Meta ${golden.resumen.meta_reales} · sin marcar todavía`,
                  ],
                ].map(([t, v, d]) => (
                  <div key={t} className="rounded-xl border border-border bg-surface p-4 space-y-1">
                    <p className="text-[11px] text-text-muted">{t}</p>
                    <p className="text-2xl font-bold text-text">{v}</p>
                    <p className="text-[11px] text-text-muted">{d}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface-2/50 p-3">
                <Select
                  etiqueta="Tema"
                  valor={gTema}
                  onChange={setGTema}
                  opciones={Array.from(new Set(golden.filas.map((f) => String(f.tema)))).map((t) => [t, t])}
                />
                <Select
                  etiqueta="Tipo"
                  valor={gTipo}
                  onChange={setGTipo}
                  opciones={[['con respuesta', 'Con respuesta'], ['sin respuesta', 'Sin respuesta']]}
                />
                <Select etiqueta="Origen" valor={gOrigen} onChange={setGOrigen} opciones={[['examen', 'Examen'], ['chat', 'Chat']]} />
                <button
                  type="button"
                  onClick={() => {
                    setGTema('');
                    setGTipo('');
                    setGOrigen('');
                  }}
                  className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
              <p className="text-[11px] text-text-muted">Mostrando {filasGolden.length} de {golden.filas.length} preguntas</p>

              {([
                ['con respuesta', 'Preguntas con respuesta', 'El fragmento de la fuente esperada debe aparecer entre los primeros.', 'border-l-teal-500'],
                ['sin respuesta', 'Preguntas sin respuesta', 'La respuesta no está en los documentos: el buscador debe decir «no sé».', 'border-l-amber-500'],
              ] as const).map(([tipo, titulo, ayuda, color]) => {
                const items = filasGolden.filter((f) => f.tipo === tipo);
                if (items.length === 0) return null;
                const conFuente = tipo === 'con respuesta';
                const corto = (ruta: string) => ruta.split('/').pop() || ruta;
                return (
                  <div key={tipo} className={cn('rounded-xl border border-border border-l-4 bg-surface overflow-hidden', color)}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 bg-surface-2/60">
                      <h3 className="text-sm font-bold text-text">
                        {titulo} <span className="ml-1 font-normal text-text-muted">· {items.length}</span>
                      </h3>
                      <p className="text-[11px] text-text-muted">{ayuda}</p>
                    </div>
                    <Desplazable>
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-[11px] uppercase tracking-wider text-text-muted">
                            <th className="px-4 py-2 font-semibold w-16">Id</th>
                            <th className="px-4 py-2 font-semibold">Pregunta</th>
                            <th className="px-4 py-2 font-semibold w-36">Tema</th>
                            {conFuente && <th className="px-4 py-2 font-semibold">Fuente esperada</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((f) => (
                            <tr key={f.id} className="border-t border-border align-top">
                              <td className="px-4 py-2.5 font-mono text-xs text-text-muted whitespace-nowrap">{f.id}</td>
                              <td className="px-4 py-2.5 text-text min-w-72">
                                {f.pregunta}
                                {f.origen === 'chat' && (
                                  <span className="ml-2 rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-500">
                                    chat
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-2.5 whitespace-nowrap">
                                <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-text-muted">{f.tema || '—'}</span>
                              </td>
                              {conFuente && (
                                <td className="px-4 py-2.5">
                                  <div className="flex flex-wrap gap-1">
                                    {f.fuentes.map((ruta) => (
                                      <span
                                        key={ruta}
                                        title={ruta}
                                        className="rounded-md border border-border px-2 py-0.5 font-mono text-[11px] text-text whitespace-nowrap"
                                      >
                                        {corto(ruta)}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </Desplazable>
                  </div>
                );
              })}
              <p className="text-[11px] text-text-muted">Pasa el cursor sobre una fuente para ver su ruta completa.</p>
            </>
          )}
        </section>
      )}

      <p className="text-[11px] text-text-muted">
        Teoría: {bloques.fuente?.teoria || '—'} · Estado: {bloques.fuente?.estado || '—'}
      </p>
    </div>
  );
};
