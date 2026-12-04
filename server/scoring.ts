import { CAREER_CATALOG } from './catalog.ts';
import type {
  CareerCatalogItem,
  CareerComparisonColumn,
  CareerDnaResponses,
  CareerRecommendation,
  MatchingWeights,
  RoadmapTask,
  ScoreBreakdown,
  StudentWorkspace,
} from '../src/types/career.ts';

export function normalizeWeights(weights: MatchingWeights): MatchingWeights {
  const i = Math.max(0, Number(weights.interest) || 0);
  const s = Math.max(0, Number(weights.skill) || 0);
  const g = Math.max(0, Number(weights.goal) || 0);
  const e = Math.max(0, Number(weights.education) || 0);
  const total = i + s + g + e;
  if (total <= 0) {
    return { interest: 35, skill: 30, goal: 20, education: 15 };
  }
  const interest = Math.round((i / total) * 100);
  const skill = Math.round((s / total) * 100);
  const goal = Math.round((g / total) * 100);
  const education = 100 - (interest + skill + goal);
  return { interest, skill, goal, education };
}

function clampScore(value: number): number {
  return Math.round(Math.min(98, Math.max(25, value)));
}

function computeInterestScore(
  workspace: Pick<StudentWorkspace, 'interests' | 'dna'>,
  career: CareerCatalogItem
): number {
  const studentInterests = new Set(
    [...workspace.interests, ...workspace.dna.learningInterests].map((x) =>
      x.toLowerCase()
    )
  );
  let tagMatches = 0;
  for (const tag of career.interestTags) {
    const lower = tag.toLowerCase();
    for (const si of studentInterests) {
      if (si.includes(lower) || lower.includes(si) || overlapWords(si, lower) > 0) {
        tagMatches += 1;
        break;
      }
    }
  }
  const tagRatio = career.interestTags.length
    ? tagMatches / career.interestTags.length
    : 0.5;

  // Factor DNA dimension alignment
  const dna = workspace.dna;
  let dnaAlignment = 70;
  if (career.id === 'car-ai-engineer' || career.id === 'car-ml-research') {
    dnaAlignment =
      ((dna.technicalInterest + dna.analyticalThinking) / 10) * 100;
  } else if (career.id === 'car-swe' || career.id === 'car-cloud-devops') {
    dnaAlignment =
      ((dna.technicalInterest + (dna.problemSolvingPreference.includes('systems') ? 5 : 3.5)) /
        10) *
      100;
  } else if (career.id === 'car-data-analyst') {
    dnaAlignment =
      ((dna.analyticalThinking + dna.communicationAbility) / 10) * 100;
  } else if (career.id === 'car-ux-engineer') {
    dnaAlignment =
      ((dna.creativeInterest + dna.technicalInterest) / 10) * 100;
  } else if (career.id === 'car-product-manager') {
    dnaAlignment =
      ((dna.communicationAbility + dna.leadershipPreference) / 10) * 100;
  }

  return clampScore(tagRatio * 55 + dnaAlignment * 0.45);
}

function computeSkillScore(
  workspace: Pick<StudentWorkspace, 'skills'>,
  career: CareerCatalogItem
): number {
  if (career.skillRequirements.length === 0) return 60;
  const studentSkillMap = new Map(
    workspace.skills.map((s) => [s.name.toLowerCase(), s.proficiency])
  );

  let weightedEarned = 0;
  let weightedMax = 0;

  for (const req of career.skillRequirements) {
    const weight =
      req.priority === 'Critical' ? 3 : req.priority === 'Important' ? 2 : 1;
    weightedMax += weight;
    const current = studentSkillMap.get(req.skillName.toLowerCase()) ?? 1;
    const ratio = Math.min(1, current / Math.max(1, req.requiredLevel));
    weightedEarned += ratio * weight;
  }

  return clampScore((weightedEarned / Math.max(1, weightedMax)) * 100);
}

function computeGoalScore(
  workspace: Pick<StudentWorkspace, 'careerPreferences' | 'longTermGoals' | 'dna'>,
  career: CareerCatalogItem
): number {
  const goalCorpus = `${workspace.longTermGoals} ${workspace.dna.careerAspiration} ${workspace.careerPreferences.join(' ')} ${workspace.dna.problemSolvingPreference} ${workspace.dna.preferredEnvironment}`.toLowerCase();

  let matches = 0;
  for (const tag of career.goalTags) {
    if (overlapWords(goalCorpus, tag.toLowerCase()) > 0) {
      matches += 1;
    }
  }
  const base = (matches / Math.max(1, career.goalTags.length)) * 60 + 40;
  return clampScore(base);
}

