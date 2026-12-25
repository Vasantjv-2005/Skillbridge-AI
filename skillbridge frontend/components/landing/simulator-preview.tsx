"use client";

import * as React from "react";
import { Compass } from "lucide-react";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface CareerOption {
  label: string;
  value: string;
  matchScore: number;
  effort: string;
}

const CURRENT_CAREERS: CareerOption[] = [
  { label: "Software Developer", value: "software-developer", matchScore: 0, effort: "" },
  { label: "Frontend Engineer", value: "frontend-engineer", matchScore: 0, effort: "" },
  { label: "Data Analyst", value: "data-analyst", matchScore: 0, effort: "" },
];

const TARGET_CAREERS: CareerOption[] = [
  { label: "Backend Developer", value: "backend-developer", matchScore: 72, effort: "3–6 months" },
  { label: "Full Stack Engineer", value: "full-stack-engineer", matchScore: 85, effort: "6–12 months" },
  { label: "DevOps Engineer", value: "devops-engineer", matchScore: 58, effort: "6–9 months" },
  { label: "Engineering Manager", value: "engineering-manager", matchScore: 45, effort: "12–18 months" },
];

export function SimulatorPreview() {
  const [currentCareer, setCurrentCareer] = React.useState<string>("software-developer");
  const [targetCareer, setTargetCareer] = React.useState<string>("backend-developer");

  const selectedTarget = TARGET_CAREERS.find((c) => c.value === targetCareer);

  return (
    <section id="simulator-preview" className="py-20 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            {...FADE_IN_UP}
            className="text-[2rem] font-semibold leading-[1.3] tracking-tight text-text-primary sm:text-[2.5rem]"
          >
            Explore Your Next Move Before You Make It.
          </motion.h2>
          <motion.p
            {...FADE_IN_UP}
            className="mt-6 text-base text-text-secondary leading-relaxed max-w-xl mx-auto"
          >
            Compare possible career paths and understand how different learning
            choices can affect your transition. Select your current role and a
            target role to see the skill gap and estimated effort.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="space-y-4">
              <label className="text-sm font-medium text-text-primary">
                Current Career
              </label>
              <Select
                value={currentCareer}
                onValueChange={setCurrentCareer}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select current role" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENT_CAREERS.map((career) => (
                    <SelectItem key={career.value} value={career.value}>
                      {career.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              <label className="text-sm font-medium text-text-primary">
                Target Career
              </label>
              <Select
                value={targetCareer}
                onValueChange={setTargetCareer}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select target role" />
                </SelectTrigger>
                <SelectContent>
                  {TARGET_CAREERS.map((career) => (
                    <SelectItem key={career.value} value={career.value}>
                      {career.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-xs)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-text-muted uppercase tracking-wider">
                  Skill Match
                </p>
                <p className="text-2xl font-bold text-text-primary">
                  {selectedTarget?.matchScore ?? 0}%
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-text-secondary">
                  Estimated Learning Effort
                </span>
                <span className="text-xs font-medium text-navy-primary">
                  {selectedTarget?.effort ?? "—"}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-medium text-text-primary">
                Recommended Focus Areas
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "System Design", match: 60 },
                  { label: "Database Design", match: 45 },
                  { label: "API Development", match: 75 },
                  { label: "Cloud Infrastructure", match: 35 },
                ].map((area) => (
                  <div
                    key={area.label}
                    className="flex items-center gap-2 w-full sm:w-auto"
                  >
                    <div className="flex-1 h-2 bg-border-strong rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-primary"
                        style={{ width: `${area.match}%` }}
                      />
                    </div>
                    <span className="text-xs text-text-muted">
                      {area.label} {area.match}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              Simulate Another Path
            </Button>
          </div>
        </div>

        <div className="mt-12 flex items-center gap-2 text-xs text-text-muted">
          <Compass className="h-3 w-3" aria-hidden="true" />
          <span>Illustrative simulation — sample data, not real predictions</span>
        </div>
      </div>
    </section>
  );
}

SimulatorPreview.displayName = "SimulatorPreview";
