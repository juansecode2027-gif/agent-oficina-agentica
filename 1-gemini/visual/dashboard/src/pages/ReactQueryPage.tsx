import React, { useState } from 'react';
import { Database, RefreshCw, CheckCircle, Clock } from 'lucide-react';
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
          <h1 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-500" />
            <span>React Query DevTools & Cache</span>
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Query cache inspector, garbage collection timers, and optimistic mutations.
          </p>
        </div>
        <button
          onClick={handleRefetchAll}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-200 text-xs font-medium transition cursor-pointer"
        >
          <RefreshCw className={cn('w-3.5 h-3.5', isFetching && 'animate-spin text-blue-400')} />
          <span>Refetch All</span>
        </button>
      </div>

      <div className="rounded-xl bg-neutral-900/50 border border-neutral-800 overflow-hidden">
        <div className="p-3 bg-neutral-950/60 border-b border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
          <span>Active Queries: 5</span>
          <span>Last sync: {lastRefetch}</span>
        </div>

        <div className="divide-y divide-neutral-800/60 text-xs">
          {queries.map((q, idx) => (
            <div
              key={idx}
              className="p-3.5 flex items-center justify-between hover:bg-neutral-800/30 transition"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'w-2 h-2 rounded-full',
                    q.status === 'fresh'
                      ? 'bg-emerald-500'
                      : q.status === 'stale'
                      ? 'bg-amber-500'
                      : q.status === 'fetching'
                      ? 'bg-blue-500 animate-ping'
                      : 'bg-neutral-600'
                  )}
                ></span>
                <span className="font-mono text-neutral-200 font-semibold">
                  {q.key}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <span
                  className={cn(
                    'px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider',
                    q.status === 'fresh'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                      : q.status === 'stale'
                      ? 'bg-amber-950 text-amber-400 border border-amber-800/50'
                      : q.status === 'fetching'
                      ? 'bg-blue-950 text-blue-400 border border-blue-800/50'
                      : 'bg-neutral-800 text-neutral-400'
                  )}
                >
                  {q.status}
                </span>
                <span className="text-neutral-500 font-mono text-[11px] w-16 text-right">
                  {q.staleIn}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

