import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  Loader2,
  Mic,
  Sparkles,
} from 'lucide-react';
import type { CareerCatalogItem, StudentWorkspace } from '../types/career.ts';

interface ResumeInterviewViewProps {
  workspace: StudentWorkspace;
  catalog: CareerCatalogItem[];
  onAnalyzeResume: (
    careerId: string,
    resumeText: string,
    jobDescription?: string
  ) => Promise<void>;
  onEvaluateInterview: (
    careerId: string,
    mode: 'Technical' | 'Behavioral' | 'Project Walkthrough',
    question: string,
    answer: string
  ) => Promise<void>;
}

const SAMPLE_QUESTIONS: Record<
  'Technical' | 'Behavioral' | 'Project Walkthrough',
  string[]
> = {
  Technical: [
    'How would you evaluate whether an AI or software feature actually works well before shipping it to students?',
    'Explain a time you debugged a tricky failure in Python, SQL, or JavaScript—what was your step-by-step process?',
  ],
  Behavioral: [
    'Tell me about a time you had to learn a completely unfamiliar skill quickly for a class or hackathon project.',
    'Describe a disagreement on a team project and how you reached a practical decision.',
  ],
  'Project Walkthrough': [
    'Walk me through your favorite technical project: what problem did it solve, why did you choose that stack, and what would you improve next?',
    'What was the hardest architectural trade-off in your most recent project?',
  ],
};