function computeEducationScore(
  workspace: Pick<StudentWorkspace, 'branch' | 'yearOfStudy' | 'educationBackground'>,
  career: CareerCatalogItem
): number {
  const branchText = `${workspace.branch} ${workspace.educationBackground}`.toLowerCase();
  let branchMatch = 62;
  for (const b of career.idealBranches) {
    if (branchText.includes(b.toLowerCase()) || overlapWords(branchText, b.toLowerCase()) > 0) {
      branchMatch = 92;
      break;
    }
  }
  const yearBonus =
    workspace.yearOfStudy === '1st Year'
      ? 0
      : workspace.yearOfStudy === '2nd Year'
        ? 3
        : 6;
  return clampScore(branchMatch + yearBonus);
}

function overlapWords(a: string, b: string): number {
  const stop = new Set(['and', 'the', 'for', 'with', 'into', 'from', 'of', 'to', 'in']);
  const wordsA = new Set(
    a
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !stop.has(w))
  );
  const wordsB = b
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !stop.has(w));
  let hits = 0;
  for (const w of wordsB) {
    if (wordsA.has(w)) hits += 1;
  }
  return hits;
}

export function computeCareerCompatibility(
  workspace: Pick<
    StudentWorkspace,
    | 'interests'
    | 'skills'
    | 'careerPreferences'
    | 'longTermGoals'
    | 'branch'
    | 'yearOfStudy'
    | 'educationBackground'
    | 'dna'
    | 'weights'
  >
): { career: CareerCatalogItem; breakdown: ScoreBreakdown }[] {
  const w = normalizeWeights(workspace.weights);

  const scored = CAREER_CATALOG.map((career) => {
    const interestScore = computeInterestScore(workspace, career);
    const skillScore = computeSkillScore(workspace, career);
    const goalScore = computeGoalScore(workspace, career);
    const educationScore = computeEducationScore(workspace, career);

    const totalScore = Math.round(
      (interestScore * w.interest +
        skillScore * w.skill +
        goalScore * w.goal +
        educationScore * w.education) /
        100
    );

    return {
      career,
      breakdown: {
        interestScore,
        skillScore,
        goalScore,
        educationScore,
        totalScore,
      },
    };
  });

  scored.sort((a, b) => b.breakdown.totalScore - a.breakdown.totalScore);
  return scored;
}

export function buildFallbackRecommendations(
  workspace: StudentWorkspace
): CareerRecommendation[] {
  const top5 = computeCareerCompatibility(workspace).slice(0, 5);
  const skillMap = new Map(
    workspace.skills.map((s) => [s.name.toLowerCase(), s.proficiency])
  );

  return top5.map(({ career, breakdown }) => {
    const strengths = career.skillRequirements
      .filter((r) => (skillMap.get(r.skillName.toLowerCase()) ?? 1) >= r.requiredLevel - 1)
      .map((r) => `${r.skillName} (current foundation aligns with ${r.priority.toLowerCase()} demand)`)
      .slice(0, 3);

    const gaps = career.skillRequirements
      .filter((r) => (skillMap.get(r.skillName.toLowerCase()) ?? 1) < r.requiredLevel)
      .map(
        (r) =>
          `${r.skillName}: level ${skillMap.get(r.skillName.toLowerCase()) ?? 1}/5 vs target ${r.requiredLevel}/5`
      )
      .slice(0, 3);

    return {
      careerId: career.id,
      title: career.title,
      domain: career.domain,
      breakdown,
      explanationSource: 'rule-based-fallback',
      reasonsForRecommendation: [
        `Weighted alignment score of ${breakdown.totalScore}% driven by ${breakdown.interestScore}% interest fit and ${breakdown.educationScore}% academic branch match (${workspace.branch || 'your major'}).`,
        career.summary,
      ],
      relevantStrengths:
        strengths.length > 0
          ? strengths
          : [`Curiosity in ${workspace.interests.slice(0, 2).join(' & ') || 'problem solving'}`],
      skillGaps:
        gaps.length > 0
          ? gaps
          : ['Build one end-to-end portfolio project demonstrating production habits'],
      suggestedNextSteps: [
        `Build project: ${career.projectIdeas[0]}`,
        `Focus first on ${career.skillRequirements[0]?.skillName || 'core foundations'}`,
      ],
      uncertaintyNote:
        'Compatibility scores reflect transparent alignment with your current inputs—not a probability of hiring or guaranteed success.',
    };
  });
}

