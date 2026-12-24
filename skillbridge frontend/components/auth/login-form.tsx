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
import { loginSchema } from "@/features/auth/schemas/auth.schema";
import { DEMO_ERROR_EMAIL, simulateSignIn } from "@/lib/auth";

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [status, setStatus] = React.useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [rememberMe, setRememberMe] = React.useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleSubmit = async (data: LoginFormData) => {
    setServerError(null);
    setStatus("loading");
    const result = await simulateSignIn(data.email);
    if (result.ok) {
      setStatus("success");
    } else {
      setStatus("error");
      setServerError(result.error ?? "Sign-in failed. Please try again.");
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
            Sign-in simulated (demo mode)
          </CardTitle>
          <CardDescription className="text-text-secondary">
            No real authentication was performed — this frontend is not
            connected to a backend. Your credentials were not stored or
            transmitted anywhere.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-6">
          <p className="text-sm text-text-secondary">
            In a production flow, signing in would continue to your
            personalised career dashboard.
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
          <Button
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
            onClick={resetDemo}
          >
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
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>
              Sign in to your SkillBridge AI account to keep exploring careers
              that match your skills.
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
                <h3 className="font-semibold">Sign-in failed</h3>
                <p className="text-sm">{serverError}</p>
              </div>
            </div>
          ) : null}
          <FormField
            id="email"
            label="Email address"
            description="We will use this address to sign you in."
            error={form.formState.errors.email?.message}
            required
          >
            <Input
              {...form.register("email")}
              placeholder="name@example.com"
              autoComplete="email"
            />
          </FormField>
          <FormField
            id="password"
            label="Password"
            error={form.formState.errors.password?.message}
            required
          >
            <PasswordInput
              {...form.register("password")}
              autoComplete="current-password"
            />
          </FormField>
          <div className="flex items-center justify-between gap-3">
            <label
              className="flex items-center gap-2 cursor-pointer text-sm text-text-secondary select-none"
            >
              <Checkbox
                checked={rememberMe}
                onCheckedChange={(value) => setRememberMe(value === true)}
                aria-label="Remember me"
              />
              <span>Remember me</span>
            </label>
            <Link
              href={ROUTES.forgotPassword}
              className="text-sm font-medium text-blue-primary hover:text-teal-accent underline-offset-4"
            >
              Forgot password?
            </Link>
          </div>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={status === "loading"}
            disabled={form.formState.isSubmitting}
          >
            Sign in
          </Button>
          <p className="text-xs text-text-muted">
            Demo mode — no real authentication backend is connected. Any valid
            email and password proceeds. Use{" "}
            <span className="font-mono">{DEMO_ERROR_EMAIL}</span> to see the
            error state.
          </p>
        </CardContent>
        <CardFooter>
          <p className="text-sm text-text-secondary">
            Don&apos;t have an account?{" "}
            <Link
              href={ROUTES.register}
              className="font-medium text-blue-primary hover:text-teal-accent"
            >
              Create an account
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

LoginForm.displayName = "LoginForm";
