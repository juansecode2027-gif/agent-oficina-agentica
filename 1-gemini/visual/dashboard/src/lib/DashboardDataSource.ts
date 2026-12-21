export interface RutaMeta {
  id: string;
  etiqueta: string;
  numero: number | null;
  pregunta: string;
}

export interface DepartamentoMeta {
  id: string;
  nombre: string;
  activo: boolean;
}

export interface RepoMeta {
  id: string;
  nombre: string;
  piso?: string;
  estado?: string;
}

export interface AlcanceMeta {
  id: string;
  tipo: 'oficina' | 'proyectos';
  nombre: string;
  departamentos?: DepartamentoMeta[];
  repos?: RepoMeta[];
}

export interface AlcancesData {
  version: number;
  ejemplo: boolean;
  generado: string;
  rutas: RutaMeta[];
  alcances: AlcanceMeta[];
}

export type OrigenDato = 'real' | 'generador' | 'corridas' | 'framework';
export type FaseAdlc = 'general' | 'build' | 'test' | 'deploy' | 'monitor' | 'govern';
export type ClaseDashboard = 'informativo' | 'mixto' | 'accionable';

export interface AiEngDashboardIndexItem {
  numero: number;
  ruta: string;
  titulo: string;
  fase: FaseAdlc;
  clase: ClaseDashboard;
}

export interface AiEngIndiceData {
  version: number;
  ejemplo: boolean;
  departamento: string;
  dashboards: AiEngDashboardIndexItem[];
  fuente?: 'real' | 'ejemplo';
}

export interface AiEngKpi {
  id: string;
  etiqueta: string;
  valor: string | number | null;
  detalle: string | null;
  origen: OrigenDato;
}

export interface ComoSeConstruyePiezaMano {
  pieza: string;
  nombre: string;
  talla: 'S' | 'M' | 'L' | string;
  existe: boolean;
}

export interface ComoSeConstruyePiezaFramework {
  pieza: string;
  reemplaza: 'si' | 'parcial' | string;
}

export interface AiEngBloque {
  id: string;
  titulo: string;
  tipo:
    | 'tabla'
    | 'barras'
    | 'kv'
    | 'lista'
    | 'texto'
    | 'vacio'
    | 'pasos'
    | 'puestos'
    | 'avance'
    | 'practicas'
    | 'familias';
  origen: OrigenDato;
  ancho: 'medio' | 'completo';
  contenido: any;
  como_se_construye?: {
    a_mano: ComoSeConstruyePiezaMano[];
    con_framework: ComoSeConstruyePiezaFramework[];
  };
}

export interface AiEngDashboardPayload {
  version: number;
  ejemplo: boolean;
  generado: string;
  ruta: string;
  numero: number;
  alcance: {
    id: string;
    tipo: string;
    nombre: string;
    departamento: string;
  };
  titulo: string;
  pregunta: string;
  fase: FaseAdlc;
  clase: ClaseDashboard;
  estado_datos: 'real' | 'parcial' | 'sin-datos';
  kpis: AiEngKpi[];
  bloques: AiEngBloque[];
  fuente?: 'real' | 'ejemplo';
}

export interface AiEngEsfuerzoPayload {
  version: number;
  ejemplo: boolean;
  ruta: string;
  titulo: string;
  puntos_por_talla: Record<string, number>;
  sin_framework: {
    puntos: number;
    piezas_por_construir: {
      pieza: string;
      nombre: string;
      talla: string;
      lo_da_el_framework: boolean | 'parcial';
    }[];
  };
  con_framework: {
    puntos: number;
    reemplaza: string[];
    en_parte: string[];
    piezas_propias: {
      pieza: string;
      nombre: string;
      talla: string;
    }[];
  };
  base_comun_puntos: number;
  ya_existen: {
    pieza: string;
    nombre: string;
  }[];
  fuente?: 'real' | 'ejemplo';
}

