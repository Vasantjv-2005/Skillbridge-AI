import {
  clampWeeklyHours,
  evaluateSkillReadiness,
} from "@/features/career-simulator/calculation-utils";
import {
  convertCareerSkillsToRequirements,
  convertDemoSkillsToUserSkills,
  identifyTransferableSkills,
} from "@/features/skill-gap/calculation-utils";
import {
  classifySkillPriority,
  type TransferableSkill,
} from "@/features/skill-gap/analysis-types";
import type { Career } from "@/types/career";
import type { DemoSkill } from "@/types/common";
import {
  DEFAULT_SCHEDULE_START_DATE,
  MAX_STUDY_DAYS_PER_WEEK,
  MIN_STUDY_DAYS_PER_WEEK,
} from "./demo-data";
import type {
  CurrentSkillComparisonItem,
  LearningScheduleConfig,
  MinimumAdditionalSkillItem,
  MinimumSkillSetSummary,
  RoadmapPhase,
  RoadmapPhaseProgress,
  RoadmapProgressSummary,
  RoadmapTask,
  RoadmapTaskStatus,
  WeeklyScheduleEntry,
  WeeklyScheduleTaskAllocation,
} from "./types";

const PRIORITY_RANK = {
  critical: 0,
  important: 1,
  additional: 2,
} as const;

export function clampStudyDaysPerWeek(days: number): number {
  if (!Number.isFinite(days)) return 4;
  return Math.min(
    MAX_STUDY_DAYS_PER_WEEK,
    Math.max(MIN_STUDY_DAYS_PER_WEEK, Math.round(days))
  );
}

export function sanitizeStartDate(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return DEFAULT_SCHEDULE_START_DATE;
  }
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return DEFAULT_SCHEDULE_START_DATE;
  }
  return dateStr;
}

function buildPriorityReason(
  importance: "core" | "recommended" | "optional",
  status: "needs_improvement" | "missing",
  requiredProficiency: string,
  currentProficiency: string | null
): string {
  if (status === "missing") {
    return importance === "core"
      ? `Core target requirement missing; needed at ${requiredProficiency} level.`
      : importance === "recommended"
        ? `Recommended role skill missing; strengthens ${requiredProficiency}-level readiness.`
        : `Optional differentiator missing; useful for deeper specialization.`;
  }

  return importance === "core"
    ? `Core requirement currently at ${currentProficiency ?? "lower"} level; upgrade to ${requiredProficiency}.`
    : importance === "recommended"
      ? `Recommended skill below ${requiredProficiency} target (currently ${currentProficiency ?? "lower"}).`
      : `Optional skill can be polished from ${currentProficiency ?? "lower"} to ${requiredProficiency}.`;
}

/**
 * Reuses Phase 7 & Phase 9 skill readiness and transferable skill utilities
 * to compute the minimum additional skills without double-counting.
 */
