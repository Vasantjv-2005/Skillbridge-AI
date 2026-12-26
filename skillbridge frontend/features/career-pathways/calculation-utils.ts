import type { Career } from "@/types/career";
import type { CareerPathNode, TransitionRoute, CareerPath, CareerPathSummary, TransitionDifficulty } from "@/types/pathway";
import type { ProficiencyLevel, EntityId } from "@/types/common";
import { DEMO_CAREERS } from "@/features/careers/demo-data";
import { calculateSkillMatch } from "@/features/skill-gap/calculation-utils";

/**
 * Calculates career transition pathways between two careers.
 * Uses demo data and skill-gap analysis to illustrate possible transitions.
 *
 * @param fromCareerId - The starting career ID
 * @param toCareerId - The target career ID
 * @returns A CareerPath with nodes, routes, and summary
 */
export const generateCareerPathway = (
  fromCareerId: string,
  toCareerId: string
): CareerPath => {
  const fromCareer = DEMO_CAREERS.find((c) => c.id === fromCareerId);
  const toCareer = DEMO_CAREERS.find((c) => c.id === toCareerId);

  if (!fromCareer || !toCareer) {
    // Return empty pathway if careers not found
    return {
      id: "path-demo-" + Math.floor(Math.random() * 1000),
      userId: "user-demo-" + Math.floor(Math.random() * 1000),
      originCareerId: fromCareerId,
      targetCareerId: toCareerId,
      nodes: [],
      routes: [],
      summary: {
        estimatedComplexity: " significant",
        totalSteps: 0,
        intermediateRoles: 0,
        currentMatchingSkills: 0,
        missingSkillsCount: 0,
        totalTransitionMonths: 0,
      },
    };
  }

  // Calculate skill match between careers
  const skillMatch = calculateSkillMatch(
    // Convert fromCareer required skills to UserSkill format
    fromCareer.requiredSkills.map((s) => ({
      id: s.skillName.toLowerCase().replace(/\s+/g, "-") as EntityId,
      name: s.skillName,
      category: categorizeSkill(s.skillName),
      proficiency: "intermediate" as ProficiencyLevel,
    })),
    // Convert toCareer required skills
    toCareer.requiredSkills.map((s) => ({
      skillName: s.skillName,
      requiredLevel: s.requiredLevel,
      importance: s.importance,
    }))
  );

  // Generate intermediate career routes based on shared skills
  const routes = generateTransitionRoutes(fromCareer, toCareer, skillMatch);

  // Build nodes
  const nodes = buildPathwayNodes(fromCareer, toCareer, routes);

  // Generate summary
  const summary = generatePathwaySummary(nodes, routes, skillMatch);

  return {
    id: "path-demo-" + Math.floor(Math.random() * 1000),
    userId: "user-demo-" + Math.floor(Math.random() * 1000),
    originCareerId: fromCareerId,
    targetCareerId: toCareerId,
    nodes,
    routes,
    summary: summary as CareerPathSummary,
  };
};

/** Helper: Categorize a skill into a broad category */
const categorizeSkill = (skillName: string): "technical" | "analytical" | "soft" => {
  const lower = skillName.toLowerCase();
  if (
    lower.includes("javascript") ||
    lower.includes("react") ||
    lower.includes("typescript") ||
    lower.includes("python") ||
    lower.includes("java") ||
    lower.includes("sql") ||
    lower.includes("docker") ||
    lower.includes("aws") ||
    lower.includes("azure")
  ) {
    return "technical";
  }
  if (lower.includes("communication") || lower.includes("leadership") || lower.includes("problem")) {
    return "soft";
  }
  return "analytical";
};

/** Generate transition routes between careers */
const generateTransitionRoutes = (
  from: Career,
  to: Career,
  skillMatch: ReturnType<typeof calculateSkillMatch>
): TransitionRoute[] => {
  const routes: TransitionRoute[] = [];

  // Find common skills
  const transferableSkillNames = skillMatch.transferableSkillNames;
  const missingSkillNames = skillMatch.missingSkillNames;

  // Determine difficulty based on skill coverage
  const coverage = skillMatch.skillCoveragePercentage;
  let difficulty: TransitionDifficulty;
  if (coverage >= 80) {
    difficulty = "easy";
  } else if (coverage >= 50) {
    difficulty = "moderate";
  } else {
    difficulty = "challenging";
  }

  // Create a direct transition route
  routes.push({
    id: "route-demo-" + Math.floor(Math.random() * 1000),
    fromCareerId: from.id,
    toCareerId: to.id,
    difficulty,
    matchOverlapPercentage: skillMatch.skillCoveragePercentage,
    additionalSkillsRequired: missingSkillNames.length,
    keyBridgeSkillNames: transferableSkillNames.slice(0, 3),
    estimatedTransitionMonths: estimateTransitionMonths(coverage, missingSkillNames.length),
  });

  // If there are significant gaps, create a stepping-stone route
  if (missingSkillNames.length > 3 && coverage < 70) {
    // Find a middle career that shares some skills
    const middleCareer = findMiddleCareer(from, to);
    if (middleCareer) {
      routes.push({
        id: "route-demo-" + Math.floor(Math.random() * 1000),
        fromCareerId: from.id,
        toCareerId: middleCareer.id,
        difficulty: coverage >= 60 ? "moderate" : "challenging",
        matchOverlapPercentage: Math.round((skillMatch.skillCoveragePercentage + 50) / 2),
        additionalSkillsRequired: Math.max(1, missingSkillNames.length - 2),
        keyBridgeSkillNames: transferableSkillNames.slice(0, 2),
        estimatedTransitionMonths: estimateTransitionMonths(Math.round((coverage + 50) / 2), missingSkillNames.length - 2),
      });
    }
  }

  return routes;
};

