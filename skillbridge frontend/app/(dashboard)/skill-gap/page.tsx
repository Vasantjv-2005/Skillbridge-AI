import type { Metadata } from "next";
import { GitCompareArrows } from "lucide-react";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { APP_ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Skill Gap Analysis",
};

export default function SkillGapPage() {
  return (
    <ModulePlaceholder
      title="Skill Gap Analysis"
      description="Analyze missing competencies and minimum additional skills required for a target career."
      routePath={APP_ROUTES.skillGap}
      featureDirectory="features/skill-gap"
      icon={GitCompareArrows}
      breadcrumbs={[
        { label: "Dashboard", href: APP_ROUTES.dashboard },
        { label: "Skill Gap Analysis" },
      ]}
    />
  );
}
