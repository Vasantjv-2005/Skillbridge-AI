import * as React from "react";
import { Target, BarChart, User, Clock } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CareerProgressCardProps {
  currentStage: string;
  interestsCount: number;
  profileCompletion: number;
  explorationStatus: string;
  nextAction: string;
  className?: string;
}

/**
 * Career progress overview section.
 */
export function CareerProgressCard({
  currentStage,
  interestsCount,
  profileCompletion,
  explorationStatus,
  nextAction,
  className,
}: CareerProgressCardProps) {
  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardHeader className="flex flex-col sm:flex-row gap-4 sm:items-start sm:justify-between mb-6">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" aria-hidden="true" />
            Current Career Stage
          </CardTitle>
          <p className="type-caption text-text-secondary sm:text-base">{currentStage}</p>
        </div>
      </CardHeader>

      <CardContent className="p-6 sm:p-8 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="type-body-sm text-text-secondary">Profile Completion</span>
            <span className="type-body-sm font-medium text-navy-primary">{profileCompletion}%</span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-md bg-border"
            role="progressbar"
            aria-label="Profile completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.max(0, profileCompletion))}
          >
            <div
              className="h-full rounded-md bg-primary"
              style={{ width: `${Math.min(100, Math.max(0, profileCompletion))}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-text-muted" aria-hidden="true" />
          <span className="type-body-sm text-text-secondary">Interests Selected</span>
          <span className="type-body-sm font-medium text-navy-primary">{interestsCount}</span>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-text-muted" aria-hidden="true" />
          <span className="type-body-sm text-text-secondary">Exploration Status</span>
          <span className="type-body-sm font-medium text-navy-primary">{explorationStatus}</span>
        </div>

        <div className="flex items-center gap-2">
          <BarChart className="h-4 w-4 text-text-muted" aria-hidden="true" />
          <span className="type-body-sm text-text-secondary">Next Action</span>
          <p className="type-body-sm font-medium text-primary">{nextAction}</p>
        </div>
      </CardContent>
    </Card>
  );
}