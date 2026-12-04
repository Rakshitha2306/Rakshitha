import { useState, type FormEvent } from 'react';
import { ArrowRight, Compass, Lock, Mail, User } from 'lucide-react';
import type { UserProfile } from '../types/career.ts';
import { api, setAuthToken } from '../lib/api.ts';

interface AuthGateProps {
  onAuthenticated: (profile: UserProfile) => void;
}

export function AuthGate({ onAuthenticated }: AuthGateProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === 'register'
          ? await api.register(name, email, password)
          : await api.login(email, password);
      setAuthToken(res.token);
      onAuthenticated(res.profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo() {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await api.startDemo();
      setAuthToken(res.token);
      onAuthenticated(res.profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load demo workspace.');
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Vantage Clarity
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <span className="whitespace-nowrap">Career Discovery</span>
            <span className="whitespace-nowrap">Skill Gap Matrix</span>
            <span className="whitespace-nowrap">AI Roadmap</span>
            <span className="whitespace-nowrap">Market Intelligence</span>
          </nav>
          <button
            type="button"
            onClick={handleDemo}
            disabled={demoLoading}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {demoLoading ? 'Loading workspace…' : 'Open Demo Workspace'}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <section className="lg:col-span-7 flex flex-col justify-between bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-8 md:p-10 space-y-6">
            <p className="text-xs font-medium text-blue-600 tracking-wide">
              Personal Career Intelligence Ecosystem
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-slate-900 leading-tight max-w-2xl">
              Turn career uncertainty into an explainable, actionable roadmap.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Connect who you are and what you can do with real-time market demand. Discover your strongest career directions, quantify exact skill gaps, practice interviews, and collaborate with an always-available AI career mentor.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
              <div>
                <p className="text-sm font-semibold text-slate-900">1. Profile Discovery</p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Uncover hidden strengths and receive 5 explainable role matches.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">2. Skill Gap Mapping</p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Benchmark current capabilities against live industry expectations.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">3. Guided Execution</p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Follow 90-day to 5-year milestones with resume and interview coaching.
                </p>
              </div>
            </div>
          </div>

          <div className="relative h-64 md:h-72 border-t border-slate-200 bg-slate-100">
            <img
              src="/src/assets/images/career_clarity_hero_1796361655091.jpg"
              alt="Minimalist sunlit workspace overlooking a city skyline"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent flex items-end p-6">
              <div className="text-white">
                <p className="text-xs text-slate-200">
                  Interactive Demo Available · Sample Profile: Maya Lin
                </p>
                <p className="text-sm font-medium mt-0.5">
                  Product Data Analyst transitioning to AI Product Management
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 flex flex-col justify-center bg-white border border-slate-200 rounded-xl p-8">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {mode === 'login' ? 'Sign in to your workspace' : 'Create your career profile'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'login'
                ? 'Continue tracking your roadmap, skill gaps, and mentor sessions.'
                : 'Start your personalized career assessment in under two minutes.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>
                {loading
                  ? 'Please wait…'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Profile & Continue'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-500 mb-3">
              Want to inspect the full platform immediately with realistic data?
            </p>
            <button
              type="button"
              onClick={handleDemo}
              disabled={demoLoading}
              className="w-full py-2.5 px-4 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 text-sm font-medium hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-60"
            >
              {demoLoading ? 'Loading Demo Profile…' : 'Explore Demo Profile (Maya Lin)'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
