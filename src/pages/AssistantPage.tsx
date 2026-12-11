import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, Send, ShieldCheck, User } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const STARTER_PROMPTS = [
  'What does systolic vs. diastolic blood pressure mean in simple words?',
  'How can everyday food habits help prevent Type 2 Diabetes?',
  'Explain the difference between a common cold and seasonal flu.',
  'What does HbA1c mean on a lab report?',
];

export function AssistantPage() {
  const [searchParams] = useSearchParams();
  const topicContext = searchParams.get('topic') || '';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: topicContext
        ? `Hello! I am the HealthLens AI Assistant. Ask me to explain terms, prevention habits, or general educational facts about ${topicContext} in simple English. Please remember I provide general health education only and cannot diagnose conditions or prescribe medicine.`
        : 'Hello! I am the HealthLens AI Assistant. Ask me to explain medical terms in plain English, discuss general disease prevention habits, or clarify health articles. I provide educational information only and cannot diagnose diseases or prescribe medication.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || sending) return;

    const nextHistory = [...messages, { role: 'user' as const, content: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const { data } = await api.post<{ available: boolean; reply: string }>('/assistant/ask', {
        question: trimmed,
        contextTitle: topicContext || undefined,
        history: messages.slice(-6),
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      const fallbackMsg = extractErrorMessage(
        err,
        'The HealthLens AI Assistant is temporarily unavailable. You can still browse all HealthLens disease guides and prevention pages.'
      );
      setMessages((prev) => [...prev, { role: 'assistant', content: fallbackMsg }]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          HealthLens AI Assistant
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Get simple, plain-English explanations of health terms, disease prevention habits, and
          educational topics.
        </p>
      </div>

      {/* Chat Workspace */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col min-h-[480px]">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-2 font-medium">
            <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Educational guidance only — no diagnosis or prescriptions</span>
          </span>
          {topicContext && (
            <span className="text-teal-700 dark:text-teal-400 font-medium truncate">
              Topic: {topicContext}
            </span>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[500px]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  msg.role === 'assistant'
                    ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                    : 'bg-slate-900 dark:bg-slate-700 text-white'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <Bot className="w-4 h-4" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'assistant'
                    ? 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                    : 'bg-teal-600 text-white'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <span>Preparing a clear plain-English answer...</span>
            </div>
          )}
        </div>

        {/* Starter Questions */}
        {messages.length <= 2 && (
          <div className="px-5 pb-3 flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendQuestion(prompt)}
                className="text-left text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a general health education question..."
            aria-label="Ask HealthLens AI Assistant"
            className="flex-1 h-11 px-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="h-11 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      <MedicalDisclaimer />
    </div>
  );
}
