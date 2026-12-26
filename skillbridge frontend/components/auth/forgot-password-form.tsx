"use client";

import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ROUTES } from "@/constants/routes";

export function ForgotPasswordForm() {
  return (
    <Card className="w-full">
      <CardHeader className="space-y-4 text-center">
        <BrandLogo tone="dark" href={ROUTES.home} className="mx-auto" />
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-blue-soft text-primary">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <CardTitle>Password recovery is not available</CardTitle>
        <CardDescription>
          Password reset is not supported by the authentication service yet.
          No recovery email can be sent from this application.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-center text-sm text-text-secondary">
          If you can still access your account, sign in with your current
          password. Contact your administrator if you need help recovering
          access.
        </p>
      </CardContent>
      <CardFooter className="justify-center">
        <Button asChild size="lg">
          <Link href={ROUTES.login}>
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Back to sign in
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

ForgotPasswordForm.displayName = "ForgotPasswordForm";
