"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";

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
import { registerSchema } from "@/features/auth/schemas/auth.schema";
import { useAuth } from "@/components/auth/auth-provider";
import { ApiError } from "@/lib/api-error";
import { applyApiFieldErrors } from "@/lib/auth-form-errors";

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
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
  const handleSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      await register(data);
      router.replace(`${ROUTES.login}?registered=true`);
    } catch (error) {
      if (
        error instanceof ApiError &&
        applyApiFieldErrors<RegisterFormData>(
          error,
          {
            full_name: "fullName",
            fullName: "fullName",
            email: "email",
            password: "password",
            confirm_password: "confirmPassword",
            confirmPassword: "confirmPassword",
          },
          form.setError
        )
      ) {
        return;
      }
      setServerError(
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again."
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
            <CardTitle>Create your account</CardTitle>
            <CardDescription>Join SkillBridge AI to discover careers that match your skills and build your transition path.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {serverError ? (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-md border border-status-error-border bg-status-error-soft p-4 text-status-error"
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
            <Input
              {...form.register("fullName")}
              placeholder="Alex Rivera"
              autoComplete="name"
            />
          </FormField>
          <FormField
            id="email"
            label="Email address"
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
            description="At least 12 characters with uppercase, lowercase, a number and a special character (maximum 72 UTF-8 bytes)."
            error={form.formState.errors.password?.message}
            required
          >
            <PasswordInput
              {...form.register("password")}
              autoComplete="new-password"
            />
          </FormField>
          <FormField
            id="confirmPassword"
            label="Confirm password"
            error={form.formState.errors.confirmPassword?.message}
            required
          >
            <PasswordInput
              {...form.register("confirmPassword")}
              autoComplete="new-password"
            />
          </FormField>
          <Controller
            name="acceptTerms"
            control={form.control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={field.value === true}
                  onCheckedChange={field.onChange}
                  aria-label="I accept the terms and conditions"
                />
                <span className="text-sm text-text-secondary">
                  I accept the{" "}
                  <Link
                    href="/terms"
                    className="text-blue-primary underline-offset-4 hover:underline"
                  >
                    terms and conditions
                  </Link>
                </span>
              </div>
            )}
          />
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
            loading={form.formState.isSubmitting}
            disabled={form.formState.isSubmitting}
          >
            Create account
          </Button>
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