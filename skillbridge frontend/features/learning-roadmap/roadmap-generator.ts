import type { Career } from "@/types/career";
import type { DemoSkill } from "@/types/common";
import { analyzeMinimumAdditionalSkills } from "./calculation-utils";
import type {
  GeneratedLearningRoadmap,
  MinimumAdditionalSkillItem,
  PracticalProjectSuggestion,
  RoadmapPhase,
  RoadmapTask,
} from "./types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildSkillTask(
  item: MinimumAdditionalSkillItem,
  phaseId: RoadmapPhase["id"],
  phaseNumber: RoadmapPhase["phaseNumber"],
  careerPairPrefix: string
): RoadmapTask {
  const actionVerb =
    item.status === "missing"
      ? `Learn ${item.skillName} Fundamentals`
      : `Advance ${item.skillName} to ${item.requiredProficiency}`;

  const description =
    item.status === "missing"
      ? `Build ${item.requiredProficiency}-level capability in ${item.skillName} (${item.priorityReason})`
      : `Bridge your ${item.currentProficiency ?? "current"} proficiency to ${item.requiredProficiency} with focused practice and applied exercises.`;

  return {
    id: `${careerPairPrefix}-${phaseId}-${slugify(item.skillName)}`,
    phaseId,
    phaseNumber,
    title: actionVerb,
    associatedSkill: item.skillName,
    priority: item.priority,
    estimatedHours: item.estimatedHours,
    description,
    requiredProficiency: item.requiredProficiency,
    defaultStatus: "not_started",
  };
}

function buildPracticalProjects(
  toCareer: Career,
  additionalSkills: MinimumAdditionalSkillItem[]
): PracticalProjectSuggestion[] {
  const primarySkills =
    additionalSkills.length > 0
      ? additionalSkills.slice(0, 3).map((s) => s.skillName)
      : toCareer.requiredSkills.slice(0, 3).map((s) => s.skillName);

  const secondarySkills =
    additionalSkills.length > 2
      ? additionalSkills.slice(2, 5).map((s) => s.skillName)
      : toCareer.requiredSkills.slice(2, 5).map((s) => s.skillName);

  const projects: PracticalProjectSuggestion[] = [
    {
      id: `project-${toCareer.id}-1`,
      title: `${toCareer.title} Applied Sandbox Project`,
      skillsPracticed: primarySkills,
      difficulty: additionalSkills.some((s) => s.priority === "critical")
        ? "intermediate"
        : "beginner",
      expectedOutcome: `A documented, end-to-end sample deliverable applying ${primarySkills.join(", ")} in a realistic ${toCareer.domain} scenario.`,
      estimatedHours: 8,
    },
  ];

  if (secondarySkills.length > 0) {
    projects.push({
      id: `project-${toCareer.id}-2`,
      title: `${toCareer.domain} Integration & Review Case Study`,
      skillsPracticed: secondarySkills,
      difficulty: "advanced",
      expectedOutcome: `A concise architecture or workflow case study demonstrating how ${secondarySkills.join(", ")} support ${toCareer.title} outcomes.`,
      estimatedHours: 6,
    });
  }

  return projects;
}

/**
 * Generates a deterministic personalized learning roadmap based on actual missing
 * and insufficient skills, omitting unnecessary phases.
 */
