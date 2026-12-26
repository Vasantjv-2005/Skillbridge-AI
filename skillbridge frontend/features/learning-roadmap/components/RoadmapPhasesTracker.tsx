"use client";

import * as React from "react";
import { CheckCircle2, Circle, Clock, RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type {
  RoadmapPhase,
  RoadmapProgressSummary,
  RoadmapTaskStatus,
} from "../types";

interface RoadmapPhasesTrackerProps {
  phases: RoadmapPhase[];
  taskStatuses: Record<string, RoadmapTaskStatus>;
  progress: RoadmapProgressSummary;
  onUpdateTaskStatus: (taskId: string, status: RoadmapTaskStatus) => void;
  onResetProgress: () => void;
}

const PRIORITY_BADGE: Record<
  "critical" | "important" | "additional",
  { label: string; variant: "destructive" | "warning" | "secondary" }
> = {
  critical: { label: "Critical", variant: "destructive" },
  important: { label: "Important", variant: "warning" },
  additional: { label: "Additional", variant: "secondary" },
};

const STATUS_BADGE: Record<
  RoadmapTaskStatus,
  { label: string; variant: "outline" | "info" | "success" }
> = {
  not_started: { label: "Not Started", variant: "outline" },
  in_progress: { label: "In Progress", variant: "info" },
  completed: { label: "Completed", variant: "success" },
};

export function RoadmapPhasesTracker({
  phases,
  taskStatuses,
  progress,
  onUpdateTaskStatus,
  onResetProgress,
}: RoadmapPhasesTrackerProps) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-semibold text-navy-primary">
              3. Personalized Learning Roadmap & Progress Tracking
            </CardTitle>
            <p className="mt-1 text-sm text-text-secondary">
              Only phases relevant to your current skill gaps are generated.
              Track task statuses locally as you progress.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetProgress}
            disabled={
              progress.completedCount === 0 && progress.inProgressCount === 0
            }
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Progress
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Overall Status Bar */}
        <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-navy-primary">
              Overall Completion: {progress.overallProgressPercentage}% (
              {progress.completedCount} of {progress.totalTasks} tasks)
            </span>
            <div className="flex flex-wrap items-center gap-3 text-text-secondary">
              <span>Not Started: {progress.notStartedCount}</span>
              <span>In Progress: {progress.inProgressCount}</span>
              <span className="font-medium text-status-success">
                Completed: {progress.completedCount}
              </span>
            </div>
          </div>
          <Progress
            value={progress.overallProgressPercentage}
            className="h-2.5"
          />
        </div>

        {/* Phase Cards */}
        <div className="space-y-5">
          {phases.map((phase) => {
            const phaseProg = progress.phaseProgress.find(
              (p) => p.phaseId === phase.id
            );
            const phasePercent = phaseProg?.percentage ?? 0;

            return (
              <div
                key={phase.id}
                className="rounded-lg border border-border bg-card p-4 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-navy-primary">
                      {phase.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {phase.subtitle}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" size="sm">
                      {phase.totalHours} hrs
                    </Badge>
                    <Badge
                      variant={phasePercent === 100 ? "success" : "secondary"}
                      size="sm"
                    >
                      {phaseProg?.completedTasks ?? 0}/{phase.tasks.length}{" "}
                      done ({phasePercent}%)
                    </Badge>
                  </div>
                </div>

                <Progress value={phasePercent} className="h-1.5" />

                <div className="space-y-3">
                  {phase.tasks.map((task) => {
                    const status = taskStatuses[task.id] ?? task.defaultStatus;
                    const priorityMeta = PRIORITY_BADGE[task.priority];
                    const statusMeta = STATUS_BADGE[status];

                    return (
                      <div
                        key={task.id}
                        className={`rounded-md border p-3.5 transition-colors ${
                          status === "completed"
                            ? "border-status-success-border bg-status-success-soft/30"
                            : status === "in_progress"
                              ? "border-blue-light bg-blue-soft/40"
                              : "border-border bg-background/60"
                        }`}
                      >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              {status === "completed" ? (
                                <CheckCircle2
                                  className="h-4 w-4 text-status-success shrink-0"
                                  aria-hidden="true"
                                />
                              ) : status === "in_progress" ? (
                                <Clock
                                  className="h-4 w-4 text-primary shrink-0"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle
                                  className="h-4 w-4 text-text-muted shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <p className="text-sm font-semibold text-text-primary">
                                {task.title}
                              </p>
                              <Badge variant={priorityMeta.variant} size="sm">
                                {priorityMeta.label}
                              </Badge>
                              <Badge variant={statusMeta.variant} size="sm">
                                {statusMeta.label}
                              </Badge>
                            </div>

                            <p className="text-xs leading-relaxed text-text-secondary">
                              {task.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-muted">
                              <span>
                                Skill:{" "}
                                <strong className="text-text-secondary">
                                  {task.associatedSkill}
                                </strong>
                              </span>
                              <span>
                                Target:{" "}
                                <strong className="capitalize text-text-secondary">
                                  {task.requiredProficiency}
                                </strong>
                              </span>
                              <span>
                                Est. Effort:{" "}
                                <strong className="text-navy-primary">
                                  {task.estimatedHours} hrs
                                </strong>
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap shrink-0 items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant={
                                status === "not_started" ? "default" : "outline"
                              }
                              onClick={() =>
                                onUpdateTaskStatus(task.id, "not_started")
                              }
                            >
                              {status === "completed"
                                ? "Reopen"
                                : "Not Started"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={
                                status === "in_progress" ? "default" : "outline"
                              }
                              onClick={() =>
                                onUpdateTaskStatus(task.id, "in_progress")
                              }
                            >
                              In Progress
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={
                                status === "completed" ? "teal" : "outline"
                              }
                              onClick={() =>
                                onUpdateTaskStatus(task.id, "completed")
                              }
                            >
                              Completed
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
