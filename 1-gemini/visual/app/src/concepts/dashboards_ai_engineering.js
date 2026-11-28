/**
 * ============================================================================
 * DEVMINUS · DASHBOARDS DEL PISO AI ENGINEERING Y LLMOPS (0 A 19)
 * ============================================================================
 * Reutiliza DASHBOARDS_LISTA y dashboards_fases.js (mismo número, nombre, fase,
 * clase y qué optimiza) sin duplicar el catálogo general. Solo agrega el
 * parámetro `&departamento=ai-engineering` y la pregunta propia del piso.
 */

import { DASHBOARDS_LISTA } from './dashboards_lista.js';
import {
  FASES_ADLC,
  DASHBOARDS_POR_FASE,
  getClasificacionDashboard,
  getDashboardBaseByNumber
} from './dashboards_fases.js';

export const AI_ENG_DEPARTAMENTO_ID = 'ai-engineering';
export const AI_ENG_ACCENT_COLOR = '#a855f7';

export const AI_ENG_HEADER_META = {
  titulo: 'Dashboards · AI Engineering y LLMOps',
  subtitulo:
    'Los mismos 20 dashboards del general, solo con los datos de este piso. Lo que se mide aquí sube también al general.'
};

/**
 * Única capa específica del piso: número -> pregunta propia en AI Engineering.
 * Los nombres, rutas, fases, clases y qué optimiza se heredan del catálogo general;
 * solo se define fallback mínimo si un número aún no existe en DASHBOARDS_LISTA (ej. 19)
 * o si un dashboard tiene apariciones múltiples sin casa única (ej. 15 en Monitor).
 */
const PREGUNTAS_PISO_AI_ENG = [
  {
    numero: 0,
    ruta: 'inicio',
    pregunta: '¿Cómo va AI Engineering hoy y qué espera mi decisión?'
  },
  {
    numero: 1,
    ruta: 'agentes',
    pregunta: '¿Quién hace qué en el piso, con qué modelo y cuánto contexto paga?'
  },
  {
    numero: 2,
    ruta: 'loops',
    pregunta: '¿Cómo corre un encargo por la fábrica?'
  },
  {
    numero: 3,
    ruta: 'arnes',
    pregunta: '¿Qué topes y permisos protegen a los 12 agentes?'
  },
  {
    numero: 4,
    ruta: 'llmops',
    pregunta: '¿Qué modelo usa cada paso y dónde se van los tokens?'
  },
  {
    numero: 5,
    ruta: 'evals',
    pregunta: '¿El piso pasa su examen y no empeora con cada cambio?'
  },
  {
    numero: 6,
    ruta: 'costos',
    pregunta: '¿Cuánto gasta AI Engineering y cuánto queda del presupuesto?'
  },
  {
    numero: 7,
    ruta: 'enterprise',
    pregunta: '¿Cuánto costarían los 12 agentes con asientos de Enterprise?'
  },
  {
    numero: 8,
    ruta: 'panel',
    pregunta: '¿Qué agente trabaja ahora y en qué paso?'
  },
  {
    numero: 9,
    ruta: 'archivador',
    pregunta: '¿Dónde están los documentos del piso?'
  },
  {
    numero: 10,
    ruta: 'decisiones',
    pregunta: '¿Qué del piso espera mi aprobación?'
  },
  {
    numero: 11,
    ruta: 'tablero',
    pregunta: '¿En qué fase va el plan de AI Engineering?'
  },
  {
    numero: 12,
    ruta: 'cicd',
    pregunta: '¿Pasan las pruebas que tocan al piso?'
  },
  {
    numero: 13,
    ruta: 'memoria',
    pregunta: '¿Cómo responde el RAG del piso?'
  },
  {
    numero: 14,
    ruta: 'versiones',
    pregunta: '¿Qué versión de cada pieza del piso está vigente?'
  },
  {
    numero: 15,
    ruta: 'trazas',
    fasePreferida: 'monitor',
    pregunta: '¿Qué falló en el piso y cuándo se disparó el gasto?'
  },
  {
    numero: 16,
    ruta: 'avance',
    pregunta: '¿Qué le falta al piso para estar terminado?'
  },
  {
    numero: 17,
    ruta: 'calidad',
    pregunta: '¿Cuál es el modelo más barato que pasa el examen?'
  },
  {
    numero: 18,
    ruta: 'eficiencia',
    pregunta: '¿Qué agente gasta más por trabajo aprobado?'
  },
  {
    numero: 19,
    ruta: 'practicas',
    fallbackName: 'Buenas prácticas',
    fallbackFase: 'govern',
    pregunta: '¿Cuántas prácticas de LLMOps y AgentOps cumple el piso?'
  }
];

