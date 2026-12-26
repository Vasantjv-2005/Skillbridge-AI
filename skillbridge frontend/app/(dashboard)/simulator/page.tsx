import { redirect } from "next/navigation";

import { APP_ROUTES } from "@/constants/routes";

export default function SimulatorPage() {
  redirect(APP_ROUTES.careerSimulator);
}
