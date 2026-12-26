import * as React from "react";
import {
  CheckCircle2,
  Compass,
  Layers,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface DashboardStatsProps {
  skillsIdentified: number;
  strongSkillsCount: number;
  careerMatchScore: number;
  targetCareerTitle: string;
  skillsToImprove: number;
  criticalRemaining: number;
  learningProgressPercentage: number;
  completedTasksCount: number;
  totalTasksCount: number;
  className?: string;
}

/**
 * Four aligned KPI summary cards for the main dashboard.
 */
export function DashboardStats({
  skillsIdentified,
  strongSkillsCount,
  careerMatchScore,
  targetCareerTitle,
  skillsToImprove,
  criticalRemaining,
  learningProgressPercentage,
  completedTasksCount,
  totalTasksCount,
  className,
}: DashboardStatsProps) {
  const kpis = [
    {
      id: "skills-identified",
      label: "Skills Identified",
      value: String(skillsIdentified),
      supporting: `${strongSkillsCount} advanced or expert level`,
      icon: Sparkles,
      accentClass: "bg-blue-soft text-blue-primary",
    },
    {
      id: "career-match",
      label: "Career Match",
      value: `${careerMatchScore}%`,
      supporting: `Weighted fit for ${targetCareerTitle}`,
      icon: Compass,
      accentClass: "bg-blue-soft text-blue-primary",
    },
    {
      id: "skills-to-improve",
      label: "Skills to Improve",
      value: String(skillsToImprove),
      supporting: `${criticalRemaining} critical core gap${criticalRemaining === 1 ? "" : "s"}`,
      icon: Layers,
      accentClass: "bg-status-warning-soft text-status-warning",
    },
    {
      id: "learning-progress",
      label: "Learning Progress",
      value: `${learningProgressPercentage}%`,
      supporting: `${completedTasksCount} of ${totalTasksCount} roadmap tasks done`,
      icon: CheckCircle2,
      accentClass: "bg-teal-soft text-teal-accent",
    },
  ];

  return (
    <section
      aria-label="Key performance indicators"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4",
        className
      )}
    >
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <Card key={kpi.id} className="flex h-full flex-col justify-between">
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  {kpi.label}
                </p>
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    kpi.accentClass
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-3xl font-bold tracking-tight text-navy-primary">
                  {kpi.value}
                </p>
                <p className="text-xs text-text-secondary truncate">
                  {kpi.supporting}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
