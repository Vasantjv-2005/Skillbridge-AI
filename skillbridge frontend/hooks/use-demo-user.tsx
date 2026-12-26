"use client";

import * as React from "react";

/**
 * Demo user hook providing illustrative user data for Phase 4 dashboard and profile.
 * This is frontend-only demo state — not connected to backend APIs.
 * Will be replaced by actual API data in Phase 11.
 */
export function useDemoUser() {
  const [user] = React.useState(() => ({
    id: "demo-user-1",
    name: "Alex Johnson",
    email: "alex.johnson@skillbridge.ai",
    role: "working_professional" as const,
    skills: [
      { name: "JavaScript", category: "technical", proficiency: "Advanced" },
      { name: "React", category: "technical", proficiency: "Expert" },
      { name: "TypeScript", category: "technical", proficiency: "Expert" },
      { name: "System Design", category: "analytical", proficiency: "Intermediate" },
      { name: "Project Management", category: "soft", proficiency: "Intermediate" },
    ],
    interests: ["Software Engineering", "Product Management", "Data Science"],
    completedOnboarding: true,
  }));

  return user;
}