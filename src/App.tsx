import { useState } from 'react';
import { AppShell } from './components/AppShell.tsx';
import { AuthGate } from './components/AuthGate.tsx';
import { CareerDiscoveryView } from './components/CareerDiscoveryView.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { LearningHubView } from './components/LearningHubView.tsx';
import { MarketIntelligenceView } from './components/MarketIntelligenceView.tsx';
import { MentorChatView } from './components/MentorChatView.tsx';
import { ResumeInterviewView } from './components/ResumeInterviewView.tsx';
import { RoadmapView } from './components/RoadmapView.tsx';
import { SkillGapView } from './components/SkillGapView.tsx';
import { api, setAuthToken } from './lib/api.ts';
import type {
  CareerAssessment,
  LearningStatus,
  UserProfile,
  WorkspaceSection,
} from './types/career.ts';

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('dashboard');
  const [resettingDemo, setResettingDemo] = useState(false);

  function handleAuthenticated(nextProfile: UserProfile) {
    setProfile(nextProfile);
    setActiveSection(
      nextProfile.recommendations.length > 0 ? 'dashboard' : 'discovery'
    );
  }

  function handleSignOut() {
    setAuthToken(null);
    setProfile(null);
    setActiveSection('dashboard');
  }

  async function handleResetDemo() {
    setResettingDemo(true);
    try {
      const res = await api.resetDemo();
      setProfile(res.profile);
    } finally {
      setResettingDemo(false);
    }
  }

  async function handleToggleMilestone(milestoneId: string) {
    const res = await api.updateWorkspace({ toggleMilestoneId: milestoneId });
    setProfile(res.profile);
  }

  async function handleSelectTargetRole(roleTitle: string) {
    const res = await api.updateWorkspace({ targetRole: roleTitle });
    setProfile(res.profile);
  }

  async function handleRunDiscovery(
    assessment: CareerAssessment,
    skillNames: string[]
  ) {
    const res = await api.discoverCareer(assessment, skillNames);
    setProfile(res.profile);
  }

  async function handleRunSkillGapAnalysis(targetRole: string): Promise<string> {
    const res = await api.analyzeSkillGaps(targetRole);
    setProfile(res.profile);
    return res.summary;
  }

  async function handleUpdateSkillLevel(skillId: string, level: number) {
    const res = await api.updateWorkspace({
      updateSkill: { id: skillId, currentLevel: level },
    });
    setProfile(res.profile);
  }

  async function handleRegenerateRoadmap(targetRole: string) {
    const res = await api.generateRoadmap(targetRole);
    setProfile(res.profile);
  }

  async function handleSendMentorMessage(message: string) {
    const res = await api.sendMentorMessage(message);
    setProfile(res.profile);
  }

  async function handleFetchMarketIntelligence(role: string, location: string) {
    const res = await api.fetchMarketIntelligence(role, location);
    setProfile(res.profile);
  }

  async function handleAnalyzeResume(
    resumeText: string,
    jobDescription: string,
    targetRole: string
  ) {
    const res = await api.analyzeResume(resumeText, jobDescription, targetRole);
    setProfile(res.profile);
  }

  async function handleGenerateInterviewQuestions(
    category: 'Behavioral' | 'Technical' | 'Strategy',
    targetRole: string
  ) {
    const res = await api.generateInterviewQuestions(category, targetRole);
    setProfile(res.profile);
  }

  async function handleEvaluateInterviewAnswer(
    questionId: string,
    answer: string
  ) {
    const res = await api.evaluateInterviewAnswer(questionId, answer);
    setProfile(res.profile);
  }

  async function handleUpdateLearningStatus(id: string, status: LearningStatus) {
    const res = await api.updateWorkspace({ updateLearning: { id, status } });
    setProfile(res.profile);
  }

  async function handleRefreshLearningHub() {
    const res = await api.refreshLearningHub();
    setProfile(res.profile);
  }

  if (!profile) {
    return <AuthGate onAuthenticated={handleAuthenticated} />;
  }

  return (
    <AppShell
      profile={profile}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onSignOut={handleSignOut}
      onResetDemo={profile.isDemo ? handleResetDemo : undefined}
      resettingDemo={resettingDemo}
    >
      {activeSection === 'dashboard' && (
        <DashboardView
          profile={profile}
          onNavigate={setActiveSection}
          onToggleMilestone={handleToggleMilestone}
          onSelectTargetRole={handleSelectTargetRole}
        />
      )}

      {activeSection === 'discovery' && (
        <CareerDiscoveryView
          profile={profile}
          onRunDiscovery={handleRunDiscovery}
          onSelectTargetRole={handleSelectTargetRole}
        />
      )}

      {activeSection === 'skill-gaps' && (
        <SkillGapView
          profile={profile}
          onRunSkillGapAnalysis={handleRunSkillGapAnalysis}
          onUpdateSkillLevel={handleUpdateSkillLevel}
        />
      )}

      {activeSection === 'roadmap' && (
        <RoadmapView
          profile={profile}
          onToggleMilestone={handleToggleMilestone}
          onRegenerateRoadmap={handleRegenerateRoadmap}
        />
      )}

      {activeSection === 'mentor' && (
        <MentorChatView
          profile={profile}
          onSendMessage={handleSendMentorMessage}
        />
      )}

      {activeSection === 'intelligence' && (
        <MarketIntelligenceView
          profile={profile}
          onFetchIntelligence={handleFetchMarketIntelligence}
        />
      )}

      {activeSection === 'resume-interview' && (
        <ResumeInterviewView
          profile={profile}
          onAnalyzeResume={handleAnalyzeResume}
          onGenerateQuestions={handleGenerateInterviewQuestions}
          onEvaluateAnswer={handleEvaluateInterviewAnswer}
        />
      )}

      {activeSection === 'learning' && (
        <LearningHubView
          profile={profile}
          onUpdateStatus={handleUpdateLearningStatus}
          onRefreshRecommendations={handleRefreshLearningHub}
        />
      )}
    </AppShell>
  );
}
