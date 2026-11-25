/**
 * ============================================================================
 * DEVMINUS · DASHBOARDS POR FASE DEL CICLO DE VIDA DEL AGENTE (ADLC)
 * ============================================================================
 * Fuente única de fases del ADLC (Vista general, Build, Test, Deploy, Monitor y
 * la capa transversal Govern) y su relación con DASHBOARDS_LISTA (0 a 15).
 * No duplica nombres ni rutas: referencia cada dashboard por su número.
 */

import { DASHBOARDS_LISTA } from './dashboards_lista.js';

export const FASES_ADLC = [
  {
    id: 'general',
    nombre: 'Vista general',
    corto: 'General',
    color: '#94a3b8',
    estado: 'activa',
    pregunta: '¿Cómo va todo y qué espera mi decisión?',
    nota: 'Fuera del ciclo: resume todas las fases.'
  },
  {
    id: 'build',
    nombre: 'Build · Construir',
    corto: 'Build',
    color: '#60a5fa',
    estado: 'activa',
    pregunta: '¿Está bien armado el agente?',
    nota: 'Fichas, grafos y permisos ya tienen datos en parte.'
  },
  {
    id: 'test',
    nombre: 'Test · Probar',
    corto: 'Test',
    color: '#34d399',
    estado: 'siguiente',
    pregunta: '¿Sabemos que funciona antes de usarlo?',
    nota: 'Se enciende con la primera corrida y su línea base.'
  },
  {
    id: 'deploy',
    nombre: 'Deploy · Publicar',
    corto: 'Deploy',
    color: '#f5b942',
    estado: 'parcial',
    pregunta: '¿Lo que se aprueba y publica es seguro y tiene versión?',
    nota: 'Se enciende con el pipeline y la política de versiones.'
  },
  {
    id: 'monitor',
    nombre: 'Monitor · Vigilar',
    corto: 'Monitor',
    color: '#f472b6',
    estado: 'pendiente',
    pregunta: '¿Cómo se comporta en el trabajo real?',
    nota: 'Se enciende cuando la fábrica trabaje repositorios reales.'
  },
  {
    id: 'govern',
    nombre: 'Govern · Gobernar',
    corto: 'Govern',
    color: '#a78bfa',
    estado: 'parcial',
    esTransversal: true,
    pregunta: '¿Respeta límites, permisos y presupuesto?',
    nota: 'Capa transversal: aplica en todas las fases.'
  }
];

export const DASHBOARDS_POR_FASE = [
  // 1. VISTA GENERAL
  {
    fase: 'general',
    numero: 0,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Resumen de todas las fases',
      'Qué espera tu decisión',
      'Gasto del día'
    ]
  },
  {
    fase: 'general',
    numero: 11,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Avance del hito actual',
      'Entregables y tareas que faltan'
    ]
  },
  {
    fase: 'general',
    numero: 9,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Biblioteca: fichas, planos y contratos',
      'Es para consultar, no mide nada'
    ]
  },

  // 2. BUILD · CONSTRUIR
  {
    fase: 'build',
    numero: 1,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Ficha de cada agente: modelo, rol y versión',
      'Loops declarados',
      'Reparto Opus/Sonnet'
    ]
  },
  {
    fase: 'build',
    numero: 2,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Grafo de cada orquestación',
      'Quién revisa a quién',
      'Vueltas máximas'
    ]
  },
  {
    fase: 'build',
    numero: 3,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Herramientas y topes por agente',
      'Memoria y RAG',
      'Checklist del arnés'
    ]
  },
  {
    fase: 'build',
    numero: 15,
    tipo: 'nuevo',
    enfoque: 'Desarrollo',
    enfoqueId: 'desarrollo',
    queMirar: [
      'Trazas encendidas desde la primera corrida',
      'Qué paso falló al construir'
    ]
  },

  // 3. TEST · PROBAR
  {
    fase: 'test',
    numero: 13,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Pruebas que pasan',
      'Acierto del RAG'
    ]
  },
  {
    fase: 'test',
    numero: 5,
    tipo: 'enfoque',
    enfoque: 'Examen',
    enfoqueId: 'examen',
    queMirar: [
      'Casos y golden set',
      'Línea base y resultado de cada versión',
      'Rúbricas calibradas'
    ]
  },
  {
    fase: 'test',
    numero: 2,
    tipo: 'enfoque',
    enfoque: 'Trayectoria',
    enfoqueId: 'trayectoria',
    queMirar: [
      'Pasos, orden y vueltas de cada corrida de prueba'
    ]
  },

  // 4. DEPLOY · PUBLICAR
  {
    fase: 'deploy',
    numero: 12,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Pruebas, zonas y claves en cada PR y en main',
      'Compilación de las dos apps'
    ]
  },
  {
    fase: 'deploy',
    numero: 14,
    tipo: 'nuevo',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Versión vigente de fichas, rúbricas, prompts y grafos',
      'Cómo revertir'
    ]
  },
  {
    fase: 'deploy',
    numero: 5,
    tipo: 'enfoque',
    enfoque: 'Puerta',
    enfoqueId: 'puerta',
    queMirar: [
      '¿La versión nueva empeora algo?',
      'Si baja la calidad, no se publica'
    ]
  },
  {
    fase: 'deploy',
    numero: 10,
    tipo: 'enfoque',
    enfoque: 'Publicar',
    enfoqueId: 'publicar',
    queMirar: [
      'Tu aprobación antes de aplicar un cambio'
    ]
  },

  // 5. MONITOR · VIGILAR
  {
    fase: 'monitor',
    numero: 4,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Tokens y latencia por paso',
      'Router en sombra y ahorro posible'
    ]
  },
  {
    fase: 'monitor',
    numero: 8,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Qué agente trabaja ahora y en qué paso'
    ]
  },
  {
    fase: 'monitor',
    numero: 15,
    tipo: 'nuevo',
    enfoque: 'Real',
    enfoqueId: 'real',
    queMirar: [
      'Corridas reales, errores y avisos',
      'Pasar una traza mala al examen'
    ]
  },
  {
    fase: 'monitor',
    numero: 5,
    tipo: 'enfoque',
    enfoque: 'En uso real',
    enfoqueId: 'en-uso-real',
    queMirar: [
      'Calidad en una muestra de corridas reales',
      '¿Está bajando con el tiempo?'
    ]
  },

  // 6. GOVERN · GOBERNAR (TRANSVERSAL)
  {
    fase: 'govern',
    numero: 6,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Gasto contra presupuesto',
      'Por agente, por loop y por modelo'
    ]
  },
  {
    fase: 'govern',
    numero: 7,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Simulación de costo con asientos de Enterprise'
    ]
  },
  {
    fase: 'govern',
    numero: 10,
    tipo: 'casa',
    enfoque: null,
    enfoqueId: null,
    queMirar: [
      'Aprobaciones pendientes y su antigüedad'
    ]
  },
  {
    fase: 'govern',
    numero: 3,
    tipo: 'enfoque',
    enfoque: 'Permisos',
    enfoqueId: 'permisos',
    queMirar: [
      'Permisos mínimos por herramienta',
      'Acciones negadas por la guardia'
    ]
  }
];

