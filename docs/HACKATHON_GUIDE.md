# CareerCompass AI — Architecture, Setup & Hackathon Guide

**Tagline:** *From confusion to confidence.*

## 1. Architecture Overview
CareerCompass AI is a connected career intelligence ecosystem built for college students:
1. **Frontend (React + TypeScript + Tailwind CSS + Framer Motion + Recharts + Lucide React):** Responsive Midnight Navy workspace covering 15 screens (Landing, Auth, plus 13 workspace modules: Student Dashboard with Career Clarity Score, Student Onboarding, Career DNA Assessment with history snapshots, AI Career Results, Career Explorer, Skill Gap Analyzer, Multi-Horizon Personalized Roadmap, Future Path Simulator, Learning Hub, Real-Time Career Intelligence, AI Resume & Interview Lab, AI Career Assistant, and Profile & Accessibility Settings).
2. **Backend (`server.ts` + `server/` modules):** Express server with rate-limiting middleware, `scrypt` password hashing, HMAC-SHA256 bearer session verification, deterministic hybrid weighted career scoring engine (`server/scoring.ts`), and server-side Gemini AI integration (`server/ai.ts`) with strict JSON schema validation, Google Search grounding for Real-Time Career Intelligence, retry with exponential backoff, AI generation audit logs, and deterministic rule-based fallbacks.
3. **Database Blueprint (`supabase/schema.sql` & `supabase/seed.sql`):** Complete 17-table PostgreSQL schema with foreign keys, check constraints, indexes, and Supabase Row Level Security (RLS) policies, paired with a zero-friction Hackathon Demo server persistence store (`.data/careercompass.json`) so judges can evaluate every flow immediately.

## 2. Environment Variables
Copy `.env.example` and configure:
- `GEMINI_API_KEY`: Server-side Gemini API key (never exposed to browser code).
- `APP_URL`: Runtime deployment URL.
- `SESSION_SECRET` *(optional)*: Signing key for session tokens (auto-generated securely in memory if omitted).

## 3. Installation & Running Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. Click **Launch Hackathon Demo** to enter immediately as *Aarav Sharma* (1st-year CS student choosing between AI Engineer, Software Developer, and Data Analyst), or register a new student account.

## 4. Hybrid Career Matching Formula
Career compatibility is calculated transparently before any AI narrative is generated:
- **Interest Compatibility (35%)**
- **Skill Compatibility (30%)**
- **Career Goal Compatibility (20%)**
- **Education Compatibility (15%)**

Students can adjust these weights live in the **AI Career Results** or **Profile & Settings** views (automatically normalized to 100%). The AI never fabricates compatibility percentages or guarantees salary/job placement outcomes.

## 5. Accessibility & Inclusive Design (WCAG 2.1 AA)
- **Header Accessibility Drawer & Profile Controls:** Global toggles for High Contrast Mode, Large Readable Typography, and Reduced Motion, plus saved Learning Format and Workplace Environment accommodations passed into Roadmap generation.
- **Keyboard & Screen-Reader Support:** Skip-to-main-content links, high-visibility `:focus-visible` outlines, Escape-to-close navigation drawer, `aria-live="polite"` chat transcripts, `role="progressbar"` trackers, and screen-reader chart summaries.

## 6. Testing Checklist
- [x] Landing page CTA & Hackathon Demo instant login
- [x] Student registration, password hashing, and authenticated profile editing
- [x] Multi-step Career DNA Assessment (9 dimensions) submission and saved assessment history
- [x] Live configurable weighted career scoring (35/30/20/15) + AI explanation + fallback
- [x] Career Explorer catalog browsing, filtering, and bookmarking
- [x] Skill Gap Analyzer charts, proficiency updates, and priority detection
- [x] Multi-horizon Personalized Roadmap (`0-3 months`, `3-12 months`, `1-5 years`), custom milestones, and task completion toggles
- [x] Future Path Simulator 3-career comparison dashboard & trade-off analysis
- [x] Learning Hub resource filters and persisted course/project progress tracking
- [x] Real-Time Career Intelligence briefs with Search-grounded citation links + offline fallback
- [x] AI Resume & ATS Keyword Analyzer + scored Mock Interview simulator
- [x] AI Career Assistant with student context awareness & follow-up prompts
- [x] Career Clarity Score (`0-100`) & Accessibility / Accommodation controls

## 7. Deployment Instructions
1. Provision PostgreSQL / Supabase and apply `supabase/schema.sql` followed by `supabase/seed.sql`.
2. Build the production frontend bundle with `npm run build`.
3. Set `GEMINI_API_KEY` and `NODE_ENV=production` on the host, then start with `npm start`.

## 8. 3-Minute Hackathon Presentation Script
1. **The Problem (0:00–0:35):** Over 60% of first- and second-year college students pick courses and internships blindly between buzzword titles like AI Engineer, Software Developer, and Data Analyst without knowing how their actual strengths align.
2. **Meet CareerCompass AI (0:35–1:15):** Enter Hackathon Demo Mode as Aarav Sharma, a 1st-year CS student. Walk through his Career Clarity Score, Career DNA profile, and the **transparent weighted matching engine** (35% Interest, 30% Skill, 20% Goal, 15% Education).
3. **Signature Feature — Future Path Simulator (1:15–2:05):** Compare AI Engineer, Software Developer, and Data Analyst side-by-side across compatibility dimensions, technical vs. soft skill demands, starter projects, and honest trade-offs—without hyped salary promises.
4. **Actionable Execution (2:05–2:45):** Close skill gaps via the Learning Hub, build a multi-horizon Roadmap (`0-3m`, `3-12m`, `1-5y`), test resumes and mock interviews in the Resume & Interview Lab, and ask the context-aware AI Career Assistant what project to build this weekend.
5. **Closing (2:45–3:00):** CareerCompass AI turns career confusion into measurable, explainable, and accessible confidence.

## 9. Known Limitations & Future Improvements
- Live employer requisition feeds require connecting an external verified job-board partner API alongside Search-grounded industry briefs.
- Multi-user peer mentor matching and university advisor portals can be added atop the existing Supabase RLS schema.
