import type { Metadata } from "next";
import { Network } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Career Pathways",
};

export default function CareerPathwaysPage() {
  return (
    <ModulePlaceholder
      title="Career Pathways"
      description="Interactive React Flow graph illustrating connected roles and transition routes."
      routePath={APP_ROUTES.careerPathways}
      featureDirectory="features/career-pathways"
      icon={Network}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "Career Pathways" },
      ]}
    />
  );
}