export function buildFallbackRoadmap(
  workspace: StudentWorkspace,
  career: CareerCatalogItem
): { summary: string; tasks: RoadmapTask[] } {
  const reqs = career.skillRequirements;
  const topSkill = reqs[0]?.skillName || 'Core Programming';
  const secondSkill = reqs[1]?.skillName || 'Applied Problem Solving';
  const thirdSkill = reqs[2]?.skillName || 'Technical Communication';

  const tasks: RoadmapTask[] = [
    {
      id: `task-${Date.now()}-1`,
      stageTitle: 'Short-Term · Core Foundations',
      timeframe: 'Weeks 1–4',
      horizon: '0-3 months',
      title: `Strengthen ${topSkill} fundamentals`,
      skillObjective: `Reach level ${reqs[0]?.requiredLevel ?? 4}/5 in ${topSkill}`,
      practicalProject: `Complete 10 structured exercises and build a mini CLI/script utilizing ${topSkill}`,
      recommendedResource: `${reqs[0]?.resourceTitle || topSkill} (${reqs[0]?.resourceProvider || 'Self-study'})`,
      completionCriteria: 'Code pushed to GitHub with clean README and reproducible setup steps.',
      completed: false,
    },
    {
      id: `task-${Date.now()}-2`,
      stageTitle: 'Short-Term · Core Foundations',
      timeframe: 'Months 2–3',
      horizon: '0-3 months',
      title: `Build fluency in ${secondSkill}`,
      skillObjective: `Close foundational gap in ${secondSkill}`,
      practicalProject: career.projectIdeas[0] || `Build a scoped ${career.title} starter prototype`,
      recommendedResource: `${reqs[1]?.resourceTitle || secondSkill} (${reqs[1]?.resourceProvider || 'Online Lab'})`,
      completionCriteria: 'Working prototype tested against at least 5 realistic edge cases.',
      completed: false,
    },
    {
      id: `task-${Date.now()}-3`,
      stageTitle: 'Medium-Term · Applied Portfolio Proof',
      timeframe: 'Months 4–6',
      horizon: '3-12 months',
      title: `Ship Flagship Portfolio Project: ${career.projectIdeas[0]}`,
      skillObjective: `Integrate ${topSkill} and ${secondSkill} in an end-to-end project`,
      practicalProject: career.projectIdeas[0],
      recommendedResource: reqs[2]?.resourceTitle || 'GitHub Open Source Templates',
      completionCriteria: 'Deployed live demo + architecture write-up explaining design trade-offs.',
      completed: false,
    },
    {
      id: `task-${Date.now()}-4`,
      stageTitle: 'Medium-Term · Communication & Internship Prep',
      timeframe: 'Months 7–9',
      horizon: '3-12 months',
      title: `Practice ${thirdSkill} & Peer Code Review`,
      skillObjective: `Demonstrate ${thirdSkill} in team or open-source context`,
      practicalProject: `Present your ${career.title} project to a student club or write a technical walkthrough`,
      recommendedResource: `${reqs[2]?.resourceTitle || 'Technical Communication Guide'}`,
      completionCriteria: 'Published technical blog post or recorded 3-minute walkthrough demo.',
      completed: false,
    },
    {
      id: `task-${Date.now()}-5`,
      stageTitle: 'Medium-Term · Internship Readiness',
      timeframe: 'Months 10–12',
      horizon: '3-12 months',
      title: `Prepare ${career.title} Internship Portfolio & Mock Interviews`,
      skillObjective: `Articulate project trade-offs and solve core ${career.domain} scenarios`,
      practicalProject: career.projectIdeas[1] || `Secondary capstone demonstrating ${career.domain} depth`,
      recommendedResource: 'CareerCompass AI Resume & Interview Studio',
      completionCriteria: 'Two polished portfolio projects + tailored 1-page resume reviewed by peers.',
      completed: false,
    },
    {
      id: `task-${Date.now()}-6`,
      stageTitle: 'Long-Term · Specialization & Career Growth',
      timeframe: 'Years 1–5',
      horizon: '1-5 years',
      title: `Transition into Advanced ${career.title} Specialization`,
      skillObjective: `Deepen architectural ownership, mentoring, and domain mastery in ${career.domain}`,
      practicalProject: `Lead a multi-semester capstone, research publication, or open-source module in ${career.domain}`,
      recommendedResource: career.opportunities[0] || 'Capstone & Senior Specialization Track',
      completionCriteria: 'Sustained internship/co-op experience or public technical leadership artifact.',
      completed: false,
    },
  ];

  return {
    summary: `Structured short-, medium-, and long-term plan tailored for a ${workspace.yearOfStudy} ${workspace.branch || 'student'} exploring ${career.title}, prioritizing your critical skill gaps first.`,
    tasks,
  };
}

