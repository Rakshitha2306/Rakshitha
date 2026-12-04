import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { CAREER_CATALOG } from './catalog.ts';
import {
  buildFallbackAssistantReply,
  buildFallbackComparison,
  buildFallbackIntelligenceBrief,
  buildFallbackInterviewFeedback,
  buildFallbackRecommendations,
  buildFallbackResumeAnalysis,
  buildFallbackRoadmap,
  computeCareerCompatibility,
} from './scoring.ts';
import type {
  AIGenerationLog,
  CareerComparisonReport,
  CareerIntelligenceBrief,
  CareerRecommendation,
  InterviewQuestionFeedback,
  ResumeAnalysisResult,
  RoadmapTask,
  SavedRoadmap,
  StudentWorkspace,
} from '../src/types/career.ts';

const MODEL = 'gemini-4-hydrogen';

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 1,
  timeoutMs = 22_000
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await Promise.race([
        fn(),
        new Promise<T>((_, reject) =>
          setTimeout(
            () => reject(new Error(`AI request timed out after ${timeoutMs}ms`)),
            timeoutMs
          )
        ),
      ]);
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        const delayMs = 350 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}

function parseJsonStrict<T>(raw: string | undefined): T {
  if (!raw) throw new Error('Empty AI response.');
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim();
  return JSON.parse(cleaned) as T;
}

