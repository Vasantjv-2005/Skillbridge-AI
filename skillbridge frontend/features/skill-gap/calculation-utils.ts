import type {
  UserSkill,
  CareerSkillRequirement,
  MissingSkill,
  SkillMatchResult,
  SkillGapAnalysisResult,
} from "@/features/skill-gap/analysis-types";
import type { Career } from "@/types/career";
import type { DemoSkill, ProficiencyLevel, EntityId } from "@/types/common";

import { DEMO_CAREERS } from "@/features/careers/demo-data";

import {
  calculateSkillMatch,
  classifyMissingSkillsByPriority,
  identifyTransferableSkills,
} from "@/features/skill-gap/analysis-types";

export {
  calculateSkillMatch,
  classifyMissingSkillsByPriority,
  identifyTransferableSkills,
};

export const convertCareerSkillsToRequirements = (
  career: Career
): CareerSkillRequirement[] => {
  return (career.requiredSkills || []).map((skill) => ({
    skillName: skill.skillName,
    requiredLevel: skill.requiredLevel,
    importance: skill.importance,
  }));
};

export const convertDemoSkillsToUserSkills = (
  skills: DemoSkill[]
): UserSkill[] => {
  return skills.map((skill) => ({
    id: skill.name.toLowerCase().replace(/\s+/g, "-") as EntityId,
    name: skill.name,
    category: skill.category,
    proficiency: skill.proficiency,
  }));
};

export const getDemoUserSkills = (): DemoSkill[] => [
  {
    name: "JavaScript",
    category: "technical",
    proficiency: "expert",
  },
  {
    name: "React",
    category: "frontend development",
    proficiency: "expert",
  },
  {
    name: "TypeScript",
    category: "technical",
    proficiency: "intermediate",
  },
  {
    name: "HTML/CSS",
    category: "frontend development",
    proficiency: "expert",
  },
  {
    name: "SQL",
    category: "databases",
    proficiency: "intermediate",
  },
  {
    name: "Git",
    category: "tool",
    proficiency: "intermediate",
  },
  {
    name: "Problem-solving",
    category: "soft",
    proficiency: "expert",
  },
  {
    name: "Communication",
    category: "soft",
    proficiency: "intermediate",
  },
];

export const getDemoCareerAt = (index: number): Career | undefined => {
  return DEMO_CAREERS[index];
};

export const getAllDemoCareers = (): Career[] => {
  return DEMO_CAREERS;
};

export const getSkillCategoryDisplayName = (category: string): string => {
  const categoryMap: Record<string, string> = {
    technical: "Technical",
    analytical: "Analytical",
    soft: "Soft Skills",
    "frontend development": "Frontend Development",
    "backend development": "Backend Development",
    databases: "Databases",
    "cloud & devops": "Cloud & DevOps",
    "data & analytics": "Data & Analytics",
    "programming languages": "Programming Languages",
    tool: "Tools",
  };

  return categoryMap[category] || category;
};

export const getProficiencyInfo = (proficiency: ProficiencyLevel) => {
  const proficiencyLabels: Record<ProficiencyLevel, { label: string; className: string }> = {
    beginner: { label: "Beginner", className: "bg-green-100 text-green-800" },
    intermediate: { label: "Intermediate", className: "bg-yellow-100 text-yellow-800" },
    advanced: { label: "Advanced", className: "bg-blue-100 text-blue-800" },
    expert: { label: "Expert", className: "bg-purple-100 text-purple-800" },
  };

  return proficiencyLabels[proficiency];
};

export const calculateOverallMatchPercentage = (
  matchResult: SkillMatchResult
): number => {
  return matchResult.skillCoveragePercentage;
};

