import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import type {
  StudentSkill,
  StudentWorkspace,
  StudyYear,
} from '../types/career.ts';

interface OnboardingViewProps {
  workspace: StudentWorkspace;
  availableSkills: { name: string; category: StudentSkill['category'] }[];
  onSaveOnboarding: (payload: {
    fullName: string;
    college: string;
    branch: string;
    yearOfStudy: StudyYear;
    educationBackground: string;
    interests: string[];
    skills: StudentSkill[];
    careerPreferences: string[];
    longTermGoals: string;
    onboardingCompleted: boolean;
  }) => Promise<void>;
  onProceedToAssessment: () => void;
}

const STUDY_YEARS: StudyYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  'Final Year',
  'Recent Graduate',
];

const INTEREST_CHIPS = [
  'Artificial Intelligence',
  'Systems Building',
  'Full-Stack Web',
  'Pattern Discovery',
  'Quantitative Storytelling',
  'Creative Design',
  'Security & Defense',
  'Product Strategy',
  'Mathematical Modeling',
  'Cloud Automation',
];

const PREFERENCE_CHIPS = [
  'Build intelligent software products',
  'Strong summer internship readiness',
  'Hands-on builder projects',
  'Research & graduate school preparation',
  'Cross-functional product leadership',
  'Work-life balance & structured growth',
];

