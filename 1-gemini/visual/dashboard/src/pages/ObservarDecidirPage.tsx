// «Observar y decidir» (A119): una sola pantalla para el buscador. Junta RAG Observability (los 7 temas, con sus
// acciones reales) y Modo análisis (la decisión de cada tema, A118). Maqueta aprobada por Juanse (v4):
// https://claude.ai/artifact/4TUH7Zhf2uYSHHMiHHt1DA · Construida por Claude por excepción de zona; Gemini la pule.
// Tres zonas que se leen en orden: ① Elige un tema · ② Observa qué pasa · ③ Decide.
// Todo texto que llega del servidor se pinta como texto. Nada se guarda en el navegador.
import React, { useEffect, useState } from 'react';
import { ArrowLeft, Lock, Moon, RefreshCw, Scale, Sun } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { useRagNavStore, type PestanaRag } from '../lib/ragNav';
import {
  cargarInforme,
  COMBINACION_DE_TEMA,
  type CombinacionAnalisis,
  type EstadoCombinacion,
  type IdCombinacion,
  type InformeAnalisis,
  type NumeroTema,
  RUTA_INFORME_MD,
  useModoAnalisisStore,
} from '../lib/modoAnalisis';
import { CuerpoTema, Numero, type Salud, useObservabilidad } from '../components/chat-rag/ObservabilidadRag';
import { tiempo } from '../components/chat-rag/TrazasRag';
import { FranjaAlertas, valor } from '../components/chat-rag/EnVivoRag';
import { cn } from '../lib/utils';

// --- Los 7 temas: nombre, término técnico y su ficha (qué significa · por qué es importante · para qué se usa) ---

interface MetaTema {
  n: NumeroTema;
  grupo?: string;
  nombre: string;
  tecnico: string;
  paraQue: string;
  ficha: { significa: string; importa: string; usa: string };
}

const TEMAS: MetaTema[] = [
  {
    n: 1,
    grupo: 'A · Uso y opinión',
    nombre: 'Uso',
    tecnico: 'usage',
    paraQue: 'Cuántas búsquedas hiciste en el buscador y cuánto tardó en responder.',
    ficha: {
      significa: 'cuántas veces se usó el buscador en los últimos días, cuántas terminaron en «no sé» y cuánto tardó.',
      importa: 'sin uso real no hay de dónde sacar conclusiones: las demás cifras pesan según cuánto se usa.',
      usa: 'para decidir si vale la pena gastar en medir (por ejemplo, correr el juez) y para ver si el buscador es lento.',
    },
  },
  {
    n: 2,
    nombre: 'Opinión',
    tecnico: 'user feedback',
    paraQue: 'Tus votos a favor y en contra a las respuestas del chat.',
    ficha: {
      significa: 'los 👍 y 👎 que diste a las búsquedas en el chat.',
      importa: 'es tu opinión directa, sin juez de por medio: dice si las respuestas te sirven de verdad.',
      usa: 'para encontrar respuestas flojas: cada 👎 abre un fallo en el ciclo de mejora.',
    },
  },
  {
    n: 3,
    grupo: 'B · Calidad',
    nombre: 'Calidad de búsqueda',
    tecnico: 'retrieval quality',
    paraQue: 'El examen (golden set) mide si la fuente correcta aparece entre los primeros resultados.',
    ficha: {
      significa: 'de las preguntas del examen, en cuántas el buscador trajo la fuente correcta entre los primeros resultados.',
      importa: 'si no encuentra la fuente, la respuesta sale mal aunque el modelo sea muy bueno: es la base de todo el RAG.',
      usa: 'para saber qué arreglar primero (documentos, índice o perillas) y para comprobar que un cambio no rompió nada.',
    },
  },
  {
    n: 4,
    nombre: '«No sé» por revisar',
    tecnico: 'abstention',
    paraQue: 'Cada vez que el buscador dijo «no sé», para que digas qué era.',
    ficha: {
      significa: 'las búsquedas en las que el buscador no encontró nada y lo dijo, todavía sin clasificar.',
      importa: 'un «no sé» honesto es bueno; uno injusto es un hueco en la documentación o un fallo del buscador.',
      usa: 'para decidir qué documento escribir o qué fallo abrir: lo clasificas como bien dicho, falta un documento o debió encontrarla.',
    },
  },
  {
    n: 5,
    nombre: 'Revisión humana',
    tecnico: 'human review',
    paraQue: 'Tú calificas búsquedas reales y, aparte, la hoja a ciegas para calibrar al juez.',
    ficha: {
      significa: 'tu nota sobre búsquedas reales (correcta o incorrecta) y la hoja a ciegas que compara tu criterio con el del juez.',
      importa: 'es la medida de verdad: sin tu revisión no se sabe si el juez LLM piensa como tú.',
      usa: 'para calibrar el juez (meta: coincidir el 85 %) y para abrir fallos cuando una respuesta está mal.',
    },
  },
  {
    n: 6,
    grupo: 'C · Mejora y versiones',
    nombre: 'Ciclo de mejora',
    tecnico: 'improvement loop',
    paraQue: 'Los fallos abiertos, los arreglados y los comprobados con un examen nuevo.',
    ficha: {
      significa: 'cada fallo que apareció (un 👎, una revisión incorrecta, un «no sé» injusto) y en qué paso va.',
      importa: 'observar sin arreglar no mejora el buscador: aquí se ve si el ciclo se cierra.',
      usa: 'para marcar un fallo como arreglado y, con un examen medido después, como comprobado.',
    },
  },
  {
    n: 7,
    nombre: 'Versiones',
    tecnico: 'versioning',
    paraQue: 'Documentos reemplazados que ya no se usan para responder, y el examen antes y después de un cambio.',
    ficha: {
      significa: 'qué documentos quedaron vencidos en el índice y cómo cambió el examen con el último cambio.',
      importa: 'un cambio puede subir el promedio y aun así romper preguntas que antes acertaban.',
      usa: 'para decidir si te quedas con un cambio o lo deshaces, y para reindexar cuando hace falta.',
    },
  },
  {
    n: 8,
    grupo: 'D · En vivo',
    nombre: 'Trazas',
    tecnico: 'tracing',
    paraQue: 'El camino de cada respuesta: qué buscó, qué reordenó, qué redactó y cuánto tardó cada paso.',
    ficha: {
      significa: 'la traza de cada pregunta, paso a paso, con el tiempo de buscar, reordenar y redactar.',
      importa: 'el promedio no dice dónde se rompe una respuesta; la traza muestra el paso exacto que falló o tardó.',
      usa: 'para saber si una respuesta mala es culpa de la búsqueda o de la redacción, y qué paso acelerar.',
    },
  },
  {
    n: 9,
    nombre: 'Latencia',
    tecnico: 'latency p50 / p95',
    paraQue: 'El tiempo típico (p50) y el de los peores casos (p95) de cada paso del buscador, en 30 días.',
    ficha: {
      significa: 'cuánto tarda cada paso: p50 es lo que tarda la mitad de las veces; p95, lo que tardan los peores casos.',
      importa: 'el promedio esconde las esperas largas; el p95 muestra lo que de verdad incomoda al usar el buscador.',
      usa: 'para elegir qué paso acelerar primero y comprobar después que mejoró.',
    },
  },
  {
    n: 10,
    nombre: 'Evals en línea',
    tecnico: 'online evals',
    paraQue: 'El juez calificaría una muestra de tus respuestas reales, no solo las del examen. Hoy está apagado.',
    ficha: {
      significa: 'calificar con el juez una parte de las respuestas del uso real, al momento.',
      importa: 'el examen puede ir bien y el uso real no: solo midiendo respuestas reales se ve esa diferencia.',
      usa: 'para saber si el buscador responde igual de bien con tus preguntas de verdad. Gasta tokens: necesita tu permiso.',
    },
  },
  {
    n: 11,
    nombre: 'Alertas',
    tecnico: 'alerting',
    paraQue: 'Cada cifra importante tiene un umbral; si lo cruza, aparece la franja amarilla arriba.',
    ficha: {
      significa: 'reglas que comparan las cifras de hoy con un límite que tú pones.',
      importa: 'no hay que revisar todo cada día: la pantalla avisa sola cuando algo se sale de lo normal.',
      usa: 'para enterarte a tiempo de que la calidad bajó, el buscador se volvió lento o el gasto subió.',
    },
  },
];

