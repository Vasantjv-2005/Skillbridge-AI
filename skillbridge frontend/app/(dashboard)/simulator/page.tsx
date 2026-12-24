import type { Metadata } from "next";
import { SlidersHorizontal } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Career Simulator",
};

export default function SimulatorPage() {
  return (
    <ModulePlaceholder
      title="Career Simulator"
      description="Model what-if career transitions by simulating newly acquired or upgraded skills."
      routePath={APP_ROUTES.simulator}
      featureDirectory="features/simulator"
      icon={SlidersHorizontal}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "Career Simulator" },
      ]}
    />
  );
}