export function buildFallbackComparison(
  workspace: StudentWorkspace,
  careerIds: [string, string, string]
): {
  columns: CareerComparisonColumn[];
  aiDifferenceSummary: string;
  decisionLens: string[];
} {
  const allScored = computeCareerCompatibility(workspace);
  const columns: CareerComparisonColumn[] = careerIds.map((id) => {
    const found =
      allScored.find((s) => s.career.id === id) || allScored[0];
    const { career, breakdown } = found;
    return {
      careerId: career.id,
      title: career.title,
      description: career.summary,
      compatibilityScore: breakdown.totalScore,
      breakdown,
      requiredTechnicalSkills: career.technicalSkills,
      requiredSoftSkills: career.softSkills,
      learningRequirements: career.learningRequirements,
      typicalResponsibilities: career.typicalResponsibilities,
      relevantProjects: career.projectIdeas,
      potentialOpportunities: career.opportunities,
      challengesAndTradeoffs: career.challengesAndTradeoffs,
    };
  });

  const sorted = [...columns].sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  return {
    columns,
    aiDifferenceSummary: `Based on your current Career DNA and weighted scoring (${workspace.weights.interest}/${workspace.weights.skill}/${workspace.weights.goal}/${workspace.weights.education}), ${sorted[0].title} (${sorted[0].compatibilityScore}%) edges ahead of ${sorted[1].title} (${sorted[1].compatibilityScore}%) and ${sorted[2].title} (${sorted[2].compatibilityScore}%). The core trade-off comes down to daily work emphasis: ${columns[0].title} focuses on ${columns[0].typicalResponsibilities[0].toLowerCase()}, whereas ${columns[1].title} centers on ${columns[1].typicalResponsibilities[0].toLowerCase()} and ${columns[2].title} emphasizes ${columns[2].typicalResponsibilities[0].toLowerCase()}.`,
    decisionLens: [
      `Choose ${columns[0].title} if you enjoy ${columns[0].requiredTechnicalSkills.slice(0, 2).join(' and ')} most.`,
      `Choose ${columns[1].title} if you prefer ${columns[1].requiredTechnicalSkills.slice(0, 2).join(' and ')} and broader internship pathways.`,
      `Choose ${columns[2].title} if you are energized by ${columns[2].requiredTechnicalSkills.slice(0, 2).join(' and ')}.`,
    ],
  };
}

export function buildFallbackAssistantReply(
  workspace: StudentWorkspace,
  question: string
): { content: string; followUpQuestions: string[] } {
  const topMatch = workspace.recommendations[0];
  const target =
    CAREER_CATALOG.find((c) => c.id === workspace.targetCareerId) ||
    CAREER_CATALOG[0];
  const activeRoadmap = workspace.roadmaps.find(
    (r) => r.id === workspace.activeRoadmapId
  );
  const nextTask = activeRoadmap?.tasks.find((t) => !t.completed);
  const qLower = question.toLowerCase();

  let content = '';
  if (qLower.includes('project')) {
    content = `For ${target.title} as a ${workspace.yearOfStudy} ${workspace.branch} student, focus on a scoped project you can finish in 2–3 weeks: "${target.projectIdeas[0]}". It directly demonstrates ${target.technicalSkills.slice(0, 2).join(' and ')} without needing prior industry experience.`;
  } else if (qLower.includes('internship')) {
    content = `To prepare for ${target.title} internships from ${workspace.yearOfStudy}, prioritize three concrete deliverables: (1) build one deployed project (${target.projectIdeas[0]}), (2) close your highest-priority gap in ${target.skillRequirements[0]?.skillName}, and (3) practice explaining trade-offs clearly in our Resume & Interview Studio. Note: CareerCompass AI does not claim real-time job board guarantees—check your campus career portal for active openings.`;
  } else if (qLower.includes('next') || qLower.includes('learn') || qLower.includes('skill')) {
    content = nextTask
      ? `Your next highest-leverage step on your ${target.title} roadmap is "${nextTask.title}" (${nextTask.timeframe}). Completing "${nextTask.practicalProject}" will build ${nextTask.skillObjective}.`
      : `Based on your skill matrix for ${target.title}, start with ${target.skillRequirements[0]?.skillName} using ${target.skillRequirements[0]?.resourceTitle}.`;
  } else {
    content = `Looking at your profile (${workspace.yearOfStudy} ${workspace.branch}, interests in ${workspace.interests.slice(0, 3).join(', ')}), your highest weighted match right now is ${topMatch?.title || target.title} (${topMatch?.breakdown.totalScore ?? 84}% compatibility). Use the Future Path Simulator to compare daily responsibilities and trade-offs across your top three options before locking in your semester projects.`;
  }

  return {
    content,
    followUpQuestions: [
      `Which project should I build first for ${target.title}?`,
      'What skills should I prioritize before internship season?',
      'How do AI Engineer and Software Developer compare for a 1st-year student?',
    ],
  };
}

