import React, { useState } from 'react';
import { Send, Hash, Search, Circle, Smile, Paperclip } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { cn } from '../lib/utils';

export const ChatPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
  const [activeChannel, setActiveChannel] = useState('#general');
  const [messages, setMessages] = useState([
    {
      sender: 'Olivia Martin',
      role: 'Product Lead',
      avatar: 'OM',
      avatarBg: 'bg-blue-600',
      time: '10:14 AM',
      text: 'Morning team! Have we verified the Astro Vista dark theme palette against the shadcn reference?',
    },
    {
      sender: 'Juanse Correa',
      role: 'Director',
      avatar: 'JC',
      avatarBg: 'bg-emerald-600',
      time: '10:16 AM',
      text: 'Yes, both the cards, dotted charts and three model variants are calibrated perfectly.',
    },
    {
      sender: 'Jackson Lee',
      role: 'Fullstack',
      avatar: 'JL',
      avatarBg: 'bg-amber-600',
      time: '10:18 AM',
      text: 'Performance is super smooth, Vite + React 19 transition latency is well under 16ms.',
    },
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        sender: 'Juanse Correa',
        role: 'Director',
        avatar: 'JC',
        avatarBg: 'bg-emerald-600',
        time: 'Just now',
        text: input,
      },
    ]);
    setInput('');
  };

  const channels = ['#general', '#ai-agents', '#design-system', '#infrastructure', '#releases'];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-neutral-100">Team Chat</h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Realtime internal communications and team discussions.
        </p>
      </div>

      <div className="h-[620px] rounded-xl bg-neutral-900/50 border border-neutral-800 overflow-hidden flex flex-col md:flex-row">
        {/* Left Channels list */}
        <div className="w-full md:w-56 border-r border-neutral-800 p-3 space-y-4 shrink-0 bg-neutral-950/40">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-400">
            <Search className="w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search chat..."
              className="bg-transparent text-xs w-full focus:outline-none"
            />
          </div>

          <div>
            <div className="px-2 mb-1 text-[10px] uppercase font-bold text-neutral-500 tracking-wider">
              Channels
            </div>
            <div className="space-y-0.5">
              {channels.map((ch) => (
                <button
                  key={ch}
                  onClick={() => setActiveChannel(ch)}
                  className={cn(
                    'w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer text-left',
                    activeChannel === ch
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-neutral-400 hover:bg-neutral-800/60 hover:text-neutral-200'
                  )}
                >
                  <Hash className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{ch.replace('#', '')}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Messages Thread */}
        <div className="flex-1 flex flex-col min-w-0 bg-neutral-900/30">
          <div className="h-12 border-b border-neutral-800 px-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-neutral-400" />
              <span className="text-xs font-bold text-neutral-100">
                {activeChannel}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-[11px] shrink-0',
                    m.avatarBg
                  )}
                >
                  {m.avatar}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-neutral-200">
                      {m.sender}
                    </span>
                    <span className="text-[10px] text-neutral-500">{m.time}</span>
                  </div>
                  <div className="mt-1 text-neutral-300 leading-relaxed bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800/60 inline-block max-w-xl">
                    {m.text}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Chat input box */}
          <div className="p-3 border-t border-neutral-800 bg-neutral-950/40">
            <div className="flex items-center gap-2 p-2 rounded-xl bg-neutral-900 border border-neutral-800 focus-within:border-neutral-700">
              <input
                type="text"
                placeholder={`Message ${activeChannel}...`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1 bg-transparent text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none px-1"
              />
              <button
                onClick={handleSend}
                className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

