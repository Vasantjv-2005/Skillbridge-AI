"use client";

import * as React from "react";
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Layers,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSkillCategoryDisplayName } from "@/features/skill-gap/calculation-utils";
import type { TransferableSkill } from "@/features/skill-gap/analysis-types";
import type {
  CurrentSkillComparisonItem,
  MinimumAdditionalSkillItem,
  MinimumSkillSetSummary,
} from "../types";

interface MinimumAdditionalSkillsPanelProps {
  targetCareerTitle: string;
  currentSkillComparisons: CurrentSkillComparisonItem[];
  groupedAdditionalSkills: {
    critical: MinimumAdditionalSkillItem[];
    important: MinimumAdditionalSkillItem[];
    additional: MinimumAdditionalSkillItem[];
  };
  transferableSkills: TransferableSkill[];
  summary: MinimumSkillSetSummary;
}

function PriorityGroupCard({
  title,
  description,
  items,
  badgeVariant,
}: {
  title: string;
  description: string;
  items: MinimumAdditionalSkillItem[];
  badgeVariant: "destructive" | "warning" | "secondary";
}) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-navy-primary">{title}</h4>
          <p className="text-xs text-text-secondary">{description}</p>
        </div>
        <Badge variant={badgeVariant} size="sm">
          {items.length} skill{items.length === 1 ? "" : "s"}
        </Badge>
      </div>

      {items.length === 0 ? (
        <p className="rounded border border-dashed border-border bg-card px-3 py-2 text-xs text-text-muted">
          No additional skills needed in this priority group.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.skillName}
              className="rounded-md border border-border bg-card p-3 space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    {item.skillName}
                  </p>
                  <p className="text-[11px] text-text-muted">
                    {getSkillCategoryDisplayName(item.category)}
                  </p>
                </div>
                <Badge
                  variant={item.status === "missing" ? "destructive" : "warning"}
                  size="sm"
                >
                  {item.status === "missing" ? "Missing" : "Needs Upgrade"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary">
                <span>
                  Current:{" "}
                  <strong className="capitalize text-text-primary">
                    {item.currentProficiency ?? "None"}
                  </strong>
                </span>
                <span>
                  Required:{" "}
                  <strong className="capitalize text-text-primary">
                    {item.requiredProficiency}
                  </strong>
                </span>
                <span>
                  Skill gap:{" "}
                  <strong className="text-text-primary">
                    {item.gapSteps} tier{item.gapSteps === 1 ? "" : "s"}
                  </strong>
                </span>
                <span>
                  Est. effort:{" "}
                  <strong className="text-navy-primary">
                    {item.estimatedHours} hrs
                  </strong>
                </span>
              </div>

              <p className="text-xs leading-relaxed text-text-secondary border-t border-border pt-2">
                {item.priorityReason}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MinimumAdditionalSkillsPanel({
  targetCareerTitle,
  currentSkillComparisons,
  groupedAdditionalSkills,
  transferableSkills,
  summary,
}: MinimumAdditionalSkillsPanelProps) {
  return (
    <section aria-label="Minimum Additional Skills Analysis" className="space-y-6">
      {/* Minimum Skill Set Summary */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-navy-primary">
            2. Minimum Additional Skills Analysis ({targetCareerTitle})
          </CardTitle>
          <p className="mt-1 text-sm text-text-secondary">
            Identifies only the skills that are missing or below target
            proficiency, without double-counting already sufficient skills.
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-md border border-border bg-background/60 p-3">
              <p className="text-[11px] font-medium text-text-secondary">
                Total Required
              </p>
              <p className="mt-1 text-xl font-bold text-navy-primary">
                {summary.totalRequiredSkills}
              </p>
            </div>
            <div className="rounded-md border border-status-success-border bg-status-success-soft/60 p-3">
              <p className="text-[11px] font-medium text-status-success">
                Already Sufficient
              </p>
              <p className="mt-1 text-xl font-bold text-status-success">
                {summary.skillsSatisfied}
              </p>
            </div>
            <div className="rounded-md border border-status-warning-border bg-status-warning-soft/60 p-3">
              <p className="text-[11px] font-medium text-status-warning">
                Need Improvement
              </p>
              <p className="mt-1 text-xl font-bold text-status-warning">
                {summary.skillsRequiringImprovement}
              </p>
            </div>
            <div className="rounded-md border border-status-error-border bg-status-error-soft/60 p-3">
              <p className="text-[11px] font-medium text-status-error">
                Missing Skills
              </p>
              <p className="mt-1 text-xl font-bold text-status-error">
                {summary.missingSkills}
              </p>
            </div>
            <div className="rounded-md border border-border bg-background/60 p-3">
              <p className="text-[11px] font-medium text-text-secondary">
                Critical Remaining
              </p>
              <p className="mt-1 text-xl font-bold text-navy-primary">
                {summary.criticalSkillsRemaining}
              </p>
            </div>
            <div className="rounded-md border border-blue-light bg-blue-soft/60 p-3">
              <p className="text-[11px] font-medium text-navy-primary">
                Skill Coverage
              </p>
              <p className="mt-1 text-xl font-bold text-primary">
                {summary.overallSkillCoverage}%
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-md border border-border bg-muted/40 p-3.5 text-xs text-text-secondary">
            <Calculator
              className="mt-0.5 h-4 w-4 shrink-0 text-navy-primary"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-navy-primary">
                Calculation Basis
              </p>
              <p className="mt-0.5 leading-relaxed">
                {summary.calculationExplanation} Direct full-match rate:{" "}
                {summary.skillsSatisfied}/{summary.totalRequiredSkills} (
                {summary.directSatisfactionRate}%). Minimum additional skills
                needed: {summary.minimumAdditionalCount}.
              </p>
            </div>
          </div>

          {/* Current Skills Analysis Table */}
          <div>
            <h3 className="mb-2.5 text-sm font-semibold text-navy-primary">
              Current Skills vs. Target Requirements
            </h3>
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-border bg-muted/60 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  <tr>
                    <th className="px-4 py-2.5">Skill</th>
                    <th className="px-4 py-2.5">Current Proficiency</th>
                    <th className="px-4 py-2.5">Required Proficiency</th>
                    <th className="px-4 py-2.5">Importance</th>
                    <th className="px-4 py-2.5">Assessment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {currentSkillComparisons.map((item) => (
                    <tr key={item.skillName} className="hover:bg-muted/30">
                      <td className="px-4 py-2.5 font-medium text-text-primary">
                        {item.skillName}
                      </td>
                      <td className="px-4 py-2.5 capitalize text-text-secondary">
                        {item.currentProficiency ?? "Not listed"}
                      </td>
                      <td className="px-4 py-2.5 capitalize text-text-primary">
                        {item.requiredProficiency}
                      </td>
                      <td className="px-4 py-2.5 capitalize">
                        <Badge
                          variant={
                            item.importance === "core"
                              ? "navy"
                              : item.importance === "recommended"
                                ? "secondary"
                                : "outline"
                          }
                          size="sm"
                        >
                          {item.importance}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        {item.isSufficient ? (
                          <Badge variant="success" size="sm" dot>
                            Sufficient
                          </Badge>
                        ) : item.requiresImprovement ? (
                          <Badge variant="warning" size="sm" dot>
                            Improvement Required
                          </Badge>
                        ) : (
                          <Badge variant="destructive" size="sm" dot>
                            Missing
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Grouped Minimum Additional Skills */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-navy-primary">
              <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
              Minimum Additional Skills by Priority
            </h3>

            {summary.minimumAdditionalCount === 0 ? (
              <div className="flex items-center gap-2 rounded-md border border-status-success-border bg-status-success-soft p-4 text-sm text-status-success">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Your existing demo skills already satisfy all listed
                  requirements for {targetCareerTitle}. Focus on Phase 5 career
                  readiness below.
                </span>
              </div>
            ) : (
              <div className="space-y-4">
                <PriorityGroupCard
                  title="Critical Skills (Core Requirements)"
                  description="Must-have skills prioritized first in early learning phases."
                  items={groupedAdditionalSkills.critical}
                  badgeVariant="destructive"
                />
                <PriorityGroupCard
                  title="Important Skills (Recommended)"
                  description="Strongly recommended capabilities for role effectiveness."
                  items={groupedAdditionalSkills.important}
                  badgeVariant="warning"
                />
                <PriorityGroupCard
                  title="Additional Skills (Optional)"
                  description="Helpful specializations addressed after core and important gaps."
                  items={groupedAdditionalSkills.additional}
                  badgeVariant="secondary"
                />
              </div>
            )}
          </div>

          {/* Transferable Skills (Reused from Phase 7) */}
          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-navy-primary">
                <Sparkles
                  className="h-4 w-4 text-teal-accent"
                  aria-hidden="true"
                />
                Transferable Skills (Reused from Phase 7 Analysis)
              </h3>
              <Badge variant="teal" size="sm">
                {transferableSkills.length} transferable
              </Badge>
            </div>

            {transferableSkills.length === 0 ? (
              <div className="flex items-start gap-2 rounded-md border border-dashed border-border p-3 text-xs text-text-secondary">
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-warning"
                  aria-hidden="true"
                />
                <span>
                  No direct transferable overlap detected between your demo
                  skills and {targetCareerTitle}. All listed skills will be
                  built from scratch.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {transferableSkills.map((item) => (
                  <div
                    key={item.careerSkill.skillName}
                    className="rounded-md border border-teal-border bg-teal-soft/40 p-3 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-navy-primary">
                        {item.userSkill.name} → {item.careerSkill.skillName}
                      </p>
                      <Badge variant="teal" size="sm">
                        {item.relevance} relevance
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-text-secondary">
                      {item.explanation}{" "}
                      {item.relevance === "strong"
                        ? "Satisfies this target requirement directly."
                        : "Reduces estimated learning effort by ~15% compared to starting from zero."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
