// Chat RAG (construido por Claude como excepción autorizada por Juanse el 2026-12-03; Gemini lo rediseña).
import { create } from 'zustand';

export type PestanaChatRag = 'query' | 'obs';

interface ChatRagState {
  abierto: boolean;
  /** Pestaña que pidió quien lo abrió (el menú «RAG · Buscador»); el panel la toma y la limpia. */
  pestanaPedida: PestanaChatRag | null;
  abrir: (pestana?: PestanaChatRag) => void;
  cerrar: () => void;
  limpiarPedido: () => void;
}

export const useChatRagStore = create<ChatRagState>((set) => ({
  abierto: false,
  pestanaPedida: null,
  abrir: (pestana) => set({ abierto: true, pestanaPedida: pestana ?? null }),
  cerrar: () => set({ abierto: false }),
  limpiarPedido: () => set({ pestanaPedida: null }),
}));