/** Estimate transition months based on skill coverage and gaps */
const estimateTransitionMonths = (coverage: number, additionalSkills: number): number => {
  // Base months per skill gap
  const baseMonths = 3;
  const gapPenalty = additionalSkills * 2;
  const coverageBonus = Math.max(0, (coverage - 50) * 0.5);

  return Math.max(1, Math.round(baseMonths + gapPenalty - coverageBonus));
};

/** Find a middle career that could serve as a stepping stone */
const findMiddleCareer = (from: Career, to: Career): Career | undefined => {
  // Look for careers that share skills with both origin and target
  const fromSkillNames = new Set(from.requiredSkills.map((s) => s.skillName.toLowerCase()));
  const toSkillNames = new Set(to.requiredSkills.map((s) => s.skillName.toLowerCase()));

  // Find intersection
  const commonSkills = [...fromSkillNames].filter((s) => toSkillNames.has(s));

  if (commonSkills.length > 0) {
    // Find a career that has some of these common skills
    // For demo purposes, return the first related career from 'from'
    if (from.relatedCareerIds.length > 0) {
      const related = DEMO_CAREERS.find((c) => c.id === from.relatedCareerIds[0]);
      if (related) return related;
    }
  }

  // If no natural middle point, return undefined (direct transition)
  return undefined;
};

/** Build pathway nodes for the graph */
const buildPathwayNodes = (
  from: Career,
  to: Career,
  routes: TransitionRoute[]
): CareerPathNode[] => {
  const nodes: CareerPathNode[] = [];

  // Add starting career node
  nodes.push({
    id: "node-start-" + from.id,
    careerId: from.id,
    title: from.title,
    domain: from.domain,
    readinessScore: 100,
    isCurrent: true,
    isTarget: false,
    position: { x: 0, y: 0 },
  });

  // Add intermediate careers if there are routes with stepping stones
  const intermediateCareers = routes
    .filter((route) => route.fromCareerId !== route.toCareerId)
    .map((route) => {
      // Try to find a relevant intermediate career
      const middle = findMiddleCareer(
        DEMO_CAREERS.find((c) => c.id === route.fromCareerId)!,
        DEMO_CAREERS.find((c) => c.id === route.toCareerId)!
      );
      return middle;
    })
    .filter((c): c is Career => c !== undefined);

  // Deduplicate and add intermediate nodes
  const seenIds = new Set(nodes.map((n) => n.careerId));
  intermediateCareers
    .filter((c) => !seenIds.has(c.id))
    .forEach((career) => {
      seenIds.add(career.id);
      nodes.push({
        id: "node-intermediate-" + career.id,
        careerId: career.id,
        title: career.title,
        domain: career.domain,
        readinessScore: 70,
        isCurrent: false,
        isTarget: false,
        position: { x: 300, y: 100 },
      });
    });

  // Add target career node
  nodes.push({
    id: "node-target-" + to.id,
    careerId: to.id,
    title: to.title,
    domain: to.domain,
    readinessScore: 0,
    isCurrent: false,
    isTarget: true,
    position: { x: 600, y: 0 },
  });

  return nodes;
};

/** Generate pathway summary */
const generatePathwaySummary = (
  nodes: CareerPathNode[],
  routes: TransitionRoute[],
  skillMatch: ReturnType<typeof calculateSkillMatch>
) => {
  // Count intermediate roles
  const intermediateNodes = nodes.filter(
    (n) => !n.isCurrent && !n.isTarget
  );

  // Calculate total missing skills across all routes
  const allMissingSkills = new Set<string>();
  routes.forEach((route) => {
    // We'll use a simplified approach - count based on skill coverage
    const fromCareer = DEMO_CAREERS.find((c) => c.id === route.fromCareerId);
    const toCareer = DEMO_CAREERS.find((c) => c.id === route.toCareerId);
    if (fromCareer && toCareer) {
      const match = calculateSkillMatch(
        fromCareer.requiredSkills.map((s) => ({
          id: s.skillName.toLowerCase().replace(/\s+/g, "-") as EntityId,
          name: s.skillName,
          category: categorizeSkill(s.skillName),
          proficiency: "intermediate" as ProficiencyLevel,
        })),
        toCareer.requiredSkills.map((s) => ({
          skillName: s.skillName,
          requiredLevel: s.requiredLevel,
          importance: s.importance,
        }))
      );
      match.missingSkillNames.forEach((name) => allMissingSkills.add(name));
    }
  });

  return {
    totalSteps: routes.length,
    intermediateRoles: intermediateNodes.length,
    currentMatchingSkills: skillMatch.matchingSkillNames.length,
    missingSkillsCount: allMissingSkills.size,
    estimatedComplexity: classifyTransitionComplexity(routes.length, skillMatch.skillCoveragePercentage),
    totalTransitionMonths: routes.reduce(
      (sum, route) => sum + route.estimatedTransitionMonths,
      0
    ),
  };
};

/** Classify transition complexity */
const classifyTransitionComplexity = (
  numSteps: number,
  skillCoverage: number
): " straightforward" | " moderate" | " significant" => {
  if (numSteps <= 1 && skillCoverage >= 70) {
    return " straightforward";
  } else if (numSteps <= 2 && skillCoverage >= 50) {
    return " moderate";
  } else {
    return " significant";
  }
};