export function ResumeInterviewView({
  workspace,
  catalog,
  onAnalyzeResume,
  onEvaluateInterview,
}: ResumeInterviewViewProps) {
  const [tab, setTab] = useState<'resume' | 'interview'>('resume');
  const [careerId, setCareerId] = useState(
    workspace.targetCareerId || catalog[0]?.id || 'car-ai-engineer'
  );

  // Resume state
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analyzingResume, setAnalyzingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  // Interview state
  const [mode, setMode] = useState<
    'Technical' | 'Behavioral' | 'Project Walkthrough'
  >('Technical');
  const [question, setQuestion] = useState(SAMPLE_QUESTIONS.Technical[0]);
  const [answer, setAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [interviewError, setInterviewError] = useState<string | null>(null);

  if (catalog.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-sm text-slate-400">
        Loading Resume &amp; Interview Studio…
      </div>
    );
  }

  const effectiveCareerId = catalog.some((c) => c.id === careerId)
    ? careerId
    : catalog[0].id;
  const activeCareer =
    catalog.find((c) => c.id === effectiveCareerId) || catalog[0];

  function loadSampleResume() {
    setResumeText(
      `${workspace.fullName} — ${workspace.yearOfStudy} ${workspace.branch}\n` +
        `Education: ${workspace.educationBackground || 'B.Tech Computer Science'}\n` +
        `Skills: ${workspace.skills.map((s) => s.name).join(', ')}\n` +
        `Projects:\n` +
        `- Built ${activeCareer.projectIdeas[0]} using Python, REST APIs, and structured validation.\n` +
        `- Collaborated in a 3-student team during a campus hackathon to ship a prototype in 36 hours.`
    );
  }

  async function handleResumeSubmit(e: FormEvent) {
    e.preventDefault();
    setResumeError(null);
    setAnalyzingResume(true);
    try {
      await onAnalyzeResume(
        effectiveCareerId,
        resumeText,
        jobDescription.trim() || undefined
      );
    } catch (err) {
      setResumeError(
        err instanceof Error ? err.message : 'Resume analysis failed.'
      );
    } finally {
      setAnalyzingResume(false);
    }
  }

  async function handleInterviewSubmit(e: FormEvent) {
    e.preventDefault();
    setInterviewError(null);
    setEvaluating(true);
    try {
      await onEvaluateInterview(effectiveCareerId, mode, question, answer);
    } catch (err) {
      setInterviewError(
        err instanceof Error ? err.message : 'Mock interview evaluation failed.'
      );
    } finally {
      setEvaluating(false);
    }
  }

  const analysis = workspace.latestResumeAnalysis;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Internship &amp; Placement Readiness
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            AI Resume &amp; Interview Studio
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Benchmark resume keywords against target roles or job descriptions, and practice mock interviews with structured rubric feedback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="ri-career" className="sr-only">
            Target career
          </label>
          <select
            id="ri-career"
            value={effectiveCareerId}
            onChange={(e) => setCareerId(e.target.value)}
            className="px-3.5 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-white"
          >
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                Role: {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Resume and Interview Tools"
        className="inline-flex p-1 rounded-xl bg-slate-900/90 border border-slate-800 gap-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'resume'}
          onClick={() => setTab('resume')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
            tab === 'resume'
              ? 'bg-blue-600 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Resume &amp; ATS Analyzer</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'interview'}
          onClick={() => setTab('interview')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
            tab === 'interview'
              ? 'bg-blue-600 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Mock Interview Simulator</span>
        </button>
      </div>

      {tab === 'resume' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleResumeSubmit}
            className="lg:col-span-6 glass-panel rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-white">
                Paste Resume Draft
              </h3>
              <button
                type="button"
                onClick={loadSampleResume}
                className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                Load Sample Student Resume
              </button>
            </div>

            {resumeError && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-200"
              >
                {resumeError}
              </div>
            )}

            <div>
              <label
                htmlFor="resume-text"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Resume Content (Plain Text)
              </label>
              <textarea
                id="resume-text"
                rows={8}
                required
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume education, skills, projects, and experience bullets..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
              />
            </div>

            <div>
              <label
                htmlFor="jd-text"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Optional Target Job / Internship Description
              </label>
              <textarea
                id="jd-text"
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste an internship posting to check keyword overlap..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
              />
            </div>

            <button
              type="submit"
              disabled={analyzingResume}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {analyzingResume ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Resume &amp; ATS Fit…</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Analyze Resume for {activeCareer.title}</span>
                </>
              )}
            </button>
          </form>

          <section className="lg:col-span-6 glass-panel-elevated rounded-2xl p-6 space-y-5">
            {!analysis ? (
              <div className="py-12 text-center space-y-2 text-sm text-slate-400">
                <FileCheck2 className="w-8 h-8 text-cyan-400 mx-auto" aria-hidden="true" />
                <p className="text-white font-semibold">
                  No resume analysis run yet
                </p>
                <p className="text-xs max-w-sm mx-auto">
                  Paste your resume or click Load Sample Student Resume to get transparent keyword coverage and tailored bullet improvements.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <p className="text-xs text-cyan-300 font-medium">
                      {analysis.targetCareerTitle} ·{' '}
                      {analysis.source === 'ai'
                        ? 'AI + Deterministic Review'
                        : 'Rule-Based Review'}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white mt-0.5">
                      ATS Keyword Coverage &amp; Feedback
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                      {analysis.keywordMatchScore}%
                    </p>
                    <p className="text-[11px] text-slate-400">Keyword Overlap</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                    <p className="font-semibold text-emerald-300">
                      Matched Keywords ({analysis.matchedKeywords.length})
                    </p>
                    <p className="text-slate-300 leading-relaxed">
                      {analysis.matchedKeywords.join(', ') || 'None detected yet'}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                    <p className="font-semibold text-amber-300">
                      Missing Role Signals ({analysis.missingKeywords.length})
                    </p>
                    <p className="text-slate-300 leading-relaxed">
                      {analysis.missingKeywords.join(', ') || 'Strong keyword coverage'}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <p className="font-semibold text-white mb-1">Strengths</p>
                    <ul className="space-y-1 text-emerald-300">
                      {analysis.strengths.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-white mb-1">
                      Actionable Improvements
                    </p>
                    <ul className="space-y-1 text-slate-300">
                      {analysis.improvements.map((imp, i) => (
                        <li key={i}>• {imp}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-white mb-1">
                      Example Bullet Templates
                    </p>
                    <ul className="space-y-1.5 text-cyan-200">
                      {analysis.bulletRewrites.map((b, i) => (
                        <li key={i} className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-2 border-t border-slate-800">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>{analysis.atsNotes}</span>
                </p>
              </>
            )}
          </section>
        </div>
      )}

      {tab === 'interview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleInterviewSubmit}
            className="lg:col-span-6 glass-panel rounded-2xl p-6 space-y-4"
          >
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300">
                Interview Round Format
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['Technical', 'Behavioral', 'Project Walkthrough'] as const).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMode(m);
                        setQuestion(SAMPLE_QUESTIONS[m][0]);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        mode === m
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-slate-400">Quick Prompts</p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_QUESTIONS[mode].map((q, idx) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuestion(q)}
                    className="px-2.5 py-1 rounded-md border border-slate-800 bg-slate-950/70 text-[11px] text-cyan-300 hover:border-cyan-400 cursor-pointer"
                  >
                    Prompt {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {interviewError && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-200"
              >
                {interviewError}
              </div>
            )}

            <div>
              <label
                htmlFor="mock-question"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Interview Question
              </label>
              <textarea
                id="mock-question"
                rows={2}
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
              />
            </div>

            <div>
              <label
                htmlFor="mock-answer"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Your Practice Answer
              </label>
              <textarea
                id="mock-answer"
                rows={6}
                required
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type how you would answer in a live internship interview (context, technical choice, trade-off, outcome)..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
              />
            </div>

            <button
              type="submit"
              disabled={evaluating}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {evaluating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Evaluating Answer…</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  <span>Submit &amp; Get Rubric Feedback</span>
                </>
              )}
            </button>
          </form>

          <section className="lg:col-span-6 space-y-4">
            {workspace.interviewSessions.length === 0 ? (
              <div className="glass-panel-elevated rounded-2xl p-10 text-center space-y-2 text-slate-400">
                <Mic className="w-8 h-8 text-violet-400 mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-white">
                  Practice your first mock interview answer
                </p>
                <p className="text-xs max-w-sm mx-auto">
                  Get clarity and technical depth scores, suggested framing, and a realistic follow-up prompt.
                </p>
              </div>
            ) : (
              workspace.interviewSessions.slice(0, 3).map((sess) => (
                <article
                  key={sess.id}
                  className="glass-panel-elevated rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <p className="text-xs text-cyan-300 font-medium">
                        {sess.careerTitle} · {sess.mode} Round
                      </p>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        {sess.question}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono text-xs tabular-nums">
                      <span className="text-cyan-300">
                        Clarity {sess.clarityScore}/10
                      </span>
                      <span className="text-violet-300">
                        Depth {sess.depthScore}/10
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <p className="text-slate-200 leading-relaxed">
                      <strong className="text-white">Feedback: </strong>
                      {sess.feedback}
                    </p>
                    <p className="text-emerald-300 leading-relaxed">
                      <strong className="text-white">Stronger Framing: </strong>
                      {sess.suggestedFraming}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Follow-up ready</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuestion(sess.followUpQuestion);
                        setAnswer('');
                      }}
                      className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
                    >
                      Practice Follow-Up Question
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      )}
    </div>
  );
}
