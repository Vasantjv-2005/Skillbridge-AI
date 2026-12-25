"use client";

import * as React from "react";
import { Brain, Target, ChartBar, ShieldCheck, ArrowRight } from "lucide-react";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

interface BenefitItem {
  icon: React.ElementType;
  title: string;
  description: string;
}

const BENEFITS: BenefitItem[] = [
  {
    icon: Brain,
    title: "Understand your existing capabilities",
    description:
      "Get a clear picture of the skills you already have and how they map to real-world roles.",
  },
  {
    icon: Target,
    title: "Discover career possibilities",
    description:
      "Explore opportunities aligned with your skills, experience, and professional interests.",
  },
  {
    icon: ChartBar,
    title: "Identify learning priorities",
    description:
      "See which skills to develop first based on your target career and current proficiency.",
  },
  {
    icon: ShieldCheck,
    title: "Plan career transitions with clarity",
    description:
      "Follow a structured roadmap with clear milestones toward your next role.",
  },
];

export function WhySkillBridge() {
  return (
    <section
      id="why-skillbridge"
      className="py-20 sm:py-28 lg:py-36 bg-card"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]">
            A More Structured Way to Think About Your Career.
          </h2>
          <p className="mt-6 text-base text-text-secondary leading-relaxed max-w-xl mx-auto">
            SkillBridge AI helps you make informed career decisions based on
            your actual skills — not guesswork.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {BENEFITS.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              {...FADE_IN_UP}
              custom={index * 0.08}
              className="rounded-2xl border border-border bg-card p-8 sm:p-10 shadow-[var(--shadow-xs)] transition-all hover:shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-soft text-primary mb-6">
                <benefit.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-text-primary mb-3">
                {benefit.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Button asChild size="lg" className="shadow-sm">
            <Link href={ROUTES.register}>
              Start Exploring Your Career <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-12 text-center text-xs text-text-muted max-w-xl mx-auto">
          <p>
            SkillBridge AI provides career exploration and planning tools. It
            does not guarantee job placement, salary outcomes, or specific
            career results.
          </p>
        </div>
      </div>
    </section>
  );
}

WhySkillBridge.displayName = "WhySkillBridge";