const META: Record<NumeroTema, MetaTema> = Object.fromEntries(TEMAS.map((t) => [t.n, t])) as Record<NumeroTema, MetaTema>;

const ESTADO: Record<EstadoCombinacion, { marca: string; texto: string; color: string }> = {
  ok: { marca: '✓', texto: 'sin nada urgente', color: 'text-state-ok' },
  atencion: { marca: '!', texto: 'hay algo que decidir', color: 'text-state-alerta' },
  pendiente: { marca: '!', texto: 'falta un paso tuyo', color: 'text-state-alerta' },
  'sin-datos': { marca: '—', texto: 'sin datos todavía', color: 'text-text-muted' },
};

// Dónde se actúa para cada decisión: la pestaña del dashboard 21 o el dashboard 4.
const DESTINO: Record<IdCombinacion, { ruta: 'rag-documentacion' | 'llmops'; pestana?: PestanaRag }> = {
  juez: { ruta: 'rag-documentacion', pestana: 'tabla' },
  calidad: { ruta: 'rag-documentacion', pestana: 'golden' },
  nose: { ruta: 'rag-documentacion', pestana: 'golden' },
  cambio: { ruta: 'rag-documentacion', pestana: 'configuracion' },
  gasto: { ruta: 'llmops' },
};

// --- Términos técnicos de evaluación (evals): el nombre que usa la industria para cada decisión ---
// Se muestran en violeta para que sobresalgan sin confundirse con las tres zonas (gris, azul, naranja).

interface TerminoEval {
  id: IdCombinacion | 'ciclo' | 'trazas' | 'latencia' | 'online' | 'alertas';
  termino: string;
  tema: NumeroTema | null;
  significa: string;
}

const TERMINOS: TerminoEval[] = [
  {
    id: 'juez',
    termino: 'LLM-as-a-judge calibration',
    tema: 5,
    significa: 'comprobar que el juez LLM califica como tú antes de confiar en sus notas.',
  },
  {
    id: 'calidad',
    termino: 'error analysis',
    tema: 3,
    significa: 'revisar caso por caso por qué falla el buscador, en vez de mirar solo el promedio.',
  },
  {
    id: 'nose',
    termino: 'abstention analysis',
    tema: 4,
    significa: 'ver si cada «no sé» era correcto o si falta un documento en el índice.',
  },
  {
    id: 'cambio',
    termino: 'regression testing (A/B eval)',
    tema: 7,
    significa: 'comparar el examen antes y después de un cambio, pregunta por pregunta.',
  },
  {
    id: 'gasto',
    termino: 'cost monitoring',
    tema: 1,
    significa: 'seguir cuántos tokens cuesta cada respuesta frente al uso real.',
  },
  {
    id: 'trazas',
    termino: 'tracing',
    tema: 8,
    significa: 'seguir el camino de cada respuesta, paso a paso, con su tiempo.',
  },
  {
    id: 'latencia',
    termino: 'latency p50 / p95',
    tema: 9,
    significa: 'el tiempo típico y el de los peores casos, paso por paso.',
  },
  {
    id: 'online',
    termino: 'online evals',
    tema: 10,
    significa: 'el juez califica una muestra de las respuestas del uso real, no solo las del examen.',
  },
  {
    id: 'alertas',
    termino: 'alerting',
    tema: 11,
    significa: 'avisos automáticos cuando una cifra cruza el umbral que pusiste.',
  },
  {
    id: 'ciclo',
    termino: 'evaluation-driven development',
    tema: null,
    significa: 'el ciclo completo: observar, medir, decidir, cambiar y volver a medir.',
  },
];

