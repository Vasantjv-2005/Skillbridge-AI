import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const responsiveGridVariants = cva("grid gap-4 sm:gap-5", {
  variants: {
    columns: {
      1: "grid-cols-1",
      2: "grid-cols-1 md:grid-cols-2",
      3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
    },
  },
  defaultVariants: {
    columns: 3,
  },
});

interface ResponsiveGridProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof responsiveGridVariants> {}

/**
 * Consistent responsive grid presets across desktop, laptop, tablet, and mobile.
 */
export function ResponsiveGrid({
  columns,
  className,
  ...props
}: ResponsiveGridProps) {
  return (
    <div
      className={cn(responsiveGridVariants({ columns }), className)}
      {...props}
    />
  );
}
