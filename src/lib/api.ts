import type {
  CareerAssessment,
  LearningStatus,
  UserProfile,
} from '../types/career.ts';

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(url, { ...options, headers });
  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  register: (name: string, email: string, password: string) =>
    request<{ token: string; profile: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<{ token: string; profile: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  startDemo: () =>
    request<{ token: string; profile: UserProfile }>('/api/auth/demo', {
      method: 'POST',
    }),

  resetDemo: () =>
    request<{ profile: UserProfile }>('/api/auth/demo/reset', {
      method: 'POST',
    }),

  updateWorkspace: (patch: {
    name?: string;
    headline?: string;
    targetRole?: string;
    assessment?: CareerAssessment;
    toggleMilestoneId?: string;
    updateSkill?: { id: string; currentLevel: number };
    updateLearning?: { id: string; status: LearningStatus };
  }) =>
    request<{ profile: UserProfile }>('/api/workspace', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  discoverCareer: (assessment: CareerAssessment, skillNames: string[]) =>
    request<{ profile: UserProfile }>('/api/ai/discover', {
      method: 'POST',
      body: JSON.stringify({ assessment, skillNames }),
    }),

  analyzeSkillGaps: (targetRole?: string) =>
    request<{ profile: UserProfile; summary: string }>('/api/ai/skill-gap', {
      method: 'POST',
      body: JSON.stringify({ targetRole }),
    }),

  generateRoadmap: (targetRole?: string) =>
    request<{ profile: UserProfile }>('/api/ai/roadmap', {
      method: 'POST',
      body: JSON.stringify({ targetRole }),
    }),

  sendMentorMessage: (message: string) =>
    request<{ profile: UserProfile }>('/api/ai/mentor', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  fetchMarketIntelligence: (role: string, location: string) =>
    request<{ profile: UserProfile }>('/api/ai/market-intelligence', {
      method: 'POST',
      body: JSON.stringify({ role, location }),
    }),

  analyzeResume: (
    resumeText: string,
    jobDescription: string,
    targetRole: string
  ) =>
    request<{ profile: UserProfile }>('/api/ai/resume-analyze', {
      method: 'POST',
      body: JSON.stringify({ resumeText, jobDescription, targetRole }),
    }),

  generateInterviewQuestions: (
    category: 'Behavioral' | 'Technical' | 'Strategy',
    targetRole: string
  ) =>
    request<{ profile: UserProfile }>('/api/ai/interview/questions', {
      method: 'POST',
      body: JSON.stringify({ category, targetRole }),
    }),

  evaluateInterviewAnswer: (questionId: string, answer: string) =>
    request<{ profile: UserProfile }>('/api/ai/interview/evaluate', {
      method: 'POST',
      body: JSON.stringify({ questionId, answer }),
    }),

  refreshLearningHub: () =>
    request<{ profile: UserProfile }>('/api/ai/learning-hub', {
      method: 'POST',
    }),
};