export interface KPI {
  id: string;
  etiqueta: string;
  valor: number | string | null;
  unidad: string;
  formato: 'entero' | 'decimal' | 'porcentaje' | 'usd' | 'texto';
  estado: 'ok' | 'alerta' | 'error' | 'neutro';
  detalle: string | null;
}

export interface SectionPayload<T = any> {
  version: number;
  ejemplo: boolean;
  generado: string;
  ruta: string;
  numero?: number;
  fase?: FaseAdlc;
  clase?: ClaseDashboard;
  hoy?: string;
  alcance: {
    id: string;
    tipo: 'oficina' | 'proyectos';
    nombre: string;
    departamento?: string | null;
    repo?: string | null;
  };
  titulo: string;
  pregunta: string;
  estado_datos: 'real' | 'parcial' | 'sin-datos';
  kpis: KPI[];
  bloques: T;
  fuente?: 'real' | 'ejemplo' | 'ejemplo-fallback';
}

/**
 * Validador estricto para asegurar que lo devuelto es JSON válido con version: 1
 */
async function fetchStrictJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = await res.json();
    if (!data || typeof data !== 'object' || data.version !== 1) return null;
    return data as T;
  } catch {
    return null;
  }
}

/**
 * Carga la configuración de alcances y rutas
 */
export async function fetchAlcances(): Promise<AlcancesData | null> {
  let data = await fetchStrictJson<AlcancesData>('/__dashboard/real/alcances.json');
  if (!data) {
    data = await fetchStrictJson<AlcancesData>('/__dashboard/ejemplo/alcances.json');
  }
  return data;
}

/**
 * Carga los datos de una sección siguiendo el orden estricto de cascada:
 * 1. real del alcance
 * 2. ejemplo del alcance
 * 3. ejemplo de oficina-ai para esa ruta
 */
export async function fetchSectionData<T = any>(
  alcanceId: string,
  rutaId: string,
  repoId?: string | null,
  departamentoId?: string | null
): Promise<SectionPayload<T> | null> {
  let folder = alcanceId;
  if (alcanceId === 'proyectos') {
    if (repoId && repoId !== 'todos') {
      folder = `proyectos--${repoId}`;
    } else {
      folder = 'proyectos';
    }
  }

  // Tratamiento de monitor de Loops por departamento (Contrato §14)
  if (rutaId === 'loops' && departamentoId && departamentoId !== 'ai-engineering') {
    const customFileName = `loops--${departamentoId}`;

    // 1. Real: /__dashboard/real/oficina-ai/loops--<departamento>.json
    const realDeptData = await fetchStrictJson<SectionPayload<T>>(
      `/__dashboard/real/${folder}/${customFileName}.json`
    );
    if (realDeptData) {
      return { ...realDeptData, fuente: 'real' };
    }

    // 2. Ejemplo: /__dashboard/ejemplo/oficina-ai/loops--<departamento>.json
    const ejemploDeptData = await fetchStrictJson<SectionPayload<T>>(
      `/__dashboard/ejemplo/${folder}/${customFileName}.json`
    );
    if (ejemploDeptData) {
      return { ...ejemploDeptData, fuente: 'ejemplo' };
    }

    // 3. Si no existe ni real ni ejemplo, muestra sección vacía con "sin datos todavía"
    // (REGLA: NUNCA mostrar los datos de otro departamento).
    return {
      version: 1,
      ejemplo: false,
      generado: new Date().toISOString(),
      ruta: 'loops',
      alcance: {
        id: alcanceId,
        tipo: 'oficina',
        nombre: 'Oficina Artificial Intelligence',
        departamento: departamentoId,
        repo: repoId || null,
      },
      titulo: 'Loops',
      pregunta: '¿Cómo corre el trabajo y cómo fueron las corridas?',
      estado_datos: 'sin-datos',
      kpis: [
        { id: 'corridas', etiqueta: 'Corridas', valor: null, unidad: 'n', formato: 'entero', estado: 'neutro', detalle: 'Sin datos todavía' },
        { id: 'aprobadas', etiqueta: 'Aprobadas', valor: null, unidad: 'n', formato: 'entero', estado: 'neutro', detalle: null },
        { id: 'vueltas-media', etiqueta: 'Vueltas de corrección (media)', valor: null, unidad: 'n', formato: 'decimal', estado: 'neutro', detalle: null },
        { id: 'primer-intento', etiqueta: 'Revisiones aprobadas al primer intento', valor: null, unidad: '%', formato: 'porcentaje', estado: 'neutro', detalle: null },
      ],
      bloques: {
        loops: [],
        grafo: null,
        corridas: [],
      } as any,
      fuente: 'real',
    };
  }

  const forceEjemplo =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('fuente') === 'ejemplo' ||
      new URLSearchParams(window.location.search).get('ejemplo') === 'true');

  // 1. Intento: Real del alcance (si no se fuerza ejemplo)
  if (!forceEjemplo) {
    const realData = await fetchStrictJson<SectionPayload<T>>(
      `/__dashboard/real/${folder}/${rutaId}.json`
    );
    if (realData) {
      return { ...realData, fuente: 'real' };
    }
  }

  // 2. Intento: Ejemplo del alcance
  const ejemploData = await fetchStrictJson<SectionPayload<T>>(
    `/__dashboard/ejemplo/${folder}/${rutaId}.json`
  );
  if (ejemploData) {
    return { ...ejemploData, fuente: 'ejemplo' };
  }

  // 3. Intento: Ejemplo de oficina-ai para esa ruta
  if (folder !== 'oficina-ai' && folder !== 'ai-engineering') {
    const fallbackData = await fetchStrictJson<SectionPayload<T>>(
      `/__dashboard/ejemplo/oficina-ai/${rutaId}.json`
    );
    if (fallbackData) {
      return { ...fallbackData, fuente: 'ejemplo-fallback' };
    }
  }

  return null;
}

