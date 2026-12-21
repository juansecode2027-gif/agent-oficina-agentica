// Dashboard 21 · RAG Documentación (BORRADOR hecho por Claude como excepción de zona; Gemini lo mejora con el branding).
// Solo números: los 44 indicadores del RAG de documentos y los resultados del examen y el Golden set. La teoría vive en
// Documentación/RAG/Documentación RAG/. Contrato: 2-contrato/dashboard.md §16. Todo texto se pinta como texto, nunca como HTML.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { useRagNavStore, PestanaRag } from '../lib/ragNav';
import { EmptyState } from '../components/common/EmptyState';
import { ExplicacionIndicador, type Explicacion } from '../components/common/ExplicacionIndicador';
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
  explicacion?: Explicacion | null;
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

// ---------------------------------------------------------------- Manual de uso (texto fijo; los números viven en las otras pestañas)
interface PasoManual {
  titulo: string;
  hacer: string;
  porque: string;
  para: string;
}
interface SeccionManual {
  id: string;
  icono: string;
  titulo: string;
  subtitulo: string;
  color: string;
  pasos: PasoManual[];
}

const MANUAL: SeccionManual[] = [
  {
    id: 'm-indicadores',
    icono: '📊',
    titulo: 'Pestaña Indicadores',
    subtitulo: 'El estado del checklist: los 44 indicadores de un RAG de documentos, en 8 familias.',
    color: 'border-l-fuchsia-500',
    pasos: [
      {
        titulo: 'Lee las tarjetas de arriba (KPI)',
        hacer: 'Mira los seis números principales (KPI, Key Performance Indicator: indicador clave) y compáralos con su meta.',
        porque: 'Son el resumen de la salud del buscador. Una tarjeta lejos de su meta es el primer aviso de un problema.',
        para: 'Saber en segundos si hay que actuar o si todo va bien.',
      },
      {
        titulo: 'Revisa el conteo por estado',
        hacer: 'Mira cuántos indicadores están Cumplido, Pendiente, Puede esperar o Antes de un cliente.',
        porque: 'Muestra cuánto falta del checklist. «Pendiente» es lo que se necesita hoy; lo demás puede esperar.',
        para: 'Ordenar el trabajo: primero lo pendiente de hoy.',
      },
      {
        titulo: 'Filtra «Solo pendientes» y prioridad crítica',
        hacer: 'Activa «Solo pendientes» y elige la prioridad «crítica».',
        porque: 'No todos los indicadores pesan igual: un crítico sin cumplir rompe la confianza en el buscador.',
        para: 'Tener una lista corta de trabajo, de lo más importante a lo menos.',
      },
      {
        titulo: 'Abre las familias en orden',
        hacer: 'Recorre las familias de la 1 a la 8. Cada una es una etapa del pipeline (la cadena de pasos: definir, preparar datos, buscar, responder…).',
        porque: 'Un problema en una etapa temprana arrastra a las siguientes: si los datos están mal, la búsqueda falla aunque esté bien hecha.',
        para: 'Arreglar en el orden correcto, desde la entrada hasta la salida.',
      },
      {
        titulo: 'Lee el detalle de cada estado',
        hacer: 'Bajo cada estado hay una frase con lo que falta exactamente.',
        porque: 'El estado dice «pendiente»; el detalle dice qué hacer.',
        para: 'Convertir el indicador en una tarea concreta.',
      },
    ],
  },
  {
    id: 'm-resultados',
    icono: '📋',
    titulo: 'Pestaña Resultados del examen',
    subtitulo: 'La nota de hoy, pregunta por pregunta, calificada por código.',
    color: 'border-l-orange-500',
    pasos: [
      {
        titulo: 'Mira la barra de cada bloque',
        hacer: 'Compara el porcentaje de «¿Encontró la fuente correcta?» y de «¿Dijo «no sé» cuando debía?».',
        porque: 'Son las dos habilidades del buscador: encontrar lo que existe (hit rate@k, que la documentación llama Recall@k: acierto entre los k primeros) y no inventar lo que no existe (abstención).',
        para: 'Saber cuál de las dos está fallando antes de buscar la causa.',
      },
      {
        titulo: 'Busca las filas en rojo',
        hacer: 'Las preguntas incorrectas tienen fondo rojo suave. Usa el filtro «Veredicto final: Incorrecto» para verlas solas.',
        porque: 'El porcentaje no dice por qué se falla; cada fila roja es un caso real que sí lo muestra.',
        para: 'Pasar del número al caso concreto.',
      },
      {
        titulo: 'Lee «Dónde falló»',
        hacer: 'Cada fila roja dice si falló en la Búsqueda, en los Datos o en la Respuesta.',
        porque: 'La causa decide el arreglo: un dato viejo se corrige en el documento; una búsqueda mal ordenada se corrige con una perilla.',
        para: 'Elegir entre mover una perilla o corregir un documento.',
      },
      {
        titulo: 'Pasa el cursor sobre la fila',
        hacer: 'Verás los fragmentos (chunks: trozos de documento) que trajo el buscador en lugar del correcto.',
        porque: 'Lo que trajo muestra el patrón: documentos viejos, documentos muy parecidos o fragmentos cortados a la mitad.',
        para: 'Formular una hipótesis antes de mover nada.',
      },
      {
        titulo: 'Revisa las fases que todavía no se miden',
        hacer: 'Mira el bloque gris punteado: generación (7), juez LLM (8) y revisión humana (10).',
        porque: 'Hoy solo se mide la búsqueda. La respuesta redactada (fidelidad, relevancia, alucinaciones) aún no tiene nota.',
        para: 'No confundir «busca bien» con «responde bien».',
      },
      {
        titulo: 'Abre las 25 columnas cuando necesites todo',
        hacer: 'El botón «Ver las 25 columnas» muestra la tabla de calificación completa del documento original.',
        porque: 'La vista resumida oculta columnas para leer rápido; la completa sirve para auditar.',
        para: 'Revisar un caso a fondo o compararlo con la teoría.',
      },
    ],
  },
  {
    id: 'm-golden',
    icono: '🏆',
    titulo: 'Pestaña Golden set',
    subtitulo: 'El examen fijo (golden set) con el que se mide el buscador, antes de calificarlo.',
    color: 'border-l-teal-500',
    pasos: [
      {
        titulo: 'Mira el resumen de arriba',
        hacer: 'Cuenta las preguntas con respuesta, sin respuesta, del chat y reales.',
        porque: 'Un examen es tan bueno como sus preguntas. La meta es 50 con fuente y 30 reales.',
        para: 'Saber cuánto puedes confiar en los porcentajes de las otras pestañas.',
      },
      {
        titulo: 'Revisa las preguntas con respuesta y su fuente',
        hacer: 'Comprueba que la fuente esperada sea el documento vigente que de verdad responde.',
        porque: 'Si la fuente esperada está mal o es un documento viejo, el examen castiga al buscador sin razón.',
        para: 'Mantener un examen correcto: un examen con errores mide mal.',
      },
      {
        titulo: 'Revisa las preguntas sin respuesta',
        hacer: 'Son preguntas cuya respuesta no está en los documentos.',
        porque: 'Prueban que el buscador no invente. Sin ellas, un buscador que responde todo parecería perfecto.',
        para: 'Medir la abstención: que diga «no sé» cuando corresponde.',
      },
      {
        titulo: 'Filtra por tema',
        hacer: 'Elige un tema y mira cuántas preguntas tiene.',
        porque: 'Un tema con pocas preguntas da un resultado poco confiable; un tema que falla entero apunta a esos documentos.',
        para: 'Detectar huecos y agregar preguntas donde faltan.',
      },
      {
        titulo: 'Suma preguntas reales',
        hacer: 'Agrega las preguntas que de verdad le harías al buscador.',
        porque: 'Las preguntas escritas por Claude no reflejan cómo preguntas tú. Ajustar el buscador a ellas es sobreajuste (overfitting).',
        para: 'Que mejorar el examen signifique mejorar el uso real.',
      },
      {
        titulo: 'No cambies el examen a mitad de un ciclo',
        hacer: 'Agrega o corrige preguntas en un ciclo propio, sin mover perillas a la vez.',
        porque: 'Si cambian el examen y una perilla juntos, no sabes cuál movió el resultado.',
        para: 'Que cada comparación sea justa.',
      },
    ],
  },
  {
    id: 'm-configuracion',
    icono: '⚙️',
    titulo: 'Pestaña Configuración del pipeline',
    subtitulo: 'Las perillas (hiperparámetros) con las que se midió y qué pasó al moverlas.',
    color: 'border-l-blue-500',
    pasos: [
      {
        titulo: 'Mira la medición anterior',
        hacer: 'La tarjeta «Medición anterior» dice contra qué se compara. Si dice «Ninguna», la de hoy es la línea base (baseline: el punto de partida).',
        porque: 'Un número solo significa algo comparado con otro.',
        para: 'Saber contra qué estás comparando.',
      },
      {
        titulo: 'Recorre las etapas en orden',
        hacer: 'Troceo → Significado (embeddings) → Búsqueda → Reordenador → Umbrales del «no sé».',
        porque: 'Es el orden del pipeline: cada etapa recibe lo que produjo la anterior.',
        para: 'Entender dónde actúa cada perilla y a qué indicador mueve.',
      },
      {
        titulo: 'Lee «Último cambio»',
        hacer: 'Muestra el valor anterior → el actual, la fecha y el efecto en el acierto (▲ sube, ▼ baja).',
        porque: 'Es la prueba de si el cambio ayudó o no.',
        para: 'Decidir si el cambio se queda o se revierte.',
      },
      {
        titulo: 'Si dice «No se puede atribuir», no concluyas',
        hacer: 'Mira el motivo: cambiaron varias perillas o cambiaron también los documentos.',
        porque: 'El efecto está mezclado y no se puede saber cuál causa lo produjo.',
        para: 'No quedarte con un cambio que en realidad no ayudó.',
      },
      {
        titulo: 'Usa las huellas',
        hacer: 'Una huella es un código corto que cambia si cambia cualquier perilla o cualquier documento.',
        porque: 'Dos mediciones con la misma huella se hicieron en las mismas condiciones.',
        para: 'Comprobar de un vistazo si una comparación es justa.',
      },
    ],
  },
  {
    id: 'm-ciclo',
    icono: '🔁',
    titulo: 'El ciclo de mejora: una perilla por vez',
    subtitulo: 'Cómo se usan las cuatro pestañas juntas para mejorar el buscador.',
    color: 'border-l-indigo-500',
    pasos: [
      {
        titulo: 'Mira qué indicador está bajo la meta',
        hacer: 'En Indicadores, busca la tarjeta o el indicador más lejos de su meta.',
        porque: 'Se trabaja sobre un problema medido, no sobre una impresión.',
        para: 'Elegir el objetivo de este ciclo.',
      },
      {
        titulo: 'Ve qué preguntas fallan y dónde',
        hacer: 'En Resultados del examen, filtra las incorrectas y lee «Dónde falló».',
        porque: 'El síntoma está en los casos concretos, no en el porcentaje.',
        para: 'Diagnosticar la causa.',
      },
      {
        titulo: 'Elige una sola perilla según el síntoma',
        hacer: 'Usa la tabla «Qué perilla mover según el síntoma» de abajo.',
        porque: 'Cambiar una sola cosa (ablación) es la única forma de saber qué produjo el efecto.',
        para: 'Saber con certeza qué funcionó.',
      },
      {
        titulo: 'Cámbiala y vuelve a medir',
        hacer:
          'Edita el valor en 3-claude/rag/corpus/biblioteca-oficina.json y corre ~/rag-gpu-venv/Scripts/python.exe -I 3-claude/rag/dashboard_rag.py. Si tocaste el troceo o el modelo de embeddings, reindexa antes: el actualizador no detecta el cambio de tamaño de fragmento.',
        porque: 'La medición nueva queda guardada con fecha, perillas y huellas.',
        para: 'Tener el antes y el después lado a lado.',
      },
      {
        titulo: 'Compara y decide',
        hacer: 'En Configuración del pipeline: si el acierto subió, el cambio se queda; si bajó o quedó igual, vuelve al valor anterior.',
        porque: 'Un cambio que no mejora agrega complejidad sin beneficio.',
        para: 'Que el buscador solo acumule mejoras probadas.',
      },
    ],
  },
];

