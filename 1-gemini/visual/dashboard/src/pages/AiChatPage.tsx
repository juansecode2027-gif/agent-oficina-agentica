import React, { useState } from 'react';
import { Sparkles, Send, Bot, User, CornerDownLeft } from 'lucide-react';
import { cn } from '../lib/utils';

export const AiChatPage: React.FC = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your AI assistant within the workspace. How can I help you today with your models, architecture, or codebase?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const starters = [
    'Analyze the Dotted Area Chart trends',
    'Review agent memory architecture',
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
      if (query.includes('Chart')) {
        reply =
          'The Dotted Area Chart indicates a 12.5% increase in desktop visitors peaking at 380k in November, while mobile traffic maintains a stable floor around 140k. Total conversion remains healthy at 4.5% month-over-month.';
      } else {
        reply = `I have processed your query: "${query}". All system components are operating within normal parameters.`;
      }

      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text flex items-center gap-2">
            <span>AI Chat</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300 dark:border-blue-800/50">
              Claude 3.5 Sonnet / Opus
            </span>
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Interactive AI assistant with contextual workspace awareness.
          </p>
        </div>
      </div>

      <div className="h-[620px] rounded-xl bg-surface border border-border flex flex-col overflow-hidden shadow-xs">
        {/* Messages scroll area */}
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
                <div className="w-8 h-8 rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 border border-border flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-xl p-3.5 rounded-2xl text-xs leading-relaxed',
                  m.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-xs'
                    : 'bg-surface-2 border border-border text-text rounded-bl-xs'
                )}
              >
                {m.text}
              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-surface-2 border border-border flex items-center justify-center text-text-muted shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <div className="w-8 h-8 rounded-full bg-blue-600/15 text-blue-600 border border-border flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <span className="animate-pulse">AI is generating response...</span>
            </div>
          )}
        </div>

        {/* Suggestion starters */}
        <div className="px-4 py-2 border-t border-border bg-surface flex items-center gap-2 overflow-x-auto">
          {starters.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSend(s)}
              className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded-full bg-surface-2 hover:bg-border text-text-muted hover:text-text transition cursor-pointer border border-border"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-border bg-surface-2/40">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-surface border border-border focus-within:border-blue-500">
            <input
              type="text"
              placeholder="Ask anything about the workspace..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 bg-transparent text-xs text-text placeholder:text-text-faint focus:outline-none px-1"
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