export type ResultadoDepartamento<T> =
  | { tipo: 'datos'; payload: SectionPayload<T> }
  | { tipo: 'sin-datos'; departamento: string }
  | { tipo: 'error' };

/**
 * Carga una sección filtrada por departamento (contrato §18, A115).
 * Sin departamento: el total, como siempre.
 * Con departamento: `<ruta>--<departamento>.json`, real y luego ejemplo.
 * Si no existe, «sin datos todavía»: nunca el total ni otro departamento.
 */
export async function fetchSectionDataDepartamento<T = any>(
  alcanceId: string,
  rutaId: string,
  repoId: string | null,
  departamentoId: string | null
): Promise<ResultadoDepartamento<T>> {
  if (!departamentoId) {
    const total = await fetchSectionData<T>(alcanceId, rutaId, repoId);
    return total ? { tipo: 'datos', payload: total } : { tipo: 'error' };
  }

  let folder = alcanceId;
  if (alcanceId === 'proyectos') {
    folder = repoId && repoId !== 'todos' ? `proyectos--${repoId}` : 'proyectos';
  }
  const archivo = `${rutaId}--${departamentoId}`;

  const forceEjemplo =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('fuente') === 'ejemplo' ||
      new URLSearchParams(window.location.search).get('ejemplo') === 'true');

  if (!forceEjemplo) {
    const real = await fetchStrictJson<SectionPayload<T>>(`/__dashboard/real/${folder}/${archivo}.json`);
    if (real) return { tipo: 'datos', payload: { ...real, fuente: 'real' } };
  }
  const ejemplo = await fetchStrictJson<SectionPayload<T>>(`/__dashboard/ejemplo/${folder}/${archivo}.json`);
  if (ejemplo) return { tipo: 'datos', payload: { ...ejemplo, fuente: 'ejemplo' } };

  return { tipo: 'sin-datos', departamento: departamentoId };
}

/**
 * Carga un archivo del alcance `ai-engineering` siguiendo la cascada:
 * 1. Real (`3-claude/memoria/feed/dashboard/ai-engineering/<file>.json`)
 * 2. Ejemplo (`2-contrato/datos-ejemplo/dashboard/ai-engineering/<file>.ejemplo.json`)
 */
