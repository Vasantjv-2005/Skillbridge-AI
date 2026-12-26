import * as React from "react";
import { Target, BarChart, Users, Clock, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProfileCompletionCardProps {
  totalSections: number;
  completedSections: number;
  className?: string;
}

/**
 * Profile completion indicator card.
 */
export function ProfileCompletionCard({
  totalSections,
  completedSections,
  className,
}: ProfileCompletionCardProps) {
  const percentage = totalSections > 0 ? Math.round((completedSections / totalSections) * 100) : 0;

  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" aria-hidden="true" />
          Profile Completion
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="type-body-sm text-text-secondary">Sections Completed</span>
          <span className="type-body-sm font-medium text-navy-primary">
            {completedSections}/{totalSections}
          </span>
        </div>

        <div
          className="w-full h-2 bg-border rounded-md overflow-hidden"
          role="progressbar"
          aria-label="Profile completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, Math.max(0, percentage))}
        >
          <div
            className="h-full rounded-md bg-primary"
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
          />
        </div>
        <p className="type-caption text-xs text-text-secondary text-right">{percentage}%</p>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3 text-text-muted" aria-hidden="true" />
            <span className="type-caption text-text-secondary">Personal info</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-text-muted" aria-hidden="true" />
            <span className="type-caption text-text-secondary">Career info</span>
          </div>
          <div className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-text-muted" aria-hidden="true" />
            <span className="type-caption text-text-secondary">Skills</span>
          </div>
          <div className="flex items-center gap-1">
            <BarChart className="h-3 w-3 text-text-muted" aria-hidden="true" />
            <span className="type-caption text-text-secondary">Education</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}