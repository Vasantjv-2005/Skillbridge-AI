"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Info, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { APP_ROUTES } from "@/constants/routes";
import type { TransitionDifficulty } from "@/types/pathway";

interface CareerReadinessOverviewProps {
  currentCareerTitle: string;
  targetCareerId: string;
  targetCareerTitle: string;
  targetCareerDomain: string;
  readinessScore: number;
  directSatisfactionRate: number;
  roadmapProgressPercentage: number;
  difficulty: TransitionDifficulty;
  skillsSatisfied: number;
  totalRequiredSkills: number;
  userSkillsCount: number;
}

const DIFFICULTY_META: Record<
  TransitionDifficulty,
  { label: string; variant: "success" | "warning" | "destructive" }
> = {
  easy: { label: "Manageable Transition", variant: "success" },
  moderate: { label: "Moderate Transition", variant: "warning" },
  challenging: { label: "Significant Transition", variant: "destructive" },
};

/**
 * Prominent command-center Career Readiness Overview with circular SVG gauge.
 */
export function CareerReadinessOverview({
  currentCareerTitle,
  targetCareerId,
  targetCareerTitle,
  targetCareerDomain,
  readinessScore,
  directSatisfactionRate,
  roadmapProgressPercentage,
  difficulty,
  skillsSatisfied,
  totalRequiredSkills,
  userSkillsCount,
}: CareerReadinessOverviewProps) {
  const clampedScore = Math.min(100, Math.max(0, readinessScore));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (clampedScore / 100) * circumference;

  const difficultyMeta = DIFFICULTY_META[difficulty];

  return (
    <Card className="overflow-hidden border-blue-light/80 bg-gradient-to-br from-card via-card to-blue-soft/45">
      <CardContent className="p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[auto_1fr] lg:items-center">
          {/* Circular Readiness Gauge */}
          <div className="flex items-center gap-5 sm:gap-6">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
              <svg
                className="h-32 w-32 -rotate-90"
                viewBox="0 0 128 128"
                role="img"
                aria-label={`Overall career readiness ${clampedScore}%`}
              >
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#DBEAFE"
                  strokeWidth="10"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold tracking-tight text-navy-primary">
                  {clampedScore}%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  Readiness
                </span>
              </div>
            </div>

            <div className="space-y-1.5 lg:hidden">
              <Badge variant="secondary" size="sm">
                Illustrative Demo Estimate
              </Badge>
              <h2 className="text-lg font-bold text-navy-primary">
                Target: {targetCareerTitle}
              </h2>
              <p className="text-xs text-text-secondary">
                {targetCareerDomain}
              </p>
            </div>
          </div>

          {/* Detailed Readiness Context */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="hidden lg:block space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-primary">
                    Career Readiness Overview
                  </span>
                  <Badge variant="secondary" size="sm">
                    Illustrative Demo Estimate
                  </Badge>
                </div>
                <h2 className="text-xl font-bold text-navy-primary">
                  {currentCareerTitle} → {targetCareerTitle}
                </h2>
                <p className="text-xs text-text-secondary">
                  Target domain: {targetCareerDomain}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={difficultyMeta.variant} dot>
                  {difficultyMeta.label}
                </Badge>
                <Button asChild size="sm" variant="outline">
                  <Link
                    href={`${APP_ROUTES.careerSimulator}?targetCareerId=${encodeURIComponent(targetCareerId)}`}
                  >
                    Simulate Transition
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Progress Bars */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 rounded-lg border border-border bg-card/85 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-text-secondary">
                    Direct Skill Match ({skillsSatisfied}/{totalRequiredSkills})
                  </span>
                  <span className="font-semibold text-navy-primary">
                    {directSatisfactionRate}%
                  </span>
                </div>
                <Progress value={directSatisfactionRate} className="h-2" />
              </div>

              <div className="space-y-1.5 rounded-lg border border-border bg-card/85 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-text-secondary">
                    Roadmap Transition Progress
                  </span>
                  <span className="font-semibold text-teal-accent">
                    {roadmapProgressPercentage}%
                  </span>
                </div>
                <Progress
                  value={roadmapProgressPercentage}
                  variant="teal"
                  className="h-2"
                />
              </div>
            </div>

            <p className="flex items-start gap-2 text-xs text-text-secondary">
              <Info
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-primary"
                aria-hidden="true"
              />
              <span>
                Weighted score calculated deterministically from your{" "}
                {userSkillsCount} demo skills against {totalRequiredSkills}{" "}
                listed {targetCareerTitle} requirements (Core = 3, Recommended =
                2, Optional = 1).
              </span>
              <ShieldCheck
                className="hidden h-3.5 w-3.5 shrink-0 text-teal-accent sm:inline"
                aria-hidden="true"
              />
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
