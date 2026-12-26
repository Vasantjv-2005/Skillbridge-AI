import type { Metadata } from "next";

import { CareersClient } from "@/components/careers/CareersClient";

export const metadata: Metadata = {
  title: "Career Discovery",
  description:
    "Explore career opportunities, compare role requirements, save targets, and launch skill gap or transition simulations.",
};

export default function CareersPage() {
  return <CareersClient />;
}
