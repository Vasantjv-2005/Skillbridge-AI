"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getSkillCategoryDisplayName } from "@/features/skill-gap/calculation-utils";
import type { DemoSkill, ProficiencyLevel } from "@/types/common";
import { PROFICIENCY_OPTIONS } from "../demo-data";
import type { SkillAssessmentItem } from "../simulation-types";

interface SimulationSkillsPanelProps {
  userSkills: DemoSkill[];
  skillAssessments: SkillAssessmentItem[];
  targetCareerTitle: string | null;
  onSkillProficiencyChange: (
    skillName: string,
    proficiency: ProficiencyLevel
  ) => void;
  onResetSkills: () => void;
}

const STATUS_BADGE_MAP: Record<
  SkillAssessmentItem["status"],
  { label: string; variant: "success" | "warning" | "destructive" }
> = {
  matching: { label: "Matching", variant: "success" },
  needs_improvement: { label: "Needs Improvement", variant: "warning" },
  missing: { label: "Missing", variant: "destructive" },
};

const IMPORTANCE_BADGE_MAP: Record<
  SkillAssessmentItem["importance"],
  { label: string; variant: "navy" | "secondary" | "outline" }
> = {
  core: { label: "Core", variant: "navy" },
  recommended: { label: "Recommended", variant: "secondary" },
  optional: { label: "Optional", variant: "outline" },
};

export function SimulationSkillsPanel({
  userSkills,
  skillAssessments,
  targetCareerTitle,
  onSkillProficiencyChange,
  onResetSkills,
}: SimulationSkillsPanelProps) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-semibold text-navy-primary">
              2. Current Skills Assessment
            </CardTitle>
            <p className="mt-1 text-sm text-text-secondary">
              Adjust your demo skill proficiencies below to test how skill
              upgrades affect readiness and timeline.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetSkills}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Demo Skills
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Editable User Demo Skills */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-navy-primary">
            Your Available Demo Skills ({userSkills.length})
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {userSkills.map((skill) => (
              <div
                key={skill.name}
                className="flex flex-col justify-between gap-2 rounded-md border border-border bg-background/60 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    {skill.name}
                  </p>
                  <p className="text-xs text-text-muted">
                    {getSkillCategoryDisplayName(skill.category)}
                  </p>
                </div>
                <Select
                  value={skill.proficiency}
                  onValueChange={(value) =>
                    onSkillProficiencyChange(
                      skill.name,
                      value as ProficiencyLevel
                    )
                  }
                >
                  <SelectTrigger
                    className="h-8 text-xs capitalize"
                    aria-label={`Proficiency for ${skill.name}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROFICIENCY_OPTIONS.map((level) => (
                      <SelectItem
                        key={level}
                        value={level}
                        className="capitalize"
                      >
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </div>

        {/* Target Career Skill Comparison */}
        {targetCareerTitle && skillAssessments.length > 0 ? (
          <div>
            <h3 className="mb-3 text-sm font-semibold text-navy-primary">
              Target Requirements vs. Your Skills ({targetCareerTitle})
            </h3>
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-border bg-muted/60 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  <tr>
                    <th className="px-4 py-2.5">Skill</th>
                    <th className="px-4 py-2.5">Priority</th>
                    <th className="px-4 py-2.5">Current Level</th>
                    <th className="px-4 py-2.5">Required Level</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Est. Effort</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {skillAssessments.map((item) => {
                    const statusBadge = STATUS_BADGE_MAP[item.status];
                    const importanceBadge =
                      IMPORTANCE_BADGE_MAP[item.importance];

                    return (
                      <tr key={item.skillName} className="hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium text-text-primary">
                          {item.skillName}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={importanceBadge.variant} size="sm">
                            {importanceBadge.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 capitalize text-text-secondary">
                          {item.userProficiency ?? "Not listed"}
                        </td>
                        <td className="px-4 py-3 capitalize text-text-primary">
                          {item.requiredProficiency}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={statusBadge.variant} size="sm" dot>
                            {statusBadge.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-text-primary">
                          {item.estimatedHours > 0
                            ? `${item.estimatedHours} hrs`
                            : "0 hrs"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-border p-4 text-center text-sm text-text-secondary">
            Select both a current and target career to compare required skill
            proficiencies.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
