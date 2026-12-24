"use client";

import * as React from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface OnboardingCompleteProps {
  onContinueToDashboard: () => void;
}

export function OnboardingComplete({ onContinueToDashboard }: OnboardingCompleteProps) {
  return (
    <motion.div {...FADE_IN_UP} className="space-y-8 text-center">
      <div className="flex items-center justify-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-status-success text-white shadow-[var(--shadow-md)]">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
      </div>
      <Card>
        <CardHeader className="space-y-4">
          <CardTitle className="text-[2rem] font-semibold tracking-tight text-text-primary">
            You&apos;re all set!
          </CardTitle>
          <CardDescription className="text-text-secondary">
            Your onboarding is complete. We&apos;ve saved your preferences and
            will use them to personalize your career recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-soft text-primary">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-text-primary">
                  Explore your dashboard
                </p>
                <p className="mt-0.5 text-xs text-text-muted">
                  View your skill profile and career recommendations
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-soft text-primary">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-text-primary">
                  Start skill gap analysis
                </p>
                <p className="mt-0.5 text-xs text-text-muted">
                  Identify skills to develop for your target career
                </p>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              asChild
              variant="outline"
              className="flex-1"
              onClick={() => {}}
            >
              <Link href={ROUTES.home}>Back to Home</Link>
            </Button>
            <Button
              type="button"
              size="lg"
              className="flex-1"
              onClick={onContinueToDashboard}
            >
              Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-4 text-xs text-text-muted">
            Demo mode — onboarding data is not persisted to a backend.
          </p>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

OnboardingComplete.displayName = "OnboardingComplete";
