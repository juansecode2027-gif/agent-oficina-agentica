// Chat RAG (construido por Claude como excepción autorizada por Juanse el 2026-12-03; Gemini lo rediseña).
import { create } from 'zustand';

interface ChatRagState {
  abierto: boolean;
  abrir: () => void;
  cerrar: () => void;
}

export const useChatRagStore = create<ChatRagState>((set) => ({
  abierto: false,
  abrir: () => set({ abierto: true }),
  cerrar: () => set({ abierto: false }),
}));
