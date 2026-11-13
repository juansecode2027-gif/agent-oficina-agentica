import React, { useState } from 'react';
import { Plus, MoreHorizontal, Clock, Tag } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { cn } from '../lib/utils';

interface Task {
  id: string;
  title: string;
  tag: string;
  priority: 'low' | 'medium' | 'high';
  due: string;
}

export const KanbanPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
  const isModelC = visualModel === 'model-c';

  const [columns, setColumns] = useState<{ [key: string]: Task[] }>({
    'To Do': [
      {
        id: 'TASK-101',
        title: 'Design high-density dashboard layouts',
        tag: 'UI/UX',
        priority: 'high',
        due: 'Tomorrow',
      },
      {
        id: 'TASK-102',
        title: 'Audit token consumption metrics for LLM calls',
        tag: 'Backend',
        priority: 'medium',
        due: '3 days',
      },
    ],
    'In Progress': [
      {
        id: 'TASK-103',
        title: 'Integrate Recharts dotted stroke area visualization',
        tag: 'Frontend',
        priority: 'high',
        due: 'Today',
      },
      {
        id: 'TASK-104',
        title: 'Refactor prompt injection defenses',
        tag: 'Security',
        priority: 'medium',
        due: '4 days',
      },
    ],
    'In Review': [
      {
        id: 'TASK-105',
        title: 'Test cross-browser sidebar animations',
        tag: 'QA',
        priority: 'low',
        due: 'Today',
      },
    ],
    Done: [
      {
        id: 'TASK-106',
        title: 'Create shadcn theme selector with 10 presets',
        tag: 'Styling',
        priority: 'high',
        due: 'Completed',
      },
      {
        id: 'TASK-107',
        title: 'Setup Vite + React 19 + Tailwind v4 structure',
        tag: 'DevOps',
        priority: 'medium',
        due: 'Completed',
      },
    ],
  });

  const priorityColor = (p: Task['priority']) => {
    switch (p) {
      case 'high':
        return 'text-rose-400 bg-rose-950/60 border-rose-800/50';
      case 'medium':
        return 'text-amber-400 bg-amber-950/60 border-amber-800/50';
      case 'low':
        return 'text-emerald-400 bg-emerald-950/60 border-emerald-800/50';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-100">Kanban Board</h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Track sprints, tickets, and operational workflow stages.
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer">
          <Plus className="w-3.5 h-3.5" />
          <span>New Task</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {Object.entries(columns).map(([colName, tasks]) => (
          <div
            key={colName}
            className={cn(
              'rounded-xl bg-neutral-900/40 border border-neutral-800/80 p-3 flex flex-col',
              isModelC && 'rounded-2xl backdrop-blur-md'
            )}
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-200">
                  {colName}
                </span>
                <span className="px-1.5 py-0.2 rounded-full bg-neutral-800 text-neutral-400 text-[10px] font-mono">
                  {tasks.length}
                </span>
              </div>
              <button className="text-neutral-500 hover:text-neutral-300">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 rounded-lg bg-neutral-900 border border-neutral-800/80 hover:border-neutral-700 transition shadow-sm cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-neutral-500">
                      {task.id}
                    </span>
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border',
                        priorityColor(task.priority)
                      )}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <h4 className="text-xs font-medium text-neutral-200 mt-2 line-clamp-2">
                    {task.title}
                  </h4>
                  <div className="mt-3 pt-2 border-t border-neutral-800/60 flex items-center justify-between text-[10px] text-neutral-400">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3 text-neutral-500" />
                      {task.tag}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3 text-neutral-500" />
                      {task.due}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

