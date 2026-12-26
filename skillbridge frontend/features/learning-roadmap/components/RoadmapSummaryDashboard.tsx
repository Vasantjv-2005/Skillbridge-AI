"use client";

import * as React from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowRight,
  Compass,
  GitCompareArrows,
  Info,
  Network,
  PlayCircle,
  SlidersHorizontal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { APP_ROUTES } from "@/constants/routes";
import type {
  GeneratedLearningRoadmap,
  RoadmapProgressSummary,
  RoadmapTaskStatus,
} from "../types";

interface RoadmapSummaryDashboardProps {
  roadmap: GeneratedLearningRoadmap;
  progress: RoadmapProgressSummary;
  weeklyHours: number;
  totalWeeks: number;
  onUpdateTaskStatus: (taskId: string, status: RoadmapTaskStatus) => void;
}

const emptySubscribe = () => () => {};

export function RoadmapSummaryDashboard({
  roadmap,
  progress,
  weeklyHours,
  totalWeeks,
  onUpdateTaskStatus,
}: RoadmapSummaryDashboardProps) {
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const estimatedMonths = Number((totalWeeks / 4.33).toFixed(1));

  const phaseChartData = React.useMemo(
    () =>
      roadmap.phases.map((phase) => {
        const phaseProg = progress.phaseProgress.find(
          (p) => p.phaseId === phase.id
        );
        return {
          phase: `P${phase.phaseNumber}`,
          title: phase.title,
          hours: phase.totalHours,
          completion: phaseProg?.percentage ?? 0,
        };
      }),
    [roadmap.phases, progress.phaseProgress]
  );

  return (
    <section aria-label="Roadmap Summary Dashboard" className="space-y-6">
      <div className="flex items-start gap-3 rounded-lg border border-blue-light bg-blue-soft px-4 py-3 text-sm text-navy-primary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <p className="font-semibold">
            Illustrative Frontend Learning Roadmap
          </p>
          <p className="mt-0.5 text-xs text-text-secondary">
            Phases, estimated hours, and weekly schedules are deterministic
            frontend projections using demo skills — not live course availability
            or externally verified prerequisites.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Roadmap Summary
              </p>
              <CardTitle className="mt-1 flex flex-wrap items-center gap-2 text-xl font-bold text-navy-primary">
                <span>{roadmap.fromCareer.title}</span>
                <ArrowRight
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                <span>{roadmap.toCareer.title}</span>
              </CardTitle>
            </div>
            <Badge variant="navy">
              {progress.completedPhasesCount} / {progress.totalPhasesCount}{" "}
              phases completed
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-background/60 p-4">
              <p className="text-xs font-medium text-text-secondary">
                Minimum Additional Skills
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-primary">
                {roadmap.summary.minimumAdditionalCount}
              </p>
              <p className="mt-1.5 text-xs text-text-secondary">
                {roadmap.summary.criticalSkillsRemaining} critical remaining
              </p>
            </div>

            <div className="rounded-lg border border-border bg-background/60 p-4">
              <p className="text-xs font-medium text-text-secondary">
                Total Estimated Effort
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-primary">
                {roadmap.totalEstimatedHours} hrs
              </p>
              <p className="mt-1.5 text-xs text-text-secondary">
                Across {roadmap.phases.length} applicable phases
              </p>
            </div>

            <div className="rounded-lg border border-border bg-background/60 p-4">
              <p className="text-xs font-medium text-text-secondary">
                Est. Completion Duration
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-primary">
                {totalWeeks} wks
              </p>
              <p className="mt-1.5 text-xs text-text-secondary">
                ~{estimatedMonths} mos at {weeklyHours} hrs/week (illustrative)
              </p>
            </div>

            <div className="rounded-lg border border-border bg-background/60 p-4">
              <p className="text-xs font-medium text-text-secondary">
                Overall Roadmap Progress
              </p>
              <p className="mt-1 text-2xl font-bold text-teal-accent">
                {progress.overallProgressPercentage}%
              </p>
              <Progress
                value={progress.overallProgressPercentage}
                className="mt-2 h-2"
              />
              <p className="mt-1 text-[11px] text-text-muted">
                {progress.completedCount} / {progress.totalTasks} tasks done
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Next Recommended Task */}
            <div className="lg:col-span-2 rounded-lg border border-blue-light bg-blue-soft/40 p-4 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  Next Recommended Task
                </p>
                {progress.nextRecommendedTask ? (
                  <>
                    <p className="text-base font-semibold text-navy-primary">
                      {progress.nextRecommendedTask.title}
                    </p>
                    <p className="text-xs text-text-secondary">
                      Skill: {progress.nextRecommendedTask.associatedSkill} •{" "}
                      {progress.nextRecommendedTask.estimatedHours} hrs •
                      Priority:{" "}
                      <span className="capitalize font-medium">
                        {progress.nextRecommendedTask.priority}
                      </span>
                    </p>
                    <p className="text-xs leading-relaxed text-text-secondary">
                      {progress.nextRecommendedTask.description}
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-medium text-status-success">
                    All roadmap tasks are completed! You can reopen any task
                    below or save this completed roadmap.
                  </p>
                )}
              </div>

              {progress.nextRecommendedTask ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      onUpdateTaskStatus(
                        progress.nextRecommendedTask!.id,
                        "in_progress"
                      )
                    }
                  >
                    <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Mark In Progress
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="navy"
                    onClick={() =>
                      onUpdateTaskStatus(
                        progress.nextRecommendedTask!.id,
                        "completed"
                      )
                    }
                  >
                    Mark Completed
                  </Button>
                </div>
              ) : null}
            </div>

            {/* Phase Effort & Completion Chart */}
            <div className="lg:col-span-3 rounded-lg border border-border bg-card p-4">
              <p className="mb-2 text-xs font-semibold text-navy-primary">
                Estimated Effort (Hours) by Applicable Phase
              </p>
              {isMounted && phaseChartData.length > 0 ? (
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={phaseChartData}
                      margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis
                        dataKey="phase"
                        tick={{ fontSize: 12, fill: "#475569" }}
                      />
                      <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                      <RechartsTooltip />
                      <Bar
                        dataKey="hours"
                        name="Estimated Hours"
                        fill="#2563EB"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-52 items-center justify-center text-xs text-text-secondary">
                  Loading phase overview chart…
                </div>
              )}
            </div>
          </div>

          {/* Cross-module Navigation */}
          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button asChild size="sm" variant="outline">
              <Link
                href={`${APP_ROUTES.skillGap}?targetCareerId=${encodeURIComponent(roadmap.toCareer.id)}`}
              >
                <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                Skill Gap Analysis
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link
                href={`${APP_ROUTES.careerSimulator}?fromCareerId=${encodeURIComponent(roadmap.fromCareer.id)}&toCareerId=${encodeURIComponent(roadmap.toCareer.id)}`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Transition Simulator
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href={APP_ROUTES.careerPathways}>
                <Network className="h-3.5 w-3.5" aria-hidden="true" />
                Career Pathways
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href={APP_ROUTES.careers}>
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Career Discovery
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
