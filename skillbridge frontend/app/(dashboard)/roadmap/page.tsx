import type { Metadata } from "next";
import { Map } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Learning Roadmap",
};

export default function RoadmapPage() {
  return (
    <ModulePlaceholder
      title="Learning Roadmap"
      description="Personalized step-by-step milestones, curated resources, and progress tracking."
      routePath={APP_ROUTES.roadmap}
      featureDirectory="features/learning-roadmap"
      icon={Map}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "Learning Roadmap" },
      ]}
    />
  );
}
