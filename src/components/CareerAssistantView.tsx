import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import type { CareerCatalogItem, StudentWorkspace } from '../types/career.ts';

interface CareerAssistantViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onAskAssistant: (message: string) => Promise<void>;
}

const QUICK_QUESTIONS = [
  'Which career suits my interests?',
  'How can I become an AI engineer?',
  'What should I learn next?',
  'Which projects should I build?',
  'How do I prepare for internships?',
  'Which skills should I improve?',
];

export function CareerAssistantView({
  workspace,
  catalog,
  onAskAssistant,
}: CareerAssistantViewProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [workspace.messages.length]);

  const targetCareer =
    catalog.find((c) => c.id === workspace.targetCareerId) || catalog[0];
  const activeRoadmap = workspace.roadmaps.find(
    (r) => r.id === workspace.activeRoadmapId
  );
  const doneTasks =
    activeRoadmap?.tasks.filter((t) => t.completed).length ?? 0;

  async function submitQuestion(text: string) {
    if (!text.trim() || sending) return;
    setError(null);
    setSending(true);
    setInput('');
    try {
      await onAskAssistant(text.trim());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not reach Career Assistant.'
      );
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submitQuestion(input);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <aside className="lg:col-span-4 glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              AI Career Assistant
            </h2>
            <p className="text-xs text-slate-400">
              Grounded in your student profile
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-1.5 text-xs text-slate-300">
          <p className="font-semibold text-white">Loaded Student Context</p>
          <p>
            Student: <span className="text-cyan-300">{workspace.fullName}</span>
          </p>
          <p>
            Academic:{' '}
            <span className="text-white">
              {workspace.yearOfStudy} · {workspace.branch || 'Undecided'}
            </span>
          </p>
          <p>
            Active Target: <span className="text-white">{targetCareer?.title}</span>
          </p>
          <p>
            Roadmap Progress:{' '}
            <span className="font-mono tabular-nums text-white">
              {doneTasks}/{activeRoadmap?.tasks.length ?? 0} tasks
            </span>
          </p>
          <p className="text-[11px] text-slate-400 pt-2">
            Note: The assistant uses your profile and structured career catalog—it does not fabricate live external job-board listings.
          </p>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-2">
          <p className="text-xs font-semibold text-white">Try Asking</p>
          <div className="space-y-1.5">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={sending}
                onClick={() => void submitQuestion(q)}
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <section className="lg:col-span-8 glass-panel rounded-2xl flex flex-col h-[660px]">
        <div className="px-6 py-4 border-b border-slate-800">
          <h3 className="font-display text-base font-semibold text-white">
            Persistent Mentor Conversation
          </h3>
          <p className="text-xs text-slate-400">
            Click any follow-up prompt below an answer to keep exploring
          </p>
        </div>

        <div
          role="log"
          aria-live="polite"
          aria-label="Career mentor conversation messages"
          className="flex-1 overflow-y-auto p-6 space-y-4"
        >
          {workspace.messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900/90 border border-slate-800 text-slate-200'
                  }`}
                >
                  <p
                    className={`text-[11px] mb-1 ${
                      isUser ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {isUser ? workspace.fullName : 'CareerCompass Assistant'} ·{' '}
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {!isUser && msg.source === 'rule-based-fallback'
                      ? ' · Rule-Based Guidance'
                      : ''}
                  </p>
                  {msg.content}
                </div>

                {!isUser &&
                  msg.followUpQuestions &&
                  msg.followUpQuestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2 max-w-[85%]">
                      {msg.followUpQuestions.map((fq, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={sending}
                          onClick={() => void submitQuestion(fq)}
                          className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-950/70 hover:border-cyan-400 text-[11px] text-cyan-200 transition-colors cursor-pointer"
                        >
                          {fq}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            );
          })}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" aria-hidden="true" />
              <span>Analyzing your profile context…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div
            role="alert"
            className="mx-6 mb-2 p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-200"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-800 flex items-center gap-3"
        >
          <label htmlFor="assistant-input" className="sr-only">
            Ask a career question
          </label>
          <input
            id="assistant-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about careers, internships, courses, or your next project…"
            className="flex-1 px-4 py-2.5 text-sm rounded-xl bg-slate-950/80 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Ask</span>
          </button>
        </form>
      </section>
    </div>
  );
}
