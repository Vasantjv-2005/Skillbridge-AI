import type { ProficiencyLevel, EntityId } from "@/types/common";

/**
 * A skill the user currently has.
 */
export type SkillCategory = "technical" | "analytical" | "soft" | "soft skills" | "frontend development" | "backend development" | "databases" | "cloud & devops" | "data & analytics" | "programming languages" | "tools" | "tool";

export interface UserSkill {
  id: EntityId;
  name: string;
  category: SkillCategory;
  proficiency: ProficiencyLevel;
}

/**
 * A skill required by a target career.
 */
export interface CareerSkillRequirement {
  skillName: string;
  requiredLevel: ProficiencyLevel;
  importance: "core" | "recommended" | "optional";
}

/**
 * Determines if a user skill is transferable to a target career.
 */
export interface TransferableSkill {
  userSkill: UserSkill;
  careerSkill: CareerSkillRequirement;
  relevance: "strong" | "moderate" | "foundational";
  explanation: string;
}

/**
 * A skill required by the target career that the user doesn't have.
 */
export interface MissingSkill {
  skillName: string;
  category: SkillCategory;
  requiredLevel: ProficiencyLevel;
  importance: "core" | "recommended" | "optional";
  explanation: string;
}

/**
 * The overall result of a skill gap analysis.
 */
export interface SkillMatchResult {
  userSkillCount: number;
  careerRequiredSkillCount: number;
  transferableSkillsCount: number;
  missingSkillsCount: number;
  skillCoveragePercentage: number;
  matchingSkillNames: string[];
  transferableSkillNames: string[];
  missingSkillNames: string[];
}

/**
 * The complete result of a skill gap analysis session.
 */
export interface SkillGapAnalysisResult {
  id: EntityId;
  userId: EntityId;
  targetCareerId: EntityId;
  targetCareerTitle: string;
  userSkills: UserSkill[];
  targetCareerSkills: CareerSkillRequirement[];
  transferableSkills: TransferableSkill[];
  missingSkills: MissingSkill[];
  skillMatchResult: SkillMatchResult;
  generatedAt: string;
}

/**
 * Severity levels for skill gaps.
 */
export type GapSeverity = "none" | "low" | "medium" | "critical";

/**
 * Priority classification for missing skills.
 */
export type SkillPriority = "critical" | "important" | "additional";

/**
 * Classification of a missing skill's priority based on the career requirement importance.
 */
export const classifySkillPriority = (importance: "core" | "recommended" | "optional"): SkillPriority => {
  switch (importance) {
    case "core":
      return "critical";
    case "recommended":
      return "important";
    case "optional":
      return "additional";
    default:
      return "additional";
  }
};

/**
 * Calculates the skill gap analysis between user skills and target career requirements.
 *
 * This is a frontend demo calculation - not connected to any backend AI engine.
 * Metrics are illustrative and should not be interpreted as verified career suitability.
 *
 * @param userSkills - The user's current skills (from demo data)
 * @param targetCareerSkills - The required skills for the target career (from demo data)
 * @returns A SkillMatchResult with calculated metrics
 */
export const calculateSkillMatch = (
  userSkills: UserSkill[],
  targetCareerSkills: CareerSkillRequirement[],
): SkillMatchResult => {
  const matchingSkillNames: string[] = [];
  const transferableSkillNames: string[] = [];
  const missingSkillNames: string[] = [];

  // Build a lookup of user skills by name (lowercase for case-insensitive matching)
  const userSkillLookup = new Map(
    userSkills.map((s) => [s.name.toLowerCase(), s])
  );

  // Track which user skills are transferable
  const identifiedTransferable: Set<string> = new Set();

  // Identify transferable and missing skills
  targetCareerSkills.forEach((careerSkill) => {
    const lowerSkillName = careerSkill.skillName.toLowerCase();

    // Check if user has this skill
    const userSkill = userSkillLookup.get(lowerSkillName);

    if (userSkill) {
      // User has this skill - it's a matching skill
      matchingSkillNames.push(careerSkill.skillName);

      // Determine transferability relevance based on proficiency and importance
      const proficiencyMatch =
        userSkill.proficiency === careerSkill.requiredLevel
          ? "strong"
          : userSkill.proficiency === "intermediate" &&
            (careerSkill.requiredLevel === "beginner" ||
              careerSkill.requiredLevel === "intermediate")
          ? "moderate"
          : "foundational";

      if (proficiencyMatch !== "foundational") {
        identifiedTransferable.add(careerSkill.skillName);
        transferableSkillNames.push(careerSkill.skillName);
      }
    } else {
      // User doesn't have this skill - it's missing
      missingSkillNames.push(careerSkill.skillName);
    }
  });

  // Calculate the skill coverage percentage
  const totalRequiredSkills = targetCareerSkills.length;
  const matchedSkillsCount = matchingSkillNames.length;
  const transferableSkillsCount = identifiedTransferable.size;
  const missingSkillsCount = missingSkillNames.length;

  // Skill coverage: percentage of required skills that user either has or that are transferable
  const skillsCovered = matchedSkillsCount + transferableSkillsCount;
  const skillCoveragePercentage =
    totalRequiredSkills > 0 ? Math.round((skillsCovered / totalRequiredSkills) * 100) : 0;

  return {
    userSkillCount: userSkills.length,
    careerRequiredSkillCount: totalRequiredSkills,
    transferableSkillsCount,
    missingSkillsCount,
    skillCoveragePercentage,
    matchingSkillNames,
    transferableSkillNames,
    missingSkillNames,
  };
};

