import { useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Globe,
  Loader2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { CareerCatalogItem, StudentWorkspace } from '../types/career.ts';

interface CareerIntelligenceViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onFetchIntelligence: (careerId: string) => Promise<void>;
}

export function CareerIntelligenceView({
  workspace,
  catalog,
  onFetchIntelligence,
}: CareerIntelligenceViewProps) {
  const [selectedCareerId, setSelectedCareerId] = useState(
    workspace.latestIntelligenceBrief?.careerId || workspace.targetCareerId
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (catalog.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-sm text-slate-400">
        Loading career intelligence directory…
      </div>
    );
  }

  const effectiveCareerId = catalog.some((c) => c.id === selectedCareerId)
    ? selectedCareerId
    : catalog[0].id;

  const brief = workspace.latestIntelligenceBrief;

  async function handleGenerate() {
    setError(null);
    setLoading(true);
    try {
      await onFetchIntelligence(effectiveCareerId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load career intelligence brief.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Emerging Trends, Skill Demand &amp; Grounded Citations
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Real-Time Career Intelligence
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Explore emerging role patterns, high-signal skills, and student entry routes—using verified search grounding when configured.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            value={effectiveCareerId}
            onChange={(e) => setSelectedCareerId(e.target.value)}
            aria-label="Select career for market intelligence brief"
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
            onClick={() => void handleGenerate()}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Gathering Intelligence…</span>
              </>
            ) : (
              <>
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Generate Intelligence Brief</span>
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

      {!brief ? (
        <section className="glass-panel-elevated rounded-2xl p-8 text-center space-y-3">
          <TrendingUp className="w-8 h-8 text-cyan-400 mx-auto" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-white">
            Generate an Intelligence Brief for any career track
          </h3>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            Select a role above and click Generate Intelligence Brief to inspect emerging trends, in-demand skills, and student entry strategies.
          </p>
        </section>
      ) : (
        <section className="glass-panel-elevated rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <p className="text-xs text-cyan-300 font-medium">
                {brief.careerTitle} ·{' '}
                {brief.source === 'ai-grounded'
                  ? 'Google Search Grounded Brief'
                  : 'Structured Catalog Brief (Offline Fallback)'}
              </p>
              <h3 className="font-display text-xl font-bold text-white mt-0.5">
                Current Trajectory &amp; Student Positioning
              </h3>
            </div>
            <span className="font-mono text-xs text-slate-400">
              {new Date(brief.generatedAt).toLocaleDateString()}
            </span>
          </div>

          <p className="text-sm text-slate-200 leading-relaxed">{brief.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
              <p className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                <span>Emerging Trends</span>
              </p>
              <ul className="space-y-1.5 text-slate-300 leading-relaxed">
                {brief.emergingTrends.map((t, i) => (
                  <li key={i}>• {t}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
              <p className="font-semibold text-white">In-Demand Skills</p>
              <ul className="space-y-1.5 text-cyan-200 leading-relaxed">
                {brief.inDemandSkills.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
              <p className="font-semibold text-white">Student Entry Routes</p>
              <ul className="space-y-1.5 text-emerald-300 leading-relaxed">
                {brief.entryPathsForStudents.map((e, i) => (
                  <li key={i}>• {e}</li>
                ))}
              </ul>
            </div>
          </div>

          {brief.sources.length > 0 && (
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <p className="text-xs font-semibold text-white">
                Verified Grounding Sources
              </p>
              <div className="flex flex-wrap gap-2">
                {brief.sources.map((src) => (
                  <a
                    key={src.uri}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs text-cyan-300 inline-flex items-center gap-1.5"
                  >
                    <span className="truncate max-w-[220px]">{src.title}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <span>{brief.disclaimer}</span>
          </p>
        </section>
      )}

      {/* Structured Role Requirements Matrix */}
      <section className="glass-panel rounded-2xl p-6 space-y-3">
        <h3 className="font-display text-base font-semibold text-white">
          Structured Role Skill &amp; Domain Matrix
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800">
                <th className="py-2.5 pr-4">Career Path</th>
                <th className="py-2.5 pr-4">Domain</th>
                <th className="py-2.5 pr-4">Core Technical Stack</th>
                <th className="py-2.5 pr-4">Ideal Academic Branches</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              {catalog.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-4 font-semibold text-white whitespace-nowrap">
                    {c.title}
                  </td>
                  <td className="py-2.5 pr-4 text-cyan-300 whitespace-nowrap">
                    {c.domain}
                  </td>
                  <td className="py-2.5 pr-4">{c.technicalSkills.join(', ')}</td>
                  <td className="py-2.5 pr-4 text-slate-400">
                    {c.idealBranches.slice(0, 3).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
