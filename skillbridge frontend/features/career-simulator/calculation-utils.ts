import { generateCareerPathway } from "@/features/career-pathways/calculation-utils";
import {
  convertCareerSkillsToRequirements,
  convertDemoSkillsToUserSkills,
  identifyTransferableSkills,
} from "@/features/skill-gap/calculation-utils";
import type { Career } from "@/types/career";
import type { DemoSkill, ProficiencyLevel } from "@/types/common";
import type { TransitionDifficulty } from "@/types/pathway";
import {
  MAX_WEEKLY_HOURS,
  MIN_WEEKLY_HOURS,
} from "./demo-data";
import type {
  CareerSimulationInput,
  CareerSimulationResult,
  LearningMilestone,
  ReadinessRuleWeight,
  ReadinessScoreBreakdown,
  SimulationCostBreakdown,
  SimulationScenario,
  SkillAssessmentItem,
} from "./simulation-types";

/**
 * Deterministic proficiency scale used for readiness and learning-effort math.
 */
export const PROFICIENCY_SCORE_MAP: Record<ProficiencyLevel, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

/**
 * Deterministic importance weights used in the readiness formula.
 */
export const IMPORTANCE_WEIGHT_MAP: Record<
  "core" | "recommended" | "optional",
  number
> = {
  core: 3,
  recommended: 2,
  optional: 1,
};

/**
 * Illustrative baseline learning hours per missing proficiency step.
 */
const HOURS_PER_GAP_STEP: Record<"core" | "recommended" | "optional", number> = {
  core: 16,
  recommended: 12,
  optional: 8,
};

const IMPROVEMENT_EFFORT_FACTOR = 0.85;
const WEEKS_PER_MONTH = 4.33;

export const READINESS_RULE_WEIGHTS: ReadinessRuleWeight[] = [
  { importance: "core", weight: IMPORTANCE_WEIGHT_MAP.core },
  { importance: "recommended", weight: IMPORTANCE_WEIGHT_MAP.recommended },
  { importance: "optional", weight: IMPORTANCE_WEIGHT_MAP.optional },
];

export function clampWeeklyHours(hours: number): number {
  if (!Number.isFinite(hours)) return 10;
  return Math.min(
    MAX_WEEKLY_HOURS,
    Math.max(MIN_WEEKLY_HOURS, Math.round(hours))
  );
}

export function sanitizeCostAmount(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 100) / 100;
}

export function sanitizeCostBreakdown(
  cost: SimulationCostBreakdown
): SimulationCostBreakdown {
  return {
    learningResources: sanitizeCostAmount(cost.learningResources),
    courses: sanitizeCostAmount(cost.courses),
    certifications: sanitizeCostAmount(cost.certifications),
    other: sanitizeCostAmount(cost.other),
  };
}

export function calculateTotalBudget(cost: SimulationCostBreakdown): number {
  const sanitized = sanitizeCostBreakdown(cost);
  const total =
    sanitized.learningResources +
    sanitized.courses +
    sanitized.certifications +
    sanitized.other;
  return Math.round(total * 100) / 100;
}

export function calculateTimelineMetrics(
  totalLearningHours: number,
  weeklyHours: number
): {
  weeklyHours: number;
  estimatedWeeks: number;
  estimatedMonths: number;
} {
  const safeWeeklyHours = clampWeeklyHours(weeklyHours);
  const safeTotalHours = Math.max(0, Math.round(totalLearningHours));

  if (safeTotalHours === 0) {
    return {
      weeklyHours: safeWeeklyHours,
      estimatedWeeks: 0,
      estimatedMonths: 0,
    };
  }

  const estimatedWeeks = Math.ceil(safeTotalHours / safeWeeklyHours);
  const estimatedMonths = Number((estimatedWeeks / WEEKS_PER_MONTH).toFixed(1));

  return {
    weeklyHours: safeWeeklyHours,
    estimatedWeeks,
    estimatedMonths,
  };
}

