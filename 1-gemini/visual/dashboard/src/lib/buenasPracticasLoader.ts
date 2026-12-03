/**
 * Cargador compartido en memoria para los datos de Buenas Prácticas del Dashboard 19 general.
 * Carga una sola vez y guarda en memoria para enriquecer los bloques de AI Engineering.
 */

export interface GeneralBuenasPracticasData {
  catalogoByN: Map<number, any>;
  evaluacionAiEngByN: Map<number, any>;
  evaluacionAiEngMeta: any;
  rawPayload: any;
}

let cachedDataPromise: Promise<GeneralBuenasPracticasData | null> | null = null;

export async function fetchBuenasPracticasGeneral(): Promise<GeneralBuenasPracticasData | null> {
  if (cachedDataPromise) {
    return cachedDataPromise;
  }

  cachedDataPromise = (async () => {
    async function tryFetch(url: string) {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    }

    // 1. Probar datos reales
    let data = await tryFetch('/__dashboard/real/oficina-ai/buenas-practicas.json');
    // 2. Si no existe, probar datos de ejemplo
    if (!data) {
      data = await tryFetch('/__dashboard/ejemplo/oficina-ai/buenas-practicas.json');
    }

    if (!data || !data.bloques) {
      return null;
    }

    const catalogoByN = new Map<number, any>();
    if (Array.isArray(data.bloques.catalogo)) {
      data.bloques.catalogo.forEach((item: any) => {
        if (item && typeof item.n === 'number') {
          catalogoByN.set(item.n, item);
        }
      });
    }

    const evaluacionAiEngByN = new Map<number, any>();
    const evalAi = data.bloques.evaluaciones?.['ai-engineering'];
    if (evalAi && Array.isArray(evalAi.practicas)) {
      evalAi.practicas.forEach((item: any) => {
        if (item && typeof item.n === 'number') {
          evaluacionAiEngByN.set(item.n, item);
        }
      });
    }

    return {
      catalogoByN,
      evaluacionAiEngByN,
      evaluacionAiEngMeta: evalAi || null,
      rawPayload: data,
    };
  })();

  return cachedDataPromise;
}

export interface PracticaItemBase {
  n: number;
  nombre?: string;
  familia?: string;
  prioridad?: string;
  estado?: string;
  agentops?: any;
}

/**
 * Combina un item básico de AI Engineering con el catálogo general y la evaluación de AI Eng.
 * Fuente de verdad del estado: la evaluación general.
 */
export function enrichPracticaWithGeneral(
  base: PracticaItemBase,
  general: GeneralBuenasPracticasData | null
) {
  const cat = general?.catalogoByN.get(base.n);
  const evalItem = general?.evaluacionAiEngByN.get(base.n);

  const finalEstado = evalItem?.estado || base.estado || 'sin-datos';
  const estadoNoCoincide = Boolean(
    base.estado && evalItem?.estado && base.estado !== evalItem.estado
  );

  return {
    n: base.n,
    nombre: cat?.nombre || base.nombre || `Práctica ${base.n}`,
    familia: cat?.familia || base.familia || 'General',
    corto: cat?.corto || cat?.familia || base.familia || 'General',
    prioridad: cat?.prioridad || base.prioridad || 'Recomendada',
    por_que: cat?.por_que || null,
    explicacion: cat?.explicacion || null,
    estado: finalEstado,
    estadoTabla: base.estado,
    estadoNoCoincide,
    detalle: evalItem?.detalle || null,
    como_se_comprueba: evalItem?.como_se_comprueba || null,
    fecha_revision:
      evalItem?.fecha_revision || general?.evaluacionAiEngMeta?.fecha || null,
    frescura: evalItem?.frescura || null,
    evidencia: evalItem?.evidencia || null,
    excepcion: evalItem?.excepcion || null,
    ultimo_cambio: evalItem?.ultimo_cambio || null,
    agentops: base.agentops ?? cat?.agentops ?? null,
  };
}
