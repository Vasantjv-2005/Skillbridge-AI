"use client";

import * as React from "react";
import { Lightbulb, Compass, AlertCircle } from "lucide-react";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface ProblemItem {
  icon: React.ElementType;
  title: string;
  description: string;
}

const PROBLEM_ITEMS: ProblemItem[] = [
  {
    icon: Lightbulb,
    title: "Hidden Skills",
    description:
      "You may already possess skills that are useful in careers you have never considered.",
  },
  {
    icon: Compass,
    title: "Unclear Career Direction",
    description:
      "Finding career opportunities that match your abilities and interests can be difficult.",
  },
  {
    icon: AlertCircle,
    title: "Unknown Skill Gaps",
    description:
      "Without understanding what you need to learn, career transitions can feel overwhelming.",
  },
];

export function ProblemSection() {
  return (
    <section className="py-20 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2
            {...FADE_IN_UP}
            className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]"
          >
            Your Next Career Could Be Closer Than You Think.
          </motion.h2>
          <motion.p
            {...FADE_IN_UP}
            className="mt-6 text-base text-text-secondary leading-relaxed"
          >
            Many people already have valuable skills but struggle to understand
            how those skills connect to new career opportunities.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {PROBLEM_ITEMS.map((item, index) => (
            <motion.div
              key={item.title}
              {...FADE_IN_UP}
              custom={index * 0.1}
              className="rounded-2xl border border-border bg-card p-8 sm:p-10 shadow-[var(--shadow-xs)] transition-all hover:shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-soft text-primary mb-6">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-3">
                {item.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

ProblemSection.displayName = "ProblemSection";