function inferSkillCategory(skillName: string, fallback = "technical"): string {
  const lower = skillName.toLowerCase();
  if (
    lower.includes("react") ||
    lower.includes("css") ||
    lower.includes("html") ||
    lower.includes("responsive") ||
    lower.includes("figma")
  ) {
    return "Frontend & Design";
  }
  if (
    lower.includes("node") ||
    lower.includes("express") ||
    lower.includes("api") ||
    lower.includes("system design")
  ) {
    return "Backend & Architecture";
  }
  if (lower.includes("sql") || lower.includes("mongo")) {
    return "Databases";
  }
  if (
    lower.includes("aws") ||
    lower.includes("azure") ||
    lower.includes("google cloud") ||
    lower.includes("docker") ||
    lower.includes("kubernetes") ||
    lower.includes("ci/cd")
  ) {
    return "Cloud & DevOps";
  }
  if (
    lower.includes("python") ||
    lower.includes("machine learning") ||
    lower.includes("statistical") ||
    lower.includes("data") ||
    lower.includes("tableau") ||
    lower.includes("tensorflow") ||
    lower.includes("pytorch")
  ) {
    return "Data & AI";
  }
  if (
    lower.includes("security") ||
    lower.includes("crypto") ||
    lower.includes("compliance") ||
    lower.includes("incident") ||
    lower.includes("penetration")
  ) {
    return "Cybersecurity";
  }
  if (
    lower.includes("stakeholder") ||
    lower.includes("management") ||
    lower.includes("research") ||
    lower.includes("strategy") ||
    lower.includes("coaching") ||
    lower.includes("writing")
  ) {
    return "Strategy & Leadership";
  }
  return fallback;
}

/**
 * Computes transparent per-skill assessments and the weighted readiness score.
 *
 * Formula:
 * - Each target skill has an importance weight: core = 3, recommended = 2, optional = 1.
 * - Attainment ratio per skill:
 *   - userLevel >= requiredLevel: 1.0 (matching)
 *   - 0 < userLevel < requiredLevel: userLevel / requiredLevel (needs improvement)
 *   - missing: 0.0 (missing)
 * - Readiness % = round((sum(weight * attainmentRatio) / sum(weight)) * 100).
 */
export function evaluateSkillReadiness(
  userSkills: DemoSkill[],
  toCareer: Career
): {
  skillAssessments: SkillAssessmentItem[];
  readiness: ReadinessScoreBreakdown;
} {
  const userLookup = new Map(
    userSkills.map((skill) => [skill.name.toLowerCase(), skill])
  );

  let earnedPoints = 0;
  let maxPoints = 0;

  const skillAssessments: SkillAssessmentItem[] = toCareer.requiredSkills.map(
    (req) => {
      const weight = IMPORTANCE_WEIGHT_MAP[req.importance];
      maxPoints += weight;

      const userSkill = userLookup.get(req.skillName.toLowerCase());
      const requiredScore = PROFICIENCY_SCORE_MAP[req.requiredLevel];
      const userScore = userSkill
        ? PROFICIENCY_SCORE_MAP[userSkill.proficiency]
        : 0;

      const attainmentRatio = Math.min(1, userScore / requiredScore);
      earnedPoints += weight * attainmentRatio;

      const gapSteps = Math.max(0, requiredScore - userScore);
      const baseStepHours = HOURS_PER_GAP_STEP[req.importance];

      let status: SkillAssessmentItem["status"] = "missing";
      let estimatedHours = 0;
      let transferability: SkillAssessmentItem["transferability"] = "none";
      let explanation = `Not yet in your skill inventory; requires ${req.requiredLevel} level (${req.importance}).`;

      if (userSkill && gapSteps === 0) {
        status = "matching";
        estimatedHours = 0;
        transferability = "strong";
        explanation = `Your ${userSkill.proficiency} level meets or exceeds the ${req.requiredLevel} requirement.`;
      } else if (userSkill && gapSteps > 0) {
        status = "needs_improvement";
        estimatedHours = Math.round(
          gapSteps * baseStepHours * IMPROVEMENT_EFFORT_FACTOR
        );
        transferability =
          userScore >= requiredScore - 1 ? "moderate" : "foundational";
        explanation = `Current ${userSkill.proficiency} level is ${gapSteps} tier${gapSteps === 1 ? "" : "s"} below the ${req.requiredLevel} target.`;
      } else {
        status = "missing";
        estimatedHours = gapSteps * baseStepHours;
        transferability = "none";
      }

      return {
        skillName: req.skillName,
        category: userSkill
          ? userSkill.category
          : inferSkillCategory(req.skillName),
        userProficiency: userSkill ? userSkill.proficiency : null,
        requiredProficiency: req.requiredLevel,
        importance: req.importance,
        status,
        gapSteps,
        estimatedHours,
        transferability,
        explanation,
      };
    }
  );

  const overallScore =
    maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;

  return {
    skillAssessments,
    readiness: {
      overallScore,
      earnedPoints: Number(earnedPoints.toFixed(2)),
      maxPoints,
      formulaExplanation:
        "Weighted attainment across target skills (Core = 3 pts, Recommended = 2 pts, Optional = 1 pt). Matching skills earn 100% of their weight; partial skills earn current/required tier credit.",
      ruleWeights: READINESS_RULE_WEIGHTS,
    },
  };
}

