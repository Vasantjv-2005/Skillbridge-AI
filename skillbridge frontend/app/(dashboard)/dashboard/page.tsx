import type { Metadata } from "next";
import { LayoutDashboard } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES, ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <ModulePlaceholder
      title="Dashboard"
      description="Central overview for career readiness, existing skills, recommended paths, and learning progress."
      routePath={APP_ROUTES.dashboard}
      icon={LayoutDashboard}
      breadcrumbs={[
        { label: "Home", href: ROUTES.home },
        { label: "Dashboard" },
      ]}
    />
  );
}
