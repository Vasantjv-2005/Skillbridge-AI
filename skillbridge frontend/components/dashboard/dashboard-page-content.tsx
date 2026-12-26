"use client";

import * as React from "react";
import {
  FileText,
  GitCompareArrows,
  Map,
  SlidersHorizontal,
  Sparkles,
  Target,
  User,
} from "lucide-react";

import { APP_ROUTES } from "@/constants/routes";
import { useDemoUser } from "@/hooks/use-demo-user";
import {
  DEMO_CAREERS,
  DEMO_CAREER_RECOMMENDATIONS,
} from "@/features/careers/demo-data";
import { generateCareerPathway } from "@/features/career-pathways/calculation-utils";
import {
  DEFAULT_COST_BREAKDOWN,
  DEFAULT_WEEKLY_HOURS,
  runCareerTransitionSimulation,
} from "@/features/career-simulator";
import {
  calculateRoadmapProgress,
  generateLearningRoadmap,
  getDefaultRoadmapUserSkills,
  getRoadmapPairKey,
  getRoadmapStorageServerSnapshot,
  getRoadmapStorageSnapshot,
  subscribeRoadmapStorage,
} from "@/features/learning-roadmap";

import { DashboardHeader } from "./dashboard-header";
import { CareerReadinessOverview } from "./career-readiness-overview";
import { DashboardStats } from "./dashboard-stats";
import { CareerDirectionCard } from "./career-direction-card";
import { SkillDevelopmentOverview } from "./skill-development-overview";
import { LearningRoadmapProgressCard } from "./learning-roadmap-progress-card";
import { NextStepsCard, type NextStepAction } from "./next-steps-card";
import { RecentActivity } from "./recent-activity";

/**
 * Main Dashboard command center uniting Phase 6-10 career intelligence.
 */
