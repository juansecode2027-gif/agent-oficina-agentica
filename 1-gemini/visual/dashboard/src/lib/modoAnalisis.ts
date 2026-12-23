// Modo análisis del RAG (A118, contrato §19). Dibujo de Claude por excepción; Gemini lo pule después.
// Lee `oficina-ai/rag-analisis.json` (lo escribe 3-claude/rag/informe_analisis.py, sin tokens). Todo texto se pinta
// como texto. Lo único que se recuerda es qué combinación está abierta, y solo en memoria.
import { create } from 'zustand';

export type IdCombinacion = 'juez' | 'calidad' | 'nose' | 'cambio' | 'gasto';
export type EstadoCombinacion = 'atencion' | 'pendiente' | 'ok' | 'sin-datos';

export interface CifraAnalisis {
  etiqueta: string;
  valor: string;
  detalle: string;
}

export interface CombinacionAnalisis {
  id: IdCombinacion;
  n: number;
  corto: string;
  tecnico: string;
  titulo: string;
  pregunta: string;
  compara: string;
  porque_compara: string;
  porque_dos: string;
  opciones: string[];
  mira: string;
  actua: string;
  estado: EstadoCombinacion;
  cifras: CifraAnalisis[];
  tabla: { columnas: string[]; filas: string[][] };
  sugerencia: string;
  fuentes: string[];
  /** Solo en «juez»: si ya se puede abrir «Tú vs el juez» (A118). */
  detalle?: { disponible: boolean; faltan: number | null };
}

export interface InformeAnalisis {
  version: number;
  ejemplo: boolean;
  generado: string;
  corpus: string;
  combinaciones: CombinacionAnalisis[];
  fuente?: 'real' | 'ejemplo';
}

export const ESTADO_ANALISIS: Record<EstadoCombinacion, { punto: string; texto: string }> = {
  atencion: { punto: 'bg-state-alerta', texto: 'hay algo que decidir' },
  pendiente: { punto: 'bg-text-muted', texto: 'falta un paso tuyo' },
  ok: { punto: 'bg-state-ok', texto: 'nada urgente' },
  'sin-datos': { punto: 'border border-text-muted bg-transparent', texto: 'sin datos todavía' },
};

export const RUTA_INFORME_MD = '3-claude/memoria/feed/dashboard/oficina-ai/rag-analisis.md';

async function leer(url: string): Promise<InformeAnalisis | null> {
  try {
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!r.ok || !(r.headers.get('content-type') || '').includes('application/json')) return null;
    const d = await r.json();
    if (!d || d.version !== 1 || !Array.isArray(d.combinaciones)) return null;
    return d as InformeAnalisis;
  } catch {
    return null;
  }
}

/** Real primero; si no existe, el ejemplo del contrato (marcado como ejemplo). */
export async function cargarInforme(): Promise<InformeAnalisis | null> {
  const real = await leer('/__dashboard/real/oficina-ai/rag-analisis.json');
  if (real) return { ...real, fuente: 'real' };
  const ej = await leer('/__dashboard/ejemplo/oficina-ai/rag-analisis.json');
  return ej ? { ...ej, fuente: 'ejemplo' } : null;
}

// --- «Tú vs el juez» (contrato §19, rag-juez-detalle.json). Solo existe cuando Juanse terminó la hoja. ---

export type Veredicto = 'bien' | 'mal';
export type Respaldo = 'si' | 'parcial' | 'no';

export interface ItemJuez {
  anon: string;
  id_caso: string;
  pregunta: string;
  respuesta: string;
  tu: { veredicto: Veredicto; nota: string };
  juez: {
    veredicto: Veredicto | null;
    explicacion: string;
    afirmaciones: { texto: string; respaldo: Respaldo; fragmentos: number[] }[] | null;
    fidelidad: number | null;
    relevancia_1a5: number | null;
  };
  coinciden: boolean;
  trampa: { tipo: string; explicacion: string; antes?: string; despues?: string; agregado?: string } | null;
}

export interface DetalleJuez {
  version: number;
  ejemplo: boolean;
  generado: string;
  corpus: string;
  calibracion: string;
  resumen: {
    calificadas: number;
    coinciden: number;
    porcentaje: number | null;
    meta: number;
    supera: boolean;
    kappa: number | null;
    malas: { total: number; juez: number; tu: number };
    matriz: { bien_bien: number; bien_mal: number; mal_bien: number; mal_mal: number };
  };
  items: ItemJuez[];
  fuente?: 'real' | 'ejemplo';
}

async function leerDetalle(url: string): Promise<DetalleJuez | null> {
  try {
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!r.ok || !(r.headers.get('content-type') || '').includes('application/json')) return null;
    const d = await r.json();
    if (!d || d.version !== 1 || !Array.isArray(d.items) || !d.resumen) return null;
    return d as DetalleJuez;
  } catch {
    return null;
  }
}

/** Real primero (solo existe al terminar la hoja). El ejemplo del contrato se usa solo si no hay informe real:
 *  con informe real y hoja sin terminar devuelve null, para no mostrar notas inventadas como si fueran las tuyas. */
export async function cargarDetalleJuez(): Promise<DetalleJuez | null> {
  const real = await leerDetalle('/__dashboard/real/oficina-ai/rag-juez-detalle.json');
  if (real) return { ...real, fuente: 'real' };
  if (await leer('/__dashboard/real/oficina-ai/rag-analisis.json')) return null;
  const ej = await leerDetalle('/__dashboard/ejemplo/oficina-ai/rag-juez-detalle.json');
  return ej ? { ...ej, fuente: 'ejemplo' } : null;
}

// «Observar y decidir» (A119): los 7 temas de Observability y la decisión de Modo análisis que cuelga de cada uno.
// Opinión (2) y Ciclo de mejora (6) todavía no tienen decisión propia: se miran, no se deciden.
// El grupo «D · En vivo» (8 Trazas, 9 Latencia, 10 Evals en línea, 11 Alertas) tiene decisiones fijas en la pantalla: no viene del informe, porque sus datos son en vivo.
export type NumeroTema = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export const COMBINACION_DE_TEMA: Record<NumeroTema, IdCombinacion | null> = {
  1: 'gasto', 2: null, 3: 'calidad', 4: 'nose', 5: 'juez', 6: null, 7: 'cambio', 8: null, 9: null, 10: null, 11: null,
};
export const TEMA_DE_COMBINACION: Record<IdCombinacion, NumeroTema> = { gasto: 1, calidad: 3, nose: 4, juez: 5, cambio: 7 };

interface ModoAnalisisState {
  tema: NumeroTema;
  combinacion: IdCombinacion;
  vista: 'visual' | 'informe';
  elegir: (c: IdCombinacion) => void;
  elegirTema: (n: NumeroTema) => void;
  setVista: (v: 'visual' | 'informe') => void;
}

export const useModoAnalisisStore = create<ModoAnalisisState>((set) => ({
  tema: 3,
  combinacion: 'calidad',
  vista: 'visual',
  elegir: (combinacion) => set({ combinacion, tema: TEMA_DE_COMBINACION[combinacion], vista: 'visual' }),
  elegirTema: (tema) => set((s) => ({ tema, combinacion: COMBINACION_DE_TEMA[tema] ?? s.combinacion, vista: 'visual' })),
  setVista: (vista) => set({ vista }),
}));
