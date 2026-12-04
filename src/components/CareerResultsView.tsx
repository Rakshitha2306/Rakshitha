import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  Bookmark,
  Loader2,
  Map,
  RefreshCw,
  Sliders,
} from 'lucide-react';
import type {
  AppScreen,
  MatchingWeights,
  StudentWorkspace,
} from '../types/career.ts';

interface CareerResultsViewProps {
  workspace: StudentWorkspace;
  onRecalculate: (weights: MatchingWeights) => Promise<void>;
  onSelectTarget: (careerId: string, navigateTo?: AppScreen) => Promise<void>;
  onToggleSave: (careerId: string) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}

export function CareerResultsView({
  workspace,
  onRecalculate,
  onSelectTarget,
  onToggleSave,
  onNavigate,
}: CareerResultsViewProps) {
  const [weights, setWeights] = useState<MatchingWeights>(workspace.weights);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setWeights(workspace.weights);
  }, [workspace.weights]);

  const rawTotal =
    weights.interest + weights.skill + weights.goal + weights.education;

  async function handleRecalculate() {
    setError(null);
    setLoading(true);
    try {
      await onRecalculate(weights);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recalculation failed.');
    } finally {
      setLoading(false);
    }
  }

  function resetDefaults() {
    setWeights({ interest: 35, skill: 30, goal: 20, education: 15 });
  }

  const chartData = workspace.recommendations.map((rec) => ({
    name: rec.title.length > 16 ? `${rec.title.slice(0, 15)}…` : rec.title,
    Interest: rec.breakdown.interestScore,
    Skill: rec.breakdown.skillScore,
    Goal: rec.breakdown.goalScore,
    Education: rec.breakdown.educationScore,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Hybrid Career Matching Engine · Top 5 Results
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            AI Career Results &amp; Compatibility Breakdown
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Transparent weighted scoring paired with AI profile interpretation. Adjust weights below to test sensitivity.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('simulator')}
          className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Compare Top 3 in Future Path Simulator
        </button>
      </div>

      {/* Configurable Weights Panel */}
      <section className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Configurable Scoring Weights (Auto-normalized to 100%)
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono text-slate-400 tabular-nums">
              Current sum: {rawTotal}%
            </span>
            <button
              type="button"
              onClick={resetDefaults}
              className="text-cyan-400 hover:text-cyan-300 cursor-pointer"
            >
              Reset 35/30/20/15
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { key: 'interest' as const, label: 'Interest Compatibility' },
            { key: 'skill' as const, label: 'Skill Compatibility' },
            { key: 'goal' as const, label: 'Career Goal Fit' },
            { key: 'education' as const, label: 'Education Alignment' },
          ].map((item) => (
            <div
              key={item.key}
              className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor={`results-weight-${item.key}`}
                  className="text-slate-300 font-medium"
                >
                  {item.label}
                </label>
                <span className="font-mono text-cyan-300 font-semibold tabular-nums">
                  {weights[item.key]}%
                </span>
              </div>
              <input
                id={`results-weight-${item.key}`}
                type="range"
                min={0}
                max={70}
                step={5}
                value={weights[item.key]}
                aria-label={item.label}
                onChange={(e) =>
                  setWeights({ ...weights, [item.key]: Number(e.target.value) })
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              Compatibility scores show alignment with your inputs today—never guaranteed career outcomes.
            </span>
          </p>
          <button
            type="button"
            onClick={handleRecalculate}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Recalculating…</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Apply Weights &amp; Refresh Explanations</span>
              </>
            )}
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {workspace.recommendations.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">
            Complete your Career DNA Assessment to generate matches
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('assessment')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 cursor-pointer"
          >
            Open Career DNA Assessment
          </button>
        </div>
      ) : (
        <>
          {/* Sub-score Recharts Visualization */}
          <section className="glass-panel rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold text-white mb-1">
              Sub-Score Comparison Across Top 5 Matches
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Inspect why each career ranks where it does across all four dimensions.
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Interest" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Skill" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Goal" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Education" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Top 5 Explainable Cards */}
          <section className="space-y-4">
            {workspace.recommendations.map((rec, idx) => {
              const isSaved = workspace.savedCareerIds.includes(rec.careerId);
              const isTarget = workspace.targetCareerId === rec.careerId;
              return (
                <article
                  key={rec.careerId}
                  className={`glass-panel rounded-2xl p-6 space-y-4 ${
                    isTarget ? 'border-cyan-500/50' : ''
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono font-semibold text-white tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                          {rec.breakdown.totalScore}% Weighted Fit
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.domain}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {rec.explanationSource === 'ai'
                            ? 'AI Interpreted'
                            : 'Rule-Based Explanation'}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-white">
                        {rec.title}
                      </h3>
                      <p className="font-mono text-xs text-slate-400 tabular-nums">
                        Interest {rec.breakdown.interestScore}% · Skill{' '}
                        {rec.breakdown.skillScore}% · Goal {rec.breakdown.goalScore}% ·
                        Education {rec.breakdown.educationScore}%
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void onToggleSave(rec.careerId)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isSaved
                            ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                            : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void onSelectTarget(rec.careerId, 'skill-gaps')}
                        className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-medium cursor-pointer"
                      >
                        Inspect Gaps
                      </button>
                      <button
                        type="button"
                        onClick={() => void onSelectTarget(rec.careerId, 'roadmap')}
                        className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Map className="w-3.5 h-3.5" />
                        <span>Build Roadmap</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-800 text-xs">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-white">Reasons for Recommendation</p>
                      <ul className="space-y-1 text-slate-300 leading-relaxed">
                        {rec.reasonsForRecommendation.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-semibold text-white">Relevant Personal Strengths</p>
                      <ul className="space-y-1 text-emerald-300 leading-relaxed">
                        {rec.relevantStrengths.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-semibold text-white">Skill Gaps to Close</p>
                      <ul className="space-y-1 text-amber-300 leading-relaxed">
                        {rec.skillGaps.map((g, i) => (
                          <li key={i}>• {g}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-semibold text-white">Suggested Next Steps</p>
                      <ul className="space-y-1 text-cyan-200 leading-relaxed">
                        {rec.suggestedNextSteps.map((n, i) => (
                          <li key={i}>• {n}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
