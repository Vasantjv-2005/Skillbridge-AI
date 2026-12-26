import * as React from "react";
import type { Metadata } from "next";

import { CareerSimulatorClient } from "@/features/career-simulator/components/CareerSimulatorClient";

export const metadata: Metadata = {
  title: "Career Transition Simulator",
  description:
    "Simulate career transitions using illustrative readiness scores, learning timelines, and scenario comparisons.",
};

export default function CareerSimulatorPage() {
  return (
    <React.Suspense
      fallback={
        <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl text-sm text-text-secondary">
            Loading Career Transition Simulator…
          </div>
        </main>
      }
    >
      <CareerSimulatorClient />
    </React.Suspense>
  );
}
