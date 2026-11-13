import React, { useState } from 'react';
import { Database, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';

export const ReactQueryPage: React.FC = () => {
  const [isFetching, setIsFetching] = useState(false);
  const [lastRefetch, setLastRefetch] = useState('Just now');

  const queries = [
    { key: "['dashboard', 'overview']", status: 'fresh', staleIn: '5m', observers: 4 },
    { key: "['workspaces', 'list']", status: 'fresh', staleIn: '2m', observers: 1 },
    { key: "['users', 'all']", status: 'stale', staleIn: '0s', observers: 2 },
    { key: "['products', 'catalog']", status: 'inactive', staleIn: 'Expired', observers: 0 },
    { key: "['notifications', 'unread']", status: 'fetching', staleIn: 'Active', observers: 1 },
  ];

  const handleRefetchAll = () => {
    setIsFetching(true);
    setTimeout(() => {
      setIsFetching(false);
      setLastRefetch(new Date().toLocaleTimeString());
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-500" />
            <span>React Query DevTools & Cache</span>
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Query cache inspector, garbage collection timers, and optimistic mutations.
          </p>
        </div>
        <button
          onClick={handleRefetchAll}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border hover:bg-surface-2 text-text text-xs font-medium transition cursor-pointer"
        >
          <RefreshCw className={cn('w-3.5 h-3.5', isFetching && 'animate-spin text-blue-500')} />
          <span>Refetch All</span>
        </button>
      </div>

      <div className="rounded-xl bg-surface border border-border overflow-hidden shadow-xs">
        <div className="p-3 bg-surface-2 border-b border-border flex items-center justify-between text-xs text-text-muted">
          <span>Active Queries: 5</span>
          <span>Last sync: {lastRefetch}</span>
        </div>

        <div className="divide-y divide-border text-xs">
          {queries.map((q, idx) => (
            <div
              key={idx}
              className="p-3.5 flex items-center justify-between hover:bg-surface-2/60 transition"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase border',
                    q.status === 'fresh'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60'
                      : q.status === 'stale'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800/60'
                      : q.status === 'fetching'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300 dark:border-blue-800/60'
                      : 'bg-surface-2 text-text-muted border-border'
                  )}
                >
                  {q.status}
                </span>
                <span className="font-mono text-text font-medium">{q.key}</span>
              </div>

              <div className="flex items-center gap-6 text-text-muted">
                <span>Stale in: {q.staleIn}</span>
                <span>Observers: {q.observers}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
