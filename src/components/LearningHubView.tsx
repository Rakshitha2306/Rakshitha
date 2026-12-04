import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, FolderGit2, Layers } from 'lucide-react';
import type {
  AppScreen,
  CareerCatalogItem,
  LearningStatus,
  StudentWorkspace,
} from '../types/career.ts';

interface LearningHubViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onSetLearningProgress: (key: string, status: LearningStatus) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}

const RESOURCE_TYPES = [
  'All',
  'Course',
  'Project',
  'Documentation',
  'Certification',
] as const;

export function LearningHubView({
  workspace,
  catalog,
  onSetLearningProgress,
  onNavigate,
}: LearningHubViewProps) {
  const [scopeCareerId, setScopeCareerId] = useState<string>(
    workspace.targetCareerId || 'all'
  );
  const [typeFilter, setTypeFilter] =
    useState<(typeof RESOURCE_TYPES)[number]>('All');

  if (catalog.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-sm text-slate-400">
        Loading personalized learning catalog…
      </div>
    );
  }

  const scopedCareers =
    scopeCareerId === 'all'
      ? catalog
      : catalog.filter((c) => c.id === scopeCareerId);

  const skillMap = new Map(
    workspace.skills.map((s) => [s.name.toLowerCase(), s.proficiency])
  );

  const items = scopedCareers.flatMap((career) =>
    career.skillRequirements
      .filter((req) => typeFilter === 'All' || req.resourceType === typeFilter)
      .map((req) => {
        const key = `${career.id}:${req.skillName}`;
        const status: LearningStatus =
          workspace.learningProgress[key] ?? 'not_started';
        const currentProf = skillMap.get(req.skillName.toLowerCase()) ?? 1;
        const gap = Math.max(0, req.requiredLevel - currentProf);
        return {
          key,
          careerId: career.id,
          careerTitle: career.title,
          ...req,
          status,
          currentProf,
          gap,
        };
      })
  );

  const completedCount = items.filter((i) => i.status === 'completed').length;
  const inProgressCount = items.filter((i) => i.status === 'in_progress').length;
  const activeCareer =
    catalog.find((c) => c.id === workspace.targetCareerId) || catalog[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Curated Courses, Projects &amp; Certifications
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Personalized Learning Hub
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Track courses, documentation, and hands-on projects aligned with your skill gaps and preferred learning format ({workspace.accessibility.learningFormat}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={scopeCareerId}
            onChange={(e) => setScopeCareerId(e.target.value)}
            aria-label="Filter learning resources by career"
            className="px-3.5 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-white"
          >
            <option value="all">All Catalog Careers</option>
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Open Roadmap
          </button>
        </div>
      </div>

      {/* Progress Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl p-4">
          <p className="text-xs text-slate-400">Visible Learning Tracks</p>
          <p className="font-mono text-2xl font-bold text-white tabular-nums mt-1">
            {items.length}
          </p>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <p className="text-xs text-slate-400">In Progress</p>
          <p className="font-mono text-2xl font-bold text-cyan-300 tabular-nums mt-1">
            {inProgressCount}
          </p>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <p className="text-xs text-slate-400">Completed</p>
          <p className="font-mono text-2xl font-bold text-emerald-400 tabular-nums mt-1">
            {completedCount}
          </p>
        </div>
      </section>

      {/* Type Filter Chips */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by resource format">
        {RESOURCE_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              typeFilter === t
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <article
            key={item.key}
            className="glass-panel rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span className="font-medium text-cyan-300">
                  {item.careerTitle} · {item.resourceType}
                </span>
                <span
                  className={`font-mono ${
                    item.gap === 0 ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {item.gap === 0
                    ? 'Benchmark Met'
                    : `Gap: -${item.gap} lvl (${item.priority})`}
                </span>
              </div>

              <h3 className="font-display text-base font-semibold text-white">
                {item.resourceTitle}
              </h3>
              <p className="text-xs text-slate-300">
                Provider: <strong className="text-white">{item.resourceProvider}</strong> · Builds{' '}
                <strong className="text-cyan-200">{item.skillName}</strong> ({item.currentProf}/{item.requiredLevel})
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                {item.status === 'completed' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                ) : item.status === 'in_progress' ? (
                  <Clock className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                ) : (
                  <BookOpen className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                )}
                <span>
                  {item.status === 'completed'
                    ? 'Completed'
                    : item.status === 'in_progress'
                      ? 'In Progress'
                      : 'Not Started'}
                </span>
              </span>

              <div className="flex items-center gap-1" role="group" aria-label={`Progress for ${item.resourceTitle}`}>
                {(
                  [
                    { id: 'not_started', label: 'Todo' },
                    { id: 'in_progress', label: 'Active' },
                    { id: 'completed', label: 'Done' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => void onSetLearningProgress(item.key, st.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer transition-colors ${
                      item.status === st.id
                        ? st.id === 'completed'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : st.id === 'in_progress'
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                            : 'bg-slate-800 border-slate-600 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Practical Assignments / Starter Projects for Active Target */}
      {activeCareer && (
        <section className="glass-panel-elevated rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-violet-400" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-white">
              Recommended Practical Assignments for {activeCareer.title}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {activeCareer.projectIdeas.map((proj, idx) => (
              <div
                key={proj}
                className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5"
              >
                <p className="font-mono text-cyan-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Assignment 0{idx + 1}</span>
                </p>
                <p className="text-sm font-medium text-white">{proj}</p>
                <p className="text-slate-400">
                  Applies {activeCareer.technicalSkills.slice(0, 3).join(', ')}.
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
