import React, { useEffect, useState } from 'react';
import { Gauge, Info, AlertTriangle } from 'lucide-react';
import { fetchSectionData } from '../../lib/DashboardDataSource';
import { cn } from '../../lib/utils';
import { DespuesBlock, type Despues } from './DespuesBlock';
import { ExplicacionIndicador } from '../common/ExplicacionIndicador';
import { ANTES_DE_CORRER } from '../../lib/explicacionesCostos';

// Bloque «Antes de correr» (contrato §17, decisiones A112 y A113).
// Versión mínima hecha por Claude; Gemini la mejora después (prompt 7 de la cola).

type Tamano = 'pequeno' | 'mediano' | 'grande';
interface Trio { minimo: number; tipico: number; maximo: number; freno?: number }
interface Fila {
  id: string;
  departamento: string;
  nombre: string;
  agentes: number;
  pasos: Trio;
  tokens: Trio;
  usd: { minimo: number; tipico: number };
  lo_corta_el_freno: boolean;
}
interface FrenteAReal {
  id: string;
  nombre: string;
  estimado_tipico: number;
  real_mediana: number;
  corridas: number;
  desvio_pct: number;
}
interface AntesDeCorrer {
  ejemplo: boolean;
  titulo: string;
  pregunta: string;
  tamanos: Tamano[];
  tamano_por_defecto: Tamano;
  base: { fuente: string; texto: string };
  por_tamano: Record<Tamano, { filas: Fila[]; total: { tokens: Trio; usd: { minimo: number; tipico: number } } }>;
  frente_a_real: FrenteAReal[];
  despues?: Despues;
  avisos: string[];
}

const NOMBRE_TAMANO: Record<Tamano, string> = { pequeno: 'Pequeño', mediano: 'Mediano', grande: 'Grande' };
// Definiciones del tamaño del encargo: las mismas que usa el Líder de cada
// departamento al planear (ejecutor_claude_code.py y lider-backend.md).
const AYUDA_TAMANO: Record<Tamano, { titulo: string; que: string; ejemplo: string; gasto: string }> = {
  pequeno: {
    titulo: 'Pequeño · un cambio acotado',
    que: 'Pocos archivos y sin rediseño.',
    ejemplo: 'agregar un endpoint, una validación o ajustar un componente.',
    gasto: 'Gasta menos: casi no se activan pasos opcionales y puede bastar un modelo más barato (Sonnet).',
  },
  mediano: {
    titulo: 'Mediano · varias piezas del mismo sistema',
    que: 'Toca varias partes que trabajan juntas, sin cambiar la forma del sistema.',
    ejemplo: 'un recurso nuevo con su tabla y su endpoint, o conectar un servicio externo.',
    gasto: 'Gasto medio: se activan algunos pasos opcionales. Es el tamaño por defecto.',
  },
  grande: {
    titulo: 'Grande · un rediseño o varias partes',
    que: 'Cambia la forma del sistema o varias partes a la vez.',
    ejemplo: 'cambiar la autenticación, una migración que cambia datos o cambiar de stack.',
    gasto: 'Gasta más: se pueden activar todos los pasos opcionales. El freno corta el máximo.',
  },
};

