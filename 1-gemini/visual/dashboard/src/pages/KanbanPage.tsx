import React, { useState } from 'react';
import { Plus, Clock, Tag } from 'lucide-react';
import { cn } from '../lib/utils';

interface Task {
  id: string;
  title: string;
  tag: string;
  priority: 'low' | 'medium' | 'high';
  due: string;
}

export const KanbanPage: React.FC = () => {
  const [columns] = useState<{ [key: string]: Task[] }>({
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
        return 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800/50';
      case 'medium':
        return 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/50';
      case 'low':
        return 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/50';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text">Kanban Board</h1>
          <p className="text-xs text-text-muted mt-0.5">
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
            className="rounded-xl bg-surface-2/60 border border-border p-3 flex flex-col shadow-xs"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-text">
                  {colName}
                </span>
                <span className="px-1.5 py-0.2 rounded-full bg-surface border border-border text-text-muted text-[10px] font-mono">
                  {tasks.length}
                </span>
              </div>
              <button className="text-text-muted hover:text-text cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 rounded-lg bg-surface border border-border hover:border-text-faint transition shadow-xs cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-text-faint">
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
                  <h4 className="text-xs font-medium text-text mt-2 line-clamp-2">
                    {task.title}
                  </h4>
                  <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[10px] text-text-muted">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3 text-text-faint" />
                      {task.tag}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-text-faint">
                      <Clock className="w-3 h-3 text-text-faint" />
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