/**
 * Classifies missing skills by priority based on the career requirement importance.
 *
 * @param careerSkills - The career's required skills with importance levels
 * @returns An object grouping skills by priority level
 */
export const classifyMissingSkillsByPriority = (
  careerSkills: CareerSkillRequirement[]
): {
  critical: MissingSkill[];
  important: MissingSkill[];
  additional: MissingSkill[];
} => {
  const critical: MissingSkill[] = [];
  const important: MissingSkill[] = [];
  const additional: MissingSkill[] = [];

  careerSkills.forEach((skill) => {
    const priority = classifySkillPriority(skill.importance);
    const missingSkill: MissingSkill = {
      skillName: skill.skillName,
      category: "technical", // Will be overridden by actual category if needed
      requiredLevel: skill.requiredLevel,
      importance: skill.importance,
      explanation: `This skill is ${skill.importance} for ${skill.requiredLevel} proficiency in the target role.`,
    };

    switch (priority) {
      case "critical":
        critical.push(missingSkill);
        break;
      case "important":
        important.push(missingSkill);
        break;
      case "additional":
        additional.push(missingSkill);
        break;
    }
  });

  return { critical, important, additional };
};

/**
 * Identifies transferable skills from the user's existing skills for a target career.
 *
 * A skill is considered transferable if:
 * 1. The user has a skill with a matching or near-matching proficiency level, AND
 * 2. The skill is relevant to the target career's required skills
 *
 * @param userSkills - The user's current skills
 * @param targetCareerSkills - The required skills for the target career
 * @returns Transferable skills with relevance explanations
 */
export const identifyTransferableSkills = (
  userSkills: UserSkill[],
  targetCareerSkills: CareerSkillRequirement[]
): {
  transferable: TransferableSkill[];
  stronglyRelevant: TransferableSkill[];
  moderatelyRelevant: TransferableSkill[];
  explanation: string;
} => {
  const transferable: TransferableSkill[] = [];
  const stronglyRelevant: TransferableSkill[] = [];
  const moderatelyRelevant: TransferableSkill[] = [];

  const userSkillLookup = new Map(
    userSkills.map((s) => [s.name.toLowerCase(), s])
  );

  targetCareerSkills.forEach((careerSkill) => {
    const userSkill = userSkillLookup.get(careerSkill.skillName.toLowerCase());

    if (userSkill) {
      // User has this skill - determine transferability
      let relevance: "strong" | "moderate" | "foundational" = "foundational";

      // Determine relevance based on proficiency match
      if (userSkill.proficiency === careerSkill.requiredLevel) {
        relevance = "strong";
      } else if (
        userSkill.proficiency === "intermediate" &&
        careerSkill.requiredLevel !== "expert"
      ) {
        relevance = "moderate";
      } else {
        relevance = "foundational";
      }

      const transferableSkill: TransferableSkill = {
        userSkill,
        careerSkill,
        relevance,
        explanation: `Your ${userSkill.proficiency} level in ${userSkill.name} provides ${
          relevance === "strong"
            ? "direct"
            : relevance === "moderate"
              ? "partial"
              : "foundational"
        } transferability to this requirement.`,
      };

      transferable.push(transferableSkill);

      if (relevance === "strong") {
        stronglyRelevant.push(transferableSkill);
      } else if (relevance === "moderate") {
        moderatelyRelevant.push(transferableSkill);
      }
    }
  });

  // Sort: strong relevance first, then moderate
  const sortedTransferable = [...transferable].sort(
    (a, b) => (b.relevance === "strong" ? -1 : 0) - (a.relevance === "strong" ? -1 : 0)
  );

  const explanation = `Found ${sortedTransferable.length} transferable skills, including ${
    stronglyRelevant.length
  } strongly relevant and ${moderatelyRelevant.length} moderately relevant skills.`;

  return {
    transferable: sortedTransferable,
    stronglyRelevant,
    moderatelyRelevant,
    explanation,
  };
};