/**
 * SkillBridge AI — Centralized Application Route Paths
 */

export const PUBLIC_ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
} as const;

export const ONBOARDING_ROUTES = {
  root: "/onboarding",
} as const;

export const APP_ROUTES = {
  dashboard: "/dashboard",
  profile: "/profile",
  resume: "/resume",
  skills: "/skills",
  careers: "/careers",
  savedCareers: "/saved-careers",
  skillGap: "/skill-gap",
  careerPathways: "/career-pathways",
  careerSimulator: "/career-simulator",
  simulator: "/simulator",
  learningRoadmap: "/learning-roadmap",
  roadmap: "/roadmap",
  settings: "/settings",
} as const;

export const ROUTES = {
  ...PUBLIC_ROUTES,
  onboarding: ONBOARDING_ROUTES.root,
  ...APP_ROUTES,
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];
