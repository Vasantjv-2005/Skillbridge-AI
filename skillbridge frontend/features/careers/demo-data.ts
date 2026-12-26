/**
 * SkillBridge AI — Frontend Demo Career Data
 * Phase 6: Career Discovery and Recommendations
 * Illustrative data for frontend development — NOT connected to backend APIs.
 * Structured for future backend integration.
 */

import type {
  Career,
  CareerRecommendation,
} from "@/types/career";
import type { ProficiencyLevel } from "@/types/common";

/**
 * Primitive types used in demo data.
 */
export type DemoSkill = {
  name: string;
  category: "technical" | "analytical" | "soft";
  proficiency: "beginner" | "intermediate" | "advanced" | "expert";
};

export type DemoCareerSalaryRange = {
  currency: string;
  minAnnual: number;
  maxAnnual: number;
  region?: string;
};

export type DemoCareerSkillRequirement = {
  skillName: string;
  requiredLevel: ProficiencyLevel;
  importance: "core" | "recommended" | "optional";
};

/**
 * Demo career records — structured for future backend API integration.
 * Each record mirrors the `Career` type from `types/career.ts`.
 */
export const DEMO_CAREERS: Career[] = [
  {
    id: "1",
    title: "Software Engineer",
    slug: "software-engineer",
    domain: "Software Development",
    summary: "Design, develop, and maintain software applications and systems.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 2, max: 5 },
    requiredSkills: [
      { skillId: "1", skillName: "JavaScript", requiredLevel: "expert", importance: "core" },
      { skillId: "2", skillName: "React", requiredLevel: "expert", importance: "core" },
      { skillId: "3", skillName: "TypeScript", requiredLevel: "expert", importance: "core" },
      { skillId: "4", skillName: "SQL", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "5", skillName: "Git", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["2", "3"],
  },
  {
    id: "2",
    title: "Frontend Developer",
    slug: "frontend-developer",
    domain: "Software Development",
    summary: "Build user-facing interfaces and experiences with modern web technologies.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 1, max: 4 },
    requiredSkills: [
      { skillId: "6", skillName: "JavaScript", requiredLevel: "expert", importance: "core" },
      { skillId: "7", skillName: "React", requiredLevel: "expert", importance: "core" },
      { skillId: "8", skillName: "HTML/CSS", requiredLevel: "expert", importance: "core" },
      { skillId: "9", skillName: "CSS Preprocessors", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "10", skillName: "Responsive Design", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["1", "3"],
  },
  {
    id: "3",
    title: "Full Stack Developer",
    slug: "full-stack-developer",
    domain: "Software Development",
    summary: "Work across the entire stack — from database to client interface.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 3, max: 6 },
    requiredSkills: [
      { skillId: "1", skillName: "JavaScript", requiredLevel: "expert", importance: "core" },
      { skillId: "11", skillName: "Node.js", requiredLevel: "expert", importance: "core" },
      { skillId: "12", skillName: "Express", requiredLevel: "intermediate", importance: "core" },
      { skillId: "13", skillName: "MongoDB", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "14", skillName: "API Design", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["1", "2"],
  },
  {
    id: "4",
    title: "Data Scientist",
    slug: "data-scientist",
    domain: "Data Science & Analytics",
    summary: "Analyze complex data to identify trends, build predictive models, and inform business strategy.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 2, max: 5 },
    requiredSkills: [
      { skillId: "15", skillName: "Python", requiredLevel: "expert", importance: "core" },
      { skillId: "16", skillName: "Machine Learning", requiredLevel: "expert", importance: "core" },
      { skillId: "17", skillName: "Statistical Analysis", requiredLevel: "expert", importance: "core" },
      { skillId: "18", skillName: "SQL", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "19", skillName: "Data Visualization", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["5", "6"],
  },
  {
    id: "5",
    title: "Machine Learning Engineer",
    slug: "machine-learning-engineer",
    domain: "Artificial Intelligence",
    summary: "Design and deploy machine learning models and pipelines at scale.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 3, max: 6 },
    requiredSkills: [
      { skillId: "15", skillName: "Python", requiredLevel: "expert", importance: "core" },
      { skillId: "20", skillName: "TensorFlow", requiredLevel: "expert", importance: "core" },
      { skillId: "21", skillName: "PyTorch", requiredLevel: "expert", importance: "core" },
      { skillId: "22", skillName: "Data Pipelines", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "23", skillName: "Model Deployment", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["4", "6"],
  },
  {
    id: "6",
    title: "Data Analyst",
    slug: "data-analyst",
    domain: "Data Science & Analytics",
    summary: "Interpret data and produce actionable reports to support business decision-making.",
    demandOutlook: "moderate",
    typicalExperienceYears: { min: 1, max: 3 },
    requiredSkills: [
      { skillId: "15", skillName: "Python", requiredLevel: "intermediate", importance: "core" },
      { skillId: "24", skillName: "Excel", requiredLevel: "expert", importance: "core" },
      { skillId: "25", skillName: "SQL", requiredLevel: "expert", importance: "core" },
      { skillId: "26", skillName: "Tableau", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "27", skillName: "Statistical Analysis", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["4", "7"],
  },
  {
    id: "7",
    title: "Cybersecurity Analyst",
    slug: "cybersecurity-analyst",
    domain: "Cybersecurity",
    summary: "Protect organizations from security threats, monitor networks, and respond to incidents.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 2, max: 5 },
    requiredSkills: [
      { skillId: "28", skillName: "Network Security", requiredLevel: "expert", importance: "core" },
      { skillId: "29", skillName: "Risk Assessment", requiredLevel: "expert", importance: "core" },
      { skillId: "30", skillName: "Compliance", requiredLevel: "expert", importance: "core" },
      { skillId: "31", skillName: "Security Information and Event Management", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "32", skillName: "Incident Response", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["8", "9"],
  },
  {
    id: "8",
    title: "Security Engineer",
    slug: "security-engineer",
    domain: "Cybersecurity",
    summary: "Build and maintain secure systems and architectures, implement protective controls.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 3, max: 6 },
    requiredSkills: [
      { skillId: "28", skillName: "Network Security", requiredLevel: "expert", importance: "core" },
      { skillId: "33", skillName: "Cryptography", requiredLevel: "expert", importance: "core" },
      { skillId: "34", skillName: "Application Security", requiredLevel: "expert", importance: "core" },
      { skillId: "35", skillName: "Penetration Testing", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "36", skillName: "Security Auditing", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["7", "9"],
  },
  {
    id: "9",
    title: "Cloud Architect",
    slug: "cloud-architect",
    domain: "Cloud Computing & DevOps",
    summary: "Design and manage cloud infrastructure, optimize scalability and cost-efficiency.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 5, max: 8 },
    requiredSkills: [
      { skillId: "37", skillName: "AWS", requiredLevel: "expert", importance: "core" },
      { skillId: "38", skillName: "Azure", requiredLevel: "expert", importance: "core" },
      { skillId: "39", skillName: "Google Cloud", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "40", skillName: "Docker", requiredLevel: "expert", importance: "recommended" },
      { skillId: "41", skillName: "Kubernetes", requiredLevel: "expert", importance: "recommended" },
    ],
    relatedCareerIds: ["10", "11"],
  },
  {
    id: "10",
    title: "DevOps Engineer",
    slug: "devops-engineer",
    domain: "Cloud Computing & DevOps",
    summary: "Automate deployment pipelines, manage infrastructure, and ensure reliability of production environments.",
    demandOutlook: "moderate",
    typicalExperienceYears: { min: 3, max: 5 },
    requiredSkills: [
      { skillId: "40", skillName: "Docker", requiredLevel: "expert", importance: "core" },
      { skillId: "41", skillName: "Kubernetes", requiredLevel: "expert", importance: "core" },
      { skillId: "42", skillName: "CI/CD Pipelines", requiredLevel: "expert", importance: "core" },
      { skillId: "43", skillName: "Infrastructure as Code", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "44", skillName: "Monitoring and Logging", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["9", "11"],
  },
  {
    id: "11",
    title: "Site Reliability Engineer",
    slug: "site-reliability-engineer",
    domain: "Cloud Computing & DevOps",
    summary: "Ensure system reliability and scalability at production scale, manage incident response.",
    demandOutlook: "moderate",
    typicalExperienceYears: { min: 4, max: 7 },
    requiredSkills: [
      { skillId: "41", skillName: "Kubernetes", requiredLevel: "expert", importance: "core" },
      { skillId: "45", skillName: "Monitoring Systems", requiredLevel: "expert", importance: "core" },
      { skillId: "46", skillName: "Observability", requiredLevel: "expert", importance: "core" },
      { skillId: "47", skillName: "Scripting (Python/Go)", requiredLevel: "expert", importance: "recommended" },
      { skillId: "48", skillName: "Incident Management", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["9", "10"],
  },
  {
    id: "12",
    title: "Product Manager",
    slug: "product-manager",
    domain: "Product Management",
    summary: "Define product strategy, prioritize features, and lead cross-functional teams to deliver value.",
    demandOutlook: "moderate",
    typicalExperienceYears: { min: 2, max: 5 },
    requiredSkills: [
      { skillId: "49", skillName: "Product Strategy", requiredLevel: "expert", importance: "core" },
      { skillId: "50", skillName: "Stakeholder Management", requiredLevel: "expert", importance: "core" },
      { skillId: "51", skillName: "Data Analysis", requiredLevel: "expert", importance: "core" },
      { skillId: "52", skillName: "Roadmapping", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "53", skillName: "User Research", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["13", "14"],
  },
  {
    id: "13",
    title: "UX Designer",
    slug: "ux-designer",
    domain: "UI/UX Design",
    summary: "Design user-centered experiences, conduct research, and create intuitive interfaces.",
    demandOutlook: "moderate",
    typicalExperienceYears: { min: 2, max: 4 },
    requiredSkills: [
      { skillId: "54", skillName: "User Research", requiredLevel: "expert", importance: "core" },
      { skillId: "55", skillName: "Wireframing", requiredLevel: "expert", importance: "core" },
      { skillId: "56", skillName: "Prototyping", requiredLevel: "expert", importance: "core" },
      { skillId: "57", skillName: "Usability Testing", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "58", skillName: "Design Thinking", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["12", "15"],
  },
  {
    id: "14",
    title: "UI Designer",
    slug: "ui-designer",
    domain: "UI/UX Design",
    summary: "Create visually compelling interfaces and design systems for digital products.",
    demandOutlook: "moderate",
    typicalExperienceYears: { min: 1, max: 3 },
    requiredSkills: [
      { skillId: "59", skillName: "Visual Design", requiredLevel: "expert", importance: "core" },
      { skillId: "60", skillName: "Design Systems", requiredLevel: "expert", importance: "core" },
      { skillId: "61", skillName: "Responsive Design", requiredLevel: "expert", importance: "recommended" },
      { skillId: "62", skillName: "Figma", requiredLevel: "expert", importance: "recommended" },
      { skillId: "63", skillName: "CSS", requiredLevel: "expert", importance: "recommended" },
    ],
    relatedCareerIds: ["12", "15"],
  },
  {
    id: "15",
    title: "Technical Program Manager",
    slug: "technical-program-manager",
    domain: "Business & Management",
    summary: "Lead complex technical programs, coordinate cross-functional teams, and deliver on strategic objectives.",
    demandOutlook: "moderate",
    typicalExperienceYears: { min: 5, max: 8 },
    requiredSkills: [
      { skillId: "50", skillName: "Stakeholder Management", requiredLevel: "expert", importance: "core" },
      { skillId: "64", skillName: "Program Planning", requiredLevel: "expert", importance: "core" },
      { skillId: "65", skillName: "Risk Management", requiredLevel: "intermediate", importance: "core" },
      { skillId: "66", skillName: "Agile Methodologies", requiredLevel: "expert", importance: "recommended" },
      { skillId: "67", skillName: "Budget Management", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["12", "16"],
  },
  {
    id: "16",
    title: "Technical Account Manager",
    slug: "technical-account-manager",
    domain: "Business & Management",
    summary: "Serve as the primary technical liaison between a company and its enterprise customers.",
    demandOutlook: "moderate",
    typicalExperienceYears: { min: 3, max: 5 },
    requiredSkills: [
      { skillId: "68", skillName: "Customer Success", requiredLevel: "expert", importance: "core" },
      { skillId: "69", skillName: "Technical Troubleshooting", requiredLevel: "expert", importance: "core" },
      { skillId: "70", skillName: "Relationship Management", requiredLevel: "expert", importance: "core" },
      { skillId: "71", skillName: "Product Demonstration", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "72", skillName: "Technical Writing", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["15", "17"],
  },
  {
    id: "17",
    title: "Solutions Architect",
    slug: "solutions-architect",
    domain: "Business & Management",
    summary: "Design comprehensive technology solutions that meet business requirements and constraints.",
    demandOutlook: "high",
    typicalExperienceYears: { min: 7, max: 10 },
    requiredSkills: [
      { skillId: "73", skillName: "System Design", requiredLevel: "expert", importance: "core" },
      { skillId: "74", skillName: "Enterprise Architecture", requiredLevel: "expert", importance: "core" },
      { skillId: "75", skillName: "Scalability Planning", requiredLevel: "expert", importance: "core" },
      { skillId: "76", skillName: "Integration Patterns", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "77", skillName: "Total Economic Impact Analysis", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: ["15", "18"],
  },
  {
    id: "18",
    title: "Career Counselor",
    slug: "career-counselor",
    domain: "Business & Management",
    summary: "Guide individuals through career transitions, skill development, and job search strategies.",
    demandOutlook: "stable",
    typicalExperienceYears: { min: 3, max: 5 },
    requiredSkills: [
      { skillId: "78", skillName: "Career Assessment", requiredLevel: "expert", importance: "core" },
      { skillId: "79", skillName: "Goal Setting", requiredLevel: "expert", importance: "core" },
      { skillId: "80", skillName: "Labor Market Analysis", requiredLevel: "intermediate", importance: "core" },
      { skillId: "81", skillName: "Interview Coaching", requiredLevel: "intermediate", importance: "recommended" },
      { skillId: "82", skillName: "Resume Writing", requiredLevel: "intermediate", importance: "recommended" },
    ],
    relatedCareerIds: [],
  },
];

/**
 * Demo career recommendations — generated from skill match analysis.
 * Clearly labelled as frontend demo — not real AI predictions.
 */
export const DEMO_CAREER_RECOMMENDATIONS: CareerRecommendation[] = [
  {
    id: "1",
    career: DEMO_CAREERS[0]!,
    matchScore: 85,
    transferableSkillCount: 4,
    missingSkillCount: 1,
    minimumAdditionalSkills: 1,
    rationale: "Strong match: JavaScript and React expertise align directly with role requirements.",
    generatedAt: new Date().toISOString(),
    matchedSkillNames: ["JavaScript", "React", "TypeScript", "SQL"],
  },
  {
    id: "2",
    career: DEMO_CAREERS[1]!,
    matchScore: 78,
    transferableSkillCount: 3,
    missingSkillCount: 2,
    minimumAdditionalSkills: 2,
    rationale: "Good fit: JavaScript fundamentals transfer well; additional HTML/CSS needed.",
    generatedAt: new Date().toISOString(),
    matchedSkillNames: ["JavaScript", "React", "HTML/CSS"],
  },
  {
    id: "3",
    career: DEMO_CAREERS[4]!,
    matchScore: 72,
    transferableSkillCount: 2,
    missingSkillCount: 3,
    minimumAdditionalSkills: 3,
    rationale: "Interest overlap: Python and ML knowledge provide foundation; additional specialization needed.",
    generatedAt: new Date().toISOString(),
    matchedSkillNames: ["Python"],
  },
  {
    id: "4",
    career: DEMO_CAREERS[6]!,
    matchScore: 81,
    transferableSkillCount: 3,
    missingSkillCount: 2,
    minimumAdditionalSkills: 2,
    rationale: "Strong alignment: Network security knowledge directly maps to analyst role requirements.",
    generatedAt: new Date().toISOString(),
    matchedSkillNames: ["Network Security", "Risk Assessment", "Compliance"],
  },
  {
    id: "5",
    career: DEMO_CAREERS[8]!,
    matchScore: 65,
    transferableSkillCount: 2,
    missingSkillCount: 3,
    minimumAdditionalSkills: 3,
    rationale: "Experience gap: extensive cloud infrastructure knowledge requires practical DevOps exposure.",
    generatedAt: new Date().toISOString(),
    matchedSkillNames: ["Docker", "Kubernetes"],
  },
];

/**
 * Category options for filter facet.
 */
export const DEMO_CAREER_CATEGORIES = [
  { value: "Software Development", label: "Software Development" },
  { value: "Data Science & Analytics", label: "Data Science & Analytics" },
  { value: "Artificial Intelligence", label: "Artificial Intelligence" },
  { value: "Cybersecurity", label: "Cybersecurity" },
  { value: "Cloud Computing & DevOps", label: "Cloud Computing & DevOps" },
  { value: "Product Management", label: "Product Management" },
  { value: "UI/UX Design", label: "UI/UX Design" },
  { value: "Business & Management", label: "Business & Management" },
];

/**
 * Experience level filter options.
 */
export const DEMO_EXPERIENCE_LEVELS = [
  { value: "all", label: "All Levels" },
  { value: "entry", label: "Entry (0-2 years)" },
  { value: "mid", label: "Mid (2-5 years)" },
  { value: "senior", label: "Senior (5+ years)" },
];

/**
 * Work arrangement filter options (where applicable).
 */
export const DEMO_WORK_ARRANGEMENTS = [
  { value: "all", label: "All Arrangements" },
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "on-site", label: "On-site" },
];