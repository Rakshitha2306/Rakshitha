import { GoogleGenAI, Type } from '@google/genai';
import type {
  AIProfileAnalysis,
  CareerAssessment,
  CareerRecommendation,
  InterviewQuestion,
  LearningResource,
  MarketIntelligenceReport,
  MentorMessage,
  ResumeAnalysisResult,
  RoadmapMilestone,
  SkillItem,
  UserProfile,
} from '../src/types/career.ts';

const MODEL = 'gemini-4-hydrogen';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseJsonSafe<T>(raw: string | undefined, fallbackMsg: string): T {
  if (!raw) throw new Error(fallbackMsg);
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim();
  return JSON.parse(cleaned) as T;
}

export async function runCareerDiscovery(
  name: string,
  assessment: CareerAssessment,
  existingSkillNames: string[]
): Promise<{
  profileAnalysis: AIProfileAnalysis;
  recommendations: CareerRecommendation[];
  skills: SkillItem[];
  roadmap: RoadmapMilestone[];
  learningHub: LearningResource[];
  targetRole: string;
}> {
  const ai = getClient();
  const prompt = `Analyze this individual's career assessment and synthesize an explainable, hyper-personalized career clarity plan.

User Name: ${name}
Career Stage: ${assessment.stage}
Education: ${assessment.education || 'Not specified'}
Years of Experience: ${assessment.yearsExperience}
Current Role: ${assessment.currentRole || 'None / Student'}
Location Preference: ${assessment.location}
Work Style Preferences: ${assessment.workStyle.join(', ') || 'Balanced'}
Interests: ${assessment.interests.join(', ') || 'General'}
Core Values: ${assessment.values.join(', ') || 'Growth and impact'}
Preferred Industries: ${assessment.preferredIndustries.join(', ') || 'Cross-industry'}
Weekly Learning Budget: ${assessment.weeklyLearningHours} hours/week
Target Transition Timeline: ${assessment.targetTimelineMonths} months
Goal Statement: ${assessment.careerGoalStatement || 'Seeking clarity on high-fit, high-growth roles'}
Existing Self-Reported Skills: ${existingSkillNames.join(', ') || 'None specified yet'}

Return a rich, realistic, non-generic career analysis with:
1. profileAnalysis: archetype name, 2-sentence summary, 3 topStrengths, 3 blindSpots, and marketPositioning.
2. recommendations: exactly 5 distinct, realistic career paths ranked by matchScore (0-100), with salaryRange, growthOutlook, demandLevel ('Very High' | 'High' | 'Emerging'), whyItMatches (specific to their profile), hiddenStrengthLeveraged, 2-3 keyOpportunities, 4-5 requiredSkills, and transitionDifficulty ('Direct Fit' | 'Moderate Pivot' | 'Stretch Transition').
3. skills: 6-8 core technical, analytical, leadership, and domain skills comparing their likely currentLevel (1-5) vs targetLevel (1-5) for the #1 recommended career path, with marketDemand ('High' | 'Rising' | 'Core') and priority ('Critical' | 'Moderate' | 'Strength').
4. roadmap: 6 concrete milestones (2 short_term 0-3m, 2 medium_term 3-12m, 2 long_term 1-5y) tailored to their weeklyLearningHours and targetTimelineMonths.
5. learningHub: 4 specific, real-world courses, certifications, or practical projects matched to their critical skill gaps.`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      systemInstruction:
        'You are a world-class executive career strategist and labor market analyst. Give concrete, explainable, industry-grounded guidance rather than generic advice.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          profileAnalysis: {
            type: Type.OBJECT,
            properties: {
              archetype: { type: Type.STRING },
              summary: { type: Type.STRING },
              topStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              blindSpots: { type: Type.ARRAY, items: { type: Type.STRING } },
              marketPositioning: { type: Type.STRING },
            },
            required: ['archetype', 'summary', 'topStrengths', 'blindSpots', 'marketPositioning'],
          },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                matchScore: { type: Type.INTEGER },
                salaryRange: { type: Type.STRING },
                growthOutlook: { type: Type.STRING },
                demandLevel: { type: Type.STRING },
                whyItMatches: { type: Type.STRING },
                hiddenStrengthLeveraged: { type: Type.STRING },
                keyOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                transitionDifficulty: { type: Type.STRING },
              },
              required: [
                'id',
                'title',
                'matchScore',
                'salaryRange',
                'growthOutlook',
                'demandLevel',
                'whyItMatches',
                'hiddenStrengthLeveraged',
                'keyOpportunities',
                'requiredSkills',
                'transitionDifficulty',
              ],
            },
          },
          skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                currentLevel: { type: Type.INTEGER },
                targetLevel: { type: Type.INTEGER },
                marketDemand: { type: Type.STRING },
                priority: { type: Type.STRING },
              },
              required: [
                'id',
                'name',
                'category',
                'currentLevel',
                'targetLevel',
                'marketDemand',
                'priority',
              ],
            },
          },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                horizon: { type: Type.STRING },
                timeframeLabel: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                skillsTargeted: { type: Type.ARRAY, items: { type: Type.STRING } },
                deliverableProject: { type: Type.STRING },
                recommendedCert: { type: Type.STRING },
              },
              required: [
                'id',
                'horizon',
                'timeframeLabel',
                'title',
                'description',
                'skillsTargeted',
                'deliverableProject',
              ],
            },
          },
          learningHub: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                type: { type: Type.STRING },
                targetSkill: { type: Type.STRING },
                duration: { type: Type.STRING },
                level: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: [
                'id',
                'title',
                'provider',
                'type',
                'targetSkill',
                'duration',
                'level',
                'reason',
              ],
            },
          },
        },
        required: [
          'profileAnalysis',
          'recommendations',
          'skills',
          'roadmap',
          'learningHub',
        ],
      },
    },
  });

  const parsed = parseJsonSafe<{
    profileAnalysis: Omit<AIProfileAnalysis, 'generatedAt'>;
    recommendations: CareerRecommendation[];
    skills: SkillItem[];
    roadmap: Omit<RoadmapMilestone, 'completed'>[];
    learningHub: Omit<LearningResource, 'status'>[];
  }>(response.text, 'Failed to generate career discovery analysis.');

  const now = new Date().toISOString();
  const topTarget = parsed.recommendations[0]?.title || 'Target Career Path';

  return {
    profileAnalysis: { ...parsed.profileAnalysis, generatedAt: now },
    recommendations: parsed.recommendations.slice(0, 5),
    skills: parsed.skills.map((s, idx) => ({
      ...s,
      id: s.id || `sk-${idx + 1}`,
      currentLevel: Math.min(5, Math.max(1, s.currentLevel)),
      targetLevel: Math.min(5, Math.max(1, s.targetLevel)),
      category: (['technical', 'analytical', 'leadership', 'domain'].includes(s.category)
        ? s.category
        : 'technical') as SkillItem['category'],
      marketDemand: (['High', 'Rising', 'Core'].includes(s.marketDemand)
        ? s.marketDemand
        : 'High') as SkillItem['marketDemand'],
      priority: (['Critical', 'Moderate', 'Strength'].includes(s.priority)
        ? s.priority
        : 'Moderate') as SkillItem['priority'],
    })),
    roadmap: parsed.roadmap.map((m, idx) => ({
      ...m,
      id: m.id || `rm-${idx + 1}`,
      horizon: (['short_term', 'medium_term', 'long_term'].includes(m.horizon)
        ? m.horizon
        : 'short_term') as RoadmapMilestone['horizon'],
      completed: false,
    })),
    learningHub: parsed.learningHub.map((l, idx) => ({
      ...l,
      id: l.id || `lr-${idx + 1}`,
      type: (['Course', 'Certification', 'Project', 'Book'].includes(l.type)
        ? l.type
        : 'Course') as LearningResource['type'],
      level: (['Beginner', 'Intermediate', 'Advanced'].includes(l.level)
        ? l.level
        : 'Intermediate') as LearningResource['level'],
      status: 'not_started',
    })),
    targetRole: topTarget,
  };
}

