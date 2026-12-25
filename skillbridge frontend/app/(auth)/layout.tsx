import { BrandLogo } from "@/components/layout/brand-logo";
import { ROUTES } from "@/constants/routes";

/**
 * Shared layout boundary for public authentication routes:
 * /login, /register, /forgot-password.
 */
export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6 lg:px-8">
          <BrandLogo tone="dark" href={ROUTES.home} />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
