/**
 * SkillBridge AI — Responsive Breakpoints
 * Matches Tailwind v4 `@theme` breakpoints in `app/globals.css`.
 */

export const BREAKPOINTS = {
  sm: 640,  // Large mobile
  md: 768,  // Tablet
  lg: 1024, // Laptop (sidebar switches from drawer to persistent rail)
  xl: 1280, // Desktop
  "2xl": 1536, // Wide desktop
} as const;

export type BreakpointKey = keyof typeof BREAKPOINTS;

export const MEDIA_QUERIES = {
  sm: `(min-width: ${BREAKPOINTS.sm}px)`,
  md: `(min-width: ${BREAKPOINTS.md}px)`,
  lg: `(min-width: ${BREAKPOINTS.lg}px)`,
  xl: `(min-width: ${BREAKPOINTS.xl}px)`,
  "2xl": `(min-width: ${BREAKPOINTS["2xl"]}px)`,
  mobile: `(max-width: ${BREAKPOINTS.lg - 1}px)`,
} as const;