export async function analyzeSkillGapsForRole(
  profile: UserProfile,
  targetRole: string
): Promise<{
  skills: SkillItem[];
  summary: string;
  learningHub: LearningResource[];
}> {
  const ai = getClient();
  const currentSkillsDesc =
    profile.skills.length > 0
      ? profile.skills.map((s) => `${s.name} (Level ${s.currentLevel}/5)`).join(', ')
      : `${profile.assessment.currentRole || 'General'} background, ${profile.assessment.yearsExperience} yrs exp`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Perform an Intelligent Skill Gap Analysis for transitioning into "${targetRole}".
Background: ${profile.assessment.education}, ${profile.assessment.yearsExperience} yrs in ${profile.assessment.currentRole || 'entry-level'}.
Current Skills: ${currentSkillsDesc}.
Return 7 industry-required technical and soft skills comparing currentLevel (1-5) vs targetLevel (1-5), a concise 2-sentence gap summary, and 4 recommended courses/certifications/projects.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                currentLevel: { type: Type.INTEGER },
                targetLevel: { type: Type.INTEGER },
                marketDemand: { type: Type.STRING },
                priority: { type: Type.STRING },
              },
              required: [
                'id',
                'name',
                'category',
                'currentLevel',
                'targetLevel',
                'marketDemand',
                'priority',
              ],
            },
          },
          learningHub: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                type: { type: Type.STRING },
                targetSkill: { type: Type.STRING },
                duration: { type: Type.STRING },
                level: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: [
                'id',
                'title',
                'provider',
                'type',
                'targetSkill',
                'duration',
                'level',
                'reason',
              ],
            },
          },
        },
        required: ['summary', 'skills', 'learningHub'],
      },
    },
  });

  const parsed = parseJsonSafe<{
    summary: string;
    skills: SkillItem[];
    learningHub: Omit<LearningResource, 'status'>[];
  }>(response.text, 'Failed to analyze skill gaps.');

  return {
    summary: parsed.summary,
    skills: parsed.skills.map((s, i) => ({
      ...s,
      id: s.id || `gap-${i + 1}`,
      currentLevel: Math.min(5, Math.max(1, s.currentLevel)),
      targetLevel: Math.min(5, Math.max(1, s.targetLevel)),
      category: (['technical', 'analytical', 'leadership', 'domain'].includes(s.category)
        ? s.category
        : 'technical') as SkillItem['category'],
      marketDemand: (['High', 'Rising', 'Core'].includes(s.marketDemand)
        ? s.marketDemand
        : 'High') as SkillItem['marketDemand'],
      priority: (['Critical', 'Moderate', 'Strength'].includes(s.priority)
        ? s.priority
        : 'Moderate') as SkillItem['priority'],
    })),
    learningHub: parsed.learningHub.map((l, i) => ({
      ...l,
      id: l.id || `lr-gap-${i + 1}`,
      type: (['Course', 'Certification', 'Project', 'Book'].includes(l.type)
        ? l.type
        : 'Course') as LearningResource['type'],
      level: (['Beginner', 'Intermediate', 'Advanced'].includes(l.level)
        ? l.level
        : 'Intermediate') as LearningResource['level'],
      status: 'not_started',
    })),
  };
}