export function classifyTransitionDifficulty(
  readinessScore: number,
  missingCoreCount: number
): TransitionDifficulty {
  if (readinessScore >= 75 && missingCoreCount === 0) {
    return "easy";
  }
  if (readinessScore >= 45) {
    return "moderate";
  }
  return "challenging";
}

function buildLearningMilestones(
  skillAssessments: SkillAssessmentItem[],
  weeklyHours: number
): LearningMilestone[] {
  const gapSkills = skillAssessments.filter((s) => s.estimatedHours > 0);
  if (gapSkills.length === 0) {
    return [];
  }

  const safeWeeklyHours = clampWeeklyHours(weeklyHours);
  const coreGaps = gapSkills.filter((s) => s.importance === "core");
  const recommendedGaps = gapSkills.filter(
    (s) => s.importance === "recommended"
  );
  const optionalGaps = gapSkills.filter((s) => s.importance === "optional");

  const rawPhases: Array<{
    title: string;
    description: string;
    items: SkillAssessmentItem[];
  }> = [];

  if (coreGaps.length > 0) {
    rawPhases.push({
      title: "Core Role Foundations",
      description:
        "Close critical core skill gaps required for baseline readiness.",
      items: coreGaps,
    });
  }

  if (recommendedGaps.length > 0) {
    rawPhases.push({
      title: "Recommended Capabilities & Depth",
      description:
        "Build supporting technical and workflow capabilities for the target role.",
      items: recommendedGaps,
    });
  }

  if (optionalGaps.length > 0) {
    rawPhases.push({
      title: "Optional Specialization & Polish",
      description:
        "Strengthen differentiating skills and transition readiness.",
      items: optionalGaps,
    });
  }

  let cumulativeHours = 0;

  return rawPhases.map((phase, index) => {
    const phaseHours = phase.items.reduce(
      (sum, item) => sum + item.estimatedHours,
      0
    );
    const startWeek =
      Math.floor(cumulativeHours / safeWeeklyHours) + 1;
    cumulativeHours += phaseHours;
    const endWeek = Math.max(
      startWeek,
      Math.ceil(cumulativeHours / safeWeeklyHours)
    );

    return {
      id: `milestone-${index + 1}`,
      phase: index + 1,
      title: phase.title,
      description: phase.description,
      targetSkills: phase.items.map((item) => item.skillName),
      estimatedHours: phaseHours,
      startWeek,
      endWeek,
    };
  });
}

function buildRecommendedPriorities(
  skillAssessments: SkillAssessmentItem[],
  toCareer: Career
): string[] {
  const priorities: string[] = [];

  const missingCore = skillAssessments.filter(
    (s) => s.importance === "core" && s.status === "missing"
  );
  const upgradeCore = skillAssessments.filter(
    (s) => s.importance === "core" && s.status === "needs_improvement"
  );
  const recommendedGaps = skillAssessments.filter(
    (s) => s.importance === "recommended" && s.status !== "matching"
  );

  if (missingCore.length > 0) {
    priorities.push(
      `Prioritize missing core skills first: ${missingCore
        .map((s) => s.skillName)
        .join(", ")}.`
    );
  }

  if (upgradeCore.length > 0) {
    priorities.push(
      `Level up existing core skills to target proficiency: ${upgradeCore
        .map((s) => `${s.skillName} (${s.userProficiency} → ${s.requiredProficiency})`)
        .join(", ")}.`
    );
  }

  if (recommendedGaps.length > 0) {
    priorities.push(
      `Follow up with recommended ${toCareer.title} skills: ${recommendedGaps
        .map((s) => s.skillName)
        .join(", ")}.`
    );
  }

  if (priorities.length === 0) {
    priorities.push(
      `Your current demo skills cover all listed ${toCareer.title} requirements. Focus on applied portfolio projects and role-specific interview preparation.`
    );
  }

  return priorities;
}

