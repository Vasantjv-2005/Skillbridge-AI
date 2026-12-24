import type { Metadata } from "next";
import { Compass } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Career Discovery",
};

export default function CareersPage() {
  return (
    <ModulePlaceholder
      title="Career Discovery"
      description="Explore career recommendations ranked by transferable skill overlap and minimum additional skills."
      routePath={APP_ROUTES.careers}
      featureDirectory="features/careers"
      icon={Compass}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "Career Discovery" },
      ]}
    />
  );
}