export async function generateRoadmapForRole(
  profile: UserProfile,
  targetRole: string
): Promise<RoadmapMilestone[]> {
  const ai = getClient();
  const gaps = profile.skills
    .filter((s) => s.targetLevel > s.currentLevel)
    .map((s) => `${s.name} (${s.currentLevel}->${s.targetLevel})`)
    .join(', ');

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Generate a personalized career roadmap for ${profile.name} targeting "${targetRole}".
Current Role: ${profile.assessment.currentRole || 'Student/Switcher'} (${profile.assessment.yearsExperience} yrs exp)
Weekly Study Hours: ${profile.assessment.weeklyLearningHours} hrs/week
Active Skill Gaps: ${gaps || 'Core role foundations'}
Create 6 high-impact milestones: 2 in short_term (0-3 months), 2 in medium_term (3-12 months), 2 in long_term (1-5 years). Include concrete deliverable projects and recommended certifications where applicable.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            horizon: { type: Type.STRING },
            timeframeLabel: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            skillsTargeted: { type: Type.ARRAY, items: { type: Type.STRING } },
            deliverableProject: { type: Type.STRING },
            recommendedCert: { type: Type.STRING },
          },
          required: [
            'id',
            'horizon',
            'timeframeLabel',
            'title',
            'description',
            'skillsTargeted',
            'deliverableProject',
          ],
        },
      },
    },
  });

  const parsed = parseJsonSafe<Omit<RoadmapMilestone, 'completed'>[]>(
    response.text,
    'Failed to generate career roadmap.'
  );
  return parsed.map((m, idx) => ({
    ...m,
    id: m.id || `rm-gen-${idx + 1}`,
    horizon: (['short_term', 'medium_term', 'long_term'].includes(m.horizon)
      ? m.horizon
      : 'short_term') as RoadmapMilestone['horizon'],
    completed: false,
  }));
}

