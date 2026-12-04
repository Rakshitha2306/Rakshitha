-- CareerCompass AI — PostgreSQL / Supabase Production Schema
-- Includes all 17 core tables, constraints, indexes, and Row Level Security (RLS) policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Student Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email TEXT NOT NULL UNIQUE,
  college TEXT DEFAULT '',
  branch TEXT DEFAULT '',
  year_of_study TEXT DEFAULT '1st Year' CHECK (year_of_study IN ('1st Year', '2nd Year', '3rd Year', 'Final Year', 'Recent Graduate')),
  education_background TEXT DEFAULT '',
  interests TEXT[] DEFAULT '{}',
  career_preferences TEXT[] DEFAULT '{}',
  long_term_goals TEXT DEFAULT '',
  target_career_id TEXT,
  weight_interest INT NOT NULL DEFAULT 35 CHECK (weight_interest BETWEEN 0 AND 100),
  weight_skill INT NOT NULL DEFAULT 30 CHECK (weight_skill BETWEEN 0 AND 100),
  weight_goal INT NOT NULL DEFAULT 20 CHECK (weight_goal BETWEEN 0 AND 100),
  weight_education INT NOT NULL DEFAULT 15 CHECK (weight_education BETWEEN 0 AND 100),
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT weights_sum_100 CHECK (weight_interest + weight_skill + weight_goal + weight_education = 100)
);

-- 2. Career DNA Assessments
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('in_progress', 'completed')),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_assessments_user ON assessments(user_id);

-- 3. Assessment Responses
CREATE TABLE IF NOT EXISTS assessment_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  dimension_key TEXT NOT NULL,
  numeric_value INT CHECK (numeric_value BETWEEN 1 AND 5),
  text_value TEXT,
  array_value TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_assessment_responses_assessment ON assessment_responses(assessment_id);

-- 4. Career Catalog
CREATE TABLE IF NOT EXISTS careers (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  domain TEXT NOT NULL,
  summary TEXT NOT NULL,
  ideal_branches TEXT[] DEFAULT '{}',
  interest_tags TEXT[] DEFAULT '{}',
  goal_tags TEXT[] DEFAULT '{}',
  typical_responsibilities TEXT[] DEFAULT '{}',
  project_ideas TEXT[] DEFAULT '{}',
  opportunities TEXT[] DEFAULT '{}',
  challenges_and_tradeoffs TEXT[] DEFAULT '{}',
  learning_requirements TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Skills Taxonomy
CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('Technical', 'Analytical', 'Communication', 'Domain')),
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. User Skills & Self-Reported Proficiency
CREATE TABLE IF NOT EXISTS user_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  proficiency INT NOT NULL CHECK (proficiency BETWEEN 1 AND 5),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, skill_id)
);
CREATE INDEX IF NOT EXISTS idx_user_skills_user ON user_skills(user_id);

-- 7. Structured Career Skill Requirements
CREATE TABLE IF NOT EXISTS career_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  career_id TEXT NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  required_level INT NOT NULL CHECK (required_level BETWEEN 1 AND 5),
  priority TEXT NOT NULL CHECK (priority IN ('Critical', 'Important', 'Helpful')),
  UNIQUE(career_id, skill_id)
);
CREATE INDEX IF NOT EXISTS idx_career_skills_career ON career_skills(career_id);

-- 8. Hybrid Career Recommendations
CREATE TABLE IF NOT EXISTS recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id) ON DELETE SET NULL,
  career_id TEXT NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  interest_score NUMERIC(5,2) NOT NULL CHECK (interest_score BETWEEN 0 AND 100),
  skill_score NUMERIC(5,2) NOT NULL CHECK (skill_score BETWEEN 0 AND 100),
  goal_score NUMERIC(5,2) NOT NULL CHECK (goal_score BETWEEN 0 AND 100),
  education_score NUMERIC(5,2) NOT NULL CHECK (education_score BETWEEN 0 AND 100),
  total_score NUMERIC(5,2) NOT NULL CHECK (total_score BETWEEN 0 AND 100),
  reasons TEXT[] DEFAULT '{}',
  strengths TEXT[] DEFAULT '{}',
  skill_gaps TEXT[] DEFAULT '{}',
  next_steps TEXT[] DEFAULT '{}',
  explanation_source TEXT NOT NULL DEFAULT 'ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_recommendations_user ON recommendations(user_id);

-- 9. Saved Roadmaps
CREATE TABLE IF NOT EXISTS roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  career_id TEXT NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_roadmaps_user ON roadmaps(user_id);

-- 10. Roadmap Tasks
CREATE TABLE IF NOT EXISTS roadmap_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_id UUID NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stage_title TEXT NOT NULL,
  timeframe TEXT NOT NULL,
  title TEXT NOT NULL,
  skill_objective TEXT NOT NULL,
  practical_project TEXT NOT NULL,
  recommended_resource TEXT NOT NULL,
  completion_criteria TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_roadmap_tasks_roadmap ON roadmap_tasks(roadmap_id);

-- 11. Assistant Conversations
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Career Mentor Session',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id);

-- 12. Assistant Messages
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  follow_up_questions TEXT[] DEFAULT '{}',
  source TEXT DEFAULT 'ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);

-- 13. Saved / Bookmarked Careers
CREATE TABLE IF NOT EXISTS saved_careers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  career_id TEXT NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, career_id)
);
CREATE INDEX IF NOT EXISTS idx_saved_careers_user ON saved_careers(user_id);

-- 14. Learning Resources Catalog
CREATE TABLE IF NOT EXISTS learning_resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  provider TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('Course', 'Project', 'Documentation', 'Certification')),
  skill_id TEXT REFERENCES skills(id) ON DELETE SET NULL,
  url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Career-to-Resource Mapping
CREATE TABLE IF NOT EXISTS career_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  career_id TEXT NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  resource_id TEXT NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
  UNIQUE(career_id, resource_id)
);

-- 16. Future Path Simulator Comparisons
CREATE TABLE IF NOT EXISTS career_comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  career_ids TEXT[] NOT NULL CHECK (array_length(career_ids, 1) = 3),
  difference_summary TEXT NOT NULL,
  comparison_payload JSONB NOT NULL,
  source TEXT NOT NULL DEFAULT 'ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_career_comparisons_user ON career_comparisons(user_id);

-- 17. AI Generation Metadata Logs
CREATE TABLE IF NOT EXISTS ai_generation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  provider TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'fallback', 'error')),
  latency_ms INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ai_logs_user ON ai_generation_logs(user_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE careers ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_careers ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generation_logs ENABLE ROW LEVEL SECURITY;

-- Public read-only catalog policies
CREATE POLICY "Public read careers" ON careers FOR SELECT USING (true);
CREATE POLICY "Public read skills" ON skills FOR SELECT USING (true);
CREATE POLICY "Public read career_skills" ON career_skills FOR SELECT USING (true);
CREATE POLICY "Public read learning_resources" ON learning_resources FOR SELECT USING (true);
CREATE POLICY "Public read career_resources" ON career_resources FOR SELECT USING (true);

-- Strict owner-only policies for all student records
CREATE POLICY "Users manage own profile" ON profiles FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users manage own assessments" ON assessments FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own responses" ON assessment_responses FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own user_skills" ON user_skills FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own recommendations" ON recommendations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own roadmaps" ON roadmaps FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own roadmap_tasks" ON roadmap_tasks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own conversations" ON conversations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own messages" ON messages FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own saved_careers" ON saved_careers FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own comparisons" ON career_comparisons FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users view own ai_logs" ON ai_generation_logs FOR SELECT USING (auth.uid() = user_id);
