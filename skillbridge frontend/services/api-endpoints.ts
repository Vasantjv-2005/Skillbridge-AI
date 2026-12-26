/** API paths used by frontend services. Authentication paths match the backend. */

export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    me: "/auth/me",
  },
  users: {
    profile: "/users/me",
    preferences: "/users/me/preferences",
  },
  resumes: {
    list: "/resumes",
    upload: "/resumes/upload",
    detail: (resumeId: string) => `/resumes/${resumeId}`,
  },
  skills: {
    list: "/skills",
    detail: (skillId: string) => `/skills/${skillId}`,
    mine: "/skills/me",
    mineDetail: (skillId: string) => `/skills/me/${skillId}`,
    transferable: "/skills/me/transferable",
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
