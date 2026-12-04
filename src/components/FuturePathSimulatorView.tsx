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
import { AlertTriangle, GitBranch, Loader2, Sparkles } from 'lucide-react';
import type {
  AppScreen,
  CareerCatalogItem,
  StudentWorkspace,
} from '../types/career.ts';

interface FuturePathSimulatorViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onSimulate: (careerIds: [string, string, string]) => Promise<void>;
  onSelectTarget: (careerId: string, navigateTo?: AppScreen) => Promise<void>;
}

export function FuturePathSimulatorView({
  workspace,
  catalog,
  onSimulate,
  onSelectTarget,
}: FuturePathSimulatorViewProps) {
  const initialIds: [string, string, string] = workspace.latestComparison
    ?.careerIds ?? [
    catalog[0]?.id || 'car-ai-engineer',
    catalog[1]?.id || 'car-swe',
    catalog[2]?.id || 'car-data-analyst',
  ];

  const [choice1, setChoice1] = useState(initialIds[0]);
  const [choice2, setChoice2] = useState(initialIds[1]);
  const [choice3, setChoice3] = useState(initialIds[2]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (workspace.latestComparison?.careerIds) {
      setChoice1(workspace.latestComparison.careerIds[0]);
      setChoice2(workspace.latestComparison.careerIds[1]);
      setChoice3(workspace.latestComparison.careerIds[2]);
    } else if (catalog.length >= 3) {
      setChoice1(catalog[0].id);
      setChoice2(catalog[1].id);
      setChoice3(catalog[2].id);
    }
  }, [workspace.latestComparison?.id, catalog.length]);

  const hasDuplicate =
    choice1 === choice2 || choice1 === choice3 || choice2 === choice3;

  async function handleRunSimulation() {
    if (hasDuplicate) {
      setError('Select 3 distinct career options to compare side by side.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await onSimulate([choice1, choice2, choice3]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Future Path simulation failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  const report = workspace.latestComparison;

  const chartData =
    report?.columns.map((col) => ({
      name: col.title,
      Interest: col.breakdown.interestScore,
      Skill: col.breakdown.skillScore,
      Goal: col.breakdown.goalScore,
      Education: col.breakdown.educationScore,
      Total: col.compatibilityScore,
    })) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-cyan-400">
          Signature Decision Engine · 3-Path Comparison
        </p>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
          Future Path Simulator
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">
          Compare three career paths side by side across compatibility, required skills, daily responsibilities, starter projects, and real trade-offs.
        </p>
      </div>

      {/* 3-Career Selector Bar */}
      <section className="glass-panel-elevated rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { id: 'sim-path-a', label: 'Path A', val: choice1, set: setChoice1 },
            { id: 'sim-path-b', label: 'Path B', val: choice2, set: setChoice2 },
            { id: 'sim-path-c', label: 'Path C', val: choice3, set: setChoice3 },
          ].map((slot) => (
            <div key={slot.id}>
              <label
                htmlFor={slot.id}
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                {slot.label}
              </label>
              <select
                id={slot.id}
                value={slot.val}
                onChange={(e) => slot.set(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/90 border border-slate-700 text-white"
              >
                {catalog.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              Focuses on skill demands and day-to-day trade-offs—never fabricated salary promises or placement guarantees.
            </span>
          </p>
          <button
            type="button"
            onClick={handleRunSimulation}
            disabled={loading || hasDuplicate}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-violet-600 hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Simulating 3 Paths…</span>
              </>
            ) : (
              <>
                <GitBranch className="w-4 h-4" />
                <span>Compare 3 Career Paths</span>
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

      {!report ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-cyan-400 mx-auto" />
          <h3 className="font-display text-lg font-semibold text-white">
            Select 3 distinct careers above to launch comparison
          </h3>
        </div>
      ) : (
        <div className="space-y-6">
          {/* AI Synthesis + Interactive Compatibility Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-6 glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Key Differences &amp; Decision Lens
                </h3>
                <span className="text-xs text-cyan-300">
                  {report.source === 'ai'
                    ? 'AI Synthesis'
                    : 'Rule-Based Synthesis'}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {report.aiDifferenceSummary}
              </p>
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-white">
                  How to Decide
                </p>
                <ul className="space-y-1.5 text-xs text-cyan-200">
                  {report.decisionLens.map((lens, idx) => (
                    <li key={idx}>• {lens}</li>
                  ))}
                </ul>
              </div>
              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
                {report.disclaimer}
              </p>
            </section>

            <section className="lg:col-span-6 glass-panel rounded-2xl p-6">
              <h3 className="font-display text-lg font-bold text-white mb-1">
                Personal Compatibility Comparison
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Weighted score vs. sub-dimensions across all 3 selected paths
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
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
                    <Bar dataKey="Total" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Interest" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Skill" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* 3-Column Side-by-Side Comparison Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {report.columns.map((col) => (
              <article
                key={col.careerId}
                className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="border-b border-slate-800 pb-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan-300 font-semibold tabular-nums">
                        {col.compatibilityScore}% Weighted Fit
                      </span>
                      <button
                        type="button"
                        onClick={() => void onSelectTarget(col.careerId, 'roadmap')}
                        className="text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
                      >
                        Build Roadmap
                      </button>
                    </div>
                    <h4 className="font-display text-xl font-bold text-white mt-1">
                      {col.title}
                    </h4>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      {col.description}
                    </p>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-white mb-1">
                        Required Technical Skills
                      </p>
                      <p className="text-cyan-200">
                        {col.requiredTechnicalSkills.join(' · ')}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-1">
                        Required Soft Skills
                      </p>
                      <p className="text-slate-300">
                        {col.requiredSoftSkills.join(' · ')}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-1">
                        Learning Requirements
                      </p>
                      <p className="text-slate-300 leading-relaxed">
                        {col.learningRequirements}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-1">
                        Typical Responsibilities
                      </p>
                      <ul className="space-y-1 text-slate-300">
                        {col.typicalResponsibilities.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-1">
                        Relevant Starter Projects
                      </p>
                      <ul className="space-y-1 text-violet-200">
                        {col.relevantProjects.map((p, i) => (
                          <li key={i}>• {p}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-1">
                        Potential Opportunities
                      </p>
                      <ul className="space-y-1 text-emerald-300">
                        {col.potentialOpportunities.map((o, i) => (
                          <li key={i}>• {o}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-1">
                        Challenges &amp; Trade-Offs
                      </p>
                      <ul className="space-y-1 text-amber-200">
                        {col.challengesAndTradeoffs.map((t, i) => (
                          <li key={i}>• {t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
