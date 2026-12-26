"use client";

import * as React from "react";
import Link from "next/link";
import {
  FileText,
  Compass,
  GitBranch,
  GitCompareArrows,
  Network,
  SlidersHorizontal,
  Calculator,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface FeatureItem {
  icon: React.ElementType;
  title: string;
  description: string;
  href?: string;
}

const FEATURES: FeatureItem[] = [
  {
    icon: FileText,
    title: "Resume Intelligence",
    description:
      "Organize resume information and identify relevant skills from professional experience.",
    href: "/resume",
  },
  {
    icon: Compass,
    title: "Career Discovery",
    description:
      "Explore career opportunities based on skills, experience, and interests.",
    href: "/careers",
  },
  {
    icon: GitBranch,
    title: "Transferable Skills",
    description:
      "Understand how existing abilities can apply to different career paths.",
    href: "/skills",
  },
  {
    icon: GitCompareArrows,
    title: "Skill Gap Analysis",
    description:
      "Compare current skills with the skills required for a target career.",
    href: "/skill-gap",
  },
  {
    icon: Network,
    title: "Career Pathway Graph",
    description:
      "Explore relationships between careers through a visual network.",
    href: "/career-pathways",
  },
  {
    icon: SlidersHorizontal,
    title: "Career Transition Simulator",
    description:
      "Compare different career transition possibilities and hypothetical skill improvements.",
    href: "/career-simulator",
  },
  {
    icon: Calculator,
    title: "Minimum Additional Skills",
    description:
      "Understand which additional skills may be needed to move toward a target career.",
    href: "/skill-gap",
  },
  {
    icon: BookOpen,
    title: "Personalized Learning Roadmap",
    description:
      "Organize learning into structured milestones and track progress.",
    href: "/learning-roadmap",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            {...FADE_IN_UP}
            className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]"
          >
            Everything You Need to Navigate Your Career.
          </motion.h2>
          <motion.p
            {...FADE_IN_UP}
            className="mt-6 text-base text-text-secondary leading-relaxed max-w-2xl mx-auto"
          >
            Eight core capabilities to help you understand your skills, explore
            opportunities, and plan your next career move with clarity.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={feature.title}
              {...FADE_IN_UP}
              custom={index * 0.08}
              className={cn(
                "group rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-[var(--shadow-xs)] transition-all hover:shadow-sm hover:border-blue-light",
                feature.href ? "cursor-pointer" : ""
              )}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-soft text-primary mb-5 group-hover:bg-blue-light transition-colors">
                <feature.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-text-primary mb-3">
                {feature.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {feature.description}
              </p>
              {feature.href ? (
                <Link
                  href={feature.href}
                  className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-navy-primary hover:text-blue-primary transition-colors"
                >
                  Learn more
                  <span className="h-3 w-3" aria-hidden="true">
                    <svg
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </span>
                </Link>
              ) : null}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

FeaturesSection.displayName = "FeaturesSection";
