"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Compass, Network } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_ROUTES } from "@/constants/routes";
import type { Career, CareerRecommendation } from "@/types/career";
import type { CareerPathSummary } from "@/types/pathway";

interface CareerDirectionCardProps {
  currentCareer: Career;
  targetCareer: Career;
  pathwaySummary: CareerPathSummary;
  topRecommendation: CareerRecommendation | null;
}

/**
 * Displays the user's active career direction, pathway complexity,
 * and top Phase 6 recommendation.
 */
export function CareerDirectionCard({
  currentCareer,
  targetCareer,
  pathwaySummary,
  topRecommendation,
}: CareerDirectionCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-navy-primary">
              <Network className="h-4 w-4 text-blue-primary" aria-hidden="true" />
              Career Direction
            </CardTitle>
            <Badge variant="secondary" size="sm" className="capitalize">
              {pathwaySummary.estimatedComplexity.trim()} path
            </Badge>
          </div>
          <p className="text-xs text-text-secondary">
            Active transition direction based on Phase 6 & Phase 8 demo data.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-background/70 p-3.5 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                Current Career
              </p>
              <p className="mt-0.5 text-sm font-semibold text-navy-primary">
                {currentCareer.title}
              </p>
              <p className="text-xs text-text-secondary">
                {currentCareer.domain}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                Target Career
              </p>
              <p className="mt-0.5 text-sm font-semibold text-blue-primary">
                {targetCareer.title}
              </p>
              <p className="text-xs text-text-secondary">
                {targetCareer.domain}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-md border border-border bg-card p-2.5">
              <p className="text-[11px] text-text-muted">Steps</p>
              <p className="text-sm font-bold text-navy-primary">
                {pathwaySummary.totalSteps}
              </p>
            </div>
            <div className="rounded-md border border-border bg-card p-2.5">
              <p className="text-[11px] text-text-muted">Stepping Stones</p>
              <p className="text-sm font-bold text-navy-primary">
                {pathwaySummary.intermediateRoles}
              </p>
            </div>
            <div className="rounded-md border border-border bg-card p-2.5">
              <p className="text-[11px] text-text-muted">Est. Months</p>
              <p className="text-sm font-bold text-navy-primary">
                {pathwaySummary.totalTransitionMonths}
              </p>
            </div>
          </div>

          {topRecommendation ? (
            <div className="rounded-lg border border-blue-light bg-blue-soft/50 p-3.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-primary">
                  <Compass
                    className="h-3.5 w-3.5 text-blue-primary"
                    aria-hidden="true"
                  />
                  Top Career Match: {topRecommendation.career.title}
                </span>
                <Badge variant="default" size="sm">
                  {topRecommendation.matchScore}% match
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-text-secondary">
                {topRecommendation.rationale}
              </p>
            </div>
          ) : null}
        </CardContent>
      </div>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1">
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={APP_ROUTES.careerPathways}>
            Explore Career Pathway
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </Card>
  );
}