export function OnboardingView({
  workspace,
  availableSkills,
  onSaveOnboarding,
  onProceedToAssessment,
}: OnboardingViewProps) {
  const [fullName, setFullName] = useState(workspace.fullName);
  const [college, setCollege] = useState(workspace.college);
  const [branch, setBranch] = useState(workspace.branch);
  const [yearOfStudy, setYearOfStudy] = useState<StudyYear>(workspace.yearOfStudy);
  const [educationBackground, setEducationBackground] = useState(
    workspace.educationBackground
  );
  const [interests, setInterests] = useState<string[]>(workspace.interests);
  const [skills, setSkills] = useState<StudentSkill[]>(workspace.skills);
  const [careerPreferences, setCareerPreferences] = useState<string[]>(
    workspace.careerPreferences
  );
  const [longTermGoals, setLongTermGoals] = useState(workspace.longTermGoals);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(workspace.fullName);
    setCollege(workspace.college);
    setBranch(workspace.branch);
    setYearOfStudy(workspace.yearOfStudy);
    setEducationBackground(workspace.educationBackground);
    setInterests(workspace.interests);
    setSkills(workspace.skills);
    setCareerPreferences(workspace.careerPreferences);
    setLongTermGoals(workspace.longTermGoals);
  }, [
    workspace.id,
    workspace.updatedAt,
    workspace.fullName,
    workspace.college,
    workspace.branch,
    workspace.yearOfStudy,
    workspace.educationBackground,
    workspace.interests,
    workspace.skills,
    workspace.careerPreferences,
    workspace.longTermGoals,
  ]);

  function toggleTag(list: string[], setter: (v: string[]) => void, value: string) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  function setSkillProficiency(
    skillName: string,
    category: StudentSkill['category'],
    proficiency: number
  ) {
    setSkills((prev) => {
      const idx = prev.findIndex((s) => s.name === skillName);
      if (idx >= 0) {
        return prev.map((s, i) => (i === idx ? { ...s, proficiency } : s));
      }
      return [
        ...prev,
        { id: `sk-${Date.now()}-${skillName}`, name: skillName, category, proficiency },
      ];
    });
  }

  async function handleSubmit(e: FormEvent, goNext: boolean) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSaveOnboarding({
        fullName,
        college,
        branch,
        yearOfStudy,
        educationBackground,
        interests,
        skills,
        careerPreferences,
        longTermGoals,
        onboardingCompleted: true,
      });
      setSavedNotice(true);
      if (goNext) {
        onProceedToAssessment();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e, true)}
      className="space-y-6 max-w-5xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Student Onboarding · Step 1 of 2
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
            Academic Background, Interests &amp; Skills
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Powers the weighted compatibility engine and personalizes your Career DNA and roadmaps.
          </p>
        </div>
        {workspace.isDemo && (
          <span className="text-xs text-cyan-300 font-mono">
            Sample Demo Data Loaded
          </span>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-200 flex items-center gap-2"
        >
          <Check className="w-4 h-4" />
          <span>Student onboarding profile saved securely.</span>
        </div>
      )}

      <section className="glass-panel rounded-2xl p-6 space-y-5">
        <h3 className="font-display text-lg font-semibold text-white">
          01. College &amp; Academic Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="onb-fullname"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="onb-fullname"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label
              htmlFor="onb-email"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Email (Account Identifier)
            </label>
            <input
              id="onb-email"
              type="email"
              disabled
              value={workspace.email}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400"
            />
          </div>
          <div>
            <label
              htmlFor="onb-college"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              College / University
            </label>
            <input
              id="onb-college"
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g., State University / Institute of Technology"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label
              htmlFor="onb-branch"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Branch / Major
            </label>
            <input
              id="onb-branch"
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="e.g., Computer Science, Data Science, Electronics"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            />
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-1.5">
              Year of Study
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Year of Study">
              {STUDY_YEARS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  aria-pressed={yearOfStudy === yr}
                  onClick={() => setYearOfStudy(yr)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    yearOfStudy === yr
                      ? 'bg-blue-600 text-white border-blue-500'
                      : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label
              htmlFor="onb-edu-bg"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Education Background &amp; Key Coursework
            </label>
            <input
              id="onb-edu-bg"
              type="text"
              value={educationBackground}
              onChange={(e) => setEducationBackground(e.target.value)}
              placeholder="e.g., Intro to Python, Linear Algebra, Web Club"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
            />
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">
          02. Exploration Interests &amp; Career Preferences
        </h3>
        <div>
          <p className="text-xs font-medium text-slate-300 mb-2">
            Areas You Are Curious About
          </p>
          <div className="flex flex-wrap gap-2">
            {INTEREST_CHIPS.map((tag) => {
              const active = interests.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(interests, setInterests, tag)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400'
                      : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs font-medium text-slate-300 mb-2">
            Career Preferences
          </p>
          <div className="flex flex-wrap gap-2">
            {PREFERENCE_CHIPS.map((pref) => {
              const active = careerPreferences.includes(pref);
              return (
                <button
                  key={pref}
                  type="button"
                  onClick={() =>
                    toggleTag(careerPreferences, setCareerPreferences, pref)
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-violet-500/20 text-violet-200 border-violet-400'
                      : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {pref}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2">
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Long-Term Goals or Current Career Confusion
          </label>
          <textarea
            rows={3}
            value={longTermGoals}
            onChange={(e) => setLongTermGoals(e.target.value)}
            placeholder="Describe which career paths you are torn between and what kind of internships or work excite you..."
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950/80 border border-slate-800 text-white"
          />
        </div>
      </section>

      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">
            03. Current Skills &amp; Self-Assessed Proficiency (1 = Beginner, 5 = Strong)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Be honest—accurate ratings make your Skill Gap Analyzer and Career Matches far sharper.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {availableSkills.map((sk) => {
            const current =
              skills.find((s) => s.name === sk.name)?.proficiency ?? 1;
            return (
              <div
                key={sk.name}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {sk.name}
                  </p>
                  <p className="text-xs text-slate-400">{sk.category}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        setSkillProficiency(sk.name, sk.category, lvl)
                      }
                      className={`w-7 h-7 rounded-md font-mono text-xs font-medium transition-colors cursor-pointer ${
                        lvl <= current
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
        <button
          type="button"
          onClick={(e) => void handleSubmit(e, false)}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-200 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Save Profile Only
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Profile…</span>
            </>
          ) : (
            <>
              <span>Save &amp; Continue to Career DNA</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
