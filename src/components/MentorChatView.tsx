import { useState, type FormEvent } from 'react';
import { Loader2, Send } from 'lucide-react';
import type { UserProfile } from '../types/career.ts';

interface MentorChatViewProps {
  profile: UserProfile;
  onSendMessage: (message: string) => Promise<void>;
}

const STARTER_PROMPTS = [
  'Compare my top 2 career recommendations and explain the risk-reward trade-off.',
  'Which single skill gap should I close first over the next 30 days?',
  'How do I position my current background when applying for my target role?',
  'Suggest a weekend portfolio project that proves readiness for hiring managers.',
];

export function MentorChatView({ profile, onSendMessage }: MentorChatViewProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitText(text: string) {
    if (!text.trim() || sending) return;
    setError(null);
    setSending(true);
    setInput('');
    try {
      await onSendMessage(text.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Career Mentor.');
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submitText(input);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Context Sidebar */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-3.5">
          <img
            src="/src/assets/images/avatar_career_mentor_1796361654315.jpg"
            alt="AI Executive Career Strategist"
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              AI Career Mentor
            </h2>
            <p className="text-xs text-slate-500">
              24/7 Personalized Strategist
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
          <p className="font-semibold text-slate-900">Active Context Loaded</p>
          <p>Target Career: <span className="text-slate-900 font-medium">{profile.targetRole}</span></p>
          <p>Current Role: <span className="text-slate-900 font-medium">{profile.assessment.currentRole || 'Exploring'}</span></p>
          <p>Tracked Skills: <span className="font-mono text-slate-900 tabular-nums">{profile.skills.length}</span></p>
          <p>
            Roadmap Milestones:{' '}
            <span className="font-mono text-slate-900 tabular-nums">
              {profile.roadmap.filter((m) => m.completed).length}/{profile.roadmap.length}
            </span>
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-2">
          <p className="text-xs font-semibold text-slate-900">Quick Questions</p>
          <div className="space-y-2">
            {STARTER_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={sending}
                onClick={() => void submitText(prompt)}
                className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs text-slate-700 leading-relaxed transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Conversation Thread */}
      <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col h-[660px]">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Mentor Guidance Session
            </h3>
            <p className="text-xs text-slate-500">
              Advice adapts continuously to your skill progress and roadmap
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {profile.mentorMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  <p className={`text-[11px] mb-1 ${isUser ? 'text-slate-300' : 'text-slate-500'}`}>
                    {isUser ? profile.name : 'Career Mentor'} ·{' '}
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  {msg.content}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex justify-start">
              <div className="rounded-xl px-4 py-3 bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                <span>Reviewing your profile &amp; drafting guidance…</span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mx-6 mb-2 p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about role transitions, salary negotiation, skill prioritization, or interview prep…"
            className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
