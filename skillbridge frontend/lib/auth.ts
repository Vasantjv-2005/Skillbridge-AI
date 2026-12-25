/**
 * SkillBridge AI — Frontend authentication demo helpers.
 *
 * No backend is connected in this phase. These helpers simulate sign-in,
 * registration, and password-recovery behaviour for frontend demonstration
 * only. Nothing is stored or transmitted to a real service.
 */

import { z } from "zod";

const DEMO_DELAY_MS = 1500;

/**
 * Reserved demo email that produces a simulated "invalid credentials" error,
 * so the error-state UI can be exercised without a real backend.
 */
export const DEMO_ERROR_EMAIL = "demo.error@example.com";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface DemoAuthResult {
  ok: boolean;
  error?: string;
}

/**
 * Simulates a sign-in request for frontend demonstration purposes.
 * Resolves with an error only for `DEMO_ERROR_EMAIL`.
 */
export async function simulateSignIn(email: string): Promise<DemoAuthResult> {
  await delay(DEMO_DELAY_MS);
  if (email.toLowerCase() === DEMO_ERROR_EMAIL) {
    return {
      ok: false,
      error: "Invalid email or password. Please try again.",
    };
  }
  return { ok: true };
}

/**
 * Simulates an account registration request (frontend demo only).
 * No account is actually created.
 */
export async function simulateRegister(): Promise<DemoAuthResult> {
  await delay(DEMO_DELAY_MS);
  return { ok: true };
}

/**
 * Simulates a password recovery request (frontend demo only).
 * No email is actually sent.
 */
export async function simulateForgotPassword(): Promise<DemoAuthResult> {
  await delay(DEMO_DELAY_MS);
  return { ok: true };
}

/**
 * Zod validation schemas for authentication forms.
 */

export const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(1, { message: "Please enter your password" }),
});

export const registerSchema = z
  .object({
    fullName: z.string().min(2, { message: "Full name must be at least 2 characters" }).trim(),
    email: z.string().email({ message: "Please enter a valid email address" }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" })
      .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
      .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter" })
      .regex(/[0-9]/, { message: "Password must contain at least one number" }),
    confirmPassword: z.string(),
    terms: z.boolean().refine((val) => val === true, {
      message: "You must accept the terms and conditions",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
