import type { Metadata } from "next";
import { Settings } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <ModulePlaceholder
      title="Settings"
      description="Configure notifications, privacy controls, and application display preferences."
      routePath={APP_ROUTES.settings}
      icon={Settings}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "Settings" },
      ]}
    />
  );
}