export function generateLearningRoadmap(
  fromCareer: Career,
  toCareer: Career,
  userSkills: DemoSkill[]
): GeneratedLearningRoadmap {
  const analysis = analyzeMinimumAdditionalSkills(userSkills, toCareer);
  const careerPairPrefix = `rm-${fromCareer.id}-${toCareer.id}`;

  // Partition minimum additional skills into Phases 1-3 without duplicating skills
  const phase1Items: MinimumAdditionalSkillItem[] = [];
  const phase2Items: MinimumAdditionalSkillItem[] = [];
  const phase3Items: MinimumAdditionalSkillItem[] = [];

  analysis.minimumAdditionalSkills.forEach((item) => {
    if (
      item.requiredProficiency === "beginner" ||
      item.requiredProficiency === "intermediate"
    ) {
      phase1Items.push(item);
    } else if (
      (item.priority === "critical" || item.priority === "important") &&
      (item.status === "missing" || item.gapSteps >= 2)
    ) {
      phase2Items.push(item);
    } else {
      phase3Items.push(item);
    }
  });

  const phases: RoadmapPhase[] = [];

  if (phase1Items.length > 0) {
    const tasks = phase1Items.map((item) =>
      buildSkillTask(item, "foundation", 1, careerPairPrefix)
    );
    phases.push({
      id: "foundation",
      phaseNumber: 1,
      title: "Phase 1: Foundation Skills",
      subtitle:
        "Establish essential baseline skills and beginner-to-intermediate requirements.",
      tasks,
      totalHours: tasks.reduce((sum, t) => sum + t.estimatedHours, 0),
    });
  }

  if (phase2Items.length > 0) {
    const tasks = phase2Items.map((item) =>
      buildSkillTask(item, "core_technical", 2, careerPairPrefix)
    );
    phases.push({
      id: "core_technical",
      phaseNumber: 2,
      title: "Phase 2: Core Technical Skills",
      subtitle:
        "Build critical and recommended capabilities needed for the target role.",
      tasks,
      totalHours: tasks.reduce((sum, t) => sum + t.estimatedHours, 0),
    });
  }

  if (phase3Items.length > 0) {
    const tasks = phase3Items.map((item) =>
      buildSkillTask(item, "advanced", 3, careerPairPrefix)
    );
    phases.push({
      id: "advanced",
      phaseNumber: 3,
      title: "Phase 3: Advanced Skills",
      subtitle:
        "Close remaining proficiency tiers and specialized differentiators.",
      tasks,
      totalHours: tasks.reduce((sum, t) => sum + t.estimatedHours, 0),
    });
  }

  const projects = buildPracticalProjects(
    toCareer,
    analysis.minimumAdditionalSkills
  );

  // Include Practical Application phase whenever there are skill gaps to apply
  if (analysis.minimumAdditionalSkills.length > 0 && projects.length > 0) {
    const projectTasks: RoadmapTask[] = projects.map((project, index) => ({
      id: `${careerPairPrefix}-practical-${index + 1}`,
      phaseId: "practical_projects",
      phaseNumber: 4,
      title: `Build: ${project.title}`,
      associatedSkill: project.skillsPracticed.join(", "),
      priority: index === 0 ? "important" : "additional",
      estimatedHours: project.estimatedHours,
      description: project.expectedOutcome,
      requiredProficiency:
        project.difficulty === "advanced" ? "advanced" : "intermediate",
      defaultStatus: "not_started",
    }));

    phases.push({
      id: "practical_projects",
      phaseNumber: 4,
      title: "Phase 4: Practical Application and Projects",
      subtitle:
        "Apply newly learned skills through realistic, self-directed portfolio deliverables.",
      tasks: projectTasks,
      totalHours: projectTasks.reduce((sum, t) => sum + t.estimatedHours, 0),
    });
  }

  // Phase 5: Career Readiness (always included as the concluding transition checkpoint)
  const readinessTasks: RoadmapTask[] = [
    {
      id: `${careerPairPrefix}-readiness-portfolio`,
      phaseId: "career_readiness",
      phaseNumber: 5,
      title: `Align Resume & Portfolio for ${toCareer.title}`,
      associatedSkill: `${toCareer.domain} Storytelling`,
      priority: "important",
      estimatedHours: 4,
      description: `Highlight transferable skills from ${fromCareer.title} alongside newly practiced ${toCareer.title} deliverables.`,
      requiredProficiency: "intermediate",
      defaultStatus: "not_started",
    },
    {
      id: `${careerPairPrefix}-readiness-interview`,
      phaseId: "career_readiness",
      phaseNumber: 5,
      title: `Role Readiness Review for ${toCareer.title}`,
      associatedSkill: "Role Interview Preparation",
      priority: "additional",
      estimatedHours: 4,
      description: `Review core ${toCareer.title} scenarios, system/workflow trade-offs, and practice role-specific discussions.`,
      requiredProficiency: "intermediate",
      defaultStatus: "not_started",
    },
  ];

  phases.push({
    id: "career_readiness",
    phaseNumber: 5,
    title: "Phase 5: Career Readiness",
    subtitle:
      "Consolidate portfolio evidence and transition narratives for your target role.",
    tasks: readinessTasks,
    totalHours: readinessTasks.reduce((sum, t) => sum + t.estimatedHours, 0),
  });

  const allTasks = phases.flatMap((phase) => phase.tasks);
  const totalEstimatedHours = allTasks.reduce(
    (sum, task) => sum + task.estimatedHours,
    0
  );

  return {
    id: `roadmap-${fromCareer.id}-${toCareer.id}`,
    fromCareer,
    toCareer,
    currentSkillComparisons: analysis.currentSkillComparisons,
    minimumAdditionalSkills: analysis.minimumAdditionalSkills,
    groupedAdditionalSkills: analysis.groupedAdditionalSkills,
    transferableSkills: analysis.transferableSkills,
    summary: analysis.summary,
    phases,
    allTasks,
    projects,
    totalEstimatedHours,
  };
}
