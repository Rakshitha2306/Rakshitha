import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { BookOpen } from 'lucide-react';
import type {
  AppScreen,
  CareerCatalogItem,
  StudentWorkspace,
} from '../types/career.ts';

interface SkillGapViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onSelectTarget: (careerId: string) => Promise<void>;
  onUpdateSkillProficiency: (name: string, proficiency: number) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}

export function SkillGapView({
  workspace,
  catalog,
  onSelectTarget,
  onUpdateSkillProficiency,
  onNavigate,
}: SkillGapViewProps) {
  if (catalog.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-sm text-slate-400">
        Loading structured career requirements…
      </div>
    );
  }

  const targetCareer =
    catalog.find((c) => c.id === workspace.targetCareerId) || catalog[0];

  const skillMap = new Map(
    workspace.skills.map((s) => [s.name.toLowerCase(), s.proficiency])
  );

  const comparisonRows = targetCareer.skillRequirements.map((req) => {
    const currentLevel = skillMap.get(req.skillName.toLowerCase()) ?? 1;
    const gap = Math.max(0, req.requiredLevel - currentLevel);
    return {
      ...req,
      currentLevel,
      gap,
      status: gap === 0 ? 'Ready' : gap >= 2 ? 'Missing / Critical' : 'Developing',
    };
  });

  const radarData = comparisonRows.map((row) => ({
    skill:
      row.skillName.length > 16
        ? `${row.skillName.slice(0, 15)}…`
        : row.skillName,
    Current: row.currentLevel,
    Required: row.requiredLevel,
  }));

  const readyCount = comparisonRows.filter((r) => r.gap === 0).length;
  const missingCount = comparisonRows.filter((r) => r.gap > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Structured Capability Benchmark
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Skill Gap Analyzer
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Compare your current proficiencies against structured requirements for your target role.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={targetCareer.id}
            onChange={(e) => void onSelectTarget(e.target.value)}
            aria-label="Select target career for skill gap analysis"
            className="px-3.5 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-white"
          >
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                Target: {c.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Turn Gaps into Roadmap
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              {targetCareer.title} Capability Radar
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Cyan = Current proficiency · Violet = Target requirement
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis
                  dataKey="skill"
                  tick={{ fill: '#cbd5e1', fontSize: 10 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 5]}
                  tick={{ fill: '#64748b', fontSize: 10 }}
                />
                <Radar
                  name="Required"
                  dataKey="Required"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.22}
                />
                <Radar
                  name="Current"
                  dataKey="Current"
                  stroke="#22d3ee"
                  fill="#22d3ee"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800 text-center">
            <div>
              <p className="font-mono text-xl font-bold text-white tabular-nums">
                {comparisonRows.length}
              </p>
              <p className="text-xs text-slate-400">Required Skills</p>
            </div>
            <div>
              <p className="font-mono text-xl font-bold text-emerald-400 tabular-nums">
                {readyCount}
              </p>
              <p className="text-xs text-slate-400">Ready</p>
            </div>
            <div>
              <p className="font-mono text-xl font-bold text-amber-400 tabular-nums">
                {missingCount}
              </p>
              <p className="text-xs text-slate-400">Gaps Open</p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 space-y-3">
          {comparisonRows.map((row) => {
            const pct = Math.min(100, Math.round((row.currentLevel / row.requiredLevel) * 100));
            return (
              <article
                key={row.skillName}
                className="glass-panel rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{row.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Priority: {row.priority}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          row.gap === 0
                            ? 'text-emerald-400'
                            : row.gap >= 2
                              ? 'text-amber-300'
                              : 'text-cyan-300'
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                    <h4 className="font-display text-base font-semibold text-white mt-1">
                      {row.skillName}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" role="group" aria-label={`Set ${row.skillName} proficiency level`}>
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        aria-label={`${row.skillName} level ${lvl} of 5`}
                        aria-pressed={lvl === row.currentLevel}
                        onClick={() => void onUpdateSkillProficiency(row.skillName, lvl)}
                        className={`w-7 h-7 rounded-md font-mono text-xs font-medium transition-colors cursor-pointer ${
                          lvl <= row.currentLevel
                            ? 'bg-cyan-500 text-slate-950 font-bold'
                            : 'bg-slate-900 border border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-xs text-slate-400 tabular-nums">
                    <span>Current: {row.currentLevel}/5</span>
                    <span>Required: {row.requiredLevel}/5</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        row.gap === 0
                          ? 'bg-emerald-500'
                          : row.gap >= 2
                            ? 'bg-amber-500'
                            : 'bg-cyan-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-3 text-xs text-slate-300">
                  <div className="flex items-center gap-2 min-w-0">
                    <BookOpen className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate">
                      Suggested {row.resourceType}:{' '}
                      <strong className="text-white">{row.resourceTitle}</strong> ({row.resourceProvider})
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
