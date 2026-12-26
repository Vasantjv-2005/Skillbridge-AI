"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  GitCompareArrows,
  Map,
  Network,
  SlidersHorizontal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_ROUTES } from "@/constants/routes";
import { DEMO_CAREERS } from "@/features/careers/demo-data";
import {
  getSavedCareersServerSnapshot,
  getSavedCareersSnapshot,
  subscribeSavedCareers,
  toggleSavedCareerId,
} from "@/lib/saved-careers-storage";

export default function CareerDetailPage() {
  const params = useParams<{ id: string }>();
  const career = DEMO_CAREERS.find((item) => item.id === params.id);

  const savedIds = React.useSyncExternalStore(
    subscribeSavedCareers,
    getSavedCareersSnapshot,
    getSavedCareersServerSnapshot
  );

  if (!career) {
    notFound();
  }

  const isSaved = savedIds.includes(career.id);
  const relatedCareers = DEMO_CAREERS.filter((item) =>
    career.relatedCareerIds.includes(item.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href={APP_ROUTES.careers}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Career Discovery
          </Link>
        </Button>

        <Button
          type="button"
          variant={isSaved ? "secondary" : "outline"}
          size="sm"
          onClick={() => toggleSavedCareerId(career.id)}
        >
          {isSaved ? (
            <>
              <BookmarkCheck className="h-4 w-4 text-blue-primary" aria-hidden="true" />
              Saved
            </>
          ) : (
            <>
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              Save Career
            </>
          )}
        </Button>
      </div>

      <Card className="border-blue-light/80 bg-gradient-to-br from-card via-card to-blue-soft/35">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{career.domain}</Badge>
            <Badge variant="teal" className="capitalize">
              Demand outlook: {career.demandOutlook}
            </Badge>
            <Badge variant="outline">Demo Career Profile</Badge>
          </div>
          <CardTitle className="mt-2 text-2xl font-bold text-navy-primary sm:text-3xl">
            {career.title}
          </CardTitle>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-text-secondary sm:text-base">
            {career.summary}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs font-medium text-text-secondary">
                Typical Experience
              </p>
              <p className="mt-1 text-lg font-bold text-navy-primary">
                {career.typicalExperienceYears
                  ? `${career.typicalExperienceYears.min}–${career.typicalExperienceYears.max ?? career.typicalExperienceYears.min + 3} years`
                  : "Varies"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs font-medium text-text-secondary">
                Listed Required Skills
              </p>
              <p className="mt-1 text-lg font-bold text-navy-primary">
                {career.requiredSkills.length}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs font-medium text-text-secondary">
                Core Requirements
              </p>
              <p className="mt-1 text-lg font-bold text-navy-primary">
                {
                  career.requiredSkills.filter((s) => s.importance === "core")
                    .length
                }
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button asChild size="sm">
              <Link
                href={`${APP_ROUTES.skillGap}?targetCareerId=${encodeURIComponent(career.id)}`}
              >
                <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                Analyze Skill Gap
              </Link>
            </Button>
            <Button asChild size="sm" variant="navy">
              <Link
                href={`${APP_ROUTES.careerSimulator}?targetCareerId=${encodeURIComponent(career.id)}`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Simulate Transition
              </Link>
            </Button>
            <Button asChild size="sm" variant="teal">
              <Link
                href={`${APP_ROUTES.learningRoadmap}?targetCareerId=${encodeURIComponent(career.id)}`}
              >
                <Map className="h-4 w-4" aria-hidden="true" />
                Build Learning Roadmap
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href={APP_ROUTES.careerPathways}>
                <Network className="h-4 w-4" aria-hidden="true" />
                View Career Pathways
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-navy-primary">
            Required Skills Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[460px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                <tr>
                  <th className="px-4 py-2.5">Skill</th>
                  <th className="px-4 py-2.5">Required Proficiency</th>
                  <th className="px-4 py-2.5">Importance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {career.requiredSkills.map((skill) => (
                  <tr key={skill.skillId} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-text-primary">
                      {skill.skillName}
                    </td>
                    <td className="px-4 py-3 capitalize text-text-secondary">
                      {skill.requiredLevel}
                    </td>
                    <td className="px-4 py-3 capitalize">
                      <Badge
                        variant={
                          skill.importance === "core"
                            ? "navy"
                            : skill.importance === "recommended"
                              ? "secondary"
                              : "outline"
                        }
                        size="sm"
                      >
                        {skill.importance}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {relatedCareers.length > 0 ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-navy-primary">
              Related Transition Roles
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedCareers.map((related) => (
              <Link
                key={related.id}
                href={`${APP_ROUTES.careers}/${related.id}`}
                className="rounded-lg border border-border bg-background/60 p-4 transition-colors hover:border-blue-light hover:bg-blue-soft/50"
              >
                <p className="font-semibold text-navy-primary">
                  {related.title}
                </p>
                <p className="mt-0.5 text-xs text-blue-primary">
                  {related.domain}
                </p>
                <p className="mt-1.5 text-xs text-text-secondary line-clamp-2">
                  {related.summary}
                </p>
              </Link>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
