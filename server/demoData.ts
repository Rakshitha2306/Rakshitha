import { CAREER_CATALOG } from './catalog.ts';
import {
  buildFallbackComparison,
  buildFallbackRecommendations,
  buildFallbackRoadmap,
} from './scoring.ts';
import type { StudentWorkspace } from '../src/types/career.ts';

export function createHackathonDemoWorkspace(): StudentWorkspace {
  const now = new Date().toISOString();
  const base: StudentWorkspace = {
    id: 'demo-aarav-sharma',
    isDemo: true,
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@demo.careercompass.ai',
    college: 'National Institute of Technology · Demo Campus',
    branch: 'Computer Science & Engineering',
    yearOfStudy: '1st Year',
    educationBackground: 'B.Tech Computer Science (Semester 2) · Intro to Python & Calculus',
    interests: [
      'Artificial Intelligence',
      'Problem Solving',
      'Systems Building',
      'Pattern Discovery',
    ],
    skills: [
      { id: 'sk-1', name: 'Python Programming', category: 'Technical', proficiency: 3 },
      { id: 'sk-2', name: 'Data Structures & Algorithms', category: 'Technical', proficiency: 2 },
      { id: 'sk-3', name: 'SQL & Data Modeling', category: 'Analytical', proficiency: 2 },
      { id: 'sk-4', name: 'Git & Software Architecture', category: 'Technical', proficiency: 2 },
      { id: 'sk-5', name: 'Probability & Statistics', category: 'Analytical', proficiency: 3 },
      { id: 'sk-6', name: 'Machine Learning & Model Eval', category: 'Technical', proficiency: 1 },
      { id: 'sk-7', name: 'Web APIs & Frontend UI', category: 'Technical', proficiency: 2 },
      { id: 'sk-8', name: 'Technical Communication', category: 'Communication', proficiency: 3 },
    ],
    careerPreferences: [
      'Build intelligent software products',
      'Strong summer internship readiness',
      'Hands-on builder projects',
    ],
    longTermGoals:
      'I am a 1st-year CS student deciding between AI Engineer, Software Developer, and Data Analyst. I want to pick the right learning track and build real projects before sophomore internship season.',
    onboardingCompleted: true,
    accessibility: {
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      learningFormat: 'All Formats',
      workplacePreference: 'Flexible / Standard',
    },
    weights: {
      interest: 35,
      skill: 30,
      goal: 20,
      education: 15,
    },
    dna: {
      technicalInterest: 4,
      creativeInterest: 3,
      analyticalThinking: 4,
      communicationAbility: 3,
      leadershipPreference: 3,
      problemSolvingPreference: 'Building systems & software',
      preferredEnvironment: 'Fast-paced product team',
      learningInterests: [
        'Artificial Intelligence',
        'Backend & APIs',
        'Quantitative Storytelling',
      ],
      careerAspiration:
        'Build AI-powered software applications while keeping strong software engineering fundamentals.',
      completedAt: now,
    },
    assessmentHistory: [],
    targetCareerId: 'car-ai-engineer',
    savedCareerIds: ['car-ai-engineer', 'car-swe', 'car-data-analyst'],
    learningProgress: {
      'car-ai-engineer:Python Programming': 'completed',
      'car-ai-engineer:Machine Learning & Model Eval': 'in_progress',
    },
    recommendations: [],
    activeRoadmapId: null,
    roadmaps: [],
    latestComparison: null,
    latestResumeAnalysis: null,
    interviewSessions: [],
    latestIntelligenceBrief: null,
    messages: [],
    aiLogs: [],
    updatedAt: now,
  };

  base.recommendations = buildFallbackRecommendations(base);
  base.assessmentHistory = [
    {
      id: 'dna-demo-1',
      completedAt: now,
      dna: base.dna,
      topCareerTitle: base.recommendations[0]?.title || 'AI Engineer',
      topScore: base.recommendations[0]?.breakdown.totalScore ?? 85,
    },
  ];

  const aiCareer = CAREER_CATALOG[0];
  const generatedRoadmap = buildFallbackRoadmap(base, aiCareer);
  generatedRoadmap.tasks[0].completed = true;
  generatedRoadmap.tasks[1].completed = true;

  const demoRoadmapId = 'rm-demo-ai-eng';
  base.roadmaps = [
    {
      id: demoRoadmapId,
      careerId: aiCareer.id,
      careerTitle: aiCareer.title,
      title: '1st-Year AI Engineer Multi-Horizon Plan (Sample)',
      createdAt: now,
      source: 'rule-based-fallback',
      summary: generatedRoadmap.summary,
      tasks: generatedRoadmap.tasks,
    },
  ];
  base.activeRoadmapId = demoRoadmapId;

  const comp = buildFallbackComparison(base, [
    'car-ai-engineer',
    'car-swe',
    'car-data-analyst',
  ]);
  base.latestComparison = {
    id: 'comp-demo-1',
    careerIds: ['car-ai-engineer', 'car-swe', 'car-data-analyst'],
    columns: comp.columns,
    aiDifferenceSummary: comp.aiDifferenceSummary,
    decisionLens: comp.decisionLens,
    source: 'rule-based-fallback',
    disclaimer:
      'Compatibility scores reflect transparent alignment with your current profile inputs—not salary promises or guaranteed job placements.',
    generatedAt: now,
  };

  base.messages = [
    {
      id: 'msg-demo-welcome',
      role: 'assistant',
      content:
        'Hi Aarav! Welcome to Hackathon Demo Mode. I have your 1st-year CS profile loaded—including your current curiosity across AI Engineer, Software Developer, and Data Analyst. Ask me anything about what to learn this semester, which projects stand out for internships, or how those three paths compare.',
      followUpQuestions: [
        'Which career suits my interests best right now?',
        'How can I become an AI engineer starting in 1st year?',
        'What project should I build this month?',
      ],
      source: 'rule-based-fallback',
      timestamp: now,
    },
  ];

  return base;
}

