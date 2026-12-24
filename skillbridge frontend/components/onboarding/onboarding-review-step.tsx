"use client";

import * as React from "react";
import { FileText, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";
import { EDUCATION_LEVELS, CAREER_STATUSES, EXPERIENCE_LEVELS } from "@/features/auth/types/auth.types";
import type { OnboardingFormData } from "@/features/onboarding/types/onboarding.types";

interface OnboardingReviewStepProps {
  data: OnboardingFormData;
  onBack: () => void;
  onComplete: () => void;
}

function getLabel(options: readonly { value: string; label: string }[], value: string | undefined): string {
  if (!value) return "Not specified";
  const match = options.find((o) => o.value === value);
  return match ? match.label : value;
}

export function OnboardingReviewStep({
  data,
  onBack,
  onComplete,
}: OnboardingReviewStepProps) {
  return (
    <motion.div {...FADE_IN_UP} className="space-y-8">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-[1.5rem] font-semibold text-text-primary">
              Review Your Information
            </CardTitle>
          </div>
          <CardDescription className="text-text-secondary">
            Please review your selections before completing onboarding.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Education Level
              </p>
              <p className="mt-1 text-sm text-text-primary">
                {getLabel(EDUCATION_LEVELS, data.educationLevel)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Degree / Qualification
              </p>
              <p className="mt-1 text-sm text-text-primary">
                {data.degreeOrQualification || "Not specified"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Field of Study
              </p>
              <p className="mt-1 text-sm text-text-primary">
                {data.fieldOfStudy || "Not specified"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Graduation Year
              </p>
              <p className="mt-1 text-sm text-text-primary">
                {data.graduationYear || "Not specified"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Career Status
              </p>
              <p className="mt-1 text-sm text-text-primary">
                {getLabel(CAREER_STATUSES, data.careerStatus)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Experience Level
              </p>
              <p className="mt-1 text-sm text-text-primary">
                {getLabel(EXPERIENCE_LEVELS, data.experienceLevel)}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-soft text-primary">
                <TargetIcon className="h-3 w-3" aria-hidden="true" />
              </div>
              <h4 className="text-sm font-semibold text-text-primary">Career Interests</h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {(data.careerInterests ?? []).map((interest) => (
                <span
                  key={interest}
                  className="rounded-lg border border-blue-light bg-blue-soft px-3 py-1 text-[11px] font-medium text-blue-primary"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>

          {(data.currentSkills ?? []).length > 0 && (
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-soft text-primary">
                  <LayersIcon className="h-3 w-3" aria-hidden="true" />
                </div>
                <h4 className="text-sm font-semibold text-text-primary">Current Skills</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {(data.currentSkills ?? []).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-border bg-card px-3 py-1 text-[11px] font-medium text-text-secondary"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {data.experienceDescription && (
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-soft text-primary">
                  <FileText className="h-3 w-3" aria-hidden="true" />
                </div>
                <h4 className="text-sm font-semibold text-text-primary">Experience Description</h4>
              </div>
              <p className="text-sm text-text-secondary">{data.experienceDescription}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
          >
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Back
          </Button>
          <Button onClick={onComplete}>
            Complete Onboarding <CheckCircle2 className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function LayersIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polygon points="12 22 2 17 12 12 22 17 12 22" />
    </svg>
  );
}

OnboardingReviewStep.displayName = "OnboardingReviewStep";
