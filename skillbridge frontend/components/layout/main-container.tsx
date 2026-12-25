import * as React from "react";
import { cn } from "@/lib/utils";

interface MainContainerProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Consistent responsive content container used across dashboard pages.
 */
export function MainContainer({ children, className }: MainContainerProps) {
  return (
    <main
      id="main-content"
      className={cn(
        "flex-1 w-full mx-auto max-w-[1440px] px-[var(--space-page-x)] py-[var(--space-page-y)]",
        className
      )}
    >
      {children}
    </main>
  );
}
