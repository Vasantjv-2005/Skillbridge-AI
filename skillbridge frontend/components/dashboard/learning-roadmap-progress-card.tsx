"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Map } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { APP_ROUTES } from "@/constants/routes";
import type {
  RoadmapPhase,
  RoadmapProgressSummary,
} from "@/features/learning-roadmap";

interface LearningRoadmapProgressCardProps {
  targetCareerId: string;
  targetCareerTitle: string;
  phases: RoadmapPhase[];
  progress: RoadmapProgressSummary;
  remainingHours: number;
}

/**
 * Displays live roadmap progress computed from deterministic tasks and local storage.
 */
export function LearningRoadmapProgressCard({
  targetCareerId,
  targetCareerTitle,
  phases,
  progress,
  remainingHours,
}: LearningRoadmapProgressCardProps) {
  const activePhaseProgress =
    progress.phaseProgress.find((p) => p.completedTasks < p.totalTasks) ??
    progress.phaseProgress[progress.phaseProgress.length - 1] ??
    null;

  const currentPhase = activePhaseProgress
    ? phases.find((p) => p.id === activePhaseProgress.phaseId)
    : null;

  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-navy-primary">
              <Map className="h-4 w-4 text-blue-primary" aria-hidden="true" />
              Learning Roadmap Progress
            </CardTitle>
            <Badge variant="teal" size="sm">
              {progress.overallProgressPercentage}% complete
            </Badge>
          </div>
          <p className="text-xs text-text-secondary">
            Active plan for {targetCareerTitle} (tracked locally in browser).
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-text-secondary">
                {progress.completedCount} of {progress.totalTasks} tasks
                completed
              </span>
              <span className="font-semibold text-navy-primary">
                ~{remainingHours} hrs remaining
              </span>
            </div>
            <Progress
              value={progress.overallProgressPercentage}
              className="h-2.5"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-background/70 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                Current Learning Phase
              </p>
              <p className="mt-1 text-sm font-semibold text-navy-primary">
                {currentPhase ? currentPhase.title : "Roadmap Ready"}
              </p>
              {activePhaseProgress ? (
                <p className="mt-0.5 text-xs text-text-secondary">
                  {activePhaseProgress.completedTasks}/
                  {activePhaseProgress.totalTasks} phase tasks done
                </p>
              ) : null}
            </div>

            <div className="rounded-lg border border-blue-light bg-blue-soft/45 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-blue-primary">
                Next Recommended Task
              </p>
              {progress.nextRecommendedTask ? (
                <>
                  <p className="mt-1 text-sm font-semibold text-navy-primary line-clamp-1">
                    {progress.nextRecommendedTask.title}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {progress.nextRecommendedTask.associatedSkill} •{" "}
                    {progress.nextRecommendedTask.estimatedHours} hrs
                  </p>
                </>
              ) : (
                <p className="mt-1 text-sm font-medium text-status-success">
                  All tasks completed
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </div>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1">
        <Button asChild size="sm" variant="navy" className="w-full">
          <Link
            href={`${APP_ROUTES.learningRoadmap}?targetCareerId=${encodeURIComponent(targetCareerId)}`}
          >
            Continue Learning Roadmap
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </Card>
  );
}
