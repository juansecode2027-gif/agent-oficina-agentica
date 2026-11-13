import React from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { CommandPalette } from './CommandPalette';
import { OverviewPage } from '../../pages/OverviewPage';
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
import { cn } from '../../lib/utils';

export const DashboardLayout: React.FC = () => {
  const { activeRoute, visualModel, theme, isDark } = useDashboardStore();

  const renderActivePage = () => {
    switch (activeRoute) {
      case 'overview':
        return <OverviewPage />;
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
        return <OverviewPage />;
    }
  };

  return (
    <div
      data-theme={theme}
      className={cn(
        'min-h-screen w-full flex bg-neutral-950 text-neutral-100 font-sans transition-colors duration-200',
        isDark ? 'dark' : ''
      )}
    >
      {/* Sidebar */}
      <AppSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          {renderActivePage()}
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette />
    </div>
  );
};
