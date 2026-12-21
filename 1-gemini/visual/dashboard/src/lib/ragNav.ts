// Pestaña del dashboard 21 · RAG Documentación pedida desde el menú «RAG · Buscador».
// La página la toma al montarse (o al instante si ya está abierta) y la limpia: no queda en la URL ni se recuerda.
import { create } from 'zustand';

export type PestanaRag = 'indicadores' | 'tabla' | 'golden' | 'configuracion' | 'manual';

interface RagNavState {
  pedida: PestanaRag | null;
  pedir: (p: PestanaRag) => void;
  limpiar: () => void;
}

export const useRagNavStore = create<RagNavState>((set) => ({
  pedida: null,
  pedir: (pedida) => set({ pedida }),
  limpiar: () => set({ pedida: null }),
}));