function buildTransitionConsiderations(
  fromCareer: Career,
  toCareer: Career,
  readinessScore: number,
  intermediateRoles: number
): string[] {
  const considerations: string[] = [];

  if (fromCareer.domain !== toCareer.domain) {
    considerations.push(
      `Cross-domain shift from ${fromCareer.domain} to ${toCareer.domain} typically benefits from domain-contextual portfolio projects.`
    );
  } else {
    considerations.push(
      `Same-domain progression within ${toCareer.domain} lets you leverage existing workflow context.`
    );
  }

  const fromMinExp = fromCareer.typicalExperienceYears?.min ?? 0;
  const toMinExp = toCareer.typicalExperienceYears?.min ?? 0;
  if (toMinExp > fromMinExp) {
    considerations.push(
      `${toCareer.title} roles typically expect ${toMinExp}+ years of experience compared to ${fromMinExp}+ years in ${fromCareer.title}.`
    );
  }

  if (intermediateRoles > 0 && readinessScore < 70) {
    considerations.push(
      "Pathway analysis indicates an intermediate stepping-stone role may reduce transition friction."
    );
  }

  considerations.push(
    "All hours, timelines, and readiness percentages are illustrative frontend estimates based on demo career requirements."
  );

  return considerations;
}

/**
 * Runs a complete deterministic Career Transition Simulation using Phase 6, 7, and 8 data/utilities.
 */
export function runCareerTransitionSimulation(
  input: CareerSimulationInput
): CareerSimulationResult {
  const { fromCareer, toCareer, userSkills } = input;
  const sanitizedCosts = sanitizeCostBreakdown(input.costBreakdown);
  const totalBudget = calculateTotalBudget(sanitizedCosts);

  const { skillAssessments, readiness } = evaluateSkillReadiness(
    userSkills,
    toCareer
  );

  const matchingSkills = skillAssessments.filter(
    (item) => item.status === "matching"
  );
  const skillsRequiringImprovement = skillAssessments.filter(
    (item) => item.status === "needs_improvement"
  );
  const missingSkills = skillAssessments.filter(
    (item) => item.status === "missing"
  );

  // Reuse Phase 7 transferable skill analysis
  const convertedUserSkills = convertDemoSkillsToUserSkills(userSkills);
  const targetRequirements = convertCareerSkillsToRequirements(toCareer);
  const { transferable } = identifyTransferableSkills(
    convertedUserSkills,
    targetRequirements
  );

  // Reuse Phase 8 career pathway summary
  const pathway = generateCareerPathway(fromCareer.id, toCareer.id);

  const missingCoreCount = missingSkills.filter(
    (s) => s.importance === "core"
  ).length;
  const difficulty = classifyTransitionDifficulty(
    readiness.overallScore,
    missingCoreCount
  );

  const totalLearningHours = skillAssessments.reduce(
    (sum, item) => sum + item.estimatedHours,
    0
  );

  const timeline = calculateTimelineMetrics(
    totalLearningHours,
    input.weeklyHours
  );

  const milestones = buildLearningMilestones(
    skillAssessments,
    timeline.weeklyHours
  );

  const recommendedPriorities = buildRecommendedPriorities(
    skillAssessments,
    toCareer
  );

  const transitionConsiderations = buildTransitionConsiderations(
    fromCareer,
    toCareer,
    readiness.overallScore,
    pathway.summary.intermediateRoles
  );

  return {
    id: `sim-${fromCareer.id}-${toCareer.id}-${timeline.weeklyHours}`,
    fromCareer,
    toCareer,
    readiness,
    difficulty,
    skillAssessments,
    matchingSkills,
    skillsRequiringImprovement,
    missingSkills,
    transferableSkills: transferable,
    totalLearningHours,
    weeklyHours: timeline.weeklyHours,
    estimatedWeeks: timeline.estimatedWeeks,
    estimatedMonths: timeline.estimatedMonths,
    milestones,
    costBreakdown: sanitizedCosts,
    totalBudget,
    recommendedPriorities,
    transitionConsiderations,
    pathwaySummary: pathway.summary,
    generatedAt: new Date().toISOString(),
  };
}

export function buildComparisonScenario(
  result: CareerSimulationResult,
  weeklyHours: number,
  label?: string,
  isPreset = false
): SimulationScenario {
  const timeline = calculateTimelineMetrics(
    result.totalLearningHours,
    weeklyHours
  );

  return {
    id: `scenario-${timeline.weeklyHours}`,
    label: label ?? `${timeline.weeklyHours} hrs/week`,
    weeklyHours: timeline.weeklyHours,
    totalLearningHours: result.totalLearningHours,
    estimatedWeeks: timeline.estimatedWeeks,
    estimatedMonths: timeline.estimatedMonths,
    readinessScore: result.readiness.overallScore,
    totalBudget: result.totalBudget,
    isPreset,
  };
}