const SINTOMAS: [string, string, string, string][] = [
  ['El fragmento correcto está entre los 8 pero no entre los 5', 'Reordenador (candidatos) o mezcla RRF', 'Más candidatos; ajustar la mezcla', 'Más lento'],
  ['El fragmento correcto no aparece ni entre los 8', 'Troceo (tamaño o solape) o modelo de embeddings', 'Fragmentos más grandes u otro modelo', 'Reindexar; puede empeorar otras preguntas'],
  ['Falla una pregunta con un código exacto (A39, P58)', 'Mezcla RRF', 'Más peso a las palabras exactas', 'Pierde preguntas dichas con otras palabras'],
  ['Responde cuando debía decir «no sé»', 'Umbral de parecido o de nota del reordenador', 'Subirlo', 'Dice «no sé» en preguntas que sí sabía'],
  ['Dice «no sé» en preguntas con respuesta', 'Los mismos umbrales', 'Bajarlo', 'Vuelve a responder lo que no sabe'],
  ['Falla por un documento viejo («Datos»)', 'Ninguna perilla', 'Corregir el documento o marcarlo como reemplazado', '—'],
];

const GLOSARIO: [string, string][] = [
  ['RAG (Retrieval-Augmented Generation)', 'Buscar primero en los documentos y responder con lo encontrado, citando la fuente.'],
  ['Chunk (fragmento)', 'Trozo de documento que se guarda y se busca por separado.'],
  ['Embeddings', 'Números que representan el significado de un texto; permiten buscar por sentido y no solo por palabras.'],
  ['Hit rate@k (Recall@k)', 'Porcentaje de preguntas cuyo fragmento correcto sale entre los k primeros. La documentación RAG y los indicadores 31, 41 y 62 lo llaman Recall@k; cuando una pregunta tiene varias fuentes correctas, basta con que aparezca una, y eso en rigor es el hit rate.'],
  ['Reordenador (reranker)', 'Segundo lector que relee los mejores candidatos y los ordena de nuevo.'],
  ['RRF (Reciprocal Rank Fusion)', 'Forma de mezclar la búsqueda por palabras y la búsqueda por significado.'],
  ['Abstención («no sé»)', 'Que el buscador no responda cuando la respuesta no está en los documentos.'],
  ['Golden set', 'El examen fijo: preguntas con su respuesta o fuente esperada.'],
  ['Hiperparámetro (perilla)', 'Ajuste que fija el ingeniero antes de medir.'],
  ['Ablación', 'Cambiar una sola perilla y medir qué pasa.'],
  ['Línea base (baseline)', 'La primera medición, contra la que se compara todo.'],
  ['Sobreajuste (overfitting)', 'Ajustar el buscador a las preguntas del examen y no a las reales.'],
  ['Huella', 'Código corto que cambia si cambia cualquier perilla o documento.'],
];

