import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileCheck2,
  GitBranch,
  Globe,
  Layers,
  Map,
  MessageSquare,
  Sliders,
} from 'lucide-react';

interface LandingPageProps {
  onLaunchDemo: () => void;
  onGoToAuth: () => void;
  demoLoading: boolean;
}

export function LandingPage({
  onLaunchDemo,
  onGoToAuth,
  demoLoading,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#060914] text-slate-100 flex flex-col">
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-cyan-400 focus:text-slate-950 focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      {/* 3-Zone Top Bar Contract */}
      <header className="w-full border-b border-slate-800/80 bg-[#060914]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 via-cyan-500 to-violet-500 flex items-center justify-center text-white">
              <Compass className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              CareerCompass AI
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300" aria-label="Landing navigation">
            <a
              href="#how-it-works"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Scoring Engine
            </a>
            <a
              href="#simulator-preview"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Path Simulator
            </a>
            <a
              href="#modules"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Modules
            </a>
            <button
              type="button"
              onClick={onGoToAuth}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Student Login
            </button>
          </nav>

          <button
            type="button"
            onClick={onLaunchDemo}
            disabled={demoLoading}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {demoLoading ? 'Launching Demo…' : 'Launch Demo Mode'}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main id="top" className="flex-1">
        <section className="max-w-7xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-xs font-medium text-cyan-400 tracking-wide">
              CareerCompass AI · From confusion to confidence
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] max-w-2xl">
              Stop guessing your career path from buzzwords.
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Built for college students navigating internships, skills, resumes, and emerging roles. Combine transparent weighted matching with AI-guided multi-horizon roadmaps, mock interview feedback, and side-by-side future path simulation.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onLaunchDemo}
                disabled={demoLoading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>
                  {demoLoading
                    ? 'Loading Hackathon Demo…'
                    : 'Try Hackathon Demo (1st-Year CS)'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onGoToAuth}
                className="px-6 py-3 rounded-xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
              >
                Create Student Account
              </button>
            </div>

            <div className="pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-mono text-lg font-semibold text-white tabular-nums">
                  35/30/20/15
                </p>
                <p className="text-slate-400 mt-0.5">Configurable Scoring Weights</p>
              </div>
              <div>
                <p className="font-mono text-lg font-semibold text-cyan-300 tabular-nums">
                  3-Path
                </p>
                <p className="text-slate-400 mt-0.5">Future Path Simulator</p>
              </div>
              <div>
                <p className="font-mono text-lg font-semibold text-violet-300 tabular-nums">
                  WCAG AA
                </p>
                <p className="text-slate-400 mt-0.5">Accessible &amp; Explainable</p>
              </div>
            </div>
          </motion.div>

          {/* Animated Career Pathway Visualization */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-6 glass-panel-elevated rounded-2xl p-6 md:p-8 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <p className="text-xs text-cyan-400 font-medium">
                  Live Decision Topology · Demo Scenario
                </p>
                <h2 className="font-display text-lg font-bold text-white mt-0.5">
                  1st-Year CS Student Pathway Evaluation
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                3 Paths Active
              </span>
            </div>

            <div className="space-y-4">
              {[
                {
                  title: 'AI Engineer',
                  score: 86,
                  breakdown: 'Interest 90 · Skill 76 · Goal 92 · Ed 92',
                  barColor: 'from-blue-500 to-cyan-400',
                },
                {
                  title: 'Software Developer',
                  score: 82,
                  breakdown: 'Interest 84 · Skill 74 · Goal 88 · Ed 92',
                  barColor: 'from-cyan-500 to-violet-500',
                },
                {
                  title: 'Data Analyst',
                  score: 77,
                  breakdown: 'Interest 80 · Skill 70 · Goal 78 · Ed 88',
                  barColor: 'from-violet-500 to-blue-500',
                },
              ].map((path, i) => (
                <div
                  key={path.title}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">
                      0{i + 1}. {path.title}
                    </span>
                    <span className="font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                      {path.score}% Fit
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${path.score}%` }}
                      transition={{ duration: 0.7, delay: 0.2 + i * 0.12 }}
                      className={`h-full rounded-full bg-gradient-to-r ${path.barColor}`}
                    />
                  </div>
                  <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {path.breakdown}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-800 pt-4">
              Compatibility scores are computed transparently from weighted profile alignment—never fabricated by AI or presented as guaranteed job outcomes.
            </p>
          </motion.div>
        </section>

        {/* Hybrid Scoring Section */}
        <section
          id="how-it-works"
          className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-800/80"
        >
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-medium text-blue-400">
              Hybrid Matching Architecture
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
              Transparent math first. Explainable AI interpretation second.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                pct: '35%',
                label: 'Interest Compatibility',
                desc: 'Maps technical, creative, analytical, and problem-solving DNA signals.',
              },
              {
                pct: '30%',
                label: 'Skill Compatibility',
                desc: 'Benchmarks self-rated proficiencies against structured role requirements.',
              },
              {
                pct: '20%',
                label: 'Career Goal Fit',
                desc: 'Aligns long-term aspirations and preferred work environments.',
              },
              {
                pct: '15%',
                label: 'Education Alignment',
                desc: 'Accounts for college branch, coursework foundation, and study year.',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="glass-panel rounded-xl p-5 space-y-2"
              >
                <p className="font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                  {item.pct}
                </p>
                <h3 className="font-display text-base font-semibold text-white">
                  {item.label}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Core Modules */}
        <section
          id="modules"
          className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-800/80"
        >
          <div id="simulator-preview" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Sliders,
                title: 'Career DNA Assessment',
                desc: '9-dimension interactive assessment covering interests, problem-solving, communication, and retake history.',
              },
              {
                icon: GitBranch,
                title: 'Future Path Simulator',
                desc: 'Compare 3 career paths side by side across required skills, starter projects, opportunities, and trade-offs.',
              },
              {
                icon: Layers,
                title: 'Skill Gap Analyzer',
                desc: 'Visual progress bars and radar charts highlighting missing technical and soft skills with priority rankings.',
              },
              {
                icon: Map,
                title: 'Multi-Horizon Roadmaps',
                desc: '0–3 month, 3–12 month, and 1–5 year action plans with verifiable completion criteria and custom milestones.',
              },
              {
                icon: FileCheck2,
                title: 'Resume & Interview Lab',
                desc: 'Deterministic ATS keyword coverage, AI bullet rewrites, and scored mock interview practice.',
              },
              {
                icon: BookOpen,
                title: 'Personalized Learning Hub',
                desc: 'Courses, projects, and certifications tailored to your target path and accessible learning preferences.',
              },
              {
                icon: Globe,
                title: 'Career Intelligence',
                desc: 'Search-grounded emerging trends, in-demand skills, and student entry paths with verified citations.',
              },
              {
                icon: MessageSquare,
                title: 'AI Career Assistant',
                desc: 'Context-aware student mentor connected to your live profile, skill matrix, and roadmap progress.',
              },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.title}
                  className="glass-panel rounded-xl p-6 space-y-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-500/30 text-cyan-300 flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>CareerCompass AI · From confusion to confidence</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onLaunchDemo}
              className="text-cyan-400 hover:text-cyan-300 cursor-pointer flex items-center gap-1"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Enter Demo Mode</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
