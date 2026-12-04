import { ArrowRight, CheckCircle2, Circle, Sparkles } from 'lucide-react';
import { computeCareerMetrics } from '../lib/metrics.ts';
import type { UserProfile, WorkspaceSection } from '../types/career.ts';

interface DashboardViewProps {
  profile: UserProfile;
  onNavigate: (section: WorkspaceSection) => void;
  onToggleMilestone: (id: string) => void;
  onSelectTargetRole: (roleTitle: string) => void;
}

export function DashboardView({
  profile,
  onNavigate,
  onToggleMilestone,
  onSelectTargetRole,
}: DashboardViewProps) {
  const metrics = computeCareerMetrics(profile);
  const hasDiscovery = Boolean(profile.profileAnalysis) && profile.recommendations.length > 0;

  const nextMilestones = profile.roadmap.filter((m) => !m.completed).slice(0, 3);
  const criticalSkills = profile.skills.filter((s) => s.targetLevel > s.currentLevel);

  return (
    <div className="space-y-8">
      {/* Header Context */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {profile.profileAnalysis?.archetype || 'Career Clarity Profile'} · {profile.assessment.location}
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-900 mt-1">
            {profile.name}’s Career Ecosystem
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {profile.headline}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('discovery')}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {hasDiscovery ? 'Update Assessment' : 'Start Career Discovery'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            View Full Roadmap
          </button>
        </div>
      </div>

      {/* 4-Column Tabular KPI Strip */}
      <section
        aria-label="Career progress metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Career Clarity Score</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {metrics.clarityScore}%
            </span>
            <span className="text-xs text-emerald-700 font-medium">
              {metrics.clarityScore >= 80 ? 'High Clarity' : 'In Progress'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Profile, target role &amp; roadmap alignment
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Job Readiness Score</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {metrics.readinessScore}%
            </span>
            <span className="text-xs text-slate-500">
              {metrics.skillCoveragePercent}% skill match
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Weighted across skills, roadmap &amp; ATS fit
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Roadmap Completion</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {metrics.completedMilestones}/{metrics.totalMilestones}
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              ({metrics.roadmapPercent}%)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Milestones finished across all horizons
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Skill Gaps &amp; Learning</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {metrics.criticalGapsCount}
            </span>
            <span className="text-xs text-amber-700 font-medium">
              critical gaps · {metrics.completedLearning}/{metrics.totalLearning} courses done
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Focus areas for {profile.targetRole}
          </p>
        </div>
      </section>

      {/* Empty state CTA for fresh registered users */}
      {!hasDiscovery ? (
        <section className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h3 className="font-display text-xl font-bold text-slate-900">
              Complete your AI Career Discovery Assessment
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tell the platform about your education, experience, interests, and working style. Our AI engine will generate your top 5 career matches, a skill-gap matrix, and a tailored 90-day to 5-year roadmap.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discovery')}
            className="px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Start Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 cols: Top 5 Recommended Career Paths + AI Profile Synthesis */}
          <div className="lg:col-span-7 space-y-6">
            {profile.profileAnalysis && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    AI Profile Synthesis · {profile.profileAnalysis.archetype}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('discovery')}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    Full Analysis
                  </button>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {profile.profileAnalysis.summary}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 mb-1.5">Core Strengths</p>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {profile.profileAnalysis.topStrengths.slice(0, 3).map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 mb-1.5">Growth Blind Spots</p>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {profile.profileAnalysis.blindSpots.slice(0, 3).map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            )}

            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Recommended Career Paths
                  </h3>
                  <p className="text-xs text-slate-500">
                    Ranked by alignment with your skills, values, and market growth
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('discovery')}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                >
                  Compare All 5
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {profile.recommendations.map((rec) => {
                  const isTarget = rec.title === profile.targetRole;
                  return (
                    <div
                      key={rec.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {rec.matchScore}% match
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{rec.transitionDifficulty}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{rec.salaryRange}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 mt-1">
                          {rec.title}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                          {rec.whyItMatches}
                        </p>
                      </div>
                      <div className="shrink-0">
                        {isTarget ? (
                          <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap">
                            Active Target
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectTargetRole(rec.title)}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Set Target
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right 5 cols: Skill Profile Matrix + Next Actions */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Skill Profile vs. Target
                  </h3>
                  <p className="text-xs text-slate-500">
                    Current capability (solid) vs. {profile.targetRole} benchmark
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('skill-gaps')}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                >
                  Open Matrix
                </button>
              </div>

              <div className="space-y-3.5">
                {profile.skills.slice(0, 6).map((skill) => {
                  const currPct = (skill.currentLevel / 5) * 100;
                  const targetPct = (skill.targetLevel / 5) * 100;
                  const gap = skill.targetLevel - skill.currentLevel;
                  return (
                    <div key={skill.id}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-800 truncate pr-2">
                          {skill.name}
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums shrink-0">
                          {skill.currentLevel}/{skill.targetLevel}{' '}
                          {gap > 0 ? `(Gap -${gap})` : '(Ready)'}
                        </span>
                      </div>
                      <div className="relative h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-slate-300/80 rounded-full"
                          style={{ width: `${targetPct}%` }}
                        />
                        <div
                          className={`absolute inset-y-0 left-0 rounded-full transition-all ${
                            gap >= 2
                              ? 'bg-amber-500'
                              : gap === 1
                                ? 'bg-blue-600'
                                : 'bg-emerald-600'
                          }`}
                          style={{ width: `${currPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {criticalSkills.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600">
                    {criticalSkills.length} skills need focused practice
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('learning')}
                    className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    View Courses
                  </button>
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Recommended Next Actions
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                >
                  All Milestones
                </button>
              </div>

              {nextMilestones.length === 0 ? (
                <div className="text-xs text-slate-500 py-4">
                  All current roadmap milestones are complete. Generate an updated roadmap for your next career stage.
                </div>
              ) : (
                <div className="space-y-3">
                  {nextMilestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleMilestone(ms.id)}
                        className="mt-0.5 text-slate-400 hover:text-blue-600 cursor-pointer shrink-0"
                        aria-label={`Mark "${ms.title}" complete`}
                      >
                        {ms.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">
                          {ms.timeframeLabel}
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-0.5">
                          {ms.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Deliverable: {ms.deliverableProject}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('intelligence')}
                  className="px-3 py-2 text-xs font-medium rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                >
                  Check Live Market
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('resume-interview')}
                  className="px-3 py-2 text-xs font-medium rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>ATS &amp; Interview</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
