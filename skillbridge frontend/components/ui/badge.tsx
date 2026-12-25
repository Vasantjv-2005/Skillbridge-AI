import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        navy: "border-transparent bg-navy-primary text-white",
        secondary: "border-blue-light bg-blue-soft text-navy-primary",
        teal: "border-teal-border bg-teal-soft text-teal-accent",
        success:
          "border-status-success-border bg-status-success-soft text-status-success",
        warning:
          "border-status-warning-border bg-status-warning-soft text-status-warning",
        destructive:
          "border-status-error-border bg-status-error-soft text-status-error",
        info: "border-status-info-border bg-status-info-soft text-status-info",
        outline: "border-border bg-card text-text-secondary",
      },
      size: {
        sm: "px-2 py-0.5 text-[11px] leading-tight",
        default: "px-2.5 py-0.5 text-xs leading-snug",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, size, dot = false, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot ? (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