const TERMINO_DE: Partial<Record<IdCombinacion, TerminoEval>> = Object.fromEntries(
  TERMINOS.filter((t) => !['ciclo', 'trazas', 'latencia', 'online', 'alertas'].includes(t.id)).map((t) => [t.id, t])
);

const irA = (c: IdCombinacion) => {
  const d = DESTINO[c];
  if (d.pestana) useRagNavStore.getState().pedir(d.pestana);
  useDashboardStore.getState().navigateTo(d.ruta);
};

const pct = (a: number, t: number) => (t ? `${Math.round((100 * a) / t)} %` : '—');

// Cifra corta, estado y lectura en una frase de cada tema, a partir de la salud del buscador y del informe.
interface ResumenTema {
  cifra: string;
  estado: EstadoCombinacion;
  lectura: string;
}

function resumenTema(n: NumeroTema, s: Salud | null, combo: CombinacionAnalisis | undefined): ResumenTema {
  const estadoCombo = combo?.estado;
  if (!s) return { cifra: '—', estado: estadoCombo ?? 'sin-datos', lectura: '' };
  const p = s.calidad.principal;
  switch (n) {
    case 1:
      return {
        cifra: `${s.uso.busquedas} búsq.`,
        estado: estadoCombo ?? 'ok',
        lectura: `${s.uso.busquedas} búsquedas en ${s.uso.dias} días; ${s.uso.no_se} terminaron en «no sé».`,
      };
    case 2:
      return s.opinion.util_pct == null
        ? { cifra: '—', estado: 'sin-datos' as const, lectura: 'Todavía no hay votos: vota desde el chat para llenar este tema.' }
        : {
            cifra: `${s.opinion.util_pct} %`,
            estado: 'ok' as const,
            lectura: `${s.opinion.util_pct} % de tus votos dicen que la respuesta sirvió (${s.opinion.si} 👍 · ${s.opinion.no} 👎).`,
          };
    case 3:
      return {
        cifra: p ? pct(p.aciertos, p.total) : '—',
        estado: estadoCombo ?? (p ? 'ok' : 'sin-datos'),
        lectura: p
          ? `El buscador encontró la fuente en ${p.aciertos} de ${p.total} preguntas del examen principal.`
          : 'Todavía no hay examen medido.',
      };
    case 4: {
      const b = s.no_se_revisar;
      const k = b?.lista.length ?? 0;
      return {
        cifra: String(k),
        estado: estadoCombo ?? 'ok',
        lectura: k ? `Hay ${k} «no sé» esperando que digas qué eran.` : 'La bandeja está vacía: no hay «no sé» por revisar.',
      };
    }
    case 5:
      return {
        cifra: combo?.cifras[0]?.valor ?? String(s.revision.revisadas),
        estado: estadoCombo ?? 'ok',
        lectura: `Revisaste ${s.revision.revisadas} búsquedas reales (${s.revision.correctas} correctas). ${
          combo?.cifras[0] ? `Hoja a ciegas del juez: ${combo.cifras[0].valor}.` : ''
        }`,
      };
    case 6: {
      const f = s.fallos.por_estado;
      return {
        cifra: `${f.abierto} abiertos`,
        estado: f.abierto ? 'atencion' : 'ok',
        lectura: f.abierto ? `Hay ${f.abierto} fallos abiertos por arreglar.` : 'No hay fallos abiertos.',
      };
    }
    case 7: {
      const v = s.vigencia.vencidos;
      return {
        cifra: v == null ? '—' : `${v.length} docs`,
        estado: estadoCombo ?? 'ok',
        lectura: v == null ? 'El índice no está disponible.' : `${v.length} documentos vencidos que ya no se usan para responder.`,
      };
    }
    case 9: {
      const l = s.latencia;
      if (!l) return { cifra: '—', estado: 'sin-datos', lectura: 'El buscador encendido es de una versión anterior.' };
      const alerta = s.alertas?.reglas.find((r) => r.indicador === 'latencia_p95_ms');
      return {
        cifra: tiempo(l.total.p95),
        estado: alerta?.estado === 'disparada' ? 'atencion' : l.total.n ? 'ok' : 'sin-datos',
        lectura: l.total.n
          ? `Lo típico es ${tiempo(l.total.p50)} y el 5 % más lento pasa de ${tiempo(l.total.p95)}${l.paso_mas_lento ? `; el paso más lento es ${l.paso_mas_lento}` : ''}.`
          : 'Aún no hay medidas de tiempo.',
      };
    }
    case 10: {
      const e = s.evals_en_linea;
      if (!e) return { cifra: '—', estado: 'sin-datos', lectura: 'El buscador encendido es de una versión anterior.' };
      return {
        cifra: 'apagado',
        estado: 'pendiente',
        lectura: `Apagado: faltan ${e.faltan} de ${e.requisitos.length} pasos para que corra. El primero: ${e.requisitos.find((r) => r.cumple !== true)?.texto.toLowerCase() ?? '—'}.`,
      };
    }
    case 11: {
      const a = s.alertas;
      if (!a) return { cifra: '—', estado: 'sin-datos', lectura: 'El buscador encendido es de una versión anterior.' };
      const disparada = a.reglas.find((r) => r.estado === 'disparada');
      return {
        cifra: `${a.disparadas}`,
        estado: a.disparadas ? 'atencion' : 'ok',
        lectura: disparada
          ? `${a.disparadas} de ${a.reglas.length} reglas disparadas: ${disparada.nombre.toLowerCase()} está en ${valor(disparada.hoy, disparada.unidad)}.`
          : `Las ${a.reglas.length} reglas están en orden o sin datos.`,
      };
    }
    case 8: {
      const t = s.trazas;
      if (!t) return { cifra: '—', estado: 'sin-datos', lectura: 'El buscador encendido es de una versión anterior: no entrega trazas.' };
      const lentas = t.lista.filter((x) => x.lenta).length;
      return {
        cifra: `${t.lista.length}`,
        estado: lentas ? 'atencion' : t.lista.length ? 'ok' : 'sin-datos',
        lectura: t.lista.length
          ? `${t.lista.length} ${t.lista.length === 1 ? 'pregunta' : 'preguntas'} con traza en esta sesión, ${lentas} ${lentas === 1 ? 'lenta' : 'lentas'}. En la semana: ${t.semana.lentas} de ${t.semana.busquedas} búsquedas fueron lentas.`
          : 'Aún no hay preguntas en esta sesión del buscador.',
      };
    }
  }
}

