"use client";

import * as React from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  GitCompareArrows,
  Info,
  Layers,
  Map,
  Network,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { APP_ROUTES } from "@/constants/routes";
import { PROFICIENCY_SCORE_MAP } from "../calculation-utils";
import type { CareerSimulationResult } from "../simulation-types";

interface SimulationResultsDashboardProps {
  result: CareerSimulationResult;
}

const DIFFICULTY_BADGE_MAP: Record<
  CareerSimulationResult["difficulty"],
  { label: string; variant: "success" | "warning" | "destructive" }
> = {
  easy: { label: "Manageable Transition", variant: "success" },
  moderate: { label: "Moderate Transition", variant: "warning" },
  challenging: { label: "Significant Transition", variant: "destructive" },
};

const emptySubscribe = () => () => {};

export function SimulationResultsDashboard({
  result,
}: SimulationResultsDashboardProps) {
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const difficultyMeta = DIFFICULTY_BADGE_MAP[result.difficulty];

  const chartData = React.useMemo(
    () =>
      result.skillAssessments.map((item) => ({
        skill:
          item.skillName.length > 16
            ? `${item.skillName.slice(0, 14)}…`
            : item.skillName,
        fullSkill: item.skillName,
        currentTier: item.userProficiency
          ? PROFICIENCY_SCORE_MAP[item.userProficiency]
          : 0,
        requiredTier: PROFICIENCY_SCORE_MAP[item.requiredProficiency],
        hours: item.estimatedHours,
      })),
    [result.skillAssessments]
  );

  return (
    <section aria-label="Transition Simulation Results" className="space-y-6">
      {/* Illustrative Estimate Disclaimer */}
      <div className="flex items-start gap-3 rounded-lg border border-blue-light bg-blue-soft px-4 py-3 text-sm text-navy-primary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <p className="font-semibold">
            Illustrative Career Transition Estimate (Frontend Simulation)
          </p>
          <p className="mt-0.5 text-xs text-text-secondary">
            These figures are calculated deterministically from demo career
            skills, your selected weekly hours, and editable budget inputs.
            They are illustrative estimates — not AI predictions or guaranteed
            job outcomes.
          </p>
        </div>
      </div>

      {/* Transition Header & KPI Summary */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Simulation Overview
              </p>
              <CardTitle className="mt-1 flex flex-wrap items-center gap-2 text-xl font-bold text-navy-primary">
                <span>{result.fromCareer.title}</span>
                <ArrowRight
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                <span>{result.toCareer.title}</span>
              </CardTitle>
            </div>
            <Badge variant={difficultyMeta.variant} dot>
              {difficultyMeta.label}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-background/60 p-4">
              <p className="text-xs font-medium text-text-secondary">
                Readiness Score
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-primary">
                {result.readiness.overallScore}%
              </p>
              <Progress
                value={result.readiness.overallScore}
                className="mt-2 h-2"
              />
              <p className="mt-1.5 text-[11px] text-text-muted">
                {result.readiness.earnedPoints} / {result.readiness.maxPoints}{" "}
                weighted points
              </p>
            </div>

            <div className="rounded-lg border border-border bg-background/60 p-4">
              <p className="text-xs font-medium text-text-secondary">
                Est. Learning Effort
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-primary">
                {result.totalLearningHours} hrs
              </p>
              <p className="mt-2 text-xs text-text-secondary">
                Across {result.skillsRequiringImprovement.length + result.missingSkills.length}{" "}
                skill gap
                {result.skillsRequiringImprovement.length +
                  result.missingSkills.length ===
                1
                  ? ""
                  : "s"}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-background/60 p-4">
              <p className="text-xs font-medium text-text-secondary">
                Est. Preparation Duration
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-primary">
                {result.estimatedWeeks === 0
                  ? "Ready Now"
                  : `${result.estimatedWeeks} wks`}
              </p>
              <p className="mt-2 text-xs text-text-secondary">
                {result.estimatedWeeks === 0
                  ? "No skill gaps detected"
                  : `~${result.estimatedMonths} months at ${result.weeklyHours} hrs/wk`}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-background/60 p-4">
              <p className="text-xs font-medium text-text-secondary">
                Est. Preparation Budget
              </p>
              <p className="mt-1 text-2xl font-bold text-teal-accent">
                ${result.totalBudget.toLocaleString()}
              </p>
              <p className="mt-2 text-xs text-text-secondary">
                Illustrative / user-configured breakdown
              </p>
            </div>
          </div>

          {/* Transparent Readiness Formula */}
          <div className="rounded-md border border-border bg-muted/40 p-4">
            <div className="flex items-start gap-2.5">
              <Calculator
                className="mt-0.5 h-4 w-4 shrink-0 text-navy-primary"
                aria-hidden="true"
              />
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-navy-primary">
                  How Your Readiness Score Is Calculated
                </p>
                <p className="text-xs leading-relaxed text-text-secondary">
                  {result.readiness.formulaExplanation}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {result.readiness.ruleWeights.map((rule) => (
                    <Badge key={rule.importance} variant="outline" size="sm">
                      {rule.importance}: {rule.weight} pts
                    </Badge>
                  ))}
                  <Badge variant="secondary" size="sm">
                    Total Earned: {result.readiness.earnedPoints} /{" "}
                    {result.readiness.maxPoints} (
                    {result.readiness.overallScore}%)
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Skill Comparison Chart + Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-navy-primary">
              Skill Tier Coverage (Current vs. Required)
            </CardTitle>
            <p className="text-xs text-text-secondary">
              Scale: 0 = Missing, 1 = Beginner, 2 = Intermediate, 3 = Advanced,
              4 = Expert
            </p>
          </CardHeader>
          <CardContent>
            {isMounted && chartData.length > 0 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="skill"
                      tick={{ fontSize: 11, fill: "#475569" }}
                      interval={0}
                      angle={-18}
                      textAnchor="end"
                      height={54}
                    />
                    <YAxis
                      domain={[0, 4]}
                      ticks={[0, 1, 2, 3, 4]}
                      tick={{ fontSize: 11, fill: "#475569" }}
                    />
                    <RechartsTooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="currentTier"
                      name="Current Level"
                      fill="#0F766E"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="requiredTier"
                      name="Required Level"
                      fill="#2563EB"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-72 items-center justify-center text-sm text-text-secondary">
                Loading skill comparison chart…
              </div>
            )}
          </CardContent>
        </Card>

        {/* Skill Categories Breakdown */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-navy-primary">
              Skills Breakdown & Transferability
            </CardTitle>
            <p className="text-xs text-text-secondary">
              Matching, transferable, upgradable, and missing skills for{" "}
              {result.toCareer.title}.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-status-success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Matching Skills ({result.matchingSkills.length})
              </p>
              {result.matchingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.matchingSkills.map((item) => (
                    <Badge key={item.skillName} variant="success" size="sm">
                      {item.skillName} ({item.userProficiency})
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-muted">
                  No exact proficiency matches yet.
                </p>
              )}
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-teal-accent">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Transferable Skills ({result.transferableSkills.length})
              </p>
              {result.transferableSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.transferableSkills.map((item) => (
                    <Badge
                      key={item.careerSkill.skillName}
                      variant="teal"
                      size="sm"
                    >
                      {item.careerSkill.skillName} ({item.relevance})
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-muted">
                  No directly overlapping transferable skills detected.
                </p>
              )}
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-status-warning">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Needs Improvement ({result.skillsRequiringImprovement.length})
              </p>
              {result.skillsRequiringImprovement.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.skillsRequiringImprovement.map((item) => (
                    <Badge key={item.skillName} variant="warning" size="sm">
                      {item.skillName}: {item.userProficiency} →{" "}
                      {item.requiredProficiency}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-muted">
                  No partial-proficiency skills requiring upgrade.
                </p>
              )}
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-status-error">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Missing Skills ({result.missingSkills.length})
              </p>
              {result.missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.missingSkills.map((item) => (
                    <Badge
                      key={item.skillName}
                      variant="destructive"
                      size="sm"
                    >
                      {item.skillName} ({item.requiredProficiency})
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-muted">
                  No missing skills for this target role.
                </p>
              )}
            </div>

            {/* Individual Cost Breakdown Summary */}
            <div className="border-t border-border pt-3">
              <p className="mb-2 text-xs font-semibold text-navy-primary">
                Budget Breakdown Summary
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary">
                <span>
                  Resources: ${result.costBreakdown.learningResources}
                </span>
                <span>Courses: ${result.costBreakdown.courses}</span>
                <span>
                  Certifications: ${result.costBreakdown.certifications}
                </span>
                <span>Other: ${result.costBreakdown.other}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Learning Milestones + Priorities & Considerations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-navy-primary">
              Major Learning Milestones (Illustrative)
            </CardTitle>
            <p className="text-xs text-text-secondary">
              Sequenced by requirement importance at {result.weeklyHours}{" "}
              hrs/week.
            </p>
          </CardHeader>
          <CardContent>
            {result.milestones.length > 0 ? (
              <ol className="space-y-3">
                {result.milestones.map((milestone) => (
                  <li
                    key={milestone.id}
                    className="rounded-md border border-border bg-background/60 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-navy-primary">
                        Phase {milestone.phase}: {milestone.title}
                      </p>
                      <Badge variant="secondary" size="sm">
                        Weeks {milestone.startWeek}–{milestone.endWeek} •{" "}
                        {milestone.estimatedHours} hrs
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">
                      {milestone.description}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {milestone.targetSkills.map((skill) => (
                        <Badge key={skill} variant="outline" size="sm">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="rounded-md border border-dashed border-border p-4 text-center text-sm text-text-secondary">
                No skill-gap milestones required — your current demo skills meet
                all listed requirements.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-navy-primary">
              Recommended Priorities & Transition Considerations
            </CardTitle>
            <p className="text-xs text-text-secondary">
              Actionable focus areas and pathway context.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy-primary">
                Recommended Preparation Priorities
              </h4>
              <ul className="space-y-2 text-sm text-text-secondary">
                {result.recommendedPriorities.map((priority) => (
                  <li key={priority} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    <span>{priority}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border pt-3">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy-primary">
                Important Transition Considerations
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed text-text-secondary">
                {result.transitionConsiderations.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-accent"
                      aria-hidden="true"
                    />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cross-module navigation */}
            <div className="border-t border-border pt-3 flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <Link
                  href={`${APP_ROUTES.skillGap}?targetCareerId=${encodeURIComponent(result.toCareer.id)}`}
                >
                  <GitCompareArrows
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  View Skill Gap Analysis
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href={APP_ROUTES.careerPathways}>
                  <Network className="h-3.5 w-3.5" aria-hidden="true" />
                  Explore Career Pathways
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href={APP_ROUTES.careers}>
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Browse Careers
                </Link>
              </Button>
              <Button asChild size="sm" variant="teal">
                <Link
                  href={`${APP_ROUTES.learningRoadmap}?fromCareerId=${encodeURIComponent(result.fromCareer.id)}&toCareerId=${encodeURIComponent(result.toCareer.id)}`}
                >
                  <Map className="h-3.5 w-3.5" aria-hidden="true" />
                  Build Learning Roadmap
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
