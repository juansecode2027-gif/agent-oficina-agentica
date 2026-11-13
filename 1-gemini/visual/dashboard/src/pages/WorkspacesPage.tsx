import React from 'react';
import { Plus, Users, Folder, Shield, ArrowUpRight } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { cn } from '../lib/utils';

export const WorkspacesPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
  const isModelC = visualModel === 'model-c';

  const workspaces = [
    {
      name: 'Engineering Hub',
      role: 'Owner',
      members: 14,
      projects: 8,
      status: 'Active',
      color: 'bg-blue-600',
    },
    {
      name: 'AI Operations Lab',
      role: 'Administrator',
      members: 6,
      projects: 3,
      status: 'Active',
      color: 'bg-emerald-600',
    },
    {
      name: 'Client Delivery & Sales',
      role: 'Member',
      members: 22,
      projects: 12,
      status: 'Active',
      color: 'bg-amber-600',
    },
    {
      name: 'Security & Compliance',
      role: 'Viewer',
      members: 4,
      projects: 2,
      status: 'Archived',
      color: 'bg-rose-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-100">Workspaces</h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage your team environments, roles, and project permissions.
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          <span>New Workspace</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {workspaces.map((ws, i) => (
          <div
            key={i}
            className={cn(
              'p-5 border transition-all',
              isModelC
                ? 'rounded-2xl bg-neutral-900/60 backdrop-blur-md border-neutral-800/80 shadow-lg'
                : 'rounded-xl bg-neutral-900/50 border-neutral-800/80'
            )}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-xs',
                    ws.color
                  )}
                >
                  {ws.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-neutral-100">
                    {ws.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-neutral-400">
                    <span className="flex items-center gap-1">
                      <Shield className="w-3 h-3 text-neutral-500" />
                      {ws.role}
                    </span>
                    <span>•</span>
                    <span className="text-emerald-400 font-medium">
                      {ws.status}
                    </span>
                  </div>
                </div>
              </div>
              <button className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-800 transition">
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 pt-4 border-t border-neutral-800/60 flex items-center justify-between text-xs text-neutral-400">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-neutral-500" />
                <span>{ws.members} Members</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5 text-neutral-500" />
                <span>{ws.projects} Active Repos</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

