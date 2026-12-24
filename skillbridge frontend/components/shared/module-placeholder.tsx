import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Layers } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import type { BreadcrumbItem } from "@/types/navigation";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  routePath: string;
  featureDirectory?: string;
  icon?: LucideIcon;
  breadcrumbs?: BreadcrumbItem[];
  phaseLabel?: string;
}

/**
 * Clean Phase 0 route boundary placeholder.
 * Deliberately minimal: communicates routing and layout wiring without
 * building out future-phase functional screens.
 */
export function ModulePlaceholder({
  title,
  description,
  routePath,
  featureDirectory,
  icon: Icon = Layers,
  breadcrumbs,
  phaseLabel = "Scheduled for upcoming phase",
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        badge={
          <Badge variant="secondary" className="font-medium">
            Phase 0 Shell
          </Badge>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-soft text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <CardTitle>{title} module shell</CardTitle>
              <CardDescription>
                Routing, layout boundaries, and design tokens are initialized for
                this module. {phaseLabel}.
              </CardDescription>
            </div>
          </div>
          <Badge variant="teal">{phaseLabel}</Badge>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 rounded-md border border-border bg-surface-main p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="type-overline">Route</dt>
              <dd className="mt-1 font-mono text-xs text-text-primary">
                {routePath}
              </dd>
            </div>
            {featureDirectory ? (
              <div>
                <dt className="type-overline">Feature directory</dt>
                <dd className="mt-1 font-mono text-xs text-text-primary">
                  {featureDirectory}
                </dd>
              </div>
            ) : null}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
