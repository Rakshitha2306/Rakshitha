import { useState } from 'react';
import { CheckCircle2, Circle, Loader2, Sparkles } from 'lucide-react';
import type { RoadmapHorizon, UserProfile } from '../types/career.ts';

interface RoadmapViewProps {
  profile: UserProfile;
  onToggleMilestone: (id: string) => Promise<void>;
  onRegenerateRoadmap: (targetRole: string) => Promise<void>;
}

const HORIZONS: { key: RoadmapHorizon; title: string; subtitle: string }[] = [
  {
    key: 'short_term',
    title: 'Short-Term Goals',
    subtitle: '0–3 Months · Immediate Foundations & Quick Wins',
  },
  {
    key: 'medium_term',
    title: 'Medium-Term Goals',
    subtitle: '3–12 Months · Portfolio Proof & Role Transition',
  },
  {
    key: 'long_term',
    title: 'Long-Term Goals',
    subtitle: '1–5 Years · Leadership & Compounding Trajectory',
  },
];

export function RoadmapView({
  profile,
  onToggleMilestone,
  onRegenerateRoadmap,
}: RoadmapViewProps) {
  const [roleInput, setRoleInput] = useState(profile.targetRole);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [horizonFilter, setHorizonFilter] = useState<'all' | RoadmapHorizon>('all');

  const completedCount = profile.roadmap.filter((m) => m.completed).length;
  const totalCount = profile.roadmap.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  async function handleRegenerate() {
    if (!roleInput.trim()) return;
    setError(null);
    setGenerating(true);
    try {
      await onRegenerateRoadmap(roleInput.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to regenerate roadmap.');
    } finally {
      setGenerating(false);
    }
  }

  const visibleHorizons =
    horizonFilter === 'all'
      ? HORIZONS
      : HORIZONS.filter((h) => h.key === horizonFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            AI Career Roadmap Generator
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Actionable milestones, deliverables, and certifications tailored to {profile.assessment.weeklyLearningHours} hrs/week.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            value={roleInput}
            onChange={(e) => setRoleInput(e.target.value)}
            placeholder="Target career role"
            className="px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 min-w-[220px]"
          />
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={generating || !roleInput.trim()}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Roadmap…</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tailor Roadmap with AI</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Progress & Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900">
              Overall Roadmap Execution · {profile.targetRole}
            </span>
            <span className="font-mono text-slate-600 tabular-nums">
              {completedCount}/{totalCount} milestones ({progressPct}%)
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          {[
            { key: 'all', label: 'All Phases' },
            { key: 'short_term', label: '0–3m' },
            { key: 'medium_term', label: '3–12m' },
            { key: 'long_term', label: '1–5y' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setHorizonFilter(tab.key as 'all' | RoadmapHorizon)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                horizonFilter === tab.key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {profile.roadmap.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            No career roadmap created yet
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Enter your target role above and click Tailor Roadmap with AI to build your 0–3 month, 3–12 month, and 1–5 year action plan.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {visibleHorizons.map((horizon) => {
            const items = profile.roadmap.filter((m) => m.horizon === horizon.key);
            if (items.length === 0) return null;
            return (
              <section key={horizon.key} className="space-y-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {horizon.title}
                  </h3>
                  <p className="text-xs text-slate-500">{horizon.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map((ms) => (
                    <article
                      key={ms.id}
                      className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                        ms.completed ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleMilestone(ms.id)}
                          className="mt-0.5 text-slate-400 hover:text-blue-600 cursor-pointer shrink-0"
                          aria-label={`Toggle milestone ${ms.title}`}
                        >
                          {ms.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-medium">{ms.timeframeLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className={ms.completed ? 'text-emerald-700 font-medium' : ''}>
                              {ms.completed ? 'Completed' : 'Planned'}
                            </span>
                          </div>
                          <h4
                            className={`font-display text-base font-semibold ${
                              ms.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                            }`}
                          >
                            {ms.title}
                          </h4>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {ms.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                        <p>
                          <strong className="text-slate-800">Deliverable: </strong>
                          {ms.deliverableProject}
                        </p>
                        <p>
                          <strong className="text-slate-800">Skills: </strong>
                          {ms.skillsTargeted.join(' · ')}
                        </p>
                        {ms.recommendedCert && (
                          <p>
                            <strong className="text-slate-800">Suggested Credential: </strong>
                            {ms.recommendedCert}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
