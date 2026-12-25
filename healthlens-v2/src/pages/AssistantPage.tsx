import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUp, Bot, BookOpenText, RotateCcw, ShieldCheck } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  mode?: 'ai' | 'library';
}

const STARTER_PROMPTS = [
  'What do the two blood pressure numbers mean?',
  'How can I prevent dengue at home?',
  'What is the difference between a cold and flu?',
  'What does HbA1c mean on a lab report?',
  'When is a fever dangerous?',
  'What causes migraine?',
];

/** Renders **bold**, _italic_, bullet lines and HealthLens links (/diseases/…) safely as React nodes. */
function RichText({ text }: { text: string }) {
  const inline = (line: string, keyBase: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*|_[^_]+_|\/(?:diseases|symptoms|search|categories|education|prevention|emergency)(?:\/[a-z0-9-]+)?)/g);
    return parts.map((p, i) => {
      const key = `${keyBase}-${i}`;
      if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={key} className="font-semibold text-ink dark:text-white">{p.slice(2, -2)}</strong>;
      if (/^_[^_]+_$/.test(p)) return <em key={key} className="text-slate-500 dark:text-slate-400">{p.slice(1, -1)}</em>;
      if (/^\/(diseases|symptoms|search|categories|education|prevention|emergency)/.test(p))
        return (
          <Link key={key} to={p} className="font-semibold text-teal-700 dark:text-teal-300 underline underline-offset-4">
            {p.startsWith('/diseases/') ? 'open the guide' : p.replace('/', '')}
          </Link>
        );
      return <React.Fragment key={key}>{p}</React.Fragment>;
    });
  };

  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-3">
      {blocks.map((block, bi) => {
        const lines = block.split('\n');
        const isList = lines.every((l) => /^\s*([•*-]|\d+\.)\s+/.test(l));
        if (isList) {
          return (
            <ul key={bi} className="space-y-1.5">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-2.5">
                  <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0" aria-hidden="true" />
                  <span>{inline(l.replace(/^\s*([•*-]|\d+\.)\s+/, ''), `${bi}-${li}`)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {/^\s*[•*-]\s+/.test(l) ? <>• {inline(l.replace(/^\s*[•*-]\s+/, ''), `${bi}-${li}`)}</> : inline(l, `${bi}-${li}`)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export function AssistantPage() {
  const [searchParams] = useSearchParams();
  const topic = searchParams.get('topic') || '';
  const greeting: ChatMessage = {
    role: 'assistant',
    content: topic
      ? `Hi! Ask me anything about **${topic}** — what a word means, how to lower your risk, or what to ask your doctor.`
      : 'Hi! I explain health topics in everyday language — medical words, report terms, prevention habits and warning signs.\n\nI can’t diagnose or prescribe, but I can help you understand and prepare for a conversation with your doctor.',
  };

  const [messages, setMessages] = useState<ChatMessage[]>([greeting]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    // Show the start of a new answer, because any emergency advice comes first.
    const last = messages[messages.length - 1];
    const items = box.querySelectorAll<HTMLElement>('[data-message]');
    const el = items[items.length - 1];
    const top = last?.role === 'assistant' && !sending && messages.length > 1 && el
      ? box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 12
      : box.scrollHeight;
    box.scrollTo({ top, behavior: 'smooth' });
  }, [messages, sending]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || sending) return;
    const history = messages.slice(1).slice(-6).map(({ role, content }) => ({ role, content: content.slice(0, 1200) }));
    setMessages((m) => [...m, { role: 'user', content: q }]);
    setInput('');
    setSending(true);
    try {
      const { data } = await api.post<{ reply: string; mode?: 'ai' | 'library' }>('/assistant/ask', {
        question: q,
        contextTitle: topic || undefined,
        history,
      });
      setMessages((m) => [...m, { role: 'assistant', content: data.reply, mode: data.mode }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: 'assistant', content: extractErrorMessage(err, 'The assistant could not answer just now. Try again in a moment, or search the guides.') },
      ]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">Ask HealthLens</h1>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-300">Plain-English answers to health questions.</p>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={() => setMessages([greeting])}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold hover:border-teal-400 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> New chat
          </button>
        )}
      </div>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-[0_20px_60px_-35px_rgb(14_42_51/0.5)] flex flex-col h-[min(70vh,680px)] min-h-[460px]">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6" aria-live="polite">
          {messages.map((msg, i) =>
            msg.role === 'user' ? (
              <div data-message key={i} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-teal-600 text-white px-4 py-3 leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              </div>
            ) : (
              <div key={i} className="flex gap-3">
                <span className="w-9 h-9 rounded-xl bg-ink dark:bg-teal-600 text-turmeric dark:text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </span>
                <div className="flex-1 min-w-0 pt-1 text-[1.02rem] leading-relaxed text-slate-800 dark:text-slate-200">
                  <RichText text={msg.content} />
                  {msg.mode === 'library' && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <BookOpenText className="w-3.5 h-3.5" /> Answered from the HealthLens guide library
                    </p>
                  )}
                </div>
              </div>
            )
          )}
          {sending && (
            <div className="flex gap-3 items-center">
              <span className="w-9 h-9 rounded-xl bg-ink dark:bg-teal-600 text-turmeric dark:text-white flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </span>
              <span className="flex gap-1" aria-label="Thinking">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </span>
            </div>
          )}

          {messages.length === 1 && !sending && (
            <div className="pt-2">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">People often ask</p>
              <div className="flex flex-wrap gap-2">
                {STARTER_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => send(p)}
                    className="text-left px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-[0.95rem] text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-paper dark:bg-slate-950 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/15 p-2">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={600}
              placeholder="Type your question…"
              aria-label="Your question"
              className="flex-1 resize-none bg-transparent px-2 py-2 outline-none text-[1rem] max-h-32 text-slate-900 dark:text-white placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={sending || input.trim().length < 2}
              aria-label="Send question"
              className="w-10 h-10 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>

      <p className="mt-4 flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
        <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-teal-600" />
        For education only — it can’t diagnose or prescribe. In an emergency call 112 (India) or your local emergency number.
      </p>
    </div>
  );
}
