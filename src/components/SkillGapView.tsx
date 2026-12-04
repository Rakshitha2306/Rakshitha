import { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import type { SkillItem, UserProfile } from '../types/career.ts';

interface SkillGapViewProps {
  profile: UserProfile;
  onRunSkillGapAnalysis: (targetRole: string) => Promise<string>;
  onUpdateSkillLevel: (skillId: string, level: number) => Promise<void>;
}

function SkillRadarChart({ skills }: { skills: SkillItem[] }) {
  const displaySkills = skills.slice(0, 6);
  if (displaySkills.length < 3) return null;

  const size = 280;
  const center = size / 2;
  const maxRadius = 96;
  const count = displaySkills.length;

  const getPoint = (index: number, level: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (level / 5) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const toPolygon = (levels: number[]) =>
    levels
      .map((lvl, idx) => {
        const p = getPoint(idx, lvl);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  const targetPoly = toPolygon(displaySkills.map((s) => s.targetLevel));
  const currentPoly = toPolygon(displaySkills.map((s) => s.currentLevel));

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full max-w-[280px] mx-auto"
      role="img"
      aria-label="Skill gap comparison radar chart"
    >
      {[1, 2, 3, 4, 5].map((ring) => (
        <polygon
          key={ring}
          points={toPolygon(displaySkills.map(() => ring))}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={1}
        />
      ))}
      {displaySkills.map((skill, idx) => {
        const edge = getPoint(idx, 5);
        const labelPt = getPoint(idx, 6.15);
        return (
          <g key={skill.id}>
            <line
              x1={center}
              y1={center}
              x2={edge.x}
              y2={edge.y}
              stroke="#e2e8f0"
              strokeWidth={1}
            />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-slate-600 text-[9px] font-medium"
            >
              {skill.name.length > 14 ? `${skill.name.slice(0, 13)}…` : skill.name}
            </text>
          </g>
        );
      })}
      <polygon
        points={targetPoly}
        fill="rgba(148, 163, 184, 0.22)"
        stroke="#64748b"
        strokeWidth={1.5}
        strokeDasharray="4 2"
      />
      <polygon
        points={currentPoly}
        fill="rgba(37, 99, 235, 0.22)"
        stroke="#2563eb"
        strokeWidth={2}
      />
    </svg>
  );
}

export function SkillGapView({
  profile,
  onRunSkillGapAnalysis,
  onUpdateSkillLevel,
}: SkillGapViewProps) {
  const [roleInput, setRoleInput] = useState(profile.targetRole);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  async function handleAnalyze() {
    if (!roleInput.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const msg = await onRunSkillGapAnalysis(roleInput.trim());
      setSummary(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze skill gaps.');
    } finally {
      setLoading(false);
    }
  }

  const filteredSkills =
    categoryFilter === 'all'
      ? profile.skills
      : profile.skills.filter((s) => s.category === categoryFilter);

  const criticalCount = profile.skills.filter((s) => s.priority === 'Critical').length;
  const strengthCount = profile.skills.filter((s) => s.priority === 'Strength').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Intelligent Skill Gap Analyzer
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Benchmark your current proficiency against live industry expectations for any target role.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            value={roleInput}
            onChange={(e) => setRoleInput(e.target.value)}
            placeholder="Target Role (e.g., AI Product Manager)"
            className="px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 min-w-[240px]"
          />
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || !roleInput.trim()}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing Market Benchmarks…</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Analyze Gaps for Role</span>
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

      {summary && (
        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/70 text-sm text-slate-800">
          {summary}
        </div>
      )}

      {profile.skills.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            No skill benchmark generated yet
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Enter a target career above and click Analyze Gaps for Role to compare your capabilities against industry expectations.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Capability Footprint
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Blue solid = Current level · Dashed gray = {profile.targetRole} target
              </p>
            </div>
            <div className="my-6">
              <SkillRadarChart skills={profile.skills} />
            </div>
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
              <div>
                <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {profile.skills.length}
                </p>
                <p className="text-xs text-slate-500">Tracked Skills</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-amber-700 tabular-nums">
                  {criticalCount}
                </p>
                <p className="text-xs text-slate-500">Critical Gaps</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-emerald-700 tabular-nums">
                  {strengthCount}
                </p>
                <p className="text-xs text-slate-500">Ready Strengths</p>
              </div>
            </div>
          </section>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Interactive Skill Gap Matrix
                </h3>
                <p className="text-xs text-slate-500">
                  Update your proficiency (1–5) as you build skills
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {['all', 'technical', 'analytical', 'domain', 'leadership'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredSkills.map((skill) => {
                const gap = Math.max(0, skill.targetLevel - skill.currentLevel);
                return (
                  <div
                    key={skill.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="capitalize">{skill.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{skill.marketDemand} Demand</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            skill.priority === 'Critical'
                              ? 'text-amber-700'
                              : skill.priority === 'Strength'
                                ? 'text-emerald-700'
                                : 'text-blue-700'
                          }`}
                        >
                          {skill.priority}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1">
                        {skill.name}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="flex items-center gap-1" role="group" aria-label={`Set proficiency for ${skill.name}`}>
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => onUpdateSkillLevel(skill.id, lvl)}
                            className={`w-7 h-7 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer ${
                              lvl <= skill.currentLevel
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                      <div className="text-right min-w-[76px]">
                        <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          Target: {skill.targetLevel}/5
                        </p>
                        <p className="text-xs text-slate-500">
                          {gap === 0 ? 'On target' : `Gap: -${gap}`}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
