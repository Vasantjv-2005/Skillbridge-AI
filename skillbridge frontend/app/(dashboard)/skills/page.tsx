import type { Metadata } from "next";
import { Sparkles } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "My Skills",
};

export default function SkillsPage() {
  return (
    <ModulePlaceholder
      title="My Skills"
      description="Manage extracted and self-reported skills alongside transferable strengths."
      routePath={APP_ROUTES.skills}
      featureDirectory="features/skills"
      icon={Sparkles}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "My Skills" },
      ]}
    />
  );
}
