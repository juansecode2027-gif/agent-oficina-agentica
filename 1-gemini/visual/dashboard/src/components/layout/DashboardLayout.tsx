import React, { useEffect } from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { rutaConFiltroDepartamento } from '../../lib/filtroDepartamento';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { CommandPalette } from './CommandPalette';
import { ChatRagPanel } from '../chat-rag/ChatRagPanel';
import { useChatRagStore } from '../chat-rag/chatRagStore';
import { InicioPage } from '../../pages/InicioPage';
import { AgentesPage } from '../../pages/AgentesPage';
import { LoopsPage } from '../../pages/LoopsPage';
import { ArnesPage } from '../../pages/ArnesPage';
import { LlmopsPage } from '../../pages/LlmopsPage';
import { EvalsPage } from '../../pages/EvalsPage';
import { CostosPage } from '../../pages/CostosPage';
import { EnterprisePage } from '../../pages/EnterprisePage';
import { CicdPage } from '../../pages/CicdPage';
import { WorkspacesPage } from '../../pages/WorkspacesPage';
import { ProductPage } from '../../pages/ProductPage';
import { UsersPage } from '../../pages/UsersPage';
import { KanbanPage } from '../../pages/KanbanPage';
import { ChatPage } from '../../pages/ChatPage';
import { AiChatPage } from '../../pages/AiChatPage';
import { FormsBasicPage } from '../../pages/FormsBasicPage';
import { FormsMultiStepPage } from '../../pages/FormsMultiStepPage';
import { FormsSheetPage } from '../../pages/FormsSheetPage';
import { FormsAdvancedPage } from '../../pages/FormsAdvancedPage';
import { ReactQueryPage } from '../../pages/ReactQueryPage';
import { IconsPage } from '../../pages/IconsPage';
import { ProPage } from '../../pages/ProPage';
import { BuenasPracticasPage } from '../../pages/BuenasPracticasPage';
import { AgentOpsPage } from '../../pages/AgentOpsPage';
import { RagDocumentacionPage } from '../../pages/RagDocumentacionPage';
import { ObservarDecidirPage } from '../../pages/ObservarDecidirPage';
import { TuVsJuezPage } from '../../pages/TuVsJuezPage';
import { AiEngDashboardPage } from '../../pages/AiEngDashboardPage';
import { AiEngEsfuerzoPage } from '../../pages/AiEngEsfuerzoPage';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { cn } from '../../lib/utils';

export const DashboardLayout: React.FC = () => {
  const { activeRoute, theme, modo, departamento, loadAlcances } = useDashboardStore();
  // Las rutas con filtro de departamento (A115) ya no cambian al modo AI Engineering.
  const isAiEngMode =
    departamento === 'ai-engineering' &&
    activeRoute !== 'buenas-practicas' &&
    !rutaConFiltroDepartamento(activeRoute);
  const chatAbierto = useChatRagStore((s) => s.abierto);

  useEffect(() => {
    loadAlcances();
  }, [loadAlcances]);

  // Sincronizar con el botón Atrás / Adelante del navegador (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const sp = new URLSearchParams(window.location.search);
      const rawRoute = (sp.get('route') || 'inicio') as any;
      const route = rawRoute === 'overview' ? 'inicio' : rawRoute;
      const rawAlcance = sp.get('alcance');
      const alcance = rawAlcance === 'proyectos' ? 'proyectos' : 'oficina-ai';
      const departamento =
        sp.get('departamento') ||
        (rawAlcance === 'ai-engineering' ? 'ai-engineering' : null);
      useDashboardStore.setState({
        activeRoute: route,
        alcance,
        departamento,
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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
    if (isAiEngMode) {
      if (activeRoute === 'esfuerzo') {
        return <AiEngEsfuerzoPage />;
      }
      if (activeRoute === 'agentops') {
        return <AgentOpsPage isAiEngMode={true} />;
      }
      if (activeRoute === 'rag-documentacion') {
        return <RagDocumentacionPage isAiEngMode={true} />;
      }
      if (activeRoute === 'rag-analisis') {
        return <ObservarDecidirPage />;
      }
      if (activeRoute === 'rag-juez-detalle') {
        return <TuVsJuezPage />;
      }
      return <AiEngDashboardPage routeId={activeRoute} />;
    }

    switch (activeRoute) {
      case 'inicio':
      case 'overview':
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
      case 'enterprise':
        return <EnterprisePage />;
      case 'cicd':
        return <CicdPage />;
      case 'buenas-practicas':
        return <BuenasPracticasPage />;
      case 'agentops':
        return <AgentOpsPage isAiEngMode={false} />;
      case 'rag-documentacion':
        return <RagDocumentacionPage isAiEngMode={false} />;
      case 'rag-analisis':
        return <ObservarDecidirPage />;
      case 'rag-juez-detalle':
        return <TuVsJuezPage />;
      case 'workspaces':
        return <WorkspacesPage />;
      case 'product':
        return <ProductPage />;
      case 'users':
        return <UsersPage />;
      case 'kanban':
        return <KanbanPage />;
      case 'chat':
        return <ChatPage />;
      case 'ai-chat':
        return <AiChatPage />;
      case 'forms/basic':
        return <FormsBasicPage />;
      case 'forms/multi-step':
        return <FormsMultiStepPage />;
      case 'forms/sheet':
        return <FormsSheetPage />;
      case 'forms/advanced':
        return <FormsAdvancedPage />;
      case 'react-query':
        return <ReactQueryPage />;
      case 'icons':
        return <IconsPage />;
      case 'pro':
        return <ProPage />;
      default:
        return <InicioPage />;
    }
  };

  const isDark = modo === 'oscuro';

  return (
    <div
      data-theme={theme}
      className={cn(
        'min-h-screen w-full flex font-sans transition-colors duration-200 bg-bg text-text',
        isDark ? 'dark' : ''
      )}
    >
      {/* Sidebar con selector de alcance y menú original shadcn */}
      <AppSidebar />

      {/* Main Content Area */}
      {/* Con el Chat RAG abierto la página se estrecha el ancho del panel (440 px) para que no tape nada */}
      <div className={cn('flex-1 flex flex-col min-w-0 transition-[padding] duration-200', chatAbierto && 'sm:pr-[440px]')}>
        <AppHeader />

        <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          <ErrorBoundary key={`${departamento || 'general'}:${activeRoute}`}>
            {renderActivePage()}
          </ErrorBoundary>
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette />

      <ChatRagPanel />
    </div>
  );
};
