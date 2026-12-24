"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ONBOARDING_STEPS, type OnboardingStep } from "@/features/onboarding/types/onboarding.types";

interface OnboardingProgressProps {
  currentStep: OnboardingStep;
}

export function OnboardingProgress({ currentStep }: OnboardingProgressProps) {
  const currentIndex = ONBOARDING_STEPS.findIndex((s) => s.id === currentStep);
  const total = ONBOARDING_STEPS.length;
  const progress = ((currentIndex + 1) / total) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-medium text-text-muted uppercase tracking-wider">
        <span>Step {currentIndex + 1} of {total}</span>
        <span>{Math.round(progress)}% complete</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-border-strong overflow-hidden">
        <div
          className="h-full bg-blue-primary transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <div className="flex gap-1 text-[10px] font-medium">
        {ONBOARDING_STEPS.map((step, index) => (
          <React.Fragment key={step.id}>
            <div
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold transition-colors",
                index < currentIndex
                  ? "bg-blue-primary border-blue-primary text-white"
                  : index === currentIndex
                    ? "bg-card border-blue-primary text-blue-primary shadow-[var(--shadow-xs)]"
                    : "bg-card border-border-strong text-text-muted"
              )}
            >
              {index < currentIndex ? (
                <ChevronRight className="h-2.5 w-2.5" aria-hidden="true" />
              ) : (
                step.id.charAt(0).toUpperCase()
              )}
            </div>
            {index < ONBOARDING_STEPS.length - 1 && (
              <div className="flex h-[1px] w-2 shrink-0 bg-border-strong" />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

OnboardingProgress.displayName = "OnboardingProgress";
