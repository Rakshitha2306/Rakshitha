import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  analyzeResumeAndJob,
  analyzeSkillGapsForRole,
  evaluateMockAnswer,
  fetchMarketIntelligence,
  generateLearningRecommendations,
  generateMockInterviewQuestions,
  generateRoadmapForRole,
  runCareerDiscovery,
  sendMentorMessage,
} from './server/ai.ts';
import {
  createDemoSession,
  getUserProfile,
  loginUser,
  registerUser,
  resetDemoProfile,
  saveUserProfile,
  verifyToken,
} from './server/store.ts';
import type {
  CareerAssessment,
  LearningStatus,
  UserProfile,
} from './src/types/career.ts';

interface AuthedRequest extends Request {
  userId?: string;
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

function handleError(res: Response, err: unknown, fallbackMessage: string) {
  const message = err instanceof Error ? err.message : fallbackMessage;
  console.error('[API Error]', message);
  const status =
    message.includes('GEMINI_API_KEY') || message.includes('PERMISSION_DENIED')
      ? 503
      : 400;
  res.status(status).json({ error: message || fallbackMessage });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password } = req.body as {
        name?: string;
        email?: string;
        password?: string;
      };
      if (!name || typeof name !== 'string' || name.trim().length < 2) {
        res.status(400).json({ error: 'Please provide your full name.' });
        return;
      }
      if (!email || typeof email !== 'string' || !email.includes('@')) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }
      if (!password || typeof password !== 'string' || password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }
      const result = await registerUser(name, email, password);
      res.status(201).json(result);
    } catch (err) {
      handleError(res, err, 'Registration failed.');
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body as {
        email?: string;
        password?: string;
      };
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const result = await loginUser(email, password);
      res.json(result);
    } catch (err) {
      res.status(401).json({
        error: err instanceof Error ? err.message : 'Invalid credentials.',
      });
    }
  });

  app.post('/api/auth/demo', async (_req, res) => {
    try {
      const result = await createDemoSession();
      res.json(result);
    } catch (err) {
      handleError(res, err, 'Failed to load demo workspace.');
    }
  });

  app.post('/api/auth/demo/reset', requireAuth, async (req: AuthedRequest, res) => {
    try {
      if (req.userId !== 'demo-maya-lin') {
        res.status(403).json({ error: 'Reset is only available on the demo profile.' });
        return;
      }
      const profile = await resetDemoProfile();
      res.json({ profile });
    } catch (err) {
      handleError(res, err, 'Failed to reset demo workspace.');
    }
  });

  app.get('/api/workspace', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const profile = await getUserProfile(req.userId!);
      if (!profile) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }
      res.json({ profile });
    } catch (err) {
      handleError(res, err, 'Failed to load workspace.');
    }
  });

  // Update profile fields (targetRole, skill ratings, milestone completion, learning status, headline)
  app.patch('/api/workspace', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const body = req.body as Partial<{
        name: string;
        headline: string;
        targetRole: string;
        assessment: CareerAssessment;
        toggleMilestoneId: string;
        updateSkill: { id: string; currentLevel: number };
        updateLearning: { id: string; status: LearningStatus };
      }>;

      const updated = await saveUserProfile(req.userId!, (current: UserProfile) => {
        const next = { ...current };
        if (typeof body.name === 'string' && body.name.trim()) {
          next.name = body.name.trim().slice(0, 80);
        }
        if (typeof body.headline === 'string') {
          next.headline = body.headline.trim().slice(0, 140);
        }
        if (typeof body.targetRole === 'string' && body.targetRole.trim()) {
          next.targetRole = body.targetRole.trim().slice(0, 100);
        }
        if (body.assessment && typeof body.assessment === 'object') {
          next.assessment = { ...next.assessment, ...body.assessment };
        }
        if (body.toggleMilestoneId) {
          next.roadmap = next.roadmap.map((m) =>
            m.id === body.toggleMilestoneId ? { ...m, completed: !m.completed } : m
          );
        }
        if (body.updateSkill) {
          const clamped = Math.min(5, Math.max(1, Number(body.updateSkill.currentLevel) || 1));
          next.skills = next.skills.map((s) => {
            if (s.id !== body.updateSkill!.id) return s;
            const gap = s.targetLevel - clamped;
            const priority =
              gap <= 0 ? 'Strength' : gap >= 2 ? 'Critical' : 'Moderate';
            return { ...s, currentLevel: clamped, priority };
          });
        }
        if (body.updateLearning) {
          next.learningHub = next.learningHub.map((l) =>
            l.id === body.updateLearning!.id
              ? { ...l, status: body.updateLearning!.status }
              : l
          );
        }
        return next;
      });

      res.json({ profile: updated });
    } catch (err) {
      handleError(res, err, 'Failed to update workspace.');
    }
  });

  // AI Career Discovery & Profile Analysis
  app.post('/api/ai/discover', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { assessment, skillNames } = req.body as {
        assessment: CareerAssessment;
        skillNames?: string[];
      };
      if (!assessment || typeof assessment !== 'object') {
        res.status(400).json({ error: 'Assessment payload is required.' });
        return;
      }

      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }

      const stampedAssessment: CareerAssessment = {
        ...assessment,
        completedAt: new Date().toISOString(),
      };

      const result = await runCareerDiscovery(
        current.name,
        stampedAssessment,
        Array.isArray(skillNames) ? skillNames : current.skills.map((s) => s.name)
      );

      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        assessment: stampedAssessment,
        targetRole: result.targetRole,
        headline: `${stampedAssessment.currentRole || 'Aspiring Professional'} · Targeting ${result.targetRole}`,
        profileAnalysis: result.profileAnalysis,
        recommendations: result.recommendations,
        skills: result.skills,
        roadmap: result.roadmap,
        learningHub: result.learningHub,
      }));

      res.json({ profile: updated });
    } catch (err) {
      handleError(res, err, 'Career discovery failed.');
    }
  });

  // AI Skill Gap Analyzer
  app.post('/api/ai/skill-gap', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { targetRole } = req.body as { targetRole?: string };
      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }
      const role = (targetRole || current.targetRole).trim();
      const analysis = await analyzeSkillGapsForRole(current, role);

      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        targetRole: role,
        skills: analysis.skills,
        learningHub:
          analysis.learningHub.length > 0 ? analysis.learningHub : profile.learningHub,
      }));

      res.json({ profile: updated, summary: analysis.summary });
    } catch (err) {
      handleError(res, err, 'Skill gap analysis failed.');
    }
  });

  // AI Career Roadmap Generator
  app.post('/api/ai/roadmap', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { targetRole } = req.body as { targetRole?: string };
      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }
      const role = (targetRole || current.targetRole).trim();
      const roadmap = await generateRoadmapForRole(current, role);

      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        targetRole: role,
        roadmap,
      }));

      res.json({ profile: updated });
    } catch (err) {
      handleError(res, err, 'Roadmap generation failed.');
    }
  });

  // AI Career Mentor Chat
  app.post('/api/ai/mentor', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { message } = req.body as { message?: string };
      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Message text is required.' });
        return;
      }
      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }

      const trimmed = message.trim().slice(0, 2000);
      const reply = await sendMentorMessage(current, trimmed);
      const now = new Date().toISOString();

      const userMsg = {
        id: `msg-${Date.now()}-u`,
        role: 'user' as const,
        content: trimmed,
        timestamp: now,
      };
      const assistantMsg = {
        id: `msg-${Date.now()}-a`,
        role: 'assistant' as const,
        content: reply,
        timestamp: new Date().toISOString(),
      };

      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        mentorMessages: [...profile.mentorMessages, userMsg, assistantMsg].slice(-40),
      }));

      res.json({ profile: updated, reply: assistantMsg });
    } catch (err) {
      handleError(res, err, 'Career mentor could not respond.');
    }
  });

  // Real-Time Career Intelligence (Google Search Grounded)
  app.post('/api/ai/market-intelligence', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { role, location } = req.body as { role?: string; location?: string };
      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }
      const targetRole = (role || current.targetRole).trim();
      const targetLocation = (location || current.assessment.location || 'United States').trim();

      const report = await fetchMarketIntelligence(targetRole, targetLocation);
      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        marketReport: report,
      }));

      res.json({ profile: updated, report });
    } catch (err) {
      handleError(res, err, 'Failed to fetch market intelligence.');
    }
  });

  // AI Resume & Job Description Analyzer
  app.post('/api/ai/resume-analyze', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { resumeText, jobDescription, targetRole } = req.body as {
        resumeText?: string;
        jobDescription?: string;
        targetRole?: string;
      };
      if (!resumeText || resumeText.trim().length < 50) {
        res.status(400).json({
          error: 'Please paste at least a short resume summary (50+ characters).',
        });
        return;
      }
      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }
      const role = (targetRole || current.targetRole).trim();
      const analysis = await analyzeResumeAndJob(
        resumeText,
        jobDescription || '',
        role
      );

      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        resumeAnalyses: [analysis, ...profile.resumeAnalyses].slice(0, 5),
      }));

      res.json({ profile: updated, analysis });
    } catch (err) {
      handleError(res, err, 'Resume analysis failed.');
    }
  });

  // AI Mock Interview Question Generator
  app.post('/api/ai/interview/questions', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { category, targetRole } = req.body as {
        category?: 'Behavioral' | 'Technical' | 'Strategy';
        targetRole?: string;
      };
      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }
      const role = (targetRole || current.targetRole).trim();
      const safeCat = (['Behavioral', 'Technical', 'Strategy'].includes(category || '')
        ? category
        : 'Strategy') as 'Behavioral' | 'Technical' | 'Strategy';

      const questions = await generateMockInterviewQuestions(role, safeCat, current);
      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        interviewQuestions: questions,
      }));

      res.json({ profile: updated });
    } catch (err) {
      handleError(res, err, 'Failed to generate interview questions.');
    }
  });

  // AI Mock Interview Answer Evaluation
  app.post('/api/ai/interview/evaluate', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const { questionId, answer } = req.body as {
        questionId?: string;
        answer?: string;
      };
      if (!questionId || !answer || answer.trim().length < 15) {
        res.status(400).json({
          error: 'Please enter a full interview answer before submitting for evaluation.',
        });
        return;
      }
      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }
      const question = current.interviewQuestions.find((q) => q.id === questionId);
      if (!question) {
        res.status(404).json({ error: 'Interview question not found.' });
        return;
      }

      const evaluation = await evaluateMockAnswer(
        current.targetRole,
        question.question,
        answer.trim()
      );

      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        interviewQuestions: profile.interviewQuestions.map((q) =>
          q.id === questionId
            ? {
                ...q,
                userAnswer: answer.trim(),
                score: evaluation.score,
                feedback: evaluation.feedback,
                improvedAnswer: evaluation.improvedAnswer,
              }
            : q
        ),
      }));

      res.json({ profile: updated });
    } catch (err) {
      handleError(res, err, 'Failed to evaluate interview answer.');
    }
  });

  // AI Learning Hub Refresh
  app.post('/api/ai/learning-hub', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const current = await getUserProfile(req.userId!);
      if (!current) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }
      const resources = await generateLearningRecommendations(
        current,
        current.targetRole
      );
      const updated = await saveUserProfile(req.userId!, (profile) => ({
        ...profile,
        learningHub: resources,
      }));
      res.json({ profile: updated });
    } catch (err) {
      handleError(res, err, 'Failed to generate learning recommendations.');
    }
  });

  // Vite middleware in dev / static dist in production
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
    console.log(`Vantage Clarity server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
