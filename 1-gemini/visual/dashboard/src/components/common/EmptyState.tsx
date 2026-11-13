import React from 'react';
import { Database, Inbox } from 'lucide-react';

interface EmptyStateProps {
  titulo?: string;
  mensaje?: string;
  icono?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  titulo = 'Sin datos todavía',
  mensaje = 'Aún no hay corridas reales registradas para este alcance.',
  icono,
}) => {
  return (
    <div className="p-8 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/20 text-center flex flex-col items-center justify-center space-y-2">
      <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 mb-1">
        {icono || <Inbox className="w-5 h-5" />}
      </div>
      <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
        {titulo}
      </h3>
      <p className="text-xs text-neutral-500 max-w-sm">
        {mensaje}
      </p>
    </div>
  );
};

