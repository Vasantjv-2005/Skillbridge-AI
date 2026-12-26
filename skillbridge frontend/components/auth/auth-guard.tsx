"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";
import { ROUTES } from "@/constants/routes";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { status, error, retrySession } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(ROUTES.login);
    }
  }, [router, status]);

  if (status === "authenticated") return children;

  if (status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Unable to verify your session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-text-secondary">
              {error ?? "The authentication service could not be reached."}
            </p>
            <div className="flex gap-3">
              <Button type="button" onClick={() => void retrySession()}>
                Try again
              </Button>
              <Button asChild variant="outline">
                <Link href={ROUTES.login}>Sign in</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center gap-2 text-sm text-text-secondary"
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      {status === "unauthenticated" ? "Redirecting to sign in…" : "Verifying your session…"}
    </div>
  );
}
