"use client";

import * as React from "react";
import { Briefcase, ArrowLeft, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { statusSchema, type StatusFormData } from "@/features/onboarding/schemas/onboarding.schema";
import { CAREER_STATUSES } from "@/features/auth/types/auth.types";
import { cn } from "@/lib/utils";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface OnboardingStatusStepProps {
  data: Partial<StatusFormData>;
  onDataChange: (data: Partial<StatusFormData>) => void;
  onBack: () => void;
  onContinue: () => void;
  isValid: boolean;
}

export function OnboardingStatusStep({
  data,
  onDataChange,
  onBack,
  onContinue,
  isValid,
}: OnboardingStatusStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StatusFormData>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      careerStatus: data.careerStatus ?? "",
    },
  });

  const onSubmit = (formData: StatusFormData) => {
    onDataChange(formData);
    onContinue();
  };

  const handleStatusSelect = (value: string) => {
    onDataChange({ careerStatus: value });
  };

  return (
    <motion.div {...FADE_IN_UP} className="space-y-8">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-[1.5rem] font-semibold text-text-primary">
              Current Career Status
            </CardTitle>
          </div>
          <CardDescription className="text-text-secondary">
            What best describes your current situation?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {CAREER_STATUSES.map((status) => (
              <label
                key={status.value}
                onClick={() => handleStatusSelect(status.value)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors",
                  data.careerStatus === status.value
                    ? "border-blue-primary bg-blue-soft"
                    : "border-border-strong hover:border-blue-light hover:bg-blue-soft/30",
                  errors.careerStatus && "border-status-error"
                )}
              >
                <input
                  type="radio"
                  {...register("careerStatus")}
                  value={status.value}
                  checked={data.careerStatus === status.value}
                  onChange={() => handleStatusSelect(status.value)}
                  className="h-4 w-4 shrink-0 text-blue-primary"
                  aria-hidden="true"
                />
                <div>
                  <span className="text-sm font-medium text-text-primary">
                    {status.label}
                  </span>
                </div>
              </label>
            ))}
            {errors.careerStatus && (
              <p className="mt-2 text-xs text-status-error">
                {errors.careerStatus.message}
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

OnboardingStatusStep.displayName = "OnboardingStatusStep";
