// Dashboard 21 · RAG Documentación (BORRADOR hecho por Claude como excepción de zona; Gemini lo mejora con el branding).
// Solo números: los 44 indicadores del RAG de documentos y la tabla de calificación. La teoría vive en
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
  const [pestana, setPestana] = useState<'indicadores' | 'tabla'>('indicadores');
  const [fEstado, setFEstado] = useState('');
  const [fPrioridad, setFPrioridad] = useState('');
  const [fFamilia, setFFamilia] = useState('');
  const [busca, setBusca] = useState('');
  const [soloPendientes, setSoloPendientes] = useState(false);
  const [tCalif, setTCalif] = useState('');
  const [tEstrato, setTEstrato] = useState('');
  const [tVeredicto, setTVeredicto] = useState('');
  const [tFallo, setTFallo] = useState('');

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

      <div role="tablist" className="flex gap-1 border-b border-border">
        {(['indicadores', 'tabla'] as const).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={pestana === p}
            onClick={() => setPestana(p)}
            className={cn(
              'px-4 py-2 text-sm font-semibold border-b-2 -mb-px cursor-pointer',
              pestana === p ? 'border-action text-text' : 'border-transparent text-text-muted hover:text-text'
            )}
          >
            {p === 'indicadores' ? 'Indicadores' : 'Tabla'}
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
          <p className="text-[11px] text-text-muted">Mostrando {filas.length} de {bloques.tabla.filas.length} filas</p>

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
        </section>
      )}

      <p className="text-[11px] text-text-muted">
        Teoría: {bloques.fuente?.teoria || '—'} · Estado: {bloques.fuente?.estado || '—'}
      </p>
    </div>
  );
};
