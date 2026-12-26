import type { Metadata } from "next";

import { SettingsManager } from "@/components/settings/settings-manager";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Manage your account, notification, privacy, and appearance preferences.",
};

export default function SettingsPage() {
  return <SettingsManager />;
}