export function DashboardPageContent() {
  const demoUser = useDemoUser();
  const roadmapStorage = React.useSyncExternalStore(
    subscribeRoadmapStorage,
    getRoadmapStorageSnapshot,
    getRoadmapStorageServerSnapshot
  );

  // Use latest saved roadmap career pair if available, otherwise default Software Engineer -> Data Scientist
  const latestSavedRoadmap = roadmapStorage.savedRoadmaps[0] ?? null;

  const currentCareer = React.useMemo(() => {
    if (latestSavedRoadmap) {
      const found = DEMO_CAREERS.find(
        (c) => c.id === latestSavedRoadmap.fromCareerId
      );
      if (found) return found;
    }
    return DEMO_CAREERS[0]!;
  }, [latestSavedRoadmap]);

  const targetCareer = React.useMemo(() => {
    if (latestSavedRoadmap) {
      const found = DEMO_CAREERS.find(
        (c) => c.id === latestSavedRoadmap.toCareerId
      );
      if (found && found.id !== currentCareer.id) return found;
    }
    return (
      DEMO_CAREERS.find((c) => c.id !== currentCareer.id && c.id === "4") ??
      DEMO_CAREERS.find((c) => c.id !== currentCareer.id) ??
      DEMO_CAREERS[1]!
    );
  }, [latestSavedRoadmap, currentCareer.id]);

  const demoSkills = React.useMemo(() => getDefaultRoadmapUserSkills(), []);

  const simulation = React.useMemo(
    () =>
      runCareerTransitionSimulation({
        fromCareer: currentCareer,
        toCareer: targetCareer,
        userSkills: demoSkills,
        weeklyHours: DEFAULT_WEEKLY_HOURS,
        costBreakdown: DEFAULT_COST_BREAKDOWN,
      }),
    [currentCareer, targetCareer, demoSkills]
  );

  const pathway = React.useMemo(
    () => generateCareerPathway(currentCareer.id, targetCareer.id),
    [currentCareer.id, targetCareer.id]
  );

  const roadmap = React.useMemo(
    () => generateLearningRoadmap(currentCareer, targetCareer, demoSkills),
    [currentCareer, targetCareer, demoSkills]
  );

  const pairKey = getRoadmapPairKey(currentCareer.id, targetCareer.id);
  const taskStatuses = React.useMemo(
    () => roadmapStorage.progressByPair[pairKey] ?? {},
    [roadmapStorage.progressByPair, pairKey]
  );

  const roadmapProgress = React.useMemo(
    () => calculateRoadmapProgress(roadmap.phases, taskStatuses),
    [roadmap.phases, taskStatuses]
  );

  const remainingHours = React.useMemo(
    () =>
      roadmap.allTasks.reduce((sum, task) => {
        const status = taskStatuses[task.id] ?? task.defaultStatus;
        return status === "completed" ? sum : sum + task.estimatedHours;
      }, 0),
    [roadmap.allTasks, taskStatuses]
  );

  const strongSkillCount = React.useMemo(
    () =>
      demoSkills.filter(
        (s) => s.proficiency === "advanced" || s.proficiency === "expert"
      ).length,
    [demoSkills]
  );

  const profileCompletion = 52;

  const nextSteps = React.useMemo<NextStepAction[]>(() => {
    const actions: NextStepAction[] = [];

    if (roadmapProgress.overallProgressPercentage < 100) {
      actions.push({
        id: "continue-roadmap",
        title:
          roadmapProgress.completedCount > 0
            ? "Continue Learning Roadmap"
            : "Start Learning Roadmap",
        reason: roadmapProgress.nextRecommendedTask
          ? `Next: ${roadmapProgress.nextRecommendedTask.title}`
          : `Close ${roadmap.summary.minimumAdditionalCount} remaining skill gaps`,
        href: `${APP_ROUTES.learningRoadmap}?targetCareerId=${encodeURIComponent(targetCareer.id)}`,
        icon: Map,
      });
    }

    if (roadmap.summary.minimumAdditionalCount > 0) {
      actions.push({
        id: "analyze-skill-gap",
        title: `Analyze Skill Gaps (${targetCareer.title})`,
        reason: `${roadmap.summary.criticalSkillsRemaining} critical core requirement${roadmap.summary.criticalSkillsRemaining === 1 ? "" : "s"} to close`,
        href: `${APP_ROUTES.skillGap}?targetCareerId=${encodeURIComponent(targetCareer.id)}`,
        icon: GitCompareArrows,
      });
    }

    actions.push({
      id: "run-simulation",
      title: "Run Transition Simulation",
      reason: `Est. ${simulation.estimatedWeeks} wks at ${simulation.weeklyHours} hrs/week`,
      href: `${APP_ROUTES.careerSimulator}?fromCareerId=${encodeURIComponent(currentCareer.id)}&toCareerId=${encodeURIComponent(targetCareer.id)}`,
      icon: SlidersHorizontal,
    });

    if (actions.length < 3 && profileCompletion < 80) {
      actions.push({
        id: "complete-profile",
        title: "Complete Your Profile",
        reason: `Currently ${profileCompletion}% complete — add education and role context`,
        href: APP_ROUTES.profile,
        icon: User,
      });
    }

    return actions.slice(0, 3);
  }, [
    roadmapProgress,
    roadmap.summary,
    targetCareer,
    currentCareer.id,
    simulation.estimatedWeeks,
    simulation.weeklyHours,
  ]);

  const activityEntries = [
    {
      id: "1",
      icon: User,
      title: "Profile information updated",
      description: "Demo profile details reviewed",
      timestamp: "Demo • 2h ago",
    },
    {
      id: "2",
      icon: Sparkles,
      title: "Skill inventory synchronized",
      description: `${demoSkills.length} demo skills mapped against ${targetCareer.title}`,
      timestamp: "Demo • Yesterday",
    },
    {
      id: "3",
      icon: FileText,
      title: "Resume module ready",
      description: "Upload PDF or DOCX in Resume Management",
      timestamp: "Demo • 3d ago",
    },
    {
      id: "4",
      icon: Target,
      title: "Career transition target selected",
      description: `${currentCareer.title} → ${targetCareer.title}`,
      timestamp: "Demo • 5d ago",
    },
  ];

  const primaryActionHref = `${APP_ROUTES.learningRoadmap}?targetCareerId=${encodeURIComponent(targetCareer.id)}`;
  const primaryActionLabel =
    roadmapProgress.completedCount > 0
      ? "Continue Roadmap"
      : "Open Learning Roadmap";

  return (
    <div className="space-y-6">
      {/* 1. Welcome Header */}
      <DashboardHeader
        userName={demoUser.name}
        careerStatusLabel={currentCareer.title}
        profileCompletion={profileCompletion}
        primaryActionLabel={primaryActionLabel}
        primaryActionHref={primaryActionHref}
      />

      {/* 2. Career Readiness Overview */}
      <CareerReadinessOverview
        currentCareerTitle={currentCareer.title}
        targetCareerId={targetCareer.id}
        targetCareerTitle={targetCareer.title}
        targetCareerDomain={targetCareer.domain}
        readinessScore={simulation.readiness.overallScore}
        directSatisfactionRate={roadmap.summary.directSatisfactionRate}
        roadmapProgressPercentage={roadmapProgress.overallProgressPercentage}
        difficulty={simulation.difficulty}
        skillsSatisfied={roadmap.summary.skillsSatisfied}
        totalRequiredSkills={roadmap.summary.totalRequiredSkills}
        userSkillsCount={demoSkills.length}
      />

      {/* 3. Key Performance Indicators */}
      <DashboardStats
        skillsIdentified={demoSkills.length}
        strongSkillsCount={strongSkillCount}
        careerMatchScore={simulation.readiness.overallScore}
        targetCareerTitle={targetCareer.title}
        skillsToImprove={roadmap.summary.minimumAdditionalCount}
        criticalRemaining={roadmap.summary.criticalSkillsRemaining}
        learningProgressPercentage={roadmapProgress.overallProgressPercentage}
        completedTasksCount={roadmapProgress.completedCount}
        totalTasksCount={roadmapProgress.totalTasks}
      />

      {/* 4. Career Direction & Skill Development */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CareerDirectionCard
          currentCareer={currentCareer}
          targetCareer={targetCareer}
          pathwaySummary={pathway.summary}
          topRecommendation={DEMO_CAREER_RECOMMENDATIONS[0] ?? null}
        />

        <SkillDevelopmentOverview
          targetCareerId={targetCareer.id}
          targetCareerTitle={targetCareer.title}
          overallCoverage={roadmap.summary.overallSkillCoverage}
          comparisons={roadmap.currentSkillComparisons}
          criticalMissing={roadmap.groupedAdditionalSkills.critical}
          skillsToImprove={roadmap.minimumAdditionalSkills.filter(
            (s) => s.status === "needs_improvement"
          )}
        />
      </div>

      {/* 5. Learning Roadmap Progress & Your Next Steps */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <LearningRoadmapProgressCard
            targetCareerId={targetCareer.id}
            targetCareerTitle={targetCareer.title}
            phases={roadmap.phases}
            progress={roadmapProgress}
            remainingHours={remainingHours}
          />
        </div>
        <div className="lg:col-span-5">
          <NextStepsCard steps={nextSteps} />
        </div>
      </div>

      {/* 6. Recent Activity */}
      <RecentActivity entries={activityEntries} />
    </div>
  );
}
