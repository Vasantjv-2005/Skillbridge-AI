"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Map,
  Network,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APP_ROUTES } from "@/constants/routes";
import { DEMO_CAREERS } from "@/features/careers/demo-data";
import {
  evaluateSkillReadiness,
  PROFICIENCY_OPTIONS,
} from "@/features/career-simulator";
import {
  convertCareerSkillsToRequirements,
  convertDemoSkillsToUserSkills,
  getDemoUserSkills,
  identifyTransferableSkills,
} from "@/features/skill-gap/calculation-utils";
import type { DemoSkill, ProficiencyLevel } from "@/types/common";

function SkillGapContent() {
  const searchParams = useSearchParams();
  const targetCareerIdFromUrl = searchParams.get("targetCareerId");

  const [userSkills, setUserSkills] = React.useState<DemoSkill[]>(() =>
    getDemoUserSkills()
  );
  const [targetCareerId, setTargetCareerId] = React.useState<string>(() => {
    if (
      targetCareerIdFromUrl &&
      DEMO_CAREERS.some((c) => c.id === targetCareerIdFromUrl)
    ) {
      return targetCareerIdFromUrl;
    }
    return DEMO_CAREERS[3]?.id ?? DEMO_CAREERS[0]?.id ?? "1";
  });

  const [newSkillName, setNewSkillName] = React.useState("");
  const [newSkillProficiency, setNewSkillProficiency] =
    React.useState<ProficiencyLevel>("intermediate");
  const [skillError, setSkillError] = React.useState<string | null>(null);

  const targetCareer = React.useMemo(
    () => DEMO_CAREERS.find((c) => c.id === targetCareerId) ?? null,
    [targetCareerId]
  );

  const analysis = React.useMemo(() => {
    if (!targetCareer) return null;
    const { skillAssessments, readiness } = evaluateSkillReadiness(
      userSkills,
      targetCareer
    );
    const convertedUser = convertDemoSkillsToUserSkills(userSkills);
    const requirements = convertCareerSkillsToRequirements(targetCareer);
    const { transferable } = identifyTransferableSkills(
      convertedUser,
      requirements
    );

    const matching = skillAssessments.filter((s) => s.status === "matching");
    const needsImprovement = skillAssessments.filter(
      (s) => s.status === "needs_improvement"
    );
    const missing = skillAssessments.filter((s) => s.status === "missing");

    return {
      skillAssessments,
      readiness,
      transferable,
      matching,
      needsImprovement,
      missing,
    };
  }, [userSkills, targetCareer]);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) {
      setSkillError("Enter a skill name.");
      return;
    }
    if (
      userSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      setSkillError(`${trimmed} is already in your skill list.`);
      return;
    }
    setSkillError(null);
    setUserSkills((prev) => [
      ...prev,
      { name: trimmed, category: "technical", proficiency: newSkillProficiency },
    ]);
    setNewSkillName("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-navy-primary sm:text-3xl">
              Skill Gap Analysis
            </h1>
            <Badge variant="secondary">Frontend Demo Model</Badge>
          </div>
          <p className="mt-1.5 text-sm text-text-secondary sm:text-base">
            Compare your current demo skill inventory against target career
            requirements and priority gaps.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setUserSkills(getDemoUserSkills());
            setSkillError(null);
          }}
          className="self-start"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Demo Skills
        </Button>
      </div>

      {/* Target Career Selector */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-navy-primary">
            Select a Target Career
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Select value={targetCareerId} onValueChange={setTargetCareerId}>
            <SelectTrigger aria-label="Target career">
              <SelectValue placeholder="Select a target career..." />
            </SelectTrigger>
            <SelectContent>
              {DEMO_CAREERS.map((career) => (
                <SelectItem key={career.id} value={career.id}>
                  {career.title} — {career.domain}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {targetCareer ? (
            <div className="rounded-lg border border-blue-light bg-blue-soft/45 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-navy-primary">
                  {targetCareer.title}
                </p>
                <Badge variant="teal" size="sm">
                  {targetCareer.domain}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-text-secondary">
                {targetCareer.summary}
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Analysis Summary */}
      {targetCareer && analysis ? (
        <>
          <Card className="border-blue-light/80">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base font-semibold text-navy-primary">
                  Readiness & Skill Coverage ({targetCareer.title})
                </CardTitle>
                <Badge variant="default" size="sm">
                  {analysis.readiness.overallScore}% weighted readiness
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">
                    Weighted coverage ({analysis.readiness.earnedPoints} /{" "}
                    {analysis.readiness.maxPoints} pts)
                  </span>
                  <span className="font-semibold text-navy-primary">
                    {analysis.readiness.overallScore}%
                  </span>
                </div>
                <Progress
                  value={analysis.readiness.overallScore}
                  className="h-2.5"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-status-success-border bg-status-success-soft/50 p-3.5 space-y-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-status-success">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Matching Skills ({analysis.matching.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.matching.length > 0 ? (
                      analysis.matching.map((item) => (
                        <Badge key={item.skillName} variant="success" size="sm">
                          {item.skillName}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-text-muted">None yet</span>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-status-warning-border bg-status-warning-soft/50 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-status-warning">
                    Needs Improvement ({analysis.needsImprovement.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.needsImprovement.length > 0 ? (
                      analysis.needsImprovement.map((item) => (
                        <Badge key={item.skillName} variant="warning" size="sm">
                          {item.skillName}: {item.userProficiency} →{" "}
                          {item.requiredProficiency}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-text-muted">None</span>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-status-error-border bg-status-error-soft/50 p-3.5 space-y-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-status-error">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    Missing Skills ({analysis.missing.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missing.length > 0 ? (
                      analysis.missing.map((item) => (
                        <Badge
                          key={item.skillName}
                          variant="destructive"
                          size="sm"
                        >
                          {item.skillName} ({item.importance})
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-text-muted">
                        No missing skills
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Transferable Skills */}
              <div className="border-t border-border pt-4 space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-accent">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Transferable Skills ({analysis.transferable.length})
                </p>
                {analysis.transferable.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {analysis.transferable.map((item) => (
                      <div
                        key={item.careerSkill.skillName}
                        className="rounded-md border border-teal-border bg-teal-soft/40 p-2.5 text-xs"
                      >
                        <p className="font-semibold text-navy-primary">
                          {item.userSkill.name} ({item.relevance} relevance)
                        </p>
                        <p className="mt-0.5 text-text-secondary">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted">
                    No direct overlapping transferable skills identified for{" "}
                    {targetCareer.title}.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <Button asChild size="sm" variant="navy">
                  <Link
                    href={`${APP_ROUTES.careerSimulator}?targetCareerId=${encodeURIComponent(targetCareer.id)}`}
                  >
                    <SlidersHorizontal
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    Simulate Career Transition
                  </Link>
                </Button>
                <Button asChild size="sm" variant="teal">
                  <Link
                    href={`${APP_ROUTES.learningRoadmap}?targetCareerId=${encodeURIComponent(targetCareer.id)}`}
                  >
                    <Map className="h-3.5 w-3.5" aria-hidden="true" />
                    Build Learning Roadmap
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={APP_ROUTES.careerPathways}>
                    <Network className="h-3.5 w-3.5" aria-hidden="true" />
                    Explore Career Pathways
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      ) : null}

      {/* Editable Current Demo Skills */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-navy-primary">
            Your Current Demo Skills ({userSkills.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {userSkills.map((skill) => (
              <Badge key={skill.name} variant="outline" className="py-1 px-2.5">
                {skill.name}{" "}
                <span className="ml-1 capitalize text-blue-primary">
                  ({skill.proficiency})
                </span>
              </Badge>
            ))}
          </div>

          <form
            onSubmit={handleAddSkill}
            className="flex flex-col gap-2.5 rounded-lg border border-border bg-background/60 p-3.5 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1">
              <label
                htmlFor="gap-add-skill"
                className="block text-xs font-medium text-text-primary"
              >
                Add Demo Skill to Test Coverage
              </label>
              <Input
                id="gap-add-skill"
                placeholder="e.g., Python, Machine Learning, Docker"
                value={newSkillName}
                onChange={(e) => {
                  setNewSkillName(e.target.value);
                  setSkillError(null);
                }}
              />
            </div>

            <div className="w-full sm:w-44 space-y-1">
              <label
                htmlFor="gap-add-proficiency"
                className="block text-xs font-medium text-text-primary"
              >
                Proficiency
              </label>
              <Select
                value={newSkillProficiency}
                onValueChange={(v) =>
                  setNewSkillProficiency(v as ProficiencyLevel)
                }
              >
                <SelectTrigger id="gap-add-proficiency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROFICIENCY_OPTIONS.map((lvl) => (
                    <SelectItem key={lvl} value={lvl} className="capitalize">
                      {lvl}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" size="default" variant="outline">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Skill
            </Button>
          </form>

          {skillError ? (
            <p className="text-xs text-status-error" role="alert">
              {skillError}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

export default function SkillGapPage() {
  return (
    <React.Suspense
      fallback={
        <div className="text-sm text-text-secondary">
          Loading Skill Gap Analysis…
        </div>
      }
    >
      <SkillGapContent />
    </React.Suspense>
  );
}
