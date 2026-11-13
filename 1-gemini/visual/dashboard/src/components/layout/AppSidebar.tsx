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
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { cn } from '../../lib/utils';

export const AppSidebar: React.FC = () => {
  const {
    activeRoute,
    setActiveRoute,
    visualModel,
    sidebarOpen,
    toggleSidebar,
  } = useDashboardStore();

  const [formsOpen, setFormsOpen] = useState(true);

  // Model-specific styling classes
  const isModelB = visualModel === 'model-b';
  const isModelC = visualModel === 'model-c';

  const sidebarWidth = !sidebarOpen
    ? 'w-16'
    : isModelB
    ? 'w-[220px]'
    : 'w-64';

  const navItemClass = (isActive: boolean) =>
    cn(
      'flex items-center gap-3 px-3 rounded-lg text-sm transition-all duration-150 select-none cursor-pointer',
      isModelB ? 'py-1 text-xs' : 'py-2',
      isActive
        ? 'bg-blue-600 text-white font-medium shadow-sm shadow-blue-500/20'
        : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/50'
    );

  return (
    <aside
      className={cn(
        'flex flex-col transition-all duration-200 select-none z-30 shrink-0',
        sidebarWidth,
        isModelC
          ? 'm-3 rounded-2xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800/80 shadow-2xl shadow-black/50'
          : 'bg-neutral-950 border-r border-neutral-800/80'
      )}
      style={{ minHeight: isModelC ? 'calc(100vh - 24px)' : '100vh' }}
    >
      {/* Top Organization Switcher: DevMinus Dubai */}
      <div className="p-3 border-b border-neutral-800/60">
        <div
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl bg-neutral-900/60 hover:bg-neutral-800/60 transition cursor-pointer border border-neutral-800/50',
            !sidebarOpen && 'justify-center p-1'
          )}
        >
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 shadow-md shadow-blue-600/30 font-bold text-white text-xs">
            DM
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-neutral-100 truncate flex items-center gap-1.5">
                <span>DevMinus Dubai</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </div>
              <div className="text-[11px] text-blue-400 truncate font-medium">
                Piso 4 · AI Engineering
              </div>
            </div>
          )}
          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-neutral-400 shrink-0" />
          )}
        </div>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Group: AI Engineering */}
        <div>
          {sidebarOpen && (
            <div
              className={cn(
                'px-3 mb-2 font-medium text-neutral-500 uppercase tracking-wider',
                isModelB ? 'text-[10px]' : 'text-xs'
              )}
            >
              AI Engineering
            </div>
          )}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveRoute('overview')}
              className={navItemClass(activeRoute === 'overview')}
              title="Resumen Ejecutivo"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Resumen Ejecutivo</span>}
            </button>

            <button
              onClick={() => setActiveRoute('users')}
              className={navItemClass(activeRoute === 'users')}
              title="12 Agentes en Puesto"
            >
              <Users className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>12 Agentes en Puesto</span>}
            </button>

            <button
              onClick={() => setActiveRoute('product')}
              className={navItemClass(activeRoute === 'product')}
              title="Proceso (17 Pasos)"
            >
              <Box className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Proceso (17 Pasos)</span>}
            </button>

            <button
              onClick={() => setActiveRoute('kanban')}
              className={navItemClass(activeRoute === 'kanban')}
              title="Kanban Operativo"
            >
              <Kanban className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Kanban Operativo</span>}
            </button>

            <button
              onClick={() => setActiveRoute('chat')}
              className={navItemClass(activeRoute === 'chat')}
              title="Canal del Equipo"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Canal del Equipo</span>}
            </button>

            <button
              onClick={() => setActiveRoute('ai-chat')}
              className={navItemClass(activeRoute === 'ai-chat')}
              title="Terminal Agéntica"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Terminal Agéntica</span>}
            </button>
          </nav>
        </div>

        {/* Group: Arnés & Telemetría */}
        <div>
          {sidebarOpen && (
            <div
              className={cn(
                'px-3 mb-2 font-medium text-neutral-500 uppercase tracking-wider',
                isModelB ? 'text-[10px]' : 'text-xs'
              )}
            >
              Arnés & Telemetría
            </div>
          )}
          <nav className="space-y-1">
            {/* Forms Dropdown */}
            <div>
              <button
                onClick={() => setFormsOpen(!formsOpen)}
                className={cn(
                  'w-full flex items-center justify-between px-3 rounded-lg text-sm text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/50 transition cursor-pointer select-none',
                  isModelB ? 'py-1 text-xs' : 'py-2'
                )}
              >
                <div className="flex items-center gap-3">
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  {sidebarOpen && <span>Bandeja & Formularios</span>}
                </div>
                {sidebarOpen && (
                  <div>
                    {formsOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                    )}
                  </div>
                )}
              </button>

              {sidebarOpen && formsOpen && (
                <div className="ml-7 mt-1 pl-2 border-l border-neutral-800/80 space-y-1">
                  <button
                    onClick={() => setActiveRoute('forms/basic')}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded text-xs transition cursor-pointer block',
                      activeRoute === 'forms/basic'
                        ? 'text-white font-medium bg-neutral-800/70'
                        : 'text-neutral-400 hover:text-neutral-200'
                    )}
                  >
                    Bandeja de Decisiones
                  </button>
                  <button
                    onClick={() => setActiveRoute('forms/multi-step')}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded text-xs transition cursor-pointer block',
                      activeRoute === 'forms/multi-step'
                        ? 'text-white font-medium bg-neutral-800/70'
                        : 'text-neutral-400 hover:text-neutral-200'
                    )}
                  >
                    Asistente de Corrida
                  </button>
                  <button
                    onClick={() => setActiveRoute('forms/sheet')}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded text-xs transition cursor-pointer block',
                      activeRoute === 'forms/sheet'
                        ? 'text-white font-medium bg-neutral-800/70'
                        : 'text-neutral-400 hover:text-neutral-200'
                    )}
                  >
                    Configuración de Despliegue
                  </button>
                  <button
                    onClick={() => setActiveRoute('forms/advanced')}
                    className={cn(
                      'w-full text-left px-2 py-1.5 rounded text-xs transition cursor-pointer block',
                      activeRoute === 'forms/advanced'
                        ? 'text-white font-medium bg-neutral-800/70'
                        : 'text-neutral-400 hover:text-neutral-200'
                    )}
                  >
                    Guardrails & Headers
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveRoute('react-query')}
              className={navItemClass(activeRoute === 'react-query')}
              title="Loops & Rúbricas"
            >
              <CodeXml className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Loops & Rúbricas</span>}
            </button>

            <button
              onClick={() => setActiveRoute('icons')}
              className={navItemClass(activeRoute === 'icons')}
              title="Iconografía"
            >
              <Shapes className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Iconografía</span>}
            </button>

            <button
              onClick={() => setActiveRoute('pro')}
              className={navItemClass(activeRoute === 'pro')}
              title="Infraestructura Pro"
            >
              <Crown className="w-4 h-4 shrink-0" />
              {sidebarOpen && (
                <div className="flex items-center justify-between flex-1">
                  <span>Infraestructura Pro</span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                </div>
              )}
            </button>
          </nav>
        </div>
      </div>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-neutral-800/60">
        <div
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl hover:bg-neutral-900 transition cursor-pointer',
            !sidebarOpen && 'justify-center p-1'
          )}
        >
          {/* Avatar matching screenshot */}
          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-neutral-700/60 bg-emerald-950 flex items-center justify-center text-xs font-bold text-emerald-400 shadow-inner">
            <span className="text-[10px] text-emerald-300">JC</span>
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-neutral-100 truncate">
                Juanse Correa
              </div>
              <div className="text-[10px] text-emerald-400 font-medium truncate">
                Director de Operaciones
              </div>
            </div>
          )}
          {sidebarOpen && (
            <ChevronsUpDown className="w-4 h-4 text-neutral-400 shrink-0" />
          )}
        </div>
      </div>
    </aside>
  );
};