export function buildFallbackResumeAnalysis(
  career: CareerCatalogItem,
  resumeText: string,
  jobDescription?: string
) {
  const haystack = resumeText.toLowerCase();
  const baseKeywords = Array.from(
    new Set([
      ...career.technicalSkills,
      ...career.skillRequirements.map((r) => r.skillName),
      ...career.softSkills,
    ])
  );
  const jdTokens = (jobDescription || '')
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .filter((w) => w.length >= 4 && !['with', 'that', 'this', 'from', 'have', 'will', 'work', 'team', 'experience'].includes(w));

  const candidateTerms = Array.from(
    new Set([
      ...baseKeywords.flatMap((k) =>
        k
          .split(/[&,/]/)
          .map((part) => part.trim())
          .filter((p) => p.length > 2)
      ),
      ...jdTokens.slice(0, 10),
    ])
  ).slice(0, 14);

  const matchedKeywords = candidateTerms.filter((kw) =>
    haystack.includes(kw.toLowerCase())
  );
  const missingKeywords = candidateTerms
    .filter((kw) => !haystack.includes(kw.toLowerCase()))
    .slice(0, 8);

  const keywordMatchScore = candidateTerms.length
    ? Math.round((matchedKeywords.length / candidateTerms.length) * 100)
    : 50;

  const hasMetrics = /\d+%|\d+\+|\d+x|\b\d{2,}\b/.test(resumeText);
  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;

  return {
    keywordMatchScore,
    matchedKeywords: matchedKeywords.slice(0, 10),
    missingKeywords,
    strengths: [
      matchedKeywords.length > 0
        ? `Includes relevant ${career.title} signals: ${matchedKeywords.slice(0, 4).join(', ')}.`
        : 'Resume structure is ready to be tailored with concrete project keywords.',
      hasMetrics
        ? 'Contains measurable numbers/metrics that help recruiters gauge scope.'
        : 'Concise length makes it straightforward to add measurable project outcomes.',
    ],
    improvements: [
      missingKeywords.length > 0
        ? `Weave missing ${career.title} keywords into real project bullets (never stuff keywords without proof): ${missingKeywords.slice(0, 4).join(', ')}.`
        : 'Continue sharpening project impact verbs and test coverage details.',
      !hasMetrics
        ? 'Add concrete scope metrics (e.g., latency reduced, dataset size, test cases passed, active users).'
        : 'Lead each bullet with an action verb + technical stack + verified result.',
      wordCount < 120
        ? 'Expand your Projects section with 2–3 bullets describing architecture choices and trade-offs.'
        : 'Keep formatting clean, single-column, and ATS-parseable without complex tables.',
    ],
    bulletRewrites: [
      `Built ${career.projectIdeas[0]} using ${career.technicalSkills[0] || 'core tools'}, implementing automated validation across edge cases.`,
      `Collaborated on ${career.domain} coursework and documented reproducible setup steps, improving peer onboarding clarity.`,
    ],
    atsNotes:
      'ATS compatibility score measures transparent keyword coverage against the selected role and job description—use standard section headings (Education, Skills, Projects, Experience) and plain text bullets.',
  };
}

