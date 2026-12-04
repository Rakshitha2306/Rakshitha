import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import type { UserProfile } from '../types/career.ts';

interface ResumeInterviewViewProps {
  profile: UserProfile;
  onAnalyzeResume: (
    resumeText: string,
    jobDescription: string,
    targetRole: string
  ) => Promise<void>;
  onGenerateQuestions: (
    category: 'Behavioral' | 'Technical' | 'Strategy',
    targetRole: string
  ) => Promise<void>;
  onEvaluateAnswer: (questionId: string, answer: string) => Promise<void>;
}

const SAMPLE_RESUME = `MAYA LIN — Product Data Analyst (3 Years Experience)
Summary: Analytical specialist driving SaaS activation, onboarding experiments, and SQL telemetry modeling.

Experience:
• Product Data Analyst, CloudFlow Metrics (2023–Present)
  - Built funnel telemetry dashboards and ran 24+ A/B experiments across self-serve onboarding.
  - Partnered with Product and Engineering to refine user segmentation and churn diagnostics.
  - Automated weekly executive metric reporting using SQL, dbt, and Python.

Education: B.S. in Economics & Applied Statistics`;

export function ResumeInterviewView({
  profile,
  onAnalyzeResume,
  onGenerateQuestions,
  onEvaluateAnswer,
}: ResumeInterviewViewProps) {
  const [subTab, setSubTab] = useState<'resume' | 'interview'>('resume');

  // Resume state
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analyzingResume, setAnalyzingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  // Interview state
  const [category, setCategory] = useState<'Strategy' | 'Behavioral' | 'Technical'>('Strategy');
  const [generatingQs, setGeneratingQs] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
  const [interviewError, setInterviewError] = useState<string | null>(null);

  const latestAnalysis = profile.resumeAnalyses[0] ?? null;

  async function handleRunResume() {
    setResumeError(null);
    setAnalyzingResume(true);
    try {
      await onAnalyzeResume(resumeText, jobDescription, targetRole);
    } catch (err) {
      setResumeError(err instanceof Error ? err.message : 'Resume analysis failed.');
    } finally {
      setAnalyzingResume(false);
    }
  }

  async function handleGenQuestions() {
    setInterviewError(null);
    setGeneratingQs(true);
    try {
      await onGenerateQuestions(category, targetRole);
    } catch (err) {
      setInterviewError(
        err instanceof Error ? err.message : 'Failed to generate interview questions.'
      );
    } finally {
      setGeneratingQs(false);
    }
  }

  async function handleEvaluate(questionId: string) {
    const answer = answers[questionId] || '';
    if (!answer.trim()) return;
    setInterviewError(null);
    setEvaluatingId(questionId);
    try {
      await onEvaluateAnswer(questionId, answer);
    } catch (err) {
      setInterviewError(err instanceof Error ? err.message : 'Evaluation failed.');
    } finally {
      setEvaluatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            AI Resume &amp; Interview Assistant
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Optimize ATS compatibility against target job descriptions and practice mock interviews with rubric scoring.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('resume')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'resume'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Resume &amp; ATS Optimizer
          </button>
          <button
            type="button"
            onClick={() => setSubTab('interview')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'interview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mock Interview Simulator
          </button>
        </div>
      </div>

      {subTab === 'resume' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Submit Resume &amp; Target Role
              </h3>
              <button
                type="button"
                onClick={() => setResumeText(SAMPLE_RESUME)}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Insert Sample
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Resume Text
              </label>
              <textarea
                rows={8}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your current resume bullets, skills, and summary here..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Job Description (Optional)
              </label>
              <textarea
                rows={5}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a target job posting to evaluate exact keyword alignment..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            {resumeError && (
              <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
                {resumeError}
              </div>
            )}

            <button
              type="button"
              onClick={handleRunResume}
              disabled={analyzingResume || resumeText.trim().length < 50}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {analyzingResume ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing ATS Fit &amp; Bullets…</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze Resume &amp; Rewrite Bullets</span>
                </>
              )}
            </button>
          </section>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            {!latestAnalysis ? (
              <div className="py-16 text-center text-sm text-slate-500">
                Paste your resume on the left to generate an ATS compatibility breakdown and role-tailored bullet rewrites.
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Latest ATS Evaluation · {latestAnalysis.targetRole}
                    </p>
                    <h3 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                      ATS Compatibility &amp; Keyword Fit
                    </h3>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                      {latestAnalysis.atsScore}/100
                    </span>
                    <p className="text-xs text-slate-500">
                      {latestAnalysis.atsScore >= 80
                        ? 'Strong Match'
                        : latestAnalysis.atsScore >= 65
                          ? 'Competitive with Edits'
                          : 'Needs Keyword Tailoring'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-emerald-800 mb-1.5">Matched Keywords</p>
                    <p className="text-slate-600 leading-relaxed">
                      {latestAnalysis.matchedKeywords.join(' · ') || 'None detected'}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-amber-800 mb-1.5">Missing High-Signal Keywords</p>
                    <p className="text-slate-600 leading-relaxed">
                      {latestAnalysis.missingKeywords.join(' · ') || 'None missing'}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-900">
                    Prioritized Resume Improvements
                  </h4>
                  <div className="space-y-3">
                    {latestAnalysis.improvements.map((imp, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1"
                      >
                        <p className="font-semibold text-slate-900">{imp.section}</p>
                        <p className="text-slate-600">Issue: {imp.issue}</p>
                        <p className="text-blue-700 font-medium">Fix: {imp.suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-900">
                    Tailored High-Impact Bullet Rewrites
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {latestAnalysis.rewrittenBullets.map((b, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-lg border border-slate-200 bg-white leading-relaxed"
                      >
                        • {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['Strategy', 'Behavioral', 'Technical'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      category === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
                placeholder="Target role"
              />
            </div>

            <button
              type="button"
              onClick={handleGenQuestions}
              disabled={generatingQs}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {generatingQs ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Preparing Questions…</span>
                </>
              ) : (
                <span>Generate New {category} Set</span>
              )}
            </button>
          </div>

          {interviewError && (
            <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700">
              {interviewError}
            </div>
          )}

          {profile.interviewQuestions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Select a category above and click Generate New Set to begin a mock interview simulation.
            </div>
          ) : (
            <div className="space-y-4">
              {profile.interviewQuestions.map((q, idx) => (
                <article
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500">
                        Question 0{idx + 1} · {q.category}
                      </p>
                      <h4 className="font-display text-lg font-semibold text-slate-900 mt-1">
                        {q.question}
                      </h4>
                    </div>
                    {typeof q.score === 'number' && (
                      <span className="font-mono text-sm font-bold text-blue-700 tabular-nums shrink-0">
                        Score: {q.score}/100
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500">
                    <strong className="text-slate-700">What interviewers evaluate: </strong>
                    {q.whatInterviewersLookFor}
                  </p>

                  <div className="space-y-3">
                    <textarea
                      rows={4}
                      value={answers[q.id] ?? q.userAnswer ?? ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Draft your structured response (Situation, Task, Action, Result)..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => void handleEvaluate(q.id)}
                        disabled={
                          evaluatingId === q.id ||
                          !(answers[q.id] ?? q.userAnswer ?? '').trim()
                        }
                        className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {evaluatingId === q.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Evaluating Response…</span>
                          </>
                        ) : (
                          <span>Submit for AI Feedback</span>
                        )}
                      </button>
                    </div>
                  </div>

                  {q.feedback && (
                    <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="text-xs font-semibold text-slate-900 mb-1">
                          Coach Feedback
                        </p>
                        <p className="text-slate-700 leading-relaxed">{q.feedback}</p>
                      </div>
                      {q.improvedAnswer && (
                        <div className="p-4 rounded-lg bg-blue-50/50 border border-blue-200">
                          <p className="text-xs font-semibold text-blue-900 mb-1">
                            Elevated Model Response
                          </p>
                          <p className="text-slate-700 leading-relaxed">{q.improvedAnswer}</p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