export async function explainTopRecommendations(
  workspace: StudentWorkspace
): Promise<{
  recommendations: CareerRecommendation[];
  log: AIGenerationLog;
}> {
  const start = Date.now();
  const top5 = computeCareerCompatibility(workspace).slice(0, 5);
  const ai = getClient();

  if (!ai) {
    return {
      recommendations: buildFallbackRecommendations(workspace),
      log: {
        id: `log-${Date.now()}`,
        feature: 'career_explanation',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    const summaryPayload = top5.map(({ career, breakdown }) => ({
      careerId: career.id,
      title: career.title,
      domain: career.domain,
      computedCompatibilityScore: breakdown.totalScore,
      subScores: {
        interest: breakdown.interestScore,
        skill: breakdown.skillScore,
        goal: breakdown.goalScore,
        education: breakdown.educationScore,
      },
      requiredSkills: career.skillRequirements.map((r) => `${r.skillName} (${r.requiredLevel}/5)`),
    }));

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL,
        contents: `Interpret this college student's profile and explain why each of these 5 pre-scored careers matches or stretches their profile.
CRITICAL RULES:
- Do NOT invent or alter compatibility numbers; refer to the provided computedCompatibilityScore values honestly.
- Do NOT promise salaries, job placements, or guaranteed success.

Student Context (non-PII):
- Branch & Year: ${workspace.branch || 'Undecided'}, ${workspace.yearOfStudy}
- Education: ${workspace.educationBackground || 'Undergraduate'}
- Interests: ${workspace.interests.join(', ') || 'General'}
- Skills: ${workspace.skills.map((s) => `${s.name} (${s.proficiency}/5)`).join(', ')}
- DNA Ratings: Tech ${workspace.dna.technicalInterest}/5, Creative ${workspace.dna.creativeInterest}/5, Analytical ${workspace.dna.analyticalThinking}/5, Comm ${workspace.dna.communicationAbility}/5, Leadership ${workspace.dna.leadershipPreference}/5
- Problem Solving Style: ${workspace.dna.problemSolvingPreference}
- Long-term Aspiration: ${workspace.longTermGoals || workspace.dna.careerAspiration || 'Exploring paths'}

Pre-Scored Top 5 Careers:
${JSON.stringify(summaryPayload, null, 2)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are an honest, encouraging college career advisor. Return valid JSON explaining each of the 5 careerIds provided.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                careerId: { type: Type.STRING },
                reasonsForRecommendation: { type: Type.ARRAY, items: { type: Type.STRING } },
                relevantStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                skillGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
                suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'careerId',
                'reasonsForRecommendation',
                'relevantStrengths',
                'skillGaps',
                'suggestedNextSteps',
              ],
            },
          },
        },
      })
    );

    const parsed = parseJsonStrict<
      {
        careerId: string;
        reasonsForRecommendation: string[];
        relevantStrengths: string[];
        skillGaps: string[];
        suggestedNextSteps: string[];
      }[]
    >(response.text);

    const byId = new Map(parsed.map((item) => [item.careerId, item]));
    const fallbackRecs = buildFallbackRecommendations(workspace);

    const merged: CareerRecommendation[] = top5.map(({ career, breakdown }, idx) => {
      const aiItem = byId.get(career.id);
      const fb = fallbackRecs[idx];
      return {
        careerId: career.id,
        title: career.title,
        domain: career.domain,
        breakdown,
        explanationSource: aiItem ? 'ai' : 'rule-based-fallback',
        reasonsForRecommendation: aiItem?.reasonsForRecommendation?.length
          ? aiItem.reasonsForRecommendation.slice(0, 3)
          : fb.reasonsForRecommendation,
        relevantStrengths: aiItem?.relevantStrengths?.length
          ? aiItem.relevantStrengths.slice(0, 3)
          : fb.relevantStrengths,
        skillGaps: aiItem?.skillGaps?.length
          ? aiItem.skillGaps.slice(0, 3)
          : fb.skillGaps,
        suggestedNextSteps: aiItem?.suggestedNextSteps?.length
          ? aiItem.suggestedNextSteps.slice(0, 3)
          : fb.suggestedNextSteps,
        uncertaintyNote:
          'Compatibility scores are calculated deterministically from your profile inputs and configured weights—never as a guarantee of career outcomes.',
      };
    });

    return {
      recommendations: merged,
      log: {
        id: `log-${Date.now()}`,
        feature: 'career_explanation',
        provider: 'gemini',
        status: 'success',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    console.warn('[AI Fallback - Career Explanation]', err);
    return {
      recommendations: buildFallbackRecommendations(workspace),
      log: {
        id: `log-${Date.now()}`,
        feature: 'career_explanation',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }
}

export async function generatePersonalizedRoadmap(
  workspace: StudentWorkspace,
  careerId: string
): Promise<{ roadmap: SavedRoadmap; log: AIGenerationLog }> {
  const start = Date.now();
  const career =
    CAREER_CATALOG.find((c) => c.id === careerId) || CAREER_CATALOG[0];
  const ai = getClient();

  const buildFallbackResult = () => {
    const fb = buildFallbackRoadmap(workspace, career);
    const roadmap: SavedRoadmap = {
      id: `rm-${Date.now()}`,
      careerId: career.id,
      careerTitle: career.title,
      title: `${career.title} Plan (${workspace.yearOfStudy})`,
      createdAt: new Date().toISOString(),
      source: 'rule-based-fallback',
      summary: fb.summary,
      tasks: fb.tasks,
    };
    return {
      roadmap,
      log: {
        id: `log-${Date.now()}`,
        feature: 'roadmap_generation' as const,
        provider: 'rule-based-fallback' as const,
        status: 'fallback' as const,
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  };

  if (!ai) {
    return buildFallbackResult();
  }

  try {
    const skillContext = career.skillRequirements
      .map((req) => {
        const current =
          workspace.skills.find(
            (s) => s.name.toLowerCase() === req.skillName.toLowerCase()
          )?.proficiency ?? 1;
        return `${req.skillName}: current ${current}/5 vs target ${req.requiredLevel}/5 (${req.priority})`;
      })
      .join('; ');

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL,
        contents: `Generate a personalized, practical 6-task learning roadmap for a ${workspace.yearOfStudy} ${workspace.branch || 'college'} student aiming for "${career.title}".
Skill Gaps: ${skillContext}
Long-term Goal: ${workspace.longTermGoals || workspace.dna.careerAspiration || 'Internship & strong portfolio'}
Learning & Accessibility Preference: ${workspace.accessibility?.learningFormat || 'All Formats'} (${workspace.accessibility?.workplacePreference || 'Flexible / Standard'})

Organize into 3 horizons:
- 2 tasks in horizon "0-3 months" (Short-Term Foundations)
- 3 tasks in horizon "3-12 months" (Medium-Term Applied Projects & Internship Readiness)
- 1 task in horizon "1-5 years" (Long-Term Specialization & Leadership)
Include concrete practical projects, recommended resources matching their learning preference, and verifiable completion criteria.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stageTitle: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    horizon: { type: Type.STRING },
                    title: { type: Type.STRING },
                    skillObjective: { type: Type.STRING },
                    practicalProject: { type: Type.STRING },
                    recommendedResource: { type: Type.STRING },
                    completionCriteria: { type: Type.STRING },
                  },
                  required: [
                    'stageTitle',
                    'timeframe',
                    'horizon',
                    'title',
                    'skillObjective',
                    'practicalProject',
                    'recommendedResource',
                    'completionCriteria',
                  ],
                },
              },
            },
            required: ['title', 'summary', 'tasks'],
          },
        },
      })
    );

    const parsed = parseJsonStrict<{
      title: string;
      summary: string;
      tasks: Omit<RoadmapTask, 'id' | 'completed'>[];
    }>(response.text);

    if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
      throw new Error('Invalid roadmap task array.');
    }

    const roadmap: SavedRoadmap = {
      id: `rm-${Date.now()}`,
      careerId: career.id,
      careerTitle: career.title,
      title: parsed.title || `${career.title} Plan`,
      createdAt: new Date().toISOString(),
      source: 'ai',
      summary: parsed.summary,
      tasks: parsed.tasks.slice(0, 8).map((t, idx) => ({
        ...t,
        id: `task-${Date.now()}-${idx}`,
        completed: false,
      })),
    };

    return {
      roadmap,
      log: {
        id: `log-${Date.now()}`,
        feature: 'roadmap_generation',
        provider: 'gemini',
        status: 'success',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    console.warn('[AI Fallback - Roadmap Generation]', err);
    return buildFallbackResult();
  }
}

