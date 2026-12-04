import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Circle,
  History,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react';
import type {
  CareerCatalogItem,
  RoadmapHorizon,
  StudentWorkspace,
} from '../types/career.ts';

interface RoadmapViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onGenerateRoadmap: (careerId: string) => Promise<void>;
  onSelectSavedRoadmap: (roadmapId: string) => Promise<void>;
  onToggleTask: (roadmapId: string, taskId: string) => Promise<void>;
  onAddCustomTask: (
    roadmapId: string,
    title: string,
    horizon: RoadmapHorizon,
    skillObjective: string
  ) => Promise<void>;
}

const HORIZON_FILTERS: ('All' | RoadmapHorizon)[] = [
  'All',
  '0-3 months',
  '3-12 months',
  '1-5 years',
];

export function RoadmapView({
  workspace,
  catalog,
  onGenerateRoadmap,
  onSelectSavedRoadmap,
  onToggleTask,
  onAddCustomTask,
}: RoadmapViewProps) {
  const [selectedCareerId, setSelectedCareerId] = useState(workspace.targetCareerId);
  const [horizonFilter, setHorizonFilter] = useState<'All' | RoadmapHorizon>('All');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [customTitle, setCustomTitle] = useState('');
  const [customHorizon, setCustomHorizon] = useState<RoadmapHorizon>('0-3 months');
  const [customObjective, setCustomObjective] = useState('');
  const [addingCustom, setAddingCustom] = useState(false);

  useEffect(() => {
    setSelectedCareerId(workspace.targetCareerId);
  }, [workspace.targetCareerId]);

  const activeRoadmap =
    workspace.roadmaps.find((r) => r.id === workspace.activeRoadmapId) ||
    workspace.roadmaps[0] ||
    null;

  const completedCount =
    activeRoadmap?.tasks.filter((t) => t.completed).length ?? 0;
  const totalCount = activeRoadmap?.tasks.length ?? 0;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const visibleTasks =
    activeRoadmap?.tasks.filter(
      (t) =>
        horizonFilter === 'All' ||
        (t.horizon || '3-12 months') === horizonFilter
    ) ?? [];

  async function handleGenerate() {
    setError(null);
    setGenerating(true);
    try {
      await onGenerateRoadmap(selectedCareerId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate roadmap.'
      );
    } finally {
      setGenerating(false);
    }
  }

  async function handleAddCustom(e: FormEvent) {
    e.preventDefault();
    if (!activeRoadmap || !customTitle.trim()) return;
    setAddingCustom(true);
    try {
      await onAddCustomTask(
        activeRoadmap.id,
        customTitle.trim(),
        customHorizon,
        customObjective.trim()
      );
      setCustomTitle('');
      setCustomObjective('');
    } finally {
      setAddingCustom(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Short-Term (0–3m), Medium-Term (3–12m) &amp; Long-Term (1–5y)
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Personalized Career Roadmap Generator
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Generate structured learning horizons, practical projects, and completion criteria—and add custom goals anytime.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            value={selectedCareerId}
            onChange={(e) => setSelectedCareerId(e.target.value)}
            aria-label="Select career for roadmap generation"
            className="px-3.5 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-white"
          >
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating || catalog.length === 0}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Generating Roadmap…</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Generate &amp; Save Roadmap</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {/* Saved Roadmaps Switcher */}
      {workspace.roadmaps.length > 0 && (
        <section className="glass-panel rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 shrink-0">
            <History className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>Saved Roadmaps ({workspace.roadmaps.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {workspace.roadmaps.map((rm) => {
              const isCurrent = rm.id === activeRoadmap?.id;
              const done = rm.tasks.filter((t) => t.completed).length;
              return (
                <button
                  key={rm.id}
                  type="button"
                  onClick={() => void onSelectSavedRoadmap(rm.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    isCurrent
                      ? 'bg-blue-600 text-white border-blue-500'
                      : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {rm.careerTitle} ({done}/{rm.tasks.length})
                </button>
              );
            })}
          </div>
        </section>
      )}

      {!activeRoadmap ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-white">
            No saved roadmap yet
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Choose a career above and click Generate &amp; Save Roadmap to build your personalized study and project plan.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="glass-panel-elevated rounded-2xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-cyan-300 font-medium">
                  {activeRoadmap.careerTitle} ·{' '}
                  {activeRoadmap.source === 'ai'
                    ? 'AI Generated'
                    : 'Structured Fallback Plan'}
                </p>
                <h3 className="font-display text-xl font-bold text-white mt-0.5">
                  {activeRoadmap.title}
                </h3>
                <p className="text-sm text-slate-300 mt-1">{activeRoadmap.summary}</p>
              </div>
              <div className="text-left md:text-right shrink-0">
                <p className="font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                  {progressPct}%
                </p>
                <p className="font-mono text-xs text-slate-400 tabular-nums">
                  {completedCount} of {totalCount} milestones done
                </p>
              </div>
            </div>

            <div
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Roadmap milestone completion progress"
              className="h-2 rounded-full bg-slate-900 overflow-hidden"
            >
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Horizon Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80" role="group" aria-label="Filter roadmap tasks by time horizon">
              {HORIZON_FILTERS.map((hf) => (
                <button
                  key={hf}
                  type="button"
                  onClick={() => setHorizonFilter(hf)}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    horizonFilter === hf
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400'
                      : 'bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {hf === 'All'
                    ? 'All Horizons'
                    : hf === '0-3 months'
                      ? 'Short-Term (0–3m)'
                      : hf === '3-12 months'
                        ? 'Medium-Term (3–12m)'
                        : 'Long-Term (1–5y)'}
                </button>
              ))}
            </div>
          </section>

          <div className="space-y-4">
            {visibleTasks.map((task) => (
              <article
                key={task.id}
                className={`glass-panel rounded-2xl p-5 flex items-start gap-4 transition-colors ${
                  task.completed ? 'border-emerald-500/40 bg-emerald-950/15' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => void onToggleTask(activeRoadmap.id, task.id)}
                  className="mt-1 text-slate-400 hover:text-cyan-300 cursor-pointer shrink-0"
                  aria-label={`Mark ${task.title} complete`}
                  aria-pressed={task.completed}
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Circle className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-medium text-cyan-300">{task.stageTitle}</span>
                    {task.horizon && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-violet-300">{task.horizon}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{task.timeframe}</span>
                    <span aria-hidden="true">·</span>
                    <span className={task.completed ? 'text-emerald-400 font-medium' : ''}>
                      {task.completed ? 'Completed' : 'In Progress'}
                    </span>
                  </div>

                  <h4
                    className={`font-display text-lg font-semibold ${
                      task.completed ? 'text-slate-400 line-through' : 'text-white'
                    }`}
                  >
                    {task.title}
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80 text-xs text-slate-300">
                    <p>
                      <strong className="text-white">Skill Objective: </strong>
                      {task.skillObjective}
                    </p>
                    <p>
                      <strong className="text-white">Practical Project: </strong>
                      {task.practicalProject}
                    </p>
                    <p>
                      <strong className="text-white">Resource: </strong>
                      {task.recommendedResource}
                    </p>
                    <p>
                      <strong className="text-white">Completion Criteria: </strong>
                      {task.completionCriteria}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Add Custom Milestone */}
          <form
            onSubmit={handleAddCustom}
            className="glass-panel rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-display text-sm font-semibold text-white">
              Add Custom Milestone to This Roadmap
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5">
                <label htmlFor="custom-title" className="sr-only">
                  Milestone title
                </label>
                <input
                  id="custom-title"
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., Deploy campus hackathon MVP"
                  className="w-full px-3.5 py-2 text-xs rounded-lg bg-slate-950/80 border border-slate-800 text-white"
                />
              </div>
              <div className="md:col-span-4">
                <label htmlFor="custom-obj" className="sr-only">
                  Skill objective
                </label>
                <input
                  id="custom-obj"
                  type="text"
                  value={customObjective}
                  onChange={(e) => setCustomObjective(e.target.value)}
                  placeholder="Skill or outcome goal (optional)"
                  className="w-full px-3.5 py-2 text-xs rounded-lg bg-slate-950/80 border border-slate-800 text-white"
                />
              </div>
              <div className="md:col-span-3 flex items-center gap-2">
                <label htmlFor="custom-horizon" className="sr-only">
                  Horizon
                </label>
                <select
                  id="custom-horizon"
                  value={customHorizon}
                  onChange={(e) =>
                    setCustomHorizon(e.target.value as RoadmapHorizon)
                  }
                  className="flex-1 px-2.5 py-2 text-xs rounded-lg bg-slate-950/80 border border-slate-800 text-white"
                >
                  <option value="0-3 months">0–3 months</option>
                  <option value="3-12 months">3–12 months</option>
                  <option value="1-5 years">1–5 years</option>
                </select>
                <button
                  type="submit"
                  disabled={addingCustom || !customTitle.trim()}
                  className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
