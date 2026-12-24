import { BrandLogo } from "@/components/layout/brand-logo";
import { ROUTES } from "@/constants/routes";

/**
 * Dedicated distraction-free layout boundary for user onboarding.
 */
export default function OnboardingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <BrandLogo tone="dark" href={ROUTES.home} />
          <span className="text-xs font-medium text-text-muted">
            Onboarding Shell
          </span>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-10 sm:px-6">
        {children}
      </main>
    </div>
  );
}
