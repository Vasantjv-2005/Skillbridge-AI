"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { forgotPasswordSchema } from "@/features/auth/schemas/auth.schema";
import { simulateForgotPassword } from "@/lib/auth";

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [status, setStatus] = React.useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const handleSubmit = async () => {
    setServerError(null);
    setStatus("loading");
    const result = await simulateForgotPassword();
    if (result.ok) {
      setStatus("success");
    } else {
      setStatus("error");
      setServerError("Recovery request failed. Please try again.");
    }
  };

  const resetDemo = React.useCallback(() => {
    setStatus("idle");
    setServerError(null);
    form.reset();
  }, [form]);

  // Demo success state — no real email service is connected.
  if (status === "success") {
    return (
      <Card className="w-full text-center">
        <CardHeader className="space-y-3">
          <div className="flex h-10 w-10 mx-auto items-center justify-center rounded-lg bg-success-soft text-success">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle>Reset instructions sent (demo mode)</CardTitle>
          <CardDescription>
            No email was actually sent — this frontend is not connected to a
            real email service.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-6">
          <p className="text-text-secondary">
            If an account exists for this email address, a password reset link
            would be delivered to that inbox. Email delivery is not connected
            in this demo.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href={ROUTES.login}>
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
              Back to sign in
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="w-full sm:w-auto" onClick={resetDemo}>
            Try again
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between">
            <BrandLogo tone="dark" href={ROUTES.home} className="mx-auto" />
          </div>
          <div>
            <CardTitle>Forgot your password?</CardTitle>
            <CardDescription>
              Enter your email address and we will send you instructions to
              reset your password.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {serverError ? (
            <div
              role="alert"
              className={cn(
                "flex items-center gap-3 rounded-md border border-status-error-border bg-status-error-soft p-4 text-status-error"
              )}
            >
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-semibold">Request failed</h3>
                <p className="text-sm">{serverError}</p>
              </div>
            </div>
          ) : null}
          <FormField
            id="email"
            label="Email address"
            description="Reset instructions will be sent to this address."
            error={form.formState.errors.email?.message}
            required
          >
            <Input
              {...form.register("email")}
              placeholder="name@example.com"
              autoComplete="email"
            />
          </FormField>
          <div className="flex items-center gap-2 pl-10">
            <Mail className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
            <p className="text-xs text-text-muted">
              Demo mode — no real email service is connected. No email is
              actually sent.
            </p>
          </div>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={status === "loading"}
            disabled={form.formState.isSubmitting}
          >
            Send reset instructions
          </Button>
        </CardContent>
        <CardFooter>
          <p className="text-sm text-text-secondary">
            Remember your password?{" "}
            <Link
              href={ROUTES.login}
              className="font-medium text-blue-primary hover:text-teal-accent"
            >
              Back to sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

ForgotPasswordForm.displayName = "ForgotPasswordForm";
