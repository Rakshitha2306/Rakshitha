import type { UserProfile } from '../src/types/career.ts';

export function createDemoProfile(): UserProfile {
  const now = new Date().toISOString();
  return {
    id: 'demo-maya-lin',
    name: 'Maya Lin',
    email: 'maya.lin@demo.vantageclarity.app',
    headline: 'Product & Data Analyst · Exploring AI Product Management',
    avatarUrl: '/src/assets/images/avatar_demo_user_1796361654245.jpg',
    isDemo: true,
    targetRole: 'AI Product Manager',
    assessment: {
      stage: 'working_professional',
      education: 'B.S. in Economics & Applied Statistics',
      yearsExperience: 3,
      currentRole: 'Product Data Analyst',
      location: 'San Francisco, CA / Hybrid',
      workStyle: [
        'Cross-functional collaboration',
        'Analytical problem framing',
        'Strategic roadmapping',
      ],
      interests: [
        'Applied Generative AI',
        'User Behavior & Experimentation',
        'Product Strategy',
        'Human-Computer Interaction',
      ],
      values: [
        'High-impact decision ownership',
        'Continuous technical learning',
        'Clear growth trajectory',
      ],
      preferredIndustries: [
        'Enterprise SaaS',
        'Developer Tools',
        'Productivity & Knowledge Work',
      ],
      weeklyLearningHours: 8,
      targetTimelineMonths: 9,
      careerGoalStatement:
        'Transition from analyzing product metrics into owning AI-native product strategy, user discovery, and model evaluation lifecycles.',
      completedAt: now,
    },
    profileAnalysis: {
      archetype: 'Analytical Strategist',
      summary:
        'You combine strong quantitative rigor in experimentation and SQL telemetry with an instinct for translating user friction into product hypotheses. Your strongest leverage point is bridging engineering feasibility with measurable business outcomes.',
      topStrengths: [
        'Experiment design, funnel diagnostics, and causal metric modeling',
        'Translating ambiguous stakeholder questions into structured decision frameworks',
        'Hands-on fluency with product telemetry and user cohort segmentation',
      ],
      blindSpots: [
        'Limited end-to-end ownership of PRDs, go-to-market launches, and pricing',
        'Need deeper practical literacy in LLM evaluation harnesses, RAG trade-offs, and prompt latency budgets',
        'Executive storytelling around product trade-offs under uncertainty',
      ],
      marketPositioning:
        'Organizations hiring AI Product Managers strongly favor former data/product analysts who can define rigorous evaluation metrics rather than treating AI features as black boxes.',
      generatedAt: now,
    },
    recommendations: [
      {
        id: 'rec-ai-pm',
        title: 'AI Product Manager',
        matchScore: 93,
        salaryRange: '$155,000 – $205,000',
        growthOutlook: '+28% projected 5-year demand',
        demandLevel: 'Very High',
        whyItMatches:
          'Directly leverages your 3 years of product experimentation and metric modeling while channeling your interest in applied AI and strategic ownership.',
        hiddenStrengthLeveraged:
          'Evaluation rigor — most generalist PMs struggle to design quantitative LLM quality rubrics, which aligns directly with your statistics background.',
        keyOpportunities: [
          'B2B workflow automation copilots',
          'AI observability & evaluation platforms',
          'Internal enterprise productivity tooling',
        ],
        requiredSkills: [
          'Product Strategy & PRDs',
          'LLM Evaluation & Evals',
          'SQL & Experimentation',
          'Stakeholder Alignment',
          'UX Prototyping',
        ],
        transitionDifficulty: 'Moderate Pivot',
      },
      {
        id: 'rec-growth-pm',
        title: 'Growth Product Manager',
        matchScore: 89,
        salaryRange: '$145,000 – $190,000',
        growthOutlook: '+19% steady SaaS demand',
        demandLevel: 'High',
        whyItMatches:
          'Closest natural bridge from Product Data Analyst; centers on activation loops, onboarding experiments, and retention levers.',
        hiddenStrengthLeveraged:
          'Cohort diagnostics and A/B test velocity give you immediate credibility with growth engineering squads.',
        keyOpportunities: [
          'Product-led growth (PLG) SaaS startups',
          'Self-serve monetization & pricing teams',
        ],
        requiredSkills: [
          'Funnel Optimization',
          'A/B Testing',
          'Lifecycle Messaging',
          'SQL & Telemetry',
        ],
        transitionDifficulty: 'Direct Fit',
      },
      {
        id: 'rec-analytics-lead',
        title: 'Senior Product Analytics Lead',
        matchScore: 86,
        salaryRange: '$140,000 – $182,000',
        growthOutlook: '+16% steady demand',
        demandLevel: 'High',
        whyItMatches:
          'Maximizes your core quantitative foundation while elevating you into strategic decision advisory alongside VP Product leadership.',
        hiddenStrengthLeveraged:
          'Ability to synthesize noisy telemetry into clear quarterly product bets.',
        keyOpportunities: [
          'Series B–D SaaS analytics teams',
          'Marketplace & fintech experimentation orgs',
        ],
        requiredSkills: [
          'Causal Inference',
          'dbt & Data Modeling',
          'Executive Storytelling',
          'Metric Governance',
        ],
        transitionDifficulty: 'Direct Fit',
      },
      {
        id: 'rec-solutions-architect',
        title: 'AI Solutions Strategist',
        matchScore: 81,
        salaryRange: '$138,000 – $178,000',
        growthOutlook: '+31% rapid enterprise adoption',
        demandLevel: 'Emerging',
        whyItMatches:
          'Pairs consultative problem framing with hands-on AI workflow prototyping for enterprise customers.',
        hiddenStrengthLeveraged:
          'Economics & communication skills help translate technical feasibility into ROI cases.',
        keyOpportunities: [
          'Cloud & AI platform partner teams',
          'Enterprise AI transformation consultancies',
        ],
        requiredSkills: [
          'API & RAG Architecture',
          'ROI Modeling',
          'Customer Discovery',
          'Technical Presentations',
        ],
        transitionDifficulty: 'Moderate Pivot',
      },
      {
        id: 'rec-ux-quant',
        title: 'Quantitative UX Researcher',
        matchScore: 77,
        salaryRange: '$132,000 – $172,000',
        growthOutlook: '+14% specialized demand',
        demandLevel: 'High',
        whyItMatches:
          'Unites behavioral statistics with human-computer interaction research to shape intuitive AI interfaces.',
        hiddenStrengthLeveraged:
          'Survey psychometrics paired with behavioral log analysis.',
        keyOpportunities: [
          'Human-AI interaction research labs',
          'Design-led productivity suites',
        ],
        requiredSkills: [
          'Survey Design',
          'Behavioral Log Analysis',
          'Usability Benchmarking',
          'R / Python',
        ],
        transitionDifficulty: 'Moderate Pivot',
      },
    ],
    skills: [
      {
        id: 'sk-sql',
        name: 'SQL & Experimentation',
        category: 'analytical',
        currentLevel: 5,
        targetLevel: 5,
        marketDemand: 'Core',
        priority: 'Strength',
      },
      {
        id: 'sk-prd',
        name: 'Product Strategy & PRDs',
        category: 'domain',
        currentLevel: 3,
        targetLevel: 5,
        marketDemand: 'High',
        priority: 'Critical',
      },
      {
        id: 'sk-evals',
        name: 'LLM Evaluation & Prompt Evals',
        category: 'technical',
        currentLevel: 2,
        targetLevel: 4,
        marketDemand: 'Rising',
        priority: 'Critical',
      },
      {
        id: 'sk-stakeholder',
        name: 'Cross-Functional Leadership',
        category: 'leadership',
        currentLevel: 3,
        targetLevel: 4,
        marketDemand: 'Core',
        priority: 'Moderate',
      },
      {
        id: 'sk-ux',
        name: 'AI UX & Prototyping',
        category: 'domain',
        currentLevel: 2,
        targetLevel: 4,
        marketDemand: 'High',
        priority: 'Critical',
      },
      {
        id: 'sk-rag',
        name: 'RAG & Context Architecture',
        category: 'technical',
        currentLevel: 2,
        targetLevel: 4,
        marketDemand: 'Rising',
        priority: 'Moderate',
      },
    ],
    roadmap: [
      {
        id: 'rm-1',
        horizon: 'short_term',
        timeframeLabel: 'Months 1–3',
        title: 'Ship an Internal AI Feature Spec & Eval Rubric',
        description:
          'Partner with your current product squad to author a complete PRD for an AI-assisted workflow and build a 50-case golden evaluation dataset.',
        skillsTargeted: ['Product Strategy & PRDs', 'LLM Evaluation & Prompt Evals'],
        deliverableProject: 'Published PRD + Automated Eval Scorecard',
        recommendedCert: 'Reforge AI Product Foundations',
        completed: true,
      },
      {
        id: 'rm-2',
        horizon: 'short_term',
        timeframeLabel: 'Months 1–3',
        title: 'Build a Working RAG Prototype with Latency Telemetry',
        description:
          'Create a lightweight domain Q&A prototype comparing chunking strategies, grounding precision, and cost-per-query metrics.',
        skillsTargeted: ['RAG & Context Architecture', 'AI UX & Prototyping'],
        deliverableProject: 'Interactive AI Prototype + Cost/Quality Matrix',
        completed: false,
      },
      {
        id: 'rm-3',
        horizon: 'medium_term',
        timeframeLabel: 'Months 4–6',
        title: 'Lead User Discovery & Product Discovery Sprints',
        description:
          'Conduct 12 structured customer interviews, synthesize friction clusters, and present a quarterly opportunity tree to product leadership.',
        skillsTargeted: ['Cross-Functional Leadership', 'Product Strategy & PRDs'],
        deliverableProject: 'Opportunity Solution Tree & Discovery Deck',
        recommendedCert: 'Pragmatic Institute Build & Focus',
        completed: false,
      },
      {
        id: 'rm-4',
        horizon: 'medium_term',
        timeframeLabel: 'Months 7–12',
        title: 'Execute Internal PM Shadowing or Associate PM Transition',
        description:
          'Own a scoped product surface end-to-end from backlog prioritization to post-launch retention review, assembling 2 deep portfolio case studies.',
        skillsTargeted: ['Product Strategy & PRDs', 'Cross-Functional Leadership'],
        deliverableProject: '2 End-to-End Case Studies + Target Interview Prep',
        completed: false,
      },
      {
        id: 'rm-5',
        horizon: 'long_term',
        timeframeLabel: 'Years 1–3',
        title: 'Own Core AI Product Line & Monetization Strategy',
        description:
          'Scale from Associate/AI PM to owning a multi-squad AI capability with P&L accountability, enterprise trust controls, and model routing strategy.',
        skillsTargeted: ['Product Strategy & PRDs', 'RAG & Context Architecture'],
        deliverableProject: 'Multi-Quarter Product Strategy & Revenue Impact',
        completed: false,
      },
      {
        id: 'rm-6',
        horizon: 'long_term',
        timeframeLabel: 'Years 3–5',
        title: 'Group Product Manager / Head of Applied AI Product',
        description:
          'Mentor a pod of product managers, define platform-wide AI safety and evaluation governance, and shape multi-year product vision.',
        skillsTargeted: ['Cross-Functional Leadership'],
        deliverableProject: 'Org-Wide AI Product Playbook',
        completed: false,
      },
    ],
    learningHub: [
      {
        id: 'lr-1',
        title: 'Evaluating LLM Applications: Systematic Evals in Practice',
        provider: 'DeepLearning.AI',
        type: 'Course',
        targetSkill: 'LLM Evaluation & Prompt Evals',
        duration: '6 hours',
        level: 'Intermediate',
        status: 'completed',
        reason: 'Turns your analytics background into an unfair advantage for AI product roles.',
      },
      {
        id: 'lr-2',
        title: 'Writing High-Signal Product Requirement Documents (PRDs)',
        provider: 'Reforge',
        type: 'Course',
        targetSkill: 'Product Strategy & PRDs',
        duration: '8 hours',
        level: 'Intermediate',
        status: 'in_progress',
        reason: 'Closes your highest-priority gap in structured product ownership.',
      },
      {
        id: 'lr-3',
        title: 'Capstone: Design & Benchmark a Customer Support Copilot',
        provider: 'Vantage Practice Lab',
        type: 'Project',
        targetSkill: 'AI UX & Prototyping',
        duration: '12 hours',
        level: 'Intermediate',
        status: 'not_started',
        reason: 'Gives you a tangible artifact to walk through during PM interviews.',
      },
      {
        id: 'lr-4',
        title: 'AI Product Management Specialization',
        provider: 'Duke University / Coursera',
        type: 'Certification',
        targetSkill: 'RAG & Context Architecture',
        duration: '4 weeks',
        level: 'Intermediate',
        status: 'not_started',
        reason: 'Provides recognized credentialing for career transition applications.',
      },
    ],
    resumeAnalyses: [
      {
        id: 'res-1',
        targetRole: 'AI Product Manager',
        atsScore: 76,
        matchedKeywords: [
          'A/B Testing',
          'SQL',
          'Product Telemetry',
          'Cohort Analysis',
          'Cross-functional',
        ],
        missingKeywords: [
          'Product Roadmap',
          'LLM Evaluation',
          'PRD',
          'Go-to-Market',
          'User Discovery',
        ],
        strengths: [
          'Quantified impact metrics across onboarding conversion and retention analyses',
          'Clear progression within data-informed product teams',
        ],
        improvements: [
          {
            section: 'Experience Bullets',
            issue: 'Bullets emphasize reporting outputs rather than product decisions driven.',
            suggestion:
              'Lead with the product hypothesis, decision influenced, and downstream revenue/retention impact.',
          },
          {
            section: 'Skills Summary',
            issue: 'Missing explicit AI product lifecycle terminology.',
            suggestion:
              'Add evaluation frameworks, prompt experimentation, and human-in-the-loop UX workflows where practiced.',
          },
        ],
        rewrittenBullets: [
          'Defined activation funnel telemetry and partnered with PM/Engineering to ship guided onboarding, lifting 14-day retention by 11.4%.',
          'Designed a 60-prompt evaluation rubric measuring hallucination rate and latency across customer support workflows, cutting manual QA cycles by 35%.',
        ],
        analyzedAt: now,
      },
    ],
    interviewQuestions: [
      {
        id: 'iq-1',
        category: 'Strategy',
        question:
          'How would you define success metrics and guardrails for a new AI summarizing assistant inside a B2B workspace tool?',
        whatInterviewersLookFor:
          'Distinguishing adoption vanity metrics from time-saved, edit-rate/acceptance rate, hallucination guardrails, and latency SLAs.',
      },
      {
        id: 'iq-2',
        category: 'Behavioral',
        question:
          'Tell me about a time your data contradicted a senior stakeholder’s product intuition. How did you handle the alignment?',
        whatInterviewersLookFor:
          'Empathy, clarity of evidence, framing trade-offs without defensiveness, and concrete product outcome.',
      },
      {
        id: 'iq-3',
        category: 'Technical',
        question:
          'When deciding between fine-tuning a smaller model versus using retrieval-augmented generation (RAG), what trade-offs do you weigh?',
        whatInterviewersLookFor:
          'Freshness of knowledge, cost, latency, maintenance overhead, and evaluation accuracy.',
      },
    ],
    marketReport: null,
    mentorMessages: [
      {
        id: 'msg-welcome',
        role: 'assistant',
        content:
          'Welcome back, Maya. Based on your profile as an Analytical Strategist, your strongest path into AI Product Management is leaning into evaluation rigor and product discovery—not starting over from scratch. What would you like to work through today: comparing your top career matches, prioritizing your 90-day roadmap, or preparing for PM interviews?',
        timestamp: now,
      },
    ],
    updatedAt: now,
  };
}

export function createFreshUserProfile(id: string, name: string, email: string): UserProfile {
  const now = new Date().toISOString();
  return {
    id,
    name,
    email,
    headline: 'Defining Career Direction',
    isDemo: false,
    targetRole: 'Target Role Not Selected Yet',
    assessment: {
      stage: 'working_professional',
      education: '',
      yearsExperience: 1,
      currentRole: '',
      location: 'Remote / Flexible',
      workStyle: [],
      interests: [],
      values: [],
      preferredIndustries: [],
      weeklyLearningHours: 6,
      targetTimelineMonths: 6,
      careerGoalStatement: '',
      completedAt: null,
    },
    profileAnalysis: null,
    recommendations: [],
    skills: [],
    roadmap: [],
    learningHub: [],
    resumeAnalyses: [],
    interviewQuestions: [],
    marketReport: null,
    mentorMessages: [
      {
        id: 'msg-init',
        role: 'assistant',
        content: `Hello ${name}. I am your AI Career Mentor. Start by completing your Career Discovery Assessment so I can map your hidden strengths, top career paths, and a tailored roadmap—or ask me any career question right away.`,
        timestamp: now,
      },
    ],
    updatedAt: now,
  };
}
