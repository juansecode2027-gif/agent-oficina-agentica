import React from 'react';
import { useDashboardStore, RouteId } from '../../store/useDashboardStore';
import { ROUTE_ACCENTS } from '../../lib/accents';
import { cn } from '../../lib/utils';
import {
  LayoutDashboard,
  Bot,
  Repeat,
  Shield,
  Cpu,
  Award,
  DollarSign,
} from 'lucide-react';

interface PillItem {
  id: RouteId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PILLS: PillItem[] = [
  { id: 'inicio', label: 'Inicio', icon: LayoutDashboard },
  { id: 'agentes', label: '1 · Agentes', icon: Bot },
  { id: 'loops', label: '2 · Loops', icon: Repeat },
  { id: 'arnes', label: '3 · Arnés', icon: Shield },
  { id: 'llmops', label: '4 · LLM / LLMOps', icon: Cpu },
  { id: 'evals', label: '5 · Evals', icon: Award },
  { id: 'costos', label: '6 · Costos', icon: DollarSign },
];

export const SectionPillsNav: React.FC = () => {
  const { activeRoute, setActiveRoute, modo } = useDashboardStore();

  return (
    <div className="w-full overflow-x-auto pb-1 pt-1 -mt-1">
      <div className="flex items-center gap-2 min-w-max p-1 rounded-xl bg-surface-2/40 border border-border">
        {PILLS.map((p) => {
          const isActive = activeRoute === p.id;
          const accent = ROUTE_ACCENTS[p.id] || ROUTE_ACCENTS.inicio;
          const accentHex = modo === 'claro' ? accent.lightHex : accent.darkHex;
          const Icon = p.icon;

          return (
            <button
              key={p.id}
              onClick={() => setActiveRoute(p.id)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all duration-200 cursor-pointer select-none font-medium',
                isActive
                  ? 'bg-surface shadow-xs font-bold'
                  : 'hover:bg-surface/60 text-text-muted hover:text-text'
              )}
              style={
                isActive
                  ? {
                      borderWidth: '1.5px',
                      borderStyle: 'solid',
                      borderColor: accentHex,
                      color: accentHex,
                    }
                  : undefined
              }
              aria-current={isActive ? 'page' : undefined}
            >
              <div
                className="w-4 h-4 rounded-md flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: `${accentHex}18`,
                  color: accentHex,
                }}
              >
                <Icon className="w-3 h-3" />
              </div>
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