const n = (v: number) => v.toLocaleString('es-CO');
const usd = (v: number) => `≈ ${v.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;

export const AntesDeCorrerBlock: React.FC = () => {
  const [data, setData] = useState<AntesDeCorrer | null>(null);
  const [cargando, setCargando] = useState(true);
  const [tamano, setTamano] = useState<Tamano>('mediano');

  useEffect(() => {
    let vivo = true;
    fetchSectionData<any>('oficina-ai' as any, 'antes-de-correr').then((res: any) => {
      if (!vivo) return;
      setData(res ?? null);
      if (res?.tamano_por_defecto) setTamano(res.tamano_por_defecto);
      setCargando(false);
    });
    return () => { vivo = false; };
  }, []);

  if (cargando) return <div className="h-64 bg-surface-2 rounded-xl animate-pulse" />;
  if (!data?.por_tamano) return null;

  const actual = data.por_tamano[tamano];
  const total = actual.total;

  return (
    <section className="space-y-4" aria-labelledby="antes-de-correr-titulo">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id="antes-de-correr-titulo" className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <Gauge className="w-4 h-4" /> <ExplicacionIndicador explicacion={ANTES_DE_CORRER.titulo}>{data.titulo}</ExplicacionIndicador>
            {data.ejemplo && <span className="ml-1 px-1.5 py-0.5 rounded bg-surface-2 border border-border text-[10px] normal-case">ejemplo</span>}
          </h3>
          <p className="text-xs text-text-muted mt-1">{data.pregunta}</p>
        </div>
        <div role="radiogroup" aria-label="Tamaño del trabajo" className="flex rounded-lg border border-border text-xs">
          {data.tamanos.map((t, i) => (
            <div key={t} className="relative group">
              <button
                role="radio"
                aria-checked={t === tamano}
                aria-describedby={`ayuda-tamano-${t}`}
                onClick={() => setTamano(t)}
                className={cn(
                  'px-3 py-1.5 transition cursor-pointer',
                  i === 0 && 'rounded-l-lg',
                  i === data.tamanos.length - 1 && 'rounded-r-lg',
                  t === tamano ? 'bg-text text-surface font-semibold' : 'bg-surface text-text-muted hover:bg-surface-2'
                )}
              >
                {NOMBRE_TAMANO[t]}
              </button>
              <div
                id={`ayuda-tamano-${t}`}
                role="tooltip"
                className="pointer-events-none absolute right-0 top-full mt-2 z-20 w-72 p-3 rounded-lg border border-border bg-surface shadow-lg text-left opacity-0 translate-y-1 transition group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0"
              >
                <span className="block font-semibold text-text mb-1">{AYUDA_TAMANO[t].titulo}</span>
                <span className="block text-text-muted leading-relaxed">{AYUDA_TAMANO[t].que}</span>
                <span className="block text-text-faint mt-1.5 leading-relaxed">Ejemplo: {AYUDA_TAMANO[t].ejemplo}</span>
                <span className="block text-text-faint mt-1.5 leading-relaxed">{AYUDA_TAMANO[t].gasto}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tres tarjetas: claro → medio → oscuro (distinta luminosidad, no solo color) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {([
          ['Mínimo', 'Si todo sale a la primera', total.tokens.minimo, usd(total.usd.minimo), 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900'],
          ['Típico', 'Lo más probable', total.tokens.tipico, usd(total.usd.tipico), 'bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-800'],
          ['Máximo', 'Peor caso, con el freno puesto', total.tokens.maximo, 'tope de seguridad', 'bg-rose-200 dark:bg-rose-900/50 border-rose-400 dark:border-rose-700'],
        ] as const).map(([titulo, ayuda, tokens, sub, clase]) => (
          <div key={titulo} className={cn('p-4 rounded-xl border shadow-xs', clase)}>
            <span className="text-[10px] uppercase tracking-wider text-text-muted block"><ExplicacionIndicador explicacion={ANTES_DE_CORRER[{ Mínimo: 'minimo', Típico: 'tipico', Máximo: 'maximo' }[titulo]]}>{titulo}</ExplicacionIndicador></span>
            <span className="font-mono font-bold text-xl text-text block">{n(tokens)}</span>
            <span className="text-[11px] text-text-muted block">tokens · {sub}</span>
            <span className="text-[10px] text-text-faint block mt-1">{ayuda}</span>
          </div>
        ))}
      </div>

      {/* Tabla por departamento */}
      <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 text-text-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 font-semibold"><ExplicacionIndicador explicacion={ANTES_DE_CORRER.departamento}>Departamento</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold text-right"><ExplicacionIndicador explicacion={ANTES_DE_CORRER.agentes}>Agentes</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold text-right"><ExplicacionIndicador explicacion={ANTES_DE_CORRER.minimo}>Mínimo</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold text-right"><ExplicacionIndicador explicacion={ANTES_DE_CORRER.tipico}>Típico</ExplicacionIndicador></th>
                <th className="px-4 py-3 font-semibold text-right"><ExplicacionIndicador explicacion={ANTES_DE_CORRER.maximo}>Máximo</ExplicacionIndicador></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {actual.filas.map((f) => (
                <tr key={f.id} className="hover:bg-surface-2/60 transition">
                  <td className="px-4 py-3 text-text">
                    <span className="font-medium">{f.departamento}</span>
                    <span className="block text-[10px] text-text-faint">{f.nombre}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-right text-text-muted">{f.agentes}</td>
                  <td className="px-4 py-3 font-mono text-right text-text">{n(f.tokens.minimo)}</td>
                  <td className="px-4 py-3 font-mono text-right font-bold text-text">{n(f.tokens.tipico)}</td>
                  <td className="px-4 py-3 font-mono text-right text-text">
                    {n(f.tokens.maximo)}
                    {f.lo_corta_el_freno && (
                      <span title="Sin freno costaría más; el tope lo corta aquí" className="inline-flex ml-1 align-middle">
                        <AlertTriangle className="w-3 h-3 text-rose-500" aria-label="lo corta el freno" />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Estimado frente a real: solo con datos de antes de A114 (sin «despues») */}
      {!data.despues && <div>
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-2">Estimado frente a real</h4>
        {data.frente_a_real.length === 0 ? (
          <p className="text-xs text-text-muted p-3 rounded-xl border border-dashed border-border">Sin corridas reales todavía.</p>
        ) : (
          <ul className="space-y-1 text-xs">
            {data.frente_a_real.map((r) => (
              <li key={r.id} className="flex flex-wrap gap-x-3 font-mono text-text">
                <span className="font-sans font-medium">{r.nombre}</span>
                <span>estimado {n(r.estimado_tipico)}</span>
                <span>real {n(r.real_mediana)} ({r.corridas} corridas)</span>
                <span className={r.desvio_pct > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}>
                  {r.desvio_pct > 0 ? '+' : ''}{r.desvio_pct.toLocaleString('es-CO')} %
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>}

      {/* Avisos: siempre visibles */}
      <div className="flex items-start gap-2 p-3.5 rounded-xl border border-border bg-surface-2 text-xs text-text-muted">
        <Info className="w-4 h-4 text-text-faint shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p>{data.base.texto}</p>
          {data.avisos.map((a, i) => <p key={i}>{a}</p>)}
        </div>
      </div>

      {/* Después (A114): lo pronosticado frente a lo real, y cómo se ajusta */}
      {data.despues && (
        <div className="pt-5 border-t border-border">
          <DespuesBlock d={data.despues} />
        </div>
      )}
    </section>
  );
};
