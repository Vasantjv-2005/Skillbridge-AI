/**
 * Validated runtime environment configuration for the frontend.
 * Only NEXT_PUBLIC_* variables are exposed to client components.
 */

const rawTimeout = Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS ?? 15000);

export const envConfig = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "SkillBridge AI",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  appEnv: (process.env.NEXT_PUBLIC_APP_ENV ??
    process.env.NODE_ENV ??
    "development") as "development" | "staging" | "production" | "test",
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1",
  apiTimeoutMs:
    Number.isFinite(rawTimeout) && rawTimeout > 0 ? rawTimeout : 15000,
  enableDevLogs: process.env.NEXT_PUBLIC_ENABLE_DEV_LOGS === "true",
} as const;
