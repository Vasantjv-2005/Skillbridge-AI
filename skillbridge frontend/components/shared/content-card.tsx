import * as React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ContentCardProps {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  interactive?: boolean;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
}

/**
 * Standardized content card pattern with optional title bar, action slot, and footer.
 */
export function ContentCard({
  title,
  description,
  actions,
  footer,
  interactive = false,
  className,
  contentClassName,
  children,
}: ContentCardProps) {
  const hasHeader = Boolean(title || description || actions);

  return (
    <Card interactive={interactive} className={className}>
      {hasHeader ? (
        <CardHeader className="flex flex-col gap-3 space-y-0 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1">
            {title ? <CardTitle>{title}</CardTitle> : null}
            {description ? (
              <CardDescription>{description}</CardDescription>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          ) : null}
        </CardHeader>
      ) : null}
      <CardContent className={cn(hasHeader ? "pt-5 sm:pt-6" : "pt-5 sm:pt-6", contentClassName)}>
        {children}
      </CardContent>
      {footer ? (
        <CardFooter className="border-t border-border bg-surface-main/60 py-3.5 rounded-b-lg">
          {footer}
        </CardFooter>
      ) : null}
    </Card>
  );
}
