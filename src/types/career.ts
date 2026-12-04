export type AppScreen =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'assessment'
  | 'results'
  | 'explorer'
  | 'skill-gaps'
  | 'learning-hub'
  | 'roadmap'
  | 'simulator'
  | 'intelligence'
  | 'resume-interview'
  | 'assistant'
  | 'dashboard'
  | 'profile';

export type StudyYear =
  | '1st Year'
  | '2nd Year'
  | '3rd Year'
  | 'Final Year'
  | 'Recent Graduate';

export interface AccessibilityPreferences {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  learningFormat:
    | 'All Formats'
    | 'Hands-On Projects'
    | 'Structured Documentation'
    | 'Captioned Video & Visuals';
  workplacePreference:
    | 'Flexible / Standard'
    | 'Remote & Async-Friendly'
    | 'Structured Mentorship';
}

export interface MatchingWeights {
  interest: number; // default 35
  skill: number; // default 30
  goal: number; // default 20
  education: number; // default 15
}

export interface StudentSkill {
  id: string;
  name: string;
  category: 'Technical' | 'Analytical' | 'Communication' | 'Domain';
  proficiency: number; // 1 to 5
}

export interface CareerDnaResponses {
  technicalInterest: number; // 1-5
  creativeInterest: number; // 1-5
  analyticalThinking: number; // 1-5
  communicationAbility: number; // 1-5
  leadershipPreference: number; // 1-5
  problemSolvingPreference:
    | 'Building systems & software'
    | 'Finding patterns in data & experiments'
    | 'Designing user experiences & workflows'
    | 'Coordinating teams & strategy';
  preferredEnvironment:
    | 'Fast-paced product team'
    | 'Research & experimentation lab'
    | 'Independent deep-work engineering'
    | 'Cross-functional client/business collaboration';
  learningInterests: string[];
  careerAspiration: string;
  completedAt: string | null;
}

export interface AssessmentSnapshot {
  id: string;
  completedAt: string;
  dna: CareerDnaResponses;
  topCareerTitle: string;
  topScore: number;
}

export interface CareerSkillRequirement {
  skillName: string;
  category: 'Technical' | 'Analytical' | 'Communication' | 'Domain';
  requiredLevel: number; // 1 to 5
  priority: 'Critical' | 'Important' | 'Helpful';
  resourceTitle: string;
  resourceProvider: string;
  resourceType: 'Course' | 'Project' | 'Documentation' | 'Certification';
}

export interface CareerCatalogItem {
  id: string;
  slug: string;
  title: string;
  domain: string;
  summary: string;
  idealBranches: string[];
  interestTags: string[];
  goalTags: string[];
  technicalSkills: string[];
  softSkills: string[];
  typicalResponsibilities: string[];
  projectIdeas: string[];
  opportunities: string[];
  challengesAndTradeoffs: string[];
  learningRequirements: string;
  skillRequirements: CareerSkillRequirement[];
}

export interface ScoreBreakdown {
  interestScore: number; // 0-100
  skillScore: number; // 0-100
  goalScore: number; // 0-100
  educationScore: number; // 0-100
  totalScore: number; // weighted 0-100
}

export interface CareerRecommendation {
  careerId: string;
  title: string;
  domain: string;
  breakdown: ScoreBreakdown;
  explanationSource: 'ai' | 'rule-based-fallback';
  reasonsForRecommendation: string[];
  relevantStrengths: string[];
  skillGaps: string[];
  suggestedNextSteps: string[];
  uncertaintyNote: string;
}

export type RoadmapHorizon = '0-3 months' | '3-12 months' | '1-5 years';

export interface RoadmapTask {
  id: string;
  stageTitle: string;
  timeframe: string;
  horizon?: RoadmapHorizon;
  title: string;
  skillObjective: string;
  practicalProject: string;
  recommendedResource: string;
  completionCriteria: string;
  completed: boolean;
}

