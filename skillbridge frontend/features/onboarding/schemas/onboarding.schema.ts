/**
 * SkillBridge AI — Onboarding Validation Schemas
 * Zod schemas for each onboarding step.
 *
 * Note: zod v4 takes validation messages as strings directly
 * (e.g. `.min(1, "message")`) rather than `required_error` options.
 */

import { z } from "zod";

export const educationSchema = z.object({
  educationLevel: z.string().min(1, "Please select your education level"),
  degreeOrQualification: z
    .string()
    .trim()
    .min(1, "Degree or qualification is required"),
  fieldOfStudy: z.string().trim().min(1, "Field of study is required"),
  graduationYear: z
    .string()
    .min(1, "Please select your graduation year")
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) >= 1950 && Number(val) <= 2100,
      { message: "Please enter a valid graduation year" }
    ),
});

export const statusSchema = z.object({
  careerStatus: z.string().min(1, "Please select your career status"),
});

export const interestsSchema = z.object({
  careerInterests: z
    .array(z.string())
    .min(1, "Please select at least one career interest"),
});

export const experienceSchema = z.object({
  experienceLevel: z.string().min(1, "Please select your experience level"),
  currentSkills: z
    .array(z.string())
    .min(1, "Please add at least one skill"),
  experienceDescription: z.string().optional(),
});

export type EducationFormData = z.infer<typeof educationSchema>;
export type StatusFormData = z.infer<typeof statusSchema>;
export type InterestsFormData = z.infer<typeof interestsSchema>;
export type ExperienceFormData = z.infer<typeof experienceSchema>;
