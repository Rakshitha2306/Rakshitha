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
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  FileCheck2,
  GitBranch,
  Globe,
  Map as MapIcon,
  Target,
} from 'lucide-react';
import type {
  AppScreen,
  CareerCatalogItem,
  StudentWorkspace,
} from '../types/career.ts';

interface StudentDashboardViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onNavigate: (screen: AppScreen) => void;
  onToggleTask: (roadmapId: string, taskId: string) => Promise<void>;
}

export function StudentDashboardView({
  workspace,
  catalog,
  onNavigate,
  onToggleTask,
}: StudentDashboardViewProps) {
  const targetCareer =
    catalog.find((c) => c.id === workspace.targetCareerId) || catalog[0];
  const topMatch = workspace.recommendations[0];
  const activeRoadmap =
    workspace.roadmaps.find((r) => r.id === workspace.activeRoadmapId) ||
    workspace.roadmaps[0] ||
    null;

  const completedTasks =
    activeRoadmap?.tasks.filter((t) => t.completed).length ?? 0;
  const totalTasks = activeRoadmap?.tasks.length ?? 0;
  const roadmapPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const skillMap = new Map(
    workspace.skills.map((s) => [s.name.toLowerCase(), s.proficiency])
  );
  const targetSkillReqs = targetCareer?.skillRequirements ?? [];
  const skillChartData = targetSkillReqs.map((r) => ({
    name: r.skillName.length > 14 ? `${r.skillName.slice(0, 13)}…` : r.skillName,
    fullName: r.skillName,
    Current: skillMap.get(r.skillName.toLowerCase()) ?? 1,
    Required: r.requiredLevel,
  }));

  const readySkills = targetSkillReqs.filter(
    (r) => (skillMap.get(r.skillName.toLowerCase()) ?? 1) >= r.requiredLevel
  ).length;

  // Transparent Career Clarity Score (0-100)
  const onboardingPts = workspace.onboardingCompleted ? 20 : 5;
  const dnaPts = workspace.dna.completedAt ? 25 : 0;
  const skillPts = targetSkillReqs.length
    ? Math.round((readySkills / targetSkillReqs.length) * 20)
    : 10;
  const roadmapPts =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 20)
      : workspace.roadmaps.length > 0
        ? 8
        : 0;
  const explorationPts =
    (workspace.latestComparison ? 8 : 0) +
    (workspace.savedCareerIds.length > 0 ? 4 : 0) +
    (workspace.latestResumeAnalysis ? 3 : 0);
  const clarityScore = Math.min(
    100,
    onboardingPts + dnaPts + skillPts + roadmapPts + explorationPts
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            {workspace.yearOfStudy} · {workspace.branch || 'College Student'}{' '}
            {workspace.isDemo ? '· Hackathon Demo Profile' : ''}
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Welcome back, {workspace.fullName}
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Active Focus:{' '}
            <strong className="text-white">
              {targetCareer?.title || 'Select a Career'}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <GitBranch className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />
            <span>Future Path Simulator</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('assessment')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {workspace.dna.completedAt ? 'Retake Career DNA' : 'Start Career DNA'}
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Career progress summary">
        <div className="glass-panel-elevated rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-300">Career Clarity Score</p>
            <Compass className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-cyan-300 tabular-nums mt-2">
            {clarityScore}/100
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            Profile + DNA + Skills + Roadmap + Sim
          </p>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">Top Compatibility Match</p>
          <p className="font-mono text-3xl font-bold text-white tabular-nums mt-2">
            {topMatch ? `${topMatch.breakdown.totalScore}%` : '—'}
          </p>
          <p className="text-xs text-slate-300 mt-1.5 truncate">
            {topMatch ? topMatch.title : 'Complete Career DNA to score'}
          </p>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">Target Skill Coverage</p>
          <p className="font-mono text-3xl font-bold text-white tabular-nums mt-2">
            {readySkills}/{targetSkillReqs.length}
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            Skills meeting {targetCareer?.title || 'target'} benchmark
          </p>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">Roadmap Progress</p>
          <p className="font-mono text-3xl font-bold text-emerald-400 tabular-nums mt-2">
            {roadmapPct}%
          </p>
          <p className="text-xs text-slate-400 mt-1.5 font-mono tabular-nums">
            {completedTasks}/{totalTasks} milestones finished
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Skill Benchmark Chart + Top Matches */}
        <div className="lg:col-span-7 space-y-6">
          <section className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {targetCareer?.title || 'Target Role'} Skill Benchmark
                </h3>
                <p className="text-xs text-slate-400">
                  Current proficiency (cyan) vs. required target (violet)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('skill-gaps')}
                className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                Open Skill Analyzer
              </button>
            </div>
            <div
              className="h-56 w-full"
              role="img"
              aria-label={`Bar chart comparing your current skills against required levels for ${targetCareer?.title || 'your target role'}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 10 }} />
                  <YAxis domain={[0, 5]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Current" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Required" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ul className="sr-only">
              {skillChartData.map((row) => (
                <li key={row.fullName}>
                  {row.fullName}: current level {row.Current} out of 5, required level {row.Required} out of 5.
                </li>
              ))}
            </ul>
          </section>

          <section className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-white">
                Top Weighted Career Matches
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('results')}
                className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                Configure Weights
              </button>
            </div>

            {workspace.recommendations.length === 0 ? (
              <div className="py-6 text-sm text-slate-400">
                Complete your Career DNA Assessment to compute your top 5 weighted matches.
              </div>
            ) : (
              <div className="space-y-3">
                {workspace.recommendations.slice(0, 3).map((rec, i) => (
                  <div
                    key={rec.careerId}
                    className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400 font-mono">
                        0{i + 1}. {rec.domain}
                      </p>
                      <p className="text-sm font-semibold text-white truncate mt-0.5">
                        {rec.title}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-base font-bold text-cyan-300 tabular-nums">
                        {rec.breakdown.totalScore}%
                      </p>
                      <p className="text-[11px] text-slate-400">Weighted Fit</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right 5 cols: Active Roadmap Checklist + Quick Actions */}
        <div className="lg:col-span-5 space-y-6">
          <section className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapIcon className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-white">
                  Active Roadmap Tasks
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                Full Plan
              </button>
            </div>

            {!activeRoadmap ? (
              <div className="py-6 space-y-3 text-sm text-slate-400">
                <p>No active roadmap selected yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Generate Roadmap
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeRoadmap.tasks.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-start gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => void onToggleTask(activeRoadmap.id, task.id)}
                      className="mt-0.5 text-slate-400 hover:text-cyan-300 cursor-pointer shrink-0"
                      aria-label={`Toggle ${task.title}`}
                      aria-pressed={task.completed}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Circle className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono text-slate-400">
                        {task.horizon || task.timeframe}
                      </p>
                      <p
                        className={`text-xs font-medium mt-0.5 ${
                          task.completed
                            ? 'text-slate-500 line-through'
                            : 'text-white'
                        }`}
                      >
                        {task.title}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="glass-panel rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-white">
              Quick Actions
            </h3>
            <div className="space-y-2">
              {[
                {
                  label: 'Compare 3 Paths in Future Path Simulator',
                  screen: 'simulator' as const,
                  icon: GitBranch,
                },
                {
                  label: 'Analyze Resume & Practice Mock Interviews',
                  screen: 'resume-interview' as const,
                  icon: FileCheck2,
                },
                {
                  label: 'Track Courses in Personalized Learning Hub',
                  screen: 'learning-hub' as const,
                  icon: BookOpen,
                },
                {
                  label: 'Read Grounded Career Intelligence Brief',
                  screen: 'intelligence' as const,
                  icon: Globe,
                },
                {
                  label: 'Ask AI Career Assistant for Next Steps',
                  screen: 'assistant' as const,
                  icon: Target,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.screen}
                    type="button"
                    onClick={() => onNavigate(item.screen)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 text-xs font-medium text-slate-200 flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
