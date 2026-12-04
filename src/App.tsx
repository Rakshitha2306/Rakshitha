import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthScreen } from './components/AuthScreen.tsx';
import { CareerAssistantView } from './components/CareerAssistantView.tsx';
import { CareerDnaAssessmentView } from './components/CareerDnaAssessmentView.tsx';
import { CareerExplorerView } from './components/CareerExplorerView.tsx';
import { CareerIntelligenceView } from './components/CareerIntelligenceView.tsx';
import { CareerResultsView } from './components/CareerResultsView.tsx';
import { FuturePathSimulatorView } from './components/FuturePathSimulatorView.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { LearningHubView } from './components/LearningHubView.tsx';
import { OnboardingView } from './components/OnboardingView.tsx';
import { ProfileSettingsView } from './components/ProfileSettingsView.tsx';
import { ResumeInterviewView } from './components/ResumeInterviewView.tsx';
import { RoadmapView } from './components/RoadmapView.tsx';
import { SkillGapView } from './components/SkillGapView.tsx';
import { StudentDashboardView } from './components/StudentDashboardView.tsx';
import { WorkspaceShell } from './components/WorkspaceShell.tsx';
import { api, setAuthToken } from './lib/api.ts';
import type {
  AccessibilityPreferences,
  AppScreen,
  CareerCatalogItem,
  CareerDnaResponses,
  LearningStatus,
  MatchingWeights,
  RoadmapHorizon,
  StudentSkill,
  StudentWorkspace,
  StudyYear,
} from './types/career.ts';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('landing');
  const [workspace, setWorkspace] = useState<StudentWorkspace | null>(null);
  const [catalog, setCatalog] = useState<CareerCatalogItem[]>([]);
  const [skillsCatalog, setSkillsCatalog] = useState<
    { name: string; category: StudentSkill['category'] }[]
  >([]);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    api
      .getCatalog()
      .then((res) => {
        setCatalog(res.careers);
        setSkillsCatalog(res.skills);
      })
      .catch((err) => {
        console.error('Failed to load career catalog:', err);
      });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const a11y = workspace?.accessibility;
    root.classList.toggle('a11y-high-contrast', Boolean(a11y?.highContrast));
    root.classList.toggle('a11y-large-text', Boolean(a11y?.largeText));
    root.classList.toggle('a11y-reduced-motion', Boolean(a11y?.reducedMotion));
  }, [
    workspace?.accessibility?.highContrast,
    workspace?.accessibility?.largeText,
    workspace?.accessibility?.reducedMotion,
  ]);

  async function handleLaunchDemo() {
    setDemoLoading(true);
    try {
      const res = await api.startDemo();
      setAuthToken(res.token);
      setWorkspace(res.workspace);
      setScreen('dashboard');
    } finally {
      setDemoLoading(false);
    }
  }

  function handleAuthSuccess(ws: StudentWorkspace) {
    setWorkspace(ws);
    if (!ws.onboardingCompleted) {
      setScreen('onboarding');
    } else if (!ws.dna.completedAt) {
      setScreen('assessment');
    } else {
      setScreen('dashboard');
    }
  }

  function handleSignOut() {
    setAuthToken(null);
    setWorkspace(null);
    setScreen('landing');
  }

  async function handleSaveOnboarding(payload: {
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
  }) {
    const res = await api.updateWorkspace(payload);
    setWorkspace(res.workspace);
  }

  async function handleSubmitAssessment(dna: CareerDnaResponses) {
    const res = await api.submitAssessment(dna, workspace?.weights);
    setWorkspace(res.workspace);
    setScreen('results');
  }

  async function handleRecalculate(weights: MatchingWeights) {
    const res = await api.recalculateMatches(weights);
    setWorkspace(res.workspace);
  }

  async function handleSelectTarget(careerId: string, navigateTo?: AppScreen) {
    const res = await api.updateWorkspace({ targetCareerId: careerId });
    setWorkspace(res.workspace);
    if (navigateTo) setScreen(navigateTo);
  }

  async function handleToggleSave(careerId: string) {
    const res = await api.updateWorkspace({ toggleSaveCareerId: careerId });
    setWorkspace(res.workspace);
  }

  async function handleUpdateSkillProficiency(name: string, proficiency: number) {
    const res = await api.updateWorkspace({
      updateSkillProficiency: { name, proficiency },
    });
    setWorkspace(res.workspace);
  }

  async function handleSetLearningProgress(key: string, status: LearningStatus) {
    const res = await api.updateWorkspace({
      setLearningProgress: { key, status },
    });
    setWorkspace(res.workspace);
  }

  async function handleGenerateRoadmap(careerId: string) {
    const res = await api.generateRoadmap(careerId);
    setWorkspace(res.workspace);
  }

  async function handleSelectSavedRoadmap(roadmapId: string) {
    const res = await api.updateWorkspace({ selectRoadmapId: roadmapId });
    setWorkspace(res.workspace);
  }

  async function handleToggleTask(roadmapId: string, taskId: string) {
    const res = await api.updateWorkspace({
      toggleTask: { roadmapId, taskId },
    });
    setWorkspace(res.workspace);
  }

  async function handleAddCustomTask(
    roadmapId: string,
    title: string,
    horizon: RoadmapHorizon,
    skillObjective: string
  ) {
    const res = await api.updateWorkspace({
      addCustomTask: { roadmapId, title, horizon, skillObjective },
    });
    setWorkspace(res.workspace);
  }

  async function handleSimulate(careerIds: [string, string, string]) {
    const res = await api.simulatePaths(careerIds);
    setWorkspace(res.workspace);
  }

  async function handleFetchIntelligence(careerId: string) {
    const res = await api.fetchIntelligence(careerId);
    setWorkspace(res.workspace);
  }

  async function handleAnalyzeResume(
    careerId: string,
    resumeText: string,
    jobDescription?: string
  ) {
    const res = await api.analyzeResume(careerId, resumeText, jobDescription);
    setWorkspace(res.workspace);
  }

  async function handleEvaluateInterview(
    careerId: string,
    mode: 'Technical' | 'Behavioral' | 'Project Walkthrough',
    question: string,
    answer: string
  ) {
    const res = await api.evaluateInterview(careerId, mode, question, answer);
    setWorkspace(res.workspace);
  }

  async function handleAskAssistant(message: string) {
    const res = await api.askAssistant(message);
    setWorkspace(res.workspace);
  }

  async function handleUpdateProfile(patch: {
    fullName: string;
    college: string;
    branch: string;
    yearOfStudy: StudyYear;
    educationBackground: string;
    longTermGoals: string;
  }) {
    const res = await api.updateWorkspace(patch);
    setWorkspace(res.workspace);
  }

  async function handleUpdateAccessibility(
    patch: Partial<AccessibilityPreferences>
  ) {
    const res = await api.updateWorkspace({ accessibility: patch });
    setWorkspace(res.workspace);
  }

  async function handleResetDemo() {
    const res = await api.resetDemo();
    setWorkspace(res.workspace);
  }

  if (!workspace || screen === 'landing') {
    if (screen === 'auth') {
      return (
        <AuthScreen
          onBack={() => setScreen('landing')}
          onSuccess={handleAuthSuccess}
        />
      );
    }
    return (
      <LandingPage
        onLaunchDemo={() => void handleLaunchDemo()}
        onGoToAuth={() => setScreen('auth')}
        demoLoading={demoLoading}
      />
    );
  }

  const reduceMotion = workspace.accessibility.reducedMotion;

  return (
    <WorkspaceShell
      workspace={workspace}
      activeScreen={screen}
      onSelectScreen={setScreen}
      onUpdateAccessibility={handleUpdateAccessibility}
      onSignOut={handleSignOut}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
        >
          {screen === 'dashboard' && (
            <StudentDashboardView
              workspace={workspace}
              catalog={catalog}
              onNavigate={setScreen}
              onToggleTask={handleToggleTask}
            />
          )}

          {screen === 'onboarding' && (
            <OnboardingView
              workspace={workspace}
              availableSkills={skillsCatalog}
              onSaveOnboarding={handleSaveOnboarding}
              onProceedToAssessment={() => setScreen('assessment')}
            />
          )}

          {screen === 'assessment' && (
            <CareerDnaAssessmentView
              workspace={workspace}
              onSubmitAssessment={handleSubmitAssessment}
            />
          )}

          {screen === 'results' && (
            <CareerResultsView
              workspace={workspace}
              onRecalculate={handleRecalculate}
              onSelectTarget={handleSelectTarget}
              onToggleSave={handleToggleSave}
              onNavigate={setScreen}
            />
          )}

          {screen === 'explorer' && (
            <CareerExplorerView
              workspace={workspace}
              catalog={catalog}
              onToggleSave={handleToggleSave}
              onSelectTarget={handleSelectTarget}
            />
          )}

          {screen === 'skill-gaps' && (
            <SkillGapView
              workspace={workspace}
              catalog={catalog}
              onSelectTarget={(id) => handleSelectTarget(id)}
              onUpdateSkillProficiency={handleUpdateSkillProficiency}
              onNavigate={setScreen}
            />
          )}

          {screen === 'learning-hub' && (
            <LearningHubView
              workspace={workspace}
              catalog={catalog}
              onSetLearningProgress={handleSetLearningProgress}
              onNavigate={setScreen}
            />
          )}

          {screen === 'roadmap' && (
            <RoadmapView
              workspace={workspace}
              catalog={catalog}
              onGenerateRoadmap={handleGenerateRoadmap}
              onSelectSavedRoadmap={handleSelectSavedRoadmap}
              onToggleTask={handleToggleTask}
              onAddCustomTask={handleAddCustomTask}
            />
          )}

          {screen === 'simulator' && (
            <FuturePathSimulatorView
              workspace={workspace}
              catalog={catalog}
              onSimulate={handleSimulate}
              onSelectTarget={handleSelectTarget}
            />
          )}

          {screen === 'intelligence' && (
            <CareerIntelligenceView
              workspace={workspace}
              catalog={catalog}
              onFetchIntelligence={handleFetchIntelligence}
            />
          )}

          {screen === 'resume-interview' && (
            <ResumeInterviewView
              workspace={workspace}
              catalog={catalog}
              onAnalyzeResume={handleAnalyzeResume}
              onEvaluateInterview={handleEvaluateInterview}
            />
          )}

          {screen === 'assistant' && (
            <CareerAssistantView
              workspace={workspace}
              catalog={catalog}
              onAskAssistant={handleAskAssistant}
            />
          )}

          {screen === 'profile' && (
            <ProfileSettingsView
              workspace={workspace}
              catalog={catalog}
              onUpdateProfile={handleUpdateProfile}
              onUpdateWeights={handleRecalculate}
              onUpdateAccessibility={handleUpdateAccessibility}
              onNavigate={setScreen}
              onResetDemo={workspace.isDemo ? handleResetDemo : undefined}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </WorkspaceShell>
  );
}
