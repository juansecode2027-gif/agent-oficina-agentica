// Botón «Chat RAG» de los menús (general y AI Engineering).
import React from 'react';
import { MessageSquare } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useChatRagStore } from './chatRagStore';

export const ChatRagButton: React.FC<{ expandido: boolean }> = ({ expandido }) => {
  const { abierto, abrir } = useChatRagStore();
  return (
    <div className="p-2 border-t border-sidebar-border">
      <button
        type="button"
        onClick={() => abrir()}
        title="Chat RAG · Retrieval-Augmented Generation"
        aria-label="Chat RAG, Retrieval-Augmented Generation"
        aria-expanded={abierto}
        className={cn(
          'w-full min-h-11 flex items-center gap-2 px-2 py-1 rounded-md border border-sidebar-border cursor-pointer text-left transition-colors hover:bg-sidebar-accent focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
          abierto && 'bg-sidebar-accent',
          !expandido && 'justify-center px-0'
        )}
      >
        <span className="w-8 h-8 rounded-lg bg-action text-white flex items-center justify-center shrink-0">
          <MessageSquare className="w-4 h-4" />
        </span>
        {expandido && (
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-sidebar-foreground leading-tight">Chat RAG</span>
            <span className="block text-[10px] text-sidebar-foreground/70 leading-tight truncate">Retrieval-Augmented Generation</span>
          </span>
        )}
      </button>
    </div>
  );
};
