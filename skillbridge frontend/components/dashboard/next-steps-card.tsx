"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface NextStepAction {
  id: string;
  title: string;
  reason: string;
  href: string;
  icon: LucideIcon;
}

interface NextStepsCardProps {
  steps: NextStepAction[];
}

/**
 * Focused "Your Next Steps" card displaying at most 3 contextual actions.
 */
export function NextStepsCard({ steps }: NextStepsCardProps) {
  const visibleSteps = steps.slice(0, 3);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-navy-primary">
          Your Next Steps
        </CardTitle>
        <p className="text-xs text-text-secondary">
          Recommended actions based on your current readiness and progress.
        </p>
      </CardHeader>

      <CardContent className="flex-1 space-y-2.5">
        {visibleSteps.map((step, index) => {
          const Icon = step.icon;
          return (
            <Link
              key={step.id}
              href={step.href}
              className="group flex items-center gap-3 rounded-lg border border-border bg-background/70 p-3.5 transition-colors hover:border-blue-light hover:bg-blue-soft/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-primary"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-soft text-blue-primary group-hover:bg-blue-primary group-hover:text-white transition-colors">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy-primary truncate">
                  {index + 1}. {step.title}
                </p>
                <p className="text-xs text-text-secondary line-clamp-1">
                  {step.reason}
                </p>
              </div>

              <ArrowRight
                className="h-4 w-4 shrink-0 text-text-muted group-hover:text-blue-primary transition-colors"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
