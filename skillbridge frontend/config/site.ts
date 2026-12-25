import { envConfig } from "./env";

export const siteConfig = {
  name: envConfig.appName,
  shortName: "SkillBridge",
  title: "SkillBridge AI — Intelligent Skill-to-Career Discovery & Transition Platform",
  description:
    "Discover career opportunities from your existing skills, analyze skill gaps, simulate transitions, and follow personalized learning roadmaps.",
  url: envConfig.appUrl,
  version: "0.1.0",
  phase: "Phase 0 — Architecture & Design Foundation",
} as const;