// --- Piezas ---

// La ficha de cada tema: aparece al pararse encima (o con el foco del teclado).
const Ficha: React.FC<{ meta: MetaTema; id: string; abajo?: boolean }> = ({ meta, id, abajo }) => (
  <span
    id={id}
    role="tooltip"
    className={cn(
      'pointer-events-none absolute z-40 hidden w-80 rounded-xl border border-border bg-surface p-4 text-xs leading-relaxed text-text shadow-2xl',
      'group-hover:block group-focus-within:block',
      abajo ? 'left-0 top-full mt-2' : 'left-full top-0 ml-3'
    )}
  >
    <span className="block text-sm font-bold text-blue-700 dark:text-blue-300">
      {meta.nombre} <span className="font-mono text-[11px] font-medium text-text-muted">({meta.tecnico})</span>
    </span>
    <span className="mt-2 block">
      <strong>Qué significa:</strong> {meta.ficha.significa}
    </span>
    <span className="mt-1.5 block">
      <strong>Por qué es importante:</strong> {meta.ficha.importa}
    </span>
    <span className="mt-1.5 block">
      <strong>Para qué se usa:</strong> {meta.ficha.usa}
    </span>
  </span>
);

const Zona: React.FC<{ n: number; titulo: string; tono: 'elige' | 'observa' | 'decide'; extra?: React.ReactNode }> = ({ n, titulo, tono, extra }) => (
  <div className="flex items-center gap-2.5 px-1">
    <span
      aria-hidden="true"
      className={cn(
        'grid h-7 w-7 place-items-center rounded-full font-mono text-[13px] font-bold text-white',
        tono === 'elige' && 'bg-slate-500',
        tono === 'observa' && 'bg-blue-600',
        tono === 'decide' && 'bg-action'
      )}
    >
      {n}
    </span>
    <h2
      className={cn(
        'text-lg font-bold',
        tono === 'elige' && 'text-slate-700 dark:text-slate-300',
        tono === 'observa' && 'text-blue-700 dark:text-blue-300',
        tono === 'decide' && 'text-orange-700 dark:text-orange-300'
      )}
    >
      {titulo}
    </h2>
    {extra && <span className="ml-auto text-xs text-text-muted">{extra}</span>}
  </div>
);

const Subtitulo: React.FC<{ tono: 'observa' | 'decide'; children: React.ReactNode }> = ({ tono, children }) => (
  <h4
    className={cn(
      'text-xs font-bold uppercase tracking-wider',
      tono === 'observa' ? 'text-blue-700 dark:text-blue-300' : 'text-orange-700 dark:text-orange-300'
    )}
  >
    {children}
  </h4>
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
    <div className="space-y-2">
      <span className="relative flex">
        {!disponible && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl bg-action/40 animate-ping motion-reduce:animate-none" />
        )}
        <button
          type="button"
          onClick={abrir}
          aria-disabled={!disponible}
          className="relative flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl bg-action text-[15px] font-bold text-white shadow-lg shadow-action/30 hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-action/40 cursor-pointer"
        >
          {disponible ? <Scale className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
          {disponible ? 'Ver «Tú vs el juez»' : 'Revelar notas del juez'}
        </button>
      </span>
      {aviso && !disponible && (
        <p role="status" className="text-xs text-state-alerta">
          {aviso}
        </p>
      )}
    </div>
  );
};

