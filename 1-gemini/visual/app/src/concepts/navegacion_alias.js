/**
 * navegacion_alias.js
 * ---------------------------------------------------------------------------
 * Diccionario editable de alias, sinónimos y utilidades de búsqueda difusa
 * para la navegación rápida en el Campus DevMinus y oficinas.
 * No utiliza librerías externas.
 */

export const NAVEGACION_ALIAS = {
  // CI/CD y Línea de Producción
  'pipeline': { target: 'linea-cicd-campus', type: 'cicd' },
  'cicd': { target: 'linea-cicd-campus', type: 'cicd' },
  'ci/cd': { target: 'linea-cicd-campus', type: 'cicd' },
  'github actions': { target: 'linea-cicd-campus', type: 'cicd' },
  'linea': { target: 'linea-cicd-campus', type: 'cicd' },
  'fabrica': { target: 'linea-cicd-campus', type: 'cicd' },
  'banda': { target: 'linea-cicd-campus', type: 'cicd' },
  'produccion': { target: 'linea-cicd-campus', type: 'cicd' },
  'workflow': { target: 'linea-cicd-campus', type: 'cicd' },
  'runner': { target: 'linea-cicd-campus', type: 'cicd' },

  // Evals y Calidad
  'evals': [
    { target: 'hangar-evals', type: 'edificio', label: 'Hangar Evals (2 pisos)' },
    { target: 'st-09', type: 'station', stationNum: 9, label: 'Estación 9 · Evaluaciones (evals)' }
  ],
  'evaluaciones': [
    { target: 'hangar-evals', type: 'edificio' },
    { target: 'st-09', type: 'station', stationNum: 9 }
  ],
  'regresion': { target: 'st-09', type: 'station', stationNum: 9 },

  // Laboratorios & Empresas
  'binance': { target: 'edificio-binance', type: 'edificio' },
  'finanzas': { target: 'edificio-binance', type: 'edificio' },
  'cripto': { target: 'edificio-binance', type: 'edificio' },
  'crypto': { target: 'edificio-binance', type: 'edificio' },
  'bnb': { target: 'edificio-binance', type: 'edificio' },

  'spacex': { target: 'edificio-spacex', type: 'edificio' },
  'xai': { target: 'edificio-spacex', type: 'edificio' },
  'grok': { target: 'edificio-spacex', type: 'edificio' },
  'elon': { target: 'edificio-spacex', type: 'edificio' },
  'cohete': { target: 'edificio-spacex', type: 'edificio' },

  'google': { target: 'edificio-google', type: 'edificio' },
  'gemini': { target: 'edificio-google', type: 'edificio' },
  'multimodal': { target: 'edificio-google', type: 'edificio' },

  'openai': { target: 'edificio-openai', type: 'edificio' },
  'chatgpt': { target: 'edificio-openai', type: 'edificio' },
  'gpt': { target: 'edificio-openai', type: 'edificio' },
  'sam': { target: 'edificio-openai', type: 'edificio' },

  'anthropic': { target: 'edificio-anthropic', type: 'edificio' },
  'claude': { target: 'edificio-anthropic', type: 'edificio' },
  'sonnet': { target: 'edificio-anthropic', type: 'edificio' },

  // Campus Frameworks de IA
  'frameworks': { target: 'campus-frameworks-main', type: 'edificio' },
  'campus frameworks': { target: 'campus-frameworks-main', type: 'edificio' },
  'frameworks ia': { target: 'campus-frameworks-main', type: 'edificio' },
  'langchain': { target: 'campus-langchain', type: 'edificio' },
  'lc': { target: 'campus-langchain', type: 'edificio' },
  'langgraph': { target: 'campus-langgraph', type: 'edificio' },
  'lg': { target: 'campus-langgraph', type: 'edificio' },
  'langsmith': { target: 'campus-langsmith', type: 'edificio' },
  'ls': { target: 'campus-langsmith', type: 'edificio' },
  'langfuse': { target: 'campus-langfuse', type: 'edificio' },
  'lf': { target: 'campus-langfuse', type: 'edificio' },

  // Centro de Operaciones & Memoria
  'operaciones': { target: 'hangar-operaciones', type: 'edificio' },
  'centro de operaciones': { target: 'hangar-operaciones', type: 'edificio' },
  'co': { target: 'hangar-operaciones', type: 'edificio' },
  'recepcion': { target: 'hangar-operaciones', type: 'edificio' },
  'github': { target: 'hangar-operaciones', type: 'edificio' },
  'gitlab': { target: 'hangar-operaciones', type: 'edificio' },
  'bitbucket': { target: 'hangar-operaciones', type: 'edificio' },

  'archivador': { target: 'hangar-archivador', type: 'edificio' },
  'ar': { target: 'hangar-archivador', type: 'edificio' },
  'memoria': { target: 'hangar-memoria', type: 'edificio' },
  'me': { target: 'hangar-memoria', type: 'edificio' },
  'rag': { target: 'hangar-rag', type: 'edificio' },
  'rg': { target: 'hangar-rag', type: 'edificio' },
  'vectores': { target: 'hangar-rag', type: 'edificio' },
  'embeddings': { target: 'hangar-rag', type: 'edificio' },

  // Hangares de Construcción
  'frontend': { target: 'hangar-frontend-01', type: 'edificio' },
  'backend': { target: 'hangar-backend-02', type: 'edificio' },
  'database': { target: 'hangar-db-03', type: 'edificio' },
  'bd': { target: 'hangar-db-03', type: 'edificio' },
  'harness': { target: 'bodega-harness', type: 'edificio' },
  'arnes': { target: 'bodega-harness', type: 'edificio' },

  // Torre & Sede
  'torre': { target: 'rascacielos-corporativo', type: 'edificio' },
  'devminus': { target: 'rascacielos-corporativo', type: 'edificio' },
  'sede': { target: 'rascacielos-corporativo', type: 'edificio' },
  'rascacielos': { target: 'rascacielos-corporativo', type: 'edificio' },

  // Oficinas
  'oficina ai': { target: 'oficina-ai', type: 'oficina' },
  'oficina frontend': { target: 'oficina-frontend', type: 'oficina' },
  'oficina backend': { target: 'oficina-backend', type: 'oficina' },
  'oficina qa': { target: 'oficina-qa', type: 'oficina' },
  'oficina ciberseguridad': { target: 'oficina-ciberseguridad', type: 'oficina' },
  'oficina seguridad': { target: 'oficina-ciberseguridad', type: 'oficina' }
};

