"use client";

import * as React from "react";
import { Compass, Sparkles, GitCompareArrows, Map } from "lucide-react";

interface ValueItem {
  icon: React.ElementType;
  title: string;
  description: string;
}

const VALUE_ITEMS: ValueItem[] = [
  {
    icon: Compass,
    title: "Discover transferable skills",
    description:
      "See how your existing abilities connect to careers you may not have considered.",
  },
  {
    icon: Sparkles,
    title: "Explore career opportunities",
    description:
      "Find roles that match your skills, experience, and professional interests.",
  },
  {
    icon: GitCompareArrows,
    title: "Understand skill gaps",
    description:
      "Compare your current skills against target careers and see what to develop next.",
  },
  {
    icon: Map,
    title: "Plan your next career move",
    description:
      "Build a structured learning roadmap with clear milestones toward your goal.",
  },
];

export function ValueStrip() {
  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {VALUE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-soft text-primary shadow-[var(--shadow-xs)]">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-text-muted leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

ValueStrip.displayName = "ValueStrip";
