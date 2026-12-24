import * as React from "react";
import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Label } from "./label";

interface FormFieldProps {
  id?: string;
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Reusable accessible form field wrapper pairing label, control,
 * helper description, and validation message.
 */
function FormField({
  id,
  label,
  description,
  error,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label ? (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      ) : null}
      {children}
      {error ? (
        <FormMessage id={id ? `${id}-error` : undefined}>{error}</FormMessage>
      ) : description ? (
        <FormDescription id={id ? `${id}-description` : undefined}>
          {description}
        </FormDescription>
      ) : null}
    </div>
  );
}

function FormDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-xs leading-normal text-text-muted", className)}
      {...props}
    />
  );
}

function FormMessage({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  if (!children) return null;

  return (
    <p
      role="alert"
      className={cn(
        "flex items-center gap-1.5 text-xs font-medium leading-normal text-status-error",
        className
      )}
      {...props}
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export { FormField, FormDescription, FormMessage };