const Decision: React.FC<{ c: CombinacionAnalisis; leerInforme: () => void }> = ({ c, leerInforme }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-text-muted">
        <span>
          {c.corto} ({c.tecnico})
        </span>
        {TERMINO_DE[c.id] && (
          <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-0.5 font-semibold text-violet-700 dark:text-violet-300">
            {TERMINO_DE[c.id]!.termino}
          </span>
        )}
      </p>
      <h3 className="text-[21px] font-bold leading-snug">{c.pregunta}</h3>
    </div>

    {c.cifras.length > 0 && (
      <dl className="grid grid-cols-3 gap-2">
        {c.cifras.map((k) => (
          <div key={k.etiqueta} className="min-w-0 rounded-lg bg-surface px-2.5 py-2">
            <dt className="truncate text-[11px] text-text-muted" title={k.etiqueta}>
              {k.etiqueta}
            </dt>
            <dd className="font-mono text-base font-bold tabular-nums">{k.valor}</dd>
          </div>
        ))}
      </dl>
    )}

    <div className="space-y-1.5">
      <Subtitulo tono="decide">Se compara</Subtitulo>
      <p className="text-sm leading-relaxed text-text-muted">{c.compara}</p>
    </div>

    {c.tabla.filas.length > 0 && (
      <div className="space-y-1.5">
        <Subtitulo tono="decide">Qué pasó</Subtitulo>
        <ul className="divide-y divide-border/60 rounded-lg bg-surface">
          {c.tabla.filas.slice(0, 4).map((f, i) => (
            <li key={i} className="px-3 py-2 text-[13px] leading-snug break-words">
              {f.filter(Boolean).join(' · ')}
            </li>
          ))}
        </ul>
      </div>
    )}

    <div className="space-y-1.5 rounded-xl bg-orange-500/10 px-4 py-3.5">
      <Subtitulo tono="decide">Sugerencia</Subtitulo>
      <p className="text-sm font-medium leading-relaxed">{c.sugerencia}</p>
    </div>

    {c.id === 'juez' && <RevelarJuez c={c} />}

    <div className="space-y-2">
      <Subtitulo tono="decide">Dónde actúas</Subtitulo>
      <button
        type="button"
        onClick={() => irA(c.id)}
        className="flex w-full min-h-[46px] items-center justify-between gap-2 rounded-xl border border-action/30 bg-surface px-4 text-left text-[13px] font-semibold hover:border-action cursor-pointer"
      >
        <span>Ir a {c.actua}</span>
        <span aria-hidden="true" className="text-action">
          →
        </span>
      </button>
    </div>

    <div className="space-y-2">
      <Subtitulo tono="decide">Tu decisión</Subtitulo>
      <div className="grid grid-cols-2 gap-2" aria-label="Opciones (todavía no guardan nada)">
        {c.opciones.slice(0, 2).map((o, i) => (
          <button
            key={o}
            type="button"
            disabled
            title="Por ahora solo muestra las opciones: la decisión la anotas tú en DECISIONES."
            className={cn(
              'min-h-[46px] rounded-xl border px-3 text-[13px] font-semibold cursor-not-allowed',
              i === 0 ? 'border-action text-orange-700 dark:text-orange-300' : 'border-border text-text-muted'
            )}
          >
            {o}
          </button>
        ))}
      </div>
      <p className="text-xs text-text-muted">Aún no guardan nada: se anota en DECISIONES. Decides tú.</p>
      <button type="button" onClick={leerInforme} className="pt-1 text-xs font-semibold text-action hover:underline cursor-pointer">
        Leer como informe (.md)
      </button>
    </div>
  </div>
);

// Decisiones fijas del grupo «D · En vivo» (8 a 11): sus datos son en vivo y no vienen del informe.
type TemaEnVivo = 8 | 9 | 10 | 11;
interface DecisionEnVivo {
  corto: string;
  tecnico: string;
  termino: string;
  pregunta: string;
  compara: string;
  sugerencia: string;
  destinos: { texto: string; ir: IdCombinacion }[];
  opciones: [string, string];
}

const DECISION_EN_VIVO: Record<TemaEnVivo, DecisionEnVivo> = {
  8: {
    corto: 'Encontrar el paso que falla',
    tecnico: 'retrieval vs generation',
    termino: 'tracing',
    pregunta: '¿La respuesta salió mal por la búsqueda o por la redacción?',
    compara: 'lo que trajo el buscador contra lo que escribió el redactor, en la misma traza.',
    sugerencia:
      'si la fuente correcta no está en «Lo que trajo», arregla el índice; si está y la respuesta igual falla, el problema es la redacción. Si la traza es lenta, mira qué paso se lleva el tiempo.',
    destinos: [
      { texto: '21 · Golden set (si falló buscar)', ir: 'calidad' },
      { texto: '4 · LLM y LLMOps (si redactar es lento)', ir: 'gasto' },
    ],
    opciones: ['Arreglar la búsqueda', 'Ajustar la redacción'],
  },
  9: {
    corto: 'Acelerar el paso lento',
    tecnico: 'p50 vs p95',
    termino: 'latency p50 / p95',
    pregunta: '¿Qué paso aceleras primero?',
    compara: 'el tiempo típico (p50) contra el de los peores casos (p95), paso por paso.',
    sugerencia:
      'acelera el paso marcado «el más lento». Si es redactar, prueba un modelo más rápido para preguntas cortas; si es reordenar, menos candidatos.',
    destinos: [
      { texto: '4 · LLM y LLMOps (modelo del redactor)', ir: 'gasto' },
      { texto: '21 · Configuración (perillas del buscador)', ir: 'cambio' },
    ],
    opciones: ['Acelerar ese paso', 'Dejarlo así'],
  },
  10: {
    corto: 'Examen vs uso real',
    tecnico: 'offline vs online',
    termino: 'online evals',
    pregunta: '¿Enciendes los evals en línea?',
    compara: 'la fidelidad del examen contra la de una muestra de tus respuestas reales, calificadas por el juez.',
    sugerencia:
      'primero termina la hoja a ciegas y confirma que el juez coincide contigo al menos el 85 %; después decide si vale el costo.',
    destinos: [{ texto: '21 · Tabla de calificación (hoja a ciegas)', ir: 'juez' }],
    opciones: ['Encenderlos', 'Esperar'],
  },
  11: {
    corto: 'Poner los umbrales',
    tecnico: 'threshold vs today',
    termino: 'alerting',
    pregunta: '¿Los umbrales avisan lo que importa sin hacer ruido?',
    compara: 'cada cifra de hoy contra el umbral que pusiste.',
    sugerencia:
      'si una alerta salta a cada rato sin que pase nada grave, sube su umbral; si nunca salta, revisa que tenga datos. Se cambian en 3-claude/rag/en-vivo.json.',
    destinos: [{ texto: '21 · Indicadores (las mismas cifras)', ir: 'cambio' }],
    opciones: ['Ajustar un umbral', 'Mantenerlos'],
  },
};

