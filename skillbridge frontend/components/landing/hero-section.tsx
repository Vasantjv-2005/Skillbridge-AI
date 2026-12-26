"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";
import { ROUTES } from "@/constants/routes";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden py-10 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative">
          {/* Decorative background elements */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-blue-soft/50 blur-[100px] -z-10"
            aria-hidden="true"
          />
          <div
            className="absolute top-24 right-0 w-[400px] h-[300px] rounded-full bg-blue-light/40 blur-[80px] -z-10"
            aria-hidden="true"
          />

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="space-y-6">
              <motion.div
                {...FADE_IN_UP}
                className="inline-flex items-center gap-2 rounded-full border border-blue-light bg-blue-soft px-3.5 py-1 text-xs font-semibold text-navy-primary shadow-[var(--shadow-xs)]"
              >
                <span className="relative flex h-2 w-2 rounded-full bg-blue-primary animate-pulse" aria-hidden="true" />
                Intelligent Skill-to-Career Discovery Platform
              </motion.div>

              <motion.h1
                {...FADE_IN_UP}
                className="text-[2.125rem] font-bold leading-[1.15] tracking-tight text-navy-primary sm:text-[3rem] lg:text-[3.5rem]"
              >
                Your Skills Have More{" "}
                <span className="text-blue-primary">Potential</span>
                <br />
                Than You Think.
              </motion.h1>

              <motion.p
                {...FADE_IN_UP}
                className="text-base leading-relaxed text-text-secondary max-w-lg sm:max-w-none lg:pr-12"
              >
                Discover what you already know, explore careers that match your
                abilities, identify the skills you&apos;re missing, and build a
                personalized path toward your future career.
              </motion.p>

              <motion.div
                {...FADE_IN_UP}
                className="mt-8 flex flex-col sm:flex-row items-center gap-4 sm:items-start"
              >
                <Button
                  asChild
                  size="lg"
                  className="flex-1 sm:flex-auto"
                >
                  <Link href={ROUTES.register}>
                    Explore Your Career Path
                    <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="flex-1 sm:flex-auto">
                  <Link href="#how-it-works">
                    <Play className="mr-2 h-5 w-5" aria-hidden="true" />
                    See How It Works
                  </Link>
                </Button>
              </motion.div>

              <motion.p
                {...FADE_IN_UP}
                className="mt-8 text-sm text-text-muted"
              >
                Turn your existing skills into your next opportunity.
              </motion.p>
            </div>

            <div className="relative hidden lg:block">
              <ProductPreview />
            </div>
          </div>

          {/* Mobile product preview */}
          <div className="lg:hidden mt-12">
            <ProductPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductPreview() {
  return (
    <div className="relative group">
      <div
        className={cn(
          "relative rounded-2xl border border-border bg-card shadow-lg",
          "transition-all duration-300 group-hover:shadow-xl"
        )}
      >
        {/* Header bar */}
        <div className="flex items-center gap-2 rounded-t-2xl border-b border-border bg-blue-soft px-4 py-3">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-status-success" />
            <div className="h-3 w-3 rounded-full bg-status-warning" />
            <div className="h-3 w-3 rounded-full bg-status-error" />
          </div>
          <div className="ml-auto text-[10px] font-medium text-text-muted">
            SkillBridge AI Dashboard
          </div>
        </div>

        <div className="p-5">
          {/* Skills overview row */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="rounded-xl border border-border bg-blue-soft p-4">
              <p className="text-[10px] font-medium text-text-muted uppercase tracking-wider">
                Extracted Skills
              </p>
              <p className="mt-1 text-lg font-semibold text-text-primary">
                12
              </p>
            </div>
            <div className="rounded-xl border border-border bg-blue-soft p-4">
              <p className="text-[10px] font-medium text-text-muted uppercase tracking-wider">
                Career Matches
              </p>
              <p className="mt-1 text-lg font-semibold text-text-primary">
                8
              </p>
            </div>
          </div>

          {/* Skill badges */}
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              "JavaScript",
              "React",
              "Node.js",
              "SQL",
              "TypeScript",
              "AWS",
              "Python",
              "Git",
            ].map((skill) => (
              <div
                key={skill}
                className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-text-secondary shadow-[var(--shadow-xs)] transition-colors hover:border-blue-light hover:text-navy-primary"
              >
                <span className="h-2 w-2 rounded-full bg-blue-primary" aria-hidden="true" />
                {skill}
              </div>
            ))}
          </div>

          {/* Career recommendation cards */}
          <div className="space-y-3">
            <div className="rounded-lg border border-border bg-card p-4 shadow-[var(--shadow-xs)]">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-blue-soft flex items-center justify-center text-primary">
                    <span className="text-[10px] font-bold">FE</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      Frontend Engineer
                    </p>
                    <p className="text-[10px] text-text-muted">Remote • $95k–$130k</p>
                  </div>
                </div>
                <BadgeMobile match={85} />
              </div>
              <div className="flex gap-2">
                <SkillBadge label="React" />
                <SkillBadge label="TypeScript" />
                <SkillBadge label="Next.js" />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4 shadow-[var(--shadow-xs)]">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-blue-soft flex items-center justify-center text-primary">
                    <span className="text-[10px] font-bold">BE</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      Backend Developer
                    </p>
                    <p className="text-[10px] text-text-muted">Hybrid • $110k–$150k</p>
                  </div>
                </div>
                <BadgeMobile match={72} />
              </div>
              <div className="flex gap-2">
                <SkillBadge label="Node.js" />
                <SkillBadge label="SQL" />
                <SkillBadge label="AWS" />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-blue-soft p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-teal-accent flex items-center justify-center text-white">
                    <span className="text-[10px] font-bold">DA</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      Data Analyst
                    </p>
                    <p className="text-[10px] text-text-muted">Remote • $85k–$120k</p>
                  </div>
                </div>
                <BadgeMobile match={68} variant="teal" />
              </div>
              <div className="flex gap-2">
                <SkillBadge label="SQL" />
                <SkillBadge label="Python" />
                <SkillBadge label="Tableau" />
              </div>
            </div>
          </div>

          {/* Footer divider */}
          <div className="mt-6 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-primary" aria-hidden="true" />
                <span className="text-[10px] font-medium text-text-secondary">
                  Illustrative preview — sample data
                </span>
              </div>
              <span className="text-[10px] font-medium text-text-muted">
                v0.1.0
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BadgeMobile({ match, variant = "default" }: { match: number; variant?: "default" | "teal" }) {
  const colorClass =
    variant === "teal"
      ? "bg-teal-soft text-teal-accent border-teal-border"
      : "bg-blue-soft text-blue-primary border-blue-light";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold",
        colorClass
      )}
    >
      {match}% match
    </span>
  );
}

function SkillBadge({ label }: { label: string }) {
  return (
    <span className="rounded-md border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-text-secondary">
      {label}
    </span>
  );
}

HeroSection.displayName = "HeroSection";
