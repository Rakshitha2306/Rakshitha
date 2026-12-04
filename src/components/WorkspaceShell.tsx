import { useEffect, useState, type ReactNode } from 'react';
import {
  Accessibility,
  BarChart3,
  BookOpen,
  Compass,
  FileCheck2,
  GitBranch,
  Globe,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Sliders,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  AccessibilityPreferences,
  AppScreen,
  StudentWorkspace,
} from '../types/career.ts';

interface WorkspaceShellProps {
  workspace: StudentWorkspace;
  activeScreen: AppScreen;
  onSelectScreen: (screen: AppScreen) => void;
  onUpdateAccessibility: (patch: Partial<AccessibilityPreferences>) => Promise<void>;
  onSignOut: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppScreen; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Student Dashboard', icon: LayoutDashboard },
  { id: 'onboarding', label: 'Student Onboarding', icon: UserCheck },
  { id: 'assessment', label: 'Career DNA', icon: Sliders },
  { id: 'results', label: 'AI Career Results', icon: Sparkles },
  { id: 'explorer', label: 'Career Explorer', icon: Search },
  { id: 'skill-gaps', label: 'Skill Gap Analyzer', icon: BarChart3 },
  { id: 'learning-hub', label: 'Learning Hub', icon: BookOpen },
  { id: 'roadmap', label: 'Roadmap Generator', icon: Map },
  { id: 'simulator', label: 'Future Path Simulator', icon: GitBranch },
  { id: 'intelligence', label: 'Career Intelligence', icon: Globe },
  { id: 'resume-interview', label: 'Resume & Interview Lab', icon: FileCheck2 },
  { id: 'assistant', label: 'AI Career Assistant', icon: MessageSquare },
  { id: 'profile', label: 'Profile & Settings', icon: Settings },
];

export function WorkspaceShell({
  workspace,
  activeScreen,
  onSelectScreen,
  onUpdateAccessibility,
  onSignOut,
  children,
}: WorkspaceShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setA11yOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const a11y = workspace.accessibility;

  const sidebar = (
    <div className="flex flex-col h-full bg-[#090E21] border-r border-slate-800/80">
      <div className="px-5 py-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 via-cyan-500 to-violet-500 text-white flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="font-display text-base font-bold text-white truncate whitespace-nowrap">
            CareerCompass AI
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                onSelectScreen(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer text-left ${
                active
                  ? 'bg-gradient-to-r from-blue-600/90 to-cyan-600/80 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-500'}`}
                aria-hidden="true"
              />
              <span className="truncate whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800/80 space-y-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">
            {workspace.fullName}
          </p>
          <p className="text-xs text-slate-400 truncate">
            {workspace.yearOfStudy} · {workspace.branch || 'Student'}
          </p>
          {workspace.isDemo && (
            <p className="text-[11px] text-cyan-400 mt-0.5">Hackathon Demo Mode</p>
          )}
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-800 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Exit to Landing</span>
        </button>
      </div>
    </div>
  );

  const currentLabel =
    NAV_ITEMS.find((i) => i.id === activeScreen)?.label || 'Workspace';

  return (
    <div className="min-h-screen bg-[#060914] text-slate-100 flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-cyan-400 focus:text-slate-950 focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen" aria-label="Sidebar">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebar}</div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#060914]/90 backdrop-blur-md border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              className="lg:hidden p-1.5 -ml-1.5 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                CareerCompass AI
              </span>
              <span className="text-slate-700 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base font-semibold text-white truncate">
                {currentLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative">
            <button
              type="button"
              onClick={() => setA11yOpen((prev) => !prev)}
              aria-expanded={a11yOpen}
              aria-label="Accessibility display options"
              className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Accessibility className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
              <span className="hidden sm:inline">Accessibility</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectScreen('simulator')}
              className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Future Path Simulator
            </button>

            {a11yOpen && (
              <div
                role="region"
                aria-label="Accessibility controls"
                className="absolute right-0 top-12 w-72 glass-panel-elevated rounded-xl p-4 space-y-3 z-40 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-display text-xs font-semibold text-white">
                    Accessibility &amp; Display
                  </span>
                  <button
                    type="button"
                    onClick={() => setA11yOpen(false)}
                    aria-label="Close accessibility menu"
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {[
                  {
                    key: 'highContrast' as const,
                    label: 'High Contrast Mode',
                    desc: 'Crisp borders and brighter text',
                    val: a11y.highContrast,
                  },
                  {
                    key: 'largeText' as const,
                    label: 'Large Readable Text',
                    desc: '1.125x text scale & spacing',
                    val: a11y.largeText,
                  },
                  {
                    key: 'reducedMotion' as const,
                    label: 'Reduce Motion',
                    desc: 'Minimize animations & transitions',
                    val: a11y.reducedMotion,
                  },
                ].map((opt) => (
                  <div
                    key={opt.key}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-medium text-white">{opt.label}</p>
                      <p className="text-[11px] text-slate-400">{opt.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={opt.val}
                      aria-label={opt.label}
                      onClick={() =>
                        void onUpdateAccessibility({ [opt.key]: !opt.val })
                      }
                      className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold cursor-pointer border ${
                        opt.val
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}
                    >
                      {opt.val ? 'ON' : 'OFF'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
