"use client";

import * as React from "react";
import { AlertCircle, ArrowLeftRight, RotateCcw } from "lucide-react";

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
import type { Career } from "@/types/career";

interface RoadmapCareerSelectorProps {
  careers: Career[];
  fromCareerId: string;
  toCareerId: string;
  fromCareer: Career | null;
  toCareer: Career | null;
  validationError: string | null;
  onFromCareerChange: (careerId: string) => void;
  onToCareerChange: (careerId: string) => void;
  onSwapCareers: () => void;
  onResetDefaults: () => void;
}

export function RoadmapCareerSelector({
  careers,
  fromCareerId,
  toCareerId,
  fromCareer,
  toCareer,
  validationError,
  onFromCareerChange,
  onToCareerChange,
  onSwapCareers,
  onResetDefaults,
}: RoadmapCareerSelectorProps) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-semibold text-navy-primary">
              1. Career Selection
            </CardTitle>
            <p className="mt-1 text-sm text-text-secondary">
              Select your current career and target career to generate a minimum
              additional skills roadmap.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSwapCareers}
              disabled={!fromCareerId || !toCareerId}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              Swap
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetDefaults}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {validationError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-status-error-border bg-status-error-soft px-3 py-2.5 text-sm text-status-error"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{validationError}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2.5">
            <label
              htmlFor="roadmap-from-career"
              className="block text-sm font-medium text-text-primary"
            >
              Current Career
            </label>
            <Select value={fromCareerId} onValueChange={onFromCareerChange}>
              <SelectTrigger
                id="roadmap-from-career"
                aria-label="Current career"
              >
                <SelectValue placeholder="Select current career..." />
              </SelectTrigger>
              <SelectContent>
                {careers.map((career) => (
                  <SelectItem
                    key={career.id}
                    value={career.id}
                    disabled={career.id === toCareerId}
                  >
                    {career.title} — {career.domain}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {fromCareer ? (
              <div className="rounded-md border border-border bg-background/60 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-navy-primary">
                    {fromCareer.title}
                  </p>
                  <Badge variant="secondary" size="sm">
                    {fromCareer.domain}
                  </Badge>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {fromCareer.summary}
                </p>
              </div>
            ) : null}
          </div>

          <div className="space-y-2.5">
            <label
              htmlFor="roadmap-to-career"
              className="block text-sm font-medium text-text-primary"
            >
              Target Career
            </label>
            <Select value={toCareerId} onValueChange={onToCareerChange}>
              <SelectTrigger
                id="roadmap-to-career"
                aria-label="Target career"
              >
                <SelectValue placeholder="Select target career..." />
              </SelectTrigger>
              <SelectContent>
                {careers.map((career) => (
                  <SelectItem
                    key={career.id}
                    value={career.id}
                    disabled={career.id === fromCareerId}
                  >
                    {career.title} — {career.domain}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {toCareer ? (
              <div className="rounded-md border border-blue-light bg-blue-soft/50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-navy-primary">
                    {toCareer.title}
                  </p>
                  <Badge variant="teal" size="sm">
                    {toCareer.domain}
                  </Badge>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {toCareer.summary}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
