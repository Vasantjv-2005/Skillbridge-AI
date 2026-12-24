"use client";

import * as React from "react";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface SkillItem {
  name: string;
  current: number;
  target: number;
  status: "have" | "gap" | "develop";
}

type StatusConfig = {
  label: string;
  variant: "default" | "navy" | "secondary" | "teal" | "success" | "warning" | "destructive" | "info" | "outline";
};

const SKILL_DATA: SkillItem[] = [
  { name: "JavaScript", current: 85, target: 90, status: "have" },
  { name: "React", current: 75, target: 85, status: "gap" },
  { name: "Node.js", current: 60, target: 80, status: "gap" },
  { name: "SQL", current: 70, target: 85, status: "gap" },
  { name: "Cloud Fundamentals", current: 40, target: 75, status: "develop" },
];

const STATUS_LABEL: Record<SkillItem["status"], StatusConfig> = {
  have: { label: "Proficient", variant: "success" },
  gap: { label: "Gap", variant: "warning" },
  develop: { label: "Develop", variant: "destructive" },
};

const STATUS_VARIANT: Record<SkillItem["status"], "default" | "navy" | "teal" | "success" | "warning" | "error"> = {
  have: "success",
  gap: "warning",
  develop: "error",
};

export function SkillGapPreview() {
  return (
    <section id="skill-gap-preview" className="py-20 sm:py-28 lg:py-36 bg-blue-soft">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            {...FADE_IN_UP}
            className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]"
          >
            Know What You Have. Understand What You Need.
          </motion.h2>
          <motion.p
            {...FADE_IN_UP}
            className="mt-6 text-base text-text-secondary leading-relaxed max-w-xl mx-auto"
          >
            Compare your current skills against the skills required for a target
            career. See exactly where you stand and what to develop next.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            {SKILL_DATA.map((skill) => {
              const status = STATUS_LABEL[skill.status];
              return (
                <motion.div
                  key={skill.name}
                  {...FADE_IN_UP}
                  custom={SKILL_DATA.indexOf(skill) * 0.08}
                  className="space-y-3"
                >
                  <div className="flex justify-between items-baseline">
                    <p className="text-sm font-medium text-text-primary">
                      {skill.name}
                    </p>
                    <Badge variant={status.variant} size="sm">
                      {status.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress
                      value={skill.current}
                      variant={STATUS_VARIANT[skill.status]}
                      size="sm"
                      className="h-2 flex-1"
                    />
                    <span className="text-xs font-mono text-text-muted w-8 text-right">
                      {skill.current}%
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-xs)]">
            <h3 className="text-lg font-semibold text-text-primary mb-6">
              Target: Backend Developer
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-secondary">
                  Skills you have
                </span>
                <span className="text-sm font-semibold text-text-primary">
                  2 of 5
                </span>
              </div>
              <Progress value={40} size="sm" className="h-2" />

              <div className="flex items-center justify-between">
                <span className="text-sm text-text-secondary">
                  Skills to close
                </span>
                <span className="text-sm font-semibold text-text-primary">
                  3 of 5
                </span>
              </div>
              <Progress value={60} variant="warning" size="sm" className="h-2" />

              <div className="pt-4 border-t border-border">
                <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
                  Estimated effort: 3–6 months
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center gap-2 text-xs text-text-muted">
          <span className="h-2 w-2 rounded-full bg-status-success" aria-hidden="true" />
          <span>Proficient</span>
          <span className="h-2 w-2 rounded-full bg-status-warning" aria-hidden="true" />
          <span>Gap</span>
          <span className="h-2 w-2 rounded-full bg-status-error" aria-hidden="true" />
          <span>Develop</span>
        </div>

        <div className="mt-8 flex items-center gap-2 text-xs text-text-muted">
          <span className="relative flex h-1.5 w-1.5 rounded-full bg-teal-accent animate-pulse" aria-hidden="true" />
          <span>Illustrative sample data — not AI-generated results</span>
        </div>
      </div>
    </section>
  );
}

SkillGapPreview.displayName = "SkillGapPreview";
