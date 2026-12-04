import { useEffect, useState, type FormEvent } from 'react';
import {
  Accessibility,
  Bookmark,
  Check,
  Loader2,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import type {
  AccessibilityPreferences,
  AppScreen,
  CareerCatalogItem,
  MatchingWeights,
  StudentWorkspace,
  StudyYear,
} from '../types/career.ts';

interface ProfileSettingsViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onUpdateProfile: (patch: {
    fullName: string;
    college: string;
    branch: string;
    yearOfStudy: StudyYear;
    educationBackground: string;
    longTermGoals: string;
  }) => Promise<void>;
  onUpdateWeights: (weights: MatchingWeights) => Promise<void>;
  onUpdateAccessibility: (patch: Partial<AccessibilityPreferences>) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
  onResetDemo?: () => Promise<void>;
}

const YEARS: StudyYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  'Final Year',
  'Recent Graduate',
];

export function ProfileSettingsView({
  workspace,
  catalog,
  onUpdateProfile,
  onUpdateWeights,
  onUpdateAccessibility,
  onNavigate,
  onResetDemo,
}: ProfileSettingsViewProps) {
  const [fullName, setFullName] = useState(workspace.fullName);
  const [college, setCollege] = useState(workspace.college);
  const [branch, setBranch] = useState(workspace.branch);
  const [yearOfStudy, setYearOfStudy] = useState<StudyYear>(workspace.yearOfStudy);
  const [educationBackground, setEducationBackground] = useState(
    workspace.educationBackground
  );
  const [longTermGoals, setLongTermGoals] = useState(workspace.longTermGoals);
  const [weights, setWeights] = useState<MatchingWeights>(workspace.weights);

  const [saving, setSaving] = useState(false);
  const [savingWeights, setSavingWeights] = useState(false);
  const [saved, setSaved] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(workspace.fullName);
    setCollege(workspace.college);
    setBranch(workspace.branch);
    setYearOfStudy(workspace.yearOfStudy);
    setEducationBackground(workspace.educationBackground);
    setLongTermGoals(workspace.longTermGoals);
    setWeights(workspace.weights);
  }, [workspace.updatedAt]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      await onUpdateProfile({
        fullName,
        college,
        branch,
        yearOfStudy,
        educationBackground,
        longTermGoals,
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveWeights() {
    setError(null);
    setSavingWeights(true);
    try {
      await onUpdateWeights(weights);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update weights.');
    } finally {
      setSavingWeights(false);
    }
  }

  async function handleReset() {
    if (!onResetDemo) return;
    setResetting(true);
    try {
      await onResetDemo();
      setSaved(false);
    } finally {
      setResetting(false);
    }
  }

  const savedCareers = catalog.filter((c) =>
    workspace.savedCareerIds.includes(c.id)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Account, Accessibility &amp; Engine Settings
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Profile &amp; Settings
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Update your student profile, customize accessibility &amp; learning formats, tune scoring weights, and inspect AI generation logs.
          </p>
        </div>

        {workspace.isDemo && onResetDemo && (
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={resetting}
            className="px-4 py-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-200 text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{resetting ? 'Resetting Demo…' : 'Reset Demo Data'}</span>
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {saved && (
        <div
          role="status"
          aria-live="polite"
          className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-200 flex items-center gap-2"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Settings updated and persisted.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">
          Student Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="prof-name"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label
              htmlFor="prof-college"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              College / University
            </label>
            <input
              id="prof-college"
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label
              htmlFor="prof-branch"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Branch / Major
            </label>
            <input
              id="prof-branch"
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label
              htmlFor="prof-year"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Year of Study
            </label>
            <select
              id="prof-year"
              value={yearOfStudy}
              onChange={(e) => setYearOfStudy(e.target.value as StudyYear)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="prof-edu"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Education Background
          </label>
          <input
            id="prof-edu"
            type="text"
            value={educationBackground}
            onChange={(e) => setEducationBackground(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
          />
        </div>

        <div>
          <label
            htmlFor="prof-goals"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Long-Term Career Goals
          </label>
          <textarea
            id="prof-goals"
            rows={3}
            value={longTermGoals}
            onChange={(e) => setLongTermGoals(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            <span>Save Changes</span>
          </button>
        </div>
      </form>

      {/* Accessibility & Inclusive Learning Settings */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Accessibility className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-white">
            Accessibility &amp; Learning Accommodations
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            {
              key: 'highContrast' as const,
              label: 'High Contrast Mode',
              val: workspace.accessibility.highContrast,
            },
            {
              key: 'largeText' as const,
              label: 'Large Readable Text',
              val: workspace.accessibility.largeText,
            },
            {
              key: 'reducedMotion' as const,
              label: 'Reduced Motion',
              val: workspace.accessibility.reducedMotion,
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              role="switch"
              aria-checked={item.val}
              onClick={() =>
                void onUpdateAccessibility({ [item.key]: !item.val })
              }
              className={`p-3.5 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                item.val
                  ? 'bg-cyan-500/15 border-cyan-400 text-white'
                  : 'bg-slate-950/70 border-slate-800 text-slate-300'
              }`}
            >
              <span className="font-medium">{item.label}</span>
              <span className="font-mono text-[11px] font-semibold">
                {item.val ? 'ON' : 'OFF'}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label
              htmlFor="acc-format"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Preferred Learning Format
            </label>
            <select
              id="acc-format"
              value={workspace.accessibility.learningFormat}
              onChange={(e) =>
                void onUpdateAccessibility({
                  learningFormat: e.target.value as AccessibilityPreferences['learningFormat'],
                })
              }
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            >
              <option value="All Formats">All Formats</option>
              <option value="Hands-On Projects">Hands-On Projects</option>
              <option value="Structured Documentation">
                Structured Documentation (Screen-Reader Friendly)
              </option>
              <option value="Captioned Video & Visuals">
                Captioned Video &amp; Visuals
              </option>
            </select>
          </div>
          <div>
            <label
              htmlFor="acc-workplace"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Workplace &amp; Environment Preference
            </label>
            <select
              id="acc-workplace"
              value={workspace.accessibility.workplacePreference}
              onChange={(e) =>
                void onUpdateAccessibility({
                  workplacePreference: e.target.value as AccessibilityPreferences['workplacePreference'],
                })
              }
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            >
              <option value="Flexible / Standard">Flexible / Standard</option>
              <option value="Remote & Async-Friendly">
                Remote &amp; Async-Friendly
              </option>
              <option value="Structured Mentorship">Structured Mentorship</option>
            </select>
          </div>
        </div>
      </section>

      {/* Matching Weights Configuration */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-white">
              Matching Engine Weights
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              setWeights({ interest: 35, skill: 30, goal: 20, education: 15 })
            }
            className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            Reset 35/30/20/15
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            { key: 'interest' as const, label: 'Interest' },
            { key: 'skill' as const, label: 'Skill' },
            { key: 'goal' as const, label: 'Goal Fit' },
            { key: 'education' as const, label: 'Education' },
          ].map((item) => (
            <div
              key={item.key}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
            >
              <div className="flex justify-between">
                <span className="text-slate-300">{item.label}</span>
                <span className="font-mono text-cyan-300 tabular-nums">
                  {weights[item.key]}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={70}
                step={5}
                value={weights[item.key]}
                aria-label={`${item.label} weight`}
                onChange={(e) =>
                  setWeights({ ...weights, [item.key]: Number(e.target.value) })
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            disabled={savingWeights}
            onClick={() => void handleSaveWeights()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {savingWeights && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            <span>Save &amp; Recalculate Career Matches</span>
          </button>
        </div>
      </section>

      {/* Saved Careers Snapshot */}
      <section className="glass-panel rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-violet-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">
              Saved Careers ({savedCareers.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            Browse Explorer
          </button>
        </div>
        {savedCareers.length === 0 ? (
          <p className="text-xs text-slate-400">
            No careers bookmarked yet. Save careers in Career Explorer or AI Results to compare them later.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {savedCareers.map((c) => (
              <span
                key={c.id}
                className="px-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-200"
              >
                {c.title}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="glass-panel rounded-2xl p-6 space-y-3">
        <h3 className="font-display text-base font-semibold text-white">
          AI Generation Audit Logs
        </h3>
        {workspace.aiLogs.length === 0 ? (
          <p className="text-xs text-slate-400">
            No live AI calls logged yet in this session. Trigger Career DNA scoring, Roadmap generation, Resume Review, or the Future Path Simulator to record metadata.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800">
                  <th className="py-2 pr-4">Feature</th>
                  <th className="py-2 pr-4">Provider</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4 text-right">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {workspace.aiLogs.slice(0, 10).map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-4">{log.feature}</td>
                    <td className="py-2 pr-4">{log.provider}</td>
                    <td className="py-2 pr-4">{log.status}</td>
                    <td className="py-2 pr-4 text-right font-mono tabular-nums">
                      {log.latencyMs}ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
