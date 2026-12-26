import type { Metadata } from "next";

import { OnboardingPageClient } from "./client";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Onboarding",
};

export default function OnboardingPage() {
  return (
    <AuthGuard>
      <OnboardingPageClient />
    </AuthGuard>
  );
}
