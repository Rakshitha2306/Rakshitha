import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Compass, Lock, Mail, User } from 'lucide-react';
import { api, setAuthToken } from '../lib/api.ts';
import type { StudentWorkspace } from '../types/career.ts';

interface AuthScreenProps {
  onBack: () => void;
  onSuccess: (workspace: StudentWorkspace) => void;
}

export function AuthScreen({ onBack, onSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [fullName, setFullName] = useState('');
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
          ? await api.register(fullName, email, password)
          : await api.login(email, password);
      setAuthToken(res.token);
      onSuccess(res.workspace);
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
      onSuccess(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load Demo Mode.');
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060914] text-slate-100 flex flex-col justify-center items-center px-6 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Compass className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-display text-sm font-bold text-white">
              CareerCompass AI
            </span>
          </div>
        </div>

        <div className="glass-panel-elevated rounded-2xl p-8 space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {mode === 'register' ? 'Create your student profile' : 'Welcome back'}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Save your Career DNA, weighted matches, and personalized roadmaps securely.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900/90 border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="cc-name"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="cc-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Priya Nair"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="cc-email"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                College or Personal Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="cc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cc-pass"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="cc-pass"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>
                {loading
                  ? 'Please wait…'
                  : mode === 'register'
                    ? 'Create Account & Start Onboarding'
                    : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <p className="text-xs text-slate-400">
              Judge or exploring quickly? Enter the preloaded 1st-year CS demo workspace:
            </p>
            <button
              type="button"
              onClick={handleDemo}
              disabled={demoLoading}
              className="w-full py-2.5 px-4 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {demoLoading
                ? 'Loading Demo Workspace…'
                : 'Launch Hackathon Demo Mode (Aarav Sharma)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