const ManualDeUso: React.FC = () => {
  const ir = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const indice = [...MANUAL.map((m) => [m.id, `${m.icono} ${m.titulo}`]), ['m-sintomas', '🎛️ Qué perilla mover'], ['m-glosario', '📖 Glosario']];
  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-5 space-y-2">
        <h2 className="text-lg font-bold text-text">Manual de uso</h2>
        <p className="text-sm text-text-muted max-w-3xl">
          Guía paso a paso para leer este dashboard y mejorar el buscador. Cada paso dice <b className="text-text">qué hacer</b>,{' '}
          <b className="text-text">por qué importa</b> y <b className="text-text">para qué sirve</b>. Los términos técnicos van con su explicación entre
          paréntesis.
        </p>
        <nav aria-label="Índice del manual" className="flex flex-wrap gap-2 pt-2">
          {indice.map(([id, t]) => (
            <button
              key={id}
              type="button"
              onClick={() => ir(id)}
              className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-text hover:bg-surface-2 cursor-pointer"
            >
              {t}
            </button>
          ))}
        </nav>
      </div>

      {MANUAL.map((m, k) => (
        <article key={m.id} id={m.id} className={cn('scroll-mt-24 rounded-xl border border-border border-l-4 bg-surface overflow-hidden', m.color)}>
          <header className="px-5 py-4 bg-surface-2/60">
            <p className="text-[11px] font-mono uppercase tracking-wider text-text-muted">Parte {k + 1}</p>
            <h3 className="text-base font-bold text-text">
              {m.icono} {m.titulo}
            </h3>
            <p className="text-xs text-text-muted">{m.subtitulo}</p>
          </header>
          <ol className="divide-y divide-border">
            {m.pasos.map((p, i) => (
              <li key={p.titulo} className="flex gap-4 px-5 py-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-text">{i + 1}</span>
                <div className="space-y-2 min-w-0">
                  <h4 className="text-sm font-semibold text-text">{p.titulo}</h4>
                  <dl className="grid gap-1.5 text-xs sm:grid-cols-[8.5rem_1fr]">
                    <dt className="font-semibold text-text-muted">Qué hacer</dt>
                    <dd className="text-text break-words">{p.hacer}</dd>
                    <dt className="font-semibold text-amber-500">Por qué importa</dt>
                    <dd className="text-text break-words">{p.porque}</dd>
                    <dt className="font-semibold text-emerald-500">Para qué sirve</dt>
                    <dd className="text-text break-words">{p.para}</dd>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </article>
      ))}

      <article id="m-sintomas" className="scroll-mt-24 rounded-xl border border-border border-l-4 border-l-violet-500 bg-surface overflow-hidden">
        <header className="px-5 py-4 bg-surface-2/60">
          <p className="text-[11px] font-mono uppercase tracking-wider text-text-muted">Referencia</p>
          <h3 className="text-base font-bold text-text">🎛️ Qué perilla mover según el síntoma</h3>
          <p className="text-xs text-text-muted">El síntoma lo ves en Resultados del examen; la perilla, en Configuración del pipeline.</p>
        </header>
        <Desplazable>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-text-muted">
                {['Lo que ves', 'Perilla que se prueba', 'Hacia dónde', 'Qué se arriesga'].map((c) => (
                  <th key={c} className="px-5 py-2 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SINTOMAS.map((f) => (
                <tr key={f[0]} className="border-t border-border align-top">
                  <td className="px-5 py-2.5 text-text font-medium min-w-56">{f[0]}</td>
                  <td className="px-5 py-2.5 text-text min-w-44">{f[1]}</td>
                  <td className="px-5 py-2.5 text-text-muted min-w-40">{f[2]}</td>
                  <td className="px-5 py-2.5 text-text-muted min-w-40">{f[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Desplazable>
        <p className="px-5 py-3 border-t border-border text-xs text-text-muted">
          Los dos umbrales del «no sé» tiran en sentidos opuestos: si subes uno, vigila los «falsos no sé» (preguntas con respuesta que salieron
          con «no sé»).
        </p>
      </article>

      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-5 space-y-1">
        <h3 className="text-sm font-bold text-text">⚠️ La advertencia más importante: no ajustes a la medida del examen</h3>
        <p className="text-xs text-text max-w-3xl">
          Hoy las preguntas las escribió Claude. Si mueves perillas hasta que este examen dé 95 %, puedes estar ajustando el buscador a estas
          preguntas y no a las tuyas (sobreajuste). Por eso el primer paso del checklist es juntar 30 preguntas reales; después se mueven
          perillas.
        </p>
      </div>

      <article id="m-glosario" className="scroll-mt-24 rounded-xl border border-border border-l-4 border-l-slate-400 bg-surface overflow-hidden">
        <header className="px-5 py-4 bg-surface-2/60">
          <p className="text-[11px] font-mono uppercase tracking-wider text-text-muted">Referencia</p>
          <h3 className="text-base font-bold text-text">📖 Glosario</h3>
        </header>
        <dl className="divide-y divide-border">
          {GLOSARIO.map(([t, d]) => (
            <div key={t} className="grid gap-1 px-5 py-2.5 text-xs sm:grid-cols-[16rem_1fr]">
              <dt className="font-semibold text-text">{t}</dt>
              <dd className="text-text-muted">{d}</dd>
            </div>
          ))}
        </dl>
      </article>
    </section>
  );
};

export const RagDocumentacionPage: React.FC<{ isAiEngMode?: boolean }> = ({ isAiEngMode = false }) => {
  const { setActiveRoute } = useDashboardStore();
  const alcance = isAiEngMode ? 'ai-engineering' : 'oficina-ai';
  const [datos, setDatos] = useState<Datos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [pestana, setPestana] = useState<PestanaRag>(() => useRagNavStore.getState().pedida ?? 'indicadores');
  // Pestaña pedida desde el menú «RAG · Buscador» (Indicadores, Golden set, Manual)
  const pestanaPedida = useRagNavStore((st) => st.pedida);
  const limpiarPedida = useRagNavStore((st) => st.limpiar);
  useEffect(() => {
    if (pestanaPedida) {
      setPestana(pestanaPedida);
      limpiarPedida();
    }
  }, [pestanaPedida]);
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

      <div role="tablist" className="flex flex-wrap gap-3 rounded-2xl border border-border bg-surface-2/50 p-2">
        {(['indicadores', 'tabla', 'golden', 'configuracion', 'manual'] as const).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={pestana === p}
            onClick={() => setPestana(p)}
            className={cn(
              'flex-1 min-w-40 rounded-xl px-3 py-4 text-sm sm:text-lg font-extrabold tracking-wide cursor-pointer transition-all',
              pestana === p
                ? p === 'indicadores'
                  ? 'bg-gradient-to-r from-fuchsia-500 to-violet-600 text-white shadow-lg shadow-fuchsia-500/40 ring-2 ring-white/30'
                  : p === 'tabla'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-lg shadow-orange-500/40 ring-2 ring-white/30'
                    : p === 'golden'
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-black shadow-lg shadow-teal-500/40 ring-2 ring-white/30'
                      : p === 'configuracion'
                        ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-lg shadow-blue-500/40 ring-2 ring-white/30'
                        : 'bg-gradient-to-r from-indigo-500 to-slate-700 text-white shadow-lg shadow-indigo-500/40 ring-2 ring-white/30'
                : 'bg-surface text-text border border-border hover:scale-[1.02] hover:border-white/40'
            )}
          >
            {p === 'indicadores' ? '📊 Indicadores' : p === 'tabla' ? '📋 Resultados del examen' : p === 'golden' ? '🏆 Golden set' : p === 'configuracion' ? '⚙️ Configuración del pipeline' : '📖 Manual de uso'}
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
          <p className="text-[11px] text-text-muted">
            Mostrando {indicadores.length} de {bloques.indicadores.length} indicadores
            {bloques.indicadores.some((i) => i.explicacion) && <> · pasa el mouse sobre un nombre (ⓘ) para ver qué significa</>}
          </p>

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
                            <td className="px-2 py-2 font-semibold text-text">
                              <ExplicacionIndicador explicacion={i.explicacion}>{i.indicador}</ExplicacionIndicador>
                            </td>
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
              entre dos mediciones, el efecto no se puede atribuir.{' '}
              <button type="button" onClick={() => setPestana('manual')} className="font-semibold text-blue-500 underline cursor-pointer">
                ¿Cómo se usa? Ver el manual
              </button>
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

      {pestana === 'manual' && <ManualDeUso />}

      <p className="text-[11px] text-text-muted">
        Teoría: {bloques.fuente?.teoria || '—'} · Estado: {bloques.fuente?.estado || '—'}
      </p>
    </div>
  );
};
