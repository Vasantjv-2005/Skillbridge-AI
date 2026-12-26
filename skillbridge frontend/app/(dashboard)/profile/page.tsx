import type { Metadata } from "next";

import { ProfilePageContent } from "@/components/profile/profile-page-content";

export const metadata: Metadata = {
  title: "My Profile",
};

export default function ProfilePage() {
  return <ProfilePageContent />;
}
