"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * Centralized root client providers.
 * Enforces reduced-motion preferences globally and mounts shared tooltip context.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={180}>{children}</TooltipProvider>
    </MotionConfig>
  );
}
