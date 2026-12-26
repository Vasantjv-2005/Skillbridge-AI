"use client";

import * as React from "react";
import Link from "next/link";
import { BookmarkX, Compass, Eye, Map, SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { APP_ROUTES } from "@/constants/routes";
import { DEMO_CAREERS } from "@/features/careers/demo-data";
import {
  getSavedCareersServerSnapshot,
  getSavedCareersSnapshot,
  subscribeSavedCareers,
  toggleSavedCareerId,
} from "@/lib/saved-careers-storage";
import type { Career } from "@/types/career";

function SavedCard({
  career,
  onRemove,
}: {
  career: Career;
  onRemove: (id: string) => void;
}) {
  return (
    <Card interactive className="flex h-full flex-col justify-between">
      <div>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <Badge variant="secondary" size="sm">
              {career.domain}
            </Badge>
            <Badge variant="teal" size="sm">
              Saved
            </Badge>
          </div>
          <CardTitle className="mt-2 line-clamp-1 text-base font-semibold text-navy-primary">
            {career.title}
          </CardTitle>
          <p className="text-xs leading-relaxed text-text-secondary line-clamp-2">
            {career.summary}
          </p>
        </CardHeader>

        <CardContent className="grid grid-cols-2 gap-3 pb-4 text-xs">
          <div className="rounded-md border border-border bg-background/60 p-2.5">
            <p className="text-[11px] text-text-muted">Experience</p>
            <p className="font-semibold text-navy-primary">
              {career.typicalExperienceYears?.min ?? 0}
              {career.typicalExperienceYears?.max
                ? `–${career.typicalExperienceYears.max} yrs`
                : "+ yrs"}
            </p>
          </div>
          <div className="rounded-md border border-border bg-background/60 p-2.5">
            <p className="text-[11px] text-text-muted">Skills</p>
            <p className="font-semibold text-navy-primary">
              {career.requiredSkills.length} listed
            </p>
          </div>
        </CardContent>
      </div>

      <CardFooter className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
        <Button asChild size="icon-sm" variant="ghost" title="View details">
          <Link
            href={`${APP_ROUTES.careers}/${career.id}`}
            aria-label={`View details for ${career.title}`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          onClick={() => onRemove(career.id)}
          aria-label={`Remove ${career.title} from saved careers`}
          title="Remove from saved"
        >
          <BookmarkX
            className="h-4 w-4 text-status-error"
            aria-hidden="true"
          />
        </Button>
        <div className="ml-auto flex items-center gap-1.5">
          <Button asChild size="sm" variant="outline">
            <Link
              href={`${APP_ROUTES.careerSimulator}?targetCareerId=${encodeURIComponent(career.id)}`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Simulate
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link
              href={`${APP_ROUTES.learningRoadmap}?targetCareerId=${encodeURIComponent(career.id)}`}
            >
              <Map className="h-3.5 w-3.5" aria-hidden="true" />
              Roadmap
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export default function SavedCareersPage() {
  const savedCareerIds = React.useSyncExternalStore(
    subscribeSavedCareers,
    getSavedCareersSnapshot,
    getSavedCareersServerSnapshot
  );

  const savedCareers = React.useMemo(
    () => DEMO_CAREERS.filter((career) => savedCareerIds.includes(career.id)),
    [savedCareerIds]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-primary sm:text-3xl">
            Saved Careers
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary sm:text-base">
            Review bookmarked target careers and jump straight into skill gap
            analysis, transition simulation, or your learning roadmap.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={APP_ROUTES.careers}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore More Careers
          </Link>
        </Button>
      </div>

      {savedCareers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-center">
            <p className="text-base font-semibold text-navy-primary">
              No saved careers yet
            </p>
            <p className="mt-1 max-w-md text-sm text-text-secondary">
              Bookmark roles in Career Discovery to compare options and build
              focused transition plans here.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href={APP_ROUTES.careers}>Browse Careers</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {savedCareers.map((career) => (
            <SavedCard
              key={career.id}
              career={career}
              onRemove={toggleSavedCareerId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
