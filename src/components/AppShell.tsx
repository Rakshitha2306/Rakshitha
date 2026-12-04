import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  RotateCcw,
  Target,
  X,
} from 'lucide-react';
import type { UserProfile, WorkspaceSection } from '../types/career.ts';

interface AppShellProps {
  profile: UserProfile;
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  onSignOut: () => void;
  onResetDemo?: () => void;
  resettingDemo?: boolean;
  children: ReactNode;
}

const NAV_ITEMS: {
  id: WorkspaceSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Progress Dashboard', icon: LayoutDashboard },
  { id: 'discovery', label: 'Career Discovery', icon: Target },
  { id: 'skill-gaps', label: 'Skill Gap Analyzer', icon: BarChart3 },
  { id: 'roadmap', label: 'Career Roadmap', icon: Map },
  { id: 'mentor', label: 'AI Career Mentor', icon: MessageSquare },
  { id: 'intelligence', label: 'Market Intelligence', icon: Globe },
  { id: 'resume-interview', label: 'Resume & Interview', icon: FileText },
  { id: 'learning', label: 'Learning Hub', icon: BookOpen },
];

const SECTION_TITLES: Record<WorkspaceSection, string> = {
  dashboard: 'Career Progress Dashboard',
  discovery: 'AI Career Discovery & Assessment',
  'skill-gaps': 'Intelligent Skill Gap Analyzer',
  roadmap: 'Personalized Career Roadmap',
  mentor: 'AI Career Mentor',
  intelligence: 'Real-Time Career Intelligence',
  'resume-interview': 'AI Resume & Interview Assistant',
  learning: 'Personalized Learning Hub',
};

export function AppShell({
  profile,
  activeSection,
  onSelectSection,
  onSignOut,
  onResetDemo,
  resettingDemo,
  children,
}: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            Vantage Clarity
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Workspace sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
              <span className="truncate whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-3">
        <div className="flex items-center gap-3">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {profile.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{profile.name}</p>
            <p className="text-xs text-slate-500 truncate">{profile.targetRole}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {profile.isDemo && onResetDemo && (
            <button
              type="button"
              onClick={onResetDemo}
              disabled={resettingDemo}
              className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{resettingDemo ? 'Resetting…' : 'Reset Demo'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                Workspace
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base font-semibold text-slate-900 truncate">
                {SECTION_TITLES[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
              Target: <strong className="font-semibold text-slate-800">{profile.targetRole}</strong>
            </span>
            <button
              type="button"
              onClick={() => onSelectSection('mentor')}
              className="px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ask AI Mentor
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
