import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Box,
  Users,
  Kanban,
  MessageSquare,
  Sparkles,
  ClipboardList,
  CodeXml,
  Shapes,
  Crown,
  CircleUser,
  Plus,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
} from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

export const AppSidebar: React.FC = () => {
  const {
    activeRoute,
    setActiveRoute,
    sidebarOpen,
    setSidebarOpen,
  } = useDashboardStore();

  const [formsOpen, setFormsOpen] = useState(true);
  const [accountOpen, setAccountOpen] = useState(true);

  const navItemClass = (isActive: boolean) =>
    cn(
      'w-full h-8 flex items-center gap-2 px-2 rounded-md text-sm font-normal transition-colors select-none cursor-pointer text-left focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
      isActive
        ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      !sidebarOpen && 'justify-center px-0'
    );

  const subItemClass = (isActive: boolean) =>
    cn(
      'w-full h-7 flex items-center px-2 rounded-md text-sm font-normal transition-colors cursor-pointer text-left focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-sidebar-ring',
      isActive
        ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
    );

  return (
    <>
      {/* Backdrop en móvil cuando el cajón está abierto */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'flex flex-col transition-all duration-200 motion-reduce:transition-none select-none shrink-0 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 font-sans z-40',
          // En escritorio: 16rem (256px) abierto, 3rem (48px) plegado
          'hidden md:flex',
          sidebarOpen ? 'w-64' : 'w-12',
          // En móvil: cuando está abierto se proyecta como cajón flotante
          sidebarOpen && 'flex fixed inset-y-0 left-0 w-64 shadow-2xl'
        )}
      >
        {/* 1. Selector Superior: Create organization / Get started */}
        <div className="p-2 border-b border-sidebar-border">
          <div
            className={cn(
              'w-full h-12 flex items-center gap-2 px-2 rounded-md transition-colors cursor-pointer text-left hover:bg-sidebar-accent',
              !sidebarOpen && 'justify-center px-0'
            )}
            title={sidebarOpen ? undefined : 'Create organization'}
          >
            {/* Cuadrado naranja con ícono + blanco */}
            <div className="w-8 h-8 rounded-lg bg-action text-white flex items-center justify-center shrink-0 shadow-xs">
              <Plus className="w-5 h-5 text-white stroke-[2.5]" />
            </div>

            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-sidebar-foreground truncate leading-tight">
                  Create organization
                </div>
                <div className="text-xs text-sidebar-foreground/70 truncate leading-tight mt-0.5">
                  Get started
                </div>
              </div>
            )}

            {sidebarOpen && (
              <ChevronsUpDown className="w-4 h-4 text-sidebar-foreground/70 shrink-0 ml-auto" />
            )}
          </div>
        </div>

        {/* 2. Secciones de Navegación */}
        <div className="flex-1 overflow-y-auto p-2 space-y-4">
          {/* Grupo: Overview */}
          <div>
            {sidebarOpen && (
              <div className="h-8 flex items-center px-2 text-xs font-medium text-sidebar-foreground/70 select-none">
                Overview
              </div>
            )}
            <nav className="space-y-0.5">
              <button
                onClick={() => setActiveRoute('overview')}
                className={navItemClass(activeRoute === 'overview' || activeRoute === 'inicio')}
                title="Dashboard"
              >
                <LayoutDashboard className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Dashboard</span>}
              </button>

              <button
                onClick={() => setActiveRoute('workspaces')}
                className={navItemClass(activeRoute === 'workspaces')}
                title="Workspaces"
              >
                <FolderKanban className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Workspaces</span>}
              </button>

              <button
                onClick={() => setActiveRoute('product')}
                className={navItemClass(activeRoute === 'product')}
                title="Product"
              >
                <Box className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Product</span>}
              </button>

              <button
                onClick={() => setActiveRoute('users')}
                className={navItemClass(activeRoute === 'users')}
                title="Users"
              >
                <Users className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Users</span>}
              </button>

              <button
                onClick={() => setActiveRoute('kanban')}
                className={navItemClass(activeRoute === 'kanban')}
                title="Kanban"
              >
                <Kanban className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Kanban</span>}
              </button>

              <button
                onClick={() => setActiveRoute('chat')}
                className={navItemClass(activeRoute === 'chat')}
                title="Chat"
              >
                <MessageSquare className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Chat</span>}
              </button>

              <button
                onClick={() => setActiveRoute('ai-chat')}
                className={navItemClass(activeRoute === 'ai-chat')}
                title="AI Chat"
              >
                <Sparkles className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>AI Chat</span>}
              </button>
            </nav>
          </div>

          {/* Grupo: Elements */}
          <div>
            {sidebarOpen && (
              <div className="h-8 flex items-center px-2 text-xs font-medium text-sidebar-foreground/70 select-none">
                Elements
              </div>
            )}
            <nav className="space-y-0.5">
              {/* Forms (Desplegable) */}
              <div>
                <button
                  onClick={() => setFormsOpen(!formsOpen)}
                  className={cn(navItemClass(activeRoute.startsWith('forms')), 'justify-between')}
                  title="Forms"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ClipboardList className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                    {sidebarOpen && <span className="truncate">Forms</span>}
                  </div>
                  {sidebarOpen && (
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-sidebar-foreground/70 transition-transform duration-200 motion-reduce:transition-none shrink-0',
                        !formsOpen && '-rotate-90'
                      )}
                    />
                  )}
                </button>

                {sidebarOpen && formsOpen && (
                  <div className="ml-3.5 pl-2.5 border-l border-sidebar-border space-y-0.5 my-0.5">
                    <button
                      onClick={() => setActiveRoute('forms/basic')}
                      className={subItemClass(activeRoute === 'forms/basic')}
                    >
                      Basic Form
                    </button>
                    <button
                      onClick={() => setActiveRoute('forms/multi-step')}
                      className={subItemClass(activeRoute === 'forms/multi-step')}
                    >
                      Multi-Step Form
                    </button>
                    <button
                      onClick={() => setActiveRoute('forms/sheet')}
                      className={subItemClass(activeRoute === 'forms/sheet')}
                    >
                      Sheet & Dialog
                    </button>
                    <button
                      onClick={() => setActiveRoute('forms/advanced')}
                      className={subItemClass(activeRoute === 'forms/advanced')}
                    >
                      Advanced Patterns
                    </button>
                  </div>
                )}
              </div>

              {/* React Query */}
              <button
                onClick={() => setActiveRoute('react-query')}
                className={navItemClass(activeRoute === 'react-query')}
                title="React Query"
              >
                <CodeXml className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>React Query</span>}
              </button>

              {/* Icons */}
              <button
                onClick={() => setActiveRoute('icons')}
                className={navItemClass(activeRoute === 'icons')}
                title="Icons"
              >
                <Shapes className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                {sidebarOpen && <span>Icons</span>}
              </button>

              {/* Pro */}
              <button
                onClick={() => setActiveRoute('pro')}
                className={cn(navItemClass(activeRoute === 'pro'), 'justify-between')}
                title="Pro"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Crown className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                  {sidebarOpen && <span>Pro</span>}
                </div>
                {sidebarOpen && (
                  <ChevronRight className="w-4 h-4 text-sidebar-foreground/70 shrink-0" />
                )}
              </button>

              {/* Account (Desplegable) */}
              <div>
                <button
                  onClick={() => setAccountOpen(!accountOpen)}
                  className={cn(navItemClass(false), 'justify-between')}
                  title="Account"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CircleUser className="w-4 h-4 shrink-0 text-sidebar-foreground/70" />
                    {sidebarOpen && <span className="truncate">Account</span>}
                  </div>
                  {sidebarOpen && (
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-sidebar-foreground/70 transition-transform duration-200 motion-reduce:transition-none shrink-0',
                        !accountOpen && '-rotate-90'
                      )}
                    />
                  )}
                </button>

                {sidebarOpen && accountOpen && (
                  <div className="ml-3.5 pl-2.5 border-l border-sidebar-border space-y-0.5 my-0.5">
                    <button
                      onClick={() => {}}
                      className={subItemClass(false)}
                    >
                      Profile
                    </button>
                    <button
                      onClick={() => {}}
                      className={subItemClass(false)}
                    >
                      Notifications
                    </button>
                    <button
                      onClick={() => {}}
                      className={subItemClass(false)}
                    >
                      Login
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>

        {/* 3. Menú de Usuario abajo */}
        <div className="p-2 border-t border-sidebar-border mt-auto">
          <div
            className={cn(
              'w-full h-12 flex items-center gap-2 px-2 rounded-md hover:bg-sidebar-accent transition-colors cursor-pointer select-none',
              !sidebarOpen && 'justify-center px-0'
            )}
            title={sidebarOpen ? undefined : 'Juanse Correa'}
          >
            {/* Avatar redondo de 32 px */}
            <div className="w-8 h-8 rounded-full bg-sidebar-accent text-sidebar-accent-foreground flex items-center justify-center font-semibold text-xs border border-sidebar-border shrink-0">
              JC
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-sidebar-foreground truncate leading-none">
                  Juanse Correa
                </div>
                <div className="text-xs text-sidebar-foreground/70 truncate leading-none mt-1">
                  juansebascorrea2011@gmail.com
                </div>
              </div>
            )}
            {sidebarOpen && (
              <ChevronsUpDown className="w-4 h-4 text-sidebar-foreground/70 shrink-0 ml-auto" />
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