async function fetchAiEngFile<T extends { version: number }>(
  fileBaseName: string
): Promise<(T & { fuente: 'real' | 'ejemplo' }) | null> {
  const forceEjemplo =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('fuente') === 'ejemplo' ||
      new URLSearchParams(window.location.search).get('ejemplo') === 'true');

  if (!forceEjemplo) {
    const realData = await fetchStrictJson<T>(
      `/__dashboard/real/ai-engineering/${fileBaseName}.json`
    );
    if (realData) {
      return { ...realData, fuente: 'real' };
    }
  }

  const ejemploData = await fetchStrictJson<T>(
    `/__dashboard/ejemplo/ai-engineering/${fileBaseName}.json`
  );
  if (ejemploData) {
    return { ...ejemploData, fuente: 'ejemplo' };
  }

  return null;
}

export async function fetchAiEngIndice(): Promise<AiEngIndiceData | null> {
  return fetchAiEngFile<AiEngIndiceData>('indice');
}

export async function fetchAiEngDashboard(rutaId: string): Promise<AiEngDashboardPayload | null> {
  return fetchAiEngFile<AiEngDashboardPayload>(rutaId);
}

export async function fetchAiEngEsfuerzo(): Promise<AiEngEsfuerzoPayload | null> {
  return fetchAiEngFile<AiEngEsfuerzoPayload>('esfuerzo');
}

/**
 * Formato oficial es-CO para dólares en el dashboard:
 * - Enteros: «US$980»
 * - Con centavos: «US$32,22»
 * - Menos de un centavo: «US$0,0934» (4 decimales)
 * - Nulo/indefinido: «—»
 */
export function formatUsd(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return '—';
  const num = typeof valor === 'number' ? valor : parseFloat(String(valor));
  if (isNaN(num)) return '—';

  const abs = Math.abs(num);
  if (abs > 0 && abs < 0.01) {
    const formatted = new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    }).format(num);
    return `US$${formatted}`;
  }

  const isInteger = Number.isInteger(num);
  const formatted = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: isInteger ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
  return `US$${formatted}`;
}

/**
 * Formateador de números y valores en español colombiano (es-CO)
 * Reglas:
 * - valor null/undefined -> "sin datos todavía"
 * - separador de miles con punto (.)
 * - decimales con coma (,)
 * - formato porcentaje: si <= 1 es fracción (0.781 -> 78,1 %)
 */
export function formatValue(
  valor: number | string | null | undefined,
  unidad: string,
  formato: 'entero' | 'decimal' | 'porcentaje' | 'usd' | 'texto'
): string {
  if (valor === null || valor === undefined) {
    return 'sin datos todavía';
  }

  if (formato === 'texto') {
    return String(valor);
  }

  const num = typeof valor === 'number' ? valor : parseFloat(String(valor));
  if (isNaN(num)) return String(valor);

  switch (formato) {
    case 'usd': {
      // Formato es-CO para dólares: $ 3,78 o $ 1.250,00
      const formatted = new Intl.NumberFormat('es-CO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(num);
      return `$ ${formatted}`;
    }
    case 'porcentaje': {
      let pct = num;
      if (pct <= 1 && pct > 0) {
        pct = pct * 100;
      }
      const formatted = new Intl.NumberFormat('es-CO', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(pct);
      return `${formatted} %`;
    }
    case 'decimal': {
      const formatted = new Intl.NumberFormat('es-CO', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      }).format(num);
      return unidad && unidad !== 'n' ? `${formatted} ${unidad}` : formatted;
    }
    case 'entero': {
      const formatted = new Intl.NumberFormat('es-CO', {
        maximumFractionDigits: 0,
      }).format(num);
      return unidad && unidad !== 'n' ? `${formatted} ${unidad}` : formatted;
    }
    default:
      return String(valor);
  }
}

