"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";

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
import { BrandLogo } from "@/components/layout/brand-logo";
import { ROUTES } from "@/constants/routes";
import { loginSchema } from "@/features/auth/schemas/auth.schema";
import { applyApiFieldErrors } from "@/lib/auth-form-errors";
import { ApiError } from "@/lib/api-error";
import { useAuth } from "@/components/auth/auth-provider";

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const registeredNotice = searchParams.get("registered") === "true";

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      await login(data);
      router.replace(ROUTES.dashboard);
    } catch (error) {
      if (
        error instanceof ApiError &&
        applyApiFieldErrors<LoginFormData>(
          error,
          { email: "email", password: "password" },
          form.setError
        )
      ) {
        return;
      }
      setServerError(
        error instanceof Error ? error.message : "Sign-in failed. Please try again."
      );
    }
  };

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
          {registeredNotice ? (
            <div
              role="status"
              className="flex items-center gap-3 rounded-md border border-status-success-border bg-success-soft p-4 text-success"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="text-sm">
                Your account was created. Sign in with your new credentials to
                continue.
              </p>
            </div>
          ) : null}
          {serverError ? (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-md border border-status-error-border bg-status-error-soft p-4 text-status-error"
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
          <div className="flex justify-end">
            <Link
              href={ROUTES.forgotPassword}
              className="text-sm font-medium text-blue-primary underline-offset-4 hover:text-teal-accent"
            >
              Forgot password?
            </Link>
          </div>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={form.formState.isSubmitting}
            disabled={form.formState.isSubmitting}
          >
            Sign in
          </Button>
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
