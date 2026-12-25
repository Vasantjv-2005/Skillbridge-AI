import type { Metadata } from "next";
import { User } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "My Profile",
};

export default function ProfilePage() {
  return (
    <ModulePlaceholder
      title="My Profile"
      description="Manage personal details, career background, goals, and workspace preferences."
      routePath={APP_ROUTES.profile}
      icon={User}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "My Profile" },
      ]}
    />
  );
}
