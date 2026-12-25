/**
 * SkillBridge AI — Centralized Design Tokens (TypeScript mirror)
 * Source of truth for runtime styling (e.g., Recharts, React Flow nodes, motion).
 * Always mirror CSS custom properties defined in `app/globals.css`.
 */

export const BRAND_COLORS = {
  navyPrimary: "#172554",
  navySecondary: "#1E3A5F",
  bluePrimary: "#2563EB",
  blueSecondary: "#3B82F6",
  blueLight: "#DBEAFE",
  blueSoft: "#EFF6FF",
  tealAccent: "#0F766E",
  tealSoft: "#F0FDFA",
  tealBorder: "#99F6E4",
} as const;

export const NEUTRAL_COLORS = {
  bgMain: "#F8FAFC",
  bgCard: "#FFFFFF",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",
} as const;

export const STATUS_COLORS = {
  success: "#16A34A",
  successSoft: "#F0FDF4",
  warning: "#D97706",
  warningSoft: "#FFFBEB",
  error: "#DC2626",
  errorSoft: "#FEF2F2",
  info: "#2563EB",
  infoSoft: "#EFF6FF",
} as const;

export const DESIGN_TOKENS = {
  colors: {
    brand: BRAND_COLORS,
    neutral: NEUTRAL_COLORS,
    status: STATUS_COLORS,
  },
  radius: {
    sm: "0.375rem",
    md: "0.5rem",
    lg: "0.75rem",
    xl: "1rem",
    full: "9999px",
  },
  transitions: {
    fast: 0.15,
    base: 0.2,
    slow: 0.3,
  },
} as const;
