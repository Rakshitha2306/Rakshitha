import type {
  AccessibilityPreferences,
  CareerCatalogItem,
  CareerDnaResponses,
  LearningStatus,
  MatchingWeights,
  RoadmapHorizon,
  StudentSkill,
  StudentWorkspace,
  StudyYear,
} from '../types/career.ts';

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getCatalog: () =>
    request<{
      careers: CareerCatalogItem[];
      skills: { name: string; category: StudentSkill['category'] }[];
      aiConfigured: boolean;
    }>('/api/catalog'),

  register: (fullName: string, email: string, password: string) =>
    request<{ token: string; workspace: StudentWorkspace }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    }),

  login: (email: string, password: string) =>
    request<{ token: string; workspace: StudentWorkspace }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  startDemo: () =>
    request<{ token: string; workspace: StudentWorkspace }>('/api/auth/demo', {
      method: 'POST',
    }),

  resetDemo: () =>
    request<{ workspace: StudentWorkspace }>('/api/auth/demo/reset', {
      method: 'POST',
    }),

  updateWorkspace: (patch: {
    fullName?: string;
    college?: string;
    branch?: string;
    yearOfStudy?: StudyYear;
    educationBackground?: string;
    interests?: string[];
    skills?: StudentSkill[];
    careerPreferences?: string[];
    longTermGoals?: string;
    onboardingCompleted?: boolean;
    accessibility?: Partial<AccessibilityPreferences>;
    targetCareerId?: string;
    toggleSaveCareerId?: string;
    weights?: MatchingWeights;
    updateSkillProficiency?: { name: string; proficiency: number };
    setLearningProgress?: { key: string; status: LearningStatus };
    toggleTask?: { roadmapId: string; taskId: string };
    addCustomTask?: {
      roadmapId: string;
      title: string;
      horizon: RoadmapHorizon;
      skillObjective: string;
    };
    selectRoadmapId?: string;
  }) =>
    request<{ workspace: StudentWorkspace }>('/api/workspace', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  submitAssessment: (dna: CareerDnaResponses, weights?: MatchingWeights) =>
    request<{ workspace: StudentWorkspace }>('/api/ai/assessment', {
      method: 'POST',
      body: JSON.stringify({ dna, weights }),
    }),

  recalculateMatches: (weights: MatchingWeights) =>
    request<{ workspace: StudentWorkspace }>('/api/ai/recalculate', {
      method: 'POST',
      body: JSON.stringify({ weights }),
    }),

  generateRoadmap: (careerId: string) =>
    request<{ workspace: StudentWorkspace }>('/api/ai/roadmap', {
      method: 'POST',
      body: JSON.stringify({ careerId }),
    }),

  simulatePaths: (careerIds: [string, string, string]) =>
    request<{ workspace: StudentWorkspace }>('/api/ai/simulate', {
      method: 'POST',
      body: JSON.stringify({ careerIds }),
    }),

  askAssistant: (message: string) =>
    request<{ workspace: StudentWorkspace }>('/api/ai/assistant', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  analyzeResume: (careerId: string, resumeText: string, jobDescription?: string) =>
    request<{ workspace: StudentWorkspace }>('/api/ai/resume-review', {
      method: 'POST',
      body: JSON.stringify({ careerId, resumeText, jobDescription }),
    }),

  evaluateInterview: (
    careerId: string,
    mode: 'Technical' | 'Behavioral' | 'Project Walkthrough',
    question: string,
    answer: string
  ) =>
    request<{ workspace: StudentWorkspace }>('/api/ai/interview', {
      method: 'POST',
      body: JSON.stringify({ careerId, mode, question, answer }),
    }),

  fetchIntelligence: (careerId: string) =>
    request<{ workspace: StudentWorkspace }>('/api/ai/intelligence', {
      method: 'POST',
      body: JSON.stringify({ careerId }),
    }),
};
