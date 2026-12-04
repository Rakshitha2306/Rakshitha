-- CareerCompass AI — Sample Seed Data for Careers, Skills & Learning Resources

INSERT INTO skills (id, name, category, description) VALUES
  ('sk-python', 'Python Programming', 'Technical', 'Scripting, data structures, and backend/ML automation'),
  ('sk-dsa', 'Data Structures & Algorithms', 'Technical', 'Problem solving, algorithmic complexity, and coding fluency'),
  ('sk-ml', 'Machine Learning & Model Eval', 'Technical', 'Supervised learning, evaluation metrics, and LLM workflows'),
  ('sk-sql', 'SQL & Data Modeling', 'Analytical', 'Relational querying, schema design, and funnel metrics'),
  ('sk-stats', 'Probability & Statistics', 'Analytical', 'Hypothesis testing, distributions, and causal reasoning'),
  ('sk-git', 'Git & Software Architecture', 'Technical', 'Version control, modular APIs, and testing practices'),
  ('sk-viz', 'Data Visualization & BI', 'Analytical', 'Communicating quantitative findings via charts and dashboards'),
  ('sk-comm', 'Technical Communication', 'Communication', 'Explaining trade-offs clearly to peers and stakeholders'),
  ('sk-ux', 'Human-Centered Design & Prototyping', 'Domain', 'User research, wireframing, and interface accessibility'),
  ('sk-cloud', 'Cloud & CI/CD Foundations', 'Technical', 'Containers, deployment pipelines, and observability')
ON CONFLICT (id) DO NOTHING;

INSERT INTO careers (id, slug, title, domain, summary, ideal_branches, interest_tags, goal_tags, typical_responsibilities, project_ideas, opportunities, challenges_and_tradeoffs, learning_requirements) VALUES
  (
    'car-ai-engineer',
    'ai-engineer',
    'AI Engineer',
    'Applied AI & Systems',
    'Designs, integrates, and evaluates machine learning and LLM-powered applications inside production software.',
    ARRAY['Computer Science', 'Data Science', 'Electronics', 'Mathematics'],
    ARRAY['Artificial Intelligence', 'Mathematical Modeling', 'Building Intelligent Systems'],
    ARRAY['Build AI products', 'Work at the frontier of ML', 'Technical R&D'],
    ARRAY['Build RAG and structured-output AI pipelines', 'Design offline & online model evaluation suites', 'Optimize latency, reliability, and guardrails'],
    ARRAY['Course Lecture Q&A Copilot with Citations', 'Resume-to-Role Semantic Gap Evaluator'],
    ARRAY['Strong demand across software, healthcare, and developer tooling teams', 'High leverage for builders who combine coding with evaluation rigor'],
    ARRAY['Rapidly changing tooling requires continuous learning', 'Debugging non-deterministic model outputs demands patience and testing discipline'],
    'Strong Python, API engineering, probability fundamentals, and practical evaluation experience.'
  ),
  (
    'car-swe',
    'software-developer',
    'Software Developer',
    'Core Engineering',
    'Architects, builds, tests, and maintains reliable web, mobile, and distributed backend software systems.',
    ARRAY['Computer Science', 'Information Technology', 'Software Engineering', 'ECE'],
    ARRAY['Systems Building', 'Full-Stack Web', 'Problem Solving'],
    ARRAY['Ship user-facing products', 'Master software architecture', 'Internship readiness'],
    ARRAY['Design modular backend APIs and frontend interfaces', 'Write automated unit and integration tests', 'Collaborate in code reviews and sprint planning'],
    ARRAY['Campus Study Group Scheduler with Real-Time Sync', 'Personal Finance Ledger with REST API'],
    ARRAY['Broadest entry-level internship and new-grad hiring funnel across industries', 'Clear engineering progression from IC to Staff/Architect'],
    ARRAY['Can involve maintaining legacy codebases and resolving production bugs', 'Requires consistent DSA practice alongside full-stack shipping'],
    'Fluency in one backend & frontend stack, Git workflows, relational databases, and core DSA.'
  ),
  (
    'car-data-analyst',
    'data-analyst',
    'Data Analyst',
    'Analytics & Decision Science',
    'Transforms raw product, operational, or business datasets into clear metrics, experiments, and actionable recommendations.',
    ARRAY['Computer Science', 'Statistics', 'Economics', 'Business Analytics'],
    ARRAY['Pattern Discovery', 'Quantitative Storytelling', 'Experimentation'],
    ARRAY['Drive business decisions with data', 'Bridge analytics and product', 'Structured problem solving'],
    ARRAY['Write SQL queries and build self-serve metric dashboards', 'Analyze funnel conversion and A/B test outcomes', 'Present insights to product and operations teams'],
    ARRAY['Student Retention & Course Load Funnel Explorer', 'Public Transit Delay Pattern Dashboard'],
    ARRAY['Accessible entry point for analytical students without deep systems engineering background', 'Direct pathway into Product Analytics, Data Science, or Product Management'],
    ARRAY['Stakeholder requests can occasionally feel repetitive without strong product framing', 'Requires translating messy real-world data into clean definitions'],
    'High proficiency in SQL, spreadsheet/BI visualization, descriptive statistics, and Python/R basics.'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO career_skills (career_id, skill_id, required_level, priority) VALUES
  ('car-ai-engineer', 'sk-python', 5, 'Critical'),
  ('car-ai-engineer', 'sk-ml', 4, 'Critical'),
  ('car-ai-engineer', 'sk-stats', 4, 'Important'),
  ('car-ai-engineer', 'sk-git', 4, 'Important'),
  ('car-ai-engineer', 'sk-comm', 3, 'Helpful'),
  ('car-swe', 'sk-dsa', 4, 'Critical'),
  ('car-swe', 'sk-git', 5, 'Critical'),
  ('car-swe', 'sk-sql', 4, 'Important'),
  ('car-swe', 'sk-cloud', 3, 'Important'),
  ('car-swe', 'sk-comm', 4, 'Important'),
  ('car-data-analyst', 'sk-sql', 5, 'Critical'),
  ('car-data-analyst', 'sk-stats', 4, 'Critical'),
  ('car-data-analyst', 'sk-viz', 4, 'Critical'),
  ('car-data-analyst', 'sk-python', 3, 'Important'),
  ('car-data-analyst', 'sk-comm', 4, 'Important')
ON CONFLICT (career_id, skill_id) DO NOTHING;

INSERT INTO learning_resources (id, title, provider, resource_type, skill_id, url) VALUES
  ('res-py-1', 'CS50P: Introduction to Programming with Python', 'Harvard / edX', 'Course', 'sk-python', 'https://cs50.harvard.edu/python/'),
  ('res-ml-1', 'Machine Learning Specialization', 'DeepLearning.AI', 'Course', 'sk-ml', 'https://www.deeplearning.ai/'),
  ('res-sql-1', 'SQLBolt Interactive Query Exercises', 'SQLBolt', 'Documentation', 'sk-sql', 'https://sqlbolt.com/'),
  ('res-dsa-1', 'NeetCode Roadmap for Core Algorithms', 'NeetCode', 'Project', 'sk-dsa', 'https://neetcode.io/'),
  ('res-git-1', 'Full Stack Open: Modern Web & APIs', 'University of Helsinki', 'Course', 'sk-git', 'https://fullstackopen.com/en/')
ON CONFLICT (id) DO NOTHING;
