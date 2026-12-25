import type { Transition } from "framer-motion";

/**
 * Shared Framer Motion presets for SkillBridge AI.
 * Subtle, restrained SaaS motion — no bouncing or heavy scaling.
 * Global reduced-motion preferences are enforced via <MotionConfig reducedMotion="user">.
 */
export const MOTION_EASE = [0.2, 0.8, 0.2, 1] as const;

export const MOTION_TRANSITIONS = {
  fast: { duration: 0.15, ease: MOTION_EASE } satisfies Transition,
  base: { duration: 0.2, ease: MOTION_EASE } satisfies Transition,
  slow: { duration: 0.28, ease: MOTION_EASE } satisfies Transition,
} as const;

export const FADE_IN_UP = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: MOTION_TRANSITIONS.base,
} as const;

export const SUBTLE_TAP = {
  scale: 0.985,
} as const;
