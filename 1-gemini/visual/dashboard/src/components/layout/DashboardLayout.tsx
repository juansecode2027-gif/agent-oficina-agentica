import React, { useEffect } from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { CommandPalette } from './CommandPalette';
import { InicioPage } from '../../pages/InicioPage';
import { AgentesPage } from '../../pages/AgentesPage';
import { LoopsPage } from '../../pages/LoopsPage';
import { ArnesPage } from '../../pages/ArnesPage';
import { LlmopsPage } from '../../pages/LlmopsPage';
import { EvalsPage } from '../../pages/EvalsPage';
import { CostosPage } from '../../pages/CostosPage';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { cn } from '../../lib/utils';

export const DashboardLayout: React.FC = () => {
  const { activeRoute, theme, modo, loadAlcances } = useDashboardStore();

  useEffect(() => {
    loadAlcances();
  }, [loadAlcances]);

  useEffect(() => {
    const root = document.documentElement;
    if (modo === 'oscuro') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  }, [modo]);

  const renderActivePage = () => {
    switch (activeRoute) {
      case 'inicio':
        return <InicioPage />;
      case 'agentes':
        return <AgentesPage />;
      case 'loops':
        return <LoopsPage />;
      case 'arnes':
        return <ArnesPage />;
      case 'llmops':
        return <LlmopsPage />;
      case 'evals':
        return <EvalsPage />;
      case 'costos':
        return <CostosPage />;
      default:
        return <InicioPage />;
    }
  };

  const isDark = modo === 'oscuro';

  return (
    <div
      data-theme={theme}
      className={cn(
        'min-h-screen w-full flex font-sans transition-colors duration-200',
        isDark ? 'dark bg-neutral-950 text-neutral-100' : 'bg-neutral-50 text-neutral-900'
      )}
    >
      {/* Sidebar con selector de alcance y 7 secciones */}
      <AppSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          <ErrorBoundary>
            {renderActivePage()}
          </ErrorBoundary>
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette />
    </div>
  );
};
