"use client";

import { MEDIA_QUERIES } from "@/constants/breakpoints";
import { useMediaQuery } from "./use-media-query";

/**
 * Returns true below the laptop breakpoint (1024px),
 * matching the switch from persistent sidebar to slide-over drawer.
 */
export function useIsMobile(): boolean {
  return useMediaQuery(MEDIA_QUERIES.mobile);
}
