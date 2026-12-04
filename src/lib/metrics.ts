import type { UserProfile } from '../types/career.ts';

export interface CareerMetrics {
  clarityScore: number;
  readinessScore: number;
  roadmapPercent: number;
  completedMilestones: number;
  totalMilestones: number;
  learningPercent: number;
  completedLearning: number;
  totalLearning: number;
  skillCoveragePercent: number;
  criticalGapsCount: number;
}

export function computeCareerMetrics(profile: UserProfile): CareerMetrics {
  const hasAssessment = Boolean(profile.assessment.completedAt);
  const hasRecommendations = profile.recommendations.length > 0;
  const hasTarget =
    Boolean(profile.targetRole) &&
    profile.targetRole !== 'Target Role Not Selected Yet';

  const totalMilestones = profile.roadmap.length;
  const completedMilestones = profile.roadmap.filter((m) => m.completed).length;
  const roadmapPercent =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

  const totalLearning = profile.learningHub.length;
  const completedLearning = profile.learningHub.filter(
    (l) => l.status === 'completed'
  ).length;
  const inProgressLearning = profile.learningHub.filter(
    (l) => l.status === 'in_progress'
  ).length;
  const learningPercent =
    totalLearning > 0
      ? Math.round(
          ((completedLearning + inProgressLearning * 0.4) / totalLearning) * 100
        )
      : 0;

  let skillCoveragePercent = 0;
  if (profile.skills.length > 0) {
    const ratioSum = profile.skills.reduce((acc, s) => {
      const denom = Math.max(1, s.targetLevel);
      return acc + Math.min(1, s.currentLevel / denom);
    }, 0);
    skillCoveragePercent = Math.round((ratioSum / profile.skills.length) * 100);
  }

  const criticalGapsCount = profile.skills.filter(
    (s) => s.targetLevel - s.currentLevel >= 2
  ).length;

  // Clarity Score derives transparently from real profile milestones
  let clarityScore = 15;
  if (hasAssessment) clarityScore += 30;
  if (hasRecommendations) clarityScore += 20;
  if (hasTarget) clarityScore += 15;
  if (profile.skills.length > 0) clarityScore += 10;
  if (profile.roadmap.length > 0) clarityScore += 10;
  clarityScore = Math.min(100, clarityScore);

  // Job Readiness Score blends skill coverage (55%), roadmap execution (25%), and resume/learning prep (20%)
  const latestAts = profile.resumeAnalyses[0]?.atsScore ?? 0;
  const readinessScore =
    profile.skills.length === 0
      ? 0
      : Math.round(
          skillCoveragePercent * 0.55 +
            roadmapPercent * 0.25 +
            (latestAts > 0 ? latestAts * 0.2 : learningPercent * 0.2)
        );

  return {
    clarityScore,
    readinessScore: Math.min(100, readinessScore),
    roadmapPercent,
    completedMilestones,
    totalMilestones,
    learningPercent,
    completedLearning,
    totalLearning,
    skillCoveragePercent,
    criticalGapsCount,
  };
}
