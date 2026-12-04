import { useState } from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';
import type { CareerAssessment, CareerStage, UserProfile } from '../types/career.ts';

interface CareerDiscoveryViewProps {
  profile: UserProfile;
  onRunDiscovery: (assessment: CareerAssessment, skillNames: string[]) => Promise<void>;
  onSelectTargetRole: (roleTitle: string) => Promise<void>;
}

const STAGE_OPTIONS: { value: CareerStage; label: string }[] = [
  { value: 'student', label: 'Student' },
  { value: 'fresh_graduate', label: 'Fresh Graduate' },
  { value: 'working_professional', label: 'Working Professional' },
  { value: 'career_switcher', label: 'Career Switcher' },
];

const WORK_STYLES = [
  'Cross-functional collaboration',
  'Analytical problem framing',
  'Deep independent building',
  'Strategic roadmapping',
  'Hands-on mentoring & leadership',
  'Client & stakeholder discovery',
];

const INTEREST_OPTIONS = [
  'Applied Generative AI',
  'Product Strategy',
  'Data & Experimentation',
  'Software Systems',
  'User Behavior & UX',
  'Cloud & Security',
  'Business & Operations',
  'Financial & Risk Modeling',
];

const VALUE_OPTIONS = [
  'High-impact decision ownership',
  'Continuous technical learning',
  'Clear growth trajectory',
  'Compensation upside',
  'Work-life autonomy',
  'Mission-driven work',
];

