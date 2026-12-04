export type CareerStage =
  | 'student'
  | 'fresh_graduate'
  | 'working_professional'
  | 'career_switcher';

export type SkillCategory = 'technical' | 'analytical' | 'leadership' | 'domain';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  currentLevel: number; // 1 to 5
  targetLevel: number; // 1 to 5
  marketDemand: 'High' | 'Rising' | 'Core';
  priority: 'Critical' | 'Moderate' | 'Strength';
}

export interface CareerAssessment {
  stage: CareerStage;
  education: string;
  yearsExperience: number;
  currentRole: string;
  location: string;
  workStyle: string[];
  interests: string[];
  values: string[];
  preferredIndustries: string[];
  weeklyLearningHours: number;
  targetTimelineMonths: number;
  careerGoalStatement: string;
  completedAt: string | null;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  matchScore: number;
  salaryRange: string;
  growthOutlook: string;
  demandLevel: 'Very High' | 'High' | 'Emerging';
  whyItMatches: string;
  hiddenStrengthLeveraged: string;
  keyOpportunities: string[];
  requiredSkills: string[];
  transitionDifficulty: 'Direct Fit' | 'Moderate Pivot' | 'Stretch Transition';
}

export interface AIProfileAnalysis {
  summary: string;
  archetype: string;
  topStrengths: string[];
  blindSpots: string[];
  marketPositioning: string;
  generatedAt: string;
}

export type RoadmapHorizon = 'short_term' | 'medium_term' | 'long_term';

export interface RoadmapMilestone {
  id: string;
  horizon: RoadmapHorizon;
  timeframeLabel: string;
  title: string;
  description: string;
  skillsTargeted: string[];
  deliverableProject: string;
  recommendedCert?: string;
  completed: boolean;
}

export type LearningStatus = 'not_started' | 'in_progress' | 'completed';

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  type: 'Course' | 'Certification' | 'Project' | 'Book';
  targetSkill: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  status: LearningStatus;
  reason: string;
}

export interface ResumeAnalysisResult {
  id: string;
  targetRole: string;
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  strengths: string[];
  improvements: {
    section: string;
    issue: string;
    suggestion: string;
  }[];
  rewrittenBullets: string[];
  analyzedAt: string;
}

export interface InterviewQuestion {
  id: string;
  category: 'Behavioral' | 'Technical' | 'Strategy';
  question: string;
  whatInterviewersLookFor: string;
  userAnswer?: string;
  score?: number;
  feedback?: string;
  improvedAnswer?: string;
}

export interface MarketIntelligenceReport {
  role: string;
  location: string;
  demandSummary: string;
  salaryInsights: string;
  emergingTrends: string[];
  topInDemandSkills: string[];
  hiringCompanies: string[];
  actionableTakeaway: string;
  sources: { title: string; uri: string }[];
  fetchedAt: string;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  headline: string;
  avatarUrl?: string;
  isDemo: boolean;
  targetRole: string;
  assessment: CareerAssessment;
  profileAnalysis: AIProfileAnalysis | null;
  recommendations: CareerRecommendation[];
  skills: SkillItem[];
  roadmap: RoadmapMilestone[];
  learningHub: LearningResource[];
  resumeAnalyses: ResumeAnalysisResult[];
  interviewQuestions: InterviewQuestion[];
  marketReport: MarketIntelligenceReport | null;
  mentorMessages: MentorMessage[];
  updatedAt: string;
}

export type WorkspaceSection =
  | 'dashboard'
  | 'discovery'
  | 'skill-gaps'
  | 'roadmap'
  | 'mentor'
  | 'intelligence'
  | 'resume-interview'
  | 'learning';
