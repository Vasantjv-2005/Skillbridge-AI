"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";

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
import { PasswordInput } from "@/components/ui/password-input";
import { Checkbox } from "@/components/ui/checkbox";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { registerSchema } from "@/features/auth/schemas/auth.schema";
import { simulateRegister } from "@/lib/auth";

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const [status, setStatus] = React.useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const handleSubmit = async () => {
    setServerError(null);
    setStatus("loading");
    const result = await simulateRegister();
    if (result.ok) {
      setStatus("success");
    } else {
      setStatus("error");
      setServerError("Registration failed. Please try again.");
    }
  };

  const resetDemo = React.useCallback(() => {
    setStatus("idle");
    setServerError(null);
    form.reset();
  }, [form]);

  // Demo success state — replaces the form so feedback is unmistakable.
  if (status === "success") {
    return (
      <Card className="w-full">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success shadow-[var(--shadow-xs)]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
          </div>
          <CardTitle className="text-[1.5rem] font-semibold tracking-tight text-text-primary">
            Account created (demo mode)
          </CardTitle>
          <CardDescription className="text-text-secondary">
            No real account was created — this frontend is not connected to a
            backend. Your details were not stored or transmitted anywhere.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-6">
          <p className="text-sm text-text-secondary">
            In a production flow, registration would continue to onboarding so
            we can personalize your career recommendations.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            asChild
            size="lg"
            className="w-full sm:w-auto"
            onClick={() => router.push(ROUTES.onboarding)}
          >
            <Link href={ROUTES.onboarding}>
              Continue to onboarding <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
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
            <CardTitle>Create your account</CardTitle>
            <CardDescription>
              Join SkillBridge AI to discover careers that match your skills
              and build your transition path.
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
                <h3 className="font-semibold">Registration failed</h3>
                <p className="text-sm">{serverError}</p>
              </div>
            </div>
          ) : null}
          <FormField
            id="fullName"
            label="Full name"
            description="How should we address you?"
            error={form.formState.errors.fullName?.message}
            required
          >
            <Input {...form.register("fullName")} placeholder="Alex Rivera" autoComplete="name" />
          </FormField>
          <FormField
            id="email"
            label="Email address"
            error={form.formState.errors.email?.message}
            required
          >
            <Input {...form.register("email")} placeholder="name@example.com" autoComplete="email" />
          </FormField>
          <FormField
            id="password"
            label="Password"
            description="At least 8 characters, with uppercase, lowercase and a number."
            error={form.formState.errors.password?.message}
            required
          >
            <PasswordInput {...form.register("password")} autoComplete="new-password" />
          </FormField>
          <FormField
            id="confirmPassword"
            label="Confirm password"
            error={form.formState.errors.confirmPassword?.message}
            required
          >
            <PasswordInput {...form.register("confirmPassword")} autoComplete="new-password" />
          </FormField>
          <div className="flex items-center gap-2">
            <Checkbox
              checked={form.getValues("acceptTerms") === true}
              onCheckedChange={(value) => {
                form.setValue("acceptTerms", value === true);
                form.trigger("acceptTerms");
              }}
              aria-label="I accept the terms and conditions"
            />
            <span className="text-sm text-text-secondary">
              I accept the{" "}
              <Link
                href="/terms"
                className="text-blue-primary hover:underline underline-offset-4"
              >
                terms and conditions
              </Link>
            </span>
          </div>
          {form.formState.errors.acceptTerms ? (
            <p className="flex items-center gap-1.5 text-xs font-medium text-status-error">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {form.formState.errors.acceptTerms.message}
            </p>
          ) : null}
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={status === "loading"}
            disabled={form.formState.isSubmitting}
          >
            Create account
          </Button>
          <p className="text-xs text-text-muted">
            Demo mode — no real authentication backend is connected. Nothing is
            stored or transmitted.
          </p>
        </CardContent>
        <CardFooter>
          <p className="text-sm text-text-secondary">
            Already have an account?{" "}
            <Link
              href={ROUTES.login}
              className="font-medium text-blue-primary hover:text-teal-accent"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

RegisterForm.displayName = "RegisterForm";
