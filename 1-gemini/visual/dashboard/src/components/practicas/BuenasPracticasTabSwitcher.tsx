import React from 'react';
import { ShieldCheck, Cpu } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

export interface BuenasPracticasTabSwitcherProps {
  activeTab: 'llmops' | 'agentops';
  isAiEngMode: boolean;
  llmopsSubtitle?: string;
  agentopsSubtitle?: string;
  /** «compacto»: botón segmentado pequeño junto al título (19 · Cumplimiento de prácticas, 2026-12-23). */
  variante?: 'grande' | 'compacto';
}

/**
 * Selector grande superior de dos pestañas para «19 · Cumplimiento de prácticas»:
 * - «LLMOps · 63 prácticas»
 * - «AgentOps · 16 prácticas»
 * Cambiar de pestaña cambia la ruta (buenas-practicas/practicas <-> agentops)
 * conservando alcance y departamento, y manteniendo activo «19 · Cumplimiento de prácticas» en el menú.
 */
export const BuenasPracticasTabSwitcher: React.FC<BuenasPracticasTabSwitcherProps> = ({
  activeTab,
  isAiEngMode,
  llmopsSubtitle = '10 familias · evaluación de modelos, prompts y guardrails',
  agentopsSubtitle = '5 familias · operación de agentes que deciden y actúan (8 compartidas con LLMOps)',
  variante = 'grande',
}) => {
  const handleSelectTab = (target: 'llmops' | 'agentops') => {
    if (target === activeTab) return;

    const nextRoute =
      target === 'llmops'
        ? isAiEngMode
          ? 'practicas'
          : 'buenas-practicas'
        : 'agentops';

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('route', nextRoute);
      url.searchParams.delete('practica');
      if (isAiEngMode) {
        url.searchParams.set('departamento', 'ai-engineering');
      }
      window.history.pushState({}, '', url.toString());
    }

    useDashboardStore.setState({
      activeRoute: nextRoute,
    });
  };

  if (variante === 'compacto') {
    const opciones: { id: 'llmops' | 'agentops'; nombre: string; n: number }[] = [
      { id: 'llmops', nombre: 'LLMOps', n: 63 },
      { id: 'agentops', nombre: 'AgentOps', n: 16 },
    ];
    return (
      <div
        role="tablist"
        aria-label="Selector de catálogo en 19 · Cumplimiento de prácticas"
        className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-surface-2 ring-1 ring-border"
      >
        {opciones.map((o) => {
          const on = activeTab === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="tab"
              id={`unified-tab-${o.id}`}
              aria-selected={on}
              title={o.id === 'llmops' ? llmopsSubtitle : agentopsSubtitle}
              onClick={() => handleSelectTab(o.id)}
              className={cn(
                'h-9 px-3.5 rounded-md inline-flex items-center gap-2 text-sm whitespace-nowrap transition-colors cursor-pointer',
                on
                  ? 'bg-surface text-text font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text'
              )}
            >
              {o.nombre}
              <span className="font-mono text-xs text-text-muted">{o.n}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label="Selector de catálogo en 19 · Cumplimiento de prácticas"
      className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 rounded-xl bg-surface-2/80 border border-border"
    >
      {/* Pestaña 1: LLMOps · 63 prácticas */}
      <button
        type="button"
        role="tab"
        id="unified-tab-llmops"
        aria-selected={activeTab === 'llmops'}
        onClick={() => handleSelectTab('llmops')}
        className={cn(
          'flex items-start gap-3 p-3.5 rounded-lg border text-left transition-all cursor-pointer select-none',
          activeTab === 'llmops'
            ? 'bg-surface text-text border-border shadow-xs ring-1 ring-action/30'
            : 'bg-transparent text-text-muted border-transparent hover:text-text hover:bg-surface/50'
        )}
      >
        <div
          className={cn(
            'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors',
            activeTab === 'llmops'
              ? 'bg-action text-white border-action'
              : 'bg-surface text-text-muted border-border'
          )}
        >
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-text truncate">
              LLMOps · 63 prácticas
            </span>
            <span
              className={cn(
                'text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0',
                activeTab === 'llmops'
                  ? 'bg-action/15 text-action border-action/30 font-semibold'
                  : 'bg-surface text-text-muted border-border'
              )}
            >
              19 · LLMOps
            </span>
          </div>
          <p className="text-xs text-text-muted truncate mt-0.5">
            {llmopsSubtitle}
          </p>
        </div>
      </button>

      {/* Pestaña 2: AgentOps · 16 prácticas */}
      <button
        type="button"
        role="tab"
        id="unified-tab-agentops"
        aria-selected={activeTab === 'agentops'}
        onClick={() => handleSelectTab('agentops')}
        className={cn(
          'flex items-start gap-3 p-3.5 rounded-lg border text-left transition-all cursor-pointer select-none',
          activeTab === 'agentops'
            ? 'bg-surface text-text border-border shadow-xs ring-1 ring-action/30'
            : 'bg-transparent text-text-muted border-transparent hover:text-text hover:bg-surface/50'
        )}
      >
        <div
          className={cn(
            'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors',
            activeTab === 'agentops'
              ? 'bg-action text-white border-action'
              : 'bg-surface text-text-muted border-border'
          )}
        >
          <Cpu className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-text truncate">
              AgentOps · 16 prácticas
            </span>
            <span
              className={cn(
                'text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0',
                activeTab === 'agentops'
                  ? 'bg-action/15 text-action border-action/30 font-semibold'
                  : 'bg-surface text-text-muted border-border'
              )}
            >
              20 · AgentOps
            </span>
          </div>
          <p className="text-xs text-text-muted truncate mt-0.5">
            {agentopsSubtitle}
          </p>
        </div>
      </button>
    </div>
  );
};
