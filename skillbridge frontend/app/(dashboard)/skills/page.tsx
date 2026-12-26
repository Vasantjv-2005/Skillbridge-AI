import type { Metadata } from "next";

import { SkillsManager } from "@/components/skills/skills-manager";

export const metadata: Metadata = {
  title: "My Skills",
};

export default function SkillsPage() {
  return <SkillsManager />;
}