export function analyzeMinimumAdditionalSkills(
  userSkills: DemoSkill[],
  toCareer: Career
): {
  currentSkillComparisons: CurrentSkillComparisonItem[];
  minimumAdditionalSkills: MinimumAdditionalSkillItem[];
  groupedAdditionalSkills: {
    critical: MinimumAdditionalSkillItem[];
    important: MinimumAdditionalSkillItem[];
    additional: MinimumAdditionalSkillItem[];
  };
  transferableSkills: TransferableSkill[];
  summary: MinimumSkillSetSummary;
} {
  const { skillAssessments, readiness } = evaluateSkillReadiness(
    userSkills,
    toCareer
  );

  // Deduplicate required skill names in case a demo career lists duplicates
  const seenSkillNames = new Set<string>();
  const uniqueAssessments = skillAssessments.filter((item) => {
    const key = item.skillName.toLowerCase();
    if (seenSkillNames.has(key)) return false;
    seenSkillNames.add(key);
    return true;
  });

  const currentSkillComparisons: CurrentSkillComparisonItem[] =
    uniqueAssessments.map((item) => ({
      skillName: item.skillName,
      category: item.category,
      currentProficiency: item.userProficiency,
      requiredProficiency: item.requiredProficiency,
      importance: item.importance,
      isSufficient: item.status === "matching",
      requiresImprovement: item.status === "needs_improvement",
      isMissing: item.status === "missing",
      estimatedHours: item.estimatedHours,
    }));

  const minimumAdditionalSkills: MinimumAdditionalSkillItem[] =
    uniqueAssessments
      .filter((item) => item.status !== "matching")
      .map((item) => {
        const status: "needs_improvement" | "missing" =
          item.status === "needs_improvement" ? "needs_improvement" : "missing";
        const priority = classifySkillPriority(item.importance);

        return {
          skillName: item.skillName,
          category: item.category,
          currentProficiency: item.userProficiency,
          requiredProficiency: item.requiredProficiency,
          importance: item.importance,
          priority,
          status,
          gapSteps: item.gapSteps,
          estimatedHours: item.estimatedHours,
          priorityReason: buildPriorityReason(
            item.importance,
            status,
            item.requiredProficiency,
            item.userProficiency
          ),
        };
      })
      .sort((a, b) => {
        const pDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (pDiff !== 0) return pDiff;
        if (a.status !== b.status) {
          return a.status === "missing" ? -1 : 1;
        }
        return b.estimatedHours - a.estimatedHours;
      });

  const groupedAdditionalSkills = {
    critical: minimumAdditionalSkills.filter(
      (item) => item.priority === "critical"
    ),
    important: minimumAdditionalSkills.filter(
      (item) => item.priority === "important"
    ),
    additional: minimumAdditionalSkills.filter(
      (item) => item.priority === "additional"
    ),
  };

  // Reuse Phase 7 transferable skill analysis & ensure no duplicate skill entries
  const convertedUserSkills = convertDemoSkillsToUserSkills(userSkills);
  const targetRequirements = convertCareerSkillsToRequirements(toCareer);
  const { transferable } = identifyTransferableSkills(
    convertedUserSkills,
    targetRequirements
  );

  const seenTransferable = new Set<string>();
  const transferableSkills = transferable.filter((item) => {
    const key = item.careerSkill.skillName.toLowerCase();
    if (seenTransferable.has(key)) return false;
    seenTransferable.add(key);
    return true;
  });

  const totalRequiredSkills = currentSkillComparisons.length;
  const skillsSatisfied = currentSkillComparisons.filter(
    (s) => s.isSufficient
  ).length;
  const skillsRequiringImprovement = currentSkillComparisons.filter(
    (s) => s.requiresImprovement
  ).length;
  const missingSkills = currentSkillComparisons.filter(
    (s) => s.isMissing
  ).length;
  const criticalSkillsRemaining = groupedAdditionalSkills.critical.length;
  const directSatisfactionRate =
    totalRequiredSkills > 0
      ? Math.round((skillsSatisfied / totalRequiredSkills) * 100)
      : 0;

  return {
    currentSkillComparisons,
    minimumAdditionalSkills,
    groupedAdditionalSkills,
    transferableSkills,
    summary: {
      totalRequiredSkills,
      skillsSatisfied,
      skillsRequiringImprovement,
      missingSkills,
      minimumAdditionalCount: skillsRequiringImprovement + missingSkills,
      criticalSkillsRemaining,
      overallSkillCoverage: readiness.overallScore,
      directSatisfactionRate,
      calculationExplanation:
        "Each target requirement is counted once as Sufficient, Needs Improvement, or Missing. Weighted skill coverage uses Phase 9 weights (Core = 3, Recommended = 2, Optional = 1) with proportional tier credit for skills needing improvement.",
    },
  };
}