export async function compareThreeCareers(
  workspace: StudentWorkspace,
  careerIds: [string, string, string]
): Promise<{ report: CareerComparisonReport; log: AIGenerationLog }> {
  const start = Date.now();
  const base = buildFallbackComparison(workspace, careerIds);
  const ai = getClient();

  const disclaimer =
    'Compatibility scores reflect transparent alignment with your current profile inputs—never salary guarantees, job placement promises, or certain future outcomes.';

  if (!ai) {
    return {
      report: {
        id: `comp-${Date.now()}`,
        careerIds,
        columns: base.columns,
        aiDifferenceSummary: base.aiDifferenceSummary,
        decisionLens: base.decisionLens,
        source: 'rule-based-fallback',
        disclaimer,
        generatedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'future_path_simulator',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    const context = base.columns.map((c) => ({
      title: c.title,
      compatibilityScore: c.compatibilityScore,
      subScores: c.breakdown,
      technicalSkills: c.requiredTechnicalSkills,
      softSkills: c.requiredSoftSkills,
      tradeoffs: c.challengesAndTradeoffs,
    }));

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL,
        contents: `Compare these 3 career paths for a ${workspace.yearOfStudy} ${workspace.branch || 'college'} student.
Student interests: ${workspace.interests.join(', ') || 'General'}
Problem-solving preference: ${workspace.dna.problemSolvingPreference}
Preferred environment: ${workspace.dna.preferredEnvironment}

Paths & Deterministic Compatibility:
${JSON.stringify(context, null, 2)}

Provide:
1. aiDifferenceSummary: 3-4 crisp sentences explaining how these three paths differ day-to-day, why their compatibility scores differ, and what trade-offs the student should weigh.
2. decisionLens: 3 concise "Choose X if..." decision rules tailored to this student.

CRITICAL: Do NOT mention salaries, compensation numbers, or guaranteed job placements.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              aiDifferenceSummary: { type: Type.STRING },
              decisionLens: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['aiDifferenceSummary', 'decisionLens'],
          },
        },
      })
    );

    const parsed = parseJsonStrict<{
      aiDifferenceSummary: string;
      decisionLens: string[];
    }>(response.text);

    return {
      report: {
        id: `comp-${Date.now()}`,
        careerIds,
        columns: base.columns,
        aiDifferenceSummary:
          parsed.aiDifferenceSummary || base.aiDifferenceSummary,
        decisionLens:
          parsed.decisionLens?.length > 0
            ? parsed.decisionLens.slice(0, 3)
            : base.decisionLens,
        source: 'ai',
        disclaimer,
        generatedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'future_path_simulator',
        provider: 'gemini',
        status: 'success',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    console.warn('[AI Fallback - Future Path Simulator]', err);
    return {
      report: {
        id: `comp-${Date.now()}`,
        careerIds,
        columns: base.columns,
        aiDifferenceSummary: base.aiDifferenceSummary,
        decisionLens: base.decisionLens,
        source: 'rule-based-fallback',
        disclaimer,
        generatedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'future_path_simulator',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }
}

export async function askCareerAssistant(
  workspace: StudentWorkspace,
  question: string
): Promise<{
  content: string;
  followUpQuestions: string[];
  source: 'ai' | 'rule-based-fallback';
  log: AIGenerationLog;
}> {
  const start = Date.now();
  const ai = getClient();

  if (!ai) {
    const fb = buildFallbackAssistantReply(workspace, question);
    return {
      ...fb,
      source: 'rule-based-fallback',
      log: {
        id: `log-${Date.now()}`,
        feature: 'career_assistant',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    const target =
      CAREER_CATALOG.find((c) => c.id === workspace.targetCareerId) ||
      CAREER_CATALOG[0];
    const activeRoadmap = workspace.roadmaps.find(
      (r) => r.id === workspace.activeRoadmapId
    );
    const completedTasks =
      activeRoadmap?.tasks.filter((t) => t.completed).length ?? 0;
    const totalTasks = activeRoadmap?.tasks.length ?? 0;

    const systemInstruction = `You are CareerCompass AI Assistant, a supportive and practical career mentor for college students.
Student Profile (no PII):
- Branch & Year: ${workspace.branch || 'Undecided'}, ${workspace.yearOfStudy}
- Education: ${workspace.educationBackground || 'Undergraduate'}
- Interests: ${workspace.interests.join(', ') || 'Exploring'}
- Skills: ${workspace.skills.map((s) => `${s.name} (${s.proficiency}/5)`).join(', ')}
- Top Recommendations: ${workspace.recommendations.slice(0, 3).map((r) => `${r.title} (${r.breakdown.totalScore}%)`).join(', ') || 'Pending'}
- Active Target Career: ${target.title}
- Roadmap Progress: ${completedTasks}/${totalTasks} tasks complete

Strict Integrity Rules:
1. Reference the student's actual skills, year of study, and roadmap progress.
2. Do NOT claim real-time live job market counts, hiring statistics, or guaranteed salaries/placements since no live job-board feed is connected. State that limitation honestly if asked about live market openings.
3. Return structured JSON with "content" (concise, actionable response) and "followUpQuestions" (2-3 relevant next questions).`;

    const historyText = workspace.messages
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`)
      .join('\n');

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL,
        contents: `${historyText ? `Recent conversation:\n${historyText}\n\n` : ''}Current Student Question: ${question}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              content: { type: Type.STRING },
              followUpQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['content', 'followUpQuestions'],
          },
        },
      })
    );

    const parsed = parseJsonStrict<{
      content: string;
      followUpQuestions: string[];
    }>(response.text);

    return {
      content: parsed.content,
      followUpQuestions: parsed.followUpQuestions?.slice(0, 3) ?? [],
      source: 'ai',
      log: {
        id: `log-${Date.now()}`,
        feature: 'career_assistant',
        provider: 'gemini',
        status: 'success',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    console.warn('[AI Fallback - Assistant]', err);
    const fb = buildFallbackAssistantReply(workspace, question);
    return {
      ...fb,
      source: 'rule-based-fallback',
      log: {
        id: `log-${Date.now()}`,
        feature: 'career_assistant',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }
}

export async function analyzeResumeAndMatch(
  workspace: StudentWorkspace,
  careerId: string,
  resumeText: string,
  jobDescription?: string
): Promise<{ analysis: ResumeAnalysisResult; log: AIGenerationLog }> {
  const start = Date.now();
  const career =
    CAREER_CATALOG.find((c) => c.id === careerId) || CAREER_CATALOG[0];
  const deterministic = buildFallbackResumeAnalysis(
    career,
    resumeText,
    jobDescription
  );
  const ai = getClient();

  if (!ai) {
    return {
      analysis: {
        id: `res-${Date.now()}`,
        targetCareerId: career.id,
        targetCareerTitle: career.title,
        ...deterministic,
        source: 'rule-based-fallback',
        analyzedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'resume_analysis',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL,
        contents: `Analyze this college student's resume draft for "${career.title}".
Student Year & Branch: ${workspace.yearOfStudy}, ${workspace.branch || 'College Student'}
Deterministic Keyword Coverage Score: ${deterministic.keywordMatchScore}%
Matched Keywords: ${deterministic.matchedKeywords.join(', ') || 'None'}
Missing Keywords: ${deterministic.missingKeywords.join(', ') || 'None'}
${jobDescription ? `Target Job Description Excerpt:\n${jobDescription.slice(0, 1200)}\n` : ''}
Resume Text:
${resumeText.slice(0, 4000)}

Rules:
- Never fabricate metrics or experience the student did not state; offer realistic bullet rewrite templates using placeholders like [X%] if metrics are missing.
- Keep strengths, improvements, and bulletRewrites specific and practical for a college applicant.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              bulletRewrites: { type: Type.ARRAY, items: { type: Type.STRING } },
              atsNotes: { type: Type.STRING },
            },
            required: ['strengths', 'improvements', 'bulletRewrites', 'atsNotes'],
          },
        },
      })
    );

    const parsed = parseJsonStrict<{
      strengths: string[];
      improvements: string[];
      bulletRewrites: string[];
      atsNotes: string;
    }>(response.text);

    return {
      analysis: {
        id: `res-${Date.now()}`,
        targetCareerId: career.id,
        targetCareerTitle: career.title,
        keywordMatchScore: deterministic.keywordMatchScore,
        matchedKeywords: deterministic.matchedKeywords,
        missingKeywords: deterministic.missingKeywords,
        strengths: parsed.strengths?.slice(0, 4) ?? deterministic.strengths,
        improvements:
          parsed.improvements?.slice(0, 4) ?? deterministic.improvements,
        bulletRewrites:
          parsed.bulletRewrites?.slice(0, 3) ?? deterministic.bulletRewrites,
        atsNotes: parsed.atsNotes || deterministic.atsNotes,
        source: 'ai',
        analyzedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'resume_analysis',
        provider: 'gemini',
        status: 'success',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    console.warn('[AI Fallback - Resume Analysis]', err);
    return {
      analysis: {
        id: `res-${Date.now()}`,
        targetCareerId: career.id,
        targetCareerTitle: career.title,
        ...deterministic,
        source: 'rule-based-fallback',
        analyzedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'resume_analysis',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }
}

export async function evaluateMockInterview(
  workspace: StudentWorkspace,
  careerId: string,
  mode: 'Technical' | 'Behavioral' | 'Project Walkthrough',
  question: string,
  answer: string
): Promise<{ session: InterviewQuestionFeedback; log: AIGenerationLog }> {
  const start = Date.now();
  const career =
    CAREER_CATALOG.find((c) => c.id === careerId) || CAREER_CATALOG[0];
  const fb = buildFallbackInterviewFeedback(career, mode, question, answer);
  const ai = getClient();

  if (!ai) {
    return {
      session: {
        id: `int-${Date.now()}`,
        careerId: career.id,
        careerTitle: career.title,
        mode,
        question,
        studentAnswer: answer,
        ...fb,
        source: 'rule-based-fallback',
        createdAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'mock_interview',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL,
        contents: `Evaluate this ${workspace.yearOfStudy} student's mock interview response for "${career.title}" (${mode} round).
Question: ${question}
Student Answer: ${answer.slice(0, 2500)}

Provide honest, constructive rubric scores (clarityScore 1-10, depthScore 1-10), specific feedback, a stronger framing template, and one natural follow-up question.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              clarityScore: { type: Type.NUMBER },
              depthScore: { type: Type.NUMBER },
              feedback: { type: Type.STRING },
              suggestedFraming: { type: Type.STRING },
              followUpQuestion: { type: Type.STRING },
            },
            required: [
              'clarityScore',
              'depthScore',
              'feedback',
              'suggestedFraming',
              'followUpQuestion',
            ],
          },
        },
      })
    );

    const parsed = parseJsonStrict<{
      clarityScore: number;
      depthScore: number;
      feedback: string;
      suggestedFraming: string;
      followUpQuestion: string;
    }>(response.text);

    return {
      session: {
        id: `int-${Date.now()}`,
        careerId: career.id,
        careerTitle: career.title,
        mode,
        question,
        studentAnswer: answer,
        clarityScore: Math.min(10, Math.max(1, Math.round(parsed.clarityScore || fb.clarityScore))),
        depthScore: Math.min(10, Math.max(1, Math.round(parsed.depthScore || fb.depthScore))),
        feedback: parsed.feedback || fb.feedback,
        suggestedFraming: parsed.suggestedFraming || fb.suggestedFraming,
        followUpQuestion: parsed.followUpQuestion || fb.followUpQuestion,
        source: 'ai',
        createdAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'mock_interview',
        provider: 'gemini',
        status: 'success',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    console.warn('[AI Fallback - Mock Interview]', err);
    return {
      session: {
        id: `int-${Date.now()}`,
        careerId: career.id,
        careerTitle: career.title,
        mode,
        question,
        studentAnswer: answer,
        ...fb,
        source: 'rule-based-fallback',
        createdAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'mock_interview',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }
}

export async function generateMarketIntelligence(
  workspace: StudentWorkspace,
  careerId: string
): Promise<{ brief: CareerIntelligenceBrief; log: AIGenerationLog }> {
  const start = Date.now();
  const career =
    CAREER_CATALOG.find((c) => c.id === careerId) || CAREER_CATALOG[0];
  const fb = buildFallbackIntelligenceBrief(career);
  const ai = getClient();
  const disclaimer =
    'Insights synthesize current role skill signals and verified web sources where cited—never guaranteed hiring rates or fixed salary promises.';

  if (!ai) {
    return {
      brief: {
        id: `intel-${Date.now()}`,
        careerId: career.id,
        careerTitle: career.title,
        ...fb,
        sources: [],
        source: 'rule-based-fallback',
        disclaimer,
        generatedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'market_intelligence',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL,
        contents: `Provide a grounded, accurate career intelligence brief for a ${workspace.yearOfStudy} ${workspace.branch || 'college'} student exploring "${career.title}".
Format your response strictly with these four markdown headings:
### Summary
(2-3 crisp sentences on current role trajectory and student readiness)
### Emerging Trends
- trend 1
- trend 2
- trend 3
### In-Demand Skills
- skill 1
- skill 2
- skill 3
- skill 4
### Student Entry Paths
- action 1
- action 2
- action 3

Avoid exaggerated hiring promises or unverified salary claims.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools: [{ googleSearch: {} }],
        },
      })
    );

    const text = response.text || '';
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: { title: string; uri: string }[] = [];
    if (Array.isArray(chunks)) {
      for (const ch of chunks) {
        const web = (ch as { web?: { uri?: string; title?: string } }).web;
        if (web?.uri) {
          sources.push({
            title: web.title || web.uri,
            uri: web.uri,
          });
        }
      }
    }

    const extractSection = (heading: string): string => {
      const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`###\\s*${escaped}\\s*([\\s\\S]*?)(?=###|$)`, 'i');
      const match = text.match(regex);
      return match ? match[1].trim() : '';
    };

    const parseBullets = (section: string): string[] =>
      section
        .split('\n')
        .map((line) => line.replace(/^[-*•\d.]+\s*/, '').trim())
        .filter((l) => l.length > 3)
        .slice(0, 5);

    const summaryText = extractSection('Summary') || fb.summary;
    const trends = parseBullets(extractSection('Emerging Trends'));
    const demand = parseBullets(extractSection('In-Demand Skills'));
    const entry = parseBullets(extractSection('Student Entry Paths'));

    return {
      brief: {
        id: `intel-${Date.now()}`,
        careerId: career.id,
        careerTitle: career.title,
        summary: summaryText.replace(/\n+/g, ' ').trim(),
        emergingTrends: trends.length > 0 ? trends : fb.emergingTrends,
        inDemandSkills: demand.length > 0 ? demand : fb.inDemandSkills,
        entryPathsForStudents: entry.length > 0 ? entry : fb.entryPathsForStudents,
        sources: sources.slice(0, 6),
        source: 'ai-grounded',
        disclaimer,
        generatedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'market_intelligence',
        provider: 'gemini',
        status: 'success',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    console.warn('[AI Fallback - Market Intelligence]', err);
    return {
      brief: {
        id: `intel-${Date.now()}`,
        careerId: career.id,
        careerTitle: career.title,
        ...fb,
        sources: [],
        source: 'rule-based-fallback',
        disclaimer,
        generatedAt: new Date().toISOString(),
      },
      log: {
        id: `log-${Date.now()}`,
        feature: 'market_intelligence',
        provider: 'rule-based-fallback',
        status: 'fallback',
        latencyMs: Date.now() - start,
        createdAt: new Date().toISOString(),
      },
    };
  }
}

