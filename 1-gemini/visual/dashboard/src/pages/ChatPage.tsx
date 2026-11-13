import React, { useState } from 'react';
import { Send, Hash, Search } from 'lucide-react';
import { cn } from '../lib/utils';

export const ChatPage: React.FC = () => {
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
      sender: 'Alex Morgan',
      role: 'Lead Architect',
      avatar: 'AM',
      avatarBg: 'bg-emerald-600',
      time: '10:16 AM',
      text: 'Yes, both the cards, dotted charts and theme variants are calibrated perfectly.',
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
        sender: 'Usuario de ejemplo',
        role: 'Team Member',
        avatar: 'UE',
        avatarBg: 'bg-blue-600',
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
        <h1 className="text-xl font-bold text-text">Team Chat</h1>
        <p className="text-xs text-text-muted mt-0.5">
          Realtime internal communications and team discussions.
        </p>
      </div>

      <div className="h-[620px] rounded-xl bg-surface border border-border overflow-hidden flex flex-col md:flex-row shadow-xs">
        {/* Left Channels list */}
        <div className="w-full md:w-56 border-r border-border p-3 space-y-4 shrink-0 bg-surface-2/60">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface border border-border text-xs text-text-muted">
            <Search className="w-3.5 h-3.5 text-text-faint" />
            <input
              type="text"
              placeholder="Search chat..."
              className="bg-transparent text-xs w-full text-text placeholder:text-text-faint focus:outline-none"
            />
          </div>

          <div>
            <div className="px-2 mb-1 text-[10px] uppercase font-bold text-text-faint tracking-wider">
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
                      : 'text-text-muted hover:bg-surface hover:text-text'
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
        <div className="flex-1 flex flex-col min-w-0 bg-surface">
          <div className="h-12 border-b border-border px-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-text-muted" />
              <span className="text-xs font-bold text-text">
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
                    <span className="font-semibold text-text">
                      {m.sender}
                    </span>
                    <span className="text-[10px] text-text-faint">{m.time}</span>
                  </div>
                  <div className="mt-1 text-text leading-relaxed bg-surface-2 p-2.5 rounded-xl border border-border inline-block max-w-xl">
                    {m.text}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Chat input box */}
          <div className="p-3 border-t border-border bg-surface-2/40">
            <div className="flex items-center gap-2 p-2 rounded-xl bg-surface border border-border focus-within:border-blue-500">
              <input
                type="text"
                placeholder={`Message ${activeChannel}...`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1 bg-transparent text-xs text-text placeholder:text-text-faint focus:outline-none px-1"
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
