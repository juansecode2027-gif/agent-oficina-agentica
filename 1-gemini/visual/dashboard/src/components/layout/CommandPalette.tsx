import React, { useEffect } from 'react';
import {
  Search,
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
  X,
} from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

export const CommandPalette: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    setActiveRoute,
  } = useDashboardStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      }
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const routes = [
    { id: 'overview', title: 'Dashboard / Overview', icon: LayoutDashboard },
    { id: 'workspaces', title: 'Workspaces', icon: FolderKanban },
    { id: 'product', title: 'Product Catalog', icon: Box },
    { id: 'users', title: 'Users Management', icon: Users },
    { id: 'kanban', title: 'Kanban Board', icon: Kanban },
    { id: 'chat', title: 'Chat Messenger', icon: MessageSquare },
    { id: 'ai-chat', title: 'AI Chat Assistant', icon: Sparkles },
    { id: 'forms/basic', title: 'Forms / Basic Form', icon: ClipboardList },
    { id: 'forms/multi-step', title: 'Forms / Multi-Step Form', icon: ClipboardList },
    { id: 'forms/sheet', title: 'Forms / Sheet & Dialog', icon: ClipboardList },
    { id: 'forms/advanced', title: 'Forms / Advanced Patterns', icon: ClipboardList },
    { id: 'react-query', title: 'React Query Visualizer', icon: CodeXml },
    { id: 'icons', title: 'Icons Gallery', icon: Shapes },
    { id: 'pro', title: 'Pro Subscription', icon: Crown },
  ];

  const filtered = routes.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center px-4 border-b border-neutral-800 gap-3 py-3">
          <Search className="w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Type a command or search page..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
            autoFocus
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="text-neutral-500 hover:text-neutral-300 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          <div className="px-3 py-1 text-[10px] uppercase font-bold text-neutral-500 tracking-wider">
            Navigation
          </div>
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-xs text-neutral-500">
              No results found for "{searchQuery}".
            </div>
          ) : (
            filtered.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  onClick={() => {
                    setActiveRoute(r.id);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-neutral-300 hover:text-white hover:bg-neutral-800/80 transition text-left cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-neutral-400" />
                  <span>{r.title}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-neutral-950/60 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500">
          <span>Navigate with ↵ Enter</span>
          <span>Close with ESC</span>
        </div>
      </div>
    </div>
  );
};

