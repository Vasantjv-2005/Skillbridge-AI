import { AppShell } from "@/components/layout/app-shell";

/**
 * Shared layout boundary for all authenticated application routes.
 * Wraps routes with the responsive SkillBridge AI sidebar, topbar,
 * mobile drawer, and content container.
 */
export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
