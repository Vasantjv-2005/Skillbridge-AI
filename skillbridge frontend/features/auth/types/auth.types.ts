/**
 * SkillBridge AI — Authentication Types
 * TypeScript contracts for login, register, and forgot password forms.
 */

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterFormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface ForgotPasswordFormData {
  email: string;
}

export interface AuthError {
  field: string;
  message: string;
}

export interface AuthState {
  status: "idle" | "loading" | "success" | "error";
  error: string | null;
  message: string | null;
}

export interface CareerInterest {
  value: string;
  label: string;
}

export const CAREER_INTERESTS: CareerInterest[] = [
  { value: "frontend", label: "Frontend Development" },
  { value: "backend", label: "Backend Development" },
  { value: "fullstack", label: "Full-Stack Development" },
  { value: "data-science", label: "Data Science" },
  { value: "data-analytics", label: "Data Analytics" },
  { value: "machine-learning", label: "Machine Learning" },
  { value: "artificial-intelligence", label: "Artificial Intelligence" },
  { value: "cloud-engineering", label: "Cloud Engineering" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "ui-ux-design", label: "UI/UX Design" },
  { value: "product-management", label: "Product Management" },
  { value: "other", label: "Other" },
];

export const EDUCATION_LEVELS = [
  { value: "high-school", label: "High School" },
  { value: "associate", label: "Associate Degree" },
  { value: "bachelor", label: "Bachelor's Degree" },
  { value: "master", label: "Master's Degree" },
  { value: "doctorate", label: "Doctorate" },
  { value: "other", label: "Other" },
] as const;

export const CAREER_STATUSES = [
  { value: "student", label: "Student" },
  { value: "recent_graduate", label: "Recent Graduate" },
  { value: "working_professional", label: "Working Professional" },
  { value: "career_switcher", label: "Career Switcher" },
  { value: "other", label: "Other" },
] as const;

export const EXPERIENCE_LEVELS = [
  { value: "entry", label: "Entry Level (0–2 years)" },
  { value: "mid", label: "Mid Level (3–5 years)" },
  { value: "senior", label: "Senior Level (6–10 years)" },
  { value: "lead", label: "Lead / Principal (10+ years)" },
] as const;
