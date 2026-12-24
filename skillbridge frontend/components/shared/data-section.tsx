import * as React from "react";

import { cn } from "@/lib/utils";
import { SectionHeader } from "./section-header";
import { LoadingState } from "./loading-state";
import { ErrorState } from "./error-state";
import { EmptyState } from "./empty-state";

interface DataSectionProps {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  toolbar?: React.ReactNode;
  loading?: boolean;
  loadingRows?: number;
  error?: string | null;
  onRetry?: () => void;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/**
 * Standardized data display section orchestrating header, toolbar,
 * and consistent loading / error / empty states.
 */
export function DataSection({
  title,
  description,
  actions,
  toolbar,
  loading = false,
  loadingRows = 3,
  error = null,
  onRetry,
  empty = false,
  emptyTitle = "No items to display",
  emptyDescription = "Try adjusting your filters or check back later.",
  emptyAction,
  className,
  children,
}: DataSectionProps) {
  return (
    <section className={cn("space-y-4", className)}>
      {title ? (
        <SectionHeader
          title={title}
          description={description}
          actions={actions}
        />
      ) : null}
      {toolbar}
      {loading ? (
        <LoadingState rows={loadingRows} />
      ) : error ? (
        <ErrorState description={error} onRetry={onRetry} />
      ) : empty ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      ) : (
        children
      )}
    </section>
  );
}
