"use client";

import * as React from "react";
import { Map, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface Milestone {
  id: string;
  title: string;
  description: string;
  status: "completed" | "current" | "upcoming";
}

const MILESTONES: Milestone[] = [
  {
    id: "1",
    title: "Strengthen Programming Fundamentals",
    description:
      "Review core concepts: variables, functions, data structures, and algorithms.",
    status: "completed",
  },
  {
    id: "2",
    title: "Learn Backend Development",
    description:
      "Build server-side applications with Node.js and Express.",
    status: "current",
  },
  {
    id: "3",
    title: "Practice Database Design",
    description:
      "Learn SQL, schema design, and querying with PostgreSQL.",
    status: "upcoming",
  },
  {
    id: "4",
    title: "Build Practical Projects",
    description:
      "Create portfolio projects that demonstrate full-stack skills.",
    status: "upcoming",
  },
  {
    id: "5",
    title: "Explore Cloud Fundamentals",
    description:
      "Understand deployment, containers, and cloud services (AWS).",
    status: "upcoming",
  },
];

export function LearningRoadmapPreview() {
  return (
    <section id="learning-roadmap-preview" className="py-20 sm:py-28 lg:py-36 bg-blue-soft">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            {...FADE_IN_UP}
            className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]"
          >
            Turn Career Goals Into Actionable Steps.
          </motion.h2>
          <motion.p
            {...FADE_IN_UP}
            className="mt-6 text-base text-text-secondary leading-relaxed max-w-xl mx-auto"
          >
            Organize your learning into structured milestones and track progress
            toward your target career.
          </motion.p>
        </div>

        <div className="relative">
          {/* Vertical connector line (desktop only) */}
          <div
            className="hidden lg:block absolute left-1/2 top-12 bottom-12 w-px bg-border-strong"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 relative z-10">
            {MILESTONES.map((milestone, index) => {
              const isLeft = index % 2 === 0;
              return (
                <motion.div
                  key={milestone.id}
                  {...FADE_IN_UP}
                  custom={index * 0.1}
                  className={cn(
                    "relative space-y-4",
                    isLeft
                      ? "lg:pr-8"
                      : "lg:pl-8"
                  )}
                >
                  {/* Connector dot */}
                  <div
                    className={cn(
                      "hidden lg:flex absolute -top-3 left-1/2 -translate-x-1/2 z-10 h-6 w-6 shrink-0 items-center justify-center rounded-full border-4",
                      "transition-colors",
                      milestone.status === "completed"
                        ? "bg-status-success border-status-success"
                        : milestone.status === "current"
                          ? "bg-blue-primary border-blue-primary"
                          : "bg-card border-border"
                    )}
                    aria-hidden="true"
                  >
                    {milestone.status === "completed" && (
                      <CheckCircle2 className="h-3 w-3 text-white" aria-hidden="true" />
                    )}
                  </div>

                  <div
                    className={cn(
                      "rounded-xl border p-5 shadow-[var(--shadow-xs)] transition-all hover:shadow-sm",
                      milestone.status === "completed"
                        ? "border-border bg-card"
                        : milestone.status === "current"
                          ? "border-blue-primary bg-blue-soft"
                          : "border-border bg-card"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        <span
                          className={cn(
                            "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                            milestone.status === "completed"
                              ? "bg-status-success text-white"
                              : milestone.status === "current"
                                ? "bg-blue-primary text-white"
                                : "bg-border-strong text-text-muted"
                          )}
                        >
                          {index + 1}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-text-primary">
                          {milestone.title}
                        </h4>
                        <p className="mt-1 text-xs text-text-secondary leading-relaxed">
                          {milestone.description}
                        </p>
                        {milestone.status === "upcoming" && (
                          <p className="mt-2 text-[10px] font-medium text-text-muted">
                            Not started
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex items-center gap-2 text-xs text-text-muted">
          <Map className="h-3 w-3" aria-hidden="true" />
          <span>Example roadmap — illustrative milestones only</span>
        </div>
      </div>
    </section>
  );
}

LearningRoadmapPreview.displayName = "LearningRoadmapPreview";