/**
 * Normaliza un texto removiendo acentos, espacios extra y convirtiendo a minúsculas.
 */
export function normalizeText(str) {
  if (!str) return '';
  return str
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Calcula la distancia de Levenshtein entre dos cadenas cortas para tolerancia a pequeños errores de tipeo.
 */
export function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const row = new Array(n + 1);
  for (let j = 0; j <= n; j++) row[j] = j;

  for (let i = 1; i <= m; i++) {
    let prev = i - 1;
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return row[n];
}

/**
 * Determina si dos cadenas coinciden (exacta, subcadena, prefijo o tolerancia difusa).
 */
export function fuzzyMatch(candidate, query) {
  const c = normalizeText(candidate);
  const q = normalizeText(query);
  if (!q) return false;
  if (c === q) return 1.0;
  if (c.startsWith(q)) return 0.9;
  if (c.includes(q)) return 0.75;

  // Si la consulta tiene al menos 3 letras, revisamos palabras individuales o distancia de edición
  const cWords = c.split(/\s+/);
  for (const w of cWords) {
    if (w.startsWith(q)) return 0.8;
    if (q.length >= 4 && Math.abs(w.length - q.length) <= 2) {
      const dist = levenshteinDistance(w, q);
      if (dist === 1) return 0.65;
      if (dist === 2 && q.length >= 6) return 0.5;
    }
  }

  // Comprobar si toda la cadena tiene distancia 1 con la query
  if (q.length >= 4 && Math.abs(c.length - q.length) <= 2) {
    const dist = levenshteinDistance(c, q);
    if (dist <= 1) return 0.6;
  }

  return 0;
}
