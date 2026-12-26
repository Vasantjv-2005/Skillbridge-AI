import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ActivityEntry {
  id: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
  timestamp: string;
}

interface RecentActivityProps {
  entries: ActivityEntry[];
  className?: string;
}

/**
 * Compact recent activity section clearly labelled as illustrative demo entries.
 */
export function RecentActivity({ entries, className }: RecentActivityProps) {
  if (entries.length === 0) return null;

  return (
    <Card className={cn(className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold text-navy-primary">
            Recent Activity
          </CardTitle>
          <Badge variant="outline" size="sm">
            Demo Activity
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-2.5">
        {entries.map((entry) => {
          const Icon = entry.icon;
          return (
            <div
              key={entry.id}
              className="flex items-center gap-3 rounded-lg border border-border/70 bg-background/60 px-3.5 py-2.5"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-soft text-blue-primary">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-navy-primary">
                  {entry.title}
                </p>
                <p className="truncate text-xs text-text-muted">
                  {entry.description}
                </p>
              </div>

              <span className="shrink-0 text-[11px] font-medium text-text-muted">
                {entry.timestamp}
              </span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