export async function sendMentorMessage(
  profile: UserProfile,
  userMessage: string
): Promise<string> {
  const ai = getClient();
  const gaps = profile.skills
    .filter((s) => s.targetLevel > s.currentLevel)
    .map((s) => `${s.name} (${s.currentLevel}/${s.targetLevel})`)
    .join(', ');

  const completedMilestones = profile.roadmap.filter((m) => m.completed).length;
  const topMatches = profile.recommendations
    .slice(0, 3)
    .map((r) => `${r.title} (${r.matchScore}% match)`)
    .join(', ');

  const systemInstruction = `You are a dedicated 24/7 Executive AI Career Mentor for ${profile.name}.
User Context:
- Current Role: ${profile.assessment.currentRole || 'Early Career'} (${profile.assessment.yearsExperience} yrs, ${profile.assessment.education || 'N/A'})
- Target Career: ${profile.targetRole}
- Archetype: ${profile.profileAnalysis?.archetype || 'Exploring'}
- Top Matches: ${topMatches || 'Pending assessment'}
- Active Skill Gaps: ${gaps || 'None recorded'}
- Roadmap Progress: ${completedMilestones}/${profile.roadmap.length} milestones completed
- Weekly Learning Budget: ${profile.assessment.weeklyLearningHours} hrs/week

Be warm, candid, specific, and practical. Reference their actual skills, matches, and roadmap progress. Keep answers crisp and actionable (use short structured paragraphs or bullet points, never vague platitudes).`;

  const recentHistory = profile.mentorMessages.slice(-8).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const chat = ai.chats.create({
    model: MODEL,
    config: { systemInstruction },
    history: recentHistory,
  });

  const result = await chat.sendMessage({ message: userMessage });
  return result.text ?? 'I could not generate a response right now. Please try again.';
}

export async function fetchMarketIntelligence(
  role: string,
  location: string
): Promise<MarketIntelligenceReport> {
  const ai = getClient();

  // First: grounded search call to gather real-time web market intelligence
  const groundedResponse = await ai.models.generateContent({
    model: MODEL,
    contents: `Research current 2025-2026 hiring market intelligence for "${role}" in "${location}". Include: current job demand and hiring volume, realistic total compensation / salary benchmarks, emerging trends and evolving role requirements, top in-demand technical and soft skills, and notable companies actively hiring for this role.`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const groundedText = groundedResponse.text ?? '';
  const chunks =
    groundedResponse.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const sources: { title: string; uri: string }[] = [];
  for (const c of chunks) {
    if (c.web?.uri && c.web.title) {
      if (!sources.some((s) => s.uri === c.web?.uri)) {
        sources.push({ title: c.web.title, uri: c.web.uri });
      }
    }
  }

  // Second: structure the grounded findings cleanly into our dashboard schema
  const structuredResponse = await ai.models.generateContent({
    model: MODEL,
    contents: `Extract structured career intelligence from this grounded market research for "${role}" in "${location}":\n\n${groundedText}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          demandSummary: { type: Type.STRING },
          salaryInsights: { type: Type.STRING },
          emergingTrends: { type: Type.ARRAY, items: { type: Type.STRING } },
          topInDemandSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          hiringCompanies: { type: Type.ARRAY, items: { type: Type.STRING } },
          actionableTakeaway: { type: Type.STRING },
        },
        required: [
          'demandSummary',
          'salaryInsights',
          'emergingTrends',
          'topInDemandSkills',
          'hiringCompanies',
          'actionableTakeaway',
        ],
      },
    },
  });

  const parsed = parseJsonSafe<
    Omit<MarketIntelligenceReport, 'role' | 'location' | 'sources' | 'fetchedAt'>
  >(structuredResponse.text, 'Failed to structure market intelligence.');

  return {
    role,
    location,
    ...parsed,
    sources: sources.slice(0, 6),
    fetchedAt: new Date().toISOString(),
  };
}

export async function analyzeResumeAndJob(
  resumeText: string,
  jobDescription: string,
  targetRole: string
): Promise<ResumeAnalysisResult> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Analyze this resume against the target role "${targetRole}" and job description.

RESUME:
${resumeText.slice(0, 8000)}

TARGET JOB DESCRIPTION:
${jobDescription.slice(0, 6000) || `Standard senior/mid-level expectations for ${targetRole}`}

Provide an honest ATS compatibility score (0-100), matched keywords, missing high-priority keywords, key strengths, 3 specific section-by-section improvements, and 3 upgraded high-impact resume bullet rewrites tailored to this target role.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          atsScore: { type: Type.INTEGER },
          matchedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                issue: { type: Type.STRING },
                suggestion: { type: Type.STRING },
              },
              required: ['section', 'issue', 'suggestion'],
            },
          },
          rewrittenBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'atsScore',
          'matchedKeywords',
          'missingKeywords',
          'strengths',
          'improvements',
          'rewrittenBullets',
        ],
      },
    },
  });

  const parsed = parseJsonSafe<
    Omit<ResumeAnalysisResult, 'id' | 'targetRole' | 'analyzedAt'>
  >(response.text, 'Failed to analyze resume.');

  return {
    id: `res-${Date.now()}`,
    targetRole,
    atsScore: Math.min(100, Math.max(0, parsed.atsScore)),
    matchedKeywords: parsed.matchedKeywords,
    missingKeywords: parsed.missingKeywords,
    strengths: parsed.strengths,
    improvements: parsed.improvements,
    rewrittenBullets: parsed.rewrittenBullets,
    analyzedAt: new Date().toISOString(),
  };
}

export async function generateMockInterviewQuestions(
  targetRole: string,
  category: 'Behavioral' | 'Technical' | 'Strategy',
  profile: UserProfile
): Promise<InterviewQuestion[]> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Generate 3 realistic, challenging ${category} interview questions for a candidate applying to "${targetRole}".
Candidate background: ${profile.assessment.yearsExperience} years experience as ${profile.assessment.currentRole || 'student/switcher'}.
For each question, include whatInterviewersLookFor.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            category: { type: Type.STRING },
            question: { type: Type.STRING },
            whatInterviewersLookFor: { type: Type.STRING },
          },
          required: ['id', 'category', 'question', 'whatInterviewersLookFor'],
        },
      },
    },
  });

  const parsed = parseJsonSafe<InterviewQuestion[]>(
    response.text,
    'Failed to generate interview questions.'
  );
  return parsed.map((q, idx) => ({
    ...q,
    id: q.id || `iq-${Date.now()}-${idx}`,
    category,
  }));
}

export async function evaluateMockAnswer(
  targetRole: string,
  question: string,
  answer: string
): Promise<{ score: number; feedback: string; improvedAnswer: string }> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Evaluate this candidate's mock interview response for "${targetRole}".
Question: ${question}
Candidate Answer: ${answer.slice(0, 4000)}

Provide:
- score (0-100)
- feedback (2-3 constructive sentences noting strengths and specific gaps)
- improvedAnswer (a concise, executive-grade STAR or structured rewrite showing how to elevate the response)`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          feedback: { type: Type.STRING },
          improvedAnswer: { type: Type.STRING },
        },
        required: ['score', 'feedback', 'improvedAnswer'],
      },
    },
  });

  const parsed = parseJsonSafe<{
    score: number;
    feedback: string;
    improvedAnswer: string;
  }>(response.text, 'Failed to evaluate answer.');

  return {
    score: Math.min(100, Math.max(0, parsed.score)),
    feedback: parsed.feedback,
    improvedAnswer: parsed.improvedAnswer,
  };
}

