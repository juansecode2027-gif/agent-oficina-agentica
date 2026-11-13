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
  const { activeRoute, setActiveRoute } = useDashboardStore();

  return (
    <div className="w-full overflow-x-auto pb-1 pt-1 -mt-2">
      <div className="flex items-center gap-1.5 min-w-max">
        {PILLS.map((p) => {
          const isActive = activeRoute === p.id;
          const accent = ROUTE_ACCENTS[p.id] || ROUTE_ACCENTS.inicio;
          const Icon = p.icon;

          return (
            <button
              key={p.id}
              onClick={() => setActiveRoute(p.id)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer border select-none',
                isActive
                  ? 'bg-surface shadow-xs text-text border-current font-semibold'
                  : 'bg-surface-2/60 hover:bg-surface-2 text-text-muted hover:text-text border-border'
              )}
              style={
                isActive
                  ? {
                      borderColor: accent.darkHex,
                      color: accent.darkHex,
                    }
                  : undefined
              }
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
