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

interface ModoAnalisisState {
  combinacion: IdCombinacion;
  vista: 'visual' | 'informe';
  elegir: (c: IdCombinacion) => void;
  setVista: (v: 'visual' | 'informe') => void;
}

export const useModoAnalisisStore = create<ModoAnalisisState>((set) => ({
  combinacion: 'cambio',
  vista: 'visual',
  elegir: (combinacion) => set({ combinacion }),
  setVista: (vista) => set({ vista }),
}));
