import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  History,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { CareerDnaResponses, StudentWorkspace } from '../types/career.ts';

interface CareerDnaAssessmentViewProps {
  workspace: StudentWorkspace;
  onSubmitAssessment: (dna: CareerDnaResponses) => Promise<void>;
}

const PROBLEM_STYLES: CareerDnaResponses['problemSolvingPreference'][] = [
  'Building systems & software',
  'Finding patterns in data & experiments',
  'Designing user experiences & workflows',
  'Coordinating teams & strategy',
];

const ENVIRONMENTS: CareerDnaResponses['preferredEnvironment'][] = [
  'Fast-paced product team',
  'Research & experimentation lab',
  'Independent deep-work engineering',
  'Cross-functional client/business collaboration',
];

const LEARNING_INTERESTS = [
  'Artificial Intelligence',
  'Backend & APIs',
  'Full-Stack Web',
  'Quantitative Storytelling',
  'User Experience & Design',
  'Cloud & Security',
  'Algorithms & Competitive Coding',
  'Product Discovery',
];

const SLIDER_QUESTIONS: {
  key:
    | 'technicalInterest'
    | 'creativeInterest'
    | 'analyticalThinking'
    | 'communicationAbility'
    | 'leadershipPreference';
  title: string;
  prompt: string;
  lowLabel: string;
  highLabel: string;
}[] = [
  {
    key: 'technicalInterest',
    title: '1. Technical & Engineering Curiosity',
    prompt: 'How energized are you by writing code, debugging systems, and building technical tools?',
    lowLabel: 'Prefer non-coding focus',
    highLabel: 'Love deep building',
  },
  {
    key: 'creativeInterest',
    title: '2. Creative & Design Expression',
    prompt: 'How much do you enjoy crafting visual interfaces, user experiences, or open-ended ideas?',
    lowLabel: 'Prefer structured rules',
    highLabel: 'Love creative design',
  },
  {
    key: 'analyticalThinking',
    title: '3. Analytical & Quantitative Thinking',
    prompt: 'How comfortable are you working with data, statistics, experiments, and logical proofs?',
    lowLabel: 'Light quantitative work',
    highLabel: 'Thrive on data & math',
  },
  {
    key: 'communicationAbility',
    title: '4. Communication & Storytelling Confidence',
    prompt: 'How confident do you feel presenting technical concepts, writing docs, and aligning peers?',
    lowLabel: 'Still building confidence',
    highLabel: 'Strong communicator',
  },
  {
    key: 'leadershipPreference',
    title: '5. Leadership & Initiative Preference',
    prompt: 'Do you naturally step up to coordinate project teams, scope roadmaps, and mentor others?',
    lowLabel: 'Prefer individual contributor',
    highLabel: 'Enjoy leading teams',
  },
];