export const getMatchDescription = (matchResult: SkillMatchResult): string => {
  const { skillCoveragePercentage, matchingSkillNames, transferableSkillNames, missingSkillNames } = matchResult;

  const hasMatches = matchingSkillNames.length > 0;
  const hasTransferable = transferableSkillNames.length > 0;
  const hasMissing = missingSkillNames.length > 0;

  if (skillCoveragePercentage >= 80) {
    return `Excellent match! You cover ${skillCoveragePercentage}% of required skills.${hasMatches ? ` ${matchingSkillNames.slice(0, 3).join(", ")} are direct matches.` : ""}${
      hasTransferable ? ` ${transferableSkillNames.slice(0, 2).join(", ")} are transferable.` : ""
    }${hasMissing ? ` ${missingSkillNames.length} skills may need development.` : ""}`;
  } else if (skillCoveragePercentage >= 50) {
    return `Good match! You cover ${skillCoveragePercentage}% of required skills.${hasMatches ? ` ${matchingSkillNames.slice(0, 3).join(", ")} are direct matches.` : ""}${
      hasTransferable ? ` ${transferableSkillNames.slice(0, 2).join(", ")} are transferable.` : ""
    }${hasMissing ? ` ${missingSkillNames.length} skills may need development.` : ""}`;
  } else if (skillCoveragePercentage > 0) {
    return `Partial match! You cover ${skillCoveragePercentage}% of required skills.${hasMatches ? ` ${matchingSkillNames.slice(0, 3).join(", ")} are direct matches.` : ""}${
      hasTransferable ? ` ${transferableSkillNames.length} skills can transfer.` : ""
    }${hasMissing ? ` ${missingSkillNames.length} skills are significant gaps.` : ""}`;
  } else {
    return `Limited match. ${missingSkillNames.length} of ${missingSkillNames.length} required skills are missing. ${
      hasTransferable ? `${transferableSkillNames.length} skills could provide partial transferability.` : ""
    }${hasMatches ? `${matchingSkillNames.length} skills provide foundational knowledge.` : ""}`;
  }
};

export const generateDemoSkillGapAnalysis = (
  userSkills: DemoSkill[],
  targetCareer: Career
): SkillGapAnalysisResult => {
  // Convert demo data to internal formats
  const userUserSkills = convertDemoSkillsToUserSkills(userSkills);
  const careerSkills = convertCareerSkillsToRequirements(targetCareer);

  // Calculate skill match result
  const matchResult = calculateSkillMatch(userUserSkills, careerSkills);

  // Classify missing skills by priority
  const { critical, important, additional } = classifyMissingSkillsByPriority(
    careerSkills
  );

  // Identify transferable skills
  const { transferable } = identifyTransferableSkills(
    userUserSkills,
    careerSkills
  );

  // Generate missing skill details for each category
  const generateMissingSkillDetails = (
    skills: MissingSkill[]
  ): MissingSkill[] =>
    skills.map((skill) => ({
      ...skill,
      category:
        skill.category === "technical" && skill.skillName.includes("JavaScript")
          ? "programming languages"
          : skill.category === "technical" && skill.skillName.includes("React")
          ? "frontend development"
          : skill.category === "technical" && skill.skillName.includes("SQL")
          ? "databases"
          : skill.category === "technical" && skill.skillName.includes("AWS") || skill.skillName.includes("Azure")
          ? "cloud & devops"
          : skill.category === "technical" && skill.skillName.includes("Python")
          ? "data & analytics"
          : skill.category === "soft"
          ? "soft skills"
          : "technical",
      explanation:
        skill.explanation ||
        `This skill is ${skill.importance} for ${skill.requiredLevel} proficiency in the target role.`,
    }));

  // Build the complete result
  const analysisResult: SkillGapAnalysisResult = {
    id: "analysis-demo-" + Math.floor(Math.random() * 1000),
    userId: "user-demo-" + Math.floor(Math.random() * 1000),
    targetCareerId: targetCareer.id,
    targetCareerTitle: targetCareer.title,
    userSkills: userUserSkills,
    targetCareerSkills: careerSkills,
    transferableSkills: transferable,
    missingSkills: [
      ...generateMissingSkillDetails(critical),
      ...generateMissingSkillDetails(important),
      ...generateMissingSkillDetails(additional),
    ],
    skillMatchResult: {
      userSkillCount: userUserSkills.length,
      careerRequiredSkillCount: careerSkills.length,
      transferableSkillsCount: matchResult.transferableSkillsCount,
      missingSkillsCount: matchResult.missingSkillsCount,
      skillCoveragePercentage: matchResult.skillCoveragePercentage,
      matchingSkillNames: matchResult.matchingSkillNames,
      transferableSkillNames: matchResult.transferableSkillNames,
      missingSkillNames: matchResult.missingSkillNames,
    },
    generatedAt: new Date().toISOString(),
  };

  return analysisResult;
}