export function CareerDiscoveryView({
  profile,
  onRunDiscovery,
  onSelectTargetRole,
}: CareerDiscoveryViewProps) {
  const [form, setForm] = useState<CareerAssessment>(profile.assessment);
  const [skillsInput, setSkillsInput] = useState(
    profile.skills.map((s) => s.name).join(', ')
  );
  const [industriesInput, setIndustriesInput] = useState(
    profile.assessment.preferredIndustries.join(', ')
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'results' | 'assessment'>(
    profile.recommendations.length > 0 ? 'results' : 'assessment'
  );

  function toggleItem(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter((i) => i !== value) : [...list, value];
  }

  async function handleAnalyze() {
    setError(null);
    setSubmitting(true);
    try {
      const parsedIndustries = industriesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const parsedSkills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await onRunDiscovery(
        {
          ...form,
          preferredIndustries: parsedIndustries,
        },
        parsedSkills
      );
      setActiveTab('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Discovery analysis failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            AI Career Discovery &amp; Profile Engine
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Connect your background, hidden strengths, and values with explainable career matches.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('results')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'results'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Matches &amp; Synthesis ({profile.recommendations.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assessment')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'assessment'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Interactive Assessment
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

      {activeTab === 'assessment' ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Current Career Stage
              </label>
              <div className="grid grid-cols-2 gap-2">
                {STAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, stage: opt.value })}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                      form.stage === opt.value
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min={0}
                  max={45}
                  value={form.yearsExperience}
                  onChange={(e) =>
                    setForm({ ...form, yearsExperience: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Weekly Study Budget (hrs)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={form.weeklyLearningHours}
                  onChange={(e) =>
                    setForm({ ...form, weeklyLearningHours: Number(e.target.value) || 5 })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Current / Most Recent Role
              </label>
              <input
                type="text"
                value={form.currentRole}
                onChange={(e) => setForm({ ...form, currentRole: e.target.value })}
                placeholder="e.g., Data Analyst, CS Student, Marketing Associate"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Education &amp; Credentials
              </label>
              <input
                type="text"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                placeholder="e.g., B.S. Computer Science, MBA, Self-taught"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Location / Work Mode
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., New York / Hybrid, Remote US, London"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Existing Skills (comma separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="SQL, Python, Project Management, Figma, Communication"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="space-y-5 pt-4 border-t border-slate-200">
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Core Interests (select all that energize you)
              </p>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => {
                  const active = form.interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, interests: toggleItem(form.interests, item) })
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Preferred Work Style
              </p>
              <div className="flex flex-wrap gap-2">
                {WORK_STYLES.map((item) => {
                  const active = form.workStyle.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, workStyle: toggleItem(form.workStyle, item) })
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Career Values
              </p>
              <div className="flex flex-wrap gap-2">
                {VALUE_OPTIONS.map((item) => {
                  const active = form.values.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, values: toggleItem(form.values, item) })
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Industries (comma separated)
                </label>
                <input
                  type="text"
                  value={industriesInput}
                  onChange={(e) => setIndustriesInput(e.target.value)}
                  placeholder="Enterprise SaaS, Healthcare AI, FinTech"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target Transition Timeline (months)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={form.targetTimelineMonths}
                  onChange={(e) =>
                    setForm({ ...form, targetTimelineMonths: Number(e.target.value) || 6 })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Career Goal Statement or Current Confusion
              </label>
              <textarea
                rows={3}
                value={form.careerGoalStatement}
                onChange={(e) =>
                  setForm({ ...form, careerGoalStatement: e.target.value })
                }
                placeholder="Describe what feels unclear right now or what kind of career impact you want over the next 2–3 years..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing Profile &amp; Generating Plan…</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze Profile &amp; Discover Top 5 Careers</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : profile.recommendations.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            No career discovery results yet
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Complete the interactive assessment to unlock your AI profile synthesis, top 5 career recommendations, and personalized roadmap.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('assessment')}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Go to Assessment
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {profile.profileAnalysis && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-blue-600">
                    AI Profile Synthesis · {profile.profileAnalysis.archetype}
                  </p>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                    Who You Are &amp; Market Positioning
                  </h3>
                </div>
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  Updated {new Date(profile.profileAnalysis.generatedAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {profile.profileAnalysis.summary}
              </p>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700">
                <strong className="text-slate-900">Market Positioning: </strong>
                {profile.profileAnalysis.marketPositioning}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 mb-2">
                    Identified Strengths
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-600">
                    {profile.profileAnalysis.topStrengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 mb-2">
                    Development Areas
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-600">
                    {profile.profileAnalysis.blindSpots.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Top 5 Explainable Career Matches
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {profile.recommendations.map((rec, idx) => {
                const isTarget = rec.title === profile.targetRole;
                return (
                  <article
                    key={rec.id}
                    className={`bg-white border rounded-xl p-6 transition-colors ${
                      isTarget ? 'border-blue-600' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span className="font-mono font-semibold text-blue-700 tabular-nums">
                            {rec.matchScore}% Match
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{rec.demandLevel} Demand</span>
                          <span aria-hidden="true">·</span>
                          <span>{rec.transitionDifficulty}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{rec.salaryRange}</span>
                        </div>
                        <h4 className="font-display text-xl font-bold text-slate-900">
                          {rec.title}
                        </h4>
                        <p className="text-xs text-emerald-700 font-medium">
                          {rec.growthOutlook}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectTargetRole(rec.title)}
                        disabled={isTarget}
                        className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors shrink-0 whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                          isTarget
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {isTarget && <Check className="w-3.5 h-3.5" />}
                        <span>{isTarget ? 'Active Target Career' : 'Set as Target Career'}</span>
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
                      <div>
                        <p className="text-xs font-semibold text-slate-900 mb-1">
                          Why This Matches Your Profile
                        </p>
                        <p className="text-slate-600 leading-relaxed">{rec.whyItMatches}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-900 mb-1">
                          Hidden Strength Leveraged
                        </p>
                        <p className="text-slate-600 leading-relaxed">
                          {rec.hiddenStrengthLeveraged}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
                      <div>
                        <span className="font-semibold text-slate-800">Required Skills: </span>
                        <span>{rec.requiredSkills.join(' · ')}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Opportunities: </span>
                        <span>{rec.keyOpportunities.join(' · ')}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
