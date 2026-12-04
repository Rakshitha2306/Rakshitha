import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  analyzeResumeAndMatch,
  askCareerAssistant,
  compareThreeCareers,
  evaluateMockInterview,
  explainTopRecommendations,
  generateMarketIntelligence,
  generatePersonalizedRoadmap,
} from './server/ai.ts';
import { CAREER_CATALOG, SKILL_TAXONOMY } from './server/catalog.ts';
import { normalizeWeights } from './server/scoring.ts';
import {
  createDemoSession,
  getStudentWorkspace,
  loginStudent,
  registerStudent,
  resetDemoWorkspace,
  updateStudentWorkspace,
  verifyToken,
} from './server/store.ts';
import type {
  AccessibilityPreferences,
  CareerDnaResponses,
  LearningStatus,
  MatchingWeights,
  RoadmapHorizon,
  StudentSkill,
  StudyYear,
} from './src/types/career.ts';

interface AuthedRequest extends Request {
  userId?: string;
}

// Sliding-window in-memory rate limiter for auth and AI endpoints
const rateBuckets = new Map<string, number[]>();
function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'local'}:${req.path}`;
    const now = Date.now();
    const recent = (rateBuckets.get(key) || []).filter(
      (ts) => now - ts < windowMs
    );
    if (recent.length >= maxRequests) {
      res.status(429).json({
        error: 'Rate limit exceeded. Please wait a few seconds before trying again.',
      });
      return;
    }
    recent.push(now);
    rateBuckets.set(key, recent);
    next();
  };
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const userId = verifyToken(token);
  if (!userId) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  req.userId = userId;
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public catalog metadata
  app.get('/api/catalog', (_req, res) => {
    res.json({
      careers: CAREER_CATALOG,
      skills: SKILL_TAXONOMY,
      aiConfigured: Boolean(
        process.env.GEMINI_API_KEY &&
          process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  // Authentication routes
  app.post('/api/auth/register', rateLimit(15, 60_000), async (req, res) => {
    try {
      const { fullName, email, password } = req.body as {
        fullName?: string;
        email?: string;
        password?: string;
      };
      if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
        res.status(400).json({ error: 'Please enter your full name (2+ characters).' });
        return;
      }
      if (!email || typeof email !== 'string' || !email.includes('@')) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (!password || typeof password !== 'string' || password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }
      const result = await registerStudent(fullName, email, password);
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Registration failed.',
      });
    }
  });

  app.post('/api/auth/login', rateLimit(20, 60_000), async (req, res) => {
    try {
      const { email, password } = req.body as { email?: string; password?: string };
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const result = await loginStudent(email, password);
      res.json(result);
    } catch (err) {
      res.status(401).json({
        error: err instanceof Error ? err.message : 'Invalid email or password.',
      });
    }
  });

  app.post('/api/auth/demo', rateLimit(30, 60_000), async (_req, res) => {
    try {
      const result = await createDemoSession();
      res.json(result);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to start demo session.',
      });
    }
  });

  app.post('/api/auth/demo/reset', requireAuth, async (req: AuthedRequest, res) => {
    try {
      if (req.userId !== 'demo-aarav-sharma') {
        res.status(403).json({ error: 'Reset is only available in Demo Mode.' });
        return;
      }
      const workspace = await resetDemoWorkspace();
      res.json({ workspace });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to reset demo.',
      });
    }
  });

  // Protected Student Workspace Routes
  app.get('/api/workspace', requireAuth, async (req: AuthedRequest, res) => {
    const workspace = await getStudentWorkspace(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }
    res.json({ workspace });
  });

  // Update onboarding, profile, skills, weights, saved careers, or roadmap task progress
  app.patch('/api/workspace', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const body = req.body as Partial<{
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
        accessibility: Partial<AccessibilityPreferences>;
        targetCareerId: string;
        toggleSaveCareerId: string;
        weights: MatchingWeights;
        updateSkillProficiency: { name: string; proficiency: number };
        setLearningProgress: { key: string; status: LearningStatus };
        toggleTask: { roadmapId: string; taskId: string };
        addCustomTask: {
          roadmapId: string;
          title: string;
          horizon: RoadmapHorizon;
          skillObjective: string;
        };
        selectRoadmapId: string;
      }>;

      const updated = await updateStudentWorkspace(req.userId!, (current) => {
        const next = { ...current };

        if (typeof body.fullName === 'string' && body.fullName.trim().length >= 2) {
          next.fullName = body.fullName.trim().slice(0, 100);
        }
        if (typeof body.college === 'string') {
          next.college = body.college.trim().slice(0, 140);
        }
        if (typeof body.branch === 'string') {
          next.branch = body.branch.trim().slice(0, 100);
        }
        if (
          body.yearOfStudy &&
          ['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Recent Graduate'].includes(
            body.yearOfStudy
          )
        ) {
          next.yearOfStudy = body.yearOfStudy;
        }
        if (typeof body.educationBackground === 'string') {
          next.educationBackground = body.educationBackground.trim().slice(0, 300);
        }
        if (Array.isArray(body.interests)) {
          next.interests = body.interests
            .map((x) => String(x).trim())
            .filter(Boolean)
            .slice(0, 15);
        }
        if (Array.isArray(body.careerPreferences)) {
          next.careerPreferences = body.careerPreferences
            .map((x) => String(x).trim())
            .filter(Boolean)
            .slice(0, 10);
        }
        if (typeof body.longTermGoals === 'string') {
          next.longTermGoals = body.longTermGoals.trim().slice(0, 600);
        }
        if (typeof body.onboardingCompleted === 'boolean') {
          next.onboardingCompleted = body.onboardingCompleted;
        }
        if (body.accessibility && typeof body.accessibility === 'object') {
          next.accessibility = {
            ...next.accessibility,
            ...(typeof body.accessibility.highContrast === 'boolean'
              ? { highContrast: body.accessibility.highContrast }
              : {}),
            ...(typeof body.accessibility.largeText === 'boolean'
              ? { largeText: body.accessibility.largeText }
              : {}),
            ...(typeof body.accessibility.reducedMotion === 'boolean'
              ? { reducedMotion: body.accessibility.reducedMotion }
              : {}),
            ...(body.accessibility.learningFormat
              ? { learningFormat: body.accessibility.learningFormat }
              : {}),
            ...(body.accessibility.workplacePreference
              ? { workplacePreference: body.accessibility.workplacePreference }
              : {}),
          };
        }
        if (Array.isArray(body.skills)) {
          next.skills = body.skills.slice(0, 20).map((s, i) => ({
            id: s.id || `sk-${i}`,
            name: String(s.name).trim().slice(0, 80),
            category: s.category || 'Technical',
            proficiency: Math.min(5, Math.max(1, Math.round(Number(s.proficiency) || 1))),
          }));
        }
        if (body.updateSkillProficiency) {
          const { name, proficiency } = body.updateSkillProficiency;
          const clamped = Math.min(5, Math.max(1, Math.round(Number(proficiency) || 1)));
          const existingIdx = next.skills.findIndex(
            (s) => s.name.toLowerCase() === name.toLowerCase()
          );
          if (existingIdx >= 0) {
            next.skills = next.skills.map((s, idx) =>
              idx === existingIdx ? { ...s, proficiency: clamped } : s
            );
          } else {
            const cat =
              SKILL_TAXONOMY.find((t) => t.name.toLowerCase() === name.toLowerCase())
                ?.category ?? 'Technical';
            next.skills = [
              ...next.skills,
              {
                id: `sk-${Date.now()}`,
                name,
                category: cat,
                proficiency: clamped,
              },
            ];
          }
        }
        if (
          body.setLearningProgress &&
          typeof body.setLearningProgress.key === 'string' &&
          ['not_started', 'in_progress', 'completed'].includes(
            body.setLearningProgress.status
          )
        ) {
          next.learningProgress = {
            ...next.learningProgress,
            [body.setLearningProgress.key.slice(0, 140)]:
              body.setLearningProgress.status,
          };
        }
        if (body.targetCareerId) {
          const valid = CAREER_CATALOG.some((c) => c.id === body.targetCareerId);
          if (valid) next.targetCareerId = body.targetCareerId;
        }
        if (body.toggleSaveCareerId) {
          const id = body.toggleSaveCareerId;
          if (CAREER_CATALOG.some((c) => c.id === id)) {
            next.savedCareerIds = next.savedCareerIds.includes(id)
              ? next.savedCareerIds.filter((c) => c !== id)
              : [...next.savedCareerIds, id];
          }
        }
        if (body.weights) {
          next.weights = normalizeWeights(body.weights);
        }
        if (body.selectRoadmapId) {
          if (next.roadmaps.some((r) => r.id === body.selectRoadmapId)) {
            next.activeRoadmapId = body.selectRoadmapId;
          }
        }
        if (body.toggleTask) {
          const { roadmapId, taskId } = body.toggleTask;
          next.roadmaps = next.roadmaps.map((rm) =>
            rm.id !== roadmapId
              ? rm
              : {
                  ...rm,
                  tasks: rm.tasks.map((t) =>
                    t.id === taskId ? { ...t, completed: !t.completed } : t
                  ),
                }
          );
        }
        if (body.addCustomTask && body.addCustomTask.title?.trim()) {
          const { roadmapId, title, horizon, skillObjective } = body.addCustomTask;
          next.roadmaps = next.roadmaps.map((rm) =>
            rm.id !== roadmapId
              ? rm
              : {
                  ...rm,
                  tasks: [
                    ...rm.tasks,
                    {
                      id: `task-custom-${Date.now()}`,
                      stageTitle: 'Custom Student Milestone',
                      timeframe:
                        horizon === '0-3 months'
                          ? 'Short-Term (0–3m)'
                          : horizon === '1-5 years'
                            ? 'Long-Term (1–5y)'
                            : 'Medium-Term (3–12m)',
                      horizon: horizon || '0-3 months',
                      title: title.trim().slice(0, 140),
                      skillObjective:
                        skillObjective?.trim().slice(0, 200) ||
                        'Personal milestone alignment',
                      practicalProject: 'Student-defined deliverable',
                      recommendedResource: 'Self-selected campus or online resource',
                      completionCriteria: 'Verified complete by student',
                      completed: false,
                    },
                  ],
                }
          );
        }

        return next;
      });

      res.json({ workspace: updated });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to update workspace.',
      });
    }
  });

  // Submit Career DNA Assessment & run hybrid matching + AI explanation
  app.post(
    '/api/ai/assessment',
    requireAuth,
    rateLimit(15, 60_000),
    async (req: AuthedRequest, res) => {
      try {
        const { dna, weights } = req.body as {
          dna?: CareerDnaResponses;
          weights?: MatchingWeights;
        };
        if (!dna || typeof dna !== 'object') {
          res.status(400).json({ error: 'Career DNA responses are required.' });
          return;
        }

        const stampedDna: CareerDnaResponses = {
          technicalInterest: Math.min(5, Math.max(1, Number(dna.technicalInterest) || 3)),
          creativeInterest: Math.min(5, Math.max(1, Number(dna.creativeInterest) || 3)),
          analyticalThinking: Math.min(5, Math.max(1, Number(dna.analyticalThinking) || 3)),
          communicationAbility: Math.min(5, Math.max(1, Number(dna.communicationAbility) || 3)),
          leadershipPreference: Math.min(5, Math.max(1, Number(dna.leadershipPreference) || 3)),
          problemSolvingPreference: dna.problemSolvingPreference || 'Building systems & software',
          preferredEnvironment: dna.preferredEnvironment || 'Fast-paced product team',
          learningInterests: Array.isArray(dna.learningInterests)
            ? dna.learningInterests.slice(0, 10)
            : [],
          careerAspiration: String(dna.careerAspiration || '').slice(0, 500),
          completedAt: new Date().toISOString(),
        };

        const preUpdated = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          dna: stampedDna,
          weights: weights ? normalizeWeights(weights) : cur.weights,
        }));

        const { recommendations, log } = await explainTopRecommendations(preUpdated);

        const finalWorkspace = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          recommendations,
          targetCareerId: recommendations[0]?.careerId || cur.targetCareerId,
          assessmentHistory: [
            {
              id: `dna-${Date.now()}`,
              completedAt: stampedDna.completedAt || new Date().toISOString(),
              dna: stampedDna,
              topCareerTitle: recommendations[0]?.title || 'Undecided',
              topScore: recommendations[0]?.breakdown.totalScore ?? 0,
            },
            ...cur.assessmentHistory,
          ].slice(0, 10),
          aiLogs: [log, ...cur.aiLogs].slice(0, 20),
        }));

        res.json({ workspace: finalWorkspace });
      } catch (err) {
        res.status(500).json({
          error:
            err instanceof Error ? err.message : 'Failed to process assessment.',
        });
      }
    }
  );

  // Recalculate weighted matching + refresh AI explanations with updated weights
  app.post(
    '/api/ai/recalculate',
    requireAuth,
    rateLimit(20, 60_000),
    async (req: AuthedRequest, res) => {
      try {
        const { weights } = req.body as { weights?: MatchingWeights };
        const preUpdated = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          weights: weights ? normalizeWeights(weights) : cur.weights,
        }));

        const { recommendations, log } = await explainTopRecommendations(preUpdated);
        const finalWorkspace = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          recommendations,
          aiLogs: [log, ...cur.aiLogs].slice(0, 20),
        }));
        res.json({ workspace: finalWorkspace });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Recalculation failed.',
        });
      }
    }
  );

  // Generate & Save Personalized Career Roadmap
  app.post(
    '/api/ai/roadmap',
    requireAuth,
    rateLimit(15, 60_000),
    async (req: AuthedRequest, res) => {
      try {
        const { careerId } = req.body as { careerId?: string };
        const current = await getStudentWorkspace(req.userId!);
        if (!current) {
          res.status(404).json({ error: 'Workspace not found.' });
          return;
        }
        const chosenId = careerId || current.targetCareerId;
        const { roadmap, log } = await generatePersonalizedRoadmap(
          current,
          chosenId
        );

        const updated = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          targetCareerId: roadmap.careerId,
          roadmaps: [roadmap, ...cur.roadmaps].slice(0, 8),
          activeRoadmapId: roadmap.id,
          aiLogs: [log, ...cur.aiLogs].slice(0, 20),
        }));
        res.json({ workspace: updated });
      } catch (err) {
        res.status(500).json({
          error:
            err instanceof Error ? err.message : 'Roadmap generation failed.',
        });
      }
    }
  );

  // Future Path Simulator (3-career comparison)
  app.post(
    '/api/ai/simulate',
    requireAuth,
    rateLimit(15, 60_000),
    async (req: AuthedRequest, res) => {
      try {
        const { careerIds } = req.body as { careerIds?: string[] };
        if (!Array.isArray(careerIds) || careerIds.length !== 3) {
          res.status(400).json({
            error: 'Please select exactly 3 careers to compare.',
          });
          return;
        }
        const unique = new Set(careerIds);
        if (unique.size !== 3) {
          res.status(400).json({
            error: 'Please select 3 distinct careers for side-by-side comparison.',
          });
          return;
        }

        const current = await getStudentWorkspace(req.userId!);
        if (!current) {
          res.status(404).json({ error: 'Workspace not found.' });
          return;
        }

        const { report, log } = await compareThreeCareers(
          current,
          careerIds as [string, string, string]
        );
        const updated = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          latestComparison: report,
          aiLogs: [log, ...cur.aiLogs].slice(0, 20),
        }));
        res.json({ workspace: updated });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Comparison failed.',
        });
      }
    }
  );

  // Context-Aware AI Career Assistant
  app.post(
    '/api/ai/assistant',
    requireAuth,
    rateLimit(25, 60_000),
    async (req: AuthedRequest, res) => {
      try {
        const { message } = req.body as { message?: string };
        if (!message || typeof message !== 'string' || !message.trim()) {
          res.status(400).json({ error: 'Please enter a question.' });
          return;
        }

        const current = await getStudentWorkspace(req.userId!);
        if (!current) {
          res.status(404).json({ error: 'Workspace not found.' });
          return;
        }

        const trimmed = message.trim().slice(0, 1500);
        const reply = await askCareerAssistant(current, trimmed);
        const now = new Date().toISOString();

        const updated = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          messages: [
            ...cur.messages,
            {
              id: `msg-${Date.now()}-u`,
              role: 'user' as const,
              content: trimmed,
              timestamp: now,
            },
            {
              id: `msg-${Date.now()}-a`,
              role: 'assistant' as const,
              content: reply.content,
              followUpQuestions: reply.followUpQuestions,
              source: reply.source,
              timestamp: new Date().toISOString(),
            },
          ].slice(-40),
          aiLogs: [reply.log, ...cur.aiLogs].slice(0, 20),
        }));

        res.json({ workspace: updated });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Assistant request failed.',
        });
      }
    }
  );

  // AI Resume & ATS Analyzer
  app.post(
    '/api/ai/resume-review',
    requireAuth,
    rateLimit(15, 60_000),
    async (req: AuthedRequest, res) => {
      try {
        const { careerId, resumeText, jobDescription } = req.body as {
          careerId?: string;
          resumeText?: string;
          jobDescription?: string;
        };
        if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 30) {
          res.status(400).json({
            error: 'Please paste at least 30 characters of your resume text for analysis.',
          });
          return;
        }
        const current = await getStudentWorkspace(req.userId!);
        if (!current) {
          res.status(404).json({ error: 'Workspace not found.' });
          return;
        }

        const chosenCareerId = careerId || current.targetCareerId;
        const { analysis, log } = await analyzeResumeAndMatch(
          current,
          chosenCareerId,
          resumeText.trim(),
          typeof jobDescription === 'string' ? jobDescription.trim() : undefined
        );

        const updated = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          latestResumeAnalysis: analysis,
          aiLogs: [log, ...cur.aiLogs].slice(0, 20),
        }));
        res.json({ workspace: updated });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Resume analysis failed.',
        });
      }
    }
  );

  // AI Mock Interview Simulator
  app.post(
    '/api/ai/interview',
    requireAuth,
    rateLimit(20, 60_000),
    async (req: AuthedRequest, res) => {
      try {
        const { careerId, mode, question, answer } = req.body as {
          careerId?: string;
          mode?: 'Technical' | 'Behavioral' | 'Project Walkthrough';
          question?: string;
          answer?: string;
        };
        if (!question || !answer || answer.trim().length < 15) {
          res.status(400).json({
            error: 'Please provide an interview response (at least 15 characters).',
          });
          return;
        }
        const current = await getStudentWorkspace(req.userId!);
        if (!current) {
          res.status(404).json({ error: 'Workspace not found.' });
          return;
        }

        const safeMode =
          mode === 'Behavioral' || mode === 'Project Walkthrough'
            ? mode
            : 'Technical';

        const { session, log } = await evaluateMockInterview(
          current,
          careerId || current.targetCareerId,
          safeMode,
          question.trim().slice(0, 500),
          answer.trim()
        );

        const updated = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          interviewSessions: [session, ...cur.interviewSessions].slice(0, 12),
          aiLogs: [log, ...cur.aiLogs].slice(0, 20),
        }));
        res.json({ workspace: updated });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Mock interview evaluation failed.',
        });
      }
    }
  );

  // Real-Time Career Intelligence (Search-grounded Gemini + structured fallback)
  app.post(
    '/api/ai/intelligence',
    requireAuth,
    rateLimit(15, 60_000),
    async (req: AuthedRequest, res) => {
      try {
        const { careerId } = req.body as { careerId?: string };
        const current = await getStudentWorkspace(req.userId!);
        if (!current) {
          res.status(404).json({ error: 'Workspace not found.' });
          return;
        }
        const { brief, log } = await generateMarketIntelligence(
          current,
          careerId || current.targetCareerId
        );
        const updated = await updateStudentWorkspace(req.userId!, (cur) => ({
          ...cur,
          latestIntelligenceBrief: brief,
          aiLogs: [log, ...cur.aiLogs].slice(0, 20),
        }));
        res.json({ workspace: updated });
      } catch (err) {
        res.status(500).json({
          error:
            err instanceof Error ? err.message : 'Career intelligence brief failed.',
        });
      }
    }
  );

  // Vite dev middleware or static dist fallback
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(process.cwd(), 'dist');

  if (!isProd || !fs.existsSync(distPath)) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerCompass AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
