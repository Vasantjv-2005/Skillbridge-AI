"use client";

import * as React from "react";
import { FileText, Sparkles, Compass, Map } from "lucide-react";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface StepItem {
  icon: React.ElementType;
  title: string;
  description: string;
}

const STEPS: StepItem[] = [
  {
    icon: FileText,
    title: "Upload Your Resume",
    description:
      "Provide your resume and organize your professional experience and skills.",
  },
  {
    icon: Sparkles,
    title: "Discover Your Skills",
    description:
      "Review extracted and self-reported skills in one organized profile.",
  },
  {
    icon: Compass,
    title: "Explore Career Opportunities",
    description:
      "Explore career opportunities connected to your skills and interests.",
  },
  {
    icon: Map,
    title: "Build Your Career Roadmap",
    description:
      "Understand your skill gaps and plan the next steps toward your target career.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28 lg:py-36 bg-blue-soft">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            {...FADE_IN_UP}
            className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]"
          >
            A Clearer Path From Skills to Career.
          </motion.h2>
          <motion.p
            {...FADE_IN_UP}
            className="mt-6 text-base text-text-secondary leading-relaxed"
          >
            Four simple steps to turn your existing skills into your next
            career opportunity.
          </motion.p>
        </div>

        <div className="relative">
          {/* Connecting line */}
          <div
            className="absolute left-1/2 top-16 bottom-16 w-px bg-border-strong lg:left-[50%]"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 relative z-10">
            {STEPS.map((step, index) => (
              <motion.div
                key={index}
                {...FADE_IN_UP}
                custom={index * 0.1}
                className="flex flex-col items-center gap-4"
              >
                                {/* Step circle with icon */}
                <div
                  className="relative h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-primary shadow-[var(--shadow-md)]"
                >
                  <step.icon
                    className="h-6 w-6"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="text-sm font-semibold text-text-primary text-center">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-text-secondary text-center leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-16 text-center">
          <motion.p
            {...FADE_IN_UP}
            className="text-sm text-text-muted"
          >
            Sample flow shown for illustration. Actual resume processing
            connects in a later phase.
          </motion.p>
        </div>
      </div>
    </section>
  );
}

HowItWorks.displayName = "HowItWorks";
