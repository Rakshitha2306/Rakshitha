import { useState, type FormEvent } from 'react';
import { ExternalLink, Globe, Loader2, Search } from 'lucide-react';
import type { UserProfile } from '../types/career.ts';

interface MarketIntelligenceViewProps {
  profile: UserProfile;
  onFetchIntelligence: (role: string, location: string) => Promise<void>;
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function MarketIntelligenceView({
  profile,
  onFetchIntelligence,
}: MarketIntelligenceViewProps) {
  const [role, setRole] = useState(
    profile.marketReport?.role || profile.targetRole || 'AI Product Manager'
  );
  const [location, setLocation] = useState(
    profile.marketReport?.location || profile.assessment.location || 'United States'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!role.trim()) return;
    setError(null);
    setLoading(true);
    try {
      await onFetchIntelligence(role.trim(), location.trim() || 'United States');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch market intelligence.'
      );
    } finally {
      setLoading(false);
    }
  }

  const report = profile.marketReport;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Real-Time Career &amp; Market Intelligence
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Live search-grounded labor market demand, compensation benchmarks, hiring companies, and emerging requirements.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row items-stretch md:items-end gap-4"
      >
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Target Role or Emerging Path
          </label>
          <input
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g., AI Product Manager, MLOps Engineer, Staff UX Researcher"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <div className="md:w-64">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Region / Market
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., San Francisco, Remote US, London"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !role.trim()}
          className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Searching Live Market…</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Fetch Live Intelligence</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {!report ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <Globe className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Pull Live Industry &amp; Salary Insights
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Click Fetch Live Intelligence above to query real-time employment demand, compensation bands, and active hiring requirements with grounded web sources.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <p className="text-xs font-medium text-blue-600">
                Live Market Demand · {report.role} ({report.location})
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Hiring Climate &amp; Demand Outlook
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {report.demandSummary}
              </p>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <p className="text-xs font-medium text-emerald-700">
                Compensation Benchmarks
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Salary &amp; Total Comp Insights
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-mono tabular-nums">
                {report.salaryInsights}
              </p>
            </section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Emerging Role Trends
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {report.emergingTrends.map((trend, idx) => (
                  <li key={idx}>• {trend}</li>
                ))}
              </ul>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Most Requested Skills
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {report.topInDemandSkills.map((skill, idx) => (
                  <li key={idx}>• {skill}</li>
                ))}
              </ul>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Notable Hiring Organizations
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {report.hiringCompanies.map((co, idx) => (
                  <li key={idx}>• {co}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Strategic Positioning Takeaway
              </h3>
              <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                {report.actionableTakeaway}
              </p>
            </div>

            {report.sources.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Verified Grounding Sources (fetched {new Date(report.fetchedAt).toLocaleString()})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {report.sources
                    .filter((s) => isSafeHttpUrl(s.uri))
                    .map((src, idx) => (
                      <a
                        key={idx}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        referrerPolicy="no-referrer"
                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs text-slate-700"
                      >
                        <span className="truncate font-medium">{src.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </a>
                    ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