export function buildFallbackInterviewFeedback(
  career: CareerCatalogItem,
  mode: 'Technical' | 'Behavioral' | 'Project Walkthrough',
  question: string,
  answer: string
) {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const mentionsOutcome = /result|metric|built|improved|tested|learned|trade-off|because|reduced|latency|accuracy/i.test(
    answer
  );
  const clarityScore = Math.min(10, Math.max(4, Math.round(words / 18) + 4));
  const depthScore = Math.min(10, Math.max(4, (mentionsOutcome ? 7 : 5) + (words > 45 ? 2 : 0)));

  return {
    clarityScore,
    depthScore,
    feedback:
      words < 25
        ? `Your answer is brief (${words} words). Expand using Situation → Action → Technical Trade-off → Result so interviewers see how you think in ${career.title} scenarios.`
        : `Solid foundation (${words} words). ${mentionsOutcome ? 'You highlighted reasoning/outcomes well.' : 'Add one specific technical trade-off or measurable outcome to make your answer stand out.'}`,
    suggestedFraming: `For "${mode}" questions in ${career.title}, structure your response in 3 crisp beats: (1) Context & goal of "${career.projectIdeas[0]}", (2) Why you chose ${career.technicalSkills[0]} over alternatives, and (3) What edge case or metric proved it worked.`,
    followUpQuestion: `What would break first in your ${career.title} approach if traffic or data volume grew 10x, and how would you verify it?`,
  };
}

export function buildFallbackIntelligenceBrief(career: CareerCatalogItem) {
  return {
    summary: `${career.title} (${career.domain}) continues to evolve around modular tooling, cross-functional communication, and verifiable project portfolios. Students entering this field benefit most from pairing durable fundamentals with practical applied builds rather than chasing hype alone.`,
    emergingTrends: [
      `Growing adoption of AI-assisted workflows alongside stronger emphasis on verification and testing in ${career.domain}.`,
      `Shift toward end-to-end ownership where ${career.title} practitioners understand both technical craft and user/business impact.`,
      `Open-source contributions, reproducible GitHub demos, and clear technical writing carry rising weight in internship screening.`,
    ],
    inDemandSkills: [
      ...career.technicalSkills.slice(0, 4),
      ...career.softSkills.slice(0, 2),
    ],
    entryPathsForStudents: [
      `Build and document "${career.projectIdeas[0]}" during the current semester.`,
      `Target ${career.skillRequirements[0]?.resourceTitle || 'structured foundational coursework'} before summer internship applications.`,
      career.opportunities[0] || 'Participate in campus engineering clubs, hackathons, or research labs.',
    ],
  };
}

export function computeCareerClarityScore(workspace: StudentWorkspace): {
  score: number;
  factors: { label: string; points: number; max: number }[];
} {
  const onboardingPts = workspace.onboardingCompleted ? 20 : 5;
  const dnaPts = workspace.dna.completedAt ? 25 : 0;

  const targetCareer =
    CAREER_CATALOG.find((c) => c.id === workspace.targetCareerId) || CAREER_CATALOG[0];
  const skillMap = new Map(
    workspace.skills.map((s) => [s.name.toLowerCase(), s.proficiency])
  );
  const reqs = targetCareer.skillRequirements;
  const readyCount = reqs.filter(
    (r) => (skillMap.get(r.skillName.toLowerCase()) ?? 1) >= r.requiredLevel
  ).length;
  const skillPts = reqs.length ? Math.round((readyCount / reqs.length) * 20) : 10;

  const activeRoadmap =
    workspace.roadmaps.find((r) => r.id === workspace.activeRoadmapId) ||
    workspace.roadmaps[0];
  const doneTasks = activeRoadmap?.tasks.filter((t) => t.completed).length ?? 0;
  const totalTasks = activeRoadmap?.tasks.length ?? 0;
  const roadmapPts =
    totalTasks > 0
      ? Math.round((doneTasks / totalTasks) * 20)
      : workspace.roadmaps.length > 0
        ? 8
        : 0;

  const explorationPts =
    (workspace.latestComparison ? 8 : 0) +
    (workspace.savedCareerIds.length > 0 ? 4 : 0) +
    (workspace.latestResumeAnalysis ? 3 : 0);

  const score = Math.min(
    100,
    onboardingPts + dnaPts + skillPts + roadmapPts + explorationPts
  );

  return {
    score,
    factors: [
      { label: 'Profile & Onboarding', points: onboardingPts, max: 20 },
      { label: 'Career DNA Completed', points: dnaPts, max: 25 },
      { label: 'Target Skill Readiness', points: skillPts, max: 20 },
      { label: 'Roadmap Execution', points: roadmapPts, max: 20 },
      { label: 'Path & Resume Exploration', points: explorationPts, max: 15 },
    ],
  };
}

