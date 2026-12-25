"use client";

import * as React from "react";

import { OnboardingProgress } from "./onboarding-progress";
import { type OnboardingStep } from "@/features/onboarding/types/onboarding.types";

interface OnboardingLayoutProps {
  currentStep: OnboardingStep;
  children: React.ReactNode;
}

/**
 * Shared onboarding shell: step progress indicator only.
 * Navigation (Back / Continue) is owned by each step so there is a single
 * set of controls per screen. Branding lives in the route layout.
 */
export function OnboardingLayout({
  currentStep,
  children,
}: OnboardingLayoutProps) {
  return (
    <div className="flex-1 flex-col">
      {children}
      <OnboardingProgress currentStep={currentStep} />
    </div>
  );
}

OnboardingLayout.displayName = "OnboardingLayout";
