import { redirect } from "next/navigation";

import { APP_ROUTES } from "@/constants/routes";

export default function RoadmapPage() {
  redirect(APP_ROUTES.learningRoadmap);
}