export function CareerDnaAssessmentView({
  workspace,
  onSubmitAssessment,
}: CareerDnaAssessmentViewProps) {
  const [step, setStep] = useState<number>(1);
  const [dna, setDna] = useState<CareerDnaResponses>(workspace.dna);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDna(workspace.dna);
  }, [workspace.updatedAt]);

  const totalSteps = 3;
  const progressPct = Math.round((step / totalSteps) * 100);

  function toggleLearning(topic: string) {
    setDna((prev) => ({
      ...prev,
      learningInterests: prev.learningInterests.includes(topic)
        ? prev.learningInterests.filter((t) => t !== topic)
        : [...prev.learningInterests, topic],
    }));
  }

  async function handleFinish() {
    setError(null);
    setSubmitting(true);
    try {
      await onSubmitAssessment(dna);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to score assessment.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Career DNA Assessment · 9 Core Dimensions
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Discover Your Natural Strengths &amp; Work Style
          </h2>
        </div>
        <span className="font-mono text-xs text-slate-300 tabular-nums">
          Step {step} of {totalSteps} ({progressPct}%)
        </span>
      </div>

      {/* Assessment Progress Bar */}
      <div
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Career DNA Assessment step progress"
        className="h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden"
      >
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {step === 1 && (
        <section className="glass-panel rounded-2xl p-6 md:p-8 space-y-6">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Dimensions 1–5: Self-Rated Confidence &amp; Aptitude Sliders
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Rate each dimension from 1 to 5 based on what genuinely feels natural to you.
            </p>
          </div>

          <div className="space-y-5">
            {SLIDER_QUESTIONS.map((q) => {
              const val = dna[q.key];
              return (
                <div
                  key={q.key}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-white">{q.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{q.prompt}</p>
                    </div>
                    <span className="font-mono text-sm font-bold text-cyan-300 tabular-nums shrink-0">
                      {val}/5
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={val}
                    onChange={(e) =>
                      setDna({ ...dna, [q.key]: Number(e.target.value) })
                    }
                    className="w-full accent-cyan-400 cursor-pointer"
                    aria-label={q.title}
                  />
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{q.lowLabel}</span>
                    <span>{q.highLabel}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
            >
              <span>Next: Problem Solving &amp; Environment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="glass-panel rounded-2xl p-6 md:p-8 space-y-6">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Dimensions 6–8: Problem Solving, Environment &amp; Learning Topics
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose the settings and technical challenges where you do your best work.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-200 mb-2">
                6. Preferred Problem-Solving Mode
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROBLEM_STYLES.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() =>
                      setDna({ ...dna, problemSolvingPreference: style })
                    }
                    className={`p-3.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                      dna.problemSolvingPreference === style
                        ? 'bg-blue-600/20 border-blue-400 text-white font-medium'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-200 mb-2">
                7. Preferred Working Environment
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ENVIRONMENTS.map((env) => (
                  <button
                    key={env}
                    type="button"
                    onClick={() =>
                      setDna({ ...dna, preferredEnvironment: env })
                    }
                    className={`p-3.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                      dna.preferredEnvironment === env
                        ? 'bg-cyan-500/20 border-cyan-400 text-white font-medium'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {env}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-200 mb-2">
                8. Learning Interests (Select 2–5)
              </p>
              <div className="flex flex-wrap gap-2">
                {LEARNING_INTERESTS.map((topic) => {
                  const active = dna.learningInterests.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleLearning(topic)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-violet-500/25 border-violet-400 text-violet-100'
                          : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
            >
              <span>Next: Aspirations &amp; Summary</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="glass-panel rounded-2xl p-6 md:p-8 space-y-6">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Dimension 9: Career Aspirations &amp; Completion Summary
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Review your Career DNA snapshot before running the Hybrid Career Matching Engine.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              9. What do you hope to build, learn, or achieve in the next 1–2 years?
            </label>
            <textarea
              rows={3}
              value={dna.careerAspiration}
              onChange={(e) =>
                setDna({ ...dna, careerAspiration: e.target.value })
              }
              placeholder="e.g., Land a technical internship, figure out whether AI Engineering or Software Development fits me better..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            />
          </div>

          {/* Completion Summary Card */}
          <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Career DNA Response Summary</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              {[
                { label: 'Technical', val: dna.technicalInterest },
                { label: 'Creative', val: dna.creativeInterest },
                { label: 'Analytical', val: dna.analyticalThinking },
                { label: 'Comm.', val: dna.communicationAbility },
                { label: 'Leadership', val: dna.leadershipPreference },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-2.5 rounded-lg bg-slate-900 border border-slate-800"
                >
                  <p className="font-mono text-base font-bold text-white tabular-nums">
                    {stat.val}/5
                  </p>
                  <p className="text-[11px] text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
            <div className="text-xs text-slate-300 space-y-1">
              <p>
                <strong className="text-white">Problem Solving:</strong>{' '}
                {dna.problemSolvingPreference}
              </p>
              <p>
                <strong className="text-white">Environment:</strong>{' '}
                {dna.preferredEnvironment}
              </p>
              <p>
                <strong className="text-white">Learning Focus:</strong>{' '}
                {dna.learningInterests.join(' · ') || 'None selected'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={handleFinish}
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Calculating Weighted Matches…</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Compute Career Matches &amp; AI Insights</span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {workspace.assessmentHistory.length > 0 && (
        <section className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <History className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>Saved Assessment History ({workspace.assessmentHistory.length})</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {workspace.assessmentHistory.slice(0, 4).map((snap) => (
              <div
                key={snap.id}
                className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-white">{snap.topCareerTitle}</p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(snap.completedAt).toLocaleDateString()} · Tech {snap.dna.technicalInterest}/5 · Analytical {snap.dna.analyticalThinking}/5
                  </p>
                </div>
                <span className="font-mono text-cyan-300 font-semibold tabular-nums">
                  {snap.topScore}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