const DecisionFija: React.FC<{ d: DecisionEnVivo }> = ({ d }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-text-muted">
        <span>
          {d.corto} ({d.tecnico})
        </span>
        <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-0.5 font-semibold text-violet-700 dark:text-violet-300">
          {d.termino}
        </span>
      </p>
      <h3 className="text-[21px] font-bold leading-snug">{d.pregunta}</h3>
    </div>
    <div className="space-y-1.5">
      <Subtitulo tono="decide">Se compara</Subtitulo>
      <p className="text-sm leading-relaxed text-text-muted">{d.compara}</p>
    </div>
    <div className="space-y-1.5 rounded-xl bg-orange-500/10 px-4 py-3.5">
      <Subtitulo tono="decide">Sugerencia</Subtitulo>
      <p className="text-sm font-medium leading-relaxed">{d.sugerencia}</p>
    </div>
    <div className="space-y-2">
      <Subtitulo tono="decide">Dónde actúas</Subtitulo>
      {d.destinos.map((x) => (
        <button
          key={x.texto}
          type="button"
          onClick={() => irA(x.ir)}
          className="flex w-full min-h-[46px] items-center justify-between gap-2 rounded-xl border border-action/30 bg-surface px-4 text-left text-[13px] font-semibold hover:border-action cursor-pointer"
        >
          <span>Ir a {x.texto}</span>
          <span aria-hidden="true" className="text-action">
            →
          </span>
        </button>
      ))}
    </div>
    <div className="space-y-2">
      <Subtitulo tono="decide">Tu decisión</Subtitulo>
      <div className="grid grid-cols-2 gap-2" aria-label="Opciones (todavía no guardan nada)">
        <button type="button" disabled className="min-h-[46px] rounded-xl border border-action px-3 text-[13px] font-semibold text-orange-700 dark:text-orange-300 cursor-not-allowed">
          {d.opciones[0]}
        </button>
        <button type="button" disabled className="min-h-[46px] rounded-xl border border-border px-3 text-[13px] font-semibold text-text-muted cursor-not-allowed">
          {d.opciones[1]}
        </button>
      </div>
      <p className="text-xs text-text-muted">Aún no guardan nada: se anota en DECISIONES. Decides tú.</p>
    </div>
  </div>
);

const Informe: React.FC<{ datos: InformeAnalisis; activa: IdCombinacion; volver: () => void }> = ({ datos, activa, volver }) => (
  <div className="space-y-4">
    <button type="button" onClick={volver} className="inline-flex items-center gap-1.5 text-sm font-semibold text-action cursor-pointer">
      <ArrowLeft className="h-4 w-4" /> Volver a la pantalla
    </button>
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex flex-wrap justify-between gap-2 border-b border-border bg-surface-2/60 px-5 py-3 text-xs text-text-muted">
        <span className="font-mono break-all">{RUTA_INFORME_MD}</span>
        <span>
          Generado por <span className="font-mono">informe_analisis.py</span> · sin tokens
        </span>
      </div>
      <article className="space-y-3 p-6 text-[13px] leading-relaxed">
        <h2 className="text-lg font-bold">Informe de análisis del RAG · {datos.generado.slice(0, 16).replace('T', ' ')}</h2>
        {datos.combinaciones.map((c) => (
          <section key={c.id} className={cn('rounded-xl px-4 py-3', c.id === activa ? 'bg-action/10' : 'bg-bg')}>
            <h3 className="font-mono text-[13px] font-bold">
              ## {c.titulo} ({c.tecnico})
            </h3>
            <p className="mt-1">
              <strong>Qué decides:</strong> {c.pregunta}
            </p>
            <p>
              <strong>Se compara:</strong> {c.compara}
            </p>
            <p>
              <strong>Cifras:</strong> {c.cifras.map((k) => `${k.etiqueta}: ${k.valor}`).join(' · ')}
            </p>
            <p>
              <strong>Qué pasó:</strong>{' '}
              {c.tabla.filas.length ? c.tabla.filas.map((f) => f.filter(Boolean).join(' — ')).join(' | ') : 'sin datos'}
            </p>
            <p>
              <strong>Sugerencia:</strong> {c.sugerencia}
            </p>
          </section>
        ))}
      </article>
    </div>
  </div>
);

