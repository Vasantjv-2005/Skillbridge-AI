"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, GitCompareArrows } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_ROUTES } from "@/constants/routes";
import type {
  CurrentSkillComparisonItem,
  MinimumAdditionalSkillItem,
} from "@/features/learning-roadmap";

interface SkillDevelopmentOverviewProps {
  targetCareerId: string;
  targetCareerTitle: string;
  overallCoverage: number;
  comparisons: CurrentSkillComparisonItem[];
  criticalMissing: MinimumAdditionalSkillItem[];
  skillsToImprove: MinimumAdditionalSkillItem[];
}

/**
 * Compact skill development breakdown linking to Skill Gap Analysis.
 */
export function SkillDevelopmentOverview({
  targetCareerId,
  targetCareerTitle,
  overallCoverage,
  comparisons,
  criticalMissing,
  skillsToImprove,
}: SkillDevelopmentOverviewProps) {
  const strongSkills = comparisons.filter((c) => c.isSufficient);
  const total = Math.max(1, comparisons.length);
  const strongPct = Math.round((strongSkills.length / total) * 100);
  const improvePct = Math.round((skillsToImprove.length / total) * 100);
  const missingPct = Math.max(0, 100 - strongPct - improvePct);

  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-navy-primary">
              <GitCompareArrows
                className="h-4 w-4 text-blue-primary"
                aria-hidden="true"
              />
              Skill Development Overview
            </CardTitle>
            <Badge variant="secondary" size="sm">
              {overallCoverage}% coverage
            </Badge>
          </div>
          <p className="text-xs text-text-secondary">
            Skill breakdown relative to {targetCareerTitle} requirements.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Stacked Coverage Visual */}
          <div className="space-y-2">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
              {strongPct > 0 ? (
                <div
                  className="bg-status-success"
                  style={{ width: `${strongPct}%` }}
                  title={`Sufficient: ${strongSkills.length}`}
                />
              ) : null}
              {improvePct > 0 ? (
                <div
                  className="bg-status-warning"
                  style={{ width: `${improvePct}%` }}
                  title={`Needs improvement: ${skillsToImprove.length}`}
                />
              ) : null}
              {missingPct > 0 ? (
                <div
                  className="bg-status-error"
                  style={{ width: `${missingPct}%` }}
                  title={`Missing: ${comparisons.length - strongSkills.length - skillsToImprove.length}`}
                />
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-status-success" />
                Strong ({strongSkills.length})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-status-warning" />
                To Improve ({skillsToImprove.length})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-status-error" />
                Missing (
                {comparisons.filter((c) => c.isMissing).length})
              </span>
            </div>
          </div>

          {/* Strong Skills */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-navy-primary">
              Strong & Sufficient Skills
            </p>
            {strongSkills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {strongSkills.map((s) => (
                  <Badge key={s.skillName} variant="success" size="sm">
                    {s.skillName}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-muted">
                No direct requirement matches yet for {targetCareerTitle}.
              </p>
            )}
          </div>

          {/* Critical Missing Skills */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-navy-primary">
              Critical Missing Skills
            </p>
            {criticalMissing.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {criticalMissing.map((s) => (
                  <Badge key={s.skillName} variant="destructive" size="sm">
                    {s.skillName} ({s.requiredProficiency})
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-muted">
                No critical missing core skills.
              </p>
            )}
          </div>
        </CardContent>
      </div>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1">
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link
            href={`${APP_ROUTES.skillGap}?targetCareerId=${encodeURIComponent(targetCareerId)}`}
          >
            Open Skill Gap Analysis
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </Card>
  );
}
