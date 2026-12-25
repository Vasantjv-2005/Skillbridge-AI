"use client";

import * as React from "react";
import { Compass, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface OnboardingWelcomeStepProps {
  onContinue: () => void;
}

export function OnboardingWelcomeStep({ onContinue }: OnboardingWelcomeStepProps) {
  return (
    <motion.div {...FADE_IN_UP} className="space-y-8">
      <Card>
        <CardHeader className="text-center space-y-4">
          <div className="flex items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-soft text-primary">
              <Compass className="h-6 w-6" aria-hidden="true" />
            </div>
          </div>
          <CardTitle className="text-[2rem] font-semibold tracking-tight text-text-primary">
            Welcome to SkillBridge AI
          </CardTitle>
          <CardDescription className="text-text-secondary">
            Discover your existing skills, explore career opportunities,
            identify skill gaps, and build a personalized path toward your
            next career.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-light text-primary">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">
              Skill Discovery
            </h3>
            <p className="text-xs text-text-muted">
              Understand your existing capabilities
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-light text-primary">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">
              Career Exploration
            </h3>
            <p className="text-xs text-text-muted">
              Find roles that match your abilities
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-light text-primary">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">
              Personalized Roadmap
            </h3>
            <p className="text-xs text-text-muted">
              Plan your next career move with clarity
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <p className="text-xs text-text-muted">
          This onboarding flow helps us personalize your experience.
          All information is used only within this frontend demonstration.
        </p>
        <Button
          type="button"
          size="lg"
          className="w-full sm:w-auto"
          onClick={onContinue}
        >
          Get Started <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </motion.div>
  );
}

OnboardingWelcomeStep.displayName = "OnboardingWelcomeStep";
