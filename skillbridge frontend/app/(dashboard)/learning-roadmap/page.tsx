import * as React from "react";
import type { Metadata } from "next";

import { LearningRoadmapClient } from "@/features/learning-roadmap/components/LearningRoadmapClient";

export const metadata: Metadata = {
  title: "Learning Roadmap",
  description:
    "Minimum additional skills analysis, personalized phased learning roadmap, weekly schedule, and progress tracking.",
};

export default function LearningRoadmapPage() {
  return (
    <React.Suspense
      fallback={
        <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl text-sm text-text-secondary">
            Loading Learning Roadmap…
          </div>
        </main>
      }
    >
      <LearningRoadmapClient />
    </React.Suspense>
  );
}