export function createFreshStudentWorkspace(
  id: string,
  fullName: string,
  email: string
): StudentWorkspace {
  const now = new Date().toISOString();
  return {
    id,
    isDemo: false,
    fullName,
    email,
    college: '',
    branch: 'Computer Science',
    yearOfStudy: '1st Year',
    educationBackground: '',
    interests: [],
    skills: [
      { id: 'sk-1', name: 'Python Programming', category: 'Technical', proficiency: 2 },
      { id: 'sk-2', name: 'Data Structures & Algorithms', category: 'Technical', proficiency: 2 },
      { id: 'sk-3', name: 'SQL & Data Modeling', category: 'Analytical', proficiency: 1 },
      { id: 'sk-4', name: 'Git & Software Architecture', category: 'Technical', proficiency: 2 },
      { id: 'sk-5', name: 'Technical Communication', category: 'Communication', proficiency: 3 },
    ],
    careerPreferences: [],
    longTermGoals: '',
    onboardingCompleted: false,
    accessibility: {
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      learningFormat: 'All Formats',
      workplacePreference: 'Flexible / Standard',
    },
    weights: {
      interest: 35,
      skill: 30,
      goal: 20,
      education: 15,
    },
    dna: {
      technicalInterest: 3,
      creativeInterest: 3,
      analyticalThinking: 3,
      communicationAbility: 3,
      leadershipPreference: 3,
      problemSolvingPreference: 'Building systems & software',
      preferredEnvironment: 'Fast-paced product team',
      learningInterests: [],
      careerAspiration: '',
      completedAt: null,
    },
    assessmentHistory: [],
    targetCareerId: 'car-swe',
    savedCareerIds: [],
    learningProgress: {},
    recommendations: [],
    activeRoadmapId: null,
    roadmaps: [],
    latestComparison: null,
    latestResumeAnalysis: null,
    interviewSessions: [],
    latestIntelligenceBrief: null,
    messages: [
      {
        id: 'msg-init',
        role: 'assistant',
        content: `Welcome, ${fullName}! Complete your Student Onboarding and Career DNA Assessment so I can tailor guidance to your branch, skills, and goals—or ask me any career question right now.`,
        followUpQuestions: [
          'How do I explore tech careers in college?',
          'Which skills matter most for first internships?',
        ],
        source: 'rule-based-fallback',
        timestamp: now,
      },
    ],
    aiLogs: [],
    updatedAt: now,
  };
}
