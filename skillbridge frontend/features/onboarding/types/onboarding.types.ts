/**
 * SkillBridge AI — Onboarding Types
 * TypeScript contracts for the multi-step onboarding flow.
 */

export type OnboardingStep =
  | "welcome"
  | "education"
  | "status"
  | "interests"
  | "experience"
  | "review"
  | "complete";

export interface OnboardingFormData {
  educationLevel?: string;
  degreeOrQualification?: string;
  fieldOfStudy?: string;
  graduationYear?: string;
  careerStatus?: string;
  careerInterests: string[];
  experienceLevel?: string;
  currentSkills: string[];
  experienceDescription?: string;
}

export interface OnboardingStepConfig {
  id: OnboardingStep;
  label: string;
  description: string;
}

export const ONBOARDING_STEPS: OnboardingStepConfig[] = [
  {
    id: "welcome",
    label: "Welcome",
    description: "Get started with SkillBridge AI",
  },
  {
    id: "education",
    label: "Education",
    description: "Tell us about your education background",
  },
  {
    id: "status",
    label: "Career Status",
    description: "What is your current career situation?",
  },
  {
    id: "interests",
    label: "Career Interests",
    description: "Which career paths interest you?",
  },
  {
    id: "experience",
    label: "Experience & Skills",
    description: "Share your experience and current skills",
  },
  {
    id: "review",
    label: "Review & Complete",
    description: "Review your information before finishing",
  },
  {
    id: "complete",
    label: "Complete",
    description: "You're all set!",
  },
];

export const STEP_LABELS: Record<OnboardingStep, string> = {
  welcome: "Welcome",
  education: "Education Background",
  status: "Current Career Status",
  interests: "Career Interests",
  experience: "Experience & Skills",
  review: "Review & Complete",
  complete: "Onboarding Complete",
};
