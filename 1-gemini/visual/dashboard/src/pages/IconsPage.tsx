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
  Bell,
  Search,
  Check,
  Copy,
  Settings,
  Heart,
  Share2,
  Lock,
  Database,
  Terminal,
  Activity,
  Layers,
  Zap,
} from 'lucide-react';

export const IconsPage: React.FC = () => {
  const [copied, setCopied] = useState<string | null>(null);

  const icons = [
    { name: 'LayoutDashboard', icon: LayoutDashboard },
    { name: 'FolderKanban', icon: FolderKanban },
    { name: 'Box', icon: Box },
    { name: 'Users', icon: Users },
    { name: 'Kanban', icon: Kanban },
    { name: 'MessageSquare', icon: MessageSquare },
    { name: 'Sparkles', icon: Sparkles },
    { name: 'ClipboardList', icon: ClipboardList },
    { name: 'CodeXml', icon: CodeXml },
    { name: 'Shapes', icon: Shapes },
    { name: 'Crown', icon: Crown },
    { name: 'Bell', icon: Bell },
    { name: 'Search', icon: Search },
    { name: 'Settings', icon: Settings },
    { name: 'Heart', icon: Heart },
    { name: 'Share2', icon: Share2 },
    { name: 'Lock', icon: Lock },
    { name: 'Database', icon: Database },
    { name: 'Terminal', icon: Terminal },
    { name: 'Activity', icon: Activity },
    { name: 'Layers', icon: Layers },
    { name: 'Zap', icon: Zap },
  ];

  const handleCopy = (name: string) => {
    navigator.clipboard.writeText(`<${name} className="w-4 h-4" />`);
    setCopied(name);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-text">Icons Gallery</h1>
        <p className="text-xs text-text-muted mt-0.5">
          Curated collection of Lucide icons. Click any icon to copy its JSX component.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {icons.map((item) => {
          const Icon = item.icon;
          const isCopied = copied === item.name;
          return (
            <button
              key={item.name}
              onClick={() => handleCopy(item.name)}
              className="p-4 rounded-xl bg-surface hover:bg-surface-2 border border-border hover:border-text-faint transition flex flex-col items-center justify-center gap-2 text-center group cursor-pointer shadow-xs"
            >
              <Icon className="w-5 h-5 text-text-muted group-hover:text-blue-500 transition" />
              <span className="text-[11px] text-text font-mono truncate w-full">
                {item.name}
              </span>
              {isCopied && (
                <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">
                  Copied!
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
