import type { Metadata } from "next";
import { FileText } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Resume",
};

export default function ResumePage() {
  return (
    <ModulePlaceholder
      title="Resume"
      description="Resume upload, automated parsing status, and structured skill extraction."
      routePath={APP_ROUTES.resume}
      featureDirectory="features/resume"
      icon={FileText}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "Resume" },
      ]}
    />
  );
}
