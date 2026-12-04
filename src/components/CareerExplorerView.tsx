import { useState } from 'react';
import { Bookmark, Check, Search, Target } from 'lucide-react';
import type {
  AppScreen,
  CareerCatalogItem,
  StudentWorkspace,
} from '../types/career.ts';

interface CareerExplorerViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onToggleSave: (careerId: string) => Promise<void>;
  onSelectTarget: (careerId: string, navigateTo?: AppScreen) => Promise<void>;
}

export function CareerExplorerView({
  workspace,
  catalog,
  onToggleSave,
  onSelectTarget,
}: CareerExplorerViewProps) {
  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(
    workspace.targetCareerId || catalog[0]?.id || ''
  );

  const domains = ['All', ...Array.from(new Set(catalog.map((c) => c.domain)))];

  const filtered = catalog.filter((c) => {
    const matchesDomain = domainFilter === 'All' || c.domain === domainFilter;
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.technicalSkills.some((s) => s.toLowerCase().includes(q));
    return matchesDomain && matchesSearch;
  });

  if (catalog.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-sm text-slate-400">
        Loading career directory…
      </div>
    );
  }

  const activeCareer =
    catalog.find((c) => c.id === selectedId) || filtered[0] || catalog[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Structured Career Directory
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Career Explorer
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Inspect daily responsibilities, required skills, starter projects, and real trade-offs before committing.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search roles or skills…"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {domains.map((dom) => (
          <button
            key={dom}
            type="button"
            onClick={() => setDomainFilter(dom)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              domainFilter === dom
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {dom}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="glass-panel rounded-xl p-6 text-sm text-slate-400">
              No careers match "{query}". Clear your search filter to see all options.
            </div>
          ) : (
            filtered.map((career) => {
              const isSelected = activeCareer?.id === career.id;
              const isSaved = workspace.savedCareerIds.includes(career.id);
              const isTarget = workspace.targetCareerId === career.id;
              return (
                <button
                  key={career.id}
                  type="button"
                  onClick={() => setSelectedId(career.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900/95 border-cyan-400'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{career.domain}</span>
                    <div className="flex items-center gap-2">
                      {isTarget && <span className="text-emerald-400 font-medium">Target</span>}
                      {isSaved && <span className="text-cyan-400 font-medium">Saved</span>}
                    </div>
                  </div>
                  <p className="font-display text-base font-semibold text-white mt-1">
                    {career.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                    {career.summary}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {activeCareer && (
          <section className="lg:col-span-7 glass-panel-elevated rounded-2xl p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <p className="text-xs font-medium text-cyan-400">
                  {activeCareer.domain} · Ideal Branches: {activeCareer.idealBranches.slice(0, 3).join(', ')}
                </p>
                <h3 className="font-display text-2xl font-bold text-white mt-1">
                  {activeCareer.title}
                </h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  {activeCareer.summary}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void onToggleSave(activeCareer.id)}
                  className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    workspace.savedCareerIds.includes(activeCareer.id)
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>
                    {workspace.savedCareerIds.includes(activeCareer.id) ? 'Saved' : 'Save'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void onSelectTarget(activeCareer.id, 'skill-gaps')}
                  className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {workspace.targetCareerId === activeCareer.id ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Target className="w-3.5 h-3.5" />
                  )}
                  <span>Set Target &amp; Check Gaps</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-2">
                <h4 className="font-semibold text-white text-sm">
                  Typical Responsibilities
                </h4>
                <ul className="space-y-1.5 text-slate-300 leading-relaxed">
                  {activeCareer.typicalResponsibilities.map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-white text-sm">
                  Starter College Projects
                </h4>
                <ul className="space-y-1.5 text-cyan-200 leading-relaxed">
                  {activeCareer.projectIdeas.map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-white text-sm">
                  Opportunities
                </h4>
                <ul className="space-y-1.5 text-emerald-300 leading-relaxed">
                  {activeCareer.opportunities.map((o, i) => (
                    <li key={i}>• {o}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-white text-sm">
                  Challenges &amp; Trade-Offs
                </h4>
                <ul className="space-y-1.5 text-amber-200 leading-relaxed">
                  {activeCareer.challengesAndTradeoffs.map((t, i) => (
                    <li key={i}>• {t}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 text-xs text-slate-300 space-y-2">
              <p>
                <strong className="text-white">Technical Skills: </strong>
                {activeCareer.technicalSkills.join(' · ')}
              </p>
              <p>
                <strong className="text-white">Soft Skills: </strong>
                {activeCareer.softSkills.join(' · ')}
              </p>
              <p>
                <strong className="text-white">Learning Foundations: </strong>
                {activeCareer.learningRequirements}
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