const fechaCorta = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 16).replace('T', ' ');
  const mes = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getMonth()];
  return `${d.getDate()}-${mes} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// --- La pantalla ---

export const ObservarDecidirPage: React.FC = () => {
  const { modo, toggleModo } = useDashboardStore();
  const { tema, vista, elegirTema, setVista } = useModoAnalisisStore();
  const obs = useObservabilidad();
  const [informe, setInforme] = useState<InformeAnalisis | null | undefined>(undefined);

  const cargar = () => {
    cargarInforme().then(setInforme);
  };
  useEffect(() => {
    let vivo = true;
    cargarInforme().then((d) => vivo && setInforme(d));
    return () => {
      vivo = false;
    };
  }, []);

  const refrescar = () => {
    obs.recargar();
    cargar();
  };

  const combos = informe?.combinaciones ?? [];
  const comboDe = (n: NumeroTema) => {
    const id = COMBINACION_DE_TEMA[n];
    return id ? combos.find((c) => c.id === id) : undefined;
  };
  const resumen = Object.fromEntries(TEMAS.map((t) => [t.n, resumenTema(t.n, obs.salud, comboDe(t.n))])) as Record<
    NumeroTema,
    ResumenTema
  >;
  const meta = META[tema];
  const combo = comboDe(tema);
  const apagado = !!obs.error && !obs.salud;
  const saludArriba: NumeroTema[] = [3, 1, 4, 5, 7];

  if (vista === 'informe' && informe) {
    return (
      <div className="mx-auto max-w-4xl">
        <Informe datos={informe} activa={combo?.id ?? 'calidad'} volver={() => setVista('visual')} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] space-y-7 pb-12">
      {/* Encabezado: título, estado del buscador, de cuándo son los datos, refrescar y Día/Noche */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] font-bold tracking-tight">Observar y decidir</h1>
          <p className="font-mono text-sm font-semibold text-violet-700 dark:text-violet-300">RAG observability &amp; evals</p>
          <p className="text-sm text-text-muted">RAG · Buscador — eliges un tema, ves qué pasa y decides.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            role="status"
            className={cn(
              'inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[13px] font-semibold',
              obs.cargando && !obs.salud && 'bg-surface-2 text-text-muted',
              !obs.cargando && apagado && 'bg-state-error/10 text-state-error',
              obs.salud && 'bg-state-ok/10 text-state-ok'
            )}
          >
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
            {obs.salud ? 'Buscador encendido' : apagado ? 'Buscador apagado' : 'Conectando…'}
          </span>
          <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-surface pl-4 pr-1.5 text-[13px] text-text-muted">
            {informe ? (
              <>
                Datos del <strong className="font-mono font-bold text-text">{fechaCorta(informe.generado)}</strong>
                {informe.fuente === 'ejemplo' && (
                  <span className="ml-1 rounded-full border border-state-alerta/50 px-2 py-0.5 text-[11px] font-semibold text-state-alerta">
                    ejemplo
                  </span>
                )}
              </>
            ) : (
              'Sin informe'
            )}
            <button
              type="button"
              onClick={refrescar}
              aria-label="Refrescar los datos"
              className="grid h-8 w-8 place-items-center rounded-full text-text hover:bg-surface-2 cursor-pointer"
            >
              <RefreshCw className={cn('h-4 w-4', obs.cargando && 'animate-spin motion-reduce:animate-none')} />
            </button>
          </span>
          <button
            type="button"
            onClick={toggleModo}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface px-4 text-[13px] font-semibold hover:bg-surface-2 cursor-pointer"
          >
            {modo === 'oscuro' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            {modo === 'oscuro' ? 'Día' : 'Noche'}
          </button>
        </div>
      </header>

      <FranjaAlertas alertas={obs.salud?.alertas} ver={() => elegirTema(11)} />

      {/* Franja de salud: cinco cifras clave; cada una lleva a su tema */}
      <section aria-label="Salud del buscador" className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface sm:grid-cols-3 lg:grid-cols-5">
        {saludArriba.map((n) => {
          const r = resumen[n];
          const e = ESTADO[r.estado];
          return (
            <button
              key={n}
              type="button"
              onClick={() => elegirTema(n)}
              className={cn(
                'flex flex-col gap-1.5 border-b border-r border-border px-5 py-4 text-left hover:bg-surface-2 cursor-pointer',
                tema === n && 'shadow-[inset_0_-3px_0_var(--color-action)]'
              )}
            >
              <span className="text-xs text-text-muted">{META[n].nombre}</span>
              <span className="flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums">{r.cifra}</span>
                <span className={cn('text-[11px] font-bold', e.color)}>
                  {e.marca} {e.texto}
                </span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Términos técnicos: el nombre de cada decisión en la industria; el del tema elegido va encendido */}
      <section
        aria-label="Términos técnicos"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-violet-500/30 bg-violet-500/5 px-5 py-3.5"
      >
        <h2 className="mr-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">Términos técnicos</h2>
        {TERMINOS.map((t) => {
          const activo = t.tema !== null && t.tema === tema;
          const idFicha = `ficha-termino-${t.id}`;
          const clase = cn(
            'inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 font-mono text-xs font-semibold',
            activo
              ? 'border-violet-600 bg-violet-600 text-white'
              : 'border-violet-500/40 bg-surface text-violet-700 dark:text-violet-300',
            t.tema !== null && !activo && 'hover:bg-violet-500/10 cursor-pointer'
          );
          const contenido = (
            <>
              {t.termino}
              {t.tema !== null && <span className={cn('font-sans font-normal', activo ? 'text-white/80' : 'text-text-muted')}>· {t.tema}</span>}
            </>
          );
          return (
            <span key={t.id} className="group relative">
              {t.tema !== null ? (
                <button type="button" onClick={() => elegirTema(t.tema!)} aria-pressed={activo} aria-describedby={idFicha} className={clase}>
                  {contenido}
                </button>
              ) : (
                <span tabIndex={0} aria-describedby={idFicha} className={cn(clase, 'border-dashed')}>
                  {contenido}
                </span>
              )}
              <span
                id={idFicha}
                role="tooltip"
                className="pointer-events-none absolute left-0 top-full z-40 mt-2 hidden w-72 rounded-xl border border-border bg-surface p-3.5 text-xs leading-relaxed text-text shadow-2xl group-hover:block group-focus-within:block"
              >
                <span className="block font-mono text-[13px] font-bold text-violet-700 dark:text-violet-300">{t.termino}</span>
                <span className="mt-1.5 block">
                  <strong>Qué significa:</strong> {t.significa}
                </span>
                <span className="mt-1 block text-text-muted">
                  {t.tema !== null ? `Tema ${t.tema} · ${META[t.tema].nombre}. Púlsalo para elegirlo.` : 'Une todos los temas.'}
                </span>
              </span>
            </span>
          );
        })}
      </section>

      {obs.aviso && (
        <p
          role={obs.aviso.tono === 'error' ? 'alert' : 'status'}
          className={cn(
            'rounded-xl border px-4 py-2.5 text-sm',
            obs.aviso.tono === 'ok' && 'border-state-ok/40 text-state-ok',
            obs.aviso.tono === 'aviso' && 'border-state-alerta/40 text-state-alerta',
            obs.aviso.tono === 'error' && 'border-state-error/40 text-state-error'
          )}
        >
          {obs.aviso.tono === 'ok' ? '✓ ' : '⚠ '}
          {obs.aviso.texto}
        </p>
      )}

      <div className="flex flex-wrap items-start gap-6">
        {/* ① Elige */}
        <nav aria-label="1 · Elige un tema" className="min-w-[260px] max-w-[300px] flex-[1_1_270px] space-y-3">
          <Zona n={1} titulo="Elige" tono="elige" />
          <div className="space-y-0.5 rounded-2xl border border-border bg-surface px-2.5 pb-3 pt-2">
            {TEMAS.map((t) => {
              const r = resumen[t.n];
              const e = ESTADO[r.estado];
              const activo = tema === t.n;
              const idFicha = `ficha-tema-${t.n}`;
              return (
                <div key={t.n}>
                  {t.grupo && (
                    <div
                      className={cn(
                        'flex items-center gap-2 px-2 pb-1.5 pt-3.5 text-[11px] font-bold uppercase tracking-wider',
                        t.n === 8 ? 'text-violet-700 dark:text-violet-300' : 'text-slate-600 dark:text-slate-300'
                      )}
                    >
                      {t.grupo}
                      {t.n === 8 && (
                        <span className="rounded-full bg-violet-600 px-1.5 py-0.5 text-[10px] normal-case tracking-normal text-white">nuevo</span>
                      )}
                    </div>
                  )}
                  <div className="group relative">
                    <button
                      type="button"
                      onClick={() => elegirTema(t.n)}
                      aria-pressed={activo}
                      aria-describedby={idFicha}
                      className={cn(
                        'flex w-full min-h-[52px] items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left text-sm cursor-pointer',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action',
                        activo ? 'border-action bg-action/10' : 'border-transparent hover:bg-surface-2'
                      )}
                    >
                      <Numero n={t.n} />
                      <span className="flex min-w-0 flex-1 flex-col leading-tight">
                        <span className={cn(activo ? 'font-bold' : 'font-medium')}>{t.nombre}</span>
                        <span className="font-mono text-[11px] text-text-muted">({t.tecnico})</span>
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums whitespace-nowrap">{r.cifra}</span>
                      <span className={cn('w-4 text-center text-[13px] font-bold', e.color)} title={e.texto}>
                        {e.marca}
                        <span className="sr-only"> {e.texto}</span>
                      </span>
                    </button>
                    <Ficha meta={t} id={idFicha} />
                  </div>
                </div>
              );
            })}
          </div>
        </nav>

        {/* ② Observa */}
        <section aria-label="2 · Observa" className="min-w-0 flex-[999_1_460px] space-y-3">
          <Zona n={2} titulo="Observa" tono="observa" />
          <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 md:p-7">
            <div className="space-y-2">
              <div className="group relative inline-flex max-w-full items-start gap-2">
                <h3 className="text-2xl font-bold tracking-tight">
                  {meta.nombre} <span className="font-mono text-[13px] font-medium text-text-muted">({meta.tecnico})</span>
                </h3>
                <button
                  type="button"
                  aria-label={`Qué significa ${meta.nombre}`}
                  aria-describedby="ficha-observa"
                  className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border text-xs font-bold text-blue-700 dark:text-blue-300 cursor-help"
                >
                  i
                </button>
                <Ficha meta={meta} id="ficha-observa" abajo />
              </div>
              <p className="text-sm leading-relaxed text-text-muted">{meta.paraQue}</p>
            </div>

            {resumen[tema].lectura && (
              <div className="space-y-1 rounded-xl bg-blue-500/10 px-5 py-4">
                <Subtitulo tono="observa">En pocas palabras</Subtitulo>
                <p className="text-[15px] font-medium leading-relaxed">{resumen[tema].lectura}</p>
              </div>
            )}

            <div className="space-y-3">
              <Subtitulo tono="observa">Detalle y acciones</Subtitulo>
              {obs.salud ? (
                <CuerpoTema n={tema} salud={obs.salud} enviando={obs.enviando} accion={obs.accion} />
              ) : obs.cargando ? (
                <div className="space-y-3" role="status" aria-label="Cargando">
                  {[0, 1].map((i) => (
                    <div key={i} className="h-16 rounded-xl bg-surface-2 animate-pulse motion-reduce:animate-none" />
                  ))}
                </div>
              ) : (
                <div role="alert" className="space-y-2 rounded-xl border border-state-error/40 p-4 text-sm">
                  <p className="font-semibold">{obs.error}</p>
                  <p className="text-text-muted">
                    Si el buscador está apagado, ábrelo con <code className="font-mono">python -I 3-claude/rag/servidor.py</code>
                  </p>
                  <button type="button" onClick={obs.recargar} className="font-semibold text-action cursor-pointer">
                    Reintentar
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ③ Decide */}
        <aside aria-label="3 · Decide" className="min-w-[290px] max-w-[400px] flex-[1_1_340px] space-y-3">
          <Zona n={3} titulo="Decide" tono="decide" extra={`del tema ${tema}`} />
          <div className="rounded-2xl border border-orange-500/30 bg-orange-500/[0.06] p-6">
            {tema >= 8 ? (
              <DecisionFija d={DECISION_EN_VIVO[tema as TemaEnVivo]} />
            ) : informe === undefined ? (
              <div className="h-40 rounded-xl bg-surface-2 animate-pulse motion-reduce:animate-none" role="status" aria-label="Cargando" />
            ) : !informe ? (
              <p className="text-sm text-text-muted">
                Sin informe todavía. Genéralo con <code className="font-mono">python 3-claude/rag/informe_analisis.py</code>.
              </p>
            ) : combo ? (
              <Decision c={combo} leerInforme={() => setVista('informe')} />
            ) : (
              <div className="space-y-3">
                <span className="inline-block rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold text-text-muted">
                  Sin decisión todavía
                </span>
                <h3 className="text-xl font-bold">Solo para observar</h3>
                <p className="text-sm leading-relaxed text-text-muted">
                  «{meta.nombre}» aún no tiene una decisión propia. Si algo llama la atención, se anota como candidato en DECISIONES.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ObservarDecidirPage;