export interface SavedRoadmap {
  id: string;
  careerId: string;
  careerTitle: string;
  title: string;
  createdAt: string;
  source: 'ai' | 'rule-based-fallback';
  summary: string;
  tasks: RoadmapTask[];
}

export interface CareerComparisonColumn {
  careerId: string;
  title: string;
  description: string;
  compatibilityScore: number;
  breakdown: ScoreBreakdown;
  requiredTechnicalSkills: string[];
  requiredSoftSkills: string[];
  learningRequirements: string;
  typicalResponsibilities: string[];
  relevantProjects: string[];
  potentialOpportunities: string[];
  challengesAndTradeoffs: string[];
}

export interface CareerComparisonReport {
  id: string;
  careerIds: [string, string, string];
  columns: CareerComparisonColumn[];
  aiDifferenceSummary: string;
  decisionLens: string[];
  source: 'ai' | 'rule-based-fallback';
  disclaimer: string;
  generatedAt: string;
}

export interface ResumeAnalysisResult {
  id: string;
  targetCareerId: string;
  targetCareerTitle: string;
  keywordMatchScore: number; // deterministic 0-100 overlap
  matchedKeywords: string[];
  missingKeywords: string[];
  strengths: string[];
  improvements: string[];
  bulletRewrites: string[];
  atsNotes: string;
  source: 'ai' | 'rule-based-fallback';
  analyzedAt: string;
}

export interface InterviewQuestionFeedback {
  id: string;
  careerId: string;
  careerTitle: string;
  mode: 'Technical' | 'Behavioral' | 'Project Walkthrough';
  question: string;
  studentAnswer: string;
  clarityScore: number; // 1-10
  depthScore: number; // 1-10
  feedback: string;
  suggestedFraming: string;
  followUpQuestion: string;
  source: 'ai' | 'rule-based-fallback';
  createdAt: string;
}

export interface CareerIntelligenceBrief {
  id: string;
  careerId: string;
  careerTitle: string;
  summary: string;
  emergingTrends: string[];
  inDemandSkills: string[];
  entryPathsForStudents: string[];
  sources: { title: string; uri: string }[];
  source: 'ai-grounded' | 'rule-based-fallback';
  disclaimer: string;
  generatedAt: string;
}

export type LearningStatus = 'not_started' | 'in_progress' | 'completed';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  followUpQuestions?: string[];
  source?: 'ai' | 'rule-based-fallback';
  timestamp: string;
}

export interface AIGenerationLog {
  id: string;
  feature:
    | 'career_explanation'
    | 'skill_gap_insights'
    | 'roadmap_generation'
    | 'future_path_simulator'
    | 'career_assistant'
    | 'resume_analysis'
    | 'mock_interview'
    | 'market_intelligence';
  provider: 'gemini' | 'rule-based-fallback';
  status: 'success' | 'fallback';
  latencyMs: number;
  createdAt: string;
}

export interface StudentWorkspace {
  id: string;
  isDemo: boolean;
  fullName: string;
  email: string;
  college: string;
  branch: string;
  yearOfStudy: StudyYear;
  educationBackground: string;
  interests: string[];
  skills: StudentSkill[];
  careerPreferences: string[];
  longTermGoals: string;
  onboardingCompleted: boolean;
  accessibility: AccessibilityPreferences;
  weights: MatchingWeights;
  dna: CareerDnaResponses;
  assessmentHistory: AssessmentSnapshot[];
  targetCareerId: string;
  savedCareerIds: string[];
  learningProgress: Record<string, LearningStatus>;
  recommendations: CareerRecommendation[];
  activeRoadmapId: string | null;
  roadmaps: SavedRoadmap[];
  latestComparison: CareerComparisonReport | null;
  latestResumeAnalysis: ResumeAnalysisResult | null;
  interviewSessions: InterviewQuestionFeedback[];
  latestIntelligenceBrief: CareerIntelligenceBrief | null;
  messages: AssistantMessage[];
  aiLogs: AIGenerationLog[];
  updatedAt: string;
}

