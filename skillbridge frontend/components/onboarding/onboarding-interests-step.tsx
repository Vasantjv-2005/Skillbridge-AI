"use client";

import * as React from "react";
import { Target, ArrowLeft, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { interestsSchema, type InterestsFormData } from "@/features/onboarding/schemas/onboarding.schema";
import { CAREER_INTERESTS } from "@/features/auth/types/auth.types";
import { cn } from "@/lib/utils";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface OnboardingInterestsStepProps {
  data: Partial<InterestsFormData>;
  onDataChange: (data: Partial<InterestsFormData>) => void;
  onBack: () => void;
  onContinue: () => void;
  isValid: boolean;
}

export function OnboardingInterestsStep({
  data,
  onDataChange,
  onBack,
  onContinue,
  isValid,
}: OnboardingInterestsStepProps) {
  const {
    handleSubmit,
    formState: { errors },
  } = useForm<InterestsFormData>({
    resolver: zodResolver(interestsSchema),
    defaultValues: {
      careerInterests: data.careerInterests ?? [],
    },
  });

  const toggleInterest = (value: string) => {
    const current = data.careerInterests ?? [];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onDataChange({ careerInterests: updated });
  };

  const onSubmit = (formData: InterestsFormData) => {
    onDataChange(formData);
    onContinue();
  };

  const isSelected = (value: string) =>
    (data.careerInterests ?? []).includes(value);

  return (
    <motion.div {...FADE_IN_UP} className="space-y-8">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-[1.5rem] font-semibold text-text-primary">
              Career Interests
            </CardTitle>
          </div>
          <CardDescription className="text-text-secondary">
            Select the career paths that interest you. You can choose multiple.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CAREER_INTERESTS.map((interest) => (
                <button
                  key={interest.value}
                  type="button"
                  onClick={() => toggleInterest(interest.value)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-lg border p-4 text-center cursor-pointer transition-colors",
                    isSelected(interest.value)
                      ? "border-blue-primary bg-blue-soft"
                      : "border-border-strong hover:border-blue-light hover:bg-blue-soft/30",
                    errors.careerInterests && "border-status-error"
                  )}
                  aria-pressed={isSelected(interest.value)}
                >
                  <div className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg",
                    isSelected(interest.value)
                      ? "bg-blue-primary text-white"
                      : "bg-card text-text-muted"
                  )}>
                    <span className="text-[12px]" aria-hidden="true">
                      {interest.label.charAt(0)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-text-primary">
                    {interest.label}
                  </span>
                </button>
              ))}
            </div>
            {errors.careerInterests && (
              <p className="mt-2 text-xs text-status-error">
                {errors.careerInterests.message}
              </p>
            )}
          </form>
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
          <Button
            type="submit"
            disabled={!isValid}
          >
            Continue <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

OnboardingInterestsStep.displayName = "OnboardingInterestsStep";