function formatUtcRangeLabel(startDate: string, weekIndex: number): string {
  const safeStart = sanitizeStartDate(startDate);
  const start = new Date(`${safeStart}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() + weekIndex * 7);

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);

  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

  return `Week ${weekIndex + 1} (${fmt(start)} – ${fmt(end)})`;
}

/**
 * Deterministically packs roadmap tasks across weekly slots based on available weekly hours.
 */
export function generateWeeklySchedule(
  phases: RoadmapPhase[],
  config: LearningScheduleConfig
): WeeklyScheduleEntry[] {
  const weeklyCapacity = clampWeeklyHours(config.weeklyHours);
  const studyDays = clampStudyDaysPerWeek(config.studyDaysPerWeek);
  const safeStartDate = sanitizeStartDate(config.startDate);

  const orderedTasks: Array<RoadmapTask & { phaseTitle: string; isLastInPhase: boolean }> =
    [];

  phases.forEach((phase) => {
    phase.tasks.forEach((task, idx) => {
      orderedTasks.push({
        ...task,
        phaseTitle: phase.title,
        isLastInPhase: idx === phase.tasks.length - 1,
      });
    });
  });

  if (orderedTasks.length === 0) {
    return [];
  }

  const weeks: WeeklyScheduleEntry[] = [];
  let currentWeekIndex = 0;
  let currentWeekHours = 0;
  let currentAllocations: WeeklyScheduleTaskAllocation[] = [];
  let currentSkills = new Set<string>();
  let currentMilestones: string[] = [];

  const flushWeek = () => {
    if (currentAllocations.length === 0) return;
    const roundedHours = Number(currentWeekHours.toFixed(1));
    weeks.push({
      weekNumber: currentWeekIndex + 1,
      weekLabel: formatUtcRangeLabel(safeStartDate, currentWeekIndex),
      tasks: currentAllocations,
      estimatedHours: roundedHours,
      hoursPerStudyDay: Number((roundedHours / studyDays).toFixed(1)),
      skillsCovered: Array.from(currentSkills),
      milestones: currentMilestones,
    });
    currentWeekIndex += 1;
    currentWeekHours = 0;
    currentAllocations = [];
    currentSkills = new Set<string>();
    currentMilestones = [];
  };

  orderedTasks.forEach((task) => {
    let remaining = Math.max(1, task.estimatedHours);
    let isContinuation = false;

    while (remaining > 0) {
      const availableInWeek = weeklyCapacity - currentWeekHours;
      if (availableInWeek <= 0) {
        flushWeek();
        continue;
      }

      const slice = Math.min(remaining, availableInWeek);
      currentAllocations.push({
        taskId: task.id,
        title: task.title,
        skill: task.associatedSkill,
        allocatedHours: Number(slice.toFixed(1)),
        priority: task.priority,
        isContinuation,
      });
      currentSkills.add(task.associatedSkill);
      currentWeekHours += slice;
      remaining -= slice;
      isContinuation = true;

      if (remaining === 0 && task.isLastInPhase) {
        currentMilestones.push(`Complete ${task.phaseTitle}`);
      }

      if (currentWeekHours >= weeklyCapacity) {
        flushWeek();
      }
    }
  });

  flushWeek();
  return weeks;
}

/**
 * Computes overall and per-phase progress summary from tracked task statuses.
 */
export function calculateRoadmapProgress(
  phases: RoadmapPhase[],
  taskStatuses: Record<string, RoadmapTaskStatus>
): RoadmapProgressSummary {
  const allTasks = phases.flatMap((phase) => phase.tasks);
  let notStartedCount = 0;
  let inProgressCount = 0;
  let completedCount = 0;

  allTasks.forEach((task) => {
    const status = taskStatuses[task.id] ?? task.defaultStatus;
    if (status === "completed") {
      completedCount += 1;
    } else if (status === "in_progress") {
      inProgressCount += 1;
    } else {
      notStartedCount += 1;
    }
  });

  const phaseProgress: RoadmapPhaseProgress[] = phases.map((phase) => {
    const totalTasks = phase.tasks.length;
    const phaseCompleted = phase.tasks.filter(
      (task) => (taskStatuses[task.id] ?? task.defaultStatus) === "completed"
    ).length;

    return {
      phaseId: phase.id,
      phaseNumber: phase.phaseNumber,
      title: phase.title,
      completedTasks: phaseCompleted,
      totalTasks,
      percentage:
        totalTasks > 0 ? Math.round((phaseCompleted / totalTasks) * 100) : 0,
    };
  });

  const completedPhasesCount = phaseProgress.filter(
    (p) => p.totalTasks > 0 && p.completedTasks === p.totalTasks
  ).length;

  const nextRecommendedTask =
    allTasks.find(
      (task) => (taskStatuses[task.id] ?? task.defaultStatus) === "in_progress"
    ) ??
    allTasks.find(
      (task) => (taskStatuses[task.id] ?? task.defaultStatus) !== "completed"
    ) ??
    null;

  return {
    totalTasks: allTasks.length,
    notStartedCount,
    inProgressCount,
    completedCount,
    overallProgressPercentage:
      allTasks.length > 0
        ? Math.round((completedCount / allTasks.length) * 100)
        : 0,
    completedPhasesCount,
    totalPhasesCount: phases.length,
    phaseProgress,
    nextRecommendedTask,
  };
}
