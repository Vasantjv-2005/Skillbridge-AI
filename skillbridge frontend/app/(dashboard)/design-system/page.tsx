import type { Metadata } from "next";
import { DesignSystemShowcase } from "./_components/design-system-showcase";

export const metadata: Metadata = {
  title: "Design System",
};

/**
 * Isolated Phase 1 UI foundation & design system specimen page.
 * Not included in production sidebar navigation.
 */
export default function DesignSystemPage() {
  return <DesignSystemShowcase />;
}
