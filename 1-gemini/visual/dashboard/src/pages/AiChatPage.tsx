import React, { useState } from 'react';
import { Sparkles, Send, Bot, User, CornerDownLeft, RefreshCw } from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import { cn } from '../lib/utils';

export const AiChatPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello Juanse! I am your AI assistant within the DevMinus workspace. How can I help you today with your models, architecture, or codebase?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const starters = [
    'Analyze the Dotted Area Chart trends',
    'Compare Model A vs Model B density',
    'Draft a new workflow state transition',
    'Check token budgets for AI agents',
  ];

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = '';
      if (query.includes('Model A') || query.includes('Model B')) {
        reply =
          '**Model Comparison:**\n- **Model A (Canónico):** Exact Astro Vista replica with standard 256px sidebar and balanced 20px card padding.\n- **Model B (Compact Ops):** 220px rail sidebar, py-1 item heights, monospace numeric tags for high-throughput monitoring.\n- **Model C (Floating Slate):** Floating border glass navigation with backdrop-filter blur and elevated drop shadows.';
      } else if (query.includes('Chart')) {
        reply =
          'The Dotted Area Chart indicates a 12.5% increase in desktop visitors peaking at 380k in November, while mobile traffic maintains a stable floor around 140k. Total conversion remains healthy at 4.5% month-over-month.';
      } else {
        reply = `I have processed your query: "${query}". All system components are operating within normal parameters on port 5174.`;
      }

      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <span>AI Chat</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-950 text-blue-400 border border-blue-800/50">
              GPT-4o / Claude 3.5 Sonnet
            </span>
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Interactive AI assistant with contextual workspace awareness.
          </p>
        </div>
      </div>

      <div className="h-[620px] rounded-xl bg-neutral-900/50 border border-neutral-800 flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={cn(
                'flex items-start gap-3 text-xs',
                m.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={cn(
                  'p-3.5 rounded-2xl max-w-lg leading-relaxed text-xs shadow-sm whitespace-pre-wrap',
                  m.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-neutral-900 text-neutral-200 border border-neutral-800 rounded-tl-none'
                )}
              >
                {m.text}
              </div>

              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-neutral-400 animate-pulse">
              <Bot className="w-4 h-4 text-blue-400" />
              <span>AI is thinking...</span>
            </div>
          )}
        </div>

        {/* Prompt Starters */}
        <div className="px-4 py-2 border-t border-neutral-800/60 bg-neutral-950/40 flex items-center gap-2 overflow-x-auto">
          {starters.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSend(s)}
              className="px-2.5 py-1 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[11px] text-neutral-400 hover:text-neutral-200 transition whitespace-nowrap cursor-pointer shrink-0"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input box */}
        <div className="p-3 border-t border-neutral-800 bg-neutral-950/40">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-neutral-900 border border-neutral-800 focus-within:border-neutral-700">
            <input
              type="text"
              placeholder="Ask anything about the system..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 bg-transparent text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none px-2"
            />
            <button
              onClick={() => handleSend()}
              className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

