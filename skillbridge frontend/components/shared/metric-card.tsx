import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type MetricTrendTone = "neutral" | "positive" | "warning" | "negative" | "info";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  description?: string;
  trend?: {
    label: string;
    tone?: MetricTrendTone;
  };
  interactive?: boolean;
  className?: string;
}

const TREND_BADGE_VARIANT: Record<
  MetricTrendTone,
  "outline" | "success" | "warning" | "destructive" | "info"
> = {
  neutral: "outline",
  positive: "success",
  warning: "warning",
  negative: "destructive",
  info: "info",
};

/**
 * Reusable KPI / metric summary card shell for future analytics and dashboard views.
 */
export function MetricCard({
  label,
  value,
  icon: Icon,
  description,
  trend,
  interactive = false,
  className,
}: MetricCardProps) {
  return (
    <Card
      interactive={interactive}
      className={cn("flex flex-col justify-between gap-4 p-5 sm:p-6", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="type-label text-text-secondary">{label}</p>
        {Icon ? (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-blue-soft text-primary">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-[1.75rem] font-semibold leading-none tracking-tight text-navy-primary tabular-nums">
            {value}
          </p>
          {trend ? (
            <Badge
              variant={TREND_BADGE_VARIANT[trend.tone ?? "neutral"]}
              size="sm"
            >
              {trend.label}
            </Badge>
          ) : null}
        </div>
        {description ? (
          <p className="type-caption text-text-secondary">{description}</p>
        ) : null}
      </div>
    </Card>
  );
}
