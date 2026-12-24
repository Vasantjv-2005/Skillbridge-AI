/**
 * Proposed REST API endpoint paths for future backend integration.
 * Confirm and adjust with the backend team before connecting live features.
 */

export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    me: "/auth/me",
  },
  users: {
    profile: "/users/me",
    preferences: "/users/me/preferences",
    onboarding: "/users/me/onboarding",
  },
  resumes: {
    list: "/resumes",
    upload: "/resumes/upload",
    detail: (resumeId: string) => `/resumes/${resumeId}`,
    parse: (resumeId: string) => `/resumes/${resumeId}/parse`,
  },
  skills: {
    list: "/skills",
    detail: (skillId: string) => `/skills/${skillId}`,
    transferable: "/skills/transferable",
  },
  careers: {
    list: "/careers",
    detail: (careerId: string) => `/careers/${careerId}`,
    recommendations: "/careers/recommendations",
  },
  skillGap: {
    analyze: "/skill-gap/analyze",
    report: (reportId: string) => `/skill-gap/reports/${reportId}`,
    byCareer: (careerId: string) => `/skill-gap/careers/${careerId}`,
  },
  pathways: {
    graph: "/career-pathways/graph",
    routes: "/career-pathways/routes",
  },
  simulator: {
    run: "/simulator/transitions",
  },
  roadmap: {
    list: "/roadmaps",
    generate: "/roadmaps/generate",
    detail: (roadmapId: string) => `/roadmaps/${roadmapId}`,
    progress: (roadmapId: string) => `/roadmaps/${roadmapId}/progress`,
  },
} as const;
