import { useState } from 'react';
import { BookOpen, Loader2, RefreshCw } from 'lucide-react';
import type { LearningResource, LearningStatus, UserProfile } from '../types/career.ts';

interface LearningHubViewProps {
  profile: UserProfile;
  onUpdateStatus: (id: string, status: LearningStatus) => Promise<void>;
  onRefreshRecommendations: () => Promise<void>;
}

const STATUS_OPTIONS: { value: LearningStatus; label: string }[] = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export function LearningHubView({
  profile,
  onUpdateStatus,
  onRefreshRecommendations,
}: LearningHubViewProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | LearningResource['type']>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered =
    typeFilter === 'all'
      ? profile.learningHub
      : profile.learningHub.filter((r) => r.type === typeFilter);

  const completedCount = profile.learningHub.filter((l) => l.status === 'completed').length;
  const inProgressCount = profile.learningHub.filter((l) => l.status === 'in_progress').length;

  async function handleRefresh() {
    setError(null);
    setRefreshing(true);
    try {
      await onRefreshRecommendations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to refresh recommendations.'
      );
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Personalized Learning Hub
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Curated courses, certifications, and capstone projects mapped to your gaps for {profile.targetRole}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {refreshing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Curating Resources…</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Recommend New Resources</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-6 text-xs">
          <div>
            <span className="text-slate-500">Completed: </span>
            <strong className="font-mono text-slate-900 tabular-nums">
              {completedCount}/{profile.learningHub.length}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Active Now: </span>
            <strong className="font-mono text-blue-700 tabular-nums">
              {inProgressCount}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Weekly Pace: </span>
            <strong className="font-mono text-slate-900 tabular-nums">
              {profile.assessment.weeklyLearningHours} hrs/wk
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          {(['all', 'Course', 'Certification', 'Project', 'Book'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                typeFilter === t
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t === 'all' ? 'All' : `${t}s`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="font-display text-lg font-semibold text-slate-900">
            No learning items in this category
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Click Recommend New Resources to generate courses, certifications, and projects matched to your target career.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{item.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.provider}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{item.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.level}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-xs font-medium text-blue-700">
                  Closes gap in: {item.targetSkill}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">{item.reason}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">Progress Status</span>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => void onUpdateStatus(item.id, opt.value)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        item.status === opt.value
                          ? opt.value === 'completed'
                            ? 'bg-emerald-600 text-white'
                            : opt.value === 'in_progress'
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
