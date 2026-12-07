import React, { useState } from 'react';
import { Bot, Loader2, Send, Sparkles, X } from 'lucide-react';
import { buildClientFaqFallback } from '../lib/helperFallback';

interface HelperMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'gemini' | 'fallback';
  disclaimer?: string;
}

const SUGGESTED_QUESTIONS = [
  'How do I get verified?',
  'How do I list my old books?',
  "What does 'good condition' mean?",
  'How can I stay safe when meeting a buyer?',
  'How do I report a suspicious listing?',
];

export const LoopLaneHelper: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<HelperMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm **LoopLane Helper**. Ask me about campus verification, listing items, condition grades, or safe meetups.",
      source: 'fallback',
      disclaimer: 'AI assistant never approves verification or guarantees items.',
    },
  ]);

  const askQuestion = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    const userMsg: HelperMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/gemini/helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer || buildClientFaqFallback(q),
          source: data.source === 'gemini' ? 'gemini' : 'fallback',
          disclaimer: data.disclaimer,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: buildClientFaqFallback(q),
          source: 'fallback',
          disclaimer: 'Client FAQ fallback mode (connect backend + GEMINI_API_KEY for live AI).',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open LoopLane AI Helper"
        className="fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-indigo-950 px-4 py-3 text-sm font-bold text-white shadow-xl ring-2 ring-lime-400 transition hover:bg-indigo-900 sm:right-6"
      >
        <Sparkles className="h-4 w-4 text-lime-400" />
        <span>LoopLane Helper</span>
      </button>

      {/* Drawer */}
      {open && (
        <aside
          aria-label="LoopLane Helper AI Assistant"
          className="fixed bottom-20 right-4 z-50 flex h-[480px] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6"
        >
          <div className="flex items-center justify-between bg-indigo-950 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-lime-400" />
              <div>
                <h2 className="font-display text-sm font-bold leading-none">
                  LoopLane Helper
                </h2>
                <p className="text-[11px] text-indigo-200 mt-0.5">
                  Marketplace &amp; safety guide (Gemini / FAQ)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close helper"
              className="rounded-lg p-1 text-indigo-200 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Quick prompts */}
          <div className="border-b border-slate-100 bg-slate-50 px-3 py-2">
            <p className="text-[11px] font-semibold text-slate-500 mb-1.5">
              Quick questions:
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => askQuestion(q)}
                  className="shrink-0 rounded-full border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-medium text-indigo-900 hover:bg-indigo-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-indigo-950 text-white'
                      : 'bg-slate-100 text-slate-800 border border-slate-200'
                  }`}
                >
                  {m.text}
                </div>
                {m.role === 'assistant' && m.disclaimer && (
                  <span className="mt-1 px-1 text-[10px] text-slate-500">
                    {m.source === 'gemini' ? 'Gemini AI' : 'FAQ Fallback'} • {m.disclaimer}
                  </span>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-700" />
                Thinking...
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about verification, selling, safety..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send helper question"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-950 text-lime-400 hover:bg-indigo-900 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
};