export const ESTADO_FASE_ETIQUETA = {
  activa: 'ACTIVA',
  siguiente: 'SIGUIENTE',
  parcial: 'PARCIAL',
  pendiente: 'AÚN SIN DATOS'
};

export function normalizeEnfoqueId(enfoque) {
  if (!enfoque) return '';
  return String(enfoque)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildDashboardCardKey(numero, enfoque = null) {
  const enfId = normalizeEnfoqueId(enfoque);
  return enfId ? `${numero}:${enfId}` : `${numero}`;
}

export function getDefaultDashboardFaseId() {
  const siguiente = FASES_ADLC.find((f) => f.estado === 'siguiente');
  if (siguiente) return siguiente.id;
  const activa = FASES_ADLC.find((f) => f.estado === 'activa');
  return activa ? activa.id : FASES_ADLC[0].id;
}

export function getDashboardBaseByNumber(numero) {
  return DASHBOARDS_LISTA.find((d) => Number(d.number) === Number(numero)) || null;
}

export function enrichFaseCard(entry) {
  const base = getDashboardBaseByNumber(entry.numero);
  const faseMeta = FASES_ADLC.find((f) => f.id === entry.fase) || FASES_ADLC[0];
  const enfoqueId = entry.enfoqueId || normalizeEnfoqueId(entry.enfoque) || null;
  const cardKey = buildDashboardCardKey(entry.numero, enfoqueId);
  const isPorCrear = Boolean(base?.porCrear || entry.tipo === 'nuevo');

  let targetUrl = base?.url || null;
  if (targetUrl && enfoqueId && base?.type === 'external_dashboard' && !isPorCrear) {
    const sep = targetUrl.includes('?') ? '&' : '?';
    targetUrl = `${targetUrl}${sep}enfoque=${encodeURIComponent(enfoqueId)}`;
  }

  return {
    ...base,
    ...entry,
    enfoqueId,
    cardKey,
    isPorCrear,
    targetUrl,
    faseMeta
  };
}

export function getTarjetasPorFase(faseId) {
  return DASHBOARDS_POR_FASE.filter((e) => e.fase === faseId).map(enrichFaseCard);
}

export function getTodosDashboardsUnicos() {
  // Cada dashboard una sola vez (0 a 15), en su casa principal (o primera aparición para 5, 14 y 15)
  const result = [];
  const sortedBase = [...DASHBOARDS_LISTA].sort((a, b) => a.number - b.number);

  sortedBase.forEach((base) => {
    const casaEntry =
      DASHBOARDS_POR_FASE.find((e) => e.numero === base.number && e.tipo === 'casa') ||
      DASHBOARDS_POR_FASE.find((e) => e.numero === base.number) || {
        fase: 'general',
        numero: base.number,
        tipo: base.porCrear ? 'nuevo' : 'casa',
        enfoque: null,
        enfoqueId: null,
        queMirar: [base.summary]
      };
    result.push(
      enrichFaseCard({
        ...casaEntry,
        // En «Todos por número» se muestra cada dashboard limpio por su número (0 a 15) como casa principal (o nuevo para 14 y 15)
        tipo: base.porCrear ? 'nuevo' : 'casa',
        enfoque: null,
        enfoqueId: null
      })
    );
  });

  return result;
}

export function getOtrasAparicionesDashboard(numero, currentFaseId, currentEnfoqueId = null) {
  return DASHBOARDS_POR_FASE.filter((e) => {
    if (Number(e.numero) !== Number(numero)) return false;
    const eId = e.enfoqueId || normalizeEnfoqueId(e.enfoque) || null;
    if (e.fase === currentFaseId && eId === (currentEnfoqueId || null)) return false;
    return true;
  }).map(enrichFaseCard);
}