export function appendDepartamentoParam(rawUrl, departamento = AI_ENG_DEPARTAMENTO_ID) {
  if (!rawUrl) return null;
  const sep = rawUrl.includes('?') ? '&' : '?';
  return `${rawUrl}${sep}departamento=${encodeURIComponent(departamento)}`;
}

function resolveFaseEntryForAiEng(item) {
  const num = Number(item.numero);
  const casaEntry = DASHBOARDS_POR_FASE.find(
    (e) => Number(e.numero) === num && e.tipo === 'casa'
  );
  if (casaEntry) return casaEntry;

  if (item.fasePreferida) {
    const preferred = DASHBOARDS_POR_FASE.find(
      (e) => Number(e.numero) === num && e.fase === item.fasePreferida
    );
    if (preferred) return preferred;
  }

  return DASHBOARDS_POR_FASE.find((e) => Number(e.numero) === num) || null;
}

export function buildAiEngDashboardCard(item) {
  const num = Number(item.numero);
  const base =
    getDashboardBaseByNumber(num) ||
    DASHBOARDS_LISTA.find((d) => Number(d.number) === num) ||
    null;
  const faseEntry = resolveFaseEntryForAiEng(item);

  const faseId = faseEntry?.fase || item.fallbackFase || 'general';
  const faseMeta = FASES_ADLC.find((f) => f.id === faseId) || FASES_ADLC[0];

  const isPorCrear = false;
  const tipo = 'casa';
  const clasificacion = getClasificacionDashboard(num, false);

  const baseUrl = `http://localhost:5174/?route=${encodeURIComponent(item.ruta)}`;
  const targetUrl = appendDepartamentoParam(baseUrl, AI_ENG_DEPARTAMENTO_ID);

  const name = item.fallbackName || base?.name || `Dashboard ${num}`;
  const summary = base?.summary || item.pregunta;
  const queMirar =
    Array.isArray(faseEntry?.queMirar) && faseEntry.queMirar.length > 0
      ? faseEntry.queMirar
      : [summary];

  return {
    ...(base || {
      number: num,
      id: `dashboard-ai-eng-${num}`,
      name,
      summary
    }),
    number: num,
    numero: num,
    name,
    type: 'external_dashboard',
    route: item.ruta,
    url: targetUrl,
    destText: `Dashboard piso · route=${item.ruta}&departamento=ai-engineering`,
    porCrear: false,
    tag: 'Ejemplo',
    fase: faseId,
    faseMeta,
    tipo,
    enfoque: null,
    enfoqueId: null,
    cardKey: `${num}`,
    isPorCrear,
    isPisoCard: true,
    departamento: AI_ENG_DEPARTAMENTO_ID,
    pisoBadge: 'PISO',
    preguntaPiso: item.pregunta,
    whatItAnswers: item.pregunta,
    queMirar,
    targetUrl,
    clasificacion,
    claseMostrada: clasificacion.claseMostrada,
    optimizaMostrado: clasificacion.optimizaMostrado
  };
}

export const DASHBOARDS_AI_ENG = PREGUNTAS_PISO_AI_ENG.map(buildAiEngDashboardCard);

export function getTarjetasAiEngPorFase(faseId) {
  const baseCards = DASHBOARDS_AI_ENG.filter((c) => c.fase === faseId);
  if (faseId === 'monitor') {
    const d19 = DASHBOARDS_AI_ENG.find((c) => c.number === 19);
    if (d19) {
      const monitorMeta = FASES_ADLC.find((f) => f.id === 'monitor') || d19.faseMeta;
      const agentOpsUrl = appendDepartamentoParam(
        'http://localhost:5174/?route=agentops',
        AI_ENG_DEPARTAMENTO_ID
      );
      baseCards.push({
        ...d19,
        fase: 'monitor',
        faseMeta: monitorMeta,
        tipo: 'enfoque',
        enfoque: 'AgentOps',
        enfoqueId: 'agentops',
        cardKey: '19:agentops',
        route: 'agentops',
        url: agentOpsUrl,
        targetUrl: agentOpsUrl,
        destText: 'Pestaña AgentOps · route=agentops&departamento=ai-engineering',
        preguntaPiso: '¿Qué hace cada agente, con qué permiso, cuánto cuesta y si se puede investigar cuando falla?',
        whatItAnswers: '¿Qué hace cada agente, con qué permiso, cuánto cuesta y si se puede investigar cuando falla?',
        queMirar: ['Obligatorias sin construir', 'Indicadores medidos', 'Compartidas con LLMOps']
      });
    }
  }
  return baseCards;
}

export function getTodosDashboardsAiEng() {
  return [...DASHBOARDS_AI_ENG].sort((a, b) => a.number - b.number);
}