export async function generateLearningRecommendations(
  profile: UserProfile,
  targetRole: string
): Promise<LearningResource[]> {
  const ai = getClient();
  const gaps = profile.skills
    .filter((s) => s.targetLevel > s.currentLevel)
    .map((s) => s.name)
    .join(', ');

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Recommend 5 high-ROI courses, certifications, books, and hands-on capstone projects for someone targeting "${targetRole}" with skill gaps in: ${gaps || 'core domain skills'}.
Weekly availability: ${profile.assessment.weeklyLearningHours} hours/week.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            provider: { type: Type.STRING },
            type: { type: Type.STRING },
            targetSkill: { type: Type.STRING },
            duration: { type: Type.STRING },
            level: { type: Type.STRING },
            reason: { type: Type.STRING },
          },
          required: [
            'id',
            'title',
            'provider',
            'type',
            'targetSkill',
            'duration',
            'level',
            'reason',
          ],
        },
      },
    },
  });

  const parsed = parseJsonSafe<Omit<LearningResource, 'status'>[]>(
    response.text,
    'Failed to generate learning recommendations.'
  );
  return parsed.map((l, idx) => ({
    ...l,
    id: l.id || `lr-ai-${Date.now()}-${idx}`,
    type: (['Course', 'Certification', 'Project', 'Book'].includes(l.type)
      ? l.type
      : 'Course') as LearningResource['type'],
    level: (['Beginner', 'Intermediate', 'Advanced'].includes(l.level)
      ? l.level
      : 'Intermediate') as LearningResource['level'],
    status: 'not_started',
  }));
